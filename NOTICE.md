# NOTICE

## 上游项目

本插件（JXG WeChat Formatter）基于以下开源项目二次开发：

- 项目：`obsidian-wechat-converter`
- 仓库：<https://github.com/davidlam-oss/obsidian-wechat-converter>
- 上游版本：`v2.13.2`
- 原作者：林小卫 (DavidLam)
- 许可证：MIT License
- 版权声明：`Copyright (c) 2026 林小卫 (DavidLam)`

上游 MIT 许可全文与版权声明保留于根目录 `LICENSE` 文件。

## 本项目的修改

- 品牌重塑：中文名「觉醒谷 AI 公众号创作与发布助手」、英文名「JXG WeChat Formatter」、开发者 JxgAI、全新 Logo 与插件图标；
- 功能范围裁剪：移除飞书同步、多平台发布与浏览器扩展桥接、活动公告、赞助/社群推广与付费中转代理服务端示例；
- 移除上述功能对应的视图、服务、样式、测试、文档与图片资源，并清理设置页、命令面板与类型合同中的入口；
- 更新设置页为「微信公众号 / AI 排版 / 关于」三个页签，重写关于页、账号页代理说明与空状态引导；
- 独立版本体系（初始 `1.0.0`，当前 `2.0.3`），重写 README、CHANGELOG、发布说明与元数据；
- 保留并继续维护微信公众号排版、公式/图片处理、知识卡片、图片消息与草稿同步、AI 排版增强等能力。

修改部分的版权归 JxgAI（觉醒谷）所有，并以 MIT License 发布。

## 第三方依赖与许可

运行时会打包/内嵌的主要第三方组件：

| 组件 | 版本 | 许可证 | 用途 |
| --- | --- | --- | --- |
| markdown-it | 14.2.0 | MIT | Markdown 解析（内嵌 `lib/markdown-it.min.js`） |
| highlight.js | 11.11.1 | BSD-3-Clause | 代码高亮（内嵌 `lib/highlight.min.js`） |
| juice | 10.0.1 | MIT | CSS 内联 |
| postcss | 8.5.26 | MIT | CSS 解析与处理 |
| postcss-selector-parser | 7.1.6 | MIT | 选择器解析 |
| postcss-value-parser | 4.2.0 | MIT | CSS 值解析 |
| modern-screenshot | 4.7.0 | MIT | 卡片/预览截图 |
| @noble/hashes | 1.8.0 | MIT | 哈希计算 |

开发与测试依赖（TypeScript、esbuild、ESLint、Vitest、jsdom、Obsidian 类型声明等）的许可信息见 `package-lock.json` 与各包内 `LICENSE` 文件。MathJax 由 Obsidian 宿主提供，不随本插件分发。

## 免责声明

本插件与腾讯公司及微信团队无关联，未获其背书。微信公众号接口能力与审核规则以微信公众平台官方文档为准。
