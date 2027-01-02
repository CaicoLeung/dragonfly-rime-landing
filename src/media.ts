import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";
import badgeChars1k from "./assets/badges/chars-1k.webp";
import badgeChars1m from "./assets/badges/chars-1m.webp";
import badgeChars10k from "./assets/badges/chars-10k.webp";
import badgeChars50k from "./assets/badges/chars-50k.webp";
import badgeChars100k from "./assets/badges/chars-100k.webp";
import badgeStreak100 from "./assets/badges/streak-100.webp";
import lightFieldDark from "./assets/brand/light-field-dark.webp";
import lightFieldLight from "./assets/brand/light-field-light.webp";
import wingDark from "./assets/brand/wing-dark.webp";
import wingLight from "./assets/brand/wing-light.webp";
import editorialEngineGlyphs from "./assets/editorial/engine-glyphs.webp";
import editorialEngineLocalFlow from "./assets/editorial/engine-local-flow.webp";
import editorialEngineSpatial from "./assets/editorial/engine-spatial.webp";
import editorialFeelSwitches from "./assets/editorial/feel-switches.webp";
import editorialLayoutsCraft from "./assets/editorial/layouts-craft.webp";
import editorialOfflineSanctuary from "./assets/editorial/offline-sanctuary.webp";
import editorialPackagesModules from "./assets/editorial/packages-modules.webp";
import editorialSwipeTrackpad from "./assets/editorial/swipe-trackpad.webp";
import keyboard26Dark from "./assets/subjects/keyboard-26-dark.webp";
import keyboard26Light from "./assets/subjects/keyboard-26-light.webp";
import keyboardNinekeyDark from "./assets/subjects/keyboard-ninekey-dark.webp";
import keyboardNinekeyLight from "./assets/subjects/keyboard-ninekey-light.webp";
import phoneAppearanceDark from "./assets/subjects/phone-appearance-dark.webp";
import phoneAppearanceLight from "./assets/subjects/phone-appearance-light.webp";
import phoneFeelDark from "./assets/subjects/phone-feel-dark.webp";
import phoneFeelLight from "./assets/subjects/phone-feel-light.webp";
import phoneHomeDark from "./assets/subjects/phone-home-dark.webp";
import phoneHomeLight from "./assets/subjects/phone-home-light.webp";
import phonePackagesDark from "./assets/subjects/phone-packages-dark.webp";
import phonePackagesLight from "./assets/subjects/phone-packages-light.webp";
import phoneSwipeMarkdownDark from "./assets/subjects/phone-swipe-markdown-dark.webp";
import phoneSwipeMarkdownLight from "./assets/subjects/phone-swipe-markdown-light.webp";
import phoneSwipePickerDark from "./assets/subjects/phone-swipe-picker-dark.webp";
import phoneSwipePickerLight from "./assets/subjects/phone-swipe-picker-light.webp";

export type SubjectName =
	| "phone-home"
	| "keyboard-26"
	| "phone-packages"
	| "keyboard-ninekey"
	| "phone-appearance"
	| "phone-feel"
	| "phone-swipe-markdown"
	| "phone-swipe-picker";

export type YujiBadgeName =
	| "chars-1k"
	| "chars-10k"
	| "chars-50k"
	| "chars-100k"
	| "streak-100"
	| "chars-1m";

export type EditorialArtName =
	| "layouts-craft"
	| "engine-spatial"
	| "engine-local-flow"
	| "engine-glyphs"
	| "packages-modules"
	| "feel-switches"
	| "swipe-trackpad"
	| "offline-sanctuary";

export interface EditorialArtMedia {
	avifSrcSet: string;
	webpSrc: string;
	webpSrcSet: string;
	sizes: string;
	width: number;
	height: number;
}

export interface YujiBadgeMedia {
	avifSrcSet: string;
	webpSrc: string;
	webpSrcSet: string;
	sizes: string;
	width: number;
	height: number;
}

export type SceneVariant = "wide" | "portrait" | "duo";

/**
 * Silhouette families shared by the subject assets. Selects the corner radius of the box-shadow that
 * stands in for a `drop-shadow`, so it has to match the real outline of the asset.
 */
export type SubjectShape = "phone" | "keyboard";

export interface Subject {
	/** Subject asset stem under `src/assets/subjects/`, without `-light`/`-dark` and extension. */
	name: SubjectName;
	shape: SubjectShape;
	/** Horizontal position of the subject's centre, as a percentage of the scene width. */
	x: number;
	/** Vertical offset from the scene's bottom edge, as a percentage of the scene height. */
	bottom: number;
	/** Rendered height as a percentage of the scene height. */
	height: number;
	/** Stacking order; higher sits in front. */
	z: number;
	/** Entrance direction on scroll. */
	from: "left" | "right" | "down";
	/** Alt text describing the product screen. */
	alt: string;
	width: number;
	heightPx: number;
	/** Pin the light/dark asset regardless of the visitor's theme, for side-by-side showcases. */
	theme?: "light" | "dark";
	/** Compact (phone-width) overrides. Omitted fields fall back to the desktop value. */
	compact?: Partial<Pick<Subject, "x" | "bottom" | "height">>;
	/** Load eagerly (above the fold). */
	priority?: boolean;
}

export interface PreloadImage {
	href?: string;
	imagesrcset?: string;
	imagesizes?: string;
	type?: string;
	media?: string;
	fetchpriority?: "high" | "low" | "auto";
}

export interface SubjectMedia {
	lightAvifSrcSet: string;
	darkAvifSrcSet: string;
	lightWebpSrc: string;
	lightWebpSrcSet: string;
	darkWebpSrc: string;
	darkWebpSrcSet: string;
}

/** Scene canvas aspect ratios; must match `.subject-scene*` in global.css. */
export const SCENE_AR: Record<
	SceneVariant,
	{ desktop: number; compact: number }
> = {
	wide: { desktop: 1600 / 1020, compact: 1600 / 1260 },
	portrait: { desktop: 1080 / 1180, compact: 1080 / 1240 },
	duo: { desktop: 1600 / 740, compact: 1600 / 1080 },
};

const AVIF_QUALITY = 65;
const WEBP_QUALITY = 82;
const EDITORIAL_AVIF_QUALITY = 72;
const EDITORIAL_WEBP_QUALITY = 86;
const LIGHT_FIELD_WEBP_QUALITY = 80;
const PHONE_WIDTHS = [420, 600, 860];
const KEYBOARD_WIDTHS = [500, 1000, 1220];
const EDITORIAL_WIDE_WIDTHS = [640, 960, 1344];
const EDITORIAL_CARD_WIDTHS = [560, 840, 1152];
const YUJI_BADGE_WIDTHS = [160, 280, 384];
/** Matches `.yuji-badge__media` CSS `width: clamp(5.5rem, 11vw, 7.25rem)` (88px–116px). */
export const YUJI_BADGE_SIZES =
	"(max-width: 618px) 92px, (max-width: 960px) 13vw, 116px";
const WING_WIDTH = 320;
const WING_HEIGHT = 162;
const LIGHT_FIELD_WIDTH = 760;
const LIGHT_FIELD_HEIGHT = 440;

const YUJI_BADGE_ASSETS: Record<YujiBadgeName, ImageMetadata> = {
	"chars-1k": badgeChars1k,
	"chars-10k": badgeChars10k,
	"chars-50k": badgeChars50k,
	"chars-100k": badgeChars100k,
	"streak-100": badgeStreak100,
	"chars-1m": badgeChars1m,
};

const EDITORIAL_ART_ASSETS: Record<EditorialArtName, ImageMetadata> = {
	"layouts-craft": editorialLayoutsCraft,
	"engine-spatial": editorialEngineSpatial,
	"engine-local-flow": editorialEngineLocalFlow,
	"engine-glyphs": editorialEngineGlyphs,
	"packages-modules": editorialPackagesModules,
	"feel-switches": editorialFeelSwitches,
	"swipe-trackpad": editorialSwipeTrackpad,
	"offline-sanctuary": editorialOfflineSanctuary,
};

const SUBJECT_ASSETS: Record<
	SubjectName,
	{ light: ImageMetadata; dark: ImageMetadata }
> = {
	"phone-home": { light: phoneHomeLight, dark: phoneHomeDark },
	"keyboard-26": { light: keyboard26Light, dark: keyboard26Dark },
	"phone-packages": { light: phonePackagesLight, dark: phonePackagesDark },
	"keyboard-ninekey": {
		light: keyboardNinekeyLight,
		dark: keyboardNinekeyDark,
	},
	"phone-appearance": {
		light: phoneAppearanceLight,
		dark: phoneAppearanceDark,
	},
	"phone-feel": { light: phoneFeelLight, dark: phoneFeelDark },
	"phone-swipe-markdown": {
		light: phoneSwipeMarkdownLight,
		dark: phoneSwipeMarkdownDark,
	},
	"phone-swipe-picker": {
		light: phoneSwipePickerLight,
		dark: phoneSwipePickerDark,
	},
};

/** Compute the responsive `sizes` attribute matching `.subject-scene` CSS geometry. */
export function computeSubjectSizes(s: Subject, variant: SceneVariant): string {
	const arSpec = SCENE_AR[variant];
	const ar = s.width / s.heightPx;
	const ch = s.compact?.height ?? s.height;
	const compactVw = Math.ceil((92 * (ch / 100) * ar) / arSpec.compact);
	const desktopRatio = ((s.height / 100) * ar) / arSpec.desktop;
	const midVw = Math.ceil(92 * desktopRatio);
	if (variant === "portrait") {
		const desktopPx = Math.ceil(472 * desktopRatio);
		return `(max-width: 759px) ${compactVw}vw, (max-width: 879px) ${midVw}vw, ${desktopPx}px`;
	}
	const desktopPx = Math.ceil(1024 * desktopRatio);
	return `(max-width: 759px) ${compactVw}vw, (max-width: 1104px) ${midVw}vw, ${desktopPx}px`;
}

/** Resolve optimized AVIF and WebP variants for the shared adaptive wing mark. */
export async function getWingMedia() {
	const [lightAvif, lightWebp, darkAvif, darkWebp] = await Promise.all([
		getImage({
			src: wingLight,
			width: WING_WIDTH,
			format: "avif",
			quality: AVIF_QUALITY,
		}),
		getImage({
			src: wingLight,
			width: WING_WIDTH,
			format: "webp",
			quality: WEBP_QUALITY,
		}),
		getImage({
			src: wingDark,
			width: WING_WIDTH,
			format: "avif",
			quality: AVIF_QUALITY,
		}),
		getImage({
			src: wingDark,
			width: WING_WIDTH,
			format: "webp",
			quality: WEBP_QUALITY,
		}),
	]);

	return {
		lightAvif,
		lightWebp,
		darkAvif,
		darkWebp,
		width: WING_WIDTH,
		height: WING_HEIGHT,
	};
}

/** Resolve content-hashed WebP light-field textures for Hero and SubjectScene backdrops. */
export async function getLightFieldMedia() {
	const [lightWebp, darkWebp] = await Promise.all([
		getImage({
			src: lightFieldLight,
			width: LIGHT_FIELD_WIDTH,
			format: "webp",
			quality: LIGHT_FIELD_WEBP_QUALITY,
		}),
		getImage({
			src: lightFieldDark,
			width: LIGHT_FIELD_WIDTH,
			format: "webp",
			quality: LIGHT_FIELD_WEBP_QUALITY,
		}),
	]);

	return {
		lightWebp,
		darkWebp,
		width: LIGHT_FIELD_WIDTH,
		height: LIGHT_FIELD_HEIGHT,
	};
}

/** Resolve responsive AVIF and WebP srcsets for a Yuji badge render. */
export async function getYujiBadgeMedia(
	name: YujiBadgeName,
): Promise<YujiBadgeMedia> {
	const src = YUJI_BADGE_ASSETS[name];
	const maxWidth = YUJI_BADGE_WIDTHS[YUJI_BADGE_WIDTHS.length - 1];
	const [avif, webp] = await Promise.all([
		getImage({
			src,
			widths: YUJI_BADGE_WIDTHS,
			format: "avif",
			quality: AVIF_QUALITY,
		}),
		getImage({
			src,
			width: maxWidth,
			widths: YUJI_BADGE_WIDTHS,
			format: "webp",
			quality: WEBP_QUALITY,
		}),
	]);

	return {
		avifSrcSet: avif.srcSet.attribute,
		webpSrc: webp.src,
		webpSrcSet: webp.srcSet.attribute,
		sizes: YUJI_BADGE_SIZES,
		width: maxWidth,
		height: maxWidth,
	};
}

/** Resolve responsive AVIF and WebP srcsets for a bespoke studio editorial artwork. */
export async function getEditorialArtMedia(
	name: EditorialArtName,
	sizes = "(max-width: 760px) 94vw, (max-width: 1248px) 90vw, 1180px",
): Promise<EditorialArtMedia> {
	const src = EDITORIAL_ART_ASSETS[name];
	const isWide = src.width / src.height > 1.5;
	const widths = isWide ? EDITORIAL_WIDE_WIDTHS : EDITORIAL_CARD_WIDTHS;
	const maxWidth = widths[widths.length - 1];

	const [avif, webp] = await Promise.all([
		getImage({
			src,
			widths,
			format: "avif",
			quality: EDITORIAL_AVIF_QUALITY,
		}),
		getImage({
			src,
			width: maxWidth,
			widths,
			format: "webp",
			quality: EDITORIAL_WEBP_QUALITY,
		}),
	]);

	return {
		avifSrcSet: avif.srcSet.attribute,
		webpSrc: webp.src,
		webpSrcSet: webp.srcSet.attribute,
		sizes,
		width: src.width,
		height: src.height,
	};
}

/** Resolve responsive AVIF and WebP srcsets for a light/dark subject pair. */
export async function getSubjectMedia(
	name: SubjectName,
): Promise<SubjectMedia> {
	const { light, dark } = SUBJECT_ASSETS[name];
	const widths = light.width < light.height ? PHONE_WIDTHS : KEYBOARD_WIDTHS;
	const maxWidth = widths[widths.length - 1];

	const [lightAvif, darkAvif, lightWebp, darkWebp] = await Promise.all([
		getImage({
			src: light,
			widths,
			format: "avif",
			quality: AVIF_QUALITY,
		}),
		getImage({
			src: dark,
			widths,
			format: "avif",
			quality: AVIF_QUALITY,
		}),
		getImage({
			src: light,
			width: maxWidth,
			widths,
			format: "webp",
			quality: WEBP_QUALITY,
		}),
		getImage({
			src: dark,
			width: maxWidth,
			widths,
			format: "webp",
			quality: WEBP_QUALITY,
		}),
	]);

	return {
		lightAvifSrcSet: lightAvif.srcSet.attribute,
		darkAvifSrcSet: darkAvif.srcSet.attribute,
		lightWebpSrc: lightWebp.src,
		lightWebpSrcSet: lightWebp.srcSet.attribute,
		darkWebpSrc: darkWebp.src,
		darkWebpSrcSet: darkWebp.srcSet.attribute,
	};
}

/** Build theme-matched AVIF preload descriptors for the header and hero wing mark. */
export async function getWingPreloads(): Promise<PreloadImage[]> {
	const wing = await getWingMedia();
	return [
		{
			href: wing.lightAvif.src,
			type: "image/avif",
			media: "(prefers-color-scheme: light)",
			fetchpriority: "high",
		},
		{
			href: wing.darkAvif.src,
			type: "image/avif",
			media: "(prefers-color-scheme: dark)",
			fetchpriority: "high",
		},
	];
}

/** Build theme-matched responsive AVIF preload descriptors for priority hero subjects. */
export async function getHeroSubjectPreloads(
	subjects: Subject[],
	variant: SceneVariant = "wide",
): Promise<PreloadImage[]> {
	const prioritySubjects = subjects.filter((subject) => subject.priority);
	const resolved = await Promise.all(
		prioritySubjects.map(async (subject) => ({
			subject,
			media: await getSubjectMedia(subject.name),
			sizes: computeSubjectSizes(subject, variant),
		})),
	);

	const preloads: PreloadImage[] = [];
	for (const { subject, media, sizes } of resolved) {
		if (subject.theme !== undefined) {
			preloads.push({
				imagesrcset:
					subject.theme === "dark"
						? media.darkAvifSrcSet
						: media.lightAvifSrcSet,
				imagesizes: sizes,
				type: "image/avif",
				fetchpriority: "high",
			});
			continue;
		}

		preloads.push(
			{
				imagesrcset: media.lightAvifSrcSet,
				imagesizes: sizes,
				type: "image/avif",
				media: "(prefers-color-scheme: light)",
				fetchpriority: "high",
			},
			{
				imagesrcset: media.darkAvifSrcSet,
				imagesizes: sizes,
				type: "image/avif",
				media: "(prefers-color-scheme: dark)",
				fetchpriority: "high",
			},
		);
	}
	return preloads;
}
