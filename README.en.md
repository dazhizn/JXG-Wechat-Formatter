<p align="center">
  <img src="images/icon.png" alt="JXG WeChat Formatter" width="112" />
</p>

<h1 align="center">JXG WeChat Formatter</h1>
<p align="center"><strong>WeChat Official Account formatting and publishing assistant</strong></p>
<p align="center">Format Markdown for WeChat Official Account articles, export image cards, and sync drafts inside Obsidian.</p>

## Overview

JXG WeChat Formatter focuses exclusively on the WeChat Official Account workflow:

- Convert Obsidian Markdown notes into polished HTML ready for the WeChat article editor;
- Export paginated image cards as PNG files or create WeChat image-message (`newspic`) drafts;
- Manage up to 5 WeChat Official Account credentials and create/update drafts through the official WeChat API;
- Optional AI layout assistance with your own OpenAI-compatible provider.

It does **not** include publishing to Xiaohongshu, Zhihu, Juejin, CSDN, Toutiao, Feishu sync, browser-extension publishing, multi-platform schedulers, or any paid proxy subscription service.

> **Delivery scope**: maintained by JXG (觉醒谷) for internal use and delivery to course participants. This plugin is **not distributed through the Obsidian Community Plugins marketplace** and is not submitted to the community directory.

## Features

- **Article formatting & live preview**: headings, quotes, callouts, lists, tables, code blocks, math (MathJax preview / PNG rasterization), Mermaid diagrams, themes, custom CSS, phone frame preview, copy/export to WeChat.
- **Image cards**: auto pagination, multi-page preview, themes, cover styles, typography controls, aspect ratios (3:4, 3:5, 9:16), watermark/page numbers, single or batch export to a dedicated export folder without overwriting existing files.
- **WeChat account & draft management**: per-account AppID/AppSecret, cover selection from material library, inline image upload, title/digest editing, create/update confirmation, safe handling of non-idempotent draft creation. Drafts only — never auto-publishes.
- **Image message (sticker) drafts**: extract images from the current note or add local/material images, reorder, validate 1–20 images, create `newspic` drafts with progress and error states.
- **Optional AI layout**: disabled by default; requires your own OpenAI-compatible endpoint, model, and API key; validates and caches layout JSON.

## Installation

> Requirements: desktop Obsidian (Windows, macOS, or Linux) at version `1.14.5` or later. This plugin uses desktop Node.js / Electron capabilities and does not support Obsidian Mobile.

- **Installation (GitHub Release distribution only)**: this plugin is **not** available in Obsidian's Community plugins browser. Download `jxg-wechat-formatter.zip` from [GitHub Releases](https://github.com/dazhizn/JXG-WeChat-Formatter/releases) and unzip it (or download `main.js`, `manifest.json`, and `styles.css` individually, or clone the repository and run `npm install && npm run build`), copy them into `<Vault>/.obsidian/plugins/jxg-wechat-formatter/`, then enable the plugin in Obsidian settings.

## Configuration & Data Flow

- WeChat API requests go directly from your machine to `api.weixin.qq.com` (or a proxy you configure). No project server is involved.
- **Public IP lookup**: only when you click "查询当前公网 IP", requests go to `api.ipify.org`, `api4.ipify.org`, and `httpbin.org/ip` in order (first success wins). This helps configure the WeChat Official Account IP allowlist; no note content or credentials are sent.
- **AI layout/image generation**: requests go only to the provider you configure (built-in presets: OpenAI `api.openai.com`, Google Gemini `generativelanguage.googleapis.com`, Anthropic `api.anthropic.com`, DeepSeek `api.deepseek.com`, SiliconFlow `api.siliconflow.cn`; you must supply your own API key and may use a custom base URL). Only the selected excerpt or image prompt is sent, and only when you enable and invoke the feature.
- **Optional cover/media sources**: if you choose them, the plugin fetches images from `api.unsplash.com` (requires your own Unsplash Access Key) or `picsum.photos` (random photography) using your query or a random seed; no note content is sent.
- Credentials are stored locally in the vault plugin `data.json` (not encrypted). Do not sync or share that file.
- The plugin includes no telemetry or remote logging, never uploads your whole vault, never modifies original Markdown, and cleanup is off by default (system trash preferred when enabled).
- Add your outbound public IP (or proxy IP) to the WeChat Official Account IP allowlist in the WeChat admin console.

## Development

```bash
npm install
npm run build
npm test -- --run
npm run lint
npm run scan:guard
```

## Project Status & Delivery Scope

- Current version: `2.0.3`; plugin ID: `jxg-wechat-formatter`
- Maintained internally by JXG (觉醒谷) for internal use and delivery to course participants
- Public repository: <https://github.com/dazhizn/JXG-WeChat-Formatter>, used only for source hosting and Release package distribution
- **Not part of the Obsidian Community Plugins marketplace**: no community directory submission, no listing application, and no community-marketplace install path

## License & Attribution

This plugin is a derivative work of `obsidian-wechat-converter` (MIT License) by 林小卫 (DavidLam); the original formatting, math, image processing, and AI layout capabilities are retained while branding, UI, and feature scope are rebuilt for the JXG product. Modifications by JxgAI (觉醒谷) are released under the MIT License.

- Full MIT license text and original copyright notice: [LICENSE](./LICENSE)
- Upstream project information, modification details, and third-party dependency licenses: [NOTICE.md](./NOTICE.md)

- Repository: <https://github.com/dazhizn/JXG-WeChat-Formatter>
- Author: JxgAI (觉醒谷创始人：大智)
