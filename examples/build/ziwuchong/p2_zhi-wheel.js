
/* ============================== 组件 · 十二地支盘 ==============================
 * 传统方位：上南下北、左东右西（子在正下、卯在正左、午在正上、酉在正右）。序号 子=0 … 亥=11。
 * drawZhiWheel(c, t, { cx, cy, R, s, a, lit, dim, show, links, accent })
 *   lit(i)  0–1，该支点亮程度      dim  有点亮时其余徽章的亮度(1)      show(i)  0–1，逐个出现
 *   links   [{ from, to, k, col }]  两支之间的连线，k 为绘制进度 0–1（冲、合、刑都用它） */
const ZHI = '子丑寅卯辰巳午未申酉戌亥';
const ZHI_EL = '水土木木土火火土金金土水';
const EL_COL = { 木: '#4FAF7B', 火: '#D9483B', 土: '#C9A25A', 金: '#E8EEF2', 水: '#4A8FD6' };
function zhiXY(i, cx, cy, r) { const th = (90 + 30 * i) * U.D; return [cx + r * Math.cos(th), cy + r * Math.sin(th)]; }
function drawZhiWheel(c, t, o = {}) {
  const { cx = 540, cy = 840, R = 330, s = 1, a = 1, dim = 1, lit = () => 0, show = () => 1, links = [], accent = '#F2B84B' } = o;
  if (a <= 0.003) return;
  c.save(); c.globalAlpha *= a; c.translate(cx, cy); c.scale(s, s);
  c.strokeStyle = 'rgba(221,227,234,0.35)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R + 62, 0, U.TAU); c.stroke();
  c.beginPath();
  for (let k = 0; k < 72; k++) { const th = k * 5 * U.D, l = k % 6 === 0 ? 14 : 7; c.moveTo(Math.cos(th) * (R + 62), Math.sin(th) * (R + 62)); c.lineTo(Math.cos(th) * (R + 62 - l), Math.sin(th) * (R + 62 - l)); }
  c.stroke();
  c.save(); c.rotate(t * 0.12); c.setLineDash([10, 14]); c.strokeStyle = 'rgba(221,227,234,0.18)'; c.beginPath(); c.arc(0, 0, R - 70, 0, U.TAU); c.stroke(); c.restore();
  for (const L of links) {
    const k = U.clamp(L.k); if (k <= 0) continue;
    const p = zhiXY(L.from, 0, 0, R - 48), q = zhiXY(L.to, 0, 0, R - 48), col = L.col || accent, xe = U.lerp(p[0], q[0], k), ye = U.lerp(p[1], q[1], k);
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    c.strokeStyle = U.rgba(col, 0.25); c.lineWidth = 16; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(xe, ye); c.stroke();
    c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(xe, ye); c.stroke(); c.restore();
    if (k < 1) glow(c, xe, ye, 50, col, 0.9); else { const f = (t * 0.7) % 1; glow(c, U.lerp(p[0], q[0], f), U.lerp(p[1], q[1], f), 28, col, 0.9); }
  }
  for (let i = 0; i < 12; i++) {
    const ai = U.clamp(show(i)); if (ai <= 0.003) continue;
    const [x, y] = zhiXY(i, 0, 0, R), l = U.clamp(lit(i)), col = EL_COL[ZHI_EL[i]];
    c.save(); c.globalAlpha *= ai * U.lerp(dim, 1, l);
    if (l > 0) glow(c, x, y, 100, col, 0.7 * l);
    c.fillStyle = '#12141A'; c.beginPath(); c.arc(x, y, 44 + 6 * l, 0, U.TAU); c.fill();
    c.lineWidth = 3 + 3 * l; c.strokeStyle = U.rgba(col, 0.7 + 0.3 * l); c.stroke();
    c.font = FB(54 + 6 * l); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(ZHI[i], x, y + 3);
    c.restore();
  }
  c.restore();
}
