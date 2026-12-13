/**
 * Dragonfly landing site configuration.
 *
 * Placeholder fields to update before App Store launch:
 * - `appStoreUrl`: Set to the live `https://apps.apple.com/...` product URL once published.
 *   While empty (`""`), the site renders a non-interactive "App Store 即将上线" state
 *   with no fake links, dates, or subscription traps.
 * - `supportUrl`: Optional public support or feedback URL once available (`""` hides link).
 */
export const siteConfig = {
	brandName: "蜻蜓输入法",
	brandEnglish: "Dragonfly",
	title: "蜻蜓输入法 — 顺手的 iPhone 与 iPad 本地离线 Rime 中文输入法",
	description:
		"为 iPhone 与 iPad 打造的本地离线 Rime 中文输入法，支持九宫格与 26 键全拼、双拼，装好方案包即可离线顺畅输入。",
	platformLabel: "iPhone 与 iPad 中文输入法",

	/**
	 * PLACEHOLDER: Replace with real App Store URL when live.
	 * Example: "https://apps.apple.com/app/id0000000000"
	 */
	appStoreUrl: "",
	appStoreReadyLabel: "前往 App Store 获取",
	appStorePendingLabel: "App Store 即将上线",
	appStorePendingNote: "支持 iPhone 与 iPad · 敬请期待",

	/**
	 * PLACEHOLDER: Optional public support URL once available.
	 */
	supportUrl: "",
} as const;

export const hasLiveAppStoreUrl = siteConfig.appStoreUrl.trim().length > 0;
