
/* ============================== Audio · Web Audio 程序化合成 ==============================
 * 《子午冲》配乐：
 * 调式：A 羽调五声（A C D E G）开场，落版转 C 宫；BPM 100（拍长 0.6s，全片 40 拍）。
 * 声部：低音铺底 / 琵琶·古筝（Karplus-Strong）/ 暖色 pad / 编钟 · 磬 / 太鼓 / 梆子 / 京剧锣鼓。
 * 结构：每次播放/跳转创建一个「会话」S：音乐、音效、混响三条子总线；音乐总线下另有一条「脉冲」子总线，
 *       PUMP 区间内每拍起点压低再恢复（侧链律动）；停止时整体淡出并断开，跳转后不残留尾音。
 * 所有声音来自 CUES 事件表，事件时间引用与画面共用的常量 T（不要手写第二份时间）。
 * ========================================================================================= */
const CUES = [];
function cue(t, type, p, len, sus) { CUES.push({ t: +t.toFixed(4), type, p: p || {}, len: len || 4, sus: !!sus }); }
const N = { G1: 31, A1: 33, C2: 36, A2: 45, C3: 48, D3: 50, E3: 52, G3: 55, A3: 57, C4: 60, D4: 62, E4: 64, G4: 67, A4: 69, C5: 72, D5: 74, E5: 76, G5: 79, A5: 81, C6: 84, D6: 86, E6: 88 };
const HZ = m => U.midi(m);
const PUMP = [20, 28];   // 例：[20, 80] = 第 20–80 拍做侧链律动
(function buildCues() {
  const strum = (t, notes, v = 0.2) => notes.forEach((m, i) => cue(t + i * 0.015, 'pluck', { m, v, dur: 1.4, wet: 0.35 }));

  // 低音铺底
  cue(0.2, 'drone', { f: 27.5, g: [[0.2, 0], [0.9, 0.1], [T.s3, 0.12], [T.s4, 0.08], [DUR, 0]], cut: [[0, 380], [T.clash, 900], [T.s2, 600], [T.res, 1100], [T.s4, 480], [DUR, 400]], pump: true }, DUR - 0.2, true);
  // S1 两字相向飞来 → 相撞
  cue(T.fly, 'riser', { dur: T.clash - T.fly, v: 0.22 });
  cue(T.clash, 'taiko', { v: 0.85, big: true, sfx: true }); cue(T.clash, 'impact', { v: 0.6 }); cue(T.clash, 'clang', { v: 0.15, f: 0.6 });
  strum(T.title, [N.A2, N.E3, N.A3], 0.24);
  [[4, N.A3], [4.5, N.C4], [5, N.D4], [6, N.E4], [7, N.D4]].forEach(q => cue(B(q[0]), 'pluck', { m: q[1], v: 0.2, dur: 1.2 }));
  cue(T.wipe, 'swish', { f0: 600, f1: 4200, dur: 0.45, v: 0.12 });
  // S2 埙动机；点亮一支一声梆子；连线 + 盖字
  cue(T.s2, 'pad', { notes: [N.A2, N.E3, N.A3, N.C4], g: 0.07, atk: 1, rel: 0.8, cut: 1100 }, T.s3 - T.s2, true);
  [[8.5, N.A3, 0.8], [10, N.C4, 0.5], [11, N.D4, 0.9], [13, N.E4, 1.2], [15.5, N.D4, 0.4], [16.5, N.C4, 0.4], [17.5, N.A3, 1.2]].forEach(q => cue(B(q[0]), 'xun', { m: q[1], dur: q[2], v: 0.1 }));
  cue(T.zi, 'bangzi', { v: 0.14 }); cue(T.wu, 'bangzi', { v: 0.14, f: 1.335 });
  cue(T.link, 'swish', { f0: 500, f1: 5000, dur: 0.5, v: 0.12 }); cue(T.link + 0.5, 'stamp', { v: 0.38 }); cue(T.link + 0.5, 'xiaoluo', { v: 0.15 });
  // S3 鼓组 + 高潮大锣
  for (let n = 20; n < 28; n++) { cue(B(n), 'taiko', { v: n % 4 === 0 ? 0.42 : 0.26 }); cue(B(n + 0.5), 'rim', { v: 0.1 }); }
  cue(T.water + 0.3, 'stamp', { v: 0.32 }); cue(T.fire + 0.3, 'stamp', { v: 0.32 }); cue(T.water, 'swish', { f0: 2400, f1: 500, dur: 0.6, v: 0.14 }); cue(T.fire, 'swish', { f0: 300, f1: 2600, dur: 0.6, v: 0.14 });
  [20, 21, 22, 22.5, 23, 25, 26, 27].forEach((n, i) => cue(B(n), 'pluck', { m: [N.A3, N.C4, N.D4, N.E4, N.G4, N.E4, N.D4, N.C4][i], v: 0.22, dur: 0.8 }));
  cue(T.res - 0.5, 'revcym', { dur: 0.5, v: 0.14 }); cue(T.res, 'daluo', { v: 0.5, sfx: true }); cue(T.res, 'nao', { v: 0.25, sfx: true }); cue(T.res, 'impact', { v: 0.55 });
  // S4–S5 鼓停，转 C 宫
  cue(T.s4, 'pad', { notes: [N.C3, N.G3, N.C4, N.E4], g: 0.13, atk: 0.8, rel: 1.4, cut: 1300 }, DUR - T.s4, true);
  cue(T.c1, 'bell', { f: HZ(N.C5), v: 0.07, dec: 3 }); cue(T.c2, 'bell', { f: HZ(N.E5), v: 0.07, dec: 3 });
  strum(T.s5, [N.C3, N.G3, N.C4, N.E4], 0.28); cue(T.s5, 'bz', { f: HZ(N.C5), v: 0.12, dec: 3 }); cue(T.s5 + 0.6, 'stamp', { v: 0.3 }); cue(22.4, 'harm', { m: N.C6, v: 0.08, dec: 1.6 });
  CUES.sort((a, b) => a.t - b.t);
})();

const AudioEngine = (() => {
  let ac = null, G = null, S = null, recDest = null, t0Ac = 0, t0Film = 0;

  /* —— 公共缓冲 —— */
  function noiseBuffer(ctx, sec, seed) {
    const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), r = U.rng(seed);
    for (let i = 0; i < n; i++) d[i] = r() * 2 - 1; return b;
  }
  function impulse(ctx, sec) {   // 混响脉冲：立体声噪声 × 指数衰减
    const sr = ctx.sampleRate, n = Math.floor(sr * sec), b = ctx.createBuffer(2, n, sr), pre = Math.floor(sr * 0.025);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch), r = U.rng(31 + ch * 17);
      for (let i = 0; i < n; i++) d[i] = i < pre ? 0 : (r() * 2 - 1) * Math.pow(1 - i / n, 2.6);
    }
    return b;
  }
  function curve(fn, n = 2048) { const c = new Float32Array(n); for (let i = 0; i < n; i++) c[i] = fn(i / (n - 1) * 2 - 1); return c; }
  /* Karplus-Strong 拨弦：按音高预计算，固定种子 */
  function ks(G, m) {
    if (G.ks[m]) return G.ks[m];
    const ctx = G.ctx, sr = ctx.sampleRate, f = U.midi(m), dur = m < 50 ? 3.6 : 3.0, n = Math.floor(sr * dur);
    const P = Math.max(2, Math.floor(sr / f - 0.5)), rate = f / (sr / (P + 0.5));
    const buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0), r = U.rng(m * 0.37 + 1);
    const line = new Float32Array(P); let lp = 0, mean = 0;
    for (let i = 0; i < P; i++) { lp += ((r() * 2 - 1) - lp) * 0.62; line[i] = lp; mean += lp; }
    mean /= P; for (let i = 0; i < P; i++) line[i] -= mean;
    const rho = m < 50 ? 0.9985 : 0.997;
    let idx = 0, peak = 0;
    for (let i = 0; i < n; i++) {
      const cur = line[idx], nx = line[(idx + 1) % P];
      line[idx] = (cur + nx) * 0.5 * rho; d[i] = cur; idx = (idx + 1) % P;
      const av = Math.abs(cur); if (av > peak) peak = av;
    }
    const k = peak > 0 ? 0.9 / peak : 1; for (let i = 0; i < n; i++) d[i] *= k;
    const fo = Math.floor(sr * 0.25); for (let i = 0; i < fo; i++) d[n - 1 - i] *= i / fo;
    return (G.ks[m] = { buf, rate });
  }

  /* —— 主图：音乐/音效 → 主总线 → 压缩 → 软限幅（峰值 ≤ -1dBFS）→ 输出 —— */
  function build(ctx) {
    const g = { ctx, ks: {} };
    g.music = ctx.createGain(); g.music.gain.value = CONFIG.mix.music;
    g.sfx = ctx.createGain(); g.sfx.gain.value = CONFIG.mix.sfx;
    g.master = ctx.createGain(); g.master.gain.value = CONFIG.mix.master;
    g.comp = ctx.createDynamicsCompressor();
    g.comp.threshold.value = -14; g.comp.knee.value = 10; g.comp.ratio.value = 6; g.comp.attack.value = 0.004; g.comp.release.value = 0.25;
    g.pre = ctx.createGain(); g.pre.gain.value = 0.5;
    g.clip = ctx.createWaveShaper(); g.clip.curve = curve(x => 0.89 * Math.tanh((x * 2) / 0.89)); g.clip.oversample = '2x';
    g.out = ctx.createGain(); g.out.gain.value = 1;
    g.music.connect(g.master); g.sfx.connect(g.master); g.master.connect(g.comp);
    g.comp.connect(g.pre); g.pre.connect(g.clip); g.clip.connect(g.out); g.out.connect(ctx.destination);
    g.noise = noiseBuffer(ctx, 2, 1234); g.ir = impulse(ctx, 2.6);
    g.soft = curve(x => Math.tanh(2.2 * x) / Math.tanh(2.2));
    g.drive = curve(x => Math.tanh(3.2 * x) / Math.tanh(3.2));
    return g;
  }

  /* —— 自动化：按影片时间给出折线，从当前时间点续接 —— */
  function automate(S, param, pts) {
    param.setValueAtTime(pw(pts, S.from), S.ac0);
    for (const q of pts) if (q[0] > S.from) param.linearRampToValueAtTime(q[1], S.at(q[0]));
  }
  function duckPts(v) {
    const iv = [];
    for (const s of CONFIG.subs) { const L = iv[iv.length - 1]; if (L && s[0] - L[1] < 0.35) L[1] = s[1]; else iv.push([s[0], s[1]]); }
    const pts = [[0, 1]];
    for (const q of iv) pts.push([q[0] - 0.15, 1], [q[0], v], [q[1], v], [q[1] + 0.15, 1]);
    return pts;
  }
  /* 脉冲子总线：PUMP = [起拍, 止拍] 内每拍起点压到 0.55，0.2s 内恢复（轻微侧链感）；PUMP = null 则不压 */
  function pumpPts() {
    const pts = [[0, 1]]; if (!PUMP) return pts;
    for (let n = PUMP[0]; n < PUMP[1]; n++) { const b = B(n); pts.push([b - 0.005, 1], [b + 0.012, 0.55], [b + 0.2, 1]); }
    return pts;
  }

  /* —— 节点工具 —— */
  const W8 = (S, t) => Math.max(S.ac0, S.at(t));
  function osc(S, type, f, w, end) { const o = S.ctx.createOscillator(); o.type = type; o.frequency.value = f; o.start(w); o.stop(end); S.nodes.push(o); return o; }
  function gn(S, v) { const g = S.ctx.createGain(); g.gain.value = v === undefined ? 1 : v; return g; }
  function nz(S, w, dur, seed) { const s = S.ctx.createBufferSource(); s.buffer = S.G.noise; s.loop = true; s.start(w, U.hash(seed || 0) * 1.8); s.stop(w + dur); S.nodes.push(s); return s; }
  function filt(S, type, f, q) { const b = S.ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q === undefined ? 0.7 : q; return b; }
  function pan(S, v) { if (!S.ctx.createStereoPanner) return gn(S, 1); const p = S.ctx.createStereoPanner(); p.pan.value = v || 0; return p; }
  function perc(g, w, peak, atk, dec) { g.gain.setValueAtTime(0.0001, w); g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), w + atk); g.gain.exponentialRampToValueAtTime(0.0001, w + atk + dec); }
  function envT(g, w, peak, atk, tc) { g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(peak, w + atk); g.gain.setTargetAtTime(0, w + atk, tc); }
  function send(S, node, bus, wet) { node.connect(bus); if (wet > 0) { const s = gn(S, wet); node.connect(s); s.connect(S.r); } }
  const mbus = (S, p) => (p && p.pump ? S.pm : S.m);

  /* —— 乐器与音效 —— */
  const INS = {
    /* ———— 音乐：铺底 / 和声 / 弹拨 / 吹管 ———— */
    drone(S, t, p, len) {   // 低音铺底：正弦根音 + 两路失谐锯齿 + 三角波五度，经缓慢 LFO 低通
      const w = W8(S, t), end = S.at(t + len) + 0.1, r = p.f || 27.5, out = gn(S, 0), lp = filt(S, 'lowpass', 500, 0.8);
      automate(S, out.gain, p.g); automate(S, lp.frequency, p.cut);
      const o1 = osc(S, 'sine', r * 2, w, end), g1 = gn(S, 0.5); o1.connect(g1); g1.connect(out);
      const g2 = gn(S, 0.16); [-7, 7].forEach(dt => { const o = osc(S, 'sawtooth', r * 2, w, end); o.detune.value = dt; o.connect(g2); }); g2.connect(lp);
      const o4 = osc(S, 'triangle', r * 3, w, end), g4 = gn(S, 0.1); o4.connect(g4); g4.connect(lp);
      lp.connect(out);
      const lfo = osc(S, 'sine', 0.09, w, end), lg = gn(S, 160); lfo.connect(lg); lg.connect(lp.frequency);
      send(S, out, mbus(S, p), 0.22);
    },
    pad(S, t, p, len) {
      const w = W8(S, t), end = S.at(t + len) + 0.1, out = gn(S, 0), lp = filt(S, 'lowpass', p.cut || 1800, 0.5);
      automate(S, out.gain, [[t, 0], [t + (p.atk || 1.5), p.g], [t + len - (p.rel || 2), p.g], [t + len, 0]]);
      lp.connect(out);
      for (const m of p.notes) for (const dt of [-6, 6]) { const o = osc(S, 'triangle', U.midi(m), w, end); o.detune.value = dt; const g = gn(S, 0.5 / p.notes.length); o.connect(g); g.connect(lp); }
      send(S, out, mbus(S, p), 0.45);
    },
    strings(S, t, p, len) {
      const w = W8(S, t), end = S.at(t + len) + 0.1, out = gn(S, 0), lp = filt(S, 'lowpass', p.cut || 1500, 0.6);
      automate(S, out.gain, [[t, 0], [t + (p.atk || 1), p.g], [t + len - (p.rel || 1.5), p.g], [t + len, 0]]);
      const lfo = osc(S, 'sine', 5, w, end), lg = gn(S, 5); lfo.connect(lg);
      for (const m of p.notes) for (const dt of [-8, 8]) { const o = osc(S, 'sawtooth', U.midi(m), w, end); o.detune.value = dt; lg.connect(o.detune); const g = gn(S, 0.42 / p.notes.length); o.connect(g); g.connect(lp); }
      lp.connect(out); send(S, out, S.m, 0.5);
    },
    pluck(S, t, p) {        // 琵琶 / 古筝（Karplus-Strong），slide < 0 为从下方滑上
      const w = W8(S, t), K = ks(S.G, p.m), src = S.ctx.createBufferSource(); src.buffer = K.buf;
      if (p.slide) { src.playbackRate.setValueAtTime(K.rate * Math.pow(2, p.slide / 12), w); src.playbackRate.linearRampToValueAtTime(K.rate, w + 0.14); }
      else src.playbackRate.value = K.rate;
      const g = gn(S, 0), hp = filt(S, 'highpass', 60, 0.7);
      g.gain.setValueAtTime(p.v === undefined ? 0.5 : p.v, w); g.gain.setTargetAtTime(0, w + (p.dur || 2.6), p.tc || 0.25);
      const stop = Math.min(w + K.buf.duration / K.rate, w + (p.dur || 2.6) + (p.tc || 0.25) * 8);
      src.connect(hp); hp.connect(g); src.start(w); src.stop(stop); S.nodes.push(src);
      send(S, g, S.m, p.wet === undefined ? 0.35 : p.wet);
    },
    harm(S, t, p) {         // 古琴泛音
      const w = W8(S, t), f = U.midi(p.m), dec = p.dec || 2.8, g = gn(S, 0), g2 = gn(S, 0.25);
      envT(g, w, p.v || 0.2, 0.008, dec / 4.5);
      const o1 = osc(S, 'sine', f, w, w + dec * 1.3), o2 = osc(S, 'sine', f * 2, w, w + dec * 1.3);
      o1.connect(g); o2.connect(g2); g2.connect(g); send(S, g, S.m, 0.5);
    },
    bz(S, t, p) {           // 编钟：FM（调制比 1.4，调制指数 3→0）+ 2.76 倍弱分音
      const w = W8(S, t), f = p.f || 783.99, dec = p.dec || 3, v = p.v || 0.15, end = w + dec * 1.3;
      const car = osc(S, 'sine', f, w, end), mod = osc(S, 'sine', f * 1.4, w, end), mg = gn(S, 0);
      mg.gain.setValueAtTime(f * 3, w); mg.gain.exponentialRampToValueAtTime(f * 0.03, w + Math.min(1.5, dec));
      mod.connect(mg); mg.connect(car.frequency);
      const g = gn(S, 0); envT(g, w, v, 0.002, dec / 4.5); car.connect(g);
      const o2 = osc(S, 'sine', f * 2.76, w, end), g2 = gn(S, 0); envT(g2, w, v * 0.25, 0.002, dec / 9); o2.connect(g2);
      send(S, g, S.m, 0.5); send(S, g2, S.m, 0.5);
    },
    bell(S, t, p) {         // 磬：几个非谐分音的长衰减正弦
      const w = W8(S, t), f = p.f || 783.99, dec = p.dec || 4, out = gn(S, 1);
      [1, 2.32, 4.25, 6.63].forEach((r, i) => { const o = osc(S, 'sine', f * r, w, w + dec * 1.4), g = gn(S, 0); envT(g, w, (p.v || 0.2) * [1, 0.5, 0.28, 0.14][i], 0.003, dec * [1, 0.7, 0.45, 0.3][i] / 4.5); o.connect(g); g.connect(out); });
      send(S, out, S.m, 0.6);
    },
    chime(S, t, p) {        // 风铃：五声音阶高音区的几只小铃，先后随机（固定种子）
      const w = W8(S, t), r = U.rng(p.seed || 1), n = p.n || 5, notes = [N.D6, N.F6, N.G6, N.A6, N.D6 + 12, N.F6 + 12];
      let x = w;
      for (let i = 0; i < n; i++) {
        const f = U.midi(notes[Math.floor(r() * notes.length)]), o = osc(S, 'sine', f, x, x + 1.6), o2 = osc(S, 'sine', f * 2.76, x, x + 0.8), g = gn(S, 0), g2 = gn(S, 0);
        envT(g, x, p.v || 0.05, 0.002, 0.3); envT(g2, x, (p.v || 0.05) * 0.3, 0.002, 0.12); o.connect(g); o2.connect(g2);
        send(S, g, S.m, 0.6); send(S, g2, S.m, 0.6); x += 0.06 + r() * 0.1;
      }
    },
    shimmer(S, t, p) {
      const w = W8(S, t), dec = p.dec || 3, out = gn(S, 1), trem = osc(S, 'sine', 7, w, w + dec * 1.4), tg = gn(S, 0.3);
      trem.connect(tg); tg.connect(out.gain);
      p.notes.forEach((m, i) => { const st = w + i * 0.05, o = osc(S, 'triangle', U.midi(m), st, w + dec * 1.4), g = gn(S, 0); envT(g, st, p.v || 0.06, 0.04, dec / 4); o.connect(g); g.connect(out); });
      send(S, out, S.m, 0.6);
    },
    /* 埙：正弦 + 少量 3、5 次谐波 + 较多带通气声；起音 120ms，0.3s 后 4Hz 轻颤；音头可从下方大二度滑上 */
    xun(S, t, p) {
      const w = W8(S, t), f = U.midi(p.m), d = p.dur || 0.8, v = p.v || 0.12, end = w + d + 0.6, out = gn(S, 0), lp = filt(S, 'lowpass', 1800, 0.6);
      out.gain.setValueAtTime(0, w); out.gain.linearRampToValueAtTime(v, w + 0.12); out.gain.setValueAtTime(v, w + d); out.gain.linearRampToValueAtTime(0, w + d + 0.3);
      const lfo = osc(S, 'sine', 4, w, end), lg = gn(S, 0); lg.gain.setValueAtTime(0, w + 0.3); lg.gain.linearRampToValueAtTime(8, w + 0.65); lfo.connect(lg);
      [[1, 1], [3, 0.12], [5, 0.04]].forEach(([h, amp]) => {
        const o = osc(S, 'sine', f * h, w, end);
        if (p.grace) { o.frequency.setValueAtTime(f * h * Math.pow(2, -2 / 12), w); o.frequency.exponentialRampToValueAtTime(f * h, w + 0.1); }
        lg.connect(o.detune); const g = gn(S, amp); o.connect(g); g.connect(lp);
      });
      const n = nz(S, w, d + 0.5, t * 3.9), bp = filt(S, 'bandpass', f * 1.2, 1.2), ng = gn(S, 0);
      ng.gain.setValueAtTime(0, w); ng.gain.linearRampToValueAtTime(v * 0.8, w + 0.06); ng.gain.linearRampToValueAtTime(v * 0.32, w + 0.25); ng.gain.setValueAtTime(v * 0.32, w + d); ng.gain.linearRampToValueAtTime(0, w + d + 0.25);
      n.connect(bp); bp.connect(ng); ng.connect(lp); lp.connect(out);
      send(S, out, mbus(S, p), 0.6);
    },
    /* 竹笛：正弦 + 2、3 次谐波 + 气声；音头从下方小三度滑上；起音 0.2s 后颤音 */
    dizi(S, t, p) {
      const w = W8(S, t), f = U.midi(p.m), d = p.dur || 0.8, v = p.v || 0.12, end = w + d + 0.4, out = gn(S, 0);
      out.gain.setValueAtTime(0, w); out.gain.linearRampToValueAtTime(v, w + 0.06); out.gain.setValueAtTime(v, w + d); out.gain.linearRampToValueAtTime(0, w + d + 0.18);
      const lfo = osc(S, 'sine', 5.5, w, end), lg = gn(S, 0); lg.gain.setValueAtTime(0, w + 0.2); lg.gain.linearRampToValueAtTime(8, w + 0.45); lfo.connect(lg);
      [[1, 1], [2, 0.22], [3, 0.08]].forEach(([h, amp]) => {
        const o = osc(S, 'sine', f * h, w, end);
        if (p.grace !== false) { o.frequency.setValueAtTime(f * h * Math.pow(2, -3 / 12), w); o.frequency.exponentialRampToValueAtTime(f * h, w + 0.06); }
        lg.connect(o.detune); const g = gn(S, amp); o.connect(g); g.connect(out);
      });
      const n = nz(S, w, d + 0.3, t * 3.9), bp = filt(S, 'bandpass', f * 2, 3), ng = gn(S, 0);
      ng.gain.setValueAtTime(0, w); ng.gain.linearRampToValueAtTime(v * 0.5, w + 0.03); ng.gain.linearRampToValueAtTime(v * 0.12, w + 0.15); ng.gain.setValueAtTime(v * 0.12, w + d); ng.gain.linearRampToValueAtTime(0, w + d + 0.15);
      n.connect(bp); bp.connect(ng); ng.connect(out);
      send(S, out, S.m, 0.5);
    },
    /* 洞箫：正弦 + 少量 2、3 次谐波 + 较多气声；音头从下方大二度滑上；起音 0.25s 后 5Hz 颤音 */
    xiao(S, t, p) {
      const w = W8(S, t), f = U.midi(p.m), d = p.dur || 0.8, v = p.v || 0.11, end = w + d + 0.5, out = gn(S, 0), lp = filt(S, 'lowpass', 2600, 0.6);
      out.gain.setValueAtTime(0, w); out.gain.linearRampToValueAtTime(v, w + 0.08); out.gain.setValueAtTime(v, w + d); out.gain.linearRampToValueAtTime(0, w + d + 0.22);
      const lfo = osc(S, 'sine', 5, w, end), lg = gn(S, 0); lg.gain.setValueAtTime(0, w + 0.25); lg.gain.linearRampToValueAtTime(10, w + 0.55); lfo.connect(lg);
      [[1, 1], [2, 0.14], [3, 0.05]].forEach(([h, amp]) => {
        const o = osc(S, 'sine', f * h, w, end);
        if (p.grace) { o.frequency.setValueAtTime(f * h * Math.pow(2, -2 / 12), w); o.frequency.exponentialRampToValueAtTime(f * h, w + 0.08); }
        lg.connect(o.detune); const g = gn(S, amp); o.connect(g); g.connect(lp);
      });
      const n = nz(S, w, d + 0.4, t * 3.9), bp = filt(S, 'bandpass', f * 1.6, 1.4), ng = gn(S, 0);
      ng.gain.setValueAtTime(0, w); ng.gain.linearRampToValueAtTime(v * 0.75, w + 0.04); ng.gain.linearRampToValueAtTime(v * 0.28, w + 0.2); ng.gain.setValueAtTime(v * 0.28, w + d); ng.gain.linearRampToValueAtTime(0, w + d + 0.2);
      n.connect(bp); bp.connect(ng); ng.connect(lp); lp.connect(out);
      send(S, out, S.m, 0.55);
    },
    /* ———— 鼓组 / 民乐打击 / 京剧锣鼓 ———— */
    /* 太鼓：正弦 90→45Hz 在 0.35s 内下滑 + 200Hz 低通噪声瞬态 + 轻微 WaveShaper 失真 */
    taiko(S, t, p) {
      const w = W8(S, t), big = !!p.big, v = p.v === undefined ? 0.5 : p.v, bus = p.sfx ? S.s : S.m;
      const o = osc(S, 'sine', 90, w, w + 1.1); o.frequency.setValueAtTime(big ? 96 : 90, w); o.frequency.exponentialRampToValueAtTime(45, w + 0.35);
      const sh = S.ctx.createWaveShaper(); sh.curve = S.G.drive; const g = gn(S, 0); perc(g, w, v, 0.004, big ? 0.8 : 0.42);
      o.connect(sh); sh.connect(g);
      const n = nz(S, w, 0.12, t * 7.3), lp = filt(S, 'lowpass', 200, 0.8), ng = gn(S, 0); perc(ng, w, v * 0.9, 0.001, 0.05);
      const n2 = nz(S, w, 0.05, t * 3.1), bp = filt(S, 'bandpass', 900, 1.2), sk = gn(S, 0); perc(sk, w, v * 0.25, 0.001, 0.02);
      n.connect(lp); lp.connect(ng); n2.connect(bp); bp.connect(sk);
      send(S, g, bus, big ? 0.22 : 0.08); send(S, ng, bus, 0.05); send(S, sk, bus, 0.08);
    },
    /* 底鼓：正弦 90→45Hz 下滑 + 低通噪声瞬态 */
    kick(S, t, p) {
      const w = W8(S, t), big = !!p.big, v = p.v === undefined ? 0.6 : p.v, bus = p.sfx ? S.s : S.m;
      const o = osc(S, 'sine', big ? 85 : 95, w, w + 0.9); o.frequency.setValueAtTime(big ? 85 : 95, w); o.frequency.exponentialRampToValueAtTime(big ? 38 : 45, w + 0.3);
      const sh = S.ctx.createWaveShaper(); sh.curve = S.G.soft; const g = gn(S, 0); perc(g, w, v, 0.003, big ? 0.7 : 0.38);
      o.connect(sh); sh.connect(g);
      const n = nz(S, w, 0.1, t * 7.3), lp = filt(S, 'lowpass', 900, 0.8), ng = gn(S, 0); perc(ng, w, v * 0.45, 0.001, 0.03);
      n.connect(lp); lp.connect(ng);
      send(S, g, bus, big ? 0.2 : 0.06); send(S, ng, bus, 0.05);
    },
    rim(S, t, p) {          // 鼓边：带通噪声短击 + 短正弦
      const w = W8(S, t), v = p.v || 0.2, n = nz(S, w, 0.06, t * 5.7), bp = filt(S, 'bandpass', 1800, 2), g = gn(S, 0); perc(g, w, v, 0.0008, 0.035);
      n.connect(bp); bp.connect(g);
      const o = osc(S, 'sine', 620, w, w + 0.05), og = gn(S, 0); perc(og, w, v * 0.35, 0.001, 0.02); o.connect(og);
      send(S, g, S.m, 0.15); send(S, og, S.m, 0.1);
    },
    hat(S, t, p) {          // 闭镲：高通 8kHz 噪声 30ms
      const w = W8(S, t), n = nz(S, w, 0.05, t * 8.1), hp = filt(S, 'highpass', 8000, 0.7), g = gn(S, 0); perc(g, w, p.v || 0.03, 0.0005, 0.03);
      n.connect(hp); hp.connect(g); send(S, g, S.m, 0.04);
    },
    /* 板鼓：带通噪声 2kHz + 短正弦 400Hz */
    bangu(S, t, p) {
      const w = W8(S, t), v = p.v || 0.3, n = nz(S, w, 0.15, t * 5.1), bp = filt(S, 'bandpass', 2000, 1.2), g = gn(S, 0); perc(g, w, v, 0.001, 0.09);
      n.connect(bp); bp.connect(g);
      const o = osc(S, 'sine', 400, w, w + 0.12), og = gn(S, 0); o.frequency.setValueAtTime(460, w); o.frequency.exponentialRampToValueAtTime(380, w + 0.05); perc(og, w, v * 0.6, 0.001, 0.05); o.connect(og);
      send(S, g, S.m, 0.18); send(S, og, S.m, 0.12);
    },
    bangzi(S, t, p) {       // 梆子：正弦 1200Hz + 5ms 带通噪声，60ms 衰减
      const w = W8(S, t), k = p.f || 1, v = p.v || 0.12, o = osc(S, 'sine', 1200 * k, w, w + 0.1), g = gn(S, 0); perc(g, w, v, 0.001, 0.06); o.connect(g);
      const n = nz(S, w, 0.02, t * 4.7), bp = filt(S, 'bandpass', 2500 * k, 3), ng = gn(S, 0); perc(ng, w, v * 0.6, 0.0005, 0.005); n.connect(bp); bp.connect(ng);
      send(S, g, S.m, 0.15); send(S, ng, S.m, 0.1);
    },
    muyu(S, t, p) {         // 木鱼：正弦 600→400Hz 40ms
      const w = W8(S, t), k = p.f || 1, v = p.v || 0.12, o = osc(S, 'sine', 600 * k, w, w + 0.12), g = gn(S, 0);
      o.frequency.setValueAtTime(600 * k, w); o.frequency.exponentialRampToValueAtTime(400 * k, w + 0.04); perc(g, w, v, 0.001, 0.08); o.connect(g);
      const n = nz(S, w, 0.02, t * 2.9), bp = filt(S, 'bandpass', 1100 * k, 2), ng = gn(S, 0); perc(ng, w, v * 0.5, 0.0005, 0.008); n.connect(bp); bp.connect(ng);
      send(S, g, S.m, 0.3); send(S, ng, S.m, 0.2);
    },
    /* 京剧大锣「哐」：5 个非谐分音，起音后 0.3s 内整体下滑约 8% */
    daluo(S, t, p) {
      const w = W8(S, t), k = p.f || 1, v = p.v || 0.4, out = gn(S, 1);
      [[180, 1, 2.2], [265, 0.7, 1.9], [410, 0.5, 1.6], [590, 0.35, 1.4], [830, 0.22, 1.2]].forEach(([f, amp, dec]) => {
        const o = osc(S, 'sine', f * k, w, w + dec * 1.3), g = gn(S, 0);
        o.frequency.setValueAtTime(f * k, w); o.frequency.exponentialRampToValueAtTime(f * k * 0.92, w + 0.3);
        envT(g, w, v * amp * 0.5, 0.004, dec / 4.5); o.connect(g); g.connect(out);
      });
      const n = nz(S, w, 1.2, t * 3.3), bp = filt(S, 'bandpass', 1800 * k, 0.9), ng = gn(S, 0); envT(ng, w, v * 0.22, 0.003, 0.18);
      n.connect(bp); bp.connect(ng); ng.connect(out);
      const n2 = nz(S, w, 0.1, t * 2.1), lp = filt(S, 'lowpass', 1200), tg = gn(S, 0); perc(tg, w, v * 0.5, 0.001, 0.05); n2.connect(lp); lp.connect(tg); tg.connect(out);
      send(S, out, p.sfx ? S.s : S.m, 0.45);
    },
    /* 京剧小锣「台」：3 个分音，起音后 0.15s 内整体上滑约 15% */
    xiaoluo(S, t, p) {
      const w = W8(S, t), k = p.f || 1, v = p.v || 0.2, out = gn(S, 1);
      [[900, 1, 0.7], [1350, 0.55, 0.5], [2100, 0.3, 0.35]].forEach(([f, amp, dec]) => {
        const o = osc(S, 'sine', f * k, w, w + dec * 1.4), g = gn(S, 0);
        o.frequency.setValueAtTime(f * k, w); o.frequency.exponentialRampToValueAtTime(f * k * 1.15, w + 0.15);
        envT(g, w, v * amp, 0.002, dec / 4.5); o.connect(g); g.connect(out);
      });
      const n = nz(S, w, 0.03, t * 6.2), hp = filt(S, 'highpass', 3000), ng = gn(S, 0); perc(ng, w, v * 0.4, 0.0005, 0.01); n.connect(hp); hp.connect(ng); ng.connect(out);
      send(S, out, S.s, 0.4);
    },
    /* 铙钹：6 个高频方波（非谐频率比）+ 带通噪声，经高通 */
    nao(S, t, p) {
      const w = W8(S, t), v = p.v || 0.25, dec = p.dec || 0.8, sum = gn(S, 0.18), hp = filt(S, 'highpass', 6000, 0.7), g = gn(S, 0);
      [205.3, 304.4, 369.6, 522.7, 540, 800].forEach(f => { const o = osc(S, 'square', f * 2.1, w, w + dec * 1.4); o.connect(sum); });
      const n = nz(S, w, dec * 1.4, t * 8.7), bp = filt(S, 'bandpass', 7500, 0.6), ng = gn(S, 0.7); n.connect(bp); bp.connect(ng); ng.connect(hp);
      sum.connect(hp); hp.connect(g); envT(g, w, v, 0.002, dec / 4);
      send(S, g, p.sfx ? S.s : S.m, 0.35);
    },
    jtm(S, t, p) {          // 惊堂木：正弦 160→90Hz 80ms + 带通 1.2kHz 噪声 20ms
      const w = W8(S, t), v = p.v || 0.45, o = osc(S, 'sine', 160, w, w + 0.2), g = gn(S, 0);
      o.frequency.setValueAtTime(160, w); o.frequency.exponentialRampToValueAtTime(90, w + 0.08); perc(g, w, v, 0.001, 0.09); o.connect(g);
      const n = nz(S, w, 0.05, t * 5.9), bp = filt(S, 'bandpass', 1200, 2), ng = gn(S, 0); perc(ng, w, v * 1.1, 0.0005, 0.02); n.connect(bp); bp.connect(ng);
      send(S, g, S.s, 0.25); send(S, ng, S.s, 0.25);
    },
    /* 指响：带通噪声 2.5kHz 15ms + 短正弦 1.8kHz */
    fsnap(S, t, p) {
      const w = W8(S, t), v = p.v || 0.3, n = nz(S, w, 0.06, t * 5.7), bp = filt(S, 'bandpass', 2500, 1.6), g = gn(S, 0); perc(g, w, v, 0.0008, 0.032);
      n.connect(bp); bp.connect(g);
      const o = osc(S, 'sine', 1800, w, w + 0.04), og = gn(S, 0); perc(og, w, v * 0.25, 0.001, 0.015); o.connect(og);
      const n2 = nz(S, w, 0.02, t * 2.3), hp = filt(S, 'highpass', 6000), hg = gn(S, 0); perc(hg, w, v * 0.4, 0.0005, 0.006); n2.connect(hp); hp.connect(hg);
      send(S, g, S.m, 0.22); send(S, og, S.m, 0.15); send(S, hg, S.m, 0.1);
    },
    /* ———— 通用音效 ———— */
    clang(S, t, p) {        // 金属"铛"：4 个分音（约 420 / 1160 / 2270 / 3750Hz）+ 高通噪声瞬态
      const w = W8(S, t), k = p.f || 1, v = p.v || 0.2, out = gn(S, 1);
      [[420, 1, 1.5], [1160, 0.6, 1.1], [2270, 0.4, 0.9], [3750, 0.25, 0.7]].forEach(([f, a, dc]) => { const o = osc(S, 'sine', f * k, w, w + dc * 1.4), g = gn(S, 0); envT(g, w, v * a, 0.002, dc / 4.5); o.connect(g); g.connect(out); });
      const n = nz(S, w, 0.02, t * 6.6), hp = filt(S, 'highpass', 4000), ng = gn(S, 0); perc(ng, w, v * 0.6, 0.0005, 0.01); n.connect(hp); hp.connect(ng); ng.connect(out);
      send(S, out, S.s, 0.4);
    },
    blade(S, t, p) {        // 刀鸣「铮」：频率比 1 : 2.76 : 5.40 : 8.93，5Hz 微颤音
      const w = W8(S, t), v = p.v || 0.14, f = 1500 * (p.f || 1), out = gn(S, 1), l = osc(S, 'sine', 5, w, w + 3.5), lg = gn(S, 6); l.connect(lg);
      [[1, 1, 3], [2.76, 0.5, 2.2], [5.4, 0.3, 1.6], [8.93, 0.15, 1.2]].forEach(([r, a, dc]) => { const o = osc(S, 'sine', f * r, w, w + dc * 1.3), g = gn(S, 0); lg.connect(o.detune); envT(g, w, v * a, 0.002, dc / 4.5); o.connect(g); g.connect(out); });
      const n = nz(S, w, 0.03, t * 3.4), hp = filt(S, 'highpass', 5000), ng = gn(S, 0); perc(ng, w, v * 0.8, 0.0005, 0.015); n.connect(hp); hp.connect(ng); ng.connect(out);
      send(S, out, S.s, 0.5);
    },
    swish(S, t, p) {        // 破空"嗖"：带通噪声上扫/下扫
      const w = W8(S, t), d = p.dur || 0.25, n = nz(S, w, d + 0.05, t * 2.9), bp = filt(S, 'bandpass', p.f0 || 800, p.q || 1.2), g = gn(S, 0);
      bp.frequency.setValueAtTime(p.f0 || 800, w); bp.frequency.exponentialRampToValueAtTime(p.f1 || 6000, w + d);
      g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(p.v || 0.5, w + d * 0.35); g.gain.linearRampToValueAtTime(0, w + d);
      n.connect(bp); bp.connect(g); send(S, g, S.s, p.wet === undefined ? 0.2 : p.wet);
    },
    impact(S, t, p) {
      const w = W8(S, t), v = p.v === undefined ? 0.8 : p.v, o = osc(S, 'sine', 110, w, w + 1.8), g = gn(S, 0);
      o.frequency.setValueAtTime(p.soft ? 90 : 110, w); o.frequency.exponentialRampToValueAtTime(36, w + 0.6);
      g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(v, w + 0.008); g.gain.setTargetAtTime(0, w + 0.02, p.soft ? 0.25 : 0.38); o.connect(g);
      const n = nz(S, w, 0.6, t * 4.1), lp = filt(S, 'lowpass', p.soft ? 700 : 1600, 0.6), ng = gn(S, 0);
      ng.gain.setValueAtTime(0, w); ng.gain.linearRampToValueAtTime(v * 0.55, w + 0.004); ng.gain.setTargetAtTime(0, w + 0.01, 0.09);
      n.connect(lp); lp.connect(ng);
      send(S, g, S.s, 0.35); send(S, ng, S.s, 0.6);
    },
    stamp(S, t, p) {        // 盖印：木质闷响
      const w = W8(S, t), v = p.v === undefined ? 0.6 : p.v, o = osc(S, 'sine', 150, w, w + 0.45), g = gn(S, 0);
      o.frequency.setValueAtTime(150, w); o.frequency.exponentialRampToValueAtTime(62, w + 0.12);
      g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(v, w + 0.003); g.gain.setTargetAtTime(0, w + 0.01, 0.06); o.connect(g);
      const n = nz(S, w, 0.15, t * 6.6), lp = filt(S, 'lowpass', 500), ng = gn(S, 0); perc(ng, w, v * 0.5, 0.002, 0.07); n.connect(lp); lp.connect(ng);
      send(S, g, S.s, 0.2); send(S, ng, S.s, 0.2);
    },
    riser(S, t, p) {
      const d = p.dur || 2, w = W8(S, t), e = S.at(t + d); if (e <= w) return;
      const n = nz(S, w, e - w + 0.05, t), bp = filt(S, 'bandpass', 400, 2), g = gn(S, 0);
      automate(S, bp.frequency, [[t, 400], [t + d, 5000]]); automate(S, g.gain, [[t, 0], [t + d * 0.9, p.v || 0.4], [t + d, 0]]);
      n.connect(bp); bp.connect(g);
      const o = osc(S, 'sawtooth', 110, w, e + 0.02), lp = filt(S, 'lowpass', 900, 1), og = gn(S, 0);
      automate(S, o.frequency, [[t, 110], [t + d, 440]]); automate(S, og.gain, [[t, 0], [t + d * 0.9, (p.v || 0.4) * 0.25], [t + d, 0]]);
      o.connect(lp); lp.connect(og);
      send(S, g, S.s, 0.3); send(S, og, S.s, 0.3);
    },
    revcym(S, t, p) {       // 反向镲"吸气"
      const w = W8(S, t), d = p.dur || 0.5, n = nz(S, w, d + 0.02, t), hp = filt(S, 'highpass', 5000), g = gn(S, 0);
      g.gain.setValueAtTime(0.0005, w); g.gain.exponentialRampToValueAtTime(p.v || 0.4, w + d); g.gain.setValueAtTime(0, w + d + 0.005);
      n.connect(hp); hp.connect(g); send(S, g, S.s, 0.25);
    },
    sand(S, t, p) {         // 粒子"沙沙"
      const w = W8(S, t), d = p.dur || 0.7, n = nz(S, w, d + 0.1, t), bp = filt(S, 'bandpass', 3200, 0.8), g = gn(S, 0), r = U.rng(t);
      g.gain.setValueAtTime(0, w);
      for (let tt = w; tt < w + d; tt += 0.03 + r() * 0.04) { const v = (p.v || 0.25) * (0.4 + 0.6 * r()); g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(v, tt + 0.006); g.gain.linearRampToValueAtTime(0, tt + 0.026); }
      n.connect(bp); bp.connect(g); send(S, g, S.s, 0.25);
    },
    wind(S, t, p, len) {    // 低频底噪
      const w = W8(S, t), end = S.at(t + len) + 0.1, n = nz(S, w, end - w, t * 1.9), lp = filt(S, 'lowpass', p.cut || 700, 0.6), out = gn(S, 0);
      automate(S, out.gain, p.g); const lfo = osc(S, 'sine', 0.5, w, end), lg = gn(S, (p.cut || 700) * 0.4); lfo.connect(lg); lg.connect(lp.frequency);
      n.connect(lp); lp.connect(out); send(S, out, S.s, 0.3);
    },
    /* 心跳"咚—咚"：两个低正弦脉冲（约 55Hz），第二下略弱；single 只打一下 */
    heart(S, t, p) {
      const w = W8(S, t), v = p.v || 0.5;
      (p.single ? [0] : [0, 0.18]).forEach((dt, i) => {
        const x = w + dt, a = v * (i ? 0.7 : 1), o = osc(S, 'sine', 62, x, x + 0.3), g = gn(S, 0);
        o.frequency.setValueAtTime(62, x); o.frequency.exponentialRampToValueAtTime(42, x + 0.1); perc(g, x, a, 0.003, 0.14); o.connect(g);
        const n = nz(S, x, 0.05, t * 3 + i), lp = filt(S, 'lowpass', 260), ng = gn(S, 0); perc(ng, x, a * 0.5, 0.001, 0.03); n.connect(lp); lp.connect(ng);
        send(S, g, S.m, 0.08); send(S, ng, S.m, 0.05);
      });
    },
    /* ———— 【每集加】本集专属音效写在这里（合成思路见 references/audio.md） ———— */
  };

  /* —— 会话：从影片时间 from 起排程全部事件 —— */
  function schedule(g, from, ac0, only) {
    const ctx = g.ctx, S = { G: g, ctx, from, ac0, nodes: [] };
    S.at = ft => ac0 + (ft - from);
    S.m = ctx.createGain(); S.mEnd = ctx.createGain(); S.m.connect(S.mEnd); S.mEnd.connect(g.music);
    S.pm = ctx.createGain(); S.pm.connect(S.m);
    S.s = ctx.createGain(); S.sEnd = ctx.createGain(); S.s.connect(S.sEnd); S.sEnd.connect(g.sfx);
    S.r = ctx.createGain(); S.conv = ctx.createConvolver(); S.conv.buffer = g.ir; S.rEnd = ctx.createGain();
    S.r.connect(S.conv); S.conv.connect(S.rEnd); S.rEnd.connect(g.master);
    const endPts = v => [[0, v], [T.fade, v], [DUR, 0]];
    automate(S, S.mEnd.gain, endPts(1)); automate(S, S.sEnd.gain, endPts(1)); automate(S, S.rEnd.gain, endPts(0.55));
    automate(S, S.pm.gain, pumpPts());
    if (CONFIG.voiceoverMode) { automate(S, S.m.gain, duckPts(0.5)); automate(S, S.s.gain, duckPts(0.708)); }
    for (const q of CUES) {
      if (q.t + q.len <= from) continue;
      if (!q.sus && q.t < from - 0.03) continue;
      if (only && only.indexOf(q.type) < 0) continue;
      try { INS[q.type](S, q.t, q.p, q.len); } catch (e) { console.warn('cue', q.type, q.t, e); }
    }
    return S;
  }
  function kill(S) {
    const now = S.ctx.currentTime;
    for (const p of [S.mEnd.gain, S.sEnd.gain, S.rEnd.gain]) { p.cancelScheduledValues(0); p.setValueAtTime(p.value, now); p.linearRampToValueAtTime(0, now + 0.04); }
    setTimeout(() => {
      for (const n of S.nodes) { try { n.stop(); } catch (e) { /* 已停止 */ } }
      try { S.mEnd.disconnect(); S.sEnd.disconnect(); S.rEnd.disconnect(); } catch (e) { /* 忽略 */ }
    }, 120);
  }

  const E = {
    ok: () => !!ac && ac.state === 'running',
    async ensure() {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
        try { ac = new AC({ latencyHint: 'interactive', sampleRate: 48000 }); } catch (e) { ac = new AC(); }
        G = build(ac); recDest = ac.createMediaStreamDestination(); G.out.connect(recDest);
      }
      if (ac.state !== 'running') { try { await ac.resume(); } catch (e) { /* 需要用户手势 */ } }
      return ac.state === 'running';
    },
    start(ft) {
      if (!E.ok()) return false;
      E.stop(); t0Ac = ac.currentTime + 0.08; t0Film = ft; S = schedule(G, ft, t0Ac); return true;
    },
    stop() { if (S) { kill(S); S = null; } },
    filmTime: () => t0Film + (ac.currentTime - t0Ac),
    stream: () => recDest.stream,
    /* 离线渲染，用于检查响度与峰值（调试用：__EP.AudioEngine.offline()） */
    async offline(from = 0, dur = DUR, only = null) {
      const sr = 48000, oc = new OfflineAudioContext(2, Math.ceil(sr * dur), sr), g = build(oc);
      schedule(g, from, 0, only);
      const buf = await oc.startRendering(), L = buf.getChannelData(0), R = buf.getChannelData(1);
      let peak = 0; const secs = [];
      for (let s = 0; s < Math.ceil(dur); s++) {
        let pk = 0, sum = 0, n = 0;
        for (let i = s * sr; i < Math.min(L.length, (s + 1) * sr); i++) { const v = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (v > pk) pk = v; sum += L[i] * L[i] + R[i] * R[i]; n += 2; }
        peak = Math.max(peak, pk); secs.push([s + from, +(20 * Math.log10(pk + 1e-9)).toFixed(1), +(10 * Math.log10(sum / Math.max(1, n) + 1e-12)).toFixed(1)]);
      }
      return { peakDb: +(20 * Math.log10(peak + 1e-9)).toFixed(2), secs, buffer: buf };
    }
  };
  return E;
})();
