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
	title: "蜻蜓输入法 — 顺手的本地离线 Rime 输入法 · 蜻蜓 AI 工坊",
	description:
		"面向 iPhone 与 iPad 的本地离线 Rime 中文输入法，内置万象标准版与蜻蜓五笔，覆盖六大布局、DFPR v3 本地智能内核、6 款皮肤与 Terminal 终端键盘，更带来零代码「蜻蜓 AI 工坊」与 5 款官方内置拓展，打造随你生长的专属键盘。",
	statusLabel: "iPhone 与 iPad · 本地离线 Rime · 蜻蜓 AI 工坊",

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

	/** Public community & feedback channels matching App AboutView and README. */
	communityLinks: [
		{ label: "小红书", href: "https://xhslink.com/o/A3NlR6Z5CFI" },
		{ label: "Telegram 交流群", href: "https://t.me/+07hrUwDB_0RkNWE1" },
		{
			label: "问题反馈",
			href: "https://github.com/CaicoLeung/dragonfly-app/issues",
		},
	] as const,
} as const;

export const hasLiveAppStoreUrl = siteConfig.appStoreUrl.trim().length > 0;
export const hasLiveTestFlightUrl = siteConfig.testFlightUrl.trim().length > 0;
