#!/usr/bin/env node
/**
 * 新建一集：复制模板到 build/<slug>/，填好片名与系列名，可顺带复制组件。Windows / macOS / Linux 通用。
 *
 *   node new.mjs <slug> --title 子午冲 --sub 水火之象 --series 我的系列名 [--disclaimer 文字] [--with zhi-wheel,flame] [--lock land|port] [--dir build]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < args.length; i++) args[i].startsWith('--') ? (opt[args[i].slice(2)] = args[++i] ?? '') : pos.push(args[i]);
const fail = m => { console.error('✗ ' + m); process.exit(2); };
const slug = pos[0];
if (!slug || !/^[a-z0-9_-]+$/i.test(slug)) fail('用法：node new.mjs <slug（英文/拼音）> --title 主题 --sub 副题 --series 系列名 [--with 组件,组件]');
if (!opt.title || !opt.sub || !opt.series) fail('缺少 --title / --sub / --series');
for (const k of ['title', 'sub', 'series', 'disclaimer']) if (opt[k] && /['"`<>\\/:*?|\r\n]/.test(opt[k])) fail('--' + k + ' 不能含引号、尖括号、斜杠或文件名禁用字符');
if (opt.lock && !['land', 'port'].includes(opt.lock)) fail('--lock 只能是 land 或 port');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dst = path.resolve(opt.dir || 'build', slug);
if (fs.existsSync(dst)) fail('目录已存在，不覆盖：' + dst);
const comps = (opt.with || '').split(',').map(s => s.trim()).filter(Boolean);
for (const c of comps) if (!/^[a-z-]+$/.test(c) || !fs.existsSync(path.join(root, 'components', c + '.js'))) fail('没有这个组件：' + c + '（见 references/components.md）');

fs.mkdirSync(path.dirname(dst), { recursive: true });
fs.cpSync(path.join(root, 'template'), dst, { recursive: true });
const head = path.join(dst, 'p1_head.html');
let s = fs.readFileSync(head, 'utf8');
const put = (a, b) => { if (!s.includes(a)) fail('模板里找不到：' + a); s = s.split(a).join(b); };
put('示例 · 取象之法', opt.title + ' · ' + opt.sub);
put('示例 —— 取象之法', opt.title + ' —— ' + opt.sub);
put("fileName: '示例_取象之法'", "fileName: '" + opt.title + '_' + opt.sub + "'");
put("seriesName: '系列名'", "seriesName: '" + opt.series + "'");
put('系列名 · 模板示例', opt.series);
put('命理取象｜模板示例', '命理取象｜' + opt.title);
if (opt.disclaimer) s = s.replace(/disclaimer: '[^']*'/, () => "disclaimer: '" + opt.disclaimer + "'");
if (opt.lock) put('lock: null }', "lock: '" + opt.lock + "' }");
fs.writeFileSync(head, s);
for (const c of comps) fs.copyFileSync(path.join(root, 'components', c + '.js'), path.join(dst, 'p2_' + c + '.js'));
console.log('✓ 已创建 ' + dst + (comps.length ? '（组件：' + comps.join('、') + '）' : ''));
console.log('下一步：按提示词修改各分段，再运行 build.mjs 与 qa.mjs');
