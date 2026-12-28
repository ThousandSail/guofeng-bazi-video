
/* ============================== S1 开场钩子 0.0–4.8（第 0–8 拍） ============================== */
function S1(c, t) {
  if (t > T.s2 + 0.3) return;
  const out = 1 - U.ss(T.wipe, T.wipe + 0.4, t), k = U.ein(U.inv(T.fly, T.clash, t)), a = U.ss(T.fly, T.fly + 0.2, t) * out;
  // 相撞后各退一步再稳住（解析弹簧）
  const rec = t > T.clash ? 46 * (1 - U.spring(t - T.clash, 5, 12)) : 0;
  const xl = U.lerp(V.x0 - 240, 372, k) - rec, xr = U.lerp(V.x1 + 240, 708, k) + rec;
  glow(c, xl, 860, 330, '#3F86CE', 0.4 * a); glow(c, xr, 860, 330, '#E8502E', 0.4 * a);
  drawGlyph(c, A.zi, xl, 860, 1, a, 0.85); drawGlyph(c, A.wu, xr, 860, 1, a, 0.85);
  ring(c, 540, 860, t, T.clash, 0.6, 40, 620, '#FFE2C0', 18); ring(c, 540, 860, t, T.clash + 0.08, 0.8, 30, 430, '#6FB1EE', 10);
  drawSparks(c, t, A.burst, 1400, '#FFFFFF', '#9CCBF5', '#FF8A3D');
  const tk = U.eout(U.inv(T.title, T.title + 0.4, t));
  drawGlyph(c, A.t1, 540, 400, U.lerp(1.3, 1, tk), tk * out, 0.7);
  drawGlyph(c, A.t2, 540, 510, 1, U.ss(T.title + 0.25, T.title + 0.55, t) * out);
}
/* ============================== S2 地支盘 4.8–12.0（第 8–20 拍） ============================== */
function S2(c, t) {
  if (t < T.s2 - 0.2 || t > T.s3 + 0.3) return;
  const a = U.ss(T.s2 - 0.1, T.s2 + 0.3, t) * (1 - U.ss(T.s3 - 0.3, T.s3 + 0.1, t));
  const lz = U.ss(T.zi, T.zi + 0.3, t), lw = U.ss(T.wu, T.wu + 0.3, t);
  drawZhiWheel(c, t, { cx: 540, cy: 800, R: 320, a, dim: U.lerp(1, 0.4, lz), show: i => U.inv(T.s2 + i * 0.03, T.s2 + 0.25 + i * 0.03, t),
    lit: i => (i === 0 ? lz : i === 6 ? lw : 0), links: [{ from: 0, to: 6, k: U.eio(U.inv(T.link, T.link + 0.5, t)), col: '#F2D27A' }] });
  tag(c, '水 · 正北', 540, 1226, 34, '#4A8FD6', U.inv(T.zi + 0.1, T.zi + 0.4, t), a, true);
  tag(c, '火 · 正南', 540, 378, 34, '#D9483B', U.inv(T.wu + 0.1, T.wu + 0.4, t), a, true);
  const ck = stampK(t, T.link + 0.5, 1.5);
  if (ck.a > 0) { c.save(); c.globalAlpha *= ck.a * a; c.fillStyle = '#0D121D'; c.beginPath(); c.arc(540, 800, 108, 0, U.TAU); c.fill(); c.strokeStyle = 'rgba(242,210,122,0.6)'; c.lineWidth = 3; c.stroke(); c.restore(); }   // 底盘挡住连线，字才清楚
  drawGlyph(c, A.chong, 540, 800, ck.s, ck.a * a, 0.9);
}
/* ============================== S3 水火相激 12.0–16.8（第 20–28 拍，高潮） ============================== */
/* 水浪：三层浪头向右卷（贝塞尔），底边收圆；浪尖甩出水珠（解析抛体，循环） */
function drawWave(c, x, y, w, h, t, a) {
  if (a <= 0.003 || h < 2) return;
  c.save(); c.globalAlpha *= a; glow(c, x, y - h * 0.4, w * 0.8, '#3F86CE', 0.4);
  [['#1F4F8C', 1, 0, -0.1], ['#3F86CE', 0.76, 1.3, 0.02], ['#9CCBF5', 0.48, 2.4, 0.1]].forEach(([col, k, ph, dx]) => {
    const b = Math.sin(t * 2.6 + ph), hh = h * k * (1 + 0.06 * b), ww = w * (0.55 + 0.45 * k), x0 = x + dx * w - ww / 2, x1 = x0 + ww, px = x0 + ww * (0.66 + 0.04 * b), py = y - hh;
    c.fillStyle = col; c.beginPath(); c.moveTo(x0, y);
    c.bezierCurveTo(x0 + ww * 0.25, y - hh * 0.1, x0 + ww * 0.28, py, px, py);                             // 浪背
    c.bezierCurveTo(px + ww * 0.24, py + hh * 0.02, px + ww * 0.26, py + hh * 0.4, px + ww * 0.08, py + hh * 0.42);   // 浪头下卷
    c.bezierCurveTo(px + ww * 0.14, py + hh * 0.24, px - ww * 0.04, py + hh * 0.2, px - ww * 0.06, py + hh * 0.42);
    c.bezierCurveTo(px - ww * 0.08, y - hh * 0.2, x1 - ww * 0.1, y - hh * 0.08, x1, y);
    c.quadraticCurveTo(x, y + 26 * k, x0, y); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(226,242,255,0.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + ww * 0.24, y - hh * 0.45); c.bezierCurveTo(x0 + ww * 0.34, py + hh * 0.1, x0 + ww * 0.5, py + 5, px, py + 5); c.stroke();
  });
  for (let i = 0; i < 12; i++) {
    const per = 0.9 + U.hash(i) * 0.5, u = ((t + U.hash(i + 5) * per) % per), vx0 = 40 + U.hash(i + 9) * 130, vy0 = 170 + U.hash(i + 3) * 170;
    c.globalAlpha = a * (1 - u / per); c.fillStyle = '#CFE8FF'; c.beginPath(); c.arc(x + w * 0.08 + vx0 * u, y - h * 0.95 - vy0 * u + 330 * u * u, 2.5 + U.hash(i + 2) * 4, 0, U.TAU); c.fill();
  }
  c.restore();
}
function S3(c, t) {
  if (t < T.s3 - 0.1 || t > T.s4 + 0.4) return;
  const a = U.ss(T.s3 - 0.05, T.s3 + 0.3, t) * (1 - U.ss(T.s4 - 0.3, T.s4 + 0.1, t)), lv = pw(FIRE, t);
  drawWave(c, 300, 1010, 380, 300 * U.eout(U.inv(T.water, T.water + 0.6, t)) * (t > T.res ? 1.12 : 1), t, a);
  drawFlame(c, 780, 1010, 280, 360 * lv, t, 5, a, { n: 7, embers: 14 });
  drawSeal(c, A.sWater, 300, 560, t, T.water + 0.3, { a, rot: -0.04 }); drawSeal(c, A.sFire, 780, 560, t, T.fire + 0.3, { a, rot: 0.04 });
  ring(c, 540, 1200, t, T.res, 0.6, 60, 620, '#F2D27A', 14); drawSparks(c, t, A.resBurst, 1300, '#FFFFFF', '#9CCBF5', '#FF8A3D');
  const rk = stampK(t, T.res, 1.6); drawGlyph(c, A.res, 540, 1200, rk.s, rk.a * a, 0.9);
}
/* ============================== S4 理性看待 16.8–21.0（第 28–35 拍） ============================== */
function S4(c, t) {
  if (t < T.s4 - 0.1 || t > T.s5 + 0.3) return;
  const a = U.ss(T.s4 - 0.05, T.s4 + 0.4, t) * (1 - U.ss(T.s5 - 0.3, T.s5 + 0.1, t));
  bagua(c, t, a, 540, 820);
  card(c, 540, 740, '冲 ≠ 坏事', U.inv(T.c1, T.c1 + 0.4, t), a, CARD_COOL);
  card(c, 540, 880, '变动来时 · 提前准备', U.inv(T.c2, T.c2 + 0.4, t), a, CARD_WARM);
}
/* ============================== S5 落版 21.0–24.0（第 35–40 拍） ============================== */
function S5(c, t) {
  if (t < T.s5 - 0.1) return;
  const a = U.ss(T.s5, T.s5 + 0.5, t), s = Math.min(1, 860 / A.endA.bw);
  glow(c, 540, 760, 520, '#D9B46A', 0.12 * a);
  drawGlyph(c, A.endA, 540, 700, s * U.lerp(1.06, 1, U.eout(U.inv(T.s5, T.s5 + 0.8, t))), a, 0.9);
  sweepGlyph(c, A.endA, 540, 700, s, U.inv(T.s5 + 0.5, T.s5 + 1.3, t), 0.8 * a);
  label(c, CONFIG.seriesName, 540, 820, 44, '#E9D3A0', U.ss(T.s5 + 0.3, T.s5 + 0.7, t));
  label(c, '关注 · 评论区一起验证补充', 540, 895, 34, '#CDBF9F', U.ss(T.s5 + 0.4, T.s5 + 0.8, t));
  drawSeal(c, A.round, 540, 1070, t, T.s5 + 0.6); drawGlyph(c, A.chongS, 540, 1072, 1, U.ss(T.s5 + 0.6, T.s5 + 0.75, t));
}
