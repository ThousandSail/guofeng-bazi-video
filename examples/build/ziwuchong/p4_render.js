
/* ============================== 常驻元素 / 字幕 / 横屏两翼 / 后期 ============================== */
function topTitle(c, t) {
  const a = U.win(t, T.s2, T.s5, 0.6, 0.4); if (a <= 0) return;
  c.save(); c.globalAlpha *= a * 0.92; c.font = FS(40, 700); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#E8E4DA'; c.fillText(CONFIG.topTitle, 540, 280);
  const tw = c.measureText(CONFIG.topTitle).width, g = c.createLinearGradient(540 - tw / 2, 0, 540 + tw / 2, 0);
  g.addColorStop(0, 'rgba(226,182,92,0)'); g.addColorStop(0.3, 'rgba(226,182,92,0.85)'); g.addColorStop(0.7, 'rgba(94,196,224,0.85)'); g.addColorStop(1, 'rgba(94,196,224,0)');
  c.fillStyle = g; c.fillRect(540 - tw / 2, 312, tw, 2); c.restore();
}
function disclaimer(c) {
  c.save(); c.globalAlpha *= 0.42; c.font = FS(24, 400); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#CFC8B8'; c.fillText(CONFIG.disclaimer, 540, 1500); c.restore();
}
function drawSubs(c, t) {
  for (const s of CONFIG.subs) {
    if (t < s[0] || t >= s[1]) continue;
    const al = Math.min(U.clamp((t - s[0]) / 0.12), U.clamp((s[1] - t) / 0.1)), dy = (1 - U.eout(U.clamp((t - s[0]) / 0.25))) * 10;
    c.save(); c.globalAlpha *= al; c.font = FS(CONFIG.sub.size, 700); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const y = CONFIG.sub.y + dy, tw = c.measureText(s[2]).width;
    const g = c.createLinearGradient(540 - tw / 2 - 80, 0, 540 + tw / 2 + 80, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.18, 'rgba(0,0,0,0.42)'); g.addColorStop(0.82, 'rgba(0,0,0,0.42)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(540 - tw / 2 - 80, y - 62, tw + 160, 84);
    c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = 'rgba(0,0,0,0.88)'; c.strokeText(s[2], 540, y);
    c.fillStyle = '#F6F3EC'; c.fillText(s[2], 540, y);
    c.restore();
  }
}
/* 横屏两翼的竖排小字：左翼系列名，右翼当前场景名（只在有两翼时出现；竖屏不画）。CONFIG.frame.wingDeco 关闭 */
function vText(c, text, x, yc, px, col, a) {
  if (a <= 0.003) return;
  const chars = [...text.replace(/\s/g, '')], gap = px * 1.32, y0 = yc - (chars.length - 1) * gap / 2;
  c.save(); c.globalAlpha *= a; c.font = FB(px); c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle';
  chars.forEach((ch, i) => c.fillText(ch === '·' ? '・' : ch, x, y0 + i * gap));
  const lg = c.createLinearGradient(0, y0 - gap, 0, y0 + chars.length * gap);
  lg.addColorStop(0, U.rgba('#D9B46A', 0)); lg.addColorStop(0.5, U.rgba('#D9B46A', 0.45)); lg.addColorStop(1, U.rgba('#D9B46A', 0));
  c.fillStyle = lg; c.fillRect(x - px * 0.9, y0 - gap, 1.5, chars.length * gap + gap); c.fillRect(x + px * 0.9, y0 - gap, 1.5, chars.length * gap + gap);
  c.restore();
}
function wings(c, t) {
  if (!CONFIG.frame.wingDeco) return;
  const a = U.ss(0.8, 1.8, t) * (1 - U.ss(T.fade, DUR, t)); if (a <= 0.003) return;
  if (wingL()) vText(c, CONFIG.seriesName, V.x0 * 0.5, 885, 44, '#D9B46A', 0.34 * a);
  if (wingR()) for (const s of CONFIG.scenes) {
    const k = U.win(t, s.t0, s.t1, 0.5, 0.5);
    if (k > 0.003) vText(c, s.name, (W + V.x1) * 0.5, 885, 40, '#CFC8B8', 0.3 * a * k);
  }
}
/* 闪白 / 结尾压黑：一律铺满 V */
function overlays(c, t) {
  const fl = [
    [0.8 * tri(t, T.clash - 0.02, T.clash + 0.02, T.clash + 0.2), '255,246,236'],
    [0.45 * tri(t, T.res - 0.02, T.res + 0.02, T.res + 0.3), '255,226,200']
  ];
  for (const [a, rgb] of fl) if (a > 0.003) fillV(c, 'rgba(' + rgb + ',' + a + ')');
  const fb = U.ss(T.fade, DUR, t); if (fb > 0) fillV(c, 'rgba(0,0,0,' + fb + ')');
}
/* 暗角拉伸到 V；颗粒按 V 平铺 */
function post(c, t) {
  c.drawImage(A.vig, V.x0, V.y0, V.w, V.h);
  if (!Q.hi) return;
  const f = Math.floor(t * 24), i = ((f % 3) + 3) % 3, ox = Math.floor(U.hash(f) * 256), oy = Math.floor(U.hash(f + 7.7) * 256);
  c.save(); c.globalAlpha = 0.06; c.globalCompositeOperation = 'overlay'; c.translate(V.x0 - ox, V.y0 - oy);
  c.fillStyle = patFor(c, 'grain' + i, A.grain[i]); c.fillRect(0, 0, V.w + 256, V.h + 256); c.restore();
}

/* ============================== 渲染总入口：纯函数 render(c, t, o) ==============================
 * 调用方先把 c 的变换设成「设计坐标 → 画布像素」（见 applyLayout），o.L 为该画布的布局（默认当前显示布局）。
 * o.noSubs = true 时不画字幕（封面）。 */
function render(c, t, o = {}) {
  t = U.clamp(t, 0, DUR);
  const keepV = V; V = (o.L || FRM).V;
  c.save();
  BG(c, t);
  const sh = shakeAt(t);
  c.save(); c.translate(sh[0], sh[1]);
  drawStage(c, t);
  S1(c, t); S2(c, t); S3(c, t); S4(c, t); S5(c, t);
  c.restore();
  inkWipe(c, t, T.wipe, 0.8);
  wings(c, t);
  topTitle(c, t); disclaimer(c);
  if (!o.noSubs && UIState.subs) drawSubs(c, t);
  overlays(c, t); post(c, t);
  c.restore();
  V = keepV;
}
