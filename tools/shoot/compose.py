#!/usr/bin/env python3
"""Turn raw simulator screenshots into the site's transparent product subjects.

Two kinds of subject, matching the two containers the app itself uses:

  phone  a full screenshot behind a front-on device frame — slim black bezel, a dark
         titanium rim and the Dynamic Island (the simulator does not draw the island).
  card   a rounded-corner crop of one region of a screenshot, in points, for things the
         app already shows inside a card: the live keyboard preview, the candidate bar.

Every subject is written twice, `-light` and `-dark`, from the shot of the same appearance.
Shadows are not baked: the site paints them with CSS `drop-shadow` so they follow the theme.

  python3 tools/shoot/compose.py --shots /tmp/df-landing-shoot/shots
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

REPO = Path(__file__).resolve().parents[2]
SUBJECTS = REPO / "public/assets/subjects"
OG = REPO / "public/assets/showcase/hero-light.webp"
# The product READMEs embed this picture; it is the same card at 16:10.
README_HERO = REPO / "docs/hero.png"
BRAND = REPO / "public/assets/brand"

SHOT_PT = (402, 874)  # iPhone 17 Pro logical size; screenshots are @3x
SHOT_SCALE = 3
OUT_SCALE = 2  # px per pt in the output; the site shows phones up to ~400 CSS px wide

RIM_PT = 1.4  # titanium rim
BEZEL_PT = 3.4  # black border around the display
BODY_RADIUS_PT = 64.0
SCREEN_RADIUS_PT = 57.6
ISLAND_PT = (125.4, 37.3)  # Dynamic Island size
ISLAND_TOP_PT = 11.3
SS = 4  # supersampling for the vector layers


def lerp(a: tuple[int, ...], b: tuple[int, ...], t: float) -> tuple[int, ...]:
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def rounded_mask(size: tuple[int, int], inset: float, radius: float, supersample: int = SS) -> Image.Image:
    """Anti-aliased L-mode mask of a rounded rectangle inset by `inset` px with `radius` px corners."""
    w, h = (s * supersample for s in size)
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        [inset * supersample, inset * supersample, w - 1 - inset * supersample, h - 1 - inset * supersample],
        radius=radius * supersample,
        fill=255,
    )
    return mask.resize(size, Image.LANCZOS)


def frame_phone(shot: Image.Image) -> Image.Image:
    border = (RIM_PT + BEZEL_PT) * OUT_SCALE
    screen = shot.resize((round(SHOT_PT[0] * OUT_SCALE), round(SHOT_PT[1] * OUT_SCALE)), Image.LANCZOS)
    size = (screen.width + 2 * round(border), screen.height + 2 * round(border))
    w, h = (s * SS for s in size)

    # Body: dark titanium, a touch lighter along the top edge where light lands.
    body = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gradient = Image.new("RGBA", (1, h))
    for y in range(h):
        t = y / (h - 1)
        gradient.putpixel((0, y), lerp((92, 84, 80, 255), (26, 22, 21, 255), min(1, t * 1.6)) if t < 0.625 else (26, 22, 21, 255))
    body.paste(gradient.resize((w, h)), (0, 0))
    body_outline = Image.new("L", (w, h), 0)
    ImageDraw.Draw(body_outline).rounded_rectangle(
        [0, 0, w - 1, h - 1], radius=BODY_RADIUS_PT * OUT_SCALE * SS, fill=255
    )
    body.putalpha(body_outline)

    # Black bezel, inset by the rim.
    bezel = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    rim = RIM_PT * OUT_SCALE * SS
    ImageDraw.Draw(bezel).rounded_rectangle(
        [rim, rim, w - 1 - rim, h - 1 - rim],
        radius=(BODY_RADIUS_PT - RIM_PT) * OUT_SCALE * SS,
        fill=(11, 10, 10, 255),
    )
    # The chamfer between rim and bezel catches a little light.
    ImageDraw.Draw(bezel).rounded_rectangle(
        [rim, rim, w - 1 - rim, h - 1 - rim],
        radius=(BODY_RADIUS_PT - RIM_PT) * OUT_SCALE * SS,
        outline=(150, 140, 134, 90),
        width=max(1, round(0.5 * OUT_SCALE * SS)),
    )
    body.alpha_composite(bezel)
    body = body.resize(size, Image.LANCZOS)

    # Display through its own corner mask.
    body.paste(screen, (round(border), round(border)), rounded_mask(screen.size, 0, SCREEN_RADIUS_PT * OUT_SCALE))

    # Dynamic Island.
    iw, ih = round(ISLAND_PT[0] * OUT_SCALE), round(ISLAND_PT[1] * OUT_SCALE)
    island = Image.new("RGBA", (iw * SS, ih * SS), (0, 0, 0, 0))
    ImageDraw.Draw(island).rounded_rectangle(
        [0, 0, iw * SS - 1, ih * SS - 1], radius=ih * SS / 2, fill=(0, 0, 0, 255), outline=(44, 44, 46, 140), width=SS
    )
    island = island.resize((iw, ih), Image.LANCZOS)
    body.alpha_composite(
        island, (round(border + (screen.width - iw) / 2), round(border + ISLAND_TOP_PT * OUT_SCALE))
    )
    return body


def frame_card(shot: Image.Image, rect_pt: tuple[float, float, float, float], radius_pt: float) -> Image.Image:
    """Crop `rect_pt` = (x, y, w, h) in points and round its corners."""
    x, y, w, h = (v * SHOT_SCALE for v in rect_pt)
    crop = shot.crop((round(x), round(y), round(x + w), round(y + h)))
    crop = crop.resize((round(rect_pt[2] * OUT_SCALE), round(rect_pt[3] * OUT_SCALE)), Image.LANCZOS).convert("RGBA")
    crop.putalpha(rounded_mask(crop.size, 0, radius_pt * OUT_SCALE))
    return crop


def save_webp(image: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, "WEBP", quality=88, alpha_quality=100, method=6)


# name → (shot, kind, extra). Points are in the simulator's 402×874 space.
PHONE = "phone"
CARD = "card"

# The live keyboard preview on 外观与输入: the example strip down to the last key row.
PREVIEW_CARD = ((16, 168, 370, 304), 18.0)

SUBJECTS_SPEC: dict[str, tuple[str, str, tuple]] = {
    # The app's home, ready to type and with a line on the go, in both layouts
    "phone-home": ("home-ready", PHONE, ()),
    "phone-try": ("home-try", PHONE, ()),
    "phone-try-ninekey": ("home-try-ninekey", PHONE, ()),
    "phone-try-ninekey-topbar": ("home-try-ninekey-topbar", PHONE, ()),
    # First launch
    "phone-welcome": ("onboarding-welcome", PHONE, ()),
    "phone-layout": ("onboarding-layout-26", PHONE, ()),
    "phone-input": ("onboarding-input-shuangpin", PHONE, ()),
    "phone-enable": ("onboarding-enable", PHONE, ()),
    "phone-feel": ("onboarding-feel", PHONE, ()),
    "phone-try-typing": ("onboarding-try-typing", PHONE, ()),
    # The keyboard tab and its pages
    "phone-appearance": ("appearance-input", PHONE, ()),
    "phone-appearance-ninekey": ("appearance-input-ninekey", PHONE, ()),
    "phone-ninekey-settings": ("appearance-ninekey-topbar", PHONE, ()),
    "phone-keys": ("keys-gestures", PHONE, ()),
    "phone-swipe-schemes": ("swipe-schemes", PHONE, ()),
    "phone-swipe-terminal": ("swipe-symbols-terminal", PHONE, ()),
    # Packages and settings
    "phone-packages": ("packages-tab", PHONE, ()),
    "phone-input-methods": ("input-methods", PHONE, ()),
    "phone-settings": ("settings-root", PHONE, ()),
    # The previews as standalone cards
    "keyboard-26": ("appearance-input", CARD, PREVIEW_CARD),
    "keyboard-ninekey": ("appearance-input-ninekey", CARD, PREVIEW_CARD),
}

def compose(shots: Path, only: list[str] | None = None) -> list[Path]:
    written: list[Path] = []
    for name, (shot, kind, extra) in SUBJECTS_SPEC.items():
        if only and name not in only:
            continue
        for appearance in ("light", "dark"):
            source = shots / f"{shot}-{appearance}.png"
            if not source.exists():
                print(f"  skip {name}-{appearance}: {source.name} missing", file=sys.stderr)
                continue
            image = Image.open(source).convert("RGB")
            subject = frame_phone(image) if kind == PHONE else frame_card(image, *extra)
            path = SUBJECTS / f"{name}-{appearance}.webp"
            save_webp(subject, path)
            written.append(path)
            print(f"  {path.relative_to(REPO)}  {subject.width}×{subject.height}  {path.stat().st_size // 1024} KB")
    return written


# A Chinese face for the share card's text. macOS ships it; elsewhere the card goes out
# with the mark alone rather than with tofu boxes.
CJK_FONT = "/System/Library/Fonts/Hiragino Sans GB.ttc"
CJK_REGULAR, CJK_BOLD = 0, 2  # faces inside the collection: W3 and W6


def bake_share_card(size: tuple[int, int], out_path: Path, font_scale: float = 1.0) -> Path:
    """The share card: the home light field, the mark and its name, and two phones.

    Social crawlers run no CSS or JS, so this one has to be a finished picture. It is
    painted with the same recipe as the site's hero (tokens.css `--home-*`,
    HomeAtmosphere.swift): backdrop gradient, keycap grid under a spotlight, a highlight
    from the top left.
    """
    W, H = size
    top, mid, base = (0xFD, 0xEC, 0xE8), (0xFC, 0xE7, 0xE3), (0xFF, 0xFB, 0xFB)
    canvas = Image.new("RGB", (W, H))
    px = canvas.load()
    for y in range(H):
        t = y / (H - 1)
        color = lerp(top, mid, t / 0.34) if t < 0.34 else lerp(mid, base, min(1, (t - 0.34) / 0.44))
        for x in range(W):
            px[x, y] = color
    canvas = canvas.convert("RGBA")

    # Keycap grid: 44×38 keys at the app's pitch, under an elliptical spotlight.
    kw, kh, gap = 44, 38, 22
    cx, cy = round(W * 0.26), round(H * 0.36)
    for row in range(-1, H // (kh + 20) + 2):
        for col in range(-1, W // (kw + gap) + 2):
            x0, y0 = col * (kw + gap), row * (kh + 20) - 8
            r = (((x0 + kw / 2 - cx) / 343) ** 2 + ((y0 + kh / 2 - cy) / 216) ** 2) ** 0.5
            alpha = 1.0 if r < 0.34 else max(0.0, 1 - (r - 0.34) / 0.58)
            if alpha <= 0:
                continue
            key = Image.new("RGBA", (kw, kh), (0, 0, 0, 0))
            kd = ImageDraw.Draw(key)
            for yy in range(kh):
                fill = round(255 * lerp((0.34,), (0.05,), yy / (kh - 1))[0])
                kd.line([(0, yy), (kw, yy)], fill=(255, 255, 255, fill))
            kd.rounded_rectangle([0, 0, kw - 1, kh - 1], radius=10, outline=(255, 255, 255, 102), width=1)
            mask = Image.new("L", (kw, kh), 0)
            ImageDraw.Draw(mask).rounded_rectangle([0, 0, kw - 1, kh - 1], radius=10, fill=255)
            key.putalpha(Image.composite(key.getchannel("A"), Image.new("L", (kw, kh), 0), mask))
            key.putalpha(key.getchannel("A").point(lambda v: round(v * alpha)))
            canvas.alpha_composite(key, (x0, y0))

    # Highlight from the top left, as on the app's home.
    hx, hy = 0.30 * W, 0.18 * H
    far = ((max(hx, W - hx)) ** 2 + (max(hy, H - hy)) ** 2) ** 0.5 * 0.56
    light = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    lp = light.load()
    for y in range(0, H, 2):
        for x in range(0, W, 2):
            a = max(0.0, 1 - ((x - hx) ** 2 + (y - hy) ** 2) ** 0.5 / far) * 0.22
            if a > 0.004:
                lp[x, y] = (0xF5, 0xB1, 0x9D, round(255 * a))
    canvas = Image.alpha_composite(canvas, light.resize((W, H), Image.BILINEAR))

    # The mark, and what it is.
    k = W / 1800  # everything below is laid out on the 1800-wide card and scaled with it
    wing = Image.open(BRAND / "wing-light.webp").convert("RGBA")
    wing = wing.resize((round(400 * k), round(wing.height * 400 * k / wing.width)), Image.LANCZOS)
    canvas.alpha_composite(wing, (round(120 * k), round(150 * k)))
    if Path(CJK_FONT).exists():
        draw = ImageDraw.Draw(canvas)
        name = ImageFont.truetype(CJK_FONT, round(112 * k * font_scale), index=CJK_BOLD)
        regular = ImageFont.truetype(CJK_FONT, round(48 * k * font_scale), index=CJK_REGULAR)
        draw.text((round(126 * k), round(640 * k)), "蜻蜓输入法", font=name, fill=(0x27, 0x1C, 0x19))
        draw.text((round(128 * k), round(790 * k)), "iOS 上的 Rime 输入法。", font=regular, fill=(0x65, 0x4E, 0x48))
        draw.text((round(128 * k), round(862 * k)), "引擎跑在键盘里，键盘不联网。", font=regular, fill=(0x65, 0x4E, 0x48))

    # Two phones on the right: 外观与输入 behind, the home 试打 in front.
    def scaled(subject: str, factor: float) -> Image.Image:
        image = Image.open(SUBJECTS / f"{subject}-light.webp").convert("RGBA")
        return image.resize((round(image.width * factor * k), round(image.height * factor * k)), Image.LANCZOS)

    canvas.alpha_composite(scaled("phone-appearance", 0.58), (round(1300 * k), round(330 * k)))
    canvas.alpha_composite(scaled("phone-try", 0.62), (round(1120 * k), round(60 * k)))
    out_path.parent.mkdir(parents=True, exist_ok=True)
    if out_path.suffix == ".webp":
        canvas.convert("RGB").save(out_path, "WEBP", quality=86, method=6)
    else:
        canvas.convert("RGB").save(out_path, "PNG", optimize=True)
    print(f"  {out_path.relative_to(REPO)}  {W}×{H}  {out_path.stat().st_size // 1024} KB")
    return out_path


def bake_og() -> Path:
    """Both share pictures: the card social sites fetch, and the one the READMEs embed."""
    bake_share_card((1800, 1120), OG)
    return bake_share_card((1600, 1000), README_HERO)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--shots", required=True, help="directory of walkthrough.py output")
    parser.add_argument("--only", nargs="*", help="subject names to rebuild")
    parser.add_argument("--og", action="store_true", help="also bake the share card and the README picture")
    args = parser.parse_args()
    compose(Path(args.shots), args.only)
    if args.og:
        bake_og()
    return 0


if __name__ == "__main__":
    sys.exit(main())
