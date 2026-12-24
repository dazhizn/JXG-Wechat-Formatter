# Releasing

本文件说明 JXG WeChat Formatter 的版本管理与 GitHub 发布流程。

> **发布范围**：本项目为觉醒谷内部使用与课程学员交付项目，**不参与 Obsidian 社区插件市场**，不向 <https://community.obsidian.md> 提交插件，也不申请社区目录上架。GitHub 仓库仅用于源码托管与 Release 安装包分发。

## 版本与平台元数据

- `manifest.json`、`package.json`、`package-lock.json` 根字段、`versions.json` 四者版本号保持一致；
- 版本号格式为 `x.y.z`，当前版本：`2.0.3`；
- 每次发版在 `CHANGELOG.md` 追加记录，并在 `versions.json` 记录 `"<pluginVersion>": "<minAppVersion>"`；
- 当前 `minAppVersion` 为 `1.14.5`（本机实测桌面版版本），`isDesktopOnly` 为 `true`（使用桌面端 Node.js / Electron 能力，未验证移动端）；
- 插件 ID 固定为 `jxg-wechat-formatter`，不随版本变化；
- 修改平台或最低版本声明时，同步更新 `manifest.json` 与 `versions.json`，并重新验证。

## 发布前检查

```bash
npm install
npm run review:guard   # lint + scan + size + styles + build-artifacts + vitest + release:pack/validate
```

或分步执行：

```bash
npm run lint
npm run scan:guard
npm test -- --run
npm run build
npm run release:pack
npm run release:validate
```

- 安装包仅包含 `main.js`、`manifest.json`、`styles.css` 三个文件；
- 产物由 `package-release.sh` 生成：`jxg-wechat-formatter.zip`；
- 发布前确认 README 的网络使用披露、安装说明与 `NOTICE.md` / 本文件无过期状态描述。

## 发布流程（GitHub）

- 仓库：<https://github.com/dazhizn/JXG-WeChat-Formatter>，主分支 `master`；
- 标签名与 `manifest.json` 的 `version` 完全一致（如 `2.0.3`，不带 `v` 前缀）；
- 标签与 Release 对应同一提交，Release 附件包含：`main.js`、`manifest.json`、`styles.css`、`jxg-wechat-formatter.zip`，以及 `LICENSE`、`NOTICE.md`（版权与来源说明）；
- 仓库不跟踪构建产物 `main.js`（见 `.gitignore`），安装文件通过 Release 分发。

```bash
# 1) 校验
npm run review:guard

# 2) 提交并打标签（版本号与 manifest.json 一致）
git add -A
git commit -m "release: 2.0.3"
git tag -a 2.0.3 -m "JXG WeChat Formatter 2.0.3"

# 3) 推送
git push origin master
git push origin 2.0.3

# 4) 创建 Release 并上传安装文件
gh release create 2.0.3 main.js manifest.json styles.css jxg-wechat-formatter.zip LICENSE NOTICE.md \
  --title "JXG WeChat Formatter 2.0.3" \
  --notes "JXG WeChat Formatter 2.0.3 — 详见 CHANGELOG.md"
```

## 分发与安装

- 分发内容为 `jxg-wechat-formatter.zip`（或直接提供 `main.js`、`manifest.json`、`styles.css`），下载地址见 <https://github.com/dazhizn/JXG-WeChat-Formatter/releases>；
- 接收方将文件放入 `<Vault>/.obsidian/plugins/jxg-wechat-formatter/` 后重启 Obsidian 并启用；
- 不提供社区市场搜索安装入口，也不对外发布「已上架社区市场」类说明。
