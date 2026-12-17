#!/usr/bin/env node
// Verify that every text/surface pairing the site relies on clears WCAG AA (4.5:1),
// in light and in dark. Reads the hex values straight from src/styles/tokens.css.
//
//   node tools/contrast.mjs
//
// Exits non-zero and names the failing pair, so a palette tweak that quietly drops a
// caption below the line is caught before it ships.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "../src/styles/tokens.css"), "utf8");

/** Parse one `:root { … }` style block into a flat var → value map. */
function varsOf(block) {
	const map = {};
	for (const [, name, value] of block.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
		map[name] = value.trim();
	}
	return map;
}

const lightBlock = css.slice(
	css.indexOf(":root {"),
	css.indexOf("@media (prefers-color-scheme: dark)"),
);
const darkBlock = css.slice(
	css.indexOf("@media (prefers-color-scheme: dark)"),
	css.indexOf("@media (prefers-reduced-transparency"),
);
const light = varsOf(lightBlock);
const dark = { ...light, ...varsOf(darkBlock) };

function channel(hex, index) {
	return parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16) / 255;
}

/** sRGB relative luminance (WCAG 2.x). Accepts #rgb or #rrggbb. */
function luminance(hex) {
	const expanded =
		hex.length === 4 ? `#${[...hex.slice(1)].map((c) => c + c).join("")}` : hex;
	const [r, g, b] = [0, 1, 2].map((i) => {
		const c = channel(expanded, i);
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}

/** Resolve `color-mix(in srgb, X 88%, Y)` on an opaque backdrop, which is how captions use it. */
function resolve(name, palette) {
	const value = palette[name];
	const mix = value.match(
		/^color-mix\(in srgb, (#[0-9a-f]{6}) (\d+)%\s*,\s*(#[0-9a-f]{6})\)$/i,
	);
	if (!mix) return value;
	const [, a, pct, b] = mix;
	const weight = Number(pct) / 100;
	return (
		"#" +
		[0, 1, 2]
			.map((i) =>
				Math.round(
					channel(a, i) * 255 * weight + channel(b, i) * 255 * (1 - weight),
				)
					.toString(16)
					.padStart(2, "0"),
			)
			.join("")
	);
}

// [foreground, background, minimum, what it is]
const PAIRS = [
	["label", "bg", 4.5, "body on canvas"],
	["label", "bg-cell", 4.5, "body on card"],
	["label", "bg-grouped", 4.5, "body on grouped band"],
	["label", "accent-wash", 4.5, "body on accent wash"],
	["label-2", "bg", 4.5, "secondary on canvas"],
	["label-2", "bg-cell", 4.5, "secondary on card"],
	["label-2", "bg-grouped", 4.5, "secondary on grouped band"],
	["label-3", "bg", 4.5, "caption on canvas"],
	["label-3", "bg-cell", 4.5, "caption on card"],
	["accent-text", "bg", 4.5, "accent text on canvas"],
	["accent-text", "bg-cell", 4.5, "accent text on card"],
	["accent-text", "accent-wash", 4.5, "accent text on accent wash"],
	["cta-fg", "cta-bg", 4.5, "button label on button fill"],
	["cta-fg", "cta-bg-hover", 4.5, "button label on hover fill"],
	["badge-fg", "badge-bg", 4.5, "badge label on badge fill"],
	["label", "home-top", 4.5, "hero title on the top of the light field"],
	["label", "home-mid", 4.5, "hero title on the middle of the light field"],
	["label-2", "home-top", 4.5, "hero lead on the top of the light field"],
];

let failed = 0;
for (const [theme, palette] of [
	["light", light],
	["dark", dark],
]) {
	console.log(`\n${theme}`);
	for (const [fg, bg, min, what] of PAIRS) {
		const ratio = contrast(resolve(fg, palette), resolve(bg, palette));
		const ok = ratio >= min;
		if (!ok) failed += 1;
		console.log(
			`  ${ok ? "ok  " : "FAIL"} ${ratio.toFixed(2).padStart(5)}:1  (min ${min})  ${fg} on ${bg} — ${what}`,
		);
	}
}

console.log(
	failed === 0 ? "\nall pairs pass" : `\n${failed} pair(s) below ${4.5}:1`,
);
process.exit(failed === 0 ? 0 : 1);
