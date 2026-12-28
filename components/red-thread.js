
/* ============================== 组件 · 红线 / 丝线 ==============================
 * drawThread(c, t, x0, y0, x1, y1, { sag, a, w, col, k, snap })
 *   sag 下垂 px(60) · w 线宽(3) · k 绘制进度 0–1 · snap 断开后经过的秒数（>0 时从中间断开并回弹下垂） */
function drawThread(c, t, x0, y0, x1, y1, o = {}) {
  const { sag = 60, a = 1, w = 3, col = '#E8402A', k = 1, snap = 0 } = o; if (a <= 0.003 || k <= 0) return;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag * (1 + 0.08 * Math.sin(t * 5)), path = new Path2D();
  if (snap > 0) {
    const e = 1 - U.spring(snap, 3.2, 9);   // 解析式阻尼回弹
    for (const [ax, ay, sd] of [[x0, y0, 1], [x1, y1, -1]]) {
      const L = Math.abs(x1 - x0) / 2, ex = U.lerp(mx, ax + sd * L * 0.12, e), ey = U.lerp(my, ay + L * 0.9, e);
      path.moveTo(ax, ay); path.quadraticCurveTo(U.lerp((ax + mx) / 2, ax + sd * L * 0.3, e), U.lerp((ay + my) / 2, ay + L * 0.35, e), ex, ey);
    }
  } else {
    const n = 40; path.moveTo(x0, y0);
    for (let i = 1; i <= n; i++) { const u = i / n * U.clamp(k); path.lineTo(U.q2(x0, mx, x1, u), U.q2(y0, my + sag, y1, u)); }
  }
  c.save(); c.globalAlpha *= a; c.lineCap = 'round';
  c.globalCompositeOperation = 'lighter'; c.strokeStyle = U.rgba(col, 0.3); c.lineWidth = w * 4; c.stroke(path);
  c.globalCompositeOperation = 'source-over'; c.strokeStyle = col; c.lineWidth = w; c.stroke(path); c.restore();
}
