// Phase 1 – inventory every calculator's embedded code and flag anything that needs manual work.
// Source: the post/page content from the REST API (what the Custom HTML blocks render).
// Output: audit/calculators.csv, audit/calculators.json
import fs from 'node:fs/promises';
import * as cheerio from 'cheerio';

const seo = JSON.parse(await fs.readFile('audit/seo.json', 'utf8'));
const posts = JSON.parse(await fs.readFile('baseline/wp/posts.json', 'utf8'));
const pages = JSON.parse(await fs.readFile('baseline/wp/pages.json', 'utf8'));
const byLink = new Map([...posts, ...pages].map((p) => [p.link, p]));

const FLAGS = {
  domContentLoaded: /DOMContentLoaded/,
  windowOnload: /window\.onload|window\.addEventListener\(\s*['"]load['"]/,
  jquery: /\bjQuery\b|\$\(document\)\.ready|\$\.(ajax|each|fn|get|post)\b/,
  base64Eval: /eval\(\s*atob\(/,
  documentWrite: /document\.write/,
  inlineHandlers: null, // checked in HTML
  externalScript: null, // checked in HTML
  fetchOrXhr: /\bfetch\(|XMLHttpRequest|\$\.ajax|admin-ajax/,
  storage: /localStorage|sessionStorage|document\.cookie/,
  globalsNoIife: null, // checked below
  chartLib: /\bChart\(|new Chart\b|Chart\.js|d3\.|echarts|apexcharts/i,
  eval: /\beval\(|new Function\(/,
  timers: /setInterval\(/,
  wpShortcode: null, // checked in raw text
  print: /window\.print\(/,
  clipboard: /navigator\.clipboard|execCommand\(\s*['"]copy/,
};

const out = [];
for (const r of seo.filter((x) => x.wp && (x.type === 'calculator' || x.contentScripts > 0))) {
  const post = byLink.get(r.url);
  const html = post.content.rendered;
  const $ = cheerio.load(html, null, false);
  const scripts = $('script').map((_, s) => ({ src: $(s).attr('src') || null, type: $(s).attr('type') || null, code: $(s).html() || '' })).get().filter((s) => s.type !== 'application/ld+json');
  const styles = $('style').map((_, s) => $(s).html() || '').get();
  const decode = (c) => c.replace(/eval\(\s*atob\(\s*["']([A-Za-z0-9+/=]+)["']\s*\)\s*\)/g, (_, b) => Buffer.from(b, 'base64').toString('utf8'));
  const js = scripts.map((s) => decode(s.code)).join('\n');
  const rawJs = scripts.map((s) => s.code).join('\n');
  const flags = [];
  for (const [name, re] of Object.entries(FLAGS)) if (re && re.test(name === 'base64Eval' || name === 'eval' ? rawJs : js)) flags.push(name);
  if (flags.includes('base64Eval')) flags.splice(flags.indexOf('eval'), 1);
  if ($('[onclick],[onchange],[oninput],[onsubmit],[onkeyup],[onload]').length) flags.push('inlineHandlers');
  if (scripts.some((s) => s.src)) flags.push('externalScript:' + scripts.filter((s) => s.src).map((s) => s.src).join('|'));
  const iife = scripts.filter((s) => s.code.trim()).every((s) => /^\s*(\(\s*function|\(\s*\(\s*\)\s*=>|!function|;\s*\(function|\(async)/.test(s.code.replace(/^\s*(\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)\s*/g, '').trim()) || /^\s*["']use strict["'];?\s*\(/.test(s.code.trim()));
  if (!iife) flags.push('globalsNoIife');
  if (/\[[a-z_]+[^\]]*\]/.test($.text()) && /\[(contact-form|gravityform|wpforms|calculator|cp_|ays_)/i.test(post.content.rendered)) flags.push('wpShortcode');
  const ids = $('[id]').map((_, e) => $(e).attr('id')).get();
  out.push({
    url: r.url,
    slug: post.slug,
    wpId: post.id,
    kind: r.wp.kind,
    type: r.type,
    scripts: scripts.length,
    jsLines: js.split('\n').filter((l) => l.trim()).length,
    jsBytes: js.length,
    styles: styles.length,
    cssBytes: styles.join('').length,
    inputs: $('input, select, textarea').length,
    buttons: $('button, input[type=button], input[type=submit]').length,
    forms: $('form').length,
    canvas: $('canvas').length,
    ids: ids.length,
    iife,
    flags,
    complexity: js.split('\n').filter((l) => l.trim()).length > 250 ? 'high' : js.split('\n').filter((l) => l.trim()).length > 100 ? 'medium' : 'low',
  });
}

// Duplicate element IDs across the shared layout are fine, but note IDs that commonly clash with theme/ads
await fs.writeFile('audit/calculators.json', JSON.stringify(out, null, 2));
const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const cols = ['url', 'slug', 'wpId', 'kind', 'type', 'complexity', 'jsLines', 'jsBytes', 'cssBytes', 'scripts', 'styles', 'inputs', 'buttons', 'forms', 'canvas', 'iife', 'flags'];
await fs.writeFile('audit/calculators.csv', '﻿' + [cols.join(','), ...out.map((o) => cols.map((c) => esc(Array.isArray(o[c]) ? o[c].join(' ') : o[c])).join(','))].join('\n'));

const count = (f) => out.reduce((a, r) => ((a[f(r)] = (a[f(r)] || 0) + 1), a), {});
console.log('total', out.length, 'complexity', count((o) => o.complexity), 'iife', count((o) => o.iife));
const flagCount = {}; out.forEach((o) => o.flags.forEach((f) => (flagCount[f.split(':')[0]] = (flagCount[f.split(':')[0]] || 0) + 1)));
console.log('flags', flagCount, 'no flags', out.filter((o) => !o.flags.length).length);
const lines = out.map((o) => o.jsLines).sort((a, b) => a - b);
console.log('js lines min/median/p90/max', lines[0], lines[Math.floor(lines.length / 2)], lines[Math.floor(lines.length * 0.9)], lines.at(-1), 'total', lines.reduce((a, b) => a + b, 0));
console.log('external scripts', [...new Set(out.flatMap((o) => o.flags.filter((f) => f.startsWith('externalScript'))))]);
