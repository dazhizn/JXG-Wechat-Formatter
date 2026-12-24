/*
## 核心功能

覆盖觉醒谷原创品牌图标（圆角文档 + 编辑铅笔）的 SVG 结构、注册函数与三处使用点（Ribbon / 视图标签页 / 品牌头部 Logo 磁贴）。

## 输入

接收被测模块、测试替身（addIcon / setIcon spy）与 jsdom 容器。

## 输出

输出自动化断言结果，保护品牌图标替换不回归。

## 定位

位于 tests/，是回归测试层。

## 依赖

关键依赖：Vitest、`views/shared/jxg-brand-icon.js`、`views/converter/brand-header.js`、`views/converter/core.js`。

## 维护规则

- 图标 SVG 变更时同步更新图形结构断言。
*/

import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  JXG_BRAND_ICON_ID,
  JXG_BRAND_ICON_SVG,
  registerJxgBrandIcon,
} from '../views/shared/jxg-brand-icon.js';
import { buildJxgBrandHeader } from '../views/converter/brand-header.js';
import { coreMethods } from '../views/converter/core.js';

const { createObsidianLikeElement } = require('./helpers/obsidian-dom.js');

describe('JXG brand icon (document + pen)', () => {
  it('ships the 24x24 linear document-pen SVG scaled into Obsidian 100x100 icon space', () => {
    expect(JXG_BRAND_ICON_ID).toBe('jxg-brand-document-pen');
    expect(JXG_BRAND_ICON_SVG).toContain('scale(4.1666667)');
    expect(JXG_BRAND_ICON_SVG).toContain('stroke="currentColor"');
    expect(JXG_BRAND_ICON_SVG).toContain('x="3.5" y="2.5" width="15" height="19"');
    expect(JXG_BRAND_ICON_SVG).toContain('M7 8h7.5M7 12h7.5M7 16h4.5');
    expect(JXG_BRAND_ICON_SVG).toContain('rotate(45 16 14)');
  });

  it('registers the icon through the Obsidian addIcon API and degrades silently', () => {
    const addIcon = vi.fn();
    registerJxgBrandIcon({ addIcon });
    expect(addIcon).toHaveBeenCalledWith(JXG_BRAND_ICON_ID, JXG_BRAND_ICON_SVG);

    expect(() => registerJxgBrandIcon(null)).not.toThrow();
    expect(() => registerJxgBrandIcon({})).not.toThrow();
    expect(() => registerJxgBrandIcon({ addIcon: () => { throw new Error('boom'); } })).not.toThrow();
  });

  it('uses the brand icon for the brand header logo tile instead of the magic wand', () => {
    const container = createObsidianLikeElement();
    const setIcon = vi.fn();
    buildJxgBrandHeader(container, setIcon);

    expect(setIcon).toHaveBeenCalledTimes(1);
    const [logo, iconName] = setIcon.mock.calls[0];
    expect(iconName).toBe(JXG_BRAND_ICON_ID);
    expect(logo.classList.contains('apple-jxg-logo')).toBe(true);
    expect(container.querySelector('.apple-jxg-title')?.textContent).toBe('JXG WeChat Formatter');
  });

  it('returns the brand icon id from the converter view getIcon', () => {
    expect(coreMethods.getIcon.call({})).toBe(JXG_BRAND_ICON_ID);
  });

  it('sizes the ribbon brand icon to 22px to match the header tile glyph', () => {
    const css = readFileSync(resolve(process.cwd(), 'styles/toolbar.css'), 'utf8');
    expect(css).toMatch(/\.jxg-brand-ribbon \.svg-icon\s*\{[^}]*--icon-size:\s*22px/s);
    expect(css).toMatch(/\.jxg-brand-ribbon \.svg-icon\s*\{[^}]*width:\s*22px/s);
    const input = readFileSync(resolve(process.cwd(), 'input.js'), 'utf8');
    expect(input).toContain("ribbonIconEl.addClass('jxg-brand-ribbon')");
  });
});
