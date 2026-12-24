/*
## 核心功能

覆盖笔记重命名后转换器顶栏文档名的实时同步。

## 输入

接收插件实例、转换器视图状态与 vault rename 事件。

## 输出

输出自动化断言结果，保护「仅当前预览文档被重命名时刷新顶栏」的行为。

## 定位

位于 tests/，是转换器顶栏文档名的回归测试。

## 依赖

关键依赖：Vitest 与插件入口。

## 维护规则

- 重命名当前预览文档必须立即调用 updateCurrentDoc。
- 其他笔记重命名或未打开转换器时不得报错或误刷新。
*/

import { describe, expect, it, vi } from 'vitest';

const { loadInputModule } = require('./helpers/input-module.cjs');

describe('AppleStylePlugin - rename syncs converter doc title', () => {
  const AppleStylePlugin = loadInputModule().default;

  function makePlugin(view) {
    const plugin = new AppleStylePlugin();
    plugin.app = {
      workspace: {
        getLeavesOfType: vi.fn(() => (view ? [{ view }] : [])),
      },
    };
    return plugin;
  }

  it('refreshes the toolbar doc title when the previewed note is renamed', () => {
    const view = { lastActiveFile: { path: '旧标题.md' }, updateCurrentDoc: vi.fn() };
    const plugin = makePlugin(view);

    plugin.syncConverterDocTitleAfterRename({ path: '新标题.md', basename: '新标题' }, '旧标题.md');

    expect(view.updateCurrentDoc).toHaveBeenCalledTimes(1);
    expect(view.lastActiveFile).toEqual({ path: '新标题.md', basename: '新标题' });
  });

  it('refreshes when lastActiveFile already points to the renamed path', () => {
    const renamed = { path: '新标题.md', basename: '新标题' };
    const view = { lastActiveFile: renamed, updateCurrentDoc: vi.fn() };
    const plugin = makePlugin(view);

    plugin.syncConverterDocTitleAfterRename(renamed, '旧标题.md');

    expect(view.updateCurrentDoc).toHaveBeenCalledTimes(1);
  });

  it('ignores renames of unrelated notes', () => {
    const view = { lastActiveFile: { path: '当前文档.md' }, updateCurrentDoc: vi.fn() };
    const plugin = makePlugin(view);

    plugin.syncConverterDocTitleAfterRename({ path: '别的笔记.md' }, '别的旧名.md');

    expect(view.updateCurrentDoc).not.toHaveBeenCalled();
    expect(view.lastActiveFile).toEqual({ path: '当前文档.md' });
  });

  it('does nothing when no converter view is open', () => {
    const plugin = makePlugin(null);

    expect(() => plugin.syncConverterDocTitleAfterRename({ path: '新标题.md' }, '旧标题.md')).not.toThrow();
  });
});
