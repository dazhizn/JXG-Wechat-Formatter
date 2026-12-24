/*
## 核心功能

构建转换器顶部的 JXG 品牌头部（渐变 Logo 磁贴 + 产品名 + 副标题）。

## 输入

接收转换器容器元素与 Obsidian `setIcon`（测试环境无图标 API 时退化为纯文字）。

## 输出

把 `.apple-jxg-header` 节点写入容器顶部，无返回值。

## 定位

位于 views/converter/，只负责品牌头部这一块静态 DOM；样式见 styles/toolbar.css 的 `.apple-jxg-*`。

## 依赖

关键依赖：`../apple-style-view-shared.js` 的 `JXG_BRAND_ICON_ID`（觉醒谷原创品牌图标，与 Ribbon / 视图标签页同款）。

## 维护规则

- 产品名、副标题文案只在这里改；改动后同步 styles/toolbar.css 注释。
- 必须在 `createSettingsPanel` 的顶栏之前调用，保证品牌行始终位于面板最上方。
*/

import { JXG_BRAND_ICON_ID } from '../apple-style-view-shared.js';

/**
 * @param {ObsidianElementLike} container
 * @param {((element: HTMLElement, icon: string) => void) | null | undefined} setIcon
 */
export function buildJxgBrandHeader(container, setIcon) {
  const header = container.createEl('div', { cls: 'apple-jxg-header' });
  const brand = header.createEl('div', { cls: 'apple-jxg-brand' });
  const logo = brand.createEl('div', { cls: 'apple-jxg-logo', attr: { 'aria-hidden': 'true' } });
  if (typeof setIcon === 'function') {
    setIcon(/** @type {HTMLElement} */ (logo), JXG_BRAND_ICON_ID);
  }
  const brandText = brand.createEl('div', { cls: 'apple-jxg-brand-text' });
  brandText.createEl('div', { cls: 'apple-jxg-title', text: 'JXG WeChat Formatter' });
  brandText.createEl('div', { cls: 'apple-jxg-subtitle', text: '公众号文章排版 · 实时预览 · 草稿同步' });
}
