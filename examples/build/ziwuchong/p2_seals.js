
/* ============================== 组件 · 印章 ==============================
 * 模板自带 makeSeal(宽, 高, 文字, 种子, { fs })：朱砂方印 / 横排长印。这里补充：
 *   makeRoundSeal(size, seed)                圆印底：墨色印心 + 朱砂外圈，字另用 drawGlyph 叠上去
 *   makeSealV(size, 两字, seed, 底色)          任意底色的竖排两字印
 *   drawSeal(c, img, x, y, t, t0, { s, rot, a })  盖印动画：1.5→1 砸下 + 轻弹，t0 与盖印声用同一常量
 * makeXxx 都在 A.build() 里调用一次并存到 A 上。 */
function makeRoundSeal(size, seed) {
  const c = mkCanvas(size, size), g = c.getContext('2d'), r = U.rng(seed), m = size / 2;
  const gr = g.createRadialGradient(m, m * 0.9, 10, m, m, m);
  gr.addColorStop(0, '#22120E'); gr.addColorStop(0.8, '#120907'); gr.addColorStop(1, '#0A0504');
  g.fillStyle = gr; g.beginPath(); g.arc(m, m, m * 0.94, 0, U.TAU); g.fill();
  g.globalAlpha = 0.25; g.fillStyle = g.createPattern(A.paper, 'repeat'); g.beginPath(); g.arc(m, m, m * 0.9, 0, U.TAU); g.fill(); g.globalAlpha = 1;
  g.strokeStyle = '#C8282E'; g.lineWidth = m * 0.085; g.beginPath(); g.arc(m, m, m * 0.9, 0, U.TAU); g.stroke();
  g.strokeStyle = 'rgba(241,228,200,0.75)'; g.lineWidth = Math.max(2, m * 0.012); g.beginPath(); g.arc(m, m, m * 0.8, 0, U.TAU); g.stroke();
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 260; i++) { const an = r() * U.TAU, rr = m * (0.93 + r() * 0.06); g.beginPath(); g.arc(m + Math.cos(an) * rr, m + Math.sin(an) * rr, 1 + r() * m * 0.025, 0, U.TAU); g.fill(); }
  g.globalAlpha = 0.4; for (let i = 0; i < 90; i++) { const an = r() * U.TAU, rr = m * (0.85 + r() * 0.1); g.beginPath(); g.arc(m + Math.cos(an) * rr, m + Math.sin(an) * rr, 0.6 + r() * 2, 0, U.TAU); g.fill(); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  return c;
}
function makeSealV(size, text, seed, col = '#C8282E') {
  const w = size, h = Math.round(size * 1.7), c = mkCanvas(w, h), g = c.getContext('2d'), r = U.rng(seed), gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, U.shade(col, 0.12)); gr.addColorStop(0.55, col); gr.addColorStop(1, U.shade(col, -0.3));
  g.fillStyle = gr; g.beginPath(); rrPath(g, 0, 0, w, h, w * 0.05); g.fill();
  g.strokeStyle = '#F1E4C8'; g.lineWidth = Math.max(2, w * 0.028); g.strokeRect(w * 0.08, w * 0.08, w * 0.84, h - w * 0.16);
  g.fillStyle = '#F3E6CC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FB(w * 0.66);
  [...text].slice(0, 2).forEach((ch, i) => g.fillText(ch, w / 2, h * (i ? 0.71 : 0.31)));
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < w * 0.7; i++) {
    const side = Math.floor(r() * 4), p = r(), d = r() * w * 0.025;
    g.beginPath(); g.arc(side === 1 ? w - d : side === 3 ? d : p * w, side === 0 ? d : side === 2 ? h - d : p * h, 0.6 + r() * w * 0.014, 0, U.TAU); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  return c;
}
function drawSeal(c, img, x, y, t, t0, o = {}) {
  const k = stampK(t, t0, 1.5), a = k.a * (o.a === undefined ? 1 : o.a); if (!img || a <= 0.003) return;
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(o.rot || 0); c.scale(k.s * (o.s || 1), k.s * (o.s || 1));
  c.drawImage(img, -img.width / 2, -img.height / 2); c.restore();
}
