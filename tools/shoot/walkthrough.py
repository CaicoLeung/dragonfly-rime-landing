#!/usr/bin/env python3
"""Walk Dragonfly's V2 UI on one simulator and capture every screen the landing site shows.

Preconditions (tools/shoot/build-app.sh, then DEVELOPMENT.md):
  * the app is installed on `--udid`, and its keyboard is added in iOS Settings with
    Full Access allowed, so the app never shows a "需允许完全访问" caption;
  * the simulator is booted, in light appearance, with the 9:41 status bar.

Stages run in order and each starts from a cold launch, so any of them can be re-run on
its own with `--from STAGE --only`. Every screen is captured twice, light and dark, after
the V2 motions have settled. The home "试打" field hosts the real keyboard extension, so
the keyboard is shot there, on the brand's own light field, rather than in another app.
"""

from __future__ import annotations

import argparse
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from sim import APP_BUNDLE_ID, SETTINGS_BUNDLE_ID, Sim  # noqa: E402

OTHER_APPS = (SETTINGS_BUNDLE_ID, "com.apple.reminders", "com.apple.MobileSMS")

STAGES = ["prime", "onboarding", "home", "ninekey", "keyboard-tab", "swipe", "packages", "settings"]


class Walk:
    # ---- navigation ---------------------------------------------------
    # The floating tab bar covers the bottom ~83 pt; a tap on a row that has slid
    # under it lands on a tab instead.
    VISIBLE_TOP, VISIBLE_BOTTOM = 62.0, 770.0

    def __init__(self, sim: Sim):
        self.sim = sim

    def tap(self, node: dict | None, what: str, settle: float = 1.6, clamp: bool = True) -> None:
        """Tap the centre of `node`, kept inside the unobstructed part of the screen."""
        if node is None:
            raise SystemExit(f"not on screen: {what}\n{self.dump()}")
        x, y = self.sim.center(node)
        if clamp:
            y = min(max(y, self.VISIBLE_TOP), self.VISIBLE_BOTTOM)
        self.sim.tap(x, y, settle=settle)

    def scroll_until(self, finder, what: str, settle: float = 1.6) -> None:
        """Swipe up until `finder()` returns a row that sits clear of the tab bar, then tap it.

        The scroll keeps decelerating for a while and the first tap during that only stops
        it, so each swipe is followed by a real pause.
        """
        for _ in range(5):
            node = finder()
            if node is not None and node["frame"]["y"] + node["frame"]["height"] <= self.VISIBLE_BOTTOM:
                self.tap(node, what, settle)
                return
            self.sim.swipe(200, 640, 200, 380, duration=0.4, settle=2.4)
        raise SystemExit(f"could not scroll to: {what}\n{self.dump()}")

    def label(self, text: str, settle: float = 1.6, role: str | None = None) -> None:
        self.tap(self.sim.find(label=text, role=role), text, settle)

    def contains(self, text: str, settle: float = 1.6, role: str = "AXButton") -> None:
        self.tap(self.sim.find(contains=text, role=role), text, settle)

    def prefix(self, text: str, settle: float = 1.6, role: str = "AXButton") -> None:
        """Tap the first control whose label starts with `text`. Sheet rows are listed as
        "Name, description, scope", and the page behind a sheet can contain the same word."""
        node = next(
            (n for n in self.sim.nodes() if (n.get("AXLabel") or "").startswith(text) and n.get("role") == role),
            None,
        )
        self.tap(node, text, settle)

    def tab(self, name: str) -> None:
        """Open a top-level tab at its root: each tab keeps its own navigation stack."""
        # A tab tap is dropped now and then right after a cold launch or an appearance change,
        # so the result is checked and the tap repeated.
        for attempt in range(1, 5):
            self.tap(self.sim.find(label=name, role="AXRadioButton"), name, 1.8, clamp=False)
            self.settle(0.6)
            for _ in range(6):  # a stack is never deeper than three pages; bound the loop anyway
                if not self.back():
                    break
            if self.sim.selected_tab() == name:
                return
            self.settle(1.0 + attempt)
        raise SystemExit(f"could not switch to the {name} tab\n{self.dump()}")

    def back(self, settle: float = 1.4) -> bool:
        node = self.sim.find(ident="BackButton")
        if node is None:
            return False
        self.tap(node, "back", settle)
        return True

    def gear(self) -> None:
        self.tap(self.sim.find(ident="gearshape"), "gear", 2.2)

    def restart_app(self) -> None:
        """A cold launch opens the last tab at its root, with no sheet or keyboard up."""
        for bundle in OTHER_APPS:  # no "◀ previous app" breadcrumb in the status bar
            self.sim.terminate(bundle)
        self.settle(1.5)
        self.sim.restart(APP_BUNDLE_ID)

    def settle(self, seconds: float) -> None:
        time.sleep(seconds)

    def pair(self, name: str, settle: float = 1.6) -> None:
        for path in self.sim.shot_pair(name, settle=settle):
            print("  📷", path.name)

    def ensure_layout(self, layout: str) -> None:
        """Make `layout` ("26 键" or "九宫格") the active one. The keyboard tab lists both layouts
        and swaps the rows when the active one changes, so the button reads "切换到<the other>"."""
        self.tab("键盘")
        in_use = next(
            (n.get("AXLabel") or "") for n in self.sim.nodes()
            if n.get("role") == "AXButton" and "使用中" in (n.get("AXLabel") or "")
        )
        if in_use.startswith(layout):
            return
        button = next(
            (n for n in self.sim.nodes()
             if n.get("role") == "AXButton" and (n.get("AXLabel") or "").replace(" ", "") == f"切换到{layout.replace(' ', '')}"),
            None,
        )
        self.tap(button, f"切换到{layout}", 4.5)
        self.settle(2.0)

    def dump(self) -> str:
        return "\n".join(
            f"  {node.get('role', '').replace('AX', ''):12} {(node.get('AXLabel') or '')[:60]!r} id={node.get('AXUniqueId') or ''}"
            for node in self.sim.nodes()
            if node.get("AXLabel") or node.get("AXUniqueId")
        )

    def try_typing(self, keys: list[str], key_id: str = "key.{}") -> None:
        """Open 试打, switch the system keyboard to Dragonfly, and tap `keys`."""
        self.label("试打", 3.5)
        if self.sim.keyboard_origin() is None:
            raise SystemExit("试打 did not bring up a keyboard")
        if not self.sim.pick_keyboard("蜻蜓"):
            raise SystemExit("could not pick the Dragonfly keyboard")
        self.settle(4.5)
        self.sim.tap_label("清空", settle=1.0)
        frames = self.sim.scan_keyboard()
        missing = [key for key in keys if key_id.format(key) not in frames]
        if missing:
            raise SystemExit(f"keys not on this page: {missing}\n{sorted(frames)}")
        for key in keys:
            self.sim.tap_key(key_id.format(key), frames)
        self.settle(1.5)

    # ---- stages --------------------------------------------------------
    def prime(self) -> None:
        """Teach the user dictionary once so 蜻蜓 is the first candidate for qk'tk.

        The app's own example is `qk'tk → 蜻蜓`; out of the box the ranking puts 倾听 first.
        Committing 蜻蜓 one time promotes it, and the dictionary persists across runs.
        """
        self.restart_app()
        self.ensure_layout("26 键")
        self.tab("蜻蜓")
        self.try_typing(list("qktk"))
        labels = self.sim.candidate_labels()
        print("  candidates for qk'tk:", labels)
        if labels and "蜻蜓" not in labels[0]:
            self.sim.tap_candidate("蜻蜓")
            self.settle(1.0)
            self.label("收起", 2.0)
            self.try_typing(list("qktk"))
            print("  after priming:", self.sim.candidate_labels())
        self.label("收起", 2.0)

    def onboarding(self) -> None:
        """Replay first launch from 设置 and walk S0 → S5 with the config the site shows."""
        self.restart_app()
        self.tab("蜻蜓")
        self.gear()
        self.scroll_until(lambda: self.sim.find(contains="重看首启引导", role="AXButton"), "重看首启引导", 2.5)
        self.settle(1.5)

        # S0 欢迎
        self.pair("onboarding-welcome")
        self.label("开始", 2.5)

        # S1 选键盘: the hovering key plane morphs between the two layouts
        self.contains("九宫格", 2.2)
        self.pair("onboarding-layout-ninekey")
        self.contains("26 键", 2.2)
        self.pair("onboarding-layout-26")
        self.label("继续", 3.5)

        # S2 输入方式: the typing demo plays once on entry (≈1.4 s)
        self.settle(2.0)
        self.label("全拼", 2.5)
        self.pair("onboarding-input-quanpin")
        self.label("双拼", 2.5)
        self.label("小鹤双拼", 2.0)  # qk'tk in the demo is 小鹤; keep the keyboard consistent
        self.sim.swipe(200, 250, 200, 800, duration=0.4, settle=2.0)  # back to the title
        self.pair("onboarding-input-shuangpin")
        self.label("继续", 3.0)

        # S3 加进系统: the Settings narrative plays for 3.5 s once
        self.settle(4.0)
        self.pair("onboarding-enable")
        self.label("我已添加，继续", 3.0)

        # S4 手感与声音
        self.settle(1.0)
        self.pair("onboarding-feel")
        self.label("继续", 3.0)

        # S5 试打: the static illustration, then the real keyboard
        self.settle(1.5)
        self.pair("onboarding-try")
        self.label("试打输入框", 3.0)
        if not self.sim.pick_keyboard("蜻蜓"):
            raise SystemExit("could not pick the Dragonfly keyboard")
        self.settle(4.5)
        self.sim.type_letters("qktk")
        self.settle(1.5)
        self.pair("onboarding-try-typing", settle=2.2)
        self.label("完成", 3.0)

    def home(self) -> None:
        """The 蜻蜓 tab, ready to type and with a line on the go (26 键)."""
        self.restart_app()
        self.ensure_layout("26 键")
        self.tab("蜻蜓")
        self.settle(1.5)
        self.pair("home-ready")
        self.try_typing(list("qktk"))
        self.pair("home-try", settle=2.2)
        self.label("收起", 2.0)

    def ninekey(self) -> None:
        """The 9-key layout: its two layouts on the home stage, and its own settings."""
        self.restart_app()
        self.ensure_layout("九宫格")
        self.set_ninekey_layout("侧栏分词")  # a run cut short can leave the other layout selected
        self.pair("keyboard-tab-ninekey")
        self.tab("蜻蜓")
        self.settle(1.5)
        self.pair("home-ready-ninekey")
        self.try_typing(list("64426"), "key.ninekey.{}")  # nihao on the 9-key pad
        self.pair("home-try-ninekey", settle=2.2)
        self.label("收起", 2.0)

        # 外观与输入 shows the layout's own rows once its preview is on 九宫格.
        self.open_ninekey_settings()
        self.pair("appearance-ninekey-settings")
        self.label("顶栏分词", 3.0, role="AXButton")
        self.sim.swipe(200, 260, 200, 800, duration=0.5, settle=2.0)  # back up to the preview
        self.settle(1.0)
        self.pair("appearance-ninekey-topbar", settle=2.4)
        self.back()

        self.tab("蜻蜓")
        self.try_typing(list("64426"), "key.ninekey.{}")
        self.pair("home-try-ninekey-topbar", settle=2.2)
        self.label("收起", 2.0)

        # Restore the defaults: 侧栏分词, and 26 键 as the active layout.
        self.set_ninekey_layout("侧栏分词")
        self.ensure_layout("26 键")

    def set_ninekey_layout(self, layout: str) -> None:
        """Pick 顶栏分词 or 侧栏分词 for the 9-key layout; the choice applies at once."""
        self.open_ninekey_settings()
        self.label(layout, 3.0, role="AXButton")
        self.back()

    def open_ninekey_settings(self) -> None:
        """Open 外观与输入 with the preview on 九宫格, scrolled to its layout settings."""
        self.tab("键盘")
        self.contains("外观与输入", 2.5)
        self.label("九宫格", 2.5, role="AXButton")
        self.sim.swipe(200, 680, 200, 260, duration=0.5, settle=2.2)

    def keyboard_tab(self) -> None:
        self.restart_app()
        self.ensure_layout("26 键")
        self.settle(1.5)
        self.pair("keyboard-tab")

        # 外观与输入: the live preview follows the segmented control
        self.contains("外观与输入", 2.5)
        self.pair("appearance-input")
        self.label("九宫格", 2.5)
        self.pair("appearance-input-ninekey")
        self.back()

        # 按键与手势
        self.contains("按键与手势", 2.5)
        self.settle(1.5)
        self.pair("keys-gestures")
        self.back()

        # 布局详情, then the input-method sheet
        self.contains("26 键，万象标准版", 2.5)
        self.settle(1.5)
        self.pair("layout-detail-26")
        self.contains("输入方式", 2.5)
        self.settle(1.5)
        self.pair("input-methods")
        self.label("取消", 2.0)

    def swipe(self) -> None:
        """划动符号: the preset list, then the Terminal scheme's live preview."""
        self.restart_app()
        self.tab("键盘")
        self.contains("划动符号", 2.5)
        self.set_default_swipe_scheme()
        self.settle(2.0)

        # The preset list. This page's preview draws its letter keycaps warm white with no
        # backing plate, so in light appearance they all but vanish; the sheet reads in both.
        self.contains("划动方案", 2.2)
        self.settle(1.2)
        self.pair("swipe-schemes")

        for scheme, shot in (("Markdown,", "swipe-symbols-markdown"), ("Terminal,", "swipe-symbols-terminal")):
            self.label("完成", 1.8) if self.sim.find(label="完成") else None
            self.contains("划动方案", 2.2)
            self.prefix(scheme, 2.5)  # picking a scheme closes the sheet
            self.settle(2.5)
            self.pair(shot, settle=2.4)

        self.set_default_swipe_scheme()
        self.back()

    def set_default_swipe_scheme(self) -> None:
        """Leave 划动符号 on 微信输入法 with up-swipe only, whatever the last run selected."""
        if self.sim.find(label="完成") is None:
            self.contains("划动方案", 2.2)
        self.prefix("微信输入法,", 2.5)
        down = self.sim.find(label="启用下划符号", role="AXCheckBox")
        if down is not None and str(down.get("AXValue")) == "1":
            self.tap(down, "启用下划符号", 1.5)

    def packages(self) -> None:
        self.restart_app()
        self.tab("方案包")
        self.settle(2.0)
        self.pair("packages-tab")

    def settings(self) -> None:
        self.restart_app()
        self.tab("蜻蜓")
        self.gear()
        self.settle(1.5)
        self.pair("settings-root")

    def run(self, stages: list[str]) -> None:
        for stage in stages:
            print(f"— {stage}")
            getattr(self, stage.replace("-", "_"))()


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--udid", required=True)
    parser.add_argument("--out", default="shots")
    parser.add_argument("--from", dest="start", default=STAGES[0], choices=STAGES)
    parser.add_argument("--only", action="store_true", help="run just the start stage")
    args = parser.parse_args()

    sim = Sim(args.udid, Path(args.out))
    stages = STAGES[STAGES.index(args.start):]
    if args.only:
        stages = stages[:1]
    try:
        sim.ensure_booted()
        sim.status_bar()
        sim.appearance("light")
        Walk(sim).run(stages)
    finally:
        if sim._axe is not None:
            sim._axe.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
