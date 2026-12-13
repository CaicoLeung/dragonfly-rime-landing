# 蜻蜓输入法官网（Dragonfly Landing）

面向 iPhone 与 iPad 的本地离线 Rime 中文输入法「蜻蜓输入法（Dragonfly）」静态官网，基于 Astro 7.5、Tailwind CSS 4 与 GSAP 构建，支持系统浅色 / 深色外观自适应、减少动态效果、减少透明度与高对比度偏好。

## 本地开发与验证

需要 Node 26 与 pnpm：

```bash
pnpm install
pnpm dev
pnpm check
pnpm exec biome check .
pnpm build
BASE_PATH=/dragonfly-rime-landing pnpm build
```

## 上架前配置项

在 `src/config/site.ts` 中维护以下占位字段：

- `appStoreUrl`：当前为空字符串（`""`），页面展示「App Store 即将上线」；填写真实 `https://apps.apple.com/...` 链接后自动切换为可点击的「前往 App Store 获取」按钮。
- `supportUrl`：当前为空字符串（`""`），填写公开支持页面链接后将在页脚显示入口。
- `src/content/privacy.md` 与 `src/content/terms.md`：当前为待审核草案，正式上架前需补充生效日期与正式合规条款。
