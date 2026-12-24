/*
## 核心功能

覆盖 styles 设置「点击后自动双栏 + 侧栏自动加宽 + 拖拽后保留用户宽度」的布局契约：
`views/converter/settings-layout.js` 的行为，以及 `styles/style-panel.css` 的双栏选择器。

## 输入

接收 jsdom 构造的 `.workspace-split.mod-sidedock` / `.apple-converter-container` DOM 树、模拟的
`rightSplit/leftSplit.setSize` 侧栏对象，以及仓库中的 `styles/style-panel.css` 文本。

## 输出

输出 Vitest 断言结果。

## 定位

位于 tests/，属于视图布局回归测试；不参与插件运行时。

## 依赖

关键依赖：Vitest、jsdom、`views/converter/settings-layout.js`、`node:fs`。

## 维护规则

- 修改 `SETTINGS_TWO_COLUMN_MIN_WIDTH` / `SETTINGS_EXPANDED_CONTAINER_WIDTH` 或 CSS 断点时同步更新断言。
- 新增拖拽 / 移动端 / 主编辑区分支时，用同等 DOM 场景补齐用例。
*/

import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  openSettingsTwoColumn,
  closeSettingsTwoColumn,
  SETTINGS_TWO_COLUMN_MIN_WIDTH,
  SETTINGS_EXPANDED_CONTAINER_WIDTH,
  SETTINGS_DOCKED_CLASS,
} from '../views/converter/settings-layout.js';
import { panelShellMethods } from '../views/converter/panel-shell.js';

/**
 * 构造「右侧栏 + 本插件视图」DOM 与模拟侧栏对象。
 * @param {object} [options]
 * @param {boolean} [options.inSidedock=true]
 * @param {number} [options.width=400]
 * @param {boolean} [options.isMobile=false]
 * @param {number} [options.savedWidth=300]
 */
function buildHarness(options = {}) {
  const {
    inSidedock = true,
    width = 400,
    isMobile = false,
    savedWidth = 300,
  } = options;

  document.body.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'workspace-leaf';
  const content = document.createElement('div');
  content.className = 'workspace-leaf-content';
  const pane = document.createElement('div');
  pane.className = 'apple-converter-container';
  pane.getBoundingClientRect = () => /** @type {DOMRect} */ ({ width, height: 800, top: 0, left: 0, right: width, bottom: 800, x: 0, y: 0, toJSON() { return {}; } });
  content.appendChild(pane);
  root.appendChild(content);

  const split = document.createElement('div');
  split.className = 'workspace-split mod-horizontal mod-sidedock mod-right-split';
  split.style.width = `${savedWidth}px`;
  split.getBoundingClientRect = () => /** @type {DOMRect} */ ({ width, height: 800, top: 0, left: 0, right: width, bottom: 800, x: 0, y: 0, toJSON() { return {}; } });
  const handle = document.createElement('hr');
  handle.className = 'workspace-leaf-resize-handle tappable';
  split.appendChild(handle);

  const rightSplit = {
    containerEl: split,
    size: savedWidth,
    resizeHandleEl: handle,
    setSize: vi.fn((next) => {
      rightSplit.size = next;
      split.style.width = `${next}px`;
      split.getBoundingClientRect = () => /** @type {DOMRect} */ ({ width: next, height: 800, top: 0, left: 0, right: next, bottom: 800, x: 0, y: 0, toJSON() { return {}; } });
    }),
  };
  const leftSplit = { containerEl: null, setSize: vi.fn() };

  if (inSidedock) {
    split.appendChild(root);
    document.body.appendChild(split);
  } else {
    document.body.appendChild(root);
  }

  /** @type {any} */
  const view = {
    containerEl: content,
    app: { isMobile, workspace: { rightSplit, leftSplit } },
  };
  return { view, pane, split, root, content, handle, rightSplit, leftSplit };
}

const CSS = readFileSync(resolve(process.cwd(), 'styles/style-panel.css'), 'utf8');

afterEach(() => {
  document.body.innerHTML = '';
});

describe('settings-layout 双栏布局', () => {
  it('桌面侧栏窄于 640px 时点击设置自动展开到双栏宽度，关闭时还原', () => {
    const { view, pane, split, rightSplit } = buildHarness({ width: 400, savedWidth: 300 });

    expect(openSettingsTwoColumn(view)).toBe(true);
    expect(pane.classList.contains(SETTINGS_DOCKED_CLASS)).toBe(true);
    expect(rightSplit.setSize).toHaveBeenCalledWith(SETTINGS_EXPANDED_CONTAINER_WIDTH);
    expect(split.style.width).toBe(`${SETTINGS_EXPANDED_CONTAINER_WIDTH}px`);

    closeSettingsTwoColumn(view);
    expect(pane.classList.contains(SETTINGS_DOCKED_CLASS)).toBe(false);
    expect(rightSplit.setSize).toHaveBeenLastCalledWith(300);
    expect(split.style.width).toBe('300px');
  });

  it('窄侧栏按当前实际宽度增量展开，保证容器达到目标宽度', () => {
    const { view, pane, rightSplit } = buildHarness({ width: 600, savedWidth: 520 });
    expect(openSettingsTwoColumn(view)).toBe(true);
    expect(pane.classList.contains(SETTINGS_DOCKED_CLASS)).toBe(true);
    // 容器 600 → 目标 700 需要 +100，侧栏实际宽 600 + 100 = 700
    expect(rightSplit.setSize).toHaveBeenCalledWith(SETTINGS_EXPANDED_CONTAINER_WIDTH);
  });

  it('用户拖动过侧栏边界后关闭设置，保留用户的宽度而不是还原', () => {
    const { view, pane, handle, split, rightSplit } = buildHarness({ width: 400, savedWidth: 300 });
    openSettingsTwoColumn(view);
    expect(split.style.width).toBe('700px');

    handle.dispatchEvent(new Event('pointerdown'));
    rightSplit.setSize(960);

    closeSettingsTwoColumn(view);
    expect(pane.classList.contains(SETTINGS_DOCKED_CLASS)).toBe(false);
    expect(rightSplit.setSize).toHaveBeenLastCalledWith(960);
    expect(split.style.width).toBe('960px');
  });

  it('未触发 pointerdown 但侧栏宽度已被外部改变时，同样尊重现状', () => {
    const { view, split, rightSplit } = buildHarness({ width: 400, savedWidth: 300 });
    openSettingsTwoColumn(view);
    rightSplit.setSize(880);
    closeSettingsTwoColumn(view);
    expect(rightSplit.setSize).toHaveBeenLastCalledWith(880);
    expect(split.style.width).toBe('880px');
  });

  it('宽度已 ≥640 的桌面侧栏只挂双栏类，不主动改宽度', () => {
    const { view, pane, rightSplit } = buildHarness({ width: 720, savedWidth: 720 });
    expect(openSettingsTwoColumn(view)).toBe(true);
    expect(pane.classList.contains(SETTINGS_DOCKED_CLASS)).toBe(true);
    expect(rightSplit.setSize).not.toHaveBeenCalled();
    expect(SETTINGS_TWO_COLUMN_MIN_WIDTH).toBe(640);
    closeSettingsTwoColumn(view);
    expect(pane.classList.contains(SETTINGS_DOCKED_CLASS)).toBe(false);
    expect(rightSplit.setSize).not.toHaveBeenCalled();
  });

  it('移动端保持原有底部抽屉：不挂双栏类、不改侧栏宽度', () => {
    const { view, pane, rightSplit } = buildHarness({ width: 400, isMobile: true });
    expect(openSettingsTwoColumn(view)).toBe(false);
    expect(pane.classList.contains(SETTINGS_DOCKED_CLASS)).toBe(false);
    expect(rightSplit.setSize).not.toHaveBeenCalled();
  });

  it('主编辑区（非侧栏）窄容器保持原行为：不挂双栏类', () => {
    const { view, pane, rightSplit } = buildHarness({ width: 500, inSidedock: false });
    expect(openSettingsTwoColumn(view)).toBe(false);
    expect(pane.classList.contains(SETTINGS_DOCKED_CLASS)).toBe(false);
    expect(rightSplit.setSize).not.toHaveBeenCalled();
  });
});


describe('toggleSettingsPanel 接线', () => {
  it('打开样式设置自动双栏并加宽，再次点击关闭后移除双栏并还原宽度', () => {
    const { view, pane, rightSplit } = buildHarness({ width: 400, savedWidth: 300 });
    const overlay = document.createElement('div');
    overlay.className = 'apple-settings-overlay';
    pane.appendChild(overlay);
    const button = document.createElement('div');
    button.className = 'apple-icon-btn';
    pane.appendChild(button);

    /** @type {any} */
    const fakeView = {
      containerEl: view.containerEl,
      app: view.app,
      previewMode: 'article',
      settingsOverlay: overlay,
      settingsBtn: button,
      syncPreviewModeUi() {},
      resetSettingsPanelViewState() {},
      toggleSettingsPanel: panelShellMethods.toggleSettingsPanel,
      togglePanel: panelShellMethods.togglePanel,
      closeTransientPanels: panelShellMethods.closeTransientPanels,
    };

    fakeView.toggleSettingsPanel();
    expect(overlay.classList.contains('visible')).toBe(true);
    expect(button.classList.contains('active')).toBe(true);
    expect(pane.classList.contains(SETTINGS_DOCKED_CLASS)).toBe(true);
    expect(rightSplit.setSize).toHaveBeenCalledWith(SETTINGS_EXPANDED_CONTAINER_WIDTH);

    fakeView.toggleSettingsPanel();
    expect(overlay.classList.contains('visible')).toBe(false);
    expect(pane.classList.contains(SETTINGS_DOCKED_CLASS)).toBe(false);
    expect(rightSplit.setSize).toHaveBeenLastCalledWith(300);
  });
});

describe('style-panel.css 双栏规则', () => {
  it('挂 apple-settings-docked 时预览让位 300px，并且移动端/窄面板不再套底部抽屉', () => {
    expect(CSS).toContain('.apple-converter-container.apple-settings-docked .apple-settings-overlay.visible ~ .apple-preview-wrapper');
    expect(CSS).toMatch(/apple-settings-docked[^{]*\{[^}]*margin-right:\s*var\(--apple-inspector-width, 300px\)/);
    // 窄面板抽屉被 :not(.apple-settings-docked) 限定，双栏态不命中
    expect(CSS).toContain('.apple-converter-container:not(.apple-settings-docked) .apple-settings-overlay');
    expect(CSS).toMatch(/@container apple-pane \(max-width: 639px\)[\s\S]*?:not\(\.apple-settings-docked\)/);
  });
});
