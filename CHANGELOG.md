# Changelog

## 1.0.0 (2026-12-23)



### 新增 / 变更

- 品牌与元数据独立：插件 ID `jxg-wechat-formatter`，名称「觉醒谷 AI 公众号创作与发布助手」，开发者 JxgAI，全新 Logo 与插件图标；
- 设置页重构为「微信公众号 / AI 排版 / 关于」三个页签，重写关于页（品牌、版本、仓库链接、MIT 来源说明、配置快照恢复）；
- 代理设置移除官方付费中转引导，改为用户自建代理/直连说明；
- 保留微信公众号文章排版、实时预览、知识卡片、图片消息（贴图）草稿、公众号草稿同步与 AI 排版增强；
- 保留并更新类型合同、回归测试与构建脚本；
- 重写 README（中/英）、RELEASING、NOTICE、CHANGELOG，清理旧截图与推广素材。

### 移除

- 飞书云文档同步（视图、服务、设置页、测试、样式）；
- 多平台发布与浏览器扩展桥接、多平台页签及任务入口；
- 付费官方中转代理服务端示例与配置指引；
- 活动公告、赞助、社群二维码与旧作者推广内容。

### 修复

- 适配 Windows 路径分隔符的扫描脚本与路径相关测试；
- 清理旧页面/旧入口遗留的无效字段、样式与常量。

## 1.0.0 本地迭代 — UI P0 布局重构（2026-12-23）

### 变更

- 顶栏收敛为单行（窄面板折两行）：首行文档名 + 唯一主操作「同步草稿 / 图片草稿」，次行「文章 / 贴图 / 卡片」带文字分段按钮 + 设置/复制/导出图标；
- 主操作按钮统一品牌实心样式，同步/卡片模式切换时同步更新可见文案、`aria-label` 与 `title`；
- 宽面板（≥640px）样式设置层改为右侧 300px 常驻检查器并让预览 `margin-right` 让位；窄面板改为底部抽屉，带标题栏与关闭按钮；
- 预览舞台启用容器查询自适应：手机框按 `390/844` 比例与可用宽高 `min()` 缩放，背景加点阵网格，深浅主题统一语义变量；
- 新增 `views/converter/header-height.js` 维护 `--apple-header-height`（`offsetTop + offsetHeight` + `ResizeObserver`），修复折行/拖动侧栏后浮层错位；
- 补充视图与样式回归测试，更新文件体量基线与本地验收报告。

## 1.0.0 本地迭代 — 样式设置自动双栏 + 侧栏拖拽适配（2026-12-23）

### 变更

- 桌面侧栏点击「公众号排版样式设置」时自动进入双栏：右侧 300px 样式检查器 + 左侧预览；
  若当前侧栏容器窄于 640px，自动将侧栏加宽到约 700px 形成图 2 的双栏观感；
- 关闭设置（含点击预览区、切模式、关闭视图）时还原自动加宽的侧栏宽度；
  若用户已拖动过侧栏边界，则保留用户宽度不覆盖；
- 双栏打开期间（新增 `.apple-settings-docked` 容器类）即使侧栏边界被拖到 640px 以下，
  仍保持右侧检查器 + 预览让位，预览区随拖动实时缩放手机框；顶栏折行时 `--apple-header-height` 自动跟随；
- 移动端与主编辑区（非侧栏）窄容器继续沿用底部抽屉，行为不变；
- 新增 `views/converter/settings-layout.js` 与 9 条回归测试（双栏展开/还原、用户拖拽保留、移动端、
  主编辑区、`toggleSettingsPanel` 接线及 CSS 规则断言）。

## 1.0.0 本地迭代 — 位置 3 视觉对齐 JXG 系列工具（2026-12-23）

### 变更

- 新增 `views/converter/brand-header.js`：转换器顶部渲染品牌头部（渐变 Logo 磁贴 + 「JXG WeChat Formatter」+ 「公众号文章排版 · 实时预览 · 草稿同步」），与 Image Creator / Image Manager 同款头部语言；
- 清除宿主 `.view-content` 默认内边距（`.workspace-leaf-content .view-content.apple-converter-container { padding: 0 }`），品牌头部顶到侧栏上沿，消除顶部空白条；
- 顶栏对齐 JXG 组件规范：模式切换改为浅灰轨道 + 白底选中页签；主按钮改为主题强调色实心按钮（与「生成图片」一致）；图标按钮选中态改为柔和强调色底 + 描边；分割线左右内缩 14px；
- 样式检查器：标题 600 字重、关闭按钮 28px；主题/字号/自定义主题色按钮盖过宿主 `button` 默认样式，统一为浅底描边 + 强调色选中态；
- 新增品牌头部回归断言与截图 `reports/screenshots/19-jxg-family-wide.png`、`20-jxg-family-narrow.png`。

## 1.0.0 本地迭代 — 两处魔法棒图标替换为觉醒谷品牌图标（2026-12-23）

### 变更

- 新增 `views/shared/jxg-brand-icon.js`：收录与 `JxgAI_WechatPublisher` 同源的觉醒谷原创「圆角文档/记事本 + 三条排版横线 + 右下角编辑铅笔」线性 SVG（`currentColor`，24×24 坐标系映射到 Obsidian `addIcon` 的 100×100 画布），提供 `JXG_BRAND_ICON_ID` / `JXG_BRAND_ICON_SVG` / `registerJxgBrandIcon`；
- 位置 1（左侧 Ribbon 插件图标）：`input.js` 在 `registerView` 前注册该图标，`addRibbonIcon` 由 `wand` 改为 `jxg-brand-document-pen`；
- 位置 2（转换器顶部品牌头部 Logo 磁贴内的图形）：`views/converter/brand-header.js` 由 `wand` 改为同一品牌图标，渐变 36px 磁贴容器保持不变；
- 视图标签页图标（`input.js` 的 `toConverterViewState` 与 `views/converter/core.js` 的 `getIcon`）同步为同一图标 ID，保持 Ribbon / 标签页 / 头部一致；
- 其余布局、交互与功能未改动；新增 `tests/jxg_brand_icon.test.js` 并更新 `tests/open_converter_title.test.js` 期望图标 ID；渲染预览 `reports/screenshots/21-jxg-brand-icon-preview.png`。

## 1.0.0 本地迭代 — Ribbon 品牌图标调整为 22px（2026-12-23）

### 变更

- 左侧 Ribbon 的「公众号创作助手」品牌图标固定为 22px：`input.js` 为 `addRibbonIcon` 返回元素添加 `jxg-brand-ribbon` 类；`styles/toolbar.css` 以 `.jxg-brand-ribbon .svg-icon { --icon-size: 22px; width: 22px; height: 22px; }` 覆盖 Obsidian 默认图标尺寸，与顶部品牌磁贴内 22px 图标一致；
- 仅改该图标尺寸，品牌头部、布局、交互与其他功能保持不变；补充 1 条回归断言（`tests/jxg_brand_icon.test.js`），`scripts/file-size-baseline.json` 仅对齐既有 `main.js` waiver 上限；
- 新构建 `main.js` 1,881,385 字节、`styles.css` 266,297 字节、`jxg-wechat-formatter.zip` 647,534 字节，已部署用户 Vault。

## 1.0.0 本地迭代 — 最后一轮商业级打磨（2026-12-24）

### 变更

- 主题选择改为「缩略预览」：每个内置主题按钮内显示标题条 + 两条正文线，形态对应 `themes/apple-theme-config.js` 的标题装饰（经典底横线、优雅居中标题、纸张浅色块、网格外框、Typo 左竖条、彩色强调实心块等），自定义主题用虚线框示意，避免只靠主题名盲选；
- 检查器头部副标题由静态「实时预览 · 自动保存」改为动态「当前主题名 · 自动保存」，主题切换/自定义主题应用后即时更新；
- 新增 `--apple-inspector-width: clamp(268px, 40%, 300px)`，检查器宽度与预览区 `margin-right` 共用同一变量，窄双栏下按比例收缩；字号按钮行允许换行；
- 同步 `project-view-contracts.d.ts` / `project-method-groups.d.ts` 的 `updateSettingsSubtitle` 合同、`scripts/file-size-baseline.json` 的两个新文件上限，并补 1 条 CSS 回归断言；
- 新构建 `main.js` 1,882,252 字节、`styles.css` 270,075 字节、`jxg-wechat-formatter.zip` 649,209 字节；`review:guard` 全绿（168 测试文件 / 2088 用例），已部署用户 Vault。

## 1.0.0 本地迭代 — 主题网格左对齐与降噪（2026-12-24）

### 修复

- 主题按钮遗漏 `justify-content: flex-start`，被 Obsidian 宿主 `button { justify-content: center }` 覆盖，导致缩略块与主题名在各按钮内居中、两列错位；现固定左对齐。
- 「网格文档」「Typo」缩略块的外框/竖条改用内阴影绘制，避免 `border` 挤动内部线条；「自定义主题」入口占满整行、虚线描边，左侧 `+` 占位与其他主题缩略块等宽，文字基线对齐。

### 结构

- 主题网格 CSS 拆至 `styles/theme-grid.css`（加入 `scripts/build-styles.mjs` 片段顺序），主题渲染拆至 `views/converter/theme-grid.js`（`renderThemeGrid`）；`styles/style-panel.css`、`views/converter/settings-panel.js` 回到体量上限以内，基线仅收紧既有上限。
- 新构建 `main.js` 1,882,395 字节、`styles.css` 271,541 字节、`jxg-wechat-formatter.zip` 649,628 字节；`review:guard` 全绿（225 文件扫描、168 测试文件 / 2088 用例），已部署用户 Vault。

## 1.0.0 本地迭代 — 顶栏文档名随笔记重命名实时同步（2026-12-24）

### 修复

- 在 Obsidian 内修改当前笔记标题（即重命名文件）后，转换器顶栏文档名不更新：`input.js` 的 `vault.on('rename')` 新增 `syncConverterDocTitleAfterRename(file, oldPath)`，仅当被重命名的文件为当前预览文档时替换 `lastActiveFile` 并调用 `updateCurrentDoc()` 即时刷新；重命名其他笔记不触发重绘。
- 新增 `tests/rename_sync_doc_title.test.js` 4 条回归；新构建 `main.js` 1,882,739 字节、`styles.css` 271,541 字节（未变）、`jxg-wechat-formatter.zip` 649,745 字节；`review:guard` 全绿（225 文件扫描、169 测试文件 / 2092 用例），已部署用户 Vault。

## 2.0.3 — 插件更名与英文简介（2026-12-24）

### 变更

- 插件名由「觉醒谷 AI 公众号创作与发布助手」改为 `JXG WeChat Formatter`（`manifest.json`、插件「关于」页标题、README 首屏与安装指引同步）；
- 版本号升至 `2.0.3`（`manifest.json` / `package.json` / `package-lock.json` 一致，`versions.json` 增加 `2.0.3 -> 1.14.5`，保留 1.0.0 历史映射）；
- 简介改为英文（`manifest.json` 与 `package.json`）：“WeChat Official Account article formatting, live preview, knowledge card export, and draft sync, with support for image message drafts and optional AI layout enhancement.”；
- 左侧 Ribbon 悬停提示与视图/命令标题由「公众号创作助手」改为「JXG 公众号创作」（`APPLE_STYLE_VIEW_TITLE`）；
- 新构建 `main.js` 1,882,714 字节、`styles.css` 271,541 字节（未变）、`jxg-wechat-formatter.zip` 649,684 字节；`review:guard` 全绿（225 文件扫描、169 测试文件 / 2092 用例），已部署用户 Vault。

## 2.0.3 — Ribbon 文案改为「JXG 图文创作」（2026-12-24）

- `APPLE_STYLE_VIEW_TITLE` 由「JXG 公众号创作」改为「JXG 图文创作」（Ribbon 悬停提示、视图标题、命令名统一），同步 README 与 2 处测试期望；
- 新构建 `main.js` 1,882,711 字节、`styles.css` 271,541 字节（未变）、`jxg-wechat-formatter.zip` 649,690 字节；`review:guard` 全绿，已部署用户 Vault。

## 2.0.3 — 上架前本地元数据与披露准备（2026-12-24）

- `manifest.json`：`isDesktopOnly` 改为 `true`；`minAppVersion` 改为 `1.14.5`（本机实测桌面版），`versions.json` 的 `2.0.3` 映射同步为 `1.14.5`；
- README（中 / 英）：补充桌面端要求、社区插件市场（上架后）/ GitHub Release 安装说明，隐私表补全公网 IP 查询、AI 默认端点、Unsplash / Picsum 图源用途，移除过期状态描述；
- `RELEASING.md` 更新为 2.0.3 / 1.14.5 / 桌面限定与社区提交流程（先处理 Fork 政策）；`NOTICE.md` 清理旧中文名与版本状态；
- `eslint.config.mjs` 为自定义多页签设置页的 `display()` 记录 `obsidianmd/settings-tab/no-deprecated-display` 豁免原因；
- `review:guard` 全绿（225 文件扫描、169 测试文件 / 2092 用例）；`main.js` 未变（1,882,711 字节），`manifest.json` 404 字节、`jxg-wechat-formatter.zip` 649,690 字节。

## 2.0.3 — 项目定稿：内部交付定位公开整理（2026-12-24）

> 决策变更：本项目不上传 Obsidian 社区插件市场，不再提交社区目录申请。此前「上架前本地元数据与披露准备」中的社区市场安装说明与社区提交流程作废，保留其中的桌面端 / 最低版本元数据结论。

- README（中 / 英）与 `RELEASING.md`：删除社区插件市场（上架后）安装说明与社区目录提交步骤，明确觉醒谷内部使用与课程学员交付定位，并新增「项目状态与交付范围 / Project Status & Delivery Scope」章节；
- GitHub 公开发布仓库 <https://github.com/dazhizn/JXG-WeChat-Formatter>：以 `2.0.3` 独立初始化，不导入旧开发历史，`master` 分支，发布 Release 提供 `main.js`、`manifest.json`、`styles.css` 与安装包；
- `LICENSE` 恢复完整上游版权声明与 MIT 许可正文；`NOTICE.md` 恢复上游项目、作者、仓库与版本归属信息；
- 插件 ID、版本号、构建产物与功能代码保持不变；
- `review:guard` 全量校验通过。
