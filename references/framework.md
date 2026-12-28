# HTML 框架：结构、约定与写法

每一集都是**单个 HTML 文件**（约 100–200 KB），由 `build/<slug>/` 下的分段文件按序号拼接而成。模板在 `template/`，可以直接运行（12 秒示例片）。用 `scripts/new.mjs` 复制它来开新的一集。

## 分段

| 段 | 文件 | 内容 | 每集要改 |
|---|---|---|---|
| p1 | `p1_head.html` | DOCTYPE、CSS、封面 / 控制条 DOM、`<script>` 开头；CONFIG、字幕表、`T` 时间常量、`U` 工具、`pw/pwc` 关键帧插值、画质 `Q`、`FB/FS` 字体、**Frame（自适应画幅）**、Assets 通用函数、`A.build()` | 标题、`:root` 颜色、封面文字、CONFIG、subs、T、`A.build` 下半部分 |
| p2 | `p2_stage.js` | 背景 BG（铺满 V）、**常驻舞台**、震屏表、通用小部件（label / richLine / tag / card / ring / stampK / bladeLight / inkWipe / bagua） | 背景关键帧 BGK、舞台、SHAKES |
| p3 | `p3_scenes.js` | S1…Sn 场景函数 | 全部 |
| p4 | `p4_render.js` | 顶部小标题、免责小字、字幕、横屏两翼、闪白 / 压黑、暗角颗粒、**`render(c, t, o)` 总入口** | overlays 的闪白表、render 里的场景列表 |
| p5 | `p5_audio.js` | CUES 事件表（每集写）+ AudioEngine（通用）+ 乐器库 INS | `buildCues()`、头注释、`PUMP`、本集专属音效 |
| p6 | `p6_ui.html` | Film 播放、画幅与画布尺寸、UI、录屏模式、SRT / 封面导出、录制（竖 / 横）、QA 网格、字体检测、boot、`window.__EP`、`</html>` | 一般不改 |

**长片（90 秒以上，或场景多）**：把场景拆成多段，如 `p3_core.js`（S1–S2）、`p4_aspects.js`（中段 N 段）、`p5_finale.js`（高潮 + 落版 + render），音频和 UI 顺延成 p6、p7。构建脚本按文件名开头的序号排序，名字随意。

单次输出写不下时，按段分次写文件。每段都是完整的代码片段，拼起来就是完整文件。

## 硬约定

1. **纯函数**：`render(c, t)` 只依赖 t，以及 `A.build()` 在开头一次性生成的缓存。不在帧循环里累积状态，所以跳到任意时刻画面都一致，录制和预览也完全一致。
   - 运动用解析式：位置 = 速度折线的解析积分（`roadPos` 写法）；弹簧用 `U.spring(t, k, w)`；粒子用“发射时刻 + 种子 + 抛体公式”（`makeBurst` / `drawSparks`）。
   - “累积状态”（例如桃树越开越多、火势逐段升级）写成关键帧折线 `pw(KEYS, t)`，或者用“冻结时间”的纯函数（某段结束后把 t 固定在段尾，再传给舞台）。
2. **固定种子**：随机一律用 `U.rng(seed)` 或 `U.hash(n)`，禁止 `Math.random()`。
3. **一份时间常量 T**：画面和 CUES 都引用 `T.xxx`、`B(n)`（第 n 拍 → 秒）。字幕时间写在 `CONFIG.subs`，配音模式的压低也从这里取。
4. **节拍网格**：`CONFIG.beat = 60 / BPM`，场景边界和重音落在整拍或半拍上。
5. **设计坐标 1080×1920 + V 规则**：见 `adaptive-frame.md`。
6. **字体**：大字用 `FB(px)`（行楷 → 楷体回退，Windows / macOS / Linux 的字体名都已列入 `CONFIG.fontBrush`），正文用 `FS(px, weight)`。字形先 `makeGlyph()` 预渲染成离屏 canvas（可带描边、渐变填充、光晕），绘制时用 `drawGlyph(c, G, x, y, s, a, glowAlpha)`。`A.build()` 必须在字体加载后调用，boot 里已经这样处理了。默认不嵌入字体，也不加载网络字体；用户要求各台电脑字形完全一致时，再考虑嵌入可商用的开源字体子集。
7. **发光**：用 `glow(c, x, y, r, col, a)`（预渲染径向贴图 + lighter），不要每帧大面积 `shadowBlur`。
8. **画质开关**：`Q.hi` 关闭时去掉颗粒、字形光晕，粒子乘 `Q.part`。重粒子效果要读 `Q.part`。
9. **调试入口**统一叫 `window.__EP`，QA 脚本才能通用。

## 常用写法速查

```js
// 关键帧折线：亮度 / 色调 / 火势
const ROAD_A = [[0, 0], [0.3, 0], [0.8, 0.32], [5.3, 0.32]];   const a = pw(ROAD_A, t);
const TINT = [[0, '#7FA3D6'], [15.6, '#8A97AA']];               const col = pwc(TINT, t);
// 淡入淡出窗口
const a = U.win(t, t0, t1, 0.4, 0.4);                // 进出各 0.4s
const k = U.eout(U.inv(t0, t0 + 0.5, t));            // 0→1 缓出
// 盖印 / 盖字
const sk = stampK(t, T.big, 1.6); drawGlyph(c, A.big, 540, 1120, sk.s, sk.a, 0.9);
// 场景函数骨架
function S3(c, t) {
  if (t < T.s3 - 0.2 || t > T.s4 + 0.3) return;      // 不在本场景就直接返回（性能）
  const a = U.ss(T.s3 - 0.1, T.s3 + 0.4, t) * (1 - U.ss(T.s4 - 0.3, T.s4 + 0.1, t));
  ...
}
// 字形碎成粒子再重组：glyphPoints(G, n, seed) 取点 + 每点一组 {延迟, 偏移} 种子，按 k 插值
// 节拍闪烁：const u = ((t - t0) / BT) % 1; 前半拍亮、后半拍灭，声音用同一个 t0
```

## 可复用组件

地支盘、火焰、印章、红线、卷轴横幅在 `components/` 里，用法见 `components.md`。用户自己做过的旧集在 `build/` 里时，也可以从那里拷函数；拷来后按 V 规则检查整屏绘制和画外入场，并把依赖的常量换成本集的。

## 性能

- 目标：中端笔记本 Chrome 上 60fps。
- 静态层（地支盘底、卡片框、远山、墙）预渲染到离屏 canvas；粒子数设上限；场景函数开头先判断时间，不在本场景就 return。
- 横屏全屏的像素量与竖版录制相当（p6 已把“设计坐标 1 单位 ≤ 1 画布像素”设为上限）。
- 叠加 `lighter` 的大面积实心火焰 / 光层会把文字冲淡，所以火焰要画在字的**后面**。

## 踩过的坑

- 深度优先生成的树枝末梢，取花位之前要先打乱再按间距筛选，否则花会全挤在一侧。
- 字形采样点要先打乱（`glyphPoints` 已处理），否则粒子按扫描线顺序飞，很难看。
- 字幕单行超过 14 字时会挤到平台按钮区，构建脚本会报警。
- Chrome 新版的 MediaRecorder 能直接录 mp4（avc1），旧版只能录 webm；剪映两种都能导入。
- 标签和徽章容易压住旁边的字，连线容易从大字中间穿过：标签放到圆盘外侧，大字下面垫一块底盘。
