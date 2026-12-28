
/* ============================== 组件 · 卷轴横幅 ==============================
 * A.build() 里：A.scroll = makeScroll(560, 110, '第一象', '标题', '#E2B65C')
 * 场景里：drawScroll(c, A.scroll, 540, 420, k, a)，k 为展开进度 0–1（从中间向两侧） */
function makeScroll(w, h, no, head, col) {
  const c = mkCanvas(w, h), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#F4ECDA'); gr.addColorStop(0.5, '#EDE3CC'); gr.addColorStop(1, '#DCCFB2');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.globalAlpha = 0.5; g.fillStyle = g.createPattern(A.paper, 'repeat'); g.fillRect(0, 0, w, h); g.globalAlpha = 1;
  g.strokeStyle = 'rgba(120,80,40,0.45)'; g.lineWidth = 2; g.strokeRect(10, 10, w - 20, h - 20);
  g.strokeStyle = U.rgba(col, 0.8); g.lineWidth = 3; g.beginPath(); g.moveTo(14, 6); g.lineTo(w - 14, 6); g.moveTo(14, h - 6); g.lineTo(w - 14, h - 6); g.stroke();
  g.font = FB(50); g.textBaseline = 'middle';
  const t1 = no + ' · ', w1 = g.measureText(t1).width, w2 = g.measureText(head).width, x0 = (w - w1 - w2) / 2;
  g.fillStyle = U.shade(col, -0.32); g.textAlign = 'left'; g.fillText(t1, x0, h / 2 + 3);
  g.fillStyle = '#2A1A10'; g.fillText(head, x0 + w1, h / 2 + 3);
  return c;
}
function drawScroll(c, tex, x, y, k, a = 1) {
  const e = U.eout(U.clamp(k)); if (!tex || e <= 0 || a <= 0.003) return;
  const w = tex.width, h = tex.height, vw = Math.max(1, w * e);
  c.save(); c.globalAlpha *= a;
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x - vw / 2 + 6, y - h / 2 + 8, vw, h);
  c.drawImage(tex, (w - vw) / 2, 0, vw, h, x - vw / 2, y - h / 2, vw, h);
  for (const sd of [-1, 1]) {   // 两端木轴
    const rx = x + sd * (vw / 2 + 6), gr = c.createLinearGradient(rx - 9, 0, rx + 9, 0);
    gr.addColorStop(0, '#2A160A'); gr.addColorStop(0.5, '#8A5E36'); gr.addColorStop(1, '#24130A');
    c.fillStyle = gr; c.fillRect(rx - 9, y - h / 2 - 14, 18, h + 28);
    c.fillStyle = '#D8AE58'; c.fillRect(rx - 11, y - h / 2 - 18, 22, 7); c.fillRect(rx - 11, y + h / 2 + 11, 22, 7);
  }
  c.restore();
}
