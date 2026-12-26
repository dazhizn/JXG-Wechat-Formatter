<p align="center">
  <img src="images/icon.png" alt="JXG WeChat Formatter" width="96" />
</p>

<h1 align="center">JXG WeChat Formatter</h1>

<p align="center"><strong>JXG · 觉醒谷</strong> — Article &amp; Card Creation Assistant for Obsidian</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-2.0.3-8a817c?style=flat-square&labelColor=3f3b38" alt="Version 2.0.3">
  <img src="https://img.shields.io/badge/license-MIT-8a817c?style=flat-square&labelColor=3f3b38" alt="License MIT">
  <img src="https://img.shields.io/badge/Obsidian-%E2%89%A51.14.5-8a817c?style=flat-square&labelColor=3f3b38" alt="Obsidian 1.14.5 or later">
</p>

<p align="center">English · <a href="./README.md">简体中文</a></p>

<p align="center">Format WeChat Official Account articles, export knowledge cards, create image-message drafts, and manage drafts — all inside Obsidian.</p>

---

## Product

This plugin focuses exclusively on **WeChat Official Account content production and draft management**:

- Formats Markdown notes in Obsidian into rich text ready to paste into the Official Account editor;
- Splits long articles into image cards, exports them as PNGs, or creates WeChat image-message (sticker) drafts directly;
- Manages drafts across multiple accounts through the official WeChat API, without uploading or modifying your original Markdown and attachments;
- Offers optional AI layout enhancement using an OpenAI-compatible model service you configure yourself, with no bundled paid service.

## Features

### 1. Article Formatting &amp; Live Preview

- Reads the current Markdown note and instantly generates HTML compatible with WeChat Official Accounts, without modifying the original file;
- Supports headings, blockquotes, callouts, lists, tables, code blocks, formulas (MathJax preview / PNG rasterization), and Mermaid diagrams;
- Includes multiple built-in themes and custom CSS, phone-frame preview, and toggles for image captions, image borders, punctuation normalization, and more;
- One-click copy to the Official Account editor, HTML export, and sync to the Official Account draft box.

### 2. Knowledge Card Mode (✨ Highlight)

- Parses Markdown with automatic pagination, multi-page preview, consistent styling, page numbers, and watermarks;
- Multiple card themes, cover styles, font / font size / line spacing / paragraph spacing / padding controls, and 3:4, 3:5, and 9:16 image aspect ratios;
- Export all pages or selected pages, batch export to a dedicated export folder (without overwriting same-named files), and copy individual cards;
- Cards can be uploaded with one click to create a WeChat image-message draft (`newspic`), with images uploaded in your selected order.

### 3. WeChat Official Account &amp; Draft Management

- Per-account AppID / AppSecret configuration, up to 5 accounts, with a switchable default account;
- Choose a cover from the material library, upload in-article images, set title / digest / author, and create or update drafts;
- The settings page explains data flow, IP allowlist requirements, and self-hosted proxy setup; sensitive fields are masked by default;
- Confirms before creating or updating, and avoids automatic retries on non-idempotent create calls to prevent duplicate drafts;
- **Only creates or updates drafts; never auto-broadcasts or publishes**.

### 4. Image-Message (Sticker) Draft Management

- Extracts images from the current note or lets you manually add local / Official Account material images, with reorder, remove, and undo;
- Configure title and caption, validate image count (1–20) and image size, then upload and create an image-message draft;
- Clearly reports progress and success / failure / indeterminate outcomes, and asks for user confirmation before retrying failures;
- Actual availability and field limits follow the official WeChat Official Account API specification.

### 5. AI Layout Enhancement

- Disabled by default; requires you to configure an OpenAI-compatible text / image-generation endpoint, model, and API key;
- Used to generate article layouts, card cover topics, and illustrations; layout results are JSON-validated and cached;
- No paid AI service or key is bundled, and no unauthorized telemetry is called.


## Installation

Install the plugin using one of the following methods:

1. Download and unzip `jxg-wechat-formatter.zip` from [GitHub Releases](https://github.com/dazhizn/JXG-WeChat-Formatter/releases) (or download `main.js`, `manifest.json`, and `styles.css` individually), or clone the repository and run `npm install && npm run build` to build it yourself;
2. Create `<Vault>/.obsidian/plugins/jxg-wechat-formatter/` in your target vault;
3. Copy the three files above into that directory;
4. Reopen Obsidian and enable "JXG WeChat Formatter" under **Settings → Community plugins**.

> We recommend validating in a separate test vault first, rather than enabling it for the first time in your everyday vault containing important notes.

## Usage

1. Click the left Ribbon icon (JXG 图文创作) or run "JXG 图文创作" in the Command Palette to open the workspace;
2. Open any Markdown note in the editor; the workspace automatically loads and previews the current note;
3. Use the top / bottom buttons to switch between Article Formatting, Knowledge Cards, and WeChat Publishing;
4. Configure Official Account credentials, proxy (optional), formatting styles, image handling, and AI layout in plugin settings;
5. Publishing only writes to the Official Account **draft box**; review and publish manually in the WeChat admin console.

## WeChat Official Account Configuration

- Obtain your Developer ID (AppID) and Developer Password (AppSecret) under **Settings &amp; Development → Basic Configuration** in the WeChat Official Account Platform;
- Add the outbound public IP of the machine running the plugin (or the proxy server's public IP if using a proxy) under **Settings &amp; Development → Basic Configuration → IP Allowlist**;
- Official documentation: <https://developers.weixin.qq.com/doc/offiaccount/Basic_Information/Get_access_token.html>;
- If you need request relaying, enter your own HTTPS proxy address in settings; the plugin provides no paid official relay service.

## Data Flow &amp; Privacy

| Scenario | Data flow | Notes |
| --- | --- | --- |
| Official Account API | Local Obsidian → `api.weixin.qq.com` (or your configured proxy) | Sends AppID/AppSecret, article HTML, images, and draft requests; never passes through any server of this project |
| Public IP lookup | Only when you click "Check current public IP": Local Obsidian → `api.ipify.org`, `api4.ipify.org`, `httpbin.org/ip` (tried in order, stops on first success) | Helps configure the Official Account IP allowlist; no note content or credentials are sent |
| AI layout / image generation | Local Obsidian → your configured AI provider endpoint (built-in presets: OpenAI `api.openai.com`, Google Gemini `generativelanguage.googleapis.com`, Anthropic `api.anthropic.com`, DeepSeek `api.deepseek.com`, SiliconFlow `api.siliconflow.cn`; all require your own API key and can be changed to a custom URL) | Sends only the current article excerpt or prompt, and only when you enable and invoke the feature; nothing is sent if unconfigured |
| Cover / illustration sources (optional) | Local Obsidian → `api.unsplash.com` (requires your own Unsplash Access Key) or `picsum.photos` (random photography) | Fetches images by keyword or random seed only when you select that source; no note content is sent |
| Local storage | Plugin config `data.json` | AppID/AppSecret are stored in the local vault config file (unencrypted); do not sync or share this file |
| Telemetry | None | No analytics, tracking, or remote log uploads |

- Never uploads your entire vault, and never moves or deletes original note attachments;
- Temporary / exported files are written to separate directories without overwriting same-named images; cleanup is off by default and prefers the system trash when enabled;
- Logs never contain the full AppSecret, full article body, or image content;
- AI and Official Account credentials are used only for their respective endpoints and are never sent to unrelated third parties.

## Development

```bash
npm install
npm run build      # Generate main.js / styles.css
npm test -- --run  # Vitest regression tests
npm run lint       # ESLint
npm run scan:guard # Static risk scan
```

- Entry point: `input.js`; bundler config: `esbuild.config.mjs`;
- Style sources live in `styles/` and are assembled into `styles.css` via `npm run generate:styles`;
- Full acceptance check: `npm run review:guard` (lint, static scan, size baseline, style validation, build-artifact validation, Vitest, packaging and release-package validation);
- For detailed release steps, see [RELEASING.md](./RELEASING.md).

## Acknowledgements

- **Contribution**: JxgAI Technical Team
- **License**: MIT License; full text in [LICENSE](./LICENSE)
