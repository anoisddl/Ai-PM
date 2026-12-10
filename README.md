# 李彤彤 · 产品作品集

网站只保留当前的左侧列表版，统一入口为 [dist/index.html](dist/index.html)。作品集收录 ORAE、高德地图「附近与推荐体验设计」、Arivo 视频团队工具和桌游厅四个项目，包含项目分析与站内交互展示。

- ORAE 展示 AI 产品设计、关系管理体验与复盘。
- 高德案例聚焦附近与推荐体验、商家详情和半屏交互。
- Arivo 只整理公开演示与可公开的产品取舍，并注明模拟和待验证内容。
- 桌游厅展示多人联机、原创桌游和运营管理台；运营数据与反馈留待补充。

本地预览可运行 `python -m http.server --directory dist 4173`。GitHub Pages 从 `dist` 发布，Sites 托管配置位于 `.openai/hosting.json`。

## 高德地图项目 · 附近找店 Demo

从高德案例的「体验线上Demo」进入（`amap-demo.html`）。GitHub Pages 版使用同一份演示商家库做规则匹配，页面会标明匹配方式。价格、标签、图片和距离均为演示资料，不接收定位权限，也不查询实时商家数据。

要启用大模型，用有 Workers AI 权限的 Cloudflare 账户部署仓库根目录的 `wrangler.jsonc`（`npx wrangler deploy`），然后打开部署域名下的 `/amap-demo.html`。Worker 在同一域名提供页面与 `/api/amap/recommend`，由服务器调用 Workers AI 提取需求。预算、距离和商家数据由规则筛选，模型不可用时自动降级。Workers AI 走账户配额。前端没有模型密钥，仓库也不包含账户凭据。
