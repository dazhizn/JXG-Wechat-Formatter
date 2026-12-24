/*
## 核心功能

构建样式检查器的「主题」选择网格：内置主题带排版缩略预览按钮、自定义主题按钮与自定义主题入口。

## 输入

接收 AppleStyleView 实例（settings、theme、onThemeChange、updateSettingsSubtitle、openCustomThemeManager）与网格容器。

## 输出

输出 `renderThemeGrid`，渲染并在主题切换后重建按钮状态。

## 定位

位于 views/converter/，由 settings-panel.js 的主题区调用。

## 依赖

关键依赖：`../apple-style-view-shared.js`、`./theme-color-controls.js`、`../../services/custom-theme-adapter.js`。

## 维护规则

- 修改逻辑后同步更新本文件说明书。
- 单文件软线严格控制在 800 行以内。
*/

/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- reason: AppleStyleView 实例动态挂载与方法协作 */

import { getAppleThemeApi } from '../apple-style-view-shared.js';
import { readThemeOptions } from './theme-color-controls.js';
import { compileCustomThemeToAppleConfig } from '../../services/custom-theme-adapter.js';

/**
 * 渲染主题选择网格。
 * 主题缩略预览：按钮内用标题条 + 两条正文线示意排版，装饰形态对应
 * themes/apple-theme-config.js 的 h1/h2Decoration，避免只靠主题名盲选。
 *
 * @param {any} view AppleStyleView 实例
 * @param {any} grid 主题按钮网格容器（Obsidian createEl 元素）
 * @returns {() => void} 重绘函数
 */
export function renderThemeGrid(view, grid) {
  const renderThemes = () => {
    grid.empty();
    const themeApi = getAppleThemeApi(view.theme?.constructor);
    const themes = readThemeOptions(themeApi, 'getThemeList');
    /**
     * @param {string} value
     * @param {string} label
     * @param {boolean} active
     * @param {() => void} onClick
     * @returns {any}
     */
    const createThemeBtn = (value, label, active, onClick) => {
      const btn = grid.createEl('button', {
        cls: `apple-btn-theme ${active ? 'active' : ''}`,
        attr: { type: 'button', 'aria-pressed': active ? 'true' : 'false' },
      });
      btn.dataset.value = value;
      const swatch = btn.createEl('span', {
        cls: 'apple-theme-swatch',
        attr: { 'aria-hidden': 'true' },
      });
      swatch.createEl('i', { cls: 'apple-theme-swatch-heading' });
      swatch.createEl('i', { cls: 'apple-theme-swatch-line' });
      swatch.createEl('i', { cls: 'apple-theme-swatch-line apple-theme-swatch-line-short' });
      btn.createEl('span', { cls: 'apple-theme-label', text: label });
      btn.addEventListener('click', onClick);
      return btn;
    };
    themes.forEach(t => {
      createThemeBtn(t.value, t.label, view.plugin.settings.theme === t.value, () => {
        view.theme?.update({ customThemeConfig: null });
        view.onThemeChange(t.value, grid);
        view.updateSettingsSubtitle();
      });
    });
    /** @type {Array<import('../../services/theme-token-validator.js').CustomThemeToken>} */
    const customs = Array.isArray(view.plugin.settings.customThemes) ? view.plugin.settings.customThemes : [];
    customs.forEach(t => {
      createThemeBtn(t.id, t.name || t.id, view.plugin.settings.theme === t.id, () => {
        const cfg = compileCustomThemeToAppleConfig(t);
        view.theme?.update({ customThemeConfig: cfg });
        view.onThemeChange(t.id, grid);
        view.updateSettingsSubtitle();
      });
    });
    // 新增按钮占满整行，左侧加与主题同宽的 + 占位，保证文字基线与其他主题对齐
    const addBtn = grid.createEl('button', {
      cls: 'apple-btn-theme apple-btn-theme-manage',
      attr: { type: 'button' },
    });
    addBtn.createEl('span', {
      cls: 'apple-theme-swatch apple-theme-swatch-add',
      text: '+',
      attr: { 'aria-hidden': 'true' },
    });
    addBtn.createEl('span', { cls: 'apple-theme-label', text: '自定义主题' });
    addBtn.addEventListener('click', () => view.openCustomThemeManager());
    view.updateSettingsSubtitle();
  };
  renderThemes();
  return renderThemes;
}
/* eslint-enable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- reason: close the scoped disable block above */
