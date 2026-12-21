# 开发文档

本仓库是蜻蜓输入法官网的源码。产品介绍见 [README](README.md)，本文只讲怎么改、怎么发、以及为什么这么搭。

## 技术栈

| 层       | 选型                           | 说明                                                          |
| -------- | ------------------------------ | ------------------------------------------------------------- |
| 静态站点 | [Astro 7](https://astro.build) | `output: "static"`，产物在 `dist/`。页面零 JS 框架            |
| 样式     | Tailwind CSS 4 + 手写 CSS      | Tailwind 经 Vite 插件接入；设计变量在 `src/styles/tokens.css` |
| 动效     | GSAP 3 + ScrollTrigger         | 首屏入场与滚动进场                                            |
| 内容     | Markdown（`marked`）           | 仅用于隐私政策与服务条款两页                                  |
| 运行时   | Node 26、pnpm 12               | 版本由 `.nvmrc` 与 `package.json#packageManager` 锁定         |
| 代码规范 | Biome 2                        | 格式与 lint，`pnpm lint` 自动修复                             |

没有 React、没有客户端状态。所有交互只有滚动触发的动效。

## 目录结构

```
astro.config.mjs              站点配置：base 路径、site、Tailwind 插件
src/
  config/site.ts              品牌名、描述、App Store 链接等唯一配置位
  data/home.ts                首页章节文案、方案列表、徽章元数据与场景几何配置
  media.ts                    统一媒体管道：响应式 AVIF/WebP 尺寸映射（含主体、羽迹徽章）、sizes 计算与首屏 preload 描述符
  sitePath.ts                 资源路径助手，自动加 base 前缀
  assets/
    badges/                   羽迹里程碑徽章精选素材（6 枚，512×512 WebP）；构建时由 Sharp 编译为响应式 AVIF/WebP（/_astro/）
    subjects/                 透明底产品主体（手机、26 键与九宫格键盘卡片），明暗各一套；构建时由 Sharp 编译为响应式 AVIF/WebP（/_astro/）
    brand/                    四翼标识与 V2 光场底图（wing-*、light-field-*），由 Sharp 编译为带内容哈希的 AVIF/WebP
  layouts/BaseLayout.astro    <head>、首屏关键图 preload、跳转链接、主题色
  pages/
    index.astro               首页；章节与主体布局、GSAP 脚本及空闲低优先级预取都在这里
    privacy-policy.astro      渲染 src/content/privacy.md
    terms-of-service.astro    渲染 src/content/terms.md
    404.astro
    robots.txt.ts             sitemap.xml / robots.txt 以路由生成，自动带 base
    sitemap.xml.ts
  components/
    HeroAtmosphere.astro      V2 页面级暖光场、光场底图与渐变键帽方格背景
    WingMark.astro            明暗自适应四翼标识
    SubjectScene.astro        一个章节的「V2 暖色舞台 + 若干主体」容器（支持 wide / portrait / duo）
    EngineSection.astro       第 2 章本地智能输入内核（含扩展 B 矢量字形微演示）
    YujiSection.astro         第 6 章羽迹（6 枚器物徽章与 90 天朱砂热力图）
    SiteHeader.astro          浮动导航（唯一使用毛玻璃的层）
    SiteFooter.astro
    AppStoreAction.astro      按 appStoreUrl → testFlightUrl → 即将上线三态自动切换
  content/                    隐私政策、服务条款（待审核草案）
  styles/
    tokens.css                与 App UI V2 tokens.json 逐值对齐的设计变量
    global.css                V2 组件样式、暖光场与场景布局
public/assets/
  brand/mark.png              PWA manifest 图标
  showcase/hero-light.webp    仅用于 og:image
docs/                         README 配图（V2 hero.png 与 App 图标）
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
pnpm build                          # 产物到 dist/
BASE_PATH=/dragonfly-rime-landing pnpm build   # 模拟 GitHub Pages 项目路径
```

提 PR 前四条都要过。GitHub Actions 会在 PR 上跑 Biome 与构建。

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

### 背景用 CSS 画，主体用透明图

早期版本每个章节是一张烘焙好的合成图（背景渐变 + 主体一起压成 WebP）。问题有三个：渐变压成有损 WebP 后出现色带；主体和背景绑死，没法单独做进场动画；改背景要重新出图。

现在拆成两层：

- **背景**：`.subject-scene` 用 `radial-gradient` + `linear-gradient` 绘制，四翼水印是独立的 `<picture>`。颜色全部来自 `tokens.css` 的 `--scene-*` 变量，浅色与深色各一套。任意尺寸、任意 DPR 下都平滑。
- **主体**：`src/assets/subjects/*.webp` 是透明底 PNG 导出的独立素材，明暗各一套。构建时经 `src/media.ts` 与 Astro Sharp 管道按容器几何尺寸生成多档响应式 **AVIF + WebP**（带内容哈希 `/_astro/` URL），用 `drop-shadow` 做接触阴影和环境阴影，与背景分层。
- **羽迹徽章**：`src/assets/badges/*.webp` 为源自 App `YujiBadges` 的 6 枚精选器物徽章（512×512 WebP，无损 alpha），经 `getYujiBadgeMedia()` 编译为 `160` / `280` 两档响应式 AVIF + WebP。

主体的宽度不写死，由 CSS `aspect-ratio` 从图片自身比例推算——这样无论场景容器是什么形状，主体都不会被拉伸。水平居中用负 margin 而不是 `transform`，因为 `transform` 要留给 GSAP。

### 主体素材怎么来

`src/assets/subjects/` 下的图取自 iOS App 的模拟器截图，经以下步骤处理：

1. 从 1179×2556 的 @3x 截图中裁出屏幕区域。
2. 用 `frame_iphone` 合成机身边框、灵动岛与屏幕；键盘用 `frame_card` 合成圆角卡片。
3. 导出为 WebP：`quality=88`、`alpha_quality=100`（alpha 无损）、`method=6`。

为什么是有损：主体是 UI 截图，有大量纯色和锐利文字，`q=88` 下 PSNR 约 44 dB，放大 2 倍目视无损失，体积只有无损的 1/3。色带只发生在渐变上，而渐变已经不在图里了。

**这些图对应 iOS App UI V2 主线（`5673c86c`）**。键盘主题或 UI 大改后需要重新出图。

### 动效

`src/pages/index.astro` 底部的 `<script>` 是唯一的客户端脚本：

- 首屏：文案逐条入场，两个主体从左右滑入。
- 章节标题、场景卡片：滚动到视口 86% 时入场，`once: true`。
- 章节主体：容器从各自方向滑入，后面的主体位移更大以形成纵深；内层图片随滚动做按比例的轻微视差漂移（`scrub`），与容器入场位移分离互不冲突。

无障碍：

- `prefers-reduced-motion: reduce` 时脚本跳过全部动画，内容直接可见。`<html>` 上的 `data-motion-pending` 属性配合 CSS 关键帧作为无 JS 兜底，脚本一运行就移除。
- 明暗跟随系统，不提供手动切换（`dark-mode.md › Best practices`）。
- 导航是唯一使用毛玻璃的层，内容层保持实色。

**一个坑**：GSAP 的 `gsap.utils.toArray("> *", scope)` 会抛 `'> *' is not a valid selector`——它把字符串直接交给 `element.querySelectorAll`，而原生 API 不接受以 `>` 开头的相对选择器。而且这个错误不会出现在浏览器控制台（被 Vite 的模块加载器吞了），只表现为后续初始化全部静默失效。用 `:scope > *`。

### 为什么不用 React

第一版用了 React islands 做交互式键盘演示。后来方向改为「让访客去装 App 体验」，页面上不再有任何客户端状态，React、Motion、react-icons 全部移除。好处是构建产物只有 GSAP 一个依赖，首页 JS 约 117 KB（含 GSAP 与 ScrollTrigger），CSS 约 37 KB。

## 上架前要改的地方

全部集中在 `src/config/site.ts`：

| 字段            | 现在                                                     | 上架后                                                |
| --------------- | -------------------------------------------------------- | ----------------------------------------------------- |
| `appStoreUrl`   | `""`，未填时优先回退到 `testFlightUrl`                   | 填 `https://apps.apple.com/...`，主按钮切为 App Store |
| `testFlightUrl` | `https://testflight.apple.com/join/P8RJbdAt`（公测入口） | 填了 `appStoreUrl` 后自动让位；清空则显示即将上线     |
| `supportUrl`    | `""`，页脚不显示                                         | 填公开支持页，页脚出现入口                            |

法律文本：

- `src/content/privacy.md`、`terms.md` 目前是**待审核草案**，页面顶部和页脚都有提示。
- 合规确认后补生效日期、主体信息，并移除两页 `.astro` 里的 `draft-banner`、`title` 中的「（待审核草案）」，以及 `SiteFooter.astro` 链接文字里的「（草案）」。

正式实机截图出来后，可以替换 `src/assets/subjects/` 下的模拟器截图，出图步骤见上。

## 约定

- 依赖版本以 `pnpm-lock.yaml` 为准，提交时带上锁文件。
- `dist/`、`.astro/`、`node_modules/` 已忽略，不要提交。
- 改首页文案时同步检查 `src/config/site.ts` 的 `title` 与 `description`，它们会进 `<head>` 与社交分享卡片。
- `og:image` 指向 `public/assets/showcase/hero-light.webp`。社交平台不执行 CSS 与 JS，所以这张必须是烘焙好的完整图，不能换成主体素材。
