import type { EditorialArtName, Subject } from "@/media";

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

// ============================================================================
// Chapter 1: Dragonfly AI Workshop & Extensions Platform (v1.1.0, Runtime 1.3.0)
// Facts verified against ExtensionGuideCatalog.swift, WorkshopSlashCommands.swift,
// BuiltinExtensionsCatalog.swift, and AIProviderModels.swift.
// ============================================================================

export interface WorkshopRecipePreview {
	id: string;
	title: string;
	kind: "交互面板" | "一键脚本";
	permission: string;
	prompt: string;
	slashTags: readonly string[];
	panelTitle: string;
	panelChips: readonly string[];
	resultHeadline: string;
	resultDetail: string;
	primaryAction: string;
}

export interface WorkshopTopicGroup {
	id: string;
	order: string;
	badge: string;
	title: string;
	recipes: readonly WorkshopRecipePreview[];
}

export const workshopSlashCommands = [
	{ trigger: "/面板", label: "原生交互画布", accent: true },
	{ trigger: "/脚本", label: "一键直出", accent: false },
	{ trigger: "/离线", label: "免完全访问", accent: true },
	{ trigger: "/配方", label: "24 套场景", accent: false },
	{ trigger: "/模型", label: "页内直切", accent: false },
	{ trigger: "/改造", label: "复制再造", accent: false },
	{ trigger: "/预览", label: "沙盒试跑", accent: false },
] as const;

export const workshopWorkflowCapabilities = [
	{ title: "页内直切模型", meta: "多方案点选确认" },
	{ title: "全皮肤沙盒预览", meta: "6 套外观实时试跑" },
	{ title: "灵动岛实况构建", meta: "后台进度锁屏可见" },
	{ title: "版本快照回滚", meta: ".dfext 审计导入导出" },
] as const;

/** 6 user groups × 4 curated recipes = exact 24 official Workshop recipes. */
export const workshopTopics: readonly WorkshopTopicGroup[] = [
	{
		id: "dailyLife",
		order: "01",
		badge: "生活",
		title: "日常生活与出行查询",
		recipes: [
			{
				id: "life_weather_report",
				title: "实时天气播报",
				kind: "交互面板",
				permission: "免 Key 联网",
				prompt:
					"做一个支持切换常用城市的实时天气播报键盘卡片，一键把温差与穿衣提醒发进对话",
				slashTags: ["/面板", "免 Key 公开接口"],
				panelTitle: "天气播报",
				panelChips: ["上海", "北京", "广州", "深圳"],
				resultHeadline: "18°C 晴 · 体感 17°C · 12° / 21°C",
				resultDetail:
					"湿度 52% · 东北风 2 级 · 昼夜温差较大，晚归建议带件薄外套",
				primaryAction: "插入天气播报",
			},
			{
				id: "life_aa_split",
				title: "聚餐 AA 分账发群板",
				kind: "交互面板",
				permission: "纯本地离线 · 免完全访问",
				prompt:
					"做一个聚餐 AA 分账面板，步进器调人数、小键盘输账单，离线算出人均并一键发群",
				slashTags: ["/面板", "/离线"],
				panelTitle: "聚餐 AA 分账",
				panelChips: ["4 人", "无折扣", "9 折", "+10%"],
				resultHeadline: "人均应付 ¥121.50",
				resultDetail:
					"总消费 ¥540.00（9 折实付 ¥486.00）· 4 人均摊 · 离线实时计算",
				primaryAction: "发账单到群",
			},
			{
				id: "life_lunar_holiday",
				title: "农历节气与假期倒计时",
				kind: "交互面板",
				permission: "免 Key 联网",
				prompt:
					"零输入查今天农历、干支节气与下一个法定节假日倒计时，群聊问放假秒答",
				slashTags: ["/面板", "零输入拉取"],
				panelTitle: "农历与假期",
				panelChips: ["今日农历", "假期倒计时"],
				resultHeadline: "农历冬月廿四 · 距下一假期 34 天",
				resultDetail: "丙午年 · 临近小寒节气 · 支持一键插入问候与放假倒计时",
				primaryAction: "插入今日农历",
			},
			{
				id: "life_world_clock",
				title: "全球城市世界时钟",
				kind: "交互面板",
				permission: "免 Key 联网",
				prompt:
					"给海外亲友发消息或约跨国会议前，一键查东京、伦敦、纽约、悉尼当地时间",
				slashTags: ["/面板", "可配自定义时区"],
				panelTitle: "世界时钟",
				panelChips: ["东京", "伦敦", "纽约", "悉尼"],
				resultHeadline: "东京 19:10 · UTC+09:00",
				resultDetail: "自动对齐 IANA 时区与星期，可附带本地时间一键插进群聊",
				primaryAction: "插入当地时间",
			},
		],
	},
	{
		id: "studyLanguage",
		order: "02",
		badge: "学习",
		title: "学习认字与词典翻译",
		recipes: [
			{
				id: "study_hanzi_idiom",
				title: "汉字拼音与成语认字卡",
				kind: "交互面板",
				permission: "免 Key 联网",
				prompt:
					"选中或打出「鸢」「饕」「画龙点睛」，秒查带声调拼音、易错字提醒与规范释义",
				slashTags: ["/面板", "读光标前词句"],
				panelTitle: "汉字成语认字",
				panelChips: ["带调拼音", "规范释义", "易错提醒"],
				resultHeadline: "鸢（yuān）· 鸟类，俗称老鹰",
				resultDetail:
					"易错提示：上部无点，勿与「茑」混淆 · 一键插入完整字词注释",
				primaryAction: "插入字词注释",
			},
			{
				id: "study_bilingual_dict",
				title: "中英双向词典查询",
				kind: "交互面板",
				permission: "免 Key 联网",
				prompt: "敲完英文单词或中文词直接查英美音标、考纲标签与地道英文释义",
				slashTags: ["/面板", "双源词典"],
				panelTitle: "中英双向词典",
				panelChips: ["有道速查", "英英释义"],
				resultHeadline: "tactile  /ˈtæktaɪl/ · 四六级 / 雅思",
				resultDetail:
					"adj. 触觉的；有触感的 · 支持插入复习笔记或直接替换为译文",
				primaryAction: "插入词条笔记",
			},
			{
				id: "study_daily_word",
				title: "每日单词认字打卡",
				kind: "交互面板",
				permission: "免 Key 联网",
				prompt:
					"零输入点开就刷一个新英语单词，附音标、中文词义与双语例句一键发打卡群",
				slashTags: ["/面板", "一键换词"],
				panelTitle: "每日一词",
				panelChips: ["换一词", "音标例句"],
				resultHeadline: "serendipity  /ˌserənˈdɪpəti/",
				resultDetail: "n. 意外发现珍奇事物的运气 · 自动拼入当日日期与打卡标签",
				primaryAction: "插入打卡文本",
			},
			{
				id: "study_iciba_sentence",
				title: "词霸双语每日一句",
				kind: "交互面板",
				permission: "免 Key 联网",
				prompt: "直连开放接口拉取今日高质量中英双语金句，早安问候与发圈零门槛",
				slashTags: ["/面板", "双语金句"],
				panelTitle: "双语每日一句",
				panelChips: ["中英双语", "仅英文", "复制"],
				resultHeadline: "Craft is what no one sees until they touch it.",
				resultDetail: "真正的工艺藏在指尖触碰的那一刻 · 点按即插或一键复制",
				primaryAction: "插入中英双语",
			},
		],
	},
	{
		id: "newsKnowledge",
		order: "03",
		badge: "资讯",
		title: "热点新闻与百科速查",
		recipes: [
			{
				id: "news_hot_topics",
				title: "全网热点新闻速览",
				kind: "交互面板",
				permission: "免 Key 联网",
				prompt:
					"顶部分段秒切微博、百度、知乎、抖音、头条与 B 站热搜，点一条直接发群聊",
				slashTags: ["/面板", "六大平台热榜"],
				panelTitle: "热点新闻",
				panelChips: ["微博", "知乎", "B 站", "头条"],
				resultHeadline: "Top 5 实时热榜 · 编号快报一键生成",
				resultDetail:
					"无需切出聊天窗口，点任意条目即插标题与链接，或汇总前 5 条发出",
				primaryAction: "插入 Top 5 摘要",
			},
			{
				id: "news_zhihu_daily",
				title: "知乎日报精选速递",
				kind: "交互面板",
				permission: "免 Key 联网",
				prompt:
					"拉取当日知乎日报精选科普与生活冷知识文章，点击把标题与原文链接甩给好友",
				slashTags: ["/面板", "每日精选"],
				panelTitle: "知乎日报",
				panelChips: ["今日精选", "长按复制"],
				resultHeadline: "为什么机械键盘不同的轴体声音差这么多？",
				resultDetail: "3 分钟阅读 · 轻点插入标题与原文链接，长按单独复制标题",
				primaryAction: "插入精选文章",
			},
			{
				id: "news_history_today",
				title: "历史上的今天",
				kind: "交互面板",
				permission: "免 Key 联网",
				prompt: "零输入拉取今日历史大事件清单，挑一条或一键发 3 条精选早报",
				slashTags: ["/面板", "早报合集"],
				panelTitle: "历史上的今天",
				panelChips: ["全部事件", "精选 3 条"],
				resultHeadline: "【历史上的今天】精选 3 条人文早报",
				resultDetail: "自动附带今日日期标题，家庭群问候与历史知识积累一步到位",
				primaryAction: "插入精选 3 条",
			},
			{
				id: "news_baike_lookup",
				title: "百科词条一键速查",
				kind: "交互面板",
				permission: "免 Key 联网",
				prompt: "敲完专有名词一点即出百度百科或中文维基简介，聊天随手科普",
				slashTags: ["/面板", "百度 / 维基双源"],
				panelTitle: "百科速查",
				panelChips: ["百度百科", "中文维基"],
				resultHeadline: "Rime（中州韵输入法引擎）",
				resultDetail:
					"跨平台开源输入法算法框架，支持自定义词库、双拼、五笔与笔画方案",
				primaryAction: "插入精简简介",
			},
		],
	},
	{
		id: "socialFun",
		order: "04",
		badge: "趣味",
		title: "社交整活与每日文案",
		recipes: [
			{
				id: "fun_jinrishici",
				title: "今日诗词应景名句",
				kind: "交互面板",
				permission: "免 Key 联网",
				prompt: "按当下季节昼夜推送应景古诗词名句，给长辈问候或配风景图都很绝",
				slashTags: ["/面板", "应景古诗"],
				panelTitle: "今日诗词",
				panelChips: ["换一首", "附出处", "仅名句"],
				resultHeadline: "晚来天欲雪，能饮一杯无。",
				resultDetail: "唐 · 白居易《问刘十九》 · 支持一键插入全诗或应景名句",
				primaryAction: "插入名句与出处",
			},
			{
				id: "fun_hitokoto",
				title: "一言动漫与文艺金句",
				kind: "交互面板",
				permission: "免 Key 联网",
				prompt:
					"按动漫、文学、诗词、哲学、影视分类随刷随插，发朋友圈和小红书不词穷",
				slashTags: ["/面板", "六类语录"],
				panelTitle: "每日一言",
				panelChips: ["文学", "动漫", "诗词", "影视"],
				resultHeadline: "山川是不卷收的文章，日月为你掌灯伴读。",
				resultDetail: "自动排版出处与作者，可选仅插纯正文适配配图文案",
				primaryAction: "插入金句",
			},
			{
				id: "fun_horoscope",
				title: "今日星座运势卡片",
				kind: "交互面板",
				permission: "免 Key 联网",
				prompt:
					"选好默认星座秒看综合、爱情、事业、财运评分与幸运色，一键发好友群",
				slashTags: ["/面板", "默认星座参数"],
				panelTitle: "今日星座",
				panelChips: ["白羊", "天秤", "水瓶", "双鱼"],
				resultHeadline: "综合 92% · 幸运色：朱砂红 · 宜果断行动",
				resultDetail: "涵盖四维指数、今日短评与宜忌简报，可设自己星座默认打开",
				primaryAction: "插入今日运势",
			},
			{
				id: "fun_tiangou_dujitang",
				title: "舔狗日记与毒鸡汤整活",
				kind: "交互面板",
				permission: "免 Key 联网",
				prompt:
					"微信 QQ 群接梗活跃气氛，一键切换文案分类随手刷新，满意直接发出",
				slashTags: ["/面板", "群聊整活"],
				panelTitle: "整活文案库",
				panelChips: ["毒鸡汤", "舔狗日记", "换一条"],
				resultHeadline: "努力不一定成功，但不努力一定会很轻松。",
				resultDetail: "点开自动拉取随机神回复，一键上屏并收起键盘面板",
				primaryAction: "直接发到输入框",
			},
		],
	},
	{
		id: "financeCommerce",
		order: "05",
		badge: "财商",
		title: "汇率金价与精算工具",
		recipes: [
			{
				id: "fin_fx_quote",
				title: "外贸与海淘含汇损报价板",
				kind: "交互面板",
				permission: "免 Key 双源汇率",
				prompt:
					"在实时汇率之上叠加 0% / +3% / +5% / +10% 汇损与佣金，秒出多币种规范报价",
				slashTags: ["/面板", "/改造 汇率查询"],
				panelTitle: "含汇损报价板",
				panelChips: ["0%", "+3%", "+5%", "+10%"],
				resultHeadline: "USD 143.92 · EUR 133.15 · JPY 22,480",
				resultDetail: "原价 ¥1,000 + 5% 汇损加成 · 长按可插明细或复制纯数值",
				primaryAction: "插入规范报价",
			},
			{
				id: "fin_tax_calculator",
				title: "含税/未税开票反算板",
				kind: "交互面板",
				permission: "纯本地离线 · 免完全访问",
				prompt:
					"选 1%/3%/6%/9%/13% 税率输含税总额，纯离线秒算不含税价与税额一键插对账单",
				slashTags: ["/面板", "/离线"],
				panelTitle: "开票反算板",
				panelChips: ["1%", "3%", "6%", "13%"],
				resultHeadline: "未税 ¥8,849.56 · 税额 ¥1,150.44",
				resultDetail: "含税总额 ¥10,000.00（13% 专票）· 零联网毫秒实时派生计算",
				primaryAction: "插入开票明细",
			},
			{
				id: "fin_gold_price",
				title: "今日金价与回收价参考",
				kind: "交互面板",
				permission: "免 Key 联网",
				prompt:
					"分段查品牌首饰金价、银行投资金条与黄金回收价，聊天问金价一秒发报价单",
				slashTags: ["/面板", "三类金价分段"],
				panelTitle: "今日金价",
				panelChips: ["品牌首饰金", "银行金条", "黄金回收"],
				resultHeadline: "品牌首饰金 / 投资金条 / 回收价实时对照",
				resultDetail:
					"点任意品牌即插「品牌 + 今日参考金价（元/克）」，支持对比摘要",
				primaryAction: "插入金价摘要",
			},
			{
				id: "fin_privacy_mask",
				title: "隐私信息一键脱敏打码",
				kind: "一键脚本",
				permission: "纯本地离线 · 免完全访问",
				prompt:
					"外发工单或联系方式前，纯本地正则把手机号、身份证、银行卡与邮箱中间位打星号",
				slashTags: ["/脚本", "/离线"],
				panelTitle: "隐私脱敏预览",
				panelChips: ["手机号", "身份证", "银行卡", "邮箱"],
				resultHeadline: "138****5678 · ca***@example.com",
				resultDetail: "绝不联网 · 先弹出预览确认再替换原文本，附一键复制",
				primaryAction: "确认替换原文",
			},
		],
	},
	{
		id: "workCreator",
		order: "06",
		badge: "效率",
		title: "职场效率与内容创作",
		recipes: [
			{
				id: "work_followup_tone",
				title: "高情商沟通与催办润色",
				kind: "交互面板",
				permission: "全局 AI 服务",
				prompt:
					"把写得太直白的催办、请假或婉拒草稿，按沟通对象与语气力度一键润色替换原文",
				slashTags: ["/面板", "全局 AI"],
				panelTitle: "高情商润色",
				panelChips: ["领导", "同事", "客户", "委婉礼貌"],
				resultHeadline:
					"您好，麻烦同步下当前进度，以便我们衔接后续排期，感谢支持。",
				resultDetail: "直连你配置的端侧或云端 AI · 一键替换输入框草稿或复制",
				primaryAction: "一键替换原文",
			},
			{
				id: "work_social_rewrite",
				title: "社媒文案多平台改写",
				kind: "交互面板",
				permission: "全局 AI 服务",
				prompt:
					"把随手写的几句要点，按小红书、朋友圈、公众号标题或知乎专业答复一键重塑",
				slashTags: ["/面板", "全局 AI"],
				panelTitle: "多平台改写",
				panelChips: ["小红书", "朋友圈", "公众号", "知乎"],
				resultHeadline: "按平台节奏与分段风格重塑草稿，克制无冗余",
				resultDetail: "读取输入框已写草稿实时改写，无需切 App 复制粘贴",
				primaryAction: "替换上屏",
			},
			{
				id: "work_github_repo",
				title: "GitHub 开源项目速查卡",
				kind: "交互面板",
				permission: "免 Key 联网",
				prompt:
					"敲完 owner/repo 一点即出 Star 数、主语言与简介，技术群随手发项目推荐卡",
				slashTags: ["/面板", "REST 公开接口"],
				panelTitle: "GitHub 项目卡",
				panelChips: ["Stars", "主语言", "简介链接"],
				resultHeadline: "swiftlang/swift · Swift · 官方编译器仓库",
				resultDetail: "自动校验仓库格式并展示常用示例芯片，一键插入规范推荐行",
				primaryAction: "插入项目推荐",
			},
			{
				id: "work_webhook_memo",
				title: "闪念速记推个人知识库",
				kind: "一键脚本",
				permission: "Webhook 白名单联网",
				prompt:
					"任意输入框写完灵感或待办，一键 HTTPS POST 推到 Flomo、飞书机器人、Notion 或 Bark",
				slashTags: ["/脚本", "钥匙串 Token"],
				panelTitle: "闪念入库",
				panelChips: ["Flomo", "飞书", "Notion", "Bark"],
				resultHeadline: "已附带时间戳与标签推送至个人知识库",
				resultDetail: "Token 独立存入 Keychain，严格受 HTTPS 域名白名单约束",
				primaryAction: "立即推送归档",
			},
		],
	},
];

/** Exact 5 official built-in extensions shipped in v1.1.0. */
export const builtinExtensions = [
	{
		name: "常用语",
		badge: "免完全访问",
		accent: true,
		spec: "分组切换 · 左滑置顶 · 日期农历偏移 · {{cursor}} / {{selection}} 模板",
	},
	{
		name: "剪贴板",
		badge: "2×3 卡片",
		accent: false,
		spec: "紧凑卡片网格 · 验证码与链接智能识别 · 置顶与撤销",
	},
	{
		name: "中英翻译",
		badge: "端侧 / AI",
		accent: false,
		spec: "键盘内选中或光标前即时互译，一键替换或插入上屏",
	},
	{
		name: "中英润色",
		badge: "端侧 / AI",
		accent: false,
		spec: "不切对话窗口，按正式、精简、委婉语气即时润色草稿",
	},
	{
		name: "汇率查询",
		badge: "可进工坊 /改造",
		accent: true,
		spec: "30 种法币双源换算 · 4×4 算术小键盘 · 1 小时离线缓存 · 长按更多格式",
	},
] as const;

/** Exact 10 built-in AI provider presets from AIProviderCatalog.swift. */
export const aiServicePresets = [
	{ name: "Apple 端侧智能", tag: "免 Key 离线", accent: true },
	{ name: "OpenAI", tag: "云端", accent: false },
	{ name: "Anthropic (Claude)", tag: "云端", accent: false },
	{ name: "Google Gemini", tag: "云端", accent: false },
	{ name: "DeepSeek", tag: "云端", accent: false },
	{ name: "OpenRouter", tag: "聚合", accent: false },
	{ name: "硅基流动 SiliconFlow", tag: "国内直连", accent: false },
	{ name: "通义千问 DashScope", tag: "云端", accent: false },
	{ name: "智谱 GLM", tag: "云端", accent: false },
	{ name: "Kimi (Moonshot)", tag: "云端", accent: false },
	{ name: "自定义兼容接口", tag: "OpenAI / Claude / Gemini", accent: false },
] as const;

export const aiSecurityBoundaries = [
	{
		title: "密钥仅存本机钥匙串",
		detail: "独立 Keychain 隔离，导出 .dfext 自动剥离全部密钥",
	},
	{
		title: "第三方 AI 显式授权",
		detail: "直连所选服务商不经蜻蜓服务器，改域名重审、随时一键撤回",
	},
	{
		title: "沙盒防泄露与域名白名单",
		detail: "HTTPS 白名单硬校验、64KB 文本上限与选区漂移保护",
	},
] as const;

// ============================================================================
// Chapter 2: Core Local Input — 6 Layouts + 6×6 Expanded Panel + DFPR v3 Engine
// ============================================================================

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
		spec: "12 套助记 · 精确防误纠",
		active: true,
	},
	{
		code: "五笔",
		title: "蜻蜓五笔",
		tag: "约 35 万词库",
		spec: "86 / 98 / 新世纪 · 8,105 大小字集",
		active: true,
	},
	{
		code: "笔画",
		title: "五笔画",
		tag: "整句解码",
		spec: "九宫 / 六宫 · 动态偏旁补全",
		active: false,
	},
	{
		code: "18",
		title: "18 键",
		tag: "7+6+5 大键帽",
		spec: "半区触点消歧 · 横屏分体",
		active: false,
	},
	{
		code: "14",
		title: "14 键",
		tag: "5+5+4 宽键面",
		spec: "半区触点消歧 · 三档底行",
		active: false,
	},
] as const;

/** Visual-first DFPR v3 local engine art cards (artwork leads, crisp v1.1.0 callouts). */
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
		title: "时空纠错 · 个性化触点校准",
		caption: "精确双拼防误纠、滚键顺滑，越打越贴合你的指腹落点",
		accentTag: "DFPR v3 空间模型",
		tags: ["双指滚键", "英文直插纠错", "横竖屏分槽校准", "⌫ 一键撤销"],
	},
	{
		art: "engine-local-flow",
		alt: "朱砂漆与雾面瓷质活字方块由丝带串联，表现全方案词频记忆、新一代离线多源联想与候选栏剪贴板胶囊",
		title: "持久词频 · 新一代离线多源联想",
		caption: "四级候选排序、英文下一词预测与 976 条颜文字联想",
		accentTag: "多源离线预测",
		tags: [
			"全方案词频",
			"976 条颜文字",
			"系统文本替换",
			"本机联系人词库",
			"剪贴板建议胶囊",
		],
	},
	{
		art: "engine-glyphs",
		alt: "青瓷羊脂玉金线篆刻印章与相扣双环，表现 16 组全局模糊音、6×6 网格展开与扩展 B–J 生僻大字集显示",
		title: "16 组模糊音 · 扩展 B–J 大字集",
		caption: "配合 6×6 展开面板与首笔画筛选，生僻字候选清晰可辨",
		accentTag: "扩展 B–J 兜底",
		tags: ["6×6 展开面板", "首笔画筛选", "z↔zh / n↔l", "an↔ang"],
		hasRareGlyph: true,
	},
];

// ============================================================================
// Chapter 3: Rime Package Ecosystem
// ============================================================================

export const packageList = [
	{
		name: "万象标准版",
		spec: "全拼 & 15 双拼 · 声调筛词 · 斜杠指令",
		badge: "内置",
		active: true,
	},
	{
		name: "蜻蜓五笔 v1.1.0",
		spec: "约 35 万词库 · 86 / 98 / 新世纪 · 8,105 大小字集",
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
		spec: "长句重排 · iOS 26+ 混合更新通道 · 随时清理",
		badge: "排序增强",
		active: false,
	},
] as const;

// ============================================================================
// Chapter 4: Sensory Feel, Theme Curtain & Swipe Gestures
// ============================================================================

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
		meta: "长按 0.4s 全向移标 · 跨行记忆",
	},
	{
		glyph: "中/英",
		title: "上划快切 · 长按热切",
		meta: "直达预备布局，再划一键返回",
	},
	{
		glyph: "⇅",
		title: "三档划动符号",
		meta: "成对括号包裹 · 句点长按标点",
	},
	{
		glyph: "⌫",
		title: "退格连删手势",
		meta: "长按加速 · 上划清空 · 下划撤回",
	},
] as const;

// ============================================================================
// Chapter 5: 6 Themes, Pro Collection, Terminal Keyboard & One-Time Unlock
// Facts verified against KeyboardThemePreset.swift & ProPaywallView.swift
// ============================================================================

export interface ThemeSwatchSpec {
	id: string;
	name: string;
	shortName: string;
	tier: "免费" | "Pro 典藏";
	tag: string;
	subtitle: string;
	styleClass: string;
	pro: boolean;
}

export const themeSwatches: readonly ThemeSwatchSpec[] = [
	{
		id: "dragonfly",
		name: "蜻蜓",
		shortName: "蜻蜓",
		tier: "免费",
		tag: "品牌暖白",
		subtitle: "暖白与深褐自适应，朱砂聚焦清晰柔和",
		styleClass: "swatch--dragonfly",
		pro: false,
	},
	{
		id: "classic",
		name: "经典",
		shortName: "经典",
		tier: "免费",
		tag: "明暗克制",
		subtitle: "沉静中性键面与高对比标点层级",
		styleClass: "swatch--classic",
		pro: false,
	},
	{
		id: "pureWhite",
		name: "素白",
		shortName: "素白",
		tier: "免费",
		tag: "原生通透",
		subtitle: "浅色纯白键帽与深色通透玻璃，操作键系统蓝高亮",
		styleClass: "swatch--pure-white",
		pro: false,
	},
	{
		id: "porcelain",
		name: "蜻蜓·绯瓷",
		shortName: "绯瓷",
		tier: "Pro 典藏",
		tag: "温润釉瓷",
		subtitle: "柔光釉面瓷感键帽与朱绯焦点强调",
		styleClass: "swatch--porcelain",
		pro: true,
	},
	{
		id: "atelier",
		name: "蜻蜓·曜红",
		shortName: "曜红",
		tier: "Pro 典藏",
		tag: "双色微立面",
		subtitle: "客制化深红微立面键帽与洁净底缘质感",
		styleClass: "swatch--atelier",
		pro: true,
	},
	{
		id: "glass",
		name: "蜻蜓·琉璃",
		shortName: "琉璃",
		tier: "Pro 典藏",
		tag: "液态琉璃",
		subtitle: "通透折光玻璃键帽与暖绯微晕层次",
		styleClass: "swatch--glass",
		pro: true,
	},
];

export const proBenefits = [
	{
		title: "蜻蜓 AI 工坊与自定义拓展",
		detail:
			"自然语言与 /斜杠指令打造交互面板、/改造 内置拓展与 .dfext 导入导出",
	},
	{
		title: "AI 服务统一路由",
		detail:
			"支持 Apple 端侧智能、9 大主流云端服务商与任意自定义兼容接口，零月费",
	},
	{
		title: "Pro 典藏三款皮肤",
		detail: "「蜻蜓·绯瓷」「蜻蜓·曜红」「蜻蜓·琉璃」及后续归入典藏系列的皮肤",
	},
	{
		title: "Terminal 终端键盘",
		detail:
			"专为 Claude Code、Codex 与 SSH 打造的 4 行分栏控制键盘与连发方向盘",
	},
] as const;

// ============================================================================
// Chapter 6: Local Offline Sanctuary & v1.1.0 Security Pillars
// ============================================================================

export const trustPillars = [
	{
		stat: "核心 0 联网",
		title: "日常打字纯离线",
		sub: "Rime 引擎、纠错、联想、空格触控板与常用语均免「完全访问」",
		icon: "shield",
	},
	{
		stat: "钥匙串隔离",
		title: "AI 授权透明可控",
		sub: "API Key 仅存本机 Keychain，直连所选服务商，随时一键撤回",
		icon: "key",
	},
	{
		stat: "自动清扫",
		title: "密码框隐私守护",
		sub: "候选栏剪贴板胶囊切入密码框自动清扫，原文永不落盘保存",
		icon: "spark",
	},
	{
		stat: "Rime 开源",
		title: "数据一键彻底清理",
		sub: "「删除全部数据」同步清除方案包、拓展、AI 配置与本地状态缓存",
		icon: "layers",
	},
] as const;
