#!/usr/bin/env node
/**
 * 发布前检查（维护者用）：node scripts/check-release.mjs
 *
 * 1. 版本号：SKILL.md 的 metadata.version 是唯一权威，README、CHANGELOG 顶部必须一致
 *    并检查脚本与组件的语法
 * 2. 链接：Markdown 里的相对链接与 `目录/文件` 引用都存在
 * 3. 示例片：examples/*.html 与源码重新拼接的结果一致，且版本号最新
 * 4. 隐私：本机用户路径、盘符路径、邮箱、密钥；以及 .release-private.txt（不上传）里列的词
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = f => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const bad = [], ok = m => console.log('✓ ' + m);

// 将要发布的文件 = git 已跟踪 + 未跟踪但没被忽略的
const files = execFileSync('git', ['-c', 'core.quotepath=false', 'ls-files', '-co', '--exclude-standard', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(f => f && fs.existsSync(path.join(root, f)));
const text = files.filter(f => !/\.(png|jpe?g|gif|ico|woff2?)$/i.test(f));

// 1. 版本号
let n = bad.length;
const ver = ((rd('SKILL.md').split('\n---\n')[0]).match(/^\s+version:\s*"(\d+\.\d+\.\d+)"/m) || [])[1];
const inReadme = (rd('README.md').match(/当前版本：(\d+\.\d+\.\d+)/) || [])[1], inLog = (rd('CHANGELOG.md').match(/^## (\d+\.\d+\.\d+)/m) || [])[1];
if (!ver) bad.push('SKILL.md 缺少 metadata.version（形如 "1.0.0"）');
if (inReadme !== ver) bad.push('README 版本是 ' + inReadme + '，应为 ' + ver);
if (inLog !== ver) bad.push('CHANGELOG 顶部版本是 ' + inLog + '，应为 ' + ver);
if (bad.length === n) ok('版本号一致：' + ver);

// 脚本与组件语法
n = bad.length;
for (const f of files.filter(f => /^(scripts|components)\/.*\.m?js$/.test(f))) { const r = spawnSync(process.execPath, ['--check', path.join(root, f)], { encoding: 'utf8' }); if (r.status) bad.push('语法错误：' + f + '\n' + r.stderr.split('\n').slice(0, 5).join('\n')); }
if (bad.length === n) ok('脚本与组件语法正确');

// 2. 链接与文件引用
n = bad.length;
for (const f of text.filter(f => f.endsWith('.md'))) {
  const s = rd(f), base = path.dirname(path.join(root, f));
  for (const m of s.matchAll(/(?:\]\(|src=")([^)"\s]+)[)"]/g)) {
    const u = m[1].split('#')[0]; if (!u || /^(https?:|mailto:)/.test(u)) continue;
    if (!fs.existsSync(path.resolve(base, decodeURIComponent(u)))) bad.push(f + ' 链接失效：' + u);
  }
  for (const m of s.matchAll(/`((?:references|examples|components|scripts|template|docs)\/[^`\s<>*]+\.\w+)`/g)) if (!fs.existsSync(path.join(root, m[1]))) bad.push(f + ' 引用的文件不存在：' + m[1]);
}
if (bad.length === n) ok('文档链接与文件引用都有效');

// 3. 示例片是否最新
n = bad.length;
const srcs = fs.readdirSync(path.join(root, 'examples/build'));
const built = files.filter(f => /^examples\/[^/]+\.html$/.test(f)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bazi-rel-'));
const fresh = srcs.map(d => { const o = path.join(tmp, d + '.html'), r = spawnSync(process.execPath, [path.join(root, 'scripts/build.mjs'), path.join(root, 'examples/build', d), o], { encoding: 'utf8' }); if (r.status || /警告：/.test(r.stdout)) bad.push('示例源码构建有问题：' + d + '\n' + r.stdout + r.stderr); return fs.existsSync(o) ? fs.readFileSync(o, 'utf8').replace(/\r\n/g, '\n') : ''; });
for (const f of built) if (!fresh.includes(rd(f))) bad.push(f + ' 不是最新，请用 build.mjs 重新拼接');
fs.rmSync(tmp, { recursive: true, force: true });
if (bad.length === n) ok('示例片是最新的（' + built.length + ' 支）');

// 4. 隐私
n = bad.length;
const rules = [['本机用户路径', /(?:[A-Za-z]:[\\/]+Users[\\/]+|\/Users\/|\/home\/)[\w.-]+/], ['盘符路径', /(?<![A-Za-z])[A-Z]:[\\/]{1,2}[\w\u4e00-\u9fff]/],
  ['邮箱', /[\w.+-]+@(?!users\.noreply\.github\.com)[\w-]+\.[a-z]{2,}/i], ['密钥', /gh[pousr]_\w{20,}|github_pat_\w{20,}|sk-[\w-]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY/]];
const own = path.join(root, '.release-private.txt'), words = fs.existsSync(own) ? fs.readFileSync(own, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean) : [];
for (const f of files) for (const w of words) if (f.toLowerCase().includes(w.toLowerCase())) bad.push('文件名含私人词：' + f);
for (const f of text) rd(f).split('\n').forEach((ln, i) => {
  for (const [name, re] of rules) { const m = ln.match(re); if (m) bad.push(name + '：' + f + ':' + (i + 1) + '  ' + m[0].slice(0, 12) + '…'); }
  for (const w of words) if (ln.toLowerCase().includes(w.toLowerCase())) bad.push('私人词：' + f + ':' + (i + 1));
});
if (bad.length === n) ok('没有发现私人内容（' + files.length + ' 个文件，另查 ' + words.length + ' 个自定义词）');

if (bad.length) { console.log('✗ ' + bad.length + ' 个问题：'); bad.forEach(b => console.log('  - ' + b)); process.exit(1); }
console.log('✓ 可以发布 ' + ver);
