# 李彤彤 · 产品作品集

网站只保留当前的左侧列表版，统一入口为 [dist/index.html](dist/index.html)。作品集收录 ORAE、高德地图「附近与推荐体验设计」、Arivo 视频团队工具和桌游厅四个项目，包含项目分析与站内交互展示。

- ORAE 展示 AI 产品设计、关系管理体验与复盘。
- 高德案例聚焦附近与推荐体验、商家详情和半屏交互。
- Arivo 只整理公开演示与可公开的产品取舍，并注明模拟和待验证内容。
- 桌游厅展示多人联机、原创桌游和运营管理台；运营数据与反馈留待补充。

本地预览可运行 `python -m http.server --directory dist 4173`。GitHub Pages 从 `dist` 发布，Sites 托管配置位于 `.openai/hosting.json`。

## 高德地图项目 · 交互 Demo

从高德案例的「体验线上Demo」进入 `amap-demo.html`。独立页沿用案例的原型样式、交互脚本和图片素材，提供推荐与附近切换、列表拖动、底图和商家详情。地图与商家数据为设计样例，收藏只在当前页面生效，路线按钮用于交互示意。

高德项目卡片和案例页的「体验线上 Demo」都直达 `amap-demo.html`。网站和 Demo 同在 `dist` 下，推送到 `main` 后由同一个 GitHub Pages 工作流一起发布。
