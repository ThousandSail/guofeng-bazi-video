# 组件

用 `new.mjs --with 名字,名字` 复制进本集；也可以手动把文件拷到 `build/<slug>/`，命名成 `p2_<名字>.js`。所有组件都是 t 的纯函数，坐标是 1080×1920 设计坐标，依赖模板里的 `U`、`glow`、`FB`、`mkCanvas`、`stampK`、`A`。`makeXxx` 只在 `A.build()` 里调用一次，结果存到 `A` 上。

| 文件 | 提供 | 典型用法 |
|---|---|---|
| `zhi-wheel.js` | 十二地支盘、五行配色、冲合刑连线 | `drawZhiWheel(c, t, { cy: 800, a, lit: i => i === 0 ? k : 0, links: [{ from: 0, to: 6, k }] })` |
| `flame.js` | 国风火焰（三层火舌、火星），可换蓝焰 | `drawFlame(c, 780, 1010, 280, 360, t, 5, a)` |
| `seals.js` | 圆印、竖排两字印、盖印动画 | `drawSeal(c, A.seal, 540, 1100, t, T.seal, { rot: -0.05 })` |
| `red-thread.js` | 红线 / 丝线，可逐步画出、可断开回弹 | `drawThread(c, t, 200, 800, 880, 800, { sag: 70, snap: t - T.snap })` |
| `scroll-banner.js` | 卷轴横幅，从中间展开 | `drawScroll(c, A.scroll, 540, 420, U.inv(t0, t0 + 0.4, t))` |

地支序号：子 0、丑 1、寅 2、卯 3、辰 4、巳 5、午 6、未 7、申 8、酉 9、戌 10、亥 11。方位是上南下北、左东右西，不要改成地图方向。

模板自带的小部件（不用复制）：`label` 描边字、`richLine` 多色一行字、`tag` 小标签、`card` 信息卡、`ring` 冲击环、`bladeLight` 刀光、`inkWipe` 水墨转场、`bagua` 八卦底纹、`makeSeal` 横排方印、`makeBurst` + `drawSparks` 火花。

实际用法可以看 `examples/build/ziwuchong/`，它用了前三个组件。
