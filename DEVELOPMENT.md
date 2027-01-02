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
  data/home.ts                首页章节文案、工坊 6×4 配方、内置拓展、方案列表、6 款主题与场景几何配置
  media.ts                    统一媒体管道：响应式 AVIF/WebP 尺寸映射（含主体、定制工业设计配图）、sizes 计算与首屏 preload 描述符
  sitePath.ts                 资源路径助手，自动加 base 前缀
  assets/
    editorial/                定制工业设计配图（11 张 WebP，含 AI 工坊、拓展工具栏与 Pro 材质）；构建时由 Sharp 编译为响应式 AVIF/WebP（/_astro/）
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
    WorkshopSection.astro     第 1 章蜻蜓 AI 工坊与拓展平台（深漆黑曜展厅、6×4 配方交互台、5 款官方拓展与 10 套 AI 服务）
    EngineSection.astro       第 2B 章 DFPR v3 本地智能输入内核（含扩展 B 矢量字形微演示）
    ProSection.astro          第 5 章 6 款皮肤色板交互、Terminal 终端键盘与蜻蜓 Pro StoreKit 2 买断制
    ThemeCurtain.astro        第 4 章明暗自适应键盘卷帘对比组件
    EditorialArtwork.astro    定制工业设计配图统一容器（响应式 AVIF/WebP + 视差）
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
- **主体**：`src/assets/subjects/*.webp` 是透明底 PNG 导出的独立素材，明暗各一套。构建时经 `src/media.ts` 与 Astro Sharp 管道按容器几何尺寸生成多档响应式 **AVIF + WebP**（带内容哈希 `/_astro/` URL），用圆角盒子的 `box-shadow` 画接触阴影和环境阴影（见下文「主体阴影用 box-shadow，不用 filter」），与背景分层。
- **定制工业设计配图**：`src/assets/editorial/*.webp` 为 11 张同系列工业设计微距摄影（1344×756 宽幅 / 1152×864 卡片 WebP），经 `getEditorialArtMedia()` 编译为多档响应式 AVIF + WebP。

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
- 章节主体：主体 wrapper 从各自方向滑入，后面的主体位移更大以形成纵深；同一个 wrapper 再随滚动做按比例的轻微视差漂移（`scrub`）。视差用 `yPercent`、入场用 `x`/`y`，二者是 GSAP 里独立的变换分量，共存于一个 `transform` 互不冲突。

合成层约定（改动前先用 DevTools 的 Layers 面板对照）：

- 样式表里不写常驻 `will-change`。每个被提升的元素在存活期间都占一张 GPU 纹理，所以只在场景靠近视口时由脚本提升（`promoteWhileNear`），滚出视口半个屏后再释放；只动一次的元素在动画结束时 `clearProps`。入场全部结束后，页面的合成层从 13–32 个降到 5 个，加载时首屏之外的场景一个都不提升。
- 主体比视差范围提前半个视口提升（`top bottom+=50%`）：带模糊阴影的图层光栅更慢，要赶在入场动画开始前画好。
- 视差位移放在主体 wrapper（`.subject-scene__item`，内含阴影伪元素和 `<picture>`）上：一个主体只占一个合成层，阴影随图层一起只光栅一次。
- `ScrollTrigger.config({ ignoreMobileResize: true })`：移动端地址栏收起会触发 `resize`，不忽略的话每次都要在滚动途中重新测量全部触发器。
- 不要用 `img.decode()` 做「预解码」：合成器光栅走的是另一套解码缓存，实测只是把解码次数翻倍。

**每帧开销**：主体阴影原先的实时 `drop-shadow` 约占稳定视差滚动时 GPU 主线程时间的一半，已改为 `box-shadow`（见「主体阴影用 box-shadow，不用 filter」）。导航栏毛玻璃实测不是瓶颈。

无障碍：

- `prefers-reduced-motion: reduce` 时脚本跳过全部动画，内容直接可见。`<html>` 上的 `data-motion-pending` 属性配合 CSS 关键帧作为无 JS 兜底，脚本一运行就移除。
- 明暗跟随系统，不提供手动切换（`dark-mode.md › Best practices`）。
- 导航是唯一使用毛玻璃的层，内容层保持实色。

**一个坑**：GSAP 的 `gsap.utils.toArray("> *", scope)` 会抛 `'> *' is not a valid selector`——它把字符串直接交给 `element.querySelectorAll`，而原生 API 不接受以 `>` 开头的相对选择器。而且这个错误不会出现在浏览器控制台（被 Vite 的模块加载器吞了），只表现为后续初始化全部静默失效。用 `:scope > *`。

### 主体阴影用 box-shadow，不用 filter

主体原先用 `filter: drop-shadow()` 画接触阴影和环境阴影。滤镜作用在合成层上时，GPU 每帧都要重跑一遍模糊；无头 Chrome trace 显示它约占稳定视差滚动时 GPU 主线程时间的一半。改成圆角盒子的 `box-shadow` 后，阴影在图层光栅时画进纹理，滚动时只是平移。同一脚本实测（1440×900 @2x 与 390×844 @3x，各 3 次均值）：稳定视差阶段 GPU 主线程忙碌时间桌面 −47%、移动端 −39%。

视觉为什么能保持不变：

- 所有主体素材的 alpha 轮廓都是纯圆角矩形（6 台手机共用同一份 alpha，两张键盘共用一份，四边平直、无凸起），模糊一个圆角矩形和模糊素材轮廓是同一件事。
- 圆角半径是从源素材 alpha 拟合出来的：手机 `15% / 7.25%`，键盘 `3.6% / 4.7%`。每个主体在 `Subject.shape` 上显式声明轮廓类型，模板经 `data-shape` 选中对应的半径——不要靠素材名推断。
- **`drop-shadow()` 的长度是标准差，`box-shadow` 的长度是半径（σ = 半径 / 2）**，所以数值要翻倍：`drop-shadow(0 10px 14px …)` 对应 `box-shadow: 0 10px 28px …`。偏移和颜色沿用原有 token。
- 在 1440 / 1024 / 820 / 744 / 390 五个视口、明暗两套下与旧滤镜逐像素对比：阴影光晕平均差 0.3–0.4/255，最大 6/255；剩余差别只在主体轮廓那一像素宽的抗锯齿边上。

没有采用「把阴影烘焙进位图」：阴影是固定的 CSS 像素，而位图里的模糊会随主体缩放。实测各主体的渲染高度随视口在 0.68–2 倍之间变化（iPad mini 竖屏是手机的 2 倍，分栏场景在 760–879px 单栏时 1.6 倍），烘焙后 iPad 上会明显偏离现状；要压到 ±10% 需要约 7 档尺寸 × 角色 × 主题的贴图。

换素材时注意：如果新的主体轮廓不再是圆角矩形（例如带侧键、异形卡片），要重新拟合 `--subject-radius`；新增一类轮廓时同时加 `SubjectShape` 成员和对应的半径，不要借用现有类型；差得太多就回到 `drop-shadow` 或改用烘焙贴图。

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
