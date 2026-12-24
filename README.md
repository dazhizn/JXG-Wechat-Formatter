<p align="center">
  <img src="images/icon.png" alt="JXG WeChat Formatter" width="112" />
</p>

<h1 align="center">JXG WeChat Formatter</h1>
<p align="center"><strong>觉醒谷</strong> · 微信公众号排版与发布助手 · 公众号：觉醒谷</p>
<p align="center">在 Obsidian 中完成微信公众号文章排版、知识卡片导出、图片消息草稿与公众号草稿同步。</p>

---

## 产品定位

本插件只围绕**微信公众号内容生产与草稿管理**：

- 把 Obsidian 里的 Markdown 笔记排版成可直接粘贴到公众号编辑器的富文本；
- 把长文拆成图文卡片，导出为 PNG 或直接创建公众号图片消息（贴图）草稿；
- 通过微信公众号官方 API 管理多账号草稿，不上传、不修改你的原始 Markdown 与附件；
- 提供可选的 AI 排版增强，由你自行填写兼容 OpenAI 的模型服务，不绑定付费服务。

不包含：小红书 / 知乎 / 掘金 / CSDN / 今日头条等第三方平台发布、飞书同步、浏览器扩展发布、多平台任务调度或任何付费中转订阅服务。

> **交付定位**：觉醒谷内部使用与课程学员交付，**不参与 Obsidian 社区插件市场**，不提交社区目录审核。

## 功能

### 1. 文章排版与实时预览

- 读取当前 Markdown 笔记并即时生成微信公众号可用 HTML，不改动原文件；
- 支持标题、引用、Callout、列表、表格、代码块、公式（MathJax 预览 / PNG 栅格化）、Mermaid 图表；
- 多种内置主题与自定义 CSS；手机外框预览；显示图片说明、图片边框、标点规范化等开关；
- 一键复制到公众号编辑器、导出 HTML、同步到公众号草稿箱。

### 2. 知识卡片（图片卡片）

- 解析 Markdown 并自动分页，多页预览、统一风格、页码与水印；
- 多种卡片主题、封面风格、字体 / 字号 / 行距 / 段间距 / 留白，支持 3:4、3:5、9:16 图片比例；
- 支持全部或自选页导出，批量导出到独立导出目录（不覆盖同名文件），单张复制；
- 卡片可一键上传并创建微信公众号图片消息草稿（`newspic`），按选择顺序上传图片。

### 3. 微信公众号账号与草稿管理

- 每个账号独立配置 AppID / AppSecret，最多 5 个账号，可随时切换默认账号；
- 从素材库选择封面、上传正文图片、设置标题 / 摘要 / 作者，创建或更新草稿；
- 设置页说明数据流向、IP 白名单要求与自建代理方式；敏感字段默认隐藏展示；
- 创建与更新前要求确认，对非幂等创建接口避免自动重试造成的重复草稿；
- **只创建或更新草稿，不会自动群发/正式发布**。

### 4. 贴图（图片消息）草稿

- 从当前笔记正文提取图片或手动添加本地图片 / 公众号素材，支持排序、移除与撤销；
- 配置标题与文案，校验数量（1–20 张）与图片大小，上传后创建图片消息草稿；
- 进度与成功/失败/结果不确定状态明确展示，失败后由用户确认是否重试；
- 实际可用性与字段限制以微信公众号官方接口为准。

### 5. AI 排版增强（可选）

- 默认关闭；需自行配置兼容 OpenAI 的文本/生图服务地址、模型与 API Key；
- 用于生成文章布局、卡片封面选题与配图；布局结果做 JSON 校验与缓存；
- 不内置任何付费 AI 服务或密钥，不调用未授权遥测。

## 安装

> 系统要求：桌面版 Obsidian（Windows / macOS / Linux），最低版本 `1.14.5`。本插件使用桌面端 Node.js / Electron 能力，不支持移动端。

### 安装方式（GitHub Release 分发，无社区市场版本）

本项目**不参与 Obsidian 社区插件市场**，无法通过「设置 → 第三方插件 → 浏览」搜索安装。使用以下方式之一：

1. 从 [GitHub Releases](https://github.com/dazhizn/JXG-WeChat-Formatter/releases) 下载 `jxg-wechat-formatter.zip` 并解压（或单独下载 `main.js`、`manifest.json`、`styles.css`），或克隆仓库后执行 `npm install && npm run build` 自行构建；
2. 在目标 Vault 下创建目录 `<Vault>/.obsidian/plugins/jxg-wechat-formatter/`；
3. 将上述三个文件复制到该目录；
4. 重新打开 Obsidian，在「设置 → 第三方插件」中启用「JXG WeChat Formatter」。

> 建议在独立测试 Vault 中先行验证，不要直接在包含重要笔记的日常 Vault 中首次启用。

## 使用

1. 点击左侧 Ribbon 图标（JXG 图文创作）或命令面板中的「JXG 图文创作」打开工作台；
2. 在编辑器中打开任意 Markdown 笔记，工作台自动加载当前笔记内容并预览；
3. 顶部/底部按钮可在「文章排版、知识卡片、微信公众号发布」间切换；
4. 在插件设置中配置公众号账号、代理（可选）、排版样式、图片处理与 AI 排版；
5. 发布操作只会写入公众号**草稿箱**，请到公众号后台草稿箱检查并手动发布。

## 微信公众号配置

- 在微信公众平台「设置与开发 → 基本配置」获取开发者 ID（AppID）与开发者密码（AppSecret）；
- 在「设置与开发 → 基本配置 → IP 白名单」中加入运行插件的网络出口公网 IP（使用代理时填代理服务器公网 IP）；
- 官方文档：<https://developers.weixin.qq.com/doc/offiaccount/Basic_Information/Get_access_token.html>；
- 若需要中转请求，可在设置中填写自建 HTTPS 代理地址；插件不提供任何付费官方中转服务。

## 数据流向与隐私安全

| 场景 | 数据流向 | 说明 |
| --- | --- | --- |
| 公众号接口 | 本机 Obsidian → `api.weixin.qq.com`（或你自行配置的代理） | 发送 AppID/AppSecret、文章 HTML、图片、草稿请求；不经过本项目任何服务器 |
| 公网 IP 查询 | 仅在你点击「查询当前公网 IP」时，本机 Obsidian → `api.ipify.org`、`api4.ipify.org`、`httpbin.org/ip`（按序尝试，成功即停止） | 用于辅助配置公众号 IP 白名单；不发送笔记内容或账号凭据 |
| AI 排版/生图 | 本机 Obsidian → 你配置的 AI Provider 接口（内置预设：OpenAI `api.openai.com`、Google Gemini `generativelanguage.googleapis.com`、Anthropic `api.anthropic.com`、DeepSeek `api.deepseek.com`、SiliconFlow `api.siliconflow.cn`，均需你自行填写 API Key，可改为自定义地址） | 仅在你启用并调用时发送当前文章选段或提示词；未配置则不发送 |
| 封面/配图素材（可选） | 本机 Obsidian → `api.unsplash.com`（需填写你的 Unsplash Access Key）或 `picsum.photos`（随机摄影） | 仅在你选择对应图源时按关键词或随机种子获取图片；不发送笔记内容 |
| 本地存储 | 插件配置 `data.json` | AppID/AppSecret 保存在本地 Vault 配置文件中（非加密存储），请勿同步或分享该文件 |
| 遥测 | 无 | 不包含统计分析、埋点或远程日志上传 |

- 不自动上传整个 Vault，不移动或删除原笔记附件；
- 临时/导出文件写入独立目录，不覆盖同名图片；清理功能默认关闭，开启后优先使用系统回收站；
- 不在日志中记录完整 AppSecret、完整文章正文或图片内容；
- AI 与公众号凭据仅用于对应接口，不发送给无关第三方。

## 开发

```bash
npm install
npm run build      # 生成 main.js / styles.css
npm test -- --run  # Vitest 回归测试
npm run lint       # ESLint
npm run scan:guard # 静态风险扫描
```

- 入口：`input.js`，打包配置：`esbuild.config.mjs`；
- 样式源文件在 `styles/`，通过 `npm run generate:styles` 汇总到 `styles.css`；
- 完整验收：`npm run review:guard`（lint、静态扫描、体积基线、样式校验、构建产物校验、Vitest、打包与发布包校验）；
- 详细发布步骤见 [RELEASING.md](./RELEASING.md)，变更记录见 [CHANGELOG.md](./CHANGELOG.md)。

## 项目状态与交付范围

- 当前版本：`2.0.3`，插件 ID：`jxg-wechat-formatter`；
- 维护方式：觉醒谷内部维护，用于内部使用与课程学员交付；
- 公开仓库：<https://github.com/dazhizn/JXG-WeChat-Formatter>，仅用于源码托管与 Release 安装包分发；
- **不参与 Obsidian 社区插件市场**：不提交社区目录、不申请上架，也不提供社区市场安装方式。

## 开源来源与许可证

本插件基于林小卫 (DavidLam) 的开源项目 `obsidian-wechat-converter`（MIT License）二次开发，保留其排版转换、公式、图片处理与 AI 排版等基础能力，并按觉醒谷产品定位重构品牌、界面与功能范围。

- MIT 许可全文与原版权声明见 [LICENSE](./LICENSE)；
- 上游项目信息、修改说明与第三方依赖许可见 [NOTICE.md](./NOTICE.md)；
- 觉醒谷二次开发部分版权归 JxgAI（觉醒谷）所有，同样以 MIT License 发布。

## 联系与致谢

- 开发者：JxgAI（觉醒谷创始人：大智）
- 仓库：<https://github.com/dazhizn/JXG-WeChat-Formatter>
