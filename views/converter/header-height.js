/*
## 核心功能

维护「预览容器顶边到顶栏底边」的真实高度，写入 `--apple-header-height`，供样式设置层与 AI 排版浮层对齐。

## 输入

接收视图（读写 `headerResizeObserver`）与容器元素；`syncHeaderHeightVar(containerEl, file)`
额外接收当前文档（仅用于顶栏尚未挂载时的兜底高度）。

## 输出

无返回值；副作用是写入 CSS 变量，并在视图打开期间监听顶栏尺寸变化
（窄/宽面板折行、侧栏拖动、文档名切换）。

## 定位

位于 views/converter/，只负责顶栏高度测量这一件事；不参与预览排版。

## 依赖

仅依赖浏览器 DOM；`ResizeObserver` 不可用时退化为一次性测量。

## 维护规则

- 高度必须取 `offsetTop + offsetHeight`（含容器 `padding-top`），否则浮层 top 会与顶栏底边错开。
- 视图生命周期只调用 `attachHeaderHeightObserver` / `detachHeaderHeightObserver`，
  测量与兜底都收在本模块，避免 core.js 继续变胖。
*/

/**
 * @param {HTMLElement} containerEl
 * @returns {HTMLElement | null}
 */
function findHeaderEl(containerEl) {
  return /** @type {HTMLElement | null} */ (containerEl.querySelector('.apple-preview-header'));
}

/**
 * @param {HTMLElement} containerEl
 * @param {HTMLElement} headerEl
 */
function writeHeaderHeight(containerEl, headerEl) {
  const h = headerEl.offsetTop + headerEl.offsetHeight;
  if (h > 0) containerEl.style.setProperty('--apple-header-height', h + 'px');
}

/**
 * @param {AppleStyleViewContract} view
 * @param {HTMLElement} containerEl
 */
export function attachHeaderHeightObserver(view, containerEl) {
  try {
    view.headerResizeObserver?.disconnect?.();
    const headerEl = findHeaderEl(containerEl);
    if (!headerEl) return;
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(() => writeHeaderHeight(containerEl, headerEl));
      observer.observe(headerEl);
      view.headerResizeObserver = observer;
    }
    writeHeaderHeight(containerEl, headerEl);
  } catch (error) {
    console.warn('顶栏高度监听初始化失败:', error);
  }
}

/**
 * @param {AppleStyleViewContract} view
 */
export function detachHeaderHeightObserver(view) {
  const observer = view.headerResizeObserver;
  if (!observer) return;
  observer.disconnect();
  view.headerResizeObserver = null;
}

/**
 * @param {HTMLElement | null} containerEl
 * @param {unknown} file
 */
export function syncHeaderHeightVar(containerEl, file) {
  if (!containerEl) return;
  const headerEl = findHeaderEl(containerEl);
  if (!headerEl) return;
  const h = (headerEl.offsetTop + headerEl.offsetHeight) || (file ? 98 : 60);
  containerEl.style.setProperty('--apple-header-height', h + 'px');
}
