# guofeng-bazi-video · 国风命理短片 Skill

**当前版本：1.0.0** · [更新记录](CHANGELOG.md)

给 [Claude Code](https://claude.com/claude-code) 用的 Skill：把一段八字、命理取象的文字，做成一支国风动画短片。

画面、配乐、音效**全部由代码生成**，不需要图片、音频或剪辑素材。成片是一个 HTML 文件，双击就能播放，并能录制成**竖版 1080×1920** 或**横版 1920×1080** 视频。

![示例片《子午冲》横版画面](docs/preview-land.png)

<img src="docs/preview-port.png" width="260" alt="示例片《子午冲》竖版画面">

**先看效果**：下载 [`examples/子午冲_水火之象.html`](examples/子午冲_水火之象.html)，用 Chrome 或 Edge 打开。

## 安装

在你的项目文件夹里运行：

```
git clone https://github.com/ThousandSail/guofeng-bazi-video.git .claude/skills/guofeng-bazi-video
```

想在所有项目里都能用，就克隆到用户目录下的 `.claude/skills/guofeng-bazi-video`。装好后重新打开 Claude Code。

**环境要求**

| 需要 | 说明 |
|---|---|
| Claude Code | 建议用能力较强的模型，一集要写上千行代码 |
| Node.js 18+ | 自动检查脚本需要 22+ |
| Chrome 或 Edge | 播放、录制、自动检查 |
| 行楷字体（可选） | 没有时书法字显示为楷体。Windows 可装华文行楷，macOS 自带的行楷需在“字体册”里下载 |

## 使用

直接对 Claude 说：

> 把这段做成短片：子午相冲，子是水，午是火……

1. Claude 问你的系列名和画幅，写出分镜提示词；
2. 你确认或修改，然后说“直接做”；
3. Claude 构建并检查，交付 HTML、旁白文案、标题和话题标签。

**录制**：在封面点「录制竖版」或「录制横版」，播完自动下载。用 OBS 等录屏软件时点「录屏模式」。

## 内容

```
SKILL.md        流程与规则
template/       12 秒可运行模板（播放器、录制、音频引擎、34 种民乐与音效）
components/     地支盘、火焰、印章、红线、卷轴横幅
scripts/        new 新建 · build 拼接检查 · qa 自动截图检查 · check-release 发布前检查
references/     提示词模板与各模块说明
examples/       完整示例：提示词、源码、成片
```

## 已知限制

- 主要在 Windows + Chrome 上测试；macOS 和 Linux 的字体与路径已适配，但**尚未实机验证**。
- 不支持手机录屏。
- 成片的画面精细度取决于所用模型和提示词。

## 反馈问题

在 Issues 里说明现象，并附上成片的版本号：用记事本打开成片 HTML，开头的 `generator` 一行就是。

## 维护者须知

- 版本号的唯一权威是 `SKILL.md` 里的 `metadata.version`。改版本时，`CHANGELOG.md` 顶部和本文开头的“当前版本”要一起改，并重新拼接示例片。
- 发布前运行 `node scripts/check-release.mjs`：它核对版本号、失效链接、示例片是否为最新，以及有没有误带本机路径、邮箱、密钥。
- 不想公开的词（真名、内部项目名等）可以一行一个写进 `.release-private.txt`，检查时会一并查找；该文件不会上传。

## 说明

命理内容仅作传统文化交流，不构成任何决策依据。请勿用于恐吓、断言吉凶或付费改运。

**许可**

- 本 Skill 采用 [MIT License](LICENSE)：可自由使用、修改和商用；转发或改编 Skill 时保留版权声明。
- **你做出的成片归你所有**，HTML 和视频都可以商用，不要求署名或附带许可证，见 [成片例外](LICENSE-OUTPUT.md)。
