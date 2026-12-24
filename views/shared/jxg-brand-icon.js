/*
## 核心功能

觉醒谷原创品牌图标：24×24 线性 SVG（圆角文档轮廓 + 三条排版横线 + 右下角编辑铅笔），
并与 JXG 系列工具（JxgAI WeChat Publisher）保持同一图形语言。

## 输入

接收可选的 Obsidian API 对象（默认读取运行时 obsidian 模块），用于调用 `addIcon` 注册自定义图标。

## 输出

输出 `JXG_BRAND_ICON_ID`、`JXG_BRAND_ICON_SVG` 与 `registerJxgBrandIcon`，供 Ribbon 图标、视图标签页图标与品牌头部 Logo 磁贴复用。

## 定位

位于 views/shared/，只放视图层共享的品牌图标常量与注册函数，不承载业务逻辑。

## 依赖

关键依赖：`../../services/obsidian-compat.js` 的 `obsidianApi`。

## 维护规则

- 图形以 24×24 坐标系书写；Obsidian `addIcon` 使用 100×100 画布，因此内部用 `scale(4.1666667)` 映射。
- 颜色一律 `currentColor` / 不填色，由使用位置（Ribbon、标签页、Logo 磁贴）决定。
- 注册失败时静默降级，不得影响插件生命周期。
*/

import { obsidianApi } from '../../services/obsidian-compat.js';

const JXG_BRAND_ICON_ID = 'jxg-brand-document-pen';
const JXG_BRAND_ICON_SVG = '<g transform="scale(4.1666667)" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="2.5" width="15" height="19" rx="3"/><path d="M7 8h7.5M7 12h7.5M7 16h4.5"/><g transform="rotate(45 16 14)"><rect x="14.8" y="7" width="2.6" height="9" rx="0.6"/><polygon points="14.8,16 16.1,18.5 17.4,16"/></g></g>';

/**
 * 通过 Obsidian `addIcon` 注册觉醒谷原创品牌图标。
 * @param {{ addIcon?: (iconId: string, svgContent: string) => void } | null | undefined} [api]
 * @returns {void}
 */
export function registerJxgBrandIcon(api = obsidianApi) {
  const addIcon = api && api.addIcon;
  if (typeof addIcon !== 'function') return;
  try {
    addIcon(JXG_BRAND_ICON_ID, JXG_BRAND_ICON_SVG);
  } catch (error) {
    // 注册失败时退化为宿主默认图标，不影响插件生命周期。
    console.debug('注册 JXG 品牌图标失败，已降级:', error);
  }
}

export {
  JXG_BRAND_ICON_ID,
  JXG_BRAND_ICON_SVG,
};
