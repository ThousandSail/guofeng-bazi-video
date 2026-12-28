
/* ============================== 背景：夜墨渐变 + 浮尘 + 宣纸纹（铺满 V） ============================== */
// [时间, 中心色, 边缘色, 浮尘亮度, 宣纸纹理强度] —— 【每集改】按场景调色
const BGK = [
  [0.0, '#000000', '#000000', 0, 0.0], [0.2, '#000000', '#000000', 0, 0.0],
  [0.8, '#121826', '#030407', 0.6, 0.03], [11.6, '#101624', '#030407', 0.6, 0.03],
  [12.4, '#1C1418', '#050406', 0.8, 0.03], [16.6, '#1C1418', '#050406', 0.8, 0.03],
  [17.2, '#1E170C', '#060504', 0.5, 0.05], [24.0, '#1E170C', '#060504', 0.5, 0.05]
];
function bgAt(t) {
  let i = 0; while (i < BGK.length - 2 && t > BGK[i + 1][0]) i++;
  const a = BGK[i], b = BGK[i + 1], k = U.inv(a[0], b[0], t);
  return { c: U.mixc(a[1], b[1], k), e: U.mixc(a[2], b[2], k), d: U.lerp(a[3], b[3], k), p: U.lerp(a[4], b[4], k) };
}
function BG(c, t) {
  const q = bgAt(t);
  // 径向渐变的半径按 V 的对角线取，横屏两翼也有自然的明暗过渡
  const R = Math.hypot(V.w, V.h) * 0.62;
  const g = c.createRadialGradient(540, 820, 40, 540, 900, R);
  g.addColorStop(0, q.c); g.addColorStop(1, q.e); fillV(c, g);
  if (q.d > 0.003 && Q.hi) {   // 浮尘：归一化坐标缓慢上浮（纯函数），数量按可见面积缩放
    c.save(); const n = Math.min(A.dust.length, vCount(60));
    for (let i = 0; i < n; i++) {
      const s = A.dust[i], v = ((s.v - t * s.vy) % 1 + 1) % 1, k = 0.5 + 0.5 * Math.sin(t * s.f * 2 + s.ph);
      const x = vx(s.u) + Math.sin(t * s.f + s.ph) * 14, y = vy(v);
      c.globalAlpha = s.a * q.d * (0.5 + 0.5 * k); c.fillStyle = '#E6DCCB'; c.fillRect(x, y, s.s, s.s);
    }
    c.restore();
  }
  if (q.p > 0.003) { c.save(); c.globalAlpha = q.p; fillV(c, patFor(c, 'paper', A.paper)); c.restore(); }
}

/* ============================== 舞台：一水一火（铺满 V） ==============================
 * 左半冷光、右半暖光，中间一条地平线；水面波纹从 V.x0 画到 V.x1。 */
const STAGE_A = [[0, 0], [0.2, 0], [1.0, 0.8], [4.6, 0.8], [5.2, 0.4], [11.8, 0.4], [12.3, 1], [16.6, 1], [17.2, 0.5], [24, 0.5]];
const HORIZON = 1180;
function drawStage(c, t) {
  const a = pw(STAGE_A, t); if (a <= 0.003) return;
  c.save(); c.globalAlpha *= a;
  glow(c, V.x0 + V.w * 0.2, 900, V.w * 0.42, '#2F6FB0', 0.3); glow(c, V.x1 - V.w * 0.2, 900, V.w * 0.42, '#C8502A', 0.3);
  c.drawImage(A.mount, BLEED.x0, HORIZON - 180);
  const g = c.createLinearGradient(0, HORIZON, 0, V.y1); g.addColorStop(0, 'rgba(16,22,34,0.95)'); g.addColorStop(1, 'rgba(5,6,9,1)');
  c.fillStyle = g; c.fillRect(V.x0 - 20, HORIZON, V.w + 40, V.y1 - HORIZON + 20);
  c.lineWidth = 2;
  for (let j = 0; j < 9; j++) {
    const y = HORIZON + 14 + j * j * 4.2, lg = c.createLinearGradient(V.x0, 0, V.x1, 0);
    lg.addColorStop(0, 'rgba(110,170,235,0.32)'); lg.addColorStop(0.5, 'rgba(200,190,170,0.14)'); lg.addColorStop(1, 'rgba(240,130,70,0.32)');
    c.strokeStyle = lg; c.beginPath();
    for (let x = V.x0; x <= V.x1 + 16; x += 16) { const yy = y + Math.sin(x * 0.014 + t * (1.4 + j * 0.1) + j * 1.7) * (2 + j * 0.7); x === V.x0 ? c.moveTo(x, yy) : c.lineTo(x, yy); }
    c.stroke();
  }
  c.restore();
}

/* ============================== 震屏 ============================== */
const SHAKES = [[T.clash, 13, 0.2], [T.res, 10, 0.22]];   // [时刻, 最大位移 px, 时长 s]
function shakeAt(t) {
  let x = 0, y = 0;
  for (const s of SHAKES) {
    const u = (t - s[0]) / s[2]; if (u < 0 || u > 1) continue;
    const e = s[1] * (1 - u) * (1 - u);
    x += (U.noise(t * 55, s[0]) - 0.5) * 2 * e; y += (U.noise(t * 55, s[0] + 9.1) - 0.5) * 2 * e;
  }
  return [x, y];
}

/* ============================== 通用 FX / 小部件 ============================== */
function tri(t, a, m, b) { if (t <= a || t >= b) return 0; return t < m ? (t - a) / (m - a) : 1 - (t - m) / (b - m); }
function label(c, text, x, y, px, col, a, o = {}) {
  if (a <= 0.003) return;
  c.save(); c.globalAlpha *= a; c.font = o.font || FS(px, 700); c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = o.sw === undefined ? 6 : o.sw; c.strokeStyle = o.sc || 'rgba(0,0,0,0.75)'; if (c.lineWidth > 0) c.strokeText(text, x, y);
  c.fillStyle = col; c.fillText(text, x, y); c.restore();
}
/* 多色一行字：segs = [[文本, 颜色], ...]，整体水平居中 */
function richLine(c, segs, x, y, px, a) {
  if (a <= 0.003) return;
  c.save(); c.globalAlpha *= a; c.font = FS(px, 700); c.textBaseline = 'middle'; c.textAlign = 'left';
  const ws = segs.map(s => c.measureText(s[0]).width), tw = ws.reduce((p, q) => p + q, 0);
  let xx = x - tw / 2; c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,0.8)';
  segs.forEach((s, i) => { c.strokeText(s[0], xx, y); c.fillStyle = s[1]; c.fillText(s[0], xx, y); xx += ws[i]; });
  c.restore();
}
/* 宣纸底 / 深底小标签（弹出缩放 k：0→1） */
function tag(c, text, x, y, px, line, k, a = 1, dark = false) {
  if (k <= 0 || a <= 0.003) return;
  const s = U.back(U.clamp(k), 2.2);
  c.save(); c.globalAlpha *= a * U.clamp(k * 2.5); c.translate(x, y); c.scale(s, s); c.font = FS(px, 700);
  const w = c.measureText(text).width + px * 1.1, h = px * 1.62;
  c.beginPath(); rrPath(c, -w / 2, -h / 2, w, h, 5); c.fillStyle = dark ? 'rgba(14,16,22,0.88)' : 'rgba(239,230,210,0.94)'; c.fill();
  c.lineWidth = 2.5; c.strokeStyle = line; c.stroke();
  c.fillStyle = dark ? '#F2EEE6' : '#2A1A10'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 2);
  c.restore();
}
/* 信息卡（暖金 / 冷青两种样式） */
const CARD_WARM = { font: FS(42, 700), padX: 40, h: 80, bg: 'rgba(24,17,8,0.84)', line: 'rgba(217,180,106,0.6)', accent: '#F2D99A', color: '#F2DFB0' };
const CARD_COOL = { font: FS(42, 700), padX: 40, h: 80, bg: 'rgba(8,16,22,0.84)', line: 'rgba(94,196,224,0.55)', accent: '#9FE3F5', color: '#E2F4F8' };
function card(c, x, y, text, k, a, st) {
  if (k <= 0 || a <= 0.003) return;
  const e = U.eout(U.clamp(k));
  c.save(); c.globalAlpha *= a * U.clamp(k * 1.6); c.font = st.font;
  const w = Math.max(600, c.measureText(text).width + st.padX * 2), h = st.h;
  c.translate(x, y + (1 - e) * 18);
  c.beginPath(); rrPath(c, -w / 2, -h / 2, w, h, 6); c.fillStyle = st.bg; c.fill(); c.lineWidth = 1.5; c.strokeStyle = st.line; c.stroke();
  const q = 14; c.strokeStyle = st.accent; c.lineWidth = 2.5; c.beginPath();
  c.moveTo(-w / 2, -h / 2 + q); c.lineTo(-w / 2, -h / 2); c.lineTo(-w / 2 + q, -h / 2);
  c.moveTo(w / 2 - q, h / 2); c.lineTo(w / 2, h / 2); c.lineTo(w / 2, h / 2 - q); c.stroke();
  c.fillStyle = st.color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 2);
  c.restore();
}
/* 冲击波圆环 */
function ring(c, x, y, t, t0, dur, r0, r1, col, w0) {
  const k = U.inv(t0, t0 + dur, t); if (k <= 0 || k >= 1) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= (1 - k) * 0.85;
  c.strokeStyle = col; c.lineWidth = w0 * (1 - k) + 1; c.beginPath(); c.arc(x, y, U.lerp(r0, r1, U.eout(k)), 0, U.TAU); c.stroke(); c.restore();
}
/* 盖印 / 盖字：缩放 s0→1（0.18s）+ 落地后轻弹 */
function stampK(t, t0, s0 = 1.4) {
  const k = U.inv(t0, t0 + 0.18, t);
  if (t < t0) return { s: s0, a: 0 };
  return { s: k < 1 ? U.lerp(s0, 1, U.ein(k)) : 1 + 0.03 * U.spring(t - t0 - 0.18, 9, 26) * (t - t0 < 0.8 ? 1 : 0), a: U.clamp(k * 3) };
}
/* 刀光：一道斜线快速划过后消散 */
function bladeLight(c, t, t0, x0, y0, x1, y1, col = '#FFF2E6', glowCol = '#E2B65C') {
  const k = U.inv(t0, t0 + 0.12, t), f = 1 - U.inv(t0 + 0.12, t0 + 0.55, t);
  if (k <= 0 || f <= 0) return;
  const xe = U.lerp(x0, x1, U.eout(k)), ye = U.lerp(y0, y1, U.eout(k));
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  c.globalAlpha *= f; c.strokeStyle = U.rgba(glowCol, 0.5); c.lineWidth = 26; c.beginPath(); c.moveTo(x0, y0); c.lineTo(xe, ye); c.stroke();
  c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(xe, ye); c.stroke();
  c.restore();
  glow(c, xe, ye, 90, glowCol, 0.8 * f);
}
/* 水墨横扫转场：t0 起 dur 秒，正中时刻整屏被墨覆盖 —— 起止点与高度都按 V */
function inkWipe(c, t, t0, dur) {
  const k = U.inv(t0, t0 + dur, t); if (k <= 0 || k >= 1) return;
  const sy = V.h / A.wipe.height, ww = A.wipe.width * Math.max(1, V.w / W * 0.8);
  const x = U.lerp(V.x0 - ww, V.x1, U.eio(k));
  c.drawImage(A.wipe, x, V.y0, ww, A.wipe.height * sy);
}
/* 先天八卦纹（极淡、缓慢旋转） */
const BAGUA = [[1, 1, 1], [0, 1, 1], [0, 1, 0], [0, 0, 1], [0, 0, 0], [1, 0, 0], [1, 0, 1], [1, 1, 0]];
function bagua(c, t, a, cx, cy, col = '#D9B46A') {
  if (a <= 0.003) return;
  c.save(); c.globalAlpha *= 0.08 * a; c.translate(cx, cy); c.rotate(t * 0.05);
  c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 1.5;
  for (const r of [250, 400, 430]) { c.beginPath(); c.arc(0, 0, r, 0, U.TAU); c.stroke(); }
  c.beginPath(); for (let k = 0; k < 24; k++) { const th = k * 15 * U.D; c.moveTo(Math.cos(th) * 400, Math.sin(th) * 400); c.lineTo(Math.cos(th) * 430, Math.sin(th) * 430); } c.stroke();
  BAGUA.forEach((yao, k) => {
    c.save(); c.rotate((-90 + k * 45) * U.D + Math.PI / 2);
    yao.forEach((v, j) => {
      const r = 290 + j * 26, hw = 56, hh = 9;
      if (v) c.fillRect(-hw, -r - hh / 2, hw * 2, hh); else { c.fillRect(-hw, -r - hh / 2, hw - 10, hh); c.fillRect(10, -r - hh / 2, hw - 10, hh); }
    });
    c.restore();
  });
  c.restore();
}
