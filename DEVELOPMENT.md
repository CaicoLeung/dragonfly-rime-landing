# 开发文档

本仓库是蜻蜓输入法官网的源码。产品介绍见 [README](README.md)，本文只讲怎么改、怎么发、截图怎么来，以及为什么这么搭。

## 技术栈

| 层       | 选型                           | 说明                                                          |
| -------- | ------------------------------ | ------------------------------------------------------------- |
| 静态站点 | [Astro 7](https://astro.build) | `output: "static"`，产物在 `dist/`。页面零 JS 框架            |
| 样式     | Tailwind CSS 4 + 手写 CSS      | Tailwind 经 Vite 插件接入；设计变量在 `src/styles/tokens.css` |
| 动效     | GSAP 3 + ScrollTrigger         | 首屏入场与滚动进场                                            |
| 内容     | Markdown（`marked`）           | 仅用于隐私政策与服务条款两页                                  |
| 截图     | `tools/shoot/`                 | 从 App 仓库构建模拟器包、走查界面、合成素材                   |
| 运行时   | Node 26、pnpm 12               | 版本由 `.nvmrc` 与 `package.json#packageManager` 锁定         |
| 代码规范 | Biome 2                        | 格式与 lint，`pnpm lint` 自动修复                             |

没有 React、没有客户端状态。所有交互只有滚动触发的动效。

## 目录结构

```
astro.config.mjs              站点配置：base 路径、site、Tailwind 插件
src/
  config/site.ts              品牌名、描述、App Store 链接等唯一配置位
  sitePath.ts                 资源路径助手，自动加 base 前缀
  layouts/BaseLayout.astro    <head>、跳转链接、主题色、OG 卡片
  pages/
    index.astro               首页；章节、文案、舞台构图、GSAP 脚本都在这里
    privacy-policy.astro      渲染 src/content/privacy.md
    terms-of-service.astro    渲染 src/content/terms.md
    404.astro
    robots.txt.ts             sitemap.xml / robots.txt 以路由生成，自动带 base
    sitemap.xml.ts
  components/
    Stage.astro               舞台：App 的暖光场做圆角底板，若干主体按百分比摆放
    WingMark.astro            四翼标识与翼下柔影，带首入动效
    Pill.astro                状态胶囊（App 首页那个组件），官网用它陈述事实
    Icon.astro                行内线性图标，对应 App 里的 SF Symbols 位置
    AppStoreAction.astro      根据 appStoreUrl 是否为空切换两种状态
    SiteHeader.astro          吸顶导航（唯一使用毛玻璃的层）
    SiteFooter.astro
  content/                    隐私政策、服务条款（待审核草案）
  styles/
    tokens.css                设计变量：色值与 App 的调色板逐值一致
    global.css                组件样式与页面布局
tools/
  contrast.mjs                校验文字/底色组合 ≥ 4.5:1
  shoot/build-app.sh          从 App 仓库的干净快照构建模拟器包
  shoot/sim.py                模拟器驱动与截图（axe、simctl）
  shoot/walkthrough.py        按阶段走查 App 并拍下官网用到的每一屏
  shoot/compose.py            合成透明底主体与分享图
public/assets/
  subjects/                   透明底产品主体（手机、键盘卡片），明暗各一套
  brand/                      四翼、光场底图、键帽瓦片、favicon
  showcase/hero-light.webp    仅用于 og:image
docs/                         README 配图
```

## 本地开发

```bash
pnpm install --frozen-lockfile
pnpm dev            # http://localhost:4321
```

### 验证

```bash
pnpm check                          # astro check：.astro 与 .ts 类型检查
pnpm exec biome check .             # 格式与 lint（只检查）
pnpm lint                           # 同上，但自动修复
node tools/contrast.mjs             # 文字对比度，明暗两套
pnpm build                          # 产物到 dist/
BASE_PATH=/dragonfly-rime-landing pnpm build   # 模拟 GitHub Pages 项目路径
```

提 PR 前都要过。GitHub Actions 会在 PR 上跑 Biome 与构建。

### 预览带 base 路径的产物

GitHub Pages 项目站点挂在 `/<repo>/` 下，本地默认是根路径。要复现线上路径：

```bash
BASE_PATH=/dragonfly-rime-landing pnpm build
BASE_PATH=/dragonfly-rime-landing pnpm preview
# 打开 http://localhost:4321/dragonfly-rime-landing/
```

## 部署

`.github/workflows/pages.yml` 在推送到 `main` 时触发：

1. `actions/configure-pages` 读取站点 origin 与 base path。
2. 以 `SITE_URL`、`BASE_PATH` 环境变量构建。
3. `upload-pages-artifact` 上传 `dist/`，`deploy-pages` 发布。

**首次启用**：仓库 Settings → Pages → Source 选 **GitHub Actions**。不选则工作流会失败。

自定义域名时，把 `astro.config.mjs` 的 `site` 默认值改成对应域名；工作流会用 `configure-pages` 的输出覆盖它。

## 架构决策

### 设计语言与 App 同源

官网的视觉不是另起一套，而是把 App UI V2 的语言搬到网页上。真源在 App 仓库的 `design/redesign/`（`tokens.json`、`visual-system.md`、`home-shell-v2/README.md`）和 `app/Sources/DesignSystem/Tokens/ColorPalette.swift`。

- **色值逐值一致**：`tokens.css` 的画布、表面、文字、强调、强调浅层、分隔线，浅深两套都抄自 `ColorPalette.swift`。改了 App 调色板，这里要跟。说明文字用 `color-mix` 从次要文字派生，保证在画布上仍有 4.5:1。
- **页面级暖光场**：首页 hero 与结尾的号召区复刻 App 首页的背景（`HomeAtmosphere.swift`）：`homeTop → homeMid(34%) → bg(78%)` 的纵向渐变，顶部叠光场底图（760×440，透明度 .88，35% 以下渐隐），渐变键帽方格置于椭圆聚光遮罩之下，左上 `(0.30, 0.18)` 一点高光，四翼左右各一枚粉色高亮键。
- **键帽方格用 SVG 瓦片**：`public/assets/brand/keycap-{light,dark}.svg` 是一个 66×58 的瓦片（键帽 44×38、圆角 10、间距 22×20，与 App 相同），CSS 平铺后用 `mask-image` 做聚光。
- **四翼**：默认宽度约为标题字号的 3.5 倍，翼下是一团径向柔影。首入动效 460 ms：从终点下方 8 px、缩放 .98 归位，柔影延迟 200 ms 渐现。全程用 App 的缓动曲线 `cubic-bezier(0.22, 1, 0.36, 1)`。
- **状态胶囊**：App 首页用它陈述「当前配置」。官网只用它陈述事实，一粒一件事。
- **一屏一个主操作**：每个视口只有一枚品牌色填充按钮，其余动作是文字。按钮按下缩到 .98、换按压色，90 ms 按下、140 ms 松开。
- **卡片组行**：「装上之后有什么」和设置项列表沿用 App 设置页的行：强调浅底的图标、标题、一行说明、右侧当前值。
- **明暗跟随系统**，不提供手动切换；「降低透明度」时去掉光场与方格；「减弱动态效果」时跳过全部位移动画。

### 背景用 CSS 画，主体用透明图

每个舞台是两层：背景是 `Stage.astro` 用渐变、键帽瓦片和高光现画的圆角底板（任意尺寸、任意 DPR 都平滑，无色带）；主体是 `public/assets/subjects/*.webp` 透明底素材，用 `drop-shadow` 做接触阴影和环境阴影。

主体的宽度不写死，由 CSS `aspect-ratio` 从图片自身比例推算。`Stage` 接收的坐标全是舞台宽高的百分比：`x` 是水平中心，`bottom` 是离底边的高度，`h` 是渲染高度；`compact` 给窄屏另一组值，或用 `hide: true` 把后排主体拿下——窄屏上两台整机并排都看不清。水平居中用负 margin 而不是 `transform`，因为 `transform` 要留给 GSAP。

舞台整体是 `role="img"` 加一句 `label`，里面的素材对辅助技术隐藏。读屏听到的是一段完整的画面描述，而不是几条割裂的 alt。

### 截图怎么来

`public/assets/subjects/` 全部是 **App 真实运行在模拟器上的截图**，不是设计稿。当前这批对应 App 仓库 `CaicoLeung/dragonfly-rime` 的 `06867bb2`（2026-12-17，含 PR #313 / #315 / #317 / #318，即 UI V2 的四个 PR）。**键盘主题或 UI 大改后要重新出图。**

流程四步，都在 `tools/shoot/`：

```bash
# 0) 前提：Xcode、xcodegen、axe（brew tap cameroncooke/axe && brew install axe）、Python 3 + Pillow
tools/shoot/build-app.sh --ref origin/main        # ① 只读快照 → xcodegen → xcodebuild，约 5 分钟
UDID=$(xcrun simctl create Dragonfly-landing-v2 \
  com.apple.CoreSimulator.SimDeviceType.iPhone-17-Pro com.apple.CoreSimulator.SimRuntime.iOS-27-2)
xcrun simctl boot "$UDID" && xcrun simctl bootstatus "$UDID" -b
xcrun simctl install "$UDID" /tmp/df-landing-shoot/DerivedData/Build/Products/Debug-iphonesimulator/Dragonfly.app
# ② 一次性、手工：在模拟器「设置 › 通用 › 键盘 › 键盘」里添加「蜻蜓输入法」并打开「允许完全访问」
python3 tools/shoot/walkthrough.py --udid "$UDID" --out /tmp/shots   # ③ 8 个阶段，约 15 分钟
python3 tools/shoot/compose.py --shots /tmp/shots --og              # ④ 合成主体与分享图
```

- **① `build-app.sh`**：`git archive` 从 App 仓库导出一个提交的快照到临时目录，不碰它任何检出、索引或 worktree；再补上 gitignore 的构建输入（`engine/dist/ios` 的 xcframework、`AppOwnedAssets`、两道构建门禁要比对的 opencc 源文件）。**必须本地 ad-hoc 签名**（`CODE_SIGN_IDENTITY=- DEVELOPMENT_TEAM=`）。App 文档里的 `CODE_SIGNING_ALLOWED=NO` 只够编译验证：不签名的包没有 entitlements，拿不到 App Group 容器（日志里是 `client is not entitled`），随包的万象标准版无法物化，首页会停在「未能准备万象标准版」。
- **③ `walkthrough.py`**：每个阶段都从冷启动开始，所以任何一个都能用 `--from STAGE --only` 单独重跑。阶段依次是 `prime`（先选一次「蜻蜓」，让用户词典把 `qk'tk` 的首选从「倾听」换成「蜻蜓」）、`onboarding`（设置里「重看首启引导」，走完六屏）、`home`（首页试打，26 键）、`ninekey`（九宫格的两套布局与专属设置）、`keyboard-tab`、`swipe`、`packages`、`settings`。每屏拍明暗两张，标题栏统一覆写成 9:41 满电。
- **键盘在 App 自己的「试打」里拍**：那个输入框承载的就是真实的系统键盘扩展，背景是品牌的暖光场，比放进任何第三方 App 都干净。
- **④ `compose.py`**：`frame_phone` 给整屏截图套上按真机比例画的机身（细黑边、一圈钛金属暗边、灵动岛——模拟器截图不画灵动岛）；`frame_card` 把截图里的一块按 pt 坐标圆角裁出，用来取 App 自己画的键盘预览卡片。导出 WebP：`quality=88`、`alpha_quality=100`、`method=6`。阴影不烘进图里，由 CSS 画，才能跟随明暗。分享图（`og:image`）与 README 配图由同一个函数烘焙，因为社交爬虫不执行 CSS 和 JS。

出图时踩过、脚本里已经处理掉的坑：

- **`axe serve` 会偶发挂住**，九宫格界面上有个固定探测点每次必挂。所有探测类命令 6 秒超时、不重试同一点，超时后直接换一个服务进程，并把该点当作空白。
- **App 的 Tab 会保留各自的导航栈**，返回按钮和被遮挡的行会让点击落空：切 Tab 后先把栈弹空；贴近底部悬浮 Tab 栏的行要先滚上来，且滚动减速期间的第一下点击只会停住滚动。
- **「划动符号」页在浅色模式下字母键帽几乎看不见**（App 侧的渲染问题：预览容器不画底板，暖白键帽落在近白画布上）。官网因此不用这一页的浅色截图，改用「划动方案」选单，Terminal 预设的预览固定用深色图。
- App 仓库的检出经常有人在用。整条管线只读它，不进去构建。

### 动效

`src/pages/index.astro` 底部的 `<script>` 是唯一的客户端脚本：

- 首屏：四翼由 CSS 入场（460 ms），文案随后逐条上浮，主体从各自方向滑入，前排的后到。
- 章节标题、列表、舞台进入视口 88% 时上浮一次，`once: true`。包在 `[data-motion="rise"]` 里的舞台跟着外层走，直接放在章节里的舞台自己入场，只动画一次。
- 首屏之后的舞台：滚过时前排主体比后排多漂一点，形成纵深（`scrub`）。
- 缓动统一为 App 的 `power4.out` 近似 `cubic-bezier(0.22, 1, 0.36, 1)`。

无障碍：

- `prefers-reduced-motion: reduce` 时脚本跳过全部动画，内容直接可见。`<html>` 上的 `data-motion-pending` 属性配合 CSS 关键帧作为无 JS 兜底，脚本一运行就移除。
- 明暗跟随系统，不提供手动切换。
- 导航是唯一使用毛玻璃的层，内容层保持实色。

**一个坑**：GSAP 的 `gsap.utils.toArray("> *", scope)` 会抛 `'> *' is not a valid selector`，而且这个错误不出现在浏览器控制台（被 Vite 的模块加载器吞了），只表现为后续初始化全部静默失效。用 `:scope > *`。

### 为什么不用 React

第一版用了 React islands 做交互式键盘演示。后来方向改为「让访客去装 App 体验」，页面上不再有任何客户端状态，React、Motion、react-icons 全部移除。好处是构建产物只有 GSAP 一个依赖，首页 JS 约 115 KB（含 GSAP 与 ScrollTrigger），CSS 约 30 KB。

### 文案口径

首页的每一句都对得上 App 当前的界面或 App 仓库 `docs/` 里的事实，写法沿用所有者在 App README 与营销物料里的语气：具体、给数字、不吹。

- 数字以界面为准。「全拼 + 9 种双拼」是「输入方式」选单里实际列出的十项；雾凇约 47 MB、白霜约 44 MB、语法模型 391 MB 都来自「方案包」页。早先的营销事实清单写的是 8 种双拼，后来加了首道与国标。
- 隐私一节直接对齐 App「设置 › 隐私」里的原话：引擎在设备上运行，键盘没有网络权限，输入内容不离开本机；主 App 只在下载方案包、语法模型与检查更新时联网。
- 「允许完全访问」照实说：不开也能完整打字，开了多出按键触感、按键音、用户词典持久学习和输入统计。
- 不写没有的东西：没有上架日期、没有价格、没有评分和用户数、不比较别的输入法。App 里标着「开发中」的功能不上官网。
- 「开发版界面」只在首屏舞台下说明一次，不逐张重复。
- **改 App 功能后**，对照 `src/pages/index.astro` 把过时的句子删掉或改对，再重新出图。

## 上架前要改的地方

`src/config/site.ts`：

| 字段                      | 现在                                        | 上架后                                      |
| ------------------------- | ------------------------------------------- | ------------------------------------------- |
| `appStoreUrl`             | `""`，按钮显示「尚未上架 App Store」        | 填 `https://apps.apple.com/...`，变成真链接 |
| `ctaNote` / `ctaNoteLive` | 「TestFlight 测试中 · 支持 iPhone 与 iPad」 | 上架后只显示「支持 iPhone 与 iPad」         |
| `supportUrl`              | App 仓库的公开 issue 跟踪                   | 有专门支持页再换                            |

法律文本：

- `src/content/privacy.md`、`terms.md` 目前是**待审核草案**，页面顶部和页脚都有提示。
- 合规确认后补生效日期、主体信息，并移除两页 `.astro` 里的 `draft-banner`、`title` 中的「（待审核草案）」，以及 `SiteFooter.astro` 链接文字里的「（草案）」。

## 约定

- 依赖版本以 `pnpm-lock.yaml` 为准，提交时带上锁文件。
- `dist/`、`.astro/`、`node_modules/`、`__pycache__/` 已忽略，不要提交。
- 改首页文案时同步检查 `src/config/site.ts` 的 `title` 与 `description`，它们会进 `<head>` 与社交分享卡片。
- App 仓库的 README 引用本仓库的 `docs/app-icon.png` 与 `docs/hero.png`，而且它的产品介绍应当与这里的一致；改了文案或重新出图后提醒一声。
- `og:image` 指向 `public/assets/showcase/hero-light.webp`。社交平台不执行 CSS 与 JS，所以这张必须是烘焙好的完整图，由 `compose.py --og` 生成。
