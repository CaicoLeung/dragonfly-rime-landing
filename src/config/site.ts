/**
 * Dragonfly landing site configuration.
 *
 * Update before App Store launch:
 * - `appStoreUrl`: Set to the live `https://apps.apple.com/...` URL once published.
 *   Takes priority over `testFlightUrl`.
 * - `testFlightUrl`: Public TestFlight join URL shown before App Store launch.
 *   When both `appStoreUrl` and `testFlightUrl` are empty (`""`), the site renders
 *   a non-interactive "App Store 即将上线" pill.
 * - `supportUrl`: Optional public support or feedback URL (`""` hides the footer link).
 */
export const siteConfig = {
	brandName: "蜻蜓输入法",
	brandEnglish: "Dragonfly",
	title: "蜻蜓输入法 — 顺手的 iPhone 与 iPad 本地离线 Rime 中文输入法",
	description:
		"内置万象标准版词库的 iPhone 与 iPad 本地离线 Rime 中文输入法，支持九宫格、26 键全拼与 9 种双拼、10 款轴体按键音及 7 套划动符号预设。",
	statusLabel: "iPhone 与 iPad · 本地离线 Rime",

	/**
	 * PLACEHOLDER: Replace with real App Store URL when live.
	 * Example: "https://apps.apple.com/app/id0000000000"
	 */
	appStoreUrl: "",
	appStoreReadyLabel: "前往 App Store 获取",
	appStorePendingLabel: "App Store 即将上线",

	/** Public TestFlight beta invite link shown while App Store release is pending. */
	testFlightUrl: "https://testflight.apple.com/join/P8RJbdAt",
	testFlightReadyLabel: "加入 TestFlight 公测",
	testFlightNote: "通过 Apple TestFlight 体验 · 正式版即将上架 App Store",

	/**
	 * PLACEHOLDER: Optional public support URL once available.
	 */
	supportUrl: "",
} as const;

export const hasLiveAppStoreUrl = siteConfig.appStoreUrl.trim().length > 0;
export const hasLiveTestFlightUrl = siteConfig.testFlightUrl.trim().length > 0;
