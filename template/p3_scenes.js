
/* ============================== S1 开场钩子 0.0–4.8（第 0–8 拍） ==============================
 * 示例：刀光 → 大字「象」盖下（火花 + 冲击环 + 震屏）→ 朱砂印「取象」→ 标题。t = 2.0 为封面帧。 */
function S1(c, t) {
  if (t > T.s2 + 0.3) return;
  const out = 1 - U.ss(T.wipe, T.wipe + 0.4, t);
  bladeLight(c, t, T.slash, 900, 430, 180, 1250);
  // 大字「象」：0.6 盖下，之后极缓慢放大；1.6 高光扫过
  const k = stampK(t, T.glyph, 1.32), drift = 1 + 0.02 * U.inv(T.glyph, T.s2, t);
  glow(c, 540, 860, 520, '#E2B65C', 0.16 * k.a * out);
  drawGlyph(c, A.big, 540, 860, k.s * drift, k.a * out, 0.85);
  sweepGlyph(c, A.big, 540, 860, k.s * drift, U.inv(1.6, 2.5, t), 0.8 * out);
  ring(c, 540, 860, t, T.glyph, 0.7, 120, 560, '#F2D27A', 10);
  drawSparks(c, t, A.s1Burst, 1400, '#FFFFFF', '#F2D27A', '#E2B65C');
  // 朱砂印「取象」
  const sk = stampK(t, T.seal, 1.5);
  if (sk.a > 0.003) {
    c.save(); c.globalAlpha *= sk.a * out; c.translate(760, 1140); c.rotate(-0.06); c.scale(sk.s, sk.s);
    c.drawImage(A.sealQX, -110, -55); c.restore();
  }
  // 标题
  const tk = U.eout(U.inv(T.title, T.title + 0.5, t));
  drawGlyph(c, A.t1, 540, 400 - (1 - tk) * 30, U.lerp(1.2, 1, tk), tk * out, 0.7);
}

/* ============================== S2 三张取象卡 4.8–9.6（第 8–16 拍） ==============================
 * 示例：卡片按节拍弹出；一道光从画外（V 左缘之外）掠过到画外（V 右缘之外）—— 演示「画外入场用 V」。 */
const CARDS = [['金 → 刀刃 · 器械', CARD_COOL], ['火 → 燃烧 · 电', CARD_WARM], ['驿马 → 奔走 · 车', CARD_WARM]];
function S2(c, t) {
  if (t < T.s2 - 0.2 || t > T.s3 + 0.3) return;
  const a = U.ss(T.s2 - 0.1, T.s2 + 0.4, t) * (1 - U.ss(T.s3 - 0.3, T.s3 + 0.1, t));
  bagua(c, t, a, 540, 880);
  CARDS.forEach((q, i) => card(c, 540, 760 + i * 120, q[0], U.inv(T.cards[i], T.cards[i] + 0.35, t), a, q[1]));
  // 掠过的流光：从 V 左缘外到 V 右缘外，时长固定，所以横屏时速度更快、路径更长，但永远「从画外来、到画外去」
  const k = U.inv(T.cards[2], T.cards[2] + 0.9, t);
  if (k > 0 && k < 1) {
    const x = U.lerp(V.x0 - 140, V.x1 + 140, U.eio(k)), y = 1080;
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(x - 360, 0, x, 0); g.addColorStop(0, 'rgba(242,184,75,0)'); g.addColorStop(1, 'rgba(242,184,75,0.7)');
    c.fillStyle = g; c.fillRect(x - 360, y - 3, 360, 6); c.restore();
    glow(c, x, y, 70, '#F2B84B', 0.9 * a);
  }
  // 结论大字盖下
  const rk = stampK(t, T.res, 1.4);
  drawGlyph(c, A.res, 540, 1210, rk.s, rk.a * a, 0.9);
}

/* ============================== S3 落版 9.6–12.0（第 16–20 拍） ============================== */
function S3(c, t) {
  if (t < T.s3 - 0.1) return;
  const a = U.ss(T.s3, T.s3 + 0.6, t);
  glow(c, 540, 800, 520, '#D9B46A', 0.12 * a);
  const s = Math.min(1, 860 / A.endA.bw);
  drawGlyph(c, A.endA, 540, 760, s * U.lerp(1.06, 1, U.eout(U.inv(T.s3, T.s3 + 0.9, t))), a, 0.9);
  sweepGlyph(c, A.endA, 540, 760, s, U.inv(T.s3 + 0.6, T.s3 + 1.5, t), 0.8 * a);
  const b = U.ss(T.s3 + 0.35, T.s3 + 0.95, t);
  if (b > 0.003) {
    c.save(); c.globalAlpha *= b; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = FS(44, 700); c.fillStyle = '#E9D3A0'; c.fillText(CONFIG.seriesName, 540, 880);
    const tw = c.measureText(CONFIG.seriesName).width;
    for (const sd of [-1, 1]) {
      const x0 = 540 + sd * (tw / 2 + 24), x1 = 540 + sd * (tw / 2 + 150), g = c.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, 'rgba(217,180,106,0.8)'); g.addColorStop(1, 'rgba(217,180,106,0)'); c.fillStyle = g; c.fillRect(Math.min(x0, x1), 879, Math.abs(x1 - x0), 2);
    }
    c.font = FS(36, 600); c.fillStyle = '#CDBF9F'; c.fillText('关注 · 评论区一起验证补充', 540, 960);
    c.restore();
  }
  const sk = stampK(t, T.s3 + 0.6, 1.4);
  if (sk.a > 0.003) { c.save(); c.globalAlpha *= sk.a * a; c.translate(540, 1100); c.scale(sk.s, sk.s); c.drawImage(A.sealQX, -110, -55); c.restore(); }
}
