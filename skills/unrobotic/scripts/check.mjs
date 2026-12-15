#!/usr/bin/env node
// unrobotic check: finds the signs that can be read from text and source.
//
//   node check.mjs [--notes UNROBOTIC.md] [--json] <file | folder | url> ...
//
// Best run on built HTML or a live URL, because that is what visitors read.
// Source files (tsx, vue, css, php and so on) work too, with fewer checks.
// Node 18 or newer, no dependencies. Exit 0 clean, 1 findings, 2 usage.
//
// NEVER  has to go.
// CLAIM  a number that says something about the business. Needs a source
//        line under "## Claims" in the notes file, or it has to go.
// ORDER  headings, title or description.
// ASK    allowed only with a line under "## Reasons" in the notes file.
//        Reported, but does not fail the run.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const LISTS = JSON.parse(readFileSync(join(HERE, 'phrases.json'), 'utf8'));
const PHRASES = Object.values(LISTS).flatMap((l) => l.phrases);
const COUNTED = Object.values(LISTS).flatMap((l) => l.counted);
const SINCE = Object.values(LISTS).flatMap((l) => l.since ?? []);

const SKIP_DIRS = new Set(['node_modules', '.git', '.next', '.nuxt', '.svelte-kit', '.astro', '.claude', '.agents', 'vendor', 'coverage']);
const MARKUP = new Set(['.html', '.htm']);
const STYLE = new Set(['.css', '.scss', '.sass', '.less']);
const CODE = new Set(['.tsx', '.jsx', '.ts', '.js', '.mjs', '.vue', '.svelte', '.astro', '.php']);
const PROSE = new Set(['.md', '.mdx', '.txt']);

/* ---------------------------------------------------------------- input */

const args = process.argv.slice(2);
const opt = { json: false, notes: null };
const targets = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--json') opt.json = true;
  else if (args[i] === '--notes') opt.notes = args[++i];
  else if (args[i] === '--help' || args[i] === '-h') usage(0);
  else targets.push(args[i]);
}
if (!targets.length) usage(2);

function usage(code) {
  console.log('node check.mjs [--notes UNROBOTIC.md] [--json] <file | folder | url> ...');
  process.exit(code);
}

const notesFile = opt.notes ?? (existsSync('UNROBOTIC.md') ? 'UNROBOTIC.md' : null);
const notes = notesFile && existsSync(notesFile) ? readFileSync(notesFile, 'utf8') : '';
const section = (name) => {
  const m = notes.match(new RegExp(`^##\\s+${name}\\b.*$([\\s\\S]*?)(?=^##\\s|$(?![\\s\\S]))`, 'im'));
  return m ? m[1] : '';
};
const claimNotes = section('Claims');
const reasons = new Set([...section('Reasons').matchAll(/^[-*]\s*`?([a-z-]+)`?\s*:\s*\S/gim)].map((m) => m[1].toLowerCase()));

/* ------------------------------------------------------------- findings */

const found = [];
const add = (level, id, where, text, fix) => {
  if (level === 'ASK' && reasons.has(id)) return;
  found.push({ level, id, where, text: clip(text), fix });
};

function clip(s, n = 90) {
  const t = String(s).replace(/\s+/g, ' ').trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
}
function squash(s) {
  return s.toLowerCase().replace(/[\s\u00a0\u202f]+/g, '');
}
const lineAt = (src, index) => src.slice(0, index).split('\n').length;
const around = (s, i, n = 34) => {
  const from = i - n <= 0 ? 0 : s.indexOf(' ', i - n) + 1 || i - n;
  const to = i + n >= s.length ? s.length : s.lastIndexOf(' ', i + n);
  return s.slice(Math.min(from, i), to > i ? to : i + n);
};

/* ----------------------------------------------------------- text rules */

const EMOJI = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/u;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PHRASE = new RegExp(`(?<![\\p{L}\\p{N}])(${PHRASES.map(esc).join('|')})(?![\\p{L}\\p{N}])`, 'iu');

function readText(text, where) {
  const t = text.replace(/&nbsp;|\u00a0/g, ' ').replace(/[\u2018\u2019]/g, "'");
  if (!t.trim()) return;

  // A dash alone in a cell is the usual sign for "no value", so it may stay.
  const alone = /^[\s\-\u2013\u2014]+$/.test(t);
  const dash = t.match(/\u2014|\u2013|(?<=\S)\s+--?\s+(?=\S)/);
  if (dash && !alone) add('NEVER', 'dash', where, around(t, dash.index), 'comma, colon, or two sentences; "3 to 7" for ranges');
  const pipe = t.match(/(?<=\S)\s+\|\s+(?=\S)/);
  if (pipe) add('NEVER', 'pipe', where, around(t, pipe.index), 'comma, colon, or leave the second part out');

  const emoji = t.match(EMOJI);
  if (emoji) add('NEVER', 'emoji', where, around(t, emoji.index), 'an icon from one set, or nothing');

  const phrase = t.match(PHRASE);
  if (phrase) add('NEVER', 'phrase', where, around(t, phrase.index), `"${phrase[1]}": say what the buyer gets instead`);
}

const NUM = '\\d+(?:[.,\\s\\u00a0]\\d+)*';
const CLAIM = new RegExp(
  [
    `(?:[€$£]\\s?${NUM}|${NUM}\\s?(?:€|£|\\$|EUR|USD|GBP|RSD|CHF|din\\b|KM\\b))`, // prices
    `${NUM}\\s?%`,
    `${NUM}\\s?[x×](?![\\p{L}\\p{N}])`,
    `${NUM}\\s?\\+(?!\\s?\\d)`,
    `${NUM}(?=\\s(?:[\\p{L}'-]+\\s){0,2}(?:${COUNTED.map(esc).join('|')})(?![\\p{L}]))`,
    `(?<=(?<![\\p{L}])(?:${SINCE.map(esc).join('|')})\\s)(?:19|20)\\d\\d(?![\\d.,]\\d|\\d)`, // "since 2011"
  ].join('|'),
  'giu'
);
const NOUN = new RegExp(`^\\s(?:[\\p{L}'-]+\\s){0,2}?(?:${COUNTED.map(esc).join('|')})(?![\\p{L}])`, 'iu');
const claims = new Map();

function readClaims(text, where) {
  for (const m of text.replace(/\u00a0/g, ' ').matchAll(CLAIM)) {
    const before = text[m.index - 1];
    if (before && /[\p{L}\p{N}.,/]/u.test(before)) continue; // part of a date, code or model name
    const value = (m[0] + (text.replace(/\u00a0/g, ' ').slice(m.index + m[0].length).match(NOUN)?.[0] ?? '')).trim();
    const key = squash(value);
    if (!claims.has(key)) claims.set(key, { value, where, text: clip(around(text, m.index, 40)), times: 0 });
    claims.get(key).times++;
  }
}

// "£20", "20 GBP" and "20 pounds" are the same claim, and so are 1,302 and 1.302.
const CURRENCY = [[/€|\beur/i, 'eur'], [/£|\bgbp|\bpounds?\b/i, 'gbp'], [/\$|\busd|\bdollars?\b/i, 'usd'], [/\brsd|\bdin/i, 'rsd'], [/\bchf/i, 'chf'], [/\bkm\b/i, 'km'], [/%/, '%']];
const unit = (s) => CURRENCY.find(([re]) => re.test(s))?.[1] ?? '';
const plain = (s) => s.match(/\d[\d.,\s\u00a0]*/)[0].replace(/[\s\u00a0]/g, '').replace(/[.,]+$/, '').replace(/[.,](?=\d{3}(?:\D|$))/g, '').replace(',', '.');
const sourced = [...claimNotes.matchAll(/(?:[€$£]\s?)?\d+(?:[.,\u00a0 ]\d+)*(?:\s?(?:[€£$%]|[a-z]+))?/gi)].map((m) => ({ n: plain(m[0]), u: unit(m[0]) }));
const hasSource = (value) => sourced.some((c) => c.n === plain(value) && (c.u === unit(value) || !c.u));

/* ---------------------------------------------------------- style rules */

const NAMED = /\b(?:purple|violet|indigo|fuchsia|magenta|rebeccapurple|blueviolet|darkviolet|mediumpurple)\b/i;

function hue(r, g, b) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (!max || d / max < 0.35 || max < 60) return null;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}
function isPurple(css) {
  if (NAMED.test(css)) return true;
  const hues = [];
  for (const [, h] of css.matchAll(/#([0-9a-f]{3,8})\b/gi)) {
    const x = h.length < 6 ? [...h.slice(0, 3)].map((c) => c + c).join('') : h.slice(0, 6);
    hues.push(hue(...[0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16))));
  }
  for (const m of css.matchAll(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/gi)) hues.push(hue(+m[1], +m[2], +m[3]));
  for (const m of css.matchAll(/hsla?\(\s*([\d.]+)/gi)) hues.push(+m[1]);
  return hues.some((h) => h !== null && h >= 248 && h <= 315);
}

// The CSS rule around an index: from the "{" before it to the "}" after it.
function ruleAt(src, i) {
  const end = src.indexOf('}', i);
  return src.slice(src.lastIndexOf('{', i) + 1, end < 0 ? src.length : end);
}

function readStyle(src, file) {
  const hits = new Map();
  const hit = (id, index, text, fix) => {
    // A utility class that only sits in compiled CSS is not proof of use.
    const rule = src.slice(src.lastIndexOf('}', index) + 1, index);
    if (/--tw-[\w-]*$/.test(rule) || /^\s*\.(?:bg-clip-text|backdrop-blur[\w-]*)\s*\{/.test(rule) || /@property|@supports/.test(rule)) return;
    if (!hits.has(id)) hits.set(id, { line: lineAt(src, index), text, fix, n: 0 });
    hits.get(id).n++;
  };
  for (const m of src.matchAll(/gradient\((?:[^()]|\([^()]*\))*\)/gi))
    if (isPurple(m[0])) hit('purple-gradient', m.index, m[0], "a colour from the client's own world");
  for (const m of src.matchAll(/\b(?:from|via|to)-(?:purple|violet|indigo|fuchsia)-\d+/g))
    hit('purple-gradient', m.index, m[0], "a colour from the client's own world");
  for (const m of src.matchAll(/(?<!-webkit-)background-clip\s*:\s*text|(?<![.\w-])bg-clip-text\b/gi))
    hit('gradient-text', m.index, m[0], 'one colour; emphasis by size or weight');
  for (const m of src.matchAll(/(?<!-webkit-)backdrop-filter\s*:\s*[^;}]*blur\([^)]*\)|(?<![.\w-])backdrop-blur(?:-\w+)?\b/gi)) {
    const near = m[0].includes(':') ? ruleAt(src, m.index) : src.slice(Math.max(0, m.index - 160), m.index + 160);
    if (!/\b(?:sticky|fixed)\b/.test(near)) hit('glass', m.index, m[0], 'a solid surface with a clear edge');
  }
  for (const m of src.matchAll(/font-family\s*:\s*["']?Inter\b|\bimport\s*\{[^}]*\bInter(?:_Tight)?\b[^}]*\}\s*from\s*['"]next\/font|family=Inter\b/gi))
    hit('inter', m.index, m[0], 'a face chosen for this project');
  for (const m of src.matchAll(/from\s+['"]lucide[^'"]*['"]|class(?:Name)?=["'][^"']*\blucide\b/gi))
    hit('lucide', m.index, m[0], 'icons only where they help, from one set chosen on purpose');
  for (const [id, h] of hits) add('ASK', id, `${file}:${h.line}${h.n > 1 ? ` (${h.n} places)` : ''}`, h.text, h.fix);
}

/* ----------------------------------------------------------------- html */

const QUIET = new Set(['script', 'style', 'noscript', 'template', 'code', 'pre', 'svg', 'kbd', 'samp', 'textarea']);
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const INLINE = new Set(['a', 'abbr', 'b', 'bdi', 'cite', 'em', 'i', 'mark', 'q', 's', 'small', 'span', 'strong', 'sub', 'sup', 'u', 'time', 'br', 'wbr', 'label']);
const decode = (s) =>
  s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&mdash;/g, '\u2014').replace(/&ndash;/g, '\u2013').replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

const titles = new Map();

function readHtml(src, file) {
  // Keeps every line break, so line numbers stay right.
  const html = src.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, ' '));
  const TAG = /<(\/?)([a-z][\w-]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>/gi;
  const attr = (s, n) => {
    const m = s.match(new RegExp(`(?:^|\\s)${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'));
    return m ? decode(m[1] ?? m[2]) : null;
  };
  const blocks = [];
  let text = '', start = 0, last = 0, quiet = null, depth = 0, tag = 'body', inNav = 0;
  let title = null, description = null, noindex = false, inTitle = false;
  const flush = () => {
    const t = decode(text).replace(/\s+/g, ' ').trim();
    if (t) blocks.push({ tag, text: t, index: start, nav: inNav > 0 });
    text = '';
  };
  for (const m of html.matchAll(TAG)) {
    const [all, close, rawName, attrs] = m;
    const name = rawName.toLowerCase();
    const between = html.slice(last, m.index);
    last = m.index + all.length;
    if (quiet) {
      if (name === quiet) depth += close ? -1 : all.endsWith('/>') ? 0 : 1;
      if (depth === 0) quiet = null;
      continue;
    }
    if (inTitle) title = (title ?? '') + decode(between);
    else if (between.trim()) { if (!text) start = m.index - between.trimStart().length; text += between; }
    else if (text) text += ' ';

    if (name === 'title') { inTitle = !close; continue; }
    if (!close) {
      if (name === 'meta') {
        if (/^description$/i.test(attr(attrs, 'name') ?? '')) description = attr(attrs, 'content');
        if (/^robots$/i.test(attr(attrs, 'name') ?? '') && /noindex/i.test(attr(attrs, 'content') ?? '')) noindex = true;
      }
      for (const n of ['alt', 'placeholder', 'aria-label']) {
        const v = attr(attrs, n);
        if (v) readText(v, `${file}:${lineAt(html, m.index)} ${n}`);
      }
    }
    if (name === 'br' && text) text += ' ';
    if (!INLINE.has(name)) {
      flush();
      tag = close ? 'body' : name;
      if (name === 'nav' || /breadcrumb/i.test(attrs)) inNav = close ? Math.max(0, inNav - 1) : name === 'nav' ? inNav + 1 : inNav;
    } else if (!text && !close && tag === 'body') tag = name;
    if (!close && QUIET.has(name) && !VOID.has(name) && !all.endsWith('/>')) { quiet = name; depth = 1; }
  }
  flush();

  for (const b of blocks) {
    const where = `${file}:${lineAt(html, b.index)}`;
    readText(b.text, where);
    readClaims(b.text, where);
  }
  if (title) readText(title, `${file} title`);
  if (description) readText(description, `${file} description`);

  const isPage = /<body[\s>]|<html[\s>]/i.test(html);
  if (!isPage) return;
  const heads = blocks.filter((b) => /^h[1-6]$/.test(b.tag));
  const h1 = heads.filter((b) => b.tag === 'h1').length;
  if (h1 !== 1) add('ORDER', 'h1', file, `${h1} h1 on the page`, 'exactly one h1');
  let prev = 0;
  for (const h of heads) {
    const level = +h.tag[1];
    if (prev && level > prev + 1) add('ORDER', 'heading-skip', `${file}:${lineAt(html, h.index)}`, `h${prev} then h${level}: ${h.text}`, `make it h${prev + 1}`);
    prev = level;
  }
  // A short line right above a heading that is not a date, crumb or sentence.
  const eyebrows = blocks.filter((b, i) => {
    const next = blocks[i + 1];
    return next && /^h[12]$/.test(next.tag) && !/^h[1-6]$/.test(b.tag) && !b.nav && !['li', 'button', 'td', 'dd', 'summary'].includes(b.tag)
      && b.text.split(' ').length <= 8 && !/[.!?:…]$/.test(b.text) && !/\d{4}/.test(b.text);
  });
  if (eyebrows.length > 1) add('ASK', 'eyebrow', `${file}:${lineAt(html, eyebrows[0].index)}`, `${eyebrows.length} small labels above headings: ${eyebrows.slice(0, 3).map((e) => e.text).join(' / ')}`, 'the heading alone; keep a label only when it carries data');

  if (noindex) return;
  if (!title?.trim()) add('ORDER', 'title', file, 'no title', 'a title made from the words people search');
  else {
    const t = title.trim();
    if (titles.has(t)) add('ORDER', 'title', file, `same title as ${titles.get(t)}: ${t}`, 'one title per page');
    else titles.set(t, file);
  }
  if (!description?.trim()) add('ORDER', 'description', file, 'no meta description', 'one or two sentences written for this page');
}

/* ------------------------------------------------------- source and prose */

function readCode(src, file, ext) {
  const code = ext === '.json' ? src : src
    .replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:"'`\\])\/\/.*$/gm, (c, a) => a + ' '.repeat(c.length - a.length));
  const parts = [];
  for (const m of code.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*?)\1/g)) parts.push([m[2], m.index]);
  if (ext !== '.json') for (const m of code.matchAll(/>([^<>{}=;]+)</g)) parts.push([m[1], m.index + 1]);
  for (const [text, index] of parts) {
    // Class lists, paths and keys are not prose.
    if (!/\p{L}{2,}\s+\S/u.test(text) && !EMOJI.test(text)) continue;
    if (/^[\w\s:/[\].#%()-]+$/.test(text) && /(?:^|\s)[\w]+[-:][\w[]/.test(text) && !/\s-\s/.test(text)) continue;
    readText(text.replace(/\$\{[^}]*\}/g, 'x'), `${file}:${lineAt(code, index)}`);
  }
}

function readProse(src, file) {
  const body = src
    .replace(/^---\n[\s\S]*?\n---/, (c) => c.replace(/[^\n]/g, ' '))
    .replace(/```[\s\S]*?```|`[^`\n]*`/g, (c) => c.replace(/[^\n]/g, ' '))
    .replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, ' '));
  body.split('\n').forEach((line, i) => {
    if (/^\s*\|?[\s:|-]+\|?\s*$/.test(line)) return; // table rule
    const t = line.replace(/^\s*(?:[-*+]|\d+\.)\s+/, '').replace(/^\s*\|/, '').replace(/\|\s*$/, '');
    for (const cell of /^\s*\|/.test(line) ? t.split('|') : [t]) {
      readText(cell, `${file}:${i + 1}`);
      readClaims(cell, `${file}:${i + 1}`);
    }
  });
}

/* ------------------------------------------------------------------ run */

function* walk(p) {
  if (statSync(p).isFile()) return void (yield p);
  for (const e of readdirSync(p, { withFileTypes: true })) {
    if (e.isDirectory() ? !SKIP_DIRS.has(e.name) : true) yield* e.isDirectory() ? walk(join(p, e.name)) : [join(p, e.name)];
  }
}

let pages = 0, files = 0;
for (const t of targets) {
  if (/^https?:\/\//.test(t)) {
    const res = await fetch(t).catch((e) => fail(`cannot open ${t}: ${e.cause?.code ?? e.message}`));
    if (!res.ok) fail(`${t} answered ${res.status}`);
    const src = await res.text();
    const name = new URL(t).pathname;
    readHtml(src, name);
    readStyle(src, name);
    for (const m of [...src.matchAll(/<link[^>]+rel=["']?stylesheet["']?[^>]*>/gi)].slice(0, 12)) {
      const href = m[0].match(/href=["']([^"']+)["']/i)?.[1];
      const url = href && new URL(decode(href), t);
      if (url && url.origin === new URL(t).origin) {
        const css = await fetch(url).then((r) => (r.ok ? r.text() : ''), () => '');
        readStyle(css, url.pathname);
      }
    }
    pages++;
    continue;
  }
  if (!existsSync(t)) fail(`not found: ${t}`);
  for (const f of walk(t)) {
    const ext = extname(f).toLowerCase();
    const known = MARKUP.has(ext) || STYLE.has(ext) || CODE.has(ext) || PROSE.has(ext) || ext === '.json';
    if (!known || /(?:\.min\.(?:js|css)|-lock\.json|package\.json|tsconfig.*\.json)$/.test(f) || /UNROBOTIC\.md$/.test(f)) continue;
    const src = readFileSync(f, 'utf8');
    const name = relative('.', f).replace(/\\/g, '/') || f;
    files++;
    if (MARKUP.has(ext)) { readHtml(src, name); readStyle(src, name); pages++; }
    else if (STYLE.has(ext)) readStyle(src, name);
    else if (PROSE.has(ext)) readProse(src, name);
    else if (ext === '.json') readCode(src, name, ext);
    else { readCode(src, name, ext); readStyle(src, name); }
  }
}

function fail(msg) {
  console.error(msg);
  process.exit(2);
}

const open = [...claims.entries()].filter(([, c]) => !hasSource(c.value));
for (const [, c] of open)
  add('CLAIM', c.value, c.where, `${c.text}${c.times > 1 ? ` (${c.times} times)` : ''}`, `write "- ${c.value}: where it comes from" under "## Claims", or delete it`);

const rank = { NEVER: 0, CLAIM: 1, ORDER: 2, ASK: 3 };
// The same text in a shared header or footer is one finding, not one per page.
const seen = new Map();
for (const f of found.sort((a, b) => rank[a.level] - rank[b.level])) {
  const key = `${f.level}|${f.id}|${f.text}`;
  if (seen.has(key)) seen.get(key).more++;
  else seen.set(key, { ...f, more: 0 });
}
const out = [...seen.values()];
const bad = out.filter((f) => f.level !== 'ASK');

if (opt.json) console.log(JSON.stringify({ pages, files, claims: claims.size, findings: out }, null, 2));
else {
  for (const f of out) console.log(`${f.level.padEnd(6)} ${f.id.padEnd(16)} ${f.where}${f.more ? ` and ${f.more} more` : ''}\n       ${f.text}\n       ${f.fix}`);
  const n = (l) => out.filter((f) => f.level === l).length;
  console.log(`\n${pages} pages, ${files} files. NEVER ${n('NEVER')}, CLAIM ${n('CLAIM')} of ${claims.size} numbers, ORDER ${n('ORDER')}, ASK ${n('ASK')}.`);
  if (!notes) console.log('No UNROBOTIC.md found, so no number has a source and no exception has a reason yet.');
  console.log('A clean run means nothing listed was found. It does not mean the page is good: look at it.');
}
process.exit(bad.length ? 1 : 0);
