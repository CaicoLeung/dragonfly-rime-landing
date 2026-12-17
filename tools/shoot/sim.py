#!/usr/bin/env python3
"""Drive one iOS simulator through `axe` and capture 9:41 screenshots.

Every call names the simulator by UDID; nothing here ever picks "the booted
device", so parallel sessions cannot step on each other. Requires Xcode's
`simctl` and `axe` (brew tap cameroncooke/axe && brew install axe).
"""

from __future__ import annotations

import argparse
import json
import queue
import re
import subprocess
import sys
import threading
import time
from pathlib import Path

# `charged` draws a lightning bolt over the battery; `discharging` at 100% is the plain
# full battery Apple's own marketing screenshots use.
STATUS_BAR = {
    "time": "9:41",
    "batteryState": "discharging",
    "batteryLevel": 100,
    "cellularMode": "active",
    "cellularBars": 4,
    "wifiMode": "active",
    "wifiBars": 3,
}

APP_BUNDLE_ID = "com.dragonfly.rime"
SETTINGS_BUNDLE_ID = "com.apple.Preferences"

MISSING_POINT = "No translation object returned"


class AxeError(RuntimeError):
    pass


class Axe:
    """Resident `axe serve`: one command per line, one JSON reply per line.

    Each bare `axe` invocation pays ~130 ms of process start-up, which adds up over the
    few hundred probes a keyboard walk needs. The server occasionally stops answering
    (seen right after an app relaunch), so every command has a deadline; a hung server is
    replaced and the command retried once.
    """

    TIMEOUT_S = 30.0
    PROBE_TIMEOUT_S = 6.0

    def __init__(self, udid: str):
        self.udid = udid
        self.proc = None
        self._lines: queue.Queue[str] = queue.Queue()
        self._start()

    def _start(self) -> None:
        self.proc = subprocess.Popen(
            ["axe", "serve", "--udid", self.udid],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            text=True,
            bufsize=1,
        )
        assert self.proc.stdout is not None
        self._lines = queue.Queue()

        def pump(stream, sink: queue.Queue[str]) -> None:
            for line in stream:
                sink.put(line)

        threading.Thread(target=pump, args=(self.proc.stdout, self._lines), daemon=True).start()
        self._ready_line = self._lines.get(timeout=self.TIMEOUT_S)

    def run(self, command: str, timeout: float | None = None, retry: bool = True) -> object:
        """Send one command; return its `result`. A failed command raises AxeError.

        When the server stops answering it is replaced, and the command is sent once more,
        unless `retry` is off: a point-probe that stalled would only stall again.
        """
        for attempt in (1, 2):
            try:
                return self._run_once(command, timeout or self.TIMEOUT_S)
            except AxeError as error:
                stalled = "axe serve" in str(error)
                if not stalled:
                    raise
                print(f"  (axe serve stalled on `{command}`, restarting it)", file=sys.stderr)
                self.close()
                self._start()
                if not retry or attempt == 2:
                    raise
        raise AxeError("unreachable")

    def _run_once(self, command: str, timeout: float) -> object:
        assert self.proc is not None and self.proc.stdin is not None
        if self.proc.poll() is not None:
            raise AxeError("axe serve exited")
        self.proc.stdin.write(command + "\n")
        self.proc.stdin.flush()
        try:
            line = self._lines.get(timeout=timeout)
        except queue.Empty as error:
            raise AxeError("axe serve did not answer in time") from error
        if not line:
            raise AxeError("axe serve closed its output")
        reply = json.loads(line)
        if reply.get("didError"):
            raise AxeError(reply.get("error", {}).get("message", "axe command failed"))
        data = reply.get("data") or {}
        return data.get("result", data)

    def close(self) -> None:
        if self.proc is not None and self.proc.poll() is None:
            assert self.proc.stdin is not None
            try:
                self.proc.stdin.close()
            except OSError:
                pass
            try:
                self.proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                self.proc.kill()


class Sim:
    def __init__(self, udid: str, out_dir: Path):
        self.udid = udid
        self.out = out_dir
        self.out.mkdir(parents=True, exist_ok=True)
        self._axe: Axe | None = None

    # ---- raw commands -------------------------------------------------
    def simctl(self, *args: str, check: bool = True) -> str:
        proc = subprocess.run(
            ["xcrun", "simctl", *args], capture_output=True, text=True
        )
        if check and proc.returncode != 0:
            raise RuntimeError(f"simctl {' '.join(args)}: {proc.stderr.strip()}")
        return proc.stdout

    @property
    def axe(self) -> Axe:
        if self._axe is None:
            self._axe = Axe(self.udid)
        return self._axe

    def ensure_booted(self) -> None:
        devices = json.loads(self.simctl("list", "devices", "-j"))["devices"]
        for devs in devices.values():
            for dev in devs:
                if dev["udid"] == self.udid and dev["state"] == "Booted":
                    return
        self.simctl("boot", self.udid, check=False)
        self.simctl("bootstatus", self.udid, "-b")
        time.sleep(8)

    def status_bar(self) -> None:
        self.simctl("status_bar", self.udid, "clear", check=False)
        args = ["status_bar", self.udid, "override"]
        for key, value in STATUS_BAR.items():
            args += [f"--{key}", str(value)]
        self.simctl(*args)

    def appearance(self, mode: str) -> None:
        """mode: light | dark"""
        self.simctl("ui", self.udid, "appearance", mode)
        time.sleep(0.9)

    def launch(self, bundle_id: str, settle: float = 3.0) -> None:
        """Bring an app to the foreground. A launch right after another app changed is
        sometimes refused; it always works on the next try."""
        for attempt in (1, 2, 3):
            proc = subprocess.run(
                ["xcrun", "simctl", "launch", self.udid, bundle_id], capture_output=True, text=True
            )
            if proc.returncode == 0:
                time.sleep(settle)
                return
            time.sleep(2.0 + attempt)
        raise RuntimeError(f"simctl launch {bundle_id}: {proc.stderr.strip()}")

    def terminate(self, bundle_id: str) -> None:
        self.simctl("terminate", bundle_id, check=False)

    def restart(self, bundle_id: str, settle: float = 5.0) -> None:
        """Cold-launch an app; a plain launch right after terminate is refused."""
        self.simctl("launch", "--terminate-running-process", self.udid, bundle_id)
        time.sleep(settle)

    # ---- accessibility ------------------------------------------------
    def tree(self) -> list[dict]:
        """AX tree of the frontmost app (plus on-screen keyboard extensions)."""
        return self.axe.run("describe-ui --minimal-keys")

    def nodes(self, tree: list[dict] | None = None) -> list[dict]:
        """Flatten the tree, dropping nodes without a frame or a label."""
        out: list[dict] = []

        def walk(node: dict, depth: int) -> None:
            if isinstance(node, list):
                for child in node:
                    walk(child, depth)
                return
            frame = node.get("frame") or {}
            label = node.get("AXLabel")
            value = node.get("AXValue")
            ident = node.get("AXUniqueId")
            if frame.get("width") and (label or ident or isinstance(value, str)):
                out.append({**node, "_depth": depth})
            for child in node.get("children") or []:
                walk(child, depth + 1)

        walk(tree if tree is not None else self.tree(), 0)
        return out

    @staticmethod
    def center(node: dict) -> tuple[float, float]:
        frame = node["frame"]
        return (
            frame["x"] + frame["width"] / 2,
            frame["y"] + frame["height"] / 2,
        )

    def find(
        self,
        label: str | None = None,
        contains: str | None = None,
        ident: str | None = None,
        role: str | None = None,
        index: int = 0,
    ) -> dict | None:
        matches = []
        for node in self.nodes():
            node_label = node.get("AXLabel") or ""
            if label is not None and node_label != label:
                continue
            if contains is not None and contains not in node_label:
                continue
            if ident is not None and node.get("AXUniqueId") != ident:
                continue
            if role is not None and node.get("role") != role:
                continue
            matches.append(node)
        return matches[index] if len(matches) > index else None

    def tap(self, x: float, y: float, settle: float = 0.7) -> None:
        self.axe.run(f"tap -x {round(x)} -y {round(y)}")
        time.sleep(settle)

    def tap_label(self, label: str, settle: float = 0.8, index: int = 0) -> bool:
        node = self.find(label=label, index=index)
        if node is None:
            return False
        self.tap(*self.center(node), settle=settle)
        return True

    def swipe(self, x1: float, y1: float, x2: float, y2: float, duration: float = 0.3, settle: float = 0.9) -> None:
        self.axe.run(
            f"swipe --start-x {round(x1)} --start-y {round(y1)} "
            f"--end-x {round(x2)} --end-y {round(y2)} --duration {duration}"
        )
        time.sleep(settle)

    # ---- system keyboard (the extension is a separate process) ---------
    def keyboard_origin(self) -> tuple[float, float] | None:
        """Screen-space origin of the on-screen keyboard.

        `describe-ui --point` reports keyboard-extension elements in the keyboard's own
        coordinates; the host tree's `RemoteViewBridge` frame is where that plane sits
        on screen.
        """
        node = self.find(ident="RemoteViewBridge")
        if node is None:
            return None
        return (node["frame"]["x"], node["frame"]["y"])

    def current_keyboard(self) -> str | None:
        globe = self.find(label="Next keyboard")
        return (globe or {}).get("AXValue")

    def probe(self, x: float, y: float) -> tuple[dict | None, bool]:
        """Deepest identified element at one screen point (keys live in the extension process).

        Returns `(element, blank)`. A point over a gap between keys answers at once with
        no identified element; a point over blank keyboard area only fails after a
        timeout, and `blank` tells callers so they can jump ahead instead of creeping.
        """
        try:
            result = self.axe.run(
                f"describe-ui --point {round(x)},{round(y)} --minimal-keys",
                timeout=self.axe.PROBE_TIMEOUT_S,
                retry=False,
            )
        except AxeError as error:
            # A point over nothing answers with MISSING_POINT; a few points on the 9-key
            # page make the server hang instead. Both leave nothing to tap.
            if MISSING_POINT in str(error) or "axe serve" in str(error):
                return None, True
            raise
        found: list[dict] = []

        def walk(node: dict) -> None:
            if isinstance(node, list):
                for child in node:
                    walk(child)
                return
            if node.get("AXUniqueId"):
                found.append(node)
            for child in node.get("children") or []:
                walk(child)

        walk(result)
        return (found[-1] if found else None), False

    def pick_keyboard(self, name: str = "蜻蜓") -> bool:
        """Long-press the globe key and choose a keyboard by name."""
        globe = self.find(label="Next keyboard")
        if globe is None:
            return False
        gx, gy = self.center(globe)
        self.axe.run(f"tap -x {round(gx)} -y {round(gy)} --hold 1.2")
        time.sleep(1.6)
        item = self.find(contains=name, role="AXGenericElement")
        if item is None:
            return False
        self.tap(*self.center(item), settle=4.5)
        return True

    def scan_keyboard(self, lines: tuple[int, ...] = (80, 135, 190, 246)) -> dict[str, dict]:
        """Map every identified element on the current keyboard page to its keyboard-local frame.

        Walks the given keyboard-local rows and jumps past each hit. Two kinds of miss:
        blank keyboard area fails only after a timeout, so one skip a key's width ahead;
        the hit-slop gap between keys answers at once with nothing identified, so one steps
        a few points at a time, but no further than a key is wide.
        """
        origin = self.keyboard_origin()
        if origin is None:
            return {}
        ox, oy = origin
        found: dict[str, dict] = {}

        def record(hit: dict) -> None:
            found.setdefault(hit["AXUniqueId"], hit["frame"])

        for line in lines:
            x = 20.0
            gaps = 0
            while x < 398:
                hit, blank = self.probe(ox + x, oy + line)
                if hit is None:
                    if blank or gaps >= 8:
                        x, gaps = x + 40, 0
                    else:
                        x, gaps = x + 3, gaps + 1
                    continue
                gaps = 0
                record(hit)
                x = hit["frame"]["x"] + hit["frame"]["width"] + 2
        for fixed_x in (23, 379):
            hit, _ = self.probe(ox + fixed_x, oy + 30)
            if hit is not None:
                record(hit)
        return found

    def tap_key(self, key_id: str, frames: dict[str, dict] | None = None, settle: float = 0.18) -> bool:
        frames = frames if frames is not None else self.scan_keyboard()
        frame = frames.get(key_id)
        if frame is None:
            return False
        ox, oy = self.keyboard_origin() or (0, 0)
        self.tap(
            ox + frame["x"] + frame["width"] / 2,
            oy + frame["y"] + frame["height"] / 2,
            settle=settle,
        )
        return True

    def type_keys(self, key_ids: list[str], settle: float = 0.16) -> list[str]:
        """Tap a sequence of `key.*` ids. Returns the ids that are not on the current page."""
        frames = self.scan_keyboard()
        missing = [key for key in key_ids if key not in frames]
        for key in key_ids:
            self.tap_key(key, frames, settle=settle)
        time.sleep(0.8)
        return missing

    def type_letters(self, letters: str, settle: float = 0.16) -> list[str]:
        return self.type_keys([f"key.{ch}" for ch in letters if ch.isalpha()], settle=settle)

    def scan_candidates(self) -> list[dict]:
        """Candidates on the keyboard's candidate row, left to right (label + keyboard-local frame).

        Candidates are 48 pt wide at a 58 pt pitch, and the hit-slop gap between them answers
        no element at all, so a blank is skipped rather than treated as the end of the row.
        """
        origin = self.keyboard_origin()
        if origin is None:
            return []
        ox, oy = origin
        out: list[dict] = []
        x = 20.0
        blanks = 0
        while x < 396 and blanks < 5:
            hit, blank = self.probe(ox + x, oy + 30)
            if hit is None:
                blanks += 1 if blank else 0
                x += 12 if blank else 3
                continue
            if hit["AXUniqueId"] == "candidate.expand":
                break
            if hit["AXUniqueId"].startswith("candidate."):
                out.append(hit)
            blanks = 0
            x = hit["frame"]["x"] + hit["frame"]["width"] + 1
        return out

    def candidate_labels(self) -> list[str]:
        return [hit.get("AXLabel") or "" for hit in self.scan_candidates()]

    def tap_candidate(self, text: str, settle: float = 1.2) -> bool:
        """Commit the first candidate whose label contains `text`."""
        for hit in self.scan_candidates():
            if text in (hit.get("AXLabel") or ""):
                ox, oy = self.keyboard_origin() or (0, 0)
                frame = hit["frame"]
                self.tap(ox + frame["x"] + frame["width"] / 2, oy + frame["y"] + frame["height"] / 2, settle=settle)
                return True
        return False

    # ---- capture ------------------------------------------------------
    def shot(self, name: str, appearance: str, settle: float = 1.6) -> Path:
        """Switch appearance, let SwiftUI settle, then screenshot to <out>/<name>-<appearance>.png.

        `settle` is deliberately longer than any V2 motion (entry 460 ms, step change 320 ms,
        typing demo 1.4 s): a frame caught mid-animation shows half-faded controls.
        """
        self.appearance(appearance)
        time.sleep(settle)
        path = self.out / f"{name}-{appearance}.png"
        self.simctl("io", self.udid, "screenshot", "--type=png", str(path))
        return path

    def shot_pair(self, name: str, appearances: str = "light,dark", settle: float = 1.6) -> list[Path]:
        """Capture in each appearance, then return to light and let the app settle there:
        a tap that lands during the trait change is dropped."""
        paths = [self.shot(name, mode, settle=settle) for mode in appearances.split(",")]
        self.appearance("light")
        time.sleep(1.2)
        return paths

    def selected_tab(self) -> str | None:
        """Label of the tab bar's selected item, or None while the app is between tabs."""
        for item in self.nodes():
            if item.get("role") == "AXRadioButton" and str(item.get("AXValue")) == "1" and item["frame"]["y"] > 700:
                return item.get("AXLabel")
        return None


SHORT_LABEL = re.compile(r"[a-zA-Z0-9 ,.;:!?()@#~_\-/'\"]{1,3}")


def describe(sim: Sim, short: bool = False) -> None:
    for node in sim.nodes():
        label = node.get("AXLabel") or ""
        if short and SHORT_LABEL.fullmatch(label):
            continue
        frame = node["frame"]
        value = node.get("AXValue")
        ident = node.get("AXUniqueId") or ""
        print(
            f"{'  ' * min(node['_depth'], 5)}[{node.get('role', '').replace('AX', '')}] "
            f"{label!r} value={value!r} id={ident!r} "
            f"({frame['x']:.0f},{frame['y']:.0f},{frame['width']:.0f},{frame['height']:.0f})"
        )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--udid", required=True)
    parser.add_argument("--out", default="shots")
    sub = parser.add_subparsers(dest="cmd", required=True)
    p_describe = sub.add_parser("describe", help="print labeled on-screen elements")
    p_describe.add_argument("--short", action="store_true", help="skip 1–3 character key labels")
    p_shot = sub.add_parser("shot", help="capture in light and dark")
    p_shot.add_argument("name")
    p_shot.add_argument("--appearance", default="light,dark")
    p_tap = sub.add_parser("tap", help="tap the first element whose label matches")
    p_tap.add_argument("label")
    sub.add_parser("prepare", help="boot if needed, set 9:41 status bar")
    sub.add_parser("keyboard", help="map the on-screen Dragonfly keyboard")
    args = parser.parse_args()

    sim = Sim(args.udid, Path(args.out))
    try:
        if args.cmd == "describe":
            describe(sim, short=args.short)
        elif args.cmd == "prepare":
            sim.ensure_booted()
            sim.status_bar()
            print("ready", args.udid)
        elif args.cmd == "shot":
            for path in sim.shot_pair(args.name, args.appearance):
                print(path)
        elif args.cmd == "tap":
            ok = sim.tap_label(args.label)
            print("tapped" if ok else "NOT FOUND", args.label)
            return 0 if ok else 1
        elif args.cmd == "keyboard":
            print("origin", sim.keyboard_origin(), "current", sim.current_keyboard())
            for key_id, frame in sorted(sim.scan_keyboard().items()):
                print(f"  {key_id:24} x={frame['x']:.0f} y={frame['y']:.0f} w={frame['width']:.0f} h={frame['height']:.0f}")
    finally:
        if sim._axe is not None:
            sim._axe.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
