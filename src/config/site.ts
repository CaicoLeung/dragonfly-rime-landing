/**
 * Dragonfly landing site configuration.
 *
 * `appStoreUrl` is the one field to change at launch. While it is empty the site states
 * the current status plainly and links nowhere: no placeholder links, dates or prices.
 */
export const siteConfig = {
	brandName: "蜻蜓输入法",
	brandEnglish: "Dragonfly",
	title: "蜻蜓输入法 — iPhone 与 iPad 上的本地离线 Rime 输入法",
	description:
		"iOS 上的 Rime 输入法，引擎跑在键盘里，键盘不联网。打开就能打字：万象标准版随 App 自带，26 键全拼与 9 种双拼、九宫格，按键音与触感。",
	platformLabel: "iPhone 与 iPad 上的 Rime 输入法",

	/**
	 * PLACEHOLDER: the live `https://apps.apple.com/...` product URL once published, e.g.
	 * "https://apps.apple.com/app/id0000000000". Filling it in turns every call to action
	 * into a real link.
	 */
	appStoreUrl: "",
	appStoreReadyLabel: "前往 App Store 获取",
	ctaNoteLive: "支持 iPhone 与 iPad",
	appStorePendingLabel: "尚未上架 App Store",
	ctaNote: "TestFlight 测试中 · 支持 iPhone 与 iPad",

	/** Where the app's README sends people with problems: the public issue tracker. */
	supportUrl: "https://github.com/CaicoLeung/dragonfly-app/issues",
	supportLabel: "反馈问题",
} as const;

export const hasLiveAppStoreUrl = siteConfig.appStoreUrl.trim().length > 0;
