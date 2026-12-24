/*
## 核心功能

覆盖设置页“关于”Tab 的 Vitest 测试用例。

## 输入

接收 mock 的 DOM 容器、Plugin 与 SettingTab 实例。

## 输出

输出自动化断言结果，保护关于页品牌标题、动态版本号、开源来源说明与快照恢复入口不回归。

## 定位

位于 tests/，是设置界面的回归测试。

## 依赖

关键依赖：Vitest、`views/settings/about-tab.js`。

## 维护规则

- 修改逻辑后同步更新本文件说明书。
- 保证测试覆盖版本号动态读取、开源许可证说明与恢复按钮行为。
*/

import { describe, it, expect, vi } from 'vitest';
import { renderAboutSettingsTab } from '../views/settings/about-tab.js';

function createContainer() {
  const container = document.createElement('div');
  const enhanceElement = (el) => {
    el.empty = () => { el.innerHTML = ''; };
    el.createDiv = (opts = {}) => {
      const div = document.createElement('div');
      if (opts.cls) div.className = opts.cls;
      if (opts.text) div.textContent = opts.text;
      el.appendChild(div);
      return enhanceElement(div);
    };
    el.createEl = (tag, opts = {}) => {
      const child = document.createElement(tag);
      if (opts.cls) child.className = opts.cls;
      if (opts.text) child.textContent = opts.text;
      el.appendChild(child);
      return enhanceElement(child);
    };
    el.createSpan = (opts = {}) => {
      const span = document.createElement('span');
      if (opts.cls) span.className = opts.cls;
      if (opts.text) span.textContent = opts.text;
      el.appendChild(span);
      return enhanceElement(span);
    };
    return el;
  };
  return enhanceElement(container);
}

function createTab(overrides = {}) {
  return {
    app: { vault: { configDir: '.config/obsidian', adapter: {} } },
    plugin: {
      manifest: { id: 'jxg-wechat-formatter', version: '1.0.0' },
      openExternalUrl: vi.fn(),
      restoreFromBackup: vi.fn(async () => ({ success: true })),
    },
    ...overrides,
  };
}

describe('Settings - About Tab', () => {
  it('renders branded title, dynamic version and tagline', () => {
    const containerEl = createContainer();
    renderAboutSettingsTab(createTab(), containerEl);

    expect(containerEl.querySelector('.apple-settings-about-title')?.textContent).toBe('JXG WeChat Formatter');
    expect(containerEl.querySelector('.apple-settings-about-version-badge')?.textContent).toBe('v1.0.0');
    expect(containerEl.querySelector('.apple-settings-about-tagline')?.textContent).toContain('JXG WeChat Formatter');
  });

  it('renders four branded links and no third-party promo entries', () => {
    const containerEl = createContainer();
    renderAboutSettingsTab(createTab(), containerEl);

    const links = containerEl.querySelectorAll('.apple-settings-about-link');
    expect(links.length).toBe(4);
    const text = containerEl.textContent;
    expect(text).not.toContain('赞赏');
    expect(text).not.toContain('交流群');
    expect(text).not.toContain('浏览器扩展');
    expect(text).not.toContain('飞书');
  });

  it('links point to the JXG repository', () => {
    const tab = createTab();
    const containerEl = createContainer();
    renderAboutSettingsTab(tab, containerEl);

    const first = containerEl.querySelector('.apple-settings-about-link');
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    first.dispatchEvent(event);
    expect(tab.plugin.openExternalUrl).toHaveBeenCalledWith('https://github.com/dazhizn/JXG-WeChat-Formatter/releases');
  });

  it('renders source section and provides backup restore', async () => {
    const tab = createTab();
    const containerEl = createContainer();
    renderAboutSettingsTab(tab, containerEl);

    expect(containerEl.textContent).toContain('JxgAI');
    expect(containerEl.textContent).toContain('开源来源与许可证');
    const restoreBtn = containerEl.querySelector('button');
    expect(restoreBtn).not.toBeNull();
    restoreBtn.onclick();
    await Promise.resolve();
    expect(tab.plugin.restoreFromBackup).toHaveBeenCalledTimes(1);
  });
});
