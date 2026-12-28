#!/usr/bin/env node
/**
 * 把 build/<slug>/ 下的分段文件（p1_*.html … pN_*.html / .js）按序号拼成单个 HTML，并做检查。
 *
 * 用法：
 *   node build.mjs <分段目录> <输出 HTML>
 *   例：node <skill>/scripts/build.mjs build/ziwuchong "子午冲_水火之象.html"
 *
 * 检查项：
 *   1. 主 <script> 用 `node --check` 做语法检查（失败则不写输出文件，退出码 1）
 *   2. 自适应画幅规则：发现 fillRect(0, 0, W, H) / drawImage(…, 0, 0, W, H) 之类「按竖版整屏」的绘制就警告（应改用 fillV / V）
 *   3. 字幕：单行 > 14 字、时间重叠、结束早于开始 → 警告
 *   4. 残留占位：TODO / FIXME / 此处略 → 警告
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [, , dirArg, outArg] = process.argv;
if (!dirArg || !outArg) {
  console.error('用法：node build.mjs <分段目录> <输出 HTML>');
  process.exit(2);
}
const dir = path.resolve(dirArg), out = path.resolve(outArg);
const parts = fs.readdirSync(dir)
  .filter(f => /^p\d+_.*\.(html|js)$/i.test(f))
  .sort((a, b) => parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10) || a.localeCompare(b));
if (!parts.length) { console.error('目录里没有 p<序号>_*.html / .js 分段：' + dir); process.exit(2); }

let html = parts.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('');

// 来源记录：把 Skill 版本号写进成片，反馈问题时能查到是哪一版做的（版本号唯一来源是 SKILL.md）
const skillMd = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'SKILL.md');
const version = ((fs.existsSync(skillMd) ? fs.readFileSync(skillMd, 'utf8') : '').match(/^\s+version:\s*"([^"]+)"/m) || [])[1] || 'unknown';
html = html.replace(/<meta name="generator"[^>]*>\r?\n?/g, '').replace('<meta charset="UTF-8">', '<meta charset="UTF-8">\n<meta name="generator" content="guofeng-bazi-video ' + version + '">');
const warn = [];

// 1) 语法检查：取最后一个 <script> … </script>
const s0 = html.lastIndexOf('<script>'), s1 = html.lastIndexOf('</script>');
if (s0 < 0 || s1 < s0) { console.error('找不到主 <script> 段'); process.exit(1); }
const js = html.slice(s0 + '<script>'.length, s1);
const tmp = path.join(os.tmpdir(), 'bazi_build_check_' + process.pid + '.js');
fs.writeFileSync(tmp, js);
const chk = spawnSync(process.execPath, ['--check', tmp], { encoding: 'utf8' });
fs.unlinkSync(tmp);
if (chk.status !== 0) {
  console.error('✗ 语法检查失败（行号相对于主 <script> 段）：\n' + (chk.stderr || chk.stdout));
  process.exit(1);
}

// 2) 自适应画幅：整屏绘制必须用 V
const lines = js.split('\n');
// 竖版整屏写法：(0,0,W,H)、(0, y, W, h)、(−100, −100, W + 200, H + 200) 这类
const fullRe = /(fillRect|clearRect|strokeRect)\(\s*0\s*,\s*0\s*,\s*W\s*,\s*H\s*\)|drawImage\([^)]*,\s*0\s*,\s*0\s*,\s*W\s*,\s*H\s*\)|fillRect\(\s*0\s*,\s*[^,()]+,\s*W\s*,|fillRect\(\s*-?\d+\s*,\s*-?\d+\s*,\s*W\s*\+/;
lines.forEach((ln, i) => {
  if (fullRe.test(ln) && !/frame-ok/.test(ln)) warn.push('整屏绘制没走 V（横屏两翼会露底）第 ' + (i + 1) + ' 行：' + ln.trim().slice(0, 110));
});

// 3) 字幕检查
const subBlock = js.match(/CONFIG\.subs\s*=\s*\[([\s\S]*?)\n\];/) || js.match(/\n\s*subs:\s*\[([\s\S]*?)\n\s*\],?\n/);   // 新写法 CONFIG.subs = [...]；旧写法 CONFIG 内 subs: [...]
if (subBlock) {
  const re = /\[\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*(['"`])((?:\\.|(?!\3).)*)\3\s*\]/g;
  let m, prev = null, n = 0;
  while ((m = re.exec(subBlock[1]))) {
    n++;
    const a = +m[1], b = +m[2], text = m[4].replace(/\\(.)/g, '$1'), len = [...text].length;
    if (len > 14) warn.push('字幕超过 14 字（' + len + '）：' + text);
    if (b <= a) warn.push('字幕结束早于开始：' + text);
    if (prev && a < prev[1] - 1e-6) warn.push('字幕时间重叠：「' + prev[2] + '」与「' + text + '」');
    prev = [a, b, text];
  }
  if (!n) warn.push('没解析到任何字幕条目（CONFIG.subs 格式应为 [开始, 结束, \'文本\']）');
} else warn.push('没找到 CONFIG.subs 字幕表');

// 4) 残留占位
lines.forEach((ln, i) => { if (/\b(TODO|FIXME)\b|此处略|此处省略/.test(ln)) warn.push('残留占位 第 ' + (i + 1) + ' 行：' + ln.trim().slice(0, 80)); });

// 5) 纯函数约束：随机数必须用固定种子
lines.forEach((ln, i) => { if (/Math\.random\(/.test(ln)) warn.push('用了 Math.random()，跳转与录制画面会不一致，请改用 U.rng(seed)：第 ' + (i + 1) + ' 行'); });

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log('✓ 已生成 ' + out + '（' + kb + ' KB，' + parts.length + ' 段：' + parts.join(' + ') + '）');
console.log('✓ 语法检查通过，来源记录：guofeng-bazi-video ' + version);
if (warn.length) { console.log('⚠ ' + warn.length + ' 条警告：'); warn.forEach(w => console.log('  - ' + w)); }
else console.log('✓ 画幅 / 字幕 / 占位检查无警告');
