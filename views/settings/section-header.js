/*
## 核心功能

渲染设置页统一风格的带图标分区标题。

## 输入

接收容器元素、Lucide 图标名和标题文本。

## 输出

输出标题元素。

## 定位

位于 views/settings/，属于设置 UI 共享小组件。

## 依赖

关键依赖：`../apple-style-view-shared.js`。

## 维护规则

- 保持无 emoji 规范，统一使用 Obsidian 原生 Lucide 图标。
*/

import { attachIcon } from '../apple-style-view-shared.js';

/**
 * 渲染统一样式的带原生 Lucide 图标的 Section Header
 * @param {HTMLElement} containerEl
 * @param {string} iconName Lucide 图标名称
 * @param {string} title 标题文本
 * @returns {HTMLDivElement}
 */
export const renderSectionHeader = (containerEl, iconName, title) => {
  const header = containerEl.createDiv({ cls: 'apple-settings-about-section-header' });
  const iconSpan = header.createSpan({ cls: 'apple-settings-about-section-icon' });
  attachIcon(iconSpan, iconName);
  header.createSpan({ text: title });
  return header;
};
