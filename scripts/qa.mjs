#!/usr/bin/env node
/**
 * 自动检查成片：用本机 Chrome / Edge 的无头模式打开 HTML，不需要安装任何依赖。
 *
 *   node qa.mjs <成片.html> [--times 1.8,7,16.5] [--out qa]
 *
 * 检查：控制台报错、跳转一致性、音频峰值（≤ −1 dBFS）；输出竖版 / 横版帧网格截图供查看。
 * 需要 Node 22+ 与 Chrome / Edge / Chromium；找不到浏览器时设置环境变量 CHROME_PATH。
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < args.length; i++) args[i].startsWith('--') ? (opt[args[i].slice(2)] = args[++i] ?? '') : pos.push(args[i]);
if (!pos[0] || !fs.existsSync(pos[0])) { console.error('用法：node qa.mjs <成片.html> [--times 秒,秒] [--out 目录]'); process.exit(2); }
if (typeof WebSocket === 'undefined') { console.error('需要 Node 22 或更高版本（当前 ' + process.version + '）。也可以手动检查，见 references/qa.md'); process.exit(2); }

const file = path.resolve(pos[0]), outDir = path.resolve(opt.out || 'qa');
const env = process.env;
const list = [env.CHROME_PATH,
  ...[env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).flatMap(d => [path.join(d, 'Google/Chrome/Application/chrome.exe'), path.join(d, 'Microsoft/Edge/Application/msedge.exe')]),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium', '/usr/bin/microsoft-edge'];
const exe = list.find(p => p && fs.existsSync(p));
if (!exe) { console.error('没找到 Chrome / Edge，请设置 CHROME_PATH。也可以手动检查，见 references/qa.md'); process.exit(2); }

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'bazi-qa-'));
const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', '--window-size=1600,900', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let ws, id = 0; const wait = new Map(), errors = [];
const cleanup = async () => {
  try { await Promise.race([send('Browser.close'), new Promise(r => setTimeout(r, 1500))]); } catch { /* 已关闭 */ }
  proc.kill();
  await new Promise(r => setTimeout(r, 500));
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* 临时目录由系统清理 */ }
};
function send(method, params = {}, sessionId) { return new Promise((ok, no) => { const n = ++id; wait.set(n, { ok, no }); ws.send(JSON.stringify({ id: n, method, params, sessionId })); }); }

let bad = 0;
try {
  const url = await new Promise((ok, no) => {
    let buf = ''; const to = setTimeout(() => no(new Error('浏览器启动超时')), 20000);
    proc.stderr.on('data', d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(to); ok(m[1]); } });
    proc.on('error', no);
  });
  ws = new WebSocket(url);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('无法连接浏览器')); });
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && wait.has(m.id)) { const w = wait.get(m.id); wait.delete(m.id); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); return; }
    if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; errors.push((d.exception && d.exception.description) || d.text); }
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errors.push(m.params.args.map(a => a.value ?? a.description).join(' '));
  };
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p) => send(m, p, sessionId);
  const run = async expr => { const r = await S('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text); return r.result.value; };
  await S('Runtime.enable'); await S('Page.enable');
  await S('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
  await S('Page.navigate', { url: pathToFileURL(file).href });
  const ready = await run(`(async()=>{for(let i=0;i<100;i++){if(window.__EP&&__EP.A.ready)return true;await new Promise(r=>setTimeout(r,150));}return false;})()`);
  if (!ready) throw new Error('页面没有准备好（window.__EP 不存在或 A.build() 出错）：\n' + errors.join('\n'));

  const info = await run('({dur:__EP.CONFIG.duration,cover:__EP.CONFIG.coverTime,brush:__EP.brushFont,gen:(document.querySelector("meta[name=generator]")||{}).content||"无来源记录",lock:__EP.CONFIG.frame.lock,scenes:__EP.CONFIG.scenes.map(s=>[s.t0,s.t1])})');
  console.log('✓ 页面就绪：时长 ' + info.dur + 's，' + info.scenes.length + ' 场，书法字体 ' + (info.brush || '系统默认') + '，' + info.gen);
  let times = opt.times ? opt.times.split(',').map(Number).filter(Number.isFinite) : [info.cover, ...info.scenes.flatMap(([a, b]) => [a + (b - a) * 0.4, b - Math.min(0.6, (b - a) * 0.2)])];
  times = [...new Set(times.map(t => +Math.min(info.dur, Math.max(0, t)).toFixed(2)))].sort((a, b) => a - b);

  fs.mkdirSync(outDir, { recursive: true });
  const base = path.basename(file, path.extname(file));
  for (const asp of ['port', 'land']) {
    if (info.lock && info.lock !== asp) continue;
    const per = asp === 'port' ? 5 : 6;
    for (let i = 0, k = 1; i < times.length; i += per, k++) {
      await run(`__EP.QA.grid(${JSON.stringify(times.slice(i, i + per))},'${asp}',{guides:true,cols:${asp === 'port' ? 5 : 3}}),new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))`);
      const { data } = await S('Page.captureScreenshot', { format: 'png' });
      const f = path.join(outDir, `${base}_${asp === 'port' ? '竖' : '横'}_${k}.png`);
      fs.writeFileSync(f, Buffer.from(data, 'base64')); console.log('✓ 帧网格 ' + f);
    }
  }
  await run('__EP.QA.clear()');

  // 跳转一致性：同一时刻先后渲染两次（中间跳到别处），像素必须一致
  const diff = await run(`(()=>{const h=t=>{const c=__EP.renderStill(t,'land'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let x=0;for(let i=0;i<d.length;i+=61)x=(x*31+d[i])|0;return x;};
    const ts=${JSON.stringify(times.slice(0, 8))},a=ts.map(h);h(${info.dur / 3});const b=ts.slice().reverse().map(h).reverse();return ts.filter((t,i)=>a[i]!==b[i]);})()`);
  if (diff.length) { bad++; console.log('✗ 跳转后画面不一致：t = ' + diff.join(', ') + '（检查帧间累积状态或 Math.random）'); } else console.log('✓ 跳转一致性通过');

  const au = await run('__EP.AudioEngine.offline().then(r=>({p:r.peakDb,l:r.secs.slice().sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]+"s")}))');
  if (!(au.p <= -1)) { bad++; console.log('✗ 音频峰值 ' + au.p + ' dBFS，超过 −1'); } else console.log('✓ 音频峰值 ' + au.p + ' dBFS，最响在 ' + au.l.join('、'));
  if (errors.length) { bad++; console.log('✗ 控制台有 ' + errors.length + ' 条报错 / 警告：\n  ' + [...new Set(errors)].slice(0, 8).join('\n  ')); } else console.log('✓ 控制台无报错');
  console.log(bad ? '✗ 有 ' + bad + ' 项没通过' : '✓ 自动检查通过，请再打开截图看画面');
} catch (e) { bad = 1; console.error('✗ ' + e.message); }
await cleanup();
process.exit(bad ? 1 : 0);
