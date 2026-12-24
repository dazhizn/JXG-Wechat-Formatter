/*
## 核心功能

实现插件设置页的页签外壳（微信公众号 / AI 排版 / 关于），并处理配置只读保护模式提示。

## 输入

接收插件设置、SettingTab 生命周期、用户表单输入和账号配置状态。

## 输出

输出 `settingsTabShellMethods`，用于渲染页签、切换内容区或显示保护模式提示。

## 定位

位于 views/settings/，负责设置 UI 层；设置归一化交给 services/plugin-settings.js。

## 依赖

关键依赖：`../apple-style-view-shared.js`。

## 维护规则

- 修改逻辑后同步更新本文件说明书，并检查 views/settings 的文件夹 README 是否仍准确。
- 保持职责边界清晰，跨层行为优先通过既有服务、视图或测试 helper 协作。
*/

import {
  attachIcon,
  renderAboutSettingsTab,
  renderAiSettingsTab,
} from '../apple-style-view-shared.js';

/**
 * Resolve the settings pane's effective (opaque) background color.
 * @param {ObsidianElementLike} el
 * @returns {string} a CSS color, or '' when no opaque ancestor was found
 */
function resolveSettingsPaneBackground(el) {
  const win = /** @type {{ getComputedStyle?: (el: Element) => CSSStyleDeclaration } | null | undefined} */ (
    /** @type {{ ownerDocument?: { defaultView?: unknown } } | null | undefined} */ (el)?.ownerDocument?.defaultView
  );
  if (!win || typeof win.getComputedStyle !== 'function') return '';
  let node = /** @type {Element | null} */ (/** @type {unknown} */ (el));
  while (node && node.nodeType === 1) {
    const bg = win.getComputedStyle(node).backgroundColor;
    if (bg && bg !== 'transparent' && !/^rgba\([^)]*,\s*0\s*\)$/.test(bg)) {
      return bg;
    }
    node = node.parentElement;
  }
  return '';
}

/**
 * Read the settings pane's actual top padding so the sticky shell covers the
 * complete scrollport edge.
 * @param {ObsidianElementLike} el
 * @returns {string} resolved pixel value, or '' when it cannot be measured
 */
function resolveSettingsPaneTopPadding(el) {
  const win = /** @type {{ getComputedStyle?: (el: Element) => CSSStyleDeclaration } | null | undefined} */ (
    /** @type {{ ownerDocument?: { defaultView?: unknown } } | null | undefined} */ (el)?.ownerDocument?.defaultView
  );
  if (!win || typeof win.getComputedStyle !== 'function') return '';
  const value = Number.parseFloat(win.getComputedStyle(/** @type {Element} */ (el)).paddingTop);
  return Number.isFinite(value) && value >= 0 ? `${value}px` : '';
}

/** @type {SettingsTabShellMethodsContract & ThisType<AppleStyleSettingTabContract>} */
const settingsTabShellMethods = {
  /**
   * @param {ObsidianElementLike} containerEl
   * @param {string} description
   */
  renderSettingsTabIntro(containerEl, description) {
    const intro = containerEl.createDiv({ cls: 'apple-settings-tab-intro' });
    intro.createEl('p', { text: description, cls: 'apple-settings-tab-intro-desc' });
  },

  renderSettingsContent() {
    const { containerEl } = this;
    const previousScrollTop = Number(containerEl.scrollTop) || 0;
    containerEl.empty();

    const stickyHeader = containerEl.createDiv({ cls: 'apple-settings-sticky-header' });
    const paneTopPadding = resolveSettingsPaneTopPadding(containerEl);
    if (paneTopPadding) {
      stickyHeader.setCssStyles({
        top: `-${paneTopPadding}`,
        marginTop: `-${paneTopPadding}`,
      });
    }
    const paneBackground = resolveSettingsPaneBackground(containerEl);
    if (paneBackground) {
      stickyHeader.setCssStyles({ backgroundColor: paneBackground });
    }

    if (this.plugin?._settingsSafeMode) {
      const safeBanner = stickyHeader.createDiv({ cls: 'owc-settings-safe-mode-banner' });
      safeBanner.setCssStyles({
        backgroundColor: 'var(--background-modifier-error)',
        color: 'var(--text-on-accent)',
        padding: '10px 14px',
        borderRadius: '6px',
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '13px',
      });
      const safeContent = safeBanner.createSpan({ cls: 'owc-settings-safe-mode-content' });
      safeContent.setCssStyles({
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
      });
      const iconSpan = safeContent.createSpan();
      attachIcon(iconSpan, 'triangle-alert');
      safeContent.createSpan({
        text: '当前处于配置只读保护模式（已拦截写入以防账号凭据丢失）。',
      });
      const restoreBtn = safeBanner.createEl('button', {
        text: '从 .bak 恢复配置',
      });
      restoreBtn.onclick = async () => {
        /* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access -- reason: dynamic plugin method invocation */
        const plugin = /** @type {any} */ (this.plugin);
        if (typeof plugin?.restoreFromBackup === 'function') {
          const res = await plugin.restoreFromBackup();
          if (res && res.success) {
            this.display();
          }
        }
        /* eslint-enable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access -- reason: close the scoped disable block above */
      };
    }

    const tabBar = stickyHeader.createDiv({ cls: 'apple-settings-tabs' });
    const wechatTab = tabBar.createDiv({ cls: 'apple-settings-tab active', text: '微信公众号' });
    const aiTab = tabBar.createDiv({ cls: 'apple-settings-tab', text: 'AI 排版' });
    const aboutTab = tabBar.createDiv({ cls: 'apple-settings-tab', text: '关于' });

    const wechatContent = containerEl.createDiv({ cls: 'apple-settings-tab-content' });
    const aiContent = containerEl.createDiv({ cls: 'apple-settings-tab-content' });
    aiContent.setCssStyles({ display: 'none' });
    const aboutContent = containerEl.createDiv({ cls: 'apple-settings-tab-content' });
    aboutContent.setCssStyles({ display: 'none' });

    /**
     * 设置页签定义（key 与 _activeSettingsTab 持久化值一致）。
     * 卡片设置不在此处：图片卡片的全部配置收敛在转换器侧边栏面板。
     * @typedef {{ tab: ObsidianElementLike, content: ObsidianElementLike, key: 'wechat'|'ai'|'about' }} SettingsTabDef
     */

    /** @type {SettingsTabDef[]} */
    const tabDefs = [
      { tab: wechatTab, content: wechatContent, key: 'wechat' },
      { tab: aiTab, content: aiContent, key: 'ai' },
      { tab: aboutTab, content: aboutContent, key: 'about' },
    ];
    for (const def of tabDefs) {
      def.tab.onclick = () => {
        for (const d of tabDefs) {
          d.tab.toggleClass('active', d.tab === def.tab);
          d.content.setCssStyles({ display: d.tab === def.tab ? '' : 'none' });
        }
        this._activeSettingsTab = def.key;
        if (def.key === 'ai') renderAiSettingsTab(this, aiContent, {});
        if (def.key === 'about') renderAboutSettingsTab(this, aboutContent);
      };
    }

    // 已摘除的页签 key（如旧版本多平台/飞书页签）回落微信，避免停在空白内容区
    const initialDef = tabDefs.find((def) => def.key === this._activeSettingsTab);
    if (!initialDef) this._activeSettingsTab = 'wechat';
    if (initialDef && initialDef.key !== 'wechat') {
      initialDef.tab.onclick();
    }

    this.renderWechatSettingsTab(wechatContent);
    containerEl.scrollTop = previousScrollTop;
  },
};

export { settingsTabShellMethods };
