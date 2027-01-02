import type { EditorialArtName, Subject, YujiBadgeName } from "@/media";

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
		x: 31,
		bottom: 8,
		height: 76,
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
		height: 76,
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
		height: 91,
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
		height: 60,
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

export const swipeSubjects: Subject[] = [
	phoneSubject({
		name: "phone-swipe-markdown",
		x: 34,
		bottom: 4,
		height: 88,
		z: 1,
		from: "left",
		alt: "26 键 Markdown 划动符号实时预览",
		compact: { x: 38, bottom: 3, height: 87 },
	}),
	phoneSubject({
		name: "phone-swipe-picker",
		x: 69,
		bottom: 10,
		height: 82,
		z: 0,
		from: "right",
		alt: "26 键 7 套内置划动符号方案与自定义方案入口",
		compact: { x: 76, bottom: 26, height: 64 },
	}),
];

/** Concise visual-first layout matrix: graphic key-pattern code + minimal caption. */
export const layouts = [
	{
		code: "T9",
		title: "九宫格",
		tag: "顶栏 / 侧栏分词",
		spec: "四向划动 · 横屏双栏",
		active: true,
	},
	{
		code: "26",
		title: "26 键",
		tag: "全拼 + 15 种双拼",
		spec: "12 套助记 · 对称分体",
		active: true,
	},
	{
		code: "五笔",
		title: "五笔",
		tag: "86 / 98 / 新世纪",
		spec: "混输反查 · 三档字根",
		active: true,
	},
	{
		code: "笔画",
		title: "笔画",
		tag: "九宫 / 六宫",
		spec: "80 项偏旁 · 上划 0–9",
		active: false,
	},
	{
		code: "18",
		title: "18 键",
		tag: "7+6+5 大键帽",
		spec: "全拼 / 双拼 · 独立划动",
		active: false,
	},
	{
		code: "14",
		title: "14 键",
		tag: "5+5+4 宽键面",
		spec: "全拼 / 双拼 · 舒适单手",
		active: false,
	},
] as const;

/** Visual-first local engine art cards (artwork leads, minimal crisp callouts). */
export const engineVisualCards: ReadonlyArray<{
	art: EditorialArtName;
	alt: string;
	title: string;
	caption: string;
	tags: readonly string[];
	accentTag: string;
	hasRareGlyph?: boolean;
}> = [
	{
		art: "engine-spatial",
		alt: "温润瓷感键帽与朱砂光学同心校准环，表现 26 键时空概率纠错与横竖屏个性化触点校准",
		title: "时空纠错 · 触点自校准",
		caption: "滚键不偏，越打越贴合你的指腹落点",
		accentTag: "纯本地概率模型",
		tags: ["双指滚键", "英文直插", "横竖屏分槽校准", "⌫ 一键撤销"],
	},
	{
		art: "engine-local-flow",
		alt: "朱砂漆与雾面瓷质活字方块由丝带串联，表现全方案词频记忆、常驻联想与文本替换",
		title: "词频记忆 · 常驻上下文联想",
		caption: "全方案前缀召回，联动系统文本替换与离线联系人",
		accentTag: "四级候选优先",
		tags: ["全方案词频", "空码常驻联想", "系统文本替换", "本机联系人词库"],
	},
	{
		art: "engine-glyphs",
		alt: "青瓷羊脂玉金线篆刻印章与相扣双环，表现 16 组全局模糊音与扩展 B–J 生僻大字集显示",
		title: "16 组模糊音 · 扩展 B–J 大字集",
		caption: "全系拼音一键通配，生僻字候选栏清晰可辨",
		accentTag: "扩展 B–J 兜底",
		tags: ["z↔zh", "n↔l", "an↔ang", "fei↔hui"],
		hasRareGlyph: true,
	},
];

/** Compact visual package registry: name + short spec tag + status pill. */
export const packageList = [
	{
		name: "万象标准版",
		spec: "全拼 & 15 双拼 · 声调筛词 · 斜杠指令",
		badge: "内置",
		active: true,
	},
	{
		name: "蜻蜓五笔",
		spec: "86 / 98 / 新世纪 · 混输反查",
		badge: "内置",
		active: true,
	},
	{
		name: "雾凇拼音",
		spec: "现代热词 · uU 拆字反查",
		badge: "按需",
		active: false,
	},
	{
		name: "白霜拼音",
		spec: "中英互译 · 墨奇辅助码 · 14 键",
		badge: "按需",
		active: false,
	},
	{
		name: "万象 Pro",
		spec: "26 键进阶 · 9 套辅助码",
		badge: "进阶",
		active: false,
	},
	{
		name: "万象轻量版",
		spec: "小体积 · 12 种双拼",
		badge: "轻量",
		active: false,
	},
	{
		name: "万象 LTS 语法模型",
		spec: "长句重排 · iOS 26+ 高速托管",
		badge: "排序增强",
		active: false,
	},
] as const;

export const switchSoundChips = [
	{ label: "Oreo classic", active: true },
	{ label: "Cherry MX 红/茶/黑/青", active: false },
	{ label: "水晶紫", active: false },
	{ label: "Topre 静电容", active: false },
] as const;

export const feelHeightSteps = [
	"最矮",
	"偏矮",
	"标准",
	"偏高",
	"最高",
] as const;

export const swipePresets = [
	{ label: "万象拼音", accent: true },
	{ label: "Markdown", accent: true },
	{ label: "Terminal", accent: true },
	{ label: "微信", accent: false },
	{ label: "搜狗", accent: false },
	{ label: "百度", accent: false },
	{ label: "讯飞", accent: false },
	{ label: "18 / 14 键", accent: false },
	{ label: "YAML 导入导出", accent: false },
] as const;

export const swipeGestureTiles = [
	{
		glyph: "␣",
		title: "空格触控板",
		meta: "长按 0.4s 全向移标",
	},
	{
		glyph: "⇅",
		title: "上下划符号",
		meta: "括号包裹 · 光标落位",
	},
	{
		glyph: "⌫",
		title: "退格手势",
		meta: "连删 · 上划清空 · 下划撤回",
	},
	{
		glyph: "中/英",
		title: "长按切布局",
		meta: "六种布局随时热切",
	},
] as const;

export const yujiBadgeSpecs: ReadonlyArray<{
	name: YujiBadgeName;
	title: string;
	material: string;
	milestone: string;
}> = [
	{ name: "chars-1k", title: "初毫", material: "青白瓷", milestone: "1 千字" },
	{ name: "chars-10k", title: "万言", material: "拉丝银", milestone: "1 万字" },
	{ name: "chars-50k", title: "铸字", material: "古铜", milestone: "5 万字" },
	{
		name: "chars-100k",
		title: "朱印",
		material: "朱砂漆",
		milestone: "10 万字",
	},
	{
		name: "streak-100",
		title: "百日长明",
		material: "黑曜金",
		milestone: "连续 100 天",
	},
	{
		name: "chars-1m",
		title: "传世",
		material: "羊脂玉",
		milestone: "100 万字",
	},
];

// Deterministic 18×5 (90-day) decorative heatmap pattern for the Yuji preview card.
export const yujiHeatmapLevels: readonly number[] = [
	0, 1, 2, 1, 0, 2, 3, 2, 1, 2, 3, 4, 2, 1, 2, 3, 2, 1, 1, 2, 3, 2, 1, 3, 4, 3,
	2, 1, 2, 3, 3, 2, 1, 4, 3, 2, 2, 1, 2, 3, 2, 2, 3, 4, 3, 2, 0, 2, 4, 3, 2, 2,
	4, 3, 1, 0, 2, 2, 3, 1, 2, 3, 2, 3, 2, 1, 3, 4, 3, 3, 2, 4, 2, 1, 1, 2, 2, 0,
	1, 2, 3, 2, 3, 2, 2, 3, 4, 2, 3, 4,
];

/** Concise visual boundary pillars (crisp metric/icon + short statement, no prose walls). */
export const trustPillars = [
	{
		stat: "0 联网",
		title: "键盘不联网",
		sub: "核心打字无需「完全访问」",
		icon: "shield",
	},
	{
		stat: "1 步",
		title: "一次往返就绪",
		sub: "六布局首启引导 · 拖拽排序",
		icon: "spark",
	},
	{
		stat: "原子换装",
		title: "无感切包与清理",
		sub: "灵动岛实况 · 保留用户词典",
		icon: "layers",
	},
	{
		stat: "Rime",
		title: "开源透明可溯",
		sub: "词库与音色完整署名许可",
		icon: "book",
	},
] as const;
