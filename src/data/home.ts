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
	"浅色外观下的九宫格拼音侧栏分词布局键盘",
	"深色外观下的九宫格拼音侧栏分词布局键盘",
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
		alt: "26 键 7 套内置划动符号方案与自定义方案入口",
		compact: { x: 76, bottom: 26, height: 64 },
	}),
];

export const layouts = [
	{
		title: "九宫格拼音",
		badge: "顶栏 / 侧栏分词",
		active: true,
		description:
			"提供顶栏分词布局与侧栏分词布局两种外形，可选数字优先或字母优先键帽、四向划动或长按横条字母手势，空格上划出 0，横屏自动切为选字 / 码字左右双栏。",
	},
	{
		title: "26 键拼音",
		badge: "全拼 + 15 种双拼",
		active: true,
		description:
			"覆盖自然码、小鹤、微软、搜狗、智能 ABC、紫光、拼音加加、首道、国标、万象、自然龙、汉心龙、乱序17、蓝天、大牛；支持 12 套双拼助记、还原全拼显示、数字九宫格与横屏对称分体。",
	},
	{
		title: "笔画键盘",
		badge: "内置 · 九宫 / 六宫",
		active: false,
		description:
			"内置五笔画，提供九宫格与六宫格两种布局；支持上划直输数字 0–9、九宫格组码态 80 项偏旁动态补全、六宫格 6 号键切通配或分词及横屏双栏。",
	},
	{
		title: "五笔键盘",
		badge: "随包内置 · 三版",
		active: true,
		description:
			"内置蜻蜓五笔，86 / 98 / 新世纪三版码表零部署切换；默认自动调频（可切固定字序），支持混输、z 键拼音反查与万能通配、三档字根键帽及横屏对称分体。",
	},
	{
		title: "18 键拼音",
		badge: "7+6+5 · 全拼 / 双拼",
		active: false,
		description:
			"随包万象标准版原生支持全拼与 15 种双拼；大键帽降低单手误触，支持空码 ⇧ 原位拼英文、组码分词、独立划动符号、长按弹层与横屏对称分体。",
	},
	{
		title: "14 键拼音",
		badge: "5+5+4 · 全拼 / 双拼",
		active: false,
		description:
			"随包万象标准版原生支持全拼与 15 种双拼，白霜拼音另内置 14 键全拼；更宽键面兼顾单手舒适与码效，支持空码 ⇧ / 分词、独立划动符号、长按弹层与横屏对称分体。",
	},
] as const;

export const packageList = [
	{
		name: "万象标准版",
		summary:
			"九宫格、26 键、18 键与 14 键（全拼及 15 种双拼）开箱即用，自带斜杠指令、声调筛词、补码反查与大字集常用优先",
		badge: "随包自带",
		active: true,
	},
	{
		name: "蜻蜓五笔",
		summary:
			"86 / 98 / 新世纪三版码表零部署切换，默认自动调频（可切固定字序），支持 z 键拼音反查、万能通配与五笔拼音混输",
		badge: "随包自带",
		active: true,
	},
	{
		name: "雾凇拼音",
		summary:
			"每日更新现代热词，支持九宫格与 26 键（全拼及 7 种双拼），附 uU 拼音拆字反查",
		badge: "按需安装",
		active: false,
	},
	{
		name: "白霜拼音",
		summary:
			"精修长句词频，支持九宫格、26 键（全拼及 6 种双拼）与 14 键全拼，独有候选栏中英互译与可选墨奇辅助码",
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
		summary:
			"体积更小，支持九宫格与 26 键（全拼及 12 种双拼），保留斜杠指令与成对包裹",
		badge: "轻量无声调",
		active: false,
	},
	{
		name: "万象 LTS 语法模型",
		summary:
			"独立增强包，提升长句与联想排序；iOS 26+ 支持 Apple 托管资源高速下载，随时可单独删除释放空间",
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
	{ label: "18 / 14 键方案", accent: false },
	{ label: "YAML 导入导出", accent: false },
] as const;

export const swipeDetails = [
	{
		title: "长按空格全向光标触控板",
		summary:
			"所有含空格布局长按 0.4 秒键面淡成空白触控板，支持全向移动、双指接力、跨行视觉列记忆、横向单行锁界、边缘自动滚移与逐字逐行触感",
	},
	{
		title: "跨面板退格连删与直达符号",
		summary:
			"主键盘、表情与符号面板统一支持长按退格连删，并支持上划清空、下划多步撤回；26 键上划表情键直达符号页",
	},
	{
		title: "长按「中/英」键即切布局",
		summary:
			"打字途中按主 App 自定义顺序弹出已启用布局，随时在九宫、26 键、18 键、14 键、五笔与笔画间切换",
	},
	{
		title: "九宫格与笔画快捷手势",
		summary:
			"九宫格支持四向划动 / 长按横条与空格上划 0；笔画键盘支持键帽上划直输数字 0–9 及九宫格组码动态偏旁补全",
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
			"键盘扩展没有网络权限，基础打字、方案包读取、空间纠错、基础联想、空格触控板移光标、系统「文本替换」及可选的本机联系人词库读取均不要求「允许完全访问」。开启后按需解锁按键音、触感、持久词典与词频学习、触点校准持久化、切布局记默认、羽迹统计及键盘快启主 App，数据随时可重置或清除。",
		icon: "shield",
	},
	{
		title: "一次往返，配好布局与外观",
		description:
			"首启引导支持全部六种布局，将布局与输入方式选择、实时外观调校、系统设置一次往返启用、手感试触与试打收成流畅一步；日常可在「键盘布局」页自由启停并拖拽排好切换顺序。",
		icon: "spark",
	},
	{
		title: "原子换装、按需清理与实况进度",
		description:
			"方案包与语法模型校验就绪后在后台原子换入，换装不中断输入且全程同步灵动岛与锁屏实况活动；已下载的方案包与语法模型随时可在「存储占用」或详情页单独删除释放空间，默认保留本地用户词典。",
		icon: "layers",
	},
	{
		title: "开源透明，尊重每一份上游词库",
		description:
			"内嵌开源 Rime（librime）引擎，内置与按需下载的方案包、语法模型及实录轴体音色均在 App 内「署名与许可」页完整列出作者、来源与许可全文。",
		icon: "book",
	},
] as const;
