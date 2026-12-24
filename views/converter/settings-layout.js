/*
## 核心功能

点击「公众号排版样式设置」时把桌面侧栏切到双栏布局：右侧样式检查器 + 左侧预览，
并在当前侧栏过窄时自动加宽到双栏舒适宽度；关闭时恢复（若用户拖动过侧栏则保留用户宽度）。

## 输入

接收 AppleStyleView 实例（读取 `containerEl`、`app`），DOM 侧读取
`.apple-converter-container` 与所在 `.workspace-split.mod-sidedock`。

## 输出

无返回值；副作用：
- 在容器上加/移除 `apple-settings-docked` 类（CSS 据此在窄容器下也保持右侧检查器并让预览让位）；
- 侧栏过窄时通过 Obsidian `leftSplit/rightSplit.setSize` 临时加宽，关闭且未被拖动时还原。

## 定位

位于 views/converter/，只负责「样式设置双栏布局」的生命周期；不构建设置控件，也不改预览渲染。

## 依赖

关键依赖：`./pane-min-width.js` 的 `resolveHostSidedock`、`../apple-style-view-shared.js` 的 `isMobileClient`。

## 维护规则

- 双栏断点与 `styles/style-panel.css` 的 `@container apple-pane (min-width: 640px)` 保持一致。
- 自动加宽只在桌面端侧栏（非移动端、能解析到 sidedock）生效；主编辑区 / 移动端继续沿用原有底部抽屉。
- 关闭时仅当侧栏宽度仍等于本模块写入的目标值、且用户未开始拖动时才还原，避免覆盖用户手动调整。
- 侧栏宽度读取/写入走 Obsidian 侧栏对象（`leftSplit` / `rightSplit`）的 `setSize`，找不到时退回内联 `style.width`。
*/

import { resolveHostSidedock } from './pane-min-width.js';
import { isMobileClient } from '../apple-style-view-shared.js';

/** 双栏布局所需的最小容器宽度（与 style-panel.css 容器查询断点一致）。 */
export const SETTINGS_TWO_COLUMN_MIN_WIDTH = 640;

/** 点击设置且侧栏过窄时自动展开到的目标容器宽度（≈图 2 的 695px 双栏观感）。 */
export const SETTINGS_EXPANDED_CONTAINER_WIDTH = 700;

/** 桌面双栏（即使容器 <640px 也保持右侧检查器）的容器类名。 */
export const SETTINGS_DOCKED_CLASS = 'apple-settings-docked';

/**
 * @typedef {{ setSize?: (size: number) => void, containerEl?: HTMLElement, size?: number, resizeHandleEl?: HTMLElement | null }} SideDockController
 * @typedef {{ isMobile?: boolean, workspace?: { leftSplit?: SideDockController, rightSplit?: SideDockController } }} SettingsLayoutApp
 * @typedef {{ containerEl?: HTMLElement | null, app?: SettingsLayoutApp | null }} SettingsLayoutView
 * @typedef {{
 *   paneEl: HTMLElement,
 *   split: HTMLElement | null,
 *   controller: SideDockController | null,
 *   previousWidth: number | null,
 *   appliedWidth: number | null,
 *   userResized: boolean,
 *   onPointerDown: (() => void) | null,
 *   handleEl: HTMLElement | null,
 * }} SettingsLayoutState
 */

/** 打开中的视图 → 布局状态。 */
/** @type {WeakMap<SettingsLayoutView, SettingsLayoutState>} */
const openStates = new WeakMap();

/**
 * 找到视图的 `.apple-converter-container`。
 * @param {SettingsLayoutView | null | undefined} view
 * @returns {HTMLElement | null}
 */
function resolvePaneEl(view) {
  const root = view?.containerEl;
  if (!root) return null;
  if (root.classList?.contains?.('apple-converter-container')) return root;
  const found = root.querySelector?.('.apple-converter-container') || null;
  return /** @type {HTMLElement | null} */ (found);
}

/**
 * 找到承载该侧栏的 Obsidian 侧栏对象（优先右栏，其次左栏）。
 * @param {SettingsLayoutApp | null | undefined} app
 * @param {HTMLElement} split
 * @returns {SideDockController | null}
 */
function resolveController(app, split) {
  const workspace = app?.workspace;
  if (!workspace || !split) return null;
  const docks = [workspace.rightSplit, workspace.leftSplit];
  for (const dock of docks) {
    if (dock && dock.containerEl === split && typeof dock.setSize === 'function') {
      return dock;
    }
  }
  return null;
}

/**
 * 读取侧栏当前保存的宽度（优先内联 style，其次对象 size，最后实际渲染宽度）。
 * @param {HTMLElement} split
 * @param {SideDockController | null} controller
 * @returns {number | null}
 */
function readSavedWidth(split, controller) {
  const inline = parseFloat(split.style?.width || '');
  if (Number.isFinite(inline) && inline > 0) return inline;
  if (typeof controller?.size === 'number' && Number.isFinite(controller.size) && controller.size > 0) {
    return controller.size;
  }
  const rectWidth = split.getBoundingClientRect?.().width;
  return typeof rectWidth === 'number' && rectWidth > 0 ? rectWidth : null;
}

/**
 * 设置侧栏宽度。
 * @param {HTMLElement} split
 * @param {SideDockController | null} controller
 * @param {number} width
 */
function applyWidth(split, controller, width) {
  const next = Math.max(1, Math.round(width));
  if (controller && typeof controller.setSize === 'function') {
    controller.setSize(next);
    return;
  }
  split.style.setProperty('width', `${next}px`);
}

/**
 * 测量容器宽度；测试 / 隐藏状态下可能为 0。
 * @param {HTMLElement} paneEl
 * @returns {number}
 */
function measurePaneWidth(paneEl) {
  const rectWidth = paneEl.getBoundingClientRect?.().width;
  if (typeof rectWidth === 'number' && rectWidth > 0) return rectWidth;
  const clientWidth = paneEl.clientWidth;
  return typeof clientWidth === 'number' && clientWidth > 0 ? clientWidth : 0;
}

/**
 * 打开样式设置时调用：桌面侧栏上进入双栏，必要时自动加宽。
 * @param {SettingsLayoutView | null | undefined} view
 * @returns {boolean} 是否进入桌面双栏模式
 */
export function openSettingsTwoColumn(view) {
  const paneEl = resolvePaneEl(view);
  if (!paneEl) return false;
  if (isMobileClient(view?.app)) return false;

  try {
    const split = resolveHostSidedock(paneEl);
    // 只有侧栏宿主才自动进入双栏；主编辑区/无法定位时保持原行为（≥640 由容器查询处理，<640 底部抽屉）。
    if (!split) return false;

    const existing = openStates.get(view);
    if (existing && existing.paneEl === paneEl) {
      existing.paneEl.classList.add(SETTINGS_DOCKED_CLASS);
      return true;
    }

    /** @type {SettingsLayoutState} */
    const state = {
      paneEl,
      split,
      controller: null,
      previousWidth: null,
      appliedWidth: null,
      userResized: false,
      onPointerDown: null,
      handleEl: null,
    };

    const containerWidth = measurePaneWidth(paneEl);
    if (containerWidth > 0 && containerWidth < SETTINGS_TWO_COLUMN_MIN_WIDTH) {
      const controller = resolveController(view?.app, split);
      const previousWidth = readSavedWidth(split, controller);
      const splitWidth = split.getBoundingClientRect?.().width || containerWidth;
      const targetWidth = splitWidth + (SETTINGS_EXPANDED_CONTAINER_WIDTH - containerWidth);
      const appliedWidth = Math.round(targetWidth);
      applyWidth(split, controller, appliedWidth);
      state.controller = controller;
      state.previousWidth = previousWidth;
      state.appliedWidth = appliedWidth;

      // 标记用户是否亲手拖过侧栏边界：拖过就不再在关闭时还原宽度。
      const handleEl = /** @type {HTMLElement | null} */ (
        controller?.resizeHandleEl || split.querySelector('.workspace-leaf-resize-handle') || null
      );
      if (handleEl && typeof handleEl.addEventListener === 'function') {
        const onPointerDown = () => {
          state.userResized = true;
        };
        handleEl.addEventListener('pointerdown', onPointerDown, { passive: true });
        state.onPointerDown = onPointerDown;
        state.handleEl = handleEl;
      }
    }

    paneEl.classList.add(SETTINGS_DOCKED_CLASS);
    openStates.set(view, state);
    return true;
  } catch (error) {
    console.warn('样式设置双栏布局初始化失败:', error);
    return false;
  }
}

/**
 * 关闭样式设置 / 视图关闭时调用：移除双栏类，并还原未被用户改动的侧栏宽度。
 * @param {SettingsLayoutView | null | undefined} view
 */
export function closeSettingsTwoColumn(view) {
  const state = openStates.get(view);
  if (!state) return;
  openStates.delete(view);

  try {
    if (state.handleEl && state.onPointerDown) {
      state.handleEl.removeEventListener?.('pointerdown', state.onPointerDown);
    }
    state.paneEl.classList.remove(SETTINGS_DOCKED_CLASS);

    if (
      state.split
      && state.userResized === false
      && typeof state.appliedWidth === 'number'
      && typeof state.previousWidth === 'number'
      && state.previousWidth > 0
    ) {
      const currentSaved = readSavedWidth(state.split, state.controller);
      // 用户可能直接拖了边界但未触发我们的 pointerdown（例如键盘 / API）；宽度已变就尊重现状。
      if (currentSaved === null || Math.abs(currentSaved - state.appliedWidth) <= 2) {
        applyWidth(state.split, state.controller, state.previousWidth);
      }
    }
  } catch (error) {
    console.warn('样式设置双栏布局还原失败:', error);
  }
}
