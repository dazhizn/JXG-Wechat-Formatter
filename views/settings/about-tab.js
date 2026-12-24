/*
## 核心功能

实现插件设置页中的“关于”页：产品名片、版本信息、开源来源与许可证说明、配置快照恢复入口。

## 输入

接收 AppleStyleSettingTab 实例、DOM 容器元素与插件上下文。

## 输出

输出 `renderAboutSettingsTab`，用于在关于页渲染品牌、合规与配置安全信息。

## 定位

位于 views/settings/，负责设置 UI 层。

## 依赖

关键依赖：`../apple-style-view-shared.js`。

## 维护规则

- 修改逻辑后同步更新本文件说明书。
- 遵循无 emoji 规范，统一采用 Obsidian 原生 Lucide 图标。
- 版本号动态读取 manifest.json，严禁硬编码。
- 不展示与产品无关的第三方品牌、社群或赞助推广内容。
*/

/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call -- reason: JS file handles dynamic Obsidian plugin manifest structures without strict typescript annotations */

import {
  APP_DISPLAY_NAME,
  APP_EN_DISPLAY_NAME,
  GITHUB_REPOSITORY_URL,
  attachIcon,
} from '../apple-style-view-shared.js';

/**
 * 安全打开外部链接
 * @param {AppleStylePluginLike | undefined} plugin
 * @param {string} url
 */
function openUrl(plugin, url) {
  if (typeof plugin?.openExternalUrl === 'function') {
    plugin.openExternalUrl(url);
    return;
  }
  if (typeof window !== 'undefined' && typeof window.open === 'function') {
    window.open(url, '_blank');
  }
}

/**
 * 渲染“关于”设置页
 * @param {AppleStyleSettingTabContract} tabInstance
 * @param {HTMLElement} containerEl
 */
export function renderAboutSettingsTab(tabInstance, containerEl) {
  containerEl.empty();

  const manifest = /** @type {PluginManifestLike | undefined} */ (tabInstance.plugin?.manifest);
  const version = manifest?.version || '1.0.0';
  // 延迟到调用时再读取共享常量，避免模块初始化期的循环依赖访问
  const repoUrl = GITHUB_REPOSITORY_URL;
  const docsUrl = `${repoUrl}#readme`;
  const issuesUrl = `${repoUrl}/issues`;

  const headerEl = containerEl.createDiv({ cls: 'apple-settings-about-header' });

  const titleRow = headerEl.createDiv({ cls: 'apple-settings-about-title-row' });
  titleRow.createEl('span', {
    text: APP_DISPLAY_NAME,
    cls: 'apple-settings-about-title',
  });
  titleRow.createSpan({
    text: `v${version}`,
    cls: 'apple-settings-about-version-badge',
  });

  headerEl.createEl('div', {
    text: `${APP_EN_DISPLAY_NAME} · 在 Obsidian 中完成公众号文章排版、知识卡片与草稿同步`,
    cls: 'apple-settings-about-tagline',
  });

  const linksContainer = headerEl.createDiv({ cls: 'apple-settings-about-links' });

  const linkItems = [
    { label: '检查更新', icon: 'refresh-cw', url: `${repoUrl}/releases` },
    { label: 'GitHub 仓库', icon: 'star', url: repoUrl },
    { label: '使用文档', icon: 'book-open', url: docsUrl },
    { label: '问题反馈', icon: 'message-square', url: issuesUrl },
  ];

  linkItems.forEach(({ label, icon, url }, idx) => {
    if (idx > 0) {
      linksContainer.createSpan({ text: '·', cls: 'apple-settings-about-link-sep' });
    }
    const link = linksContainer.createEl('a', { cls: 'apple-settings-about-link' });
    const iconSpan = link.createSpan({ cls: 'apple-settings-about-link-icon' });
    attachIcon(iconSpan, icon);
    link.createSpan({ text: label });
    link.onclick = (e) => {
      e.preventDefault();
      openUrl(tabInstance.plugin, url);
    };
  });

  // 开源来源与许可证
  const sourceSection = containerEl.createDiv({ cls: 'apple-settings-about-section' });
  const sourceHeader = sourceSection.createDiv({ cls: 'apple-settings-about-section-header' });
  const sourceIcon = sourceHeader.createSpan({ cls: 'apple-settings-about-section-icon' });
  attachIcon(sourceIcon, 'scale');
  sourceHeader.createSpan({ text: '开源来源与许可证' });

  const sourceCard = sourceSection.createDiv({ cls: 'apple-settings-backup-card' });
  sourceCard.createEl('p', {
    text: '本插件由觉醒谷(JxgAI)基于 DavidLam 的开源项目二次开发并持续维护，保留了原项目的排版、公式与图片处理等基础能力。',
  });

  // 配置安全与快照恢复
  const backupSection = containerEl.createDiv({ cls: 'apple-settings-about-section' });
  const backupHeader = backupSection.createDiv({ cls: 'apple-settings-about-section-header' });
  const backupIcon = backupHeader.createSpan({ cls: 'apple-settings-about-section-icon' });
  attachIcon(backupIcon, 'shield-check');
  backupHeader.createSpan({ text: '配置安全与受控快照' });

  const backupCard = backupSection.createDiv({ cls: 'apple-settings-backup-card' });
  backupCard.createEl('p', {
    text: '插件在每次保存配置实质变更前会自动生成受控快照 (data.json.bak)，并受实体级防清空凭据守卫保护。如遇意外或多端同步冲突，可一键从快照恢复配置。',
  });
  const restoreBtn = backupCard.createEl('button', {
    text: '从 .bak 快照恢复配置',
    cls: 'mod-cta',
  });
  restoreBtn.onclick = async () => {
    if (typeof tabInstance.plugin.restoreFromBackup === 'function') {
      await tabInstance.plugin.restoreFromBackup();
    }
  };
}

/* eslint-enable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call -- reason: resume typed linting after the dynamic Obsidian settings UI boundary */
