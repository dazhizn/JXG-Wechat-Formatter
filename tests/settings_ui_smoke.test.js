/*
## 核心功能

覆盖 settings UI smoke 相关行为的 Vitest 测试用例。

## 输入

接收被测模块、mock 的 Obsidian/jsdom 环境、fixture Markdown/HTML 和断言数据。

## 输出

输出自动化断言结果，保护渲染、同步、设置、安全或 UI 行为不回归。

## 定位

位于 tests/，是回归测试层；测试应描述用户可见或服务契约行为。

## 依赖

关键依赖：Vitest、项目 mock/helper，以及被测的 settings UI smoke 模块。

## 维护规则

- 修改逻辑后同步更新本文件说明书，并检查 tests 的文件夹 README 是否仍准确。
- 保持职责边界清晰，跨层行为优先通过既有服务、视图或测试 helper 协作。
*/

// tests/settings_ui_smoke.test.js
//
// Smoke test for AppleStyleSettingTab settings rendering. Goal: any future refactor
// that accidentally drops a Setting from the wechat tab or the multi-platform
// tab will be caught here. This was motivated by commit d115abd silently
// dropping「使用系统回收站」and「API 代理地址」when refactoring 高级设置 into the
// wechat tab — neither change had a test, so the regression went unnoticed.
//
// Invariant: when the test fails, fix the SettingTab UI, not the test —
// unless the field has been intentionally retired.

import { describe, it, expect, beforeEach, vi } from 'vitest';

const WECHAT_GUIDE_URL = 'https://dazhizn666.feishu.cn/docx/SOAfdh1GMot9EHxIK8FcM86RnJd?from=from_copylink';
const CUSTOM_CSS_GUIDE_URL = 'https://dazhizn666.feishu.cn/docx/NPy2d9vxYoFQugxtgw5c1Xw7nTc?from=from_copylink';

const { createObsidianLikeElement } = require('./helpers/obsidian-dom.js');
const { loadInputModule } = require('./helpers/input-module.cjs');
const { AppleStyleSettingTab } = loadInputModule();

function makeMinimalSettings(overrides = {}) {
  return {
    theme: 'github',
    themeColor: 'blue',
    customColor: '#0366d6',
    quoteCalloutStyleMode: 'theme',
    fontFamily: 'sans-serif',
    fontSize: 3,
    macCodeBlock: true,
    codeLineNumber: true,
    avatarUrl: '',
    avatarBase64: '',
    enableWatermark: false,
    showImageCaption: true,
    normalizeChinesePunctuation: true,
    wechatAccounts: [],
    defaultAccountId: '',
    proxyUrl: '',
    usePhoneFrame: true,
    sidePadding: 16,
    coloredHeader: false,
    cleanupAfterSync: false,
    cleanupUseSystemTrash: true,
    cleanupDirTemplate: '',
    multiPlatformSync: {
      enabled: true,
      port: 9527,
      token: '',
      supportedPlatforms: [],
      selectedPlatforms: [],
      connection: {
        status: 'untested',
        checkedAt: 0,
        platforms: [],
        capabilities: {},
        message: '',
      },
      recentTasks: [],
    },
    wechatAppId: '',
    wechatAppSecret: '',
    ai: {
      enabled: false,
      providers: [],
      defaultProviderId: '',
      defaultLayoutFamily: 'auto',
      defaultColorPalette: 'auto',
      includeImagesInLayout: true,
      requestTimeoutMs: 45000,
      articleLayoutsByPath: {},
    },
    ...overrides,
  };
}

function makePlugin(settingsOverrides = {}) {
  return {
    app: {},
    manifest: { dir: '/test', id: 'jxg-wechat-formatter', version: '0.0.0-test' },
    settings: makeMinimalSettings(settingsOverrides),
    saveSettings: vi.fn().mockResolvedValue(undefined),
    openExternalUrl: vi.fn(() => true),
    startWechatSyncBridgeInBackground: vi.fn(),
    _wechatSyncBridgeService: null,
    getWechatSyncBridgeService: vi.fn(() => ({
      start: vi.fn().mockResolvedValue({}),
      waitForConnection: vi.fn().mockResolvedValue(undefined),
      health: vi.fn().mockResolvedValue({ ok: true, tokenValid: true }),
      listSupportedPlatforms: vi.fn().mockResolvedValue([]),
      getAuthSnapshot: vi.fn().mockResolvedValue({ platforms: [], checkedAt: 0 }),
      checkAuth: vi.fn().mockResolvedValue([]),
      getStatus: vi.fn().mockResolvedValue({}),
    })),
    getConverterView: vi.fn(() => null),
    getArticleLayoutState: vi.fn(() => null),
  };
}

function renderTab(plugin, activeTab = 'wechat') {
  const tab = new AppleStyleSettingTab(plugin.app, plugin);
  tab._activeSettingsTab = activeTab;
  tab.containerEl = createObsidianLikeElement('div');
  tab.renderSettingsContent();
  return tab;
}

describe('AppleStyleSettingTab settings rendering - smoke test', () => {
  beforeEach(() => {
    globalThis.__obsidianSettingNamesRegistry = [];
    globalThis.__obsidianSettingDescriptionsRegistry = [];
    globalThis.__obsidianSettingInstancesRegistry = [];
    globalThis.__obsidianButtonRegistry = [];
    globalThis.__obsidianModalRegistry = [];
    globalThis.__obsidianDisableSetDestructiveForButtons = false;
  });

  it('loads via the resolver patch (sanity check)', () => {
    expect(globalThis.__obsidianMockLoaded).toBe(true);
  });

  it('uses the imperative full-page fallback on Obsidian 1.13+', () => {
    const plugin = makePlugin();
    const tab = new AppleStyleSettingTab(plugin.app, plugin);
    tab.containerEl = createObsidianLikeElement('div');

    // Obsidian 1.13 only calls display() when getSettingDefinitions() is
    // empty. A non-empty definition would render the custom multi-tab page
    // inside one setting row and leave only its title/description visible.
    const definitions = tab.getSettingDefinitions();
    expect(definitions).toEqual([]);

    tab.display();

    expect(globalThis.__obsidianSettingNamesRegistry.length).toBeGreaterThan(5);
    expect(tab.containerEl.querySelector('.apple-settings-tabs')).not.toBeNull();
    expect(tab.containerEl.textContent).toContain('暂无账号，请点击下方按钮添加');
    expect(tab.containerEl.querySelector('.wechat-btn-add')?.textContent).toBe('+ 添加账号');
  });

  it('renders the wechat-tab core sections without throwing', () => {
    const plugin = makePlugin();
    expect(() => renderTab(plugin)).not.toThrow();
    expect(globalThis.__obsidianSettingNamesRegistry.length).toBeGreaterThan(5);
  });

  it('keeps the公众号首次配置指南 inline with the account heading', () => {
    const plugin = makePlugin();
    const tab = renderTab(plugin);

    expect(globalThis.__obsidianSettingNamesRegistry).not.toContain('公众号首次配置指南');
    expect(
      globalThis.__obsidianButtonRegistry.some(
        (button) => button.text === '查看图文指南 →'
      )
    ).toBe(false);
    expect(
      globalThis.__obsidianButtonRegistry.some(
        (button) => button.text === '查看使用指南 →'
      )
    ).toBe(false);

    const accountGuideLink = tab.containerEl.querySelector('a.apple-settings-guide-link');
    expect(accountGuideLink).not.toBeNull();
    expect(accountGuideLink?.textContent).toContain('查看图文指南 →');
    expect(accountGuideLink?.href).toBe(
      WECHAT_GUIDE_URL
    );

    accountGuideLink?.click();

    expect(plugin.openExternalUrl).toHaveBeenCalledWith(
      WECHAT_GUIDE_URL
    );

    const customCssGuideDescription = globalThis.__obsidianSettingInstancesRegistry.find(
      (setting) => setting.name === '使用指南'
    )?.descEl;
    expect(customCssGuideDescription?.textContent).toContain(
      '可直接复制的示例与禁忌坑位。 查看使用指南 →'
    );
    expect(customCssGuideDescription?.textContent).not.toContain('[object DocumentFragment]');
    const customCssGuideLink = customCssGuideDescription?.querySelector('a');
    expect(customCssGuideLink?.classList.contains('apple-settings-guide-link')).toBe(true);
    expect(customCssGuideLink?.href).toBe(
      CUSTOM_CSS_GUIDE_URL
    );

    customCssGuideLink.click();

    expect(plugin.openExternalUrl).toHaveBeenCalledWith(
      CUSTOM_CSS_GUIDE_URL
    );
  });

  it('preserves the settings scroll position across a background refresh', () => {
    const plugin = makePlugin();
    const tab = renderTab(plugin);
    tab.containerEl.scrollTop = 480;

    tab.renderSettingsContent();

    expect(tab.containerEl.scrollTop).toBe(480);
  });

  it('shows a quiet custom CSS status row without rebuilding the settings tab', async () => {
    const plugin = makePlugin({
      enableCustomCss: true,
      customCss: 'h2 { color: red; }',
      customCssNote: '',
    });
    plugin.getConverterView = vi.fn(() => ({
      customCssStatus: {
        state: 'unmatched',
        sourceIdentity: 'textarea',
        diagnostics: [],
      },
    }));

    const tab = renderTab(plugin);
    expect(tab.containerEl.querySelector('.owc-custom-css-status')?.textContent)
      .toContain('当前状态');
    await vi.waitFor(() => {
      expect(tab.containerEl.querySelector('.owc-custom-css-status')?.textContent)
        .not.toContain('正在检查自定义 CSS');
    });
  });

  it('exposes only the WeChat, AI layout and About tabs in settings', () => {
    const plugin = makePlugin();
    const tab = renderTab(plugin);

    expect(tab.containerEl.querySelector('.apple-settings-github-banner')).toBeNull();
    const labels = Array.from(tab.containerEl.querySelectorAll('.apple-settings-tab'))
      .map((el) => el.textContent);
    expect(labels).toEqual(['微信公众号', 'AI 排版', '关于']);
    expect(labels).not.toContain('飞书');
    expect(labels.some((label) => label.includes('多平台'))).toBe(false);
    expect(tab.containerEl.querySelector('.apple-settings-tab-intro')?.textContent).toContain('配置公众号账号、封面摘要和微信预览相关选项');
  });

  it('pins the tab bar inside a sticky header shell', () => {
    const tab = renderTab(makePlugin());

    const sticky = tab.containerEl.querySelector('.apple-settings-sticky-header');
    expect(sticky).not.toBeNull();
    expect(sticky.querySelector('.apple-settings-tabs')).not.toBeNull();
    // Tab contents must stay outside the sticky shell.
    expect(sticky.querySelector('.apple-settings-tab-content')).toBeNull();
  });

  it('covers the full Obsidian settings top padding without widening the visual inset', () => {
    const plugin = makePlugin();
    const tab = new AppleStyleSettingTab(plugin.app, plugin);
    tab.containerEl = createObsidianLikeElement('div');
    tab.containerEl.setCssStyles({ paddingTop: '48px' });

    tab.renderSettingsContent();

    const sticky = tab.containerEl.querySelector('.apple-settings-sticky-header');
    expect(sticky.style.top).toBe('-48px');
    expect(sticky.style.marginTop).toBe('-48px');
    // Keep the CSS-defined 32px visual inset instead of expanding it to the
    // 48px scrollport mask used by Obsidian 1.13.4.
    expect(sticky.style.paddingTop).toBe('');
  });

  it('paints the sticky header with the pane\u2019s real opaque background', () => {
    const plugin = makePlugin();
    const tab = new AppleStyleSettingTab(plugin.app, plugin);
    tab.containerEl = createObsidianLikeElement('div');
    // Simulate a theme that keeps the settings pane transparent and paints
    // the actual color on an outer modal layer.
    const modalLayer = createObsidianLikeElement('div');
    modalLayer.setCssStyles({ backgroundColor: 'rgb(24, 25, 26)' });
    modalLayer.appendChild(tab.containerEl);
    tab.renderSettingsContent();

    const sticky = tab.containerEl.querySelector('.apple-settings-sticky-header');
    expect(sticky.style.backgroundColor).toBe('rgb(24, 25, 26)');
  });

  it('keeps 高级设置 fields that earlier refactors silently dropped', () => {
    // Regression guard for commit d115abd. If you remove either of these,
    // either restore them (recommended) or update this test deliberately.
    renderTab(makePlugin());
    const names = globalThis.__obsidianSettingNamesRegistry;
    expect(names).toContain('发送成功后自动清理资源');
    expect(names).toContain('清理目录');
    expect(names).toContain('使用系统回收站');
    expect(names).toContain('API 代理地址');
  });

  it('renders the preview / watermark section headers and settings on the wechat tab', () => {
    const tab = renderTab(makePlugin());
    expect(tab.containerEl.textContent).toContain('界面与预览模式');
    expect(tab.containerEl.textContent).toContain('图片水印与头像');
    const names = globalThis.__obsidianSettingNamesRegistry;
    expect(names).toContain('使用手机仿真框');
    expect(names).toContain('启用图片水印');
  });

  it('cancels AI Provider deletion through an Obsidian confirmation modal', async () => {
    const plugin = makePlugin({
      ai: {
        enabled: true,
        providers: [{
          id: 'provider-1',
          name: '测试 Provider',
          kind: 'openai-compatible',
          baseUrl: 'https://api.example.com/v1',
          apiKey: 'secret',
          model: 'gpt-test',
          enabled: true,
        }],
        defaultProviderId: 'provider-1',
        defaultLayoutFamily: 'auto',
        defaultColorPalette: 'auto',
        includeImagesInLayout: true,
        requestTimeoutMs: 45000,
        articleLayoutsByPath: {},
      },
    });
    const tab = renderTab(plugin, 'ai');
    const deleteButton = Array.from(tab.containerEl.querySelectorAll('button'))
      .find((button) => button.textContent === '删除');
    expect(deleteButton).toBeDefined();

    const pending = deleteButton.onclick();
    const modal = globalThis.__obsidianModalRegistry.at(-1);
    expect(modal.titleEl.textContent).toBe('删除 AI Provider');
    modal.contentEl.querySelector('button').click();
    await pending;

    expect(plugin.settings.ai.providers).toHaveLength(1);
    expect(plugin.saveSettings).not.toHaveBeenCalled();
  });

  it('confirms AI Provider deletion through an Obsidian confirmation modal', async () => {
    const plugin = makePlugin({
      ai: {
        enabled: true,
        providers: [{
          id: 'provider-1',
          name: '测试 Provider',
          kind: 'openai-compatible',
          baseUrl: 'https://api.example.com/v1',
          apiKey: 'secret',
          model: 'gpt-test',
          enabled: true,
        }],
        defaultProviderId: 'provider-1',
        defaultLayoutFamily: 'auto',
        defaultColorPalette: 'auto',
        includeImagesInLayout: true,
        requestTimeoutMs: 45000,
        articleLayoutsByPath: {},
      },
    });
    const tab = renderTab(plugin, 'ai');
    const deleteButton = Array.from(tab.containerEl.querySelectorAll('button'))
      .find((button) => button.textContent === '删除');

    const pending = deleteButton.onclick();
    const modal = globalThis.__obsidianModalRegistry.at(-1);
    const confirmButton = Array.from(modal.contentEl.querySelectorAll('button'))
      .find((button) => button.textContent === '删除');
    confirmButton.click();
    await pending;

    expect(plugin.settings.ai.providers).toEqual([]);
    expect(plugin.settings.ai.defaultProviderId).toBe('');
    expect(plugin.saveSettings).toHaveBeenCalledTimes(1);
  });

  it('marks destructive Setting buttons with setDestructive and clears AI layout cache only after confirmation', async () => {
    const plugin = makePlugin({
      ai: {
        enabled: true,
        providers: [],
        defaultProviderId: '',
        defaultLayoutFamily: 'auto',
        defaultColorPalette: 'auto',
        includeImagesInLayout: true,
        requestTimeoutMs: 45000,
        articleLayoutsByPath: {
          'notes/demo.md': {
            layoutJson: {
              articleType: 'tutorial',
              stylePack: 'tech-green',
              blocks: [{ type: 'lead-quote', text: 'hello' }],
            },
          },
        },
      },
    });
    renderTab(plugin, 'ai');
    const clearButton = globalThis.__obsidianButtonRegistry.find((button) => button.text === '清空缓存');
    expect(clearButton).toBeDefined();
    expect(clearButton.destructive).toBe(true);

    const pending = clearButton.clickHandler();
    const modal = globalThis.__obsidianModalRegistry.at(-1);
    expect(modal.titleEl.textContent).toBe('清空 AI 编排缓存');
    const confirmButton = Array.from(modal.contentEl.querySelectorAll('button'))
      .find((button) => button.textContent === '清空');
    confirmButton.click();
    await pending;

    expect(plugin.settings.ai.articleLayoutsByPath).toEqual({});
    expect(plugin.saveSettings).toHaveBeenCalledTimes(1);
  });

  it('falls back to setWarning when setDestructive is unavailable on older Obsidian buttons', () => {
    globalThis.__obsidianDisableSetDestructiveForButtons = true;
    renderTab(makePlugin({
      avatarBase64: 'data:image/png;base64,ZmFrZQ==',
    }));

    const clearButton = globalThis.__obsidianButtonRegistry.find((button) => button.text === '清除');
    expect(clearButton).toBeDefined();
    expect(clearButton.destructive).toBeUndefined();
    expect(clearButton.warning).toBe(true);
  });

  it('falls back cleanly when a removed legacy tab key is active', () => {
    const plugin = makePlugin();
    const tab = renderTab(plugin, 'multi');
    expect(tab._activeSettingsTab).toBe('wechat');
  });
});

// 回归守卫（2026-09-19，方向反转）：图片卡片的全部配置收敛在转换器侧边栏面板
// （「排版 Token / 封面设置」），全局偏好设置**不再**提供「卡片」页签。
// 页签若被重新加回，会出现两处入口、默认值写入路径分叉——这里锁死它不该存在。
describe('设置页不提供卡片页签（回归守卫）', () => {
  beforeEach(() => {
    globalThis.__obsidianSettingNamesRegistry = [];
    globalThis.__obsidianButtonRegistry = [];
  });

  it('页签列表不含「卡片」，卡片全局表单不再渲染', () => {
    const plugin = makePlugin();
    const tab = renderTab(plugin, 'wechat');

    const labels = Array.from(tab.containerEl.querySelectorAll('.apple-settings-tab'))
      .map((el) => el.textContent);
    expect(labels).toEqual(expect.arrayContaining(['微信公众号', 'AI 排版', '关于']));
    expect(labels).not.toContain('卡片');
    expect(labels).not.toContain('飞书');
    expect(labels.some((label) => label.includes('多平台'))).toBe(false);

    // 只属于卡片页签的表单名不得再出现在设置页（侧栏才是它们的入口）
    expect(globalThis.__obsidianSettingNamesRegistry).not.toContain('默认主题');
    expect(globalThis.__obsidianSettingNamesRegistry).not.toContain('默认导出目录');
  });

  it('历史遗留的 "card" 活跃页签回落微信，不停在空白内容区', () => {
    const plugin = makePlugin();
    const tab = new AppleStyleSettingTab(plugin.app, plugin);
    tab._activeSettingsTab = 'card';
    tab.containerEl = createObsidianLikeElement('div');
    tab.renderSettingsContent();
    expect(tab._activeSettingsTab).toBe('wechat');
  });
});
