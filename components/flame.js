
/* ============================== 组件 · 国风火焰 ==============================
 * drawFlame(c, x, y, w, h, t, seed, a, o)：(x, y) 是火焰底边中点，w / h 为宽高，t 的纯函数。
 * o：n 火舌数(6) · lean 倾斜 px · cols 三层颜色 · embers 火星数(8) · noGlow · noLicks。BLUE_COLS 可画蓝焰。
 * 注意：火焰是 lighter 叠加，要画在文字后面，否则会把字冲淡。 */
const FIRE_COLS = ['#C8321E', '#FF7A2E', '#FFC861'];
const BLUE_COLS = ['#1E5AA8', '#3FA9F5', '#C8F0FF'];
function drawFlame(c, x, y, w, h, t, seed, a, o = {}) {
  if (a <= 0.003 || h < 2) return;
  const n = o.n || 6, lean = o.lean || 0, cols = o.cols || FIRE_COLS;
  c.save();
  if (!o.noGlow) glow(c, x + lean * 0.3, y - h * 0.38, Math.max(w * 0.9, h * 0.8), cols[1], 0.38 * a);
  c.globalCompositeOperation = 'lighter';
  const base = c.globalAlpha, layers = [[1, cols[0], 0.55], [0.72, cols[1], 0.6], [0.45, cols[2], 0.75]];
  for (let L = 0; L < 3; L++) {
    const sc = layers[L][0]; c.fillStyle = layers[L][1]; c.globalAlpha = base * a * layers[L][2];
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const fi = n === 1 ? 0 : i / (n - 1) - 0.5, ph = seed * 13.7 + i * 3.1;
      const hh = h * sc * (0.55 + 0.45 * U.noise(t * 2.3 + ph, seed + i)) * (1 - Math.abs(fi) * 0.7);
      const bx = x + fi * w * 0.62 * (0.7 + sc * 0.3), bw = w / n * 1.25 * (0.6 + sc * 0.4);
      const sway = (U.noise(t * 1.7 + ph, seed + 7 + i) - 0.5) * w * 0.35 + lean * (hh / Math.max(1, h));
      const tx = bx + sway, ty = y - hh;
      c.moveTo(bx - bw, y);
      c.quadraticCurveTo(bx - bw * 1.15 + sway * 0.25, y - hh * 0.5, tx, ty);
      c.quadraticCurveTo(bx + bw * 1.1 + sway * 0.6, y - hh * 0.45, bx + bw, y);
      c.closePath();
    }
    c.moveTo(x + w * 0.5 * sc, y); c.ellipse(x, y, w * 0.5 * sc, Math.max(3, w * 0.09), 0, 0, U.TAU);
    c.fill();
  }
  // 火舌顶上脱出的小火苗（卷云状上飘、缩小、消散）
  if (!o.noLicks) {
    c.fillStyle = cols[1];
    for (let i = 0; i < n; i++) {
      const per = 0.55 + U.hash(seed * 3 + i) * 0.4, u = ((t + U.hash(seed + i * 7) * per) / per) % 1;
      const fi = n === 1 ? 0 : i / (n - 1) - 0.5, bx = x + fi * w * 0.5 + lean * 0.8 + Math.sin(t * 3 + i) * w * 0.05;
      const yy = y - h * (0.78 + u * 0.45), s = (1 - u) * w / n * 0.5;
      if (s < 1) continue;
      c.globalAlpha = base * a * 0.5 * (1 - u);
      c.beginPath(); c.moveTo(bx - s, yy); c.quadraticCurveTo(bx - s, yy - s * 2.2, bx + s * 0.3, yy - s * 2.8); c.quadraticCurveTo(bx + s, yy - s * 1.6, bx + s, yy); c.closePath(); c.fill();
    }
  }
  // 火星
  const ne = Math.floor((o.embers === undefined ? 8 : o.embers) * Q.part);
  for (let j = 0; j < ne; j++) {
    const r1 = U.hash(seed * 11 + j), r2 = U.hash(seed * 17 + j * 3.3), per = 0.9 + r1 * 0.9, u = ((t + r2 * per) / per) % 1;
    const ex = x + (r1 - 0.5) * w * 0.9 + Math.sin(t * 2.6 + j) * 14 + lean * u, ey = y - h * 0.35 - u * h * 1.25;
    c.globalAlpha = base * a * (1 - u) * 0.9; c.fillStyle = u < 0.4 ? '#FFE9B0' : cols[1];
    const s = 2.6 * (1 - u) + 0.8; c.fillRect(ex - s / 2, ey - s / 2, s, s);
  }
  c.restore();
}
