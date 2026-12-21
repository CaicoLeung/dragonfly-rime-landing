import type { Subject, YujiBadgeName } from "@/media";

type PhoneSubjectOptions = Omit<Subject, "width" | "heightPx" | "shape">;
type KeyboardSubjectOptions = Omit<
	Subject,
	"name" | "width" | "heightPx" | "shape"
> & {
	name: "keyboard-26" | "keyboard-ninekey";
};

/** Framed iPhone 16 (@3x -> 860×1800) transparent subject helper. */
const phoneSubject = (opts: PhoneSubjectOptions): Subject => ({
	...opts,
	shape: "phone",
	width: 860,
	heightPx: 1800,
});

/** Standalone floating Dragonfly keyboard card (1220×924) helper. */
const keyboardSubject = (opts: KeyboardSubjectOptions): Subject => ({
	...opts,
	shape: "keyboard",
	width: 1220,
	heightPx: 924,
});

/** Shared side-by-side light/dark keyboard duo geometry. */
const duoKeyboardSubjects = (
	name: "keyboard-26" | "keyboard-ninekey",
	lightAlt: string,
	darkAlt: string,
): Subject[] => [
	keyboardSubject({
		name,
		x: 30,
		bottom: 8,
		height: 74,
		z: 1,
		from: "left",
		alt: lightAlt,
		theme: "light",
		compact: { x: 35, bottom: 6, height: 50 },
	}),
	keyboardSubject({
		name,
		x: 70,
		bottom: 18,
		height: 74,
		z: 0,
		from: "right",
		alt: darkAlt,
		theme: "dark",
		compact: { x: 66, bottom: 46, height: 48 },
	}),
];

export const heroSubjects: Subject[] = [
	phoneSubject({
		name: "phone-home",
		x: 27,
		bottom: 4,
		height: 90,
		z: 1,
		from: "left",
		alt: "蜻蜓输入法主 App 暖光场首页与试打入口",
		compact: { x: 50, bottom: 3, height: 92 },
		priority: true,
	}),
	keyboardSubject({
		name: "keyboard-26",
		x: 68,
		bottom: 10,
		height: 58,
		z: 0,
		from: "right",
		alt: "蜻蜓主题 26 键键盘与候选栏",
		compact: { x: 75, bottom: 55, height: 39 },
		priority: true,
	}),
];

export const nineKeyDuoSubjects: Subject[] = duoKeyboardSubjects(
	"keyboard-ninekey",
	"浅色外观下的 iPhone 中文九宫格侧栏分词键盘",
	"深色外观下的 iPhone 中文九宫格侧栏分词键盘",
);

export const packagesSubjects: Subject[] = [
	phoneSubject({
		name: "phone-packages",
		x: 50,
		bottom: 4,
		height: 91,
		z: 1,
		from: "down",
		alt: "方案包目录：万象标准版使用中，以及雾凇、白霜、万象 Pro 方案包与语法模型",
	}),
];

export const feelSubjects: Subject[] = [
	phoneSubject({
		name: "phone-appearance",
		x: 31,
		bottom: 4,
		height: 91,
		z: 1,
		from: "left",
		alt: "外观与输入设置：实时预览、主题、高度档位与编码显示",
		compact: { x: 50, bottom: 3, height: 92 },
	}),
	phoneSubject({
		name: "phone-feel",
		x: 69,
		bottom: 2,
		height: 89,
		z: 0,
		from: "right",
		alt: "手感与声音设置：震感与按键音四档调节及音色选择",
		compact: { x: 82, bottom: 38, height: 54 },
	}),
];

export const themeDuoSubjects: Subject[] = duoKeyboardSubjects(
	"keyboard-26",
	"浅色外观下的蜻蜓主题 26 键键盘",
	"深色外观下的蜻蜓主题 26 键键盘",
);

export const swipeSubjects: Subject[] = [
	phoneSubject({
		name: "phone-swipe-markdown",
		x: 34,
		bottom: 4,
		height: 87,
		z: 1,
		from: "left",
		alt: "26 键 Markdown 划动符号实时预览",
		compact: { x: 38, bottom: 3, height: 87 },
	}),
	phoneSubject({
		name: "phone-swipe-picker",
		x: 69,
		bottom: 10,
		height: 81,
		z: 0,
		from: "right",
		alt: "7 套内置划动符号方案与自定义方案入口",
		compact: { x: 76, bottom: 26, height: 64 },
	}),
];

export const layouts = [
	{
		title: "拼音 26 键",
		badge: "全拼 + 15 种双拼",
		active: true,
		description:
			"覆盖自然码、小鹤、微软、搜狗、智能 ABC、紫光、拼音加加、首道、国标、万象、自然龙、汉心龙、乱序17、蓝天、大牛；支持 12 套双拼键位助记、还原全拼显示与 26 键数字九宫格。",
	},
	{
		title: "中文九宫格",
		badge: "iPhone · 双外形",
		active: false,
		description:
			"提供顶栏分词与侧栏分词两种外形，可选数字优先或字母优先键帽、四向划动或长按横条字母手势，拼音空格上划直接出 0。",
	},
	{
		title: "五笔",
		badge: "随包内置 · 三版",
		active: true,
		description:
			"内置蜻蜓五笔，86 / 98 / 新世纪三版码表零部署切换；支持五笔拼音混输、z 键拼音反查与万能通配，提供关闭、精简键名、完整字根三档字根键帽。",
	},
	{
		title: "笔画",
		badge: "iPhone · 内置",
		active: false,
		description:
			"内置笔画输入法，提供标准布局与侧栏大键两种样式，不依赖方案包即可随时切换使用。",
	},
] as const;

export const packageList = [
	{
		name: "万象标准版",
		summary:
			"全拼、15 种双拼与九宫格开箱即用，自带斜杠指令、声调筛词、补码反查与大字集常用优先",
		badge: "随包自带",
		active: true,
	},
	{
		name: "蜻蜓五笔",
		summary:
			"86 / 98 / 新世纪三版码表零部署切换，支持 z 键拼音反查、万能通配与五笔拼音混输",
		badge: "随包自带",
		active: true,
	},
	{
		name: "雾凇拼音",
		summary: "每日更新现代热词，支持全拼、7 种双拼、九宫格与 uU 拼音拆字反查",
		badge: "按需安装",
		active: false,
	},
	{
		name: "白霜拼音",
		summary:
			"精修长句词频，支持全拼、6 种双拼与九宫格，独有候选栏中英互译与可选墨奇辅助码",
		badge: "按需安装",
		active: false,
	},
	{
		name: "万象 Pro 方案包",
		summary:
			"面向 26 键进阶，全拼与 15 种双拼可搭配自然码、小鹤、墨奇、虎码等 9 套直接 / 间接辅助码",
		badge: "9 套辅助码",
		active: false,
	},
	{
		name: "万象轻量版",
		summary: "体积更小，支持全拼、12 种双拼与九宫格，保留斜杠指令与成对包裹",
		badge: "轻量无声调",
		active: false,
	},
	{
		name: "万象 LTS 语法模型",
		summary:
			"独立增强包，提升长句与联想排序；iOS 26+ 支持 Apple 托管资源高速下载",
		badge: "排序增强",
		active: false,
	},
] as const;

export const swipePresets = [
	{ label: "微信输入法", accent: false },
	{ label: "搜狗输入法", accent: false },
	{ label: "百度输入法", accent: false },
	{ label: "讯飞输入法", accent: false },
	{ label: "万象拼音", accent: true },
	{ label: "Markdown", accent: true },
	{ label: "Terminal", accent: true },
	{ label: "YAML 导入导出", accent: false },
] as const;

export const swipeDetails = [
	{
		title: "直达符号面板",
		summary: "26 键上划表情键直达符号页，常用标点与符号无需层层切换",
	},
	{
		title: "光标与删键手势",
		summary:
			"双击空格出句号、长按空格移光标；退格长按连删，上划清空、下划多步撤回",
	},
	{
		title: "九宫格手势与自定义短语",
		summary:
			"九宫格支持四向划动 / 长按横条与空格上划 0；按方案包本地维护自定义短语",
	},
] as const;

export const yujiBadgeSpecs: ReadonlyArray<{
	name: YujiBadgeName;
	title: string;
	meta: string;
}> = [
	{ name: "chars-1k", title: "初毫", meta: "青白瓷 · 1 千字" },
	{ name: "chars-10k", title: "万言", meta: "拉丝银 · 1 万字" },
	{ name: "chars-50k", title: "铸字", meta: "古铜 · 5 万字" },
	{ name: "chars-100k", title: "朱印", meta: "朱砂漆 · 10 万字" },
	{ name: "streak-100", title: "百日长明", meta: "黑曜金 · 连续 100 天" },
	{ name: "chars-1m", title: "传世", meta: "羊脂玉 · 100 万字" },
];

// Deterministic 18×5 (90-day) decorative heatmap pattern for the Yuji preview card.
export const yujiHeatmapLevels: readonly number[] = [
	0, 1, 2, 1, 0, 2, 3, 2, 1, 2, 3, 4, 2, 1, 2, 3, 2, 1, 1, 2, 3, 2, 1, 3, 4, 3,
	2, 1, 2, 3, 3, 2, 1, 4, 3, 2, 2, 1, 2, 3, 2, 2, 3, 4, 3, 2, 0, 2, 4, 3, 2, 2,
	4, 3, 1, 0, 2, 2, 3, 1, 2, 3, 2, 3, 2, 1, 3, 4, 3, 3, 2, 4, 2, 1, 1, 2, 2, 0,
	1, 2, 3, 2, 3, 2, 2, 3, 4, 2, 3, 4,
];

export const trustDetails = [
	{
		title: "键盘不联网，权限边界清晰",
		description:
			"键盘扩展没有网络权限，基础中文打字、方案包读取、空间纠错与基础联想均不要求「允许完全访问」。开启后按需解锁按键音、触感、词典与触点校准持久保存、羽迹统计及键盘快启主 App，数据随时可在设置一键重置或删除。",
		icon: "shield",
	},
	{
		title: "一次往返，配好系统键盘",
		description:
			"首启引导按拼音与五笔分流，把添加键盘与可选的完全访问收进同一次系统设置往返，每步配有实时键面演示与手感试打，几分钟即可上手。",
		icon: "spark",
	},
	{
		title: "原子换包与灵动岛实况进度",
		description:
			"方案包下载校验并在后台暂存就绪后原子换入，切换或升级不中断输入，也不丢已学词典与全局偏好；下载与部署进度全程同步灵动岛与锁屏实况活动。",
		icon: "layers",
	},
	{
		title: "开源透明，尊重每一份上游词库",
		description:
			"内嵌开源 Rime（librime）引擎，内置与按需下载的方案包、语法模型及实录轴体音色均在 App 内「署名与许可」页完整列出作者、来源与许可全文。",
		icon: "book",
	},
] as const;
