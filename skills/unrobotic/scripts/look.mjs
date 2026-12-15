#!/usr/bin/env node
// unrobotic look: opens a page on an emulated phone and a desktop, uses it the
// way a visitor would, and saves pictures for the agent to look at.
//
//   node look.mjs <url> [url ...] [--out DIR] [--beside OLD_URL]
//                 [--fill NAME=VALUE] [--playwright DIR]
//
// It taps the menu, follows a link from it, sends the form empty, then filled.
// Form requests are stopped in the browser: nothing reaches the server.
// --fill gives a form field a value it accepts, for example --fill zip=10001.
// --beside puts the old page and the new one in one picture, for the owner.
//
// Needs playwright or playwright-core, from the project or from --playwright
// (a folder that has node_modules). Uses its own Chromium, or the Chrome or
// Edge that is already installed. Exit 0 fine, 1 problems, 2 usage, 3 no browser.

import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const opt = { out: 'unrobotic-shots', beside: null, fill: {}, playwright: process.env.UNROBOTIC_PLAYWRIGHT ?? null };
const urls = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') opt.out = args[++i];
  else if (args[i] === '--beside') opt.beside = args[++i];
  else if (args[i] === '--fill') {
    const [, name, value] = (args[++i] ?? '').match(/^([^=]+)=([\s\S]*)$/) ?? [];
    if (name) opt.fill[name] = value;
  } else if (args[i] === '--playwright') opt.playwright = args[++i];
  else urls.push(args[i]);
}
if (!urls.length || urls.some((u) => !/^(https?|file):/.test(u))) {
  console.log('node look.mjs <url> [url ...] [--out DIR] [--beside OLD_URL] [--fill NAME=VALUE] [--playwright DIR]');
  process.exit(2);
}

async function loadPlaywright() {
  const roots = [opt.playwright, process.cwd(), dirname(fileURLToPath(import.meta.url))].filter(Boolean);
  for (const root of roots)
    for (const name of ['playwright', 'playwright-core', '@playwright/test']) {
      try {
        const file = createRequire(join(resolve(root), 'x.js')).resolve(name);
        const mod = await import(pathToFileURL(file).href);
        const chromium = mod.chromium ?? mod.default?.chromium;
        if (chromium) return chromium;
      } catch {}
    }
  return null;
}

const chromium = await loadPlaywright();
let browser = null;
if (chromium)
  for (const o of [{}, { channel: 'chrome' }, { channel: 'msedge' }]) {
    browser = await chromium.launch(o).catch(() => null);
    if (browser) break;
  }
if (!browser) {
  console.error(`No browser to look with. Set one up in a temporary folder and run this again:
  npm install --prefix TMP playwright-core@1.61.1
  node look.mjs <url> --playwright TMP
That uses the Chrome or Edge on this machine. With neither, run "npx playwright@1.61.1 install chromium" first.`);
  process.exit(3);
}

const PHONE = {
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
};
const DESKTOP = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };

mkdirSync(opt.out, { recursive: true });
let problems = 0;
const pictures = [];
const say = (ok, what, detail = '') => {
  if (ok === false) problems++;
  console.log(`  ${ok === false ? 'PROBLEM' : ok === null ? 'LOOK   ' : 'ok     '} ${what}${detail ? `: ${detail}` : ''}`);
};
const slug = (u) => (new URL(u).pathname.replace(/\.html?$/, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home').slice(-60);

async function open(ctx, url) {
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.split('\n')[0]));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  const res = await page.goto(url, { waitUntil: 'load', timeout: 45000 });
  await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
  return { page, errors, status: res?.status() ?? 0 };
}

/** Puts pictures next to each other in one file, so the agent opens fewer. */
async function sheet(shots, size, file, labels = []) {
  const page = await browser.newPage({ viewport: { width: shots.length * (size.w + 24) + 24, height: size.h + (labels.length ? 72 : 48) } });
  await page.setContent(
    `<style>*{box-sizing:border-box;margin:0}body{background:#8a8a8a;display:flex;gap:24px;padding:24px;font:600 18px/24px sans-serif}
     figure{width:${size.w}px;flex:none}img{width:100%;display:block}figcaption{color:#fff;height:24px}</style>` +
      shots.map((b, i) => `<figure>${labels[i] ? `<figcaption>${labels[i]}</figcaption>` : ''}<img src="data:image/png;base64,${b.toString('base64')}"></figure>`).join('')
  );
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => 0))));
  await page.screenshot({ path: file });
  await page.close();
  pictures.push(file);
}

/** Scrolls like a person, so lazy images and scroll effects are in the picture. */
async function scrollThrough(page, name, size, perSheet, max) {
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(400);
  let batch = [], sheets = 0, n = 0, last = -1;
  while (n < max) {
    batch.push(await page.screenshot());
    n++;
    if (batch.length === perSheet) { await sheet(batch, size, join(opt.out, `${name}-${++sheets}.png`)); batch = []; }
    const y = await page.evaluate(() => { scrollBy({ top: innerHeight - 70, behavior: 'instant' }); return Math.round(scrollY); });
    if (y === last) break;
    last = y;
    await page.waitForTimeout(350);
    if (await page.evaluate(() => innerHeight + scrollY >= document.documentElement.scrollHeight - 2) && n < max) {
      batch.push(await page.screenshot());
      break;
    }
  }
  if (batch.length) await sheet(batch, size, join(opt.out, `${name}-${++sheets}.png`));
  if (n >= max) say(null, 'long page', `only the first ${max} screens are in the pictures`);
}

/* ------------------------------------------------------ checks in the page */

const measure = () => {
  const seen = (e) => {
    const r = e.getBoundingClientRect(), c = getComputedStyle(e);
    if (e.checkVisibility && !e.checkVisibility()) return false; // also catches a closed <details>
    return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05 && !e.closest('[aria-hidden=true],[inert]');
  };
  const name = (e) => `${e.tagName.toLowerCase()} "${(e.innerText || e.getAttribute('aria-label') || e.name || '').replace(/\s+/g, ' ').trim().slice(0, 32)}"`;
  // A link inside a sentence may be as small as its line (WCAG 2.5.8), whatever spans it is wrapped in.
  const inText = (e) => {
    if (e.tagName !== 'A' || getComputedStyle(e).display !== 'inline') return false;
    let box = e.parentElement;
    while (box && getComputedStyle(box).display.startsWith('inline')) box = box.parentElement;
    if (!box) return false;
    const beside = [...box.childNodes].map((n) => n.nodeType === 3 || (n.nodeType === 1 && getComputedStyle(n).display === 'inline') ? n.textContent : '').join(' ');
    const links = [...box.querySelectorAll('a')].map((a) => a.textContent).join('');
    return beside.replace(/\s+/g, '').length - links.replace(/\s+/g, '').length > 8;
  };
  const small = [], tight = [];
  for (const e of document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button]')) {
    if (!seen(e) || inText(e)) continue;
    const box = (e.matches('input[type=checkbox],input[type=radio]') && e.closest('label')) || e;
    const r = box.getBoundingClientRect();
    if (r.width < 24 || r.height < 24) small.push(`${name(e)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    else if (r.height < 43.5) tight.push(`${name(e)} ${Math.round(r.width)}x${Math.round(r.height)}`);
  }
  const fields = [...document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=submit]),select,textarea')]
    .filter(seen).filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).map(name);
  const tiny = new Map();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t = walk.nextNode(); t; t = walk.nextNode()) {
    const p = t.parentElement;
    if (t.textContent.trim().length < 2 || !p || !seen(p)) continue;
    const size = parseFloat(getComputedStyle(p).fontSize);
    if (size < 12) tiny.set(t.textContent.trim().slice(0, 30), size);
  }
  const broken = [...document.images].filter((i) => i.complete && !i.naturalWidth && i.currentSrc).map((i) => i.currentSrc);
  return { small, tight, fields, tiny: [...tiny].map(([t, s]) => `"${t}" ${s}px`), broken };
};

const overflow = () => {
  const w = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth <= w + 1) return null;
  const wide = [...document.body.querySelectorAll('*')].filter((e) => {
    const r = e.getBoundingClientRect();
    if (r.right <= w + 1 || r.width < 2) return false;
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(p).overflowX)) return false;
    return true;
  });
  const e = wide.at(-1);
  return `${document.documentElement.scrollWidth}px wide on ${w}px${e ? `, for example ${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? `.${e.className.split(' ')[0]}` : ''}` : ''}`;
};

/** The signs that only show once the page is drawn. */
const signs = () => {
  const out = [];
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden'; };
  const short = (s) => (s ?? '').replace(/\s+/g, ' ').trim().slice(0, 70);
  const all = [...document.body.querySelectorAll('*')].filter(vis);

  const rows = all.filter((p) => {
    const kids = [...p.children].filter(vis);
    if (kids.length !== 3) return false;
    const r = kids.map((k) => k.getBoundingClientRect());
    if (r.some((x) => Math.abs(x.top - r[0].top) > 2 || Math.abs(x.width - r[0].width) > 2 || x.width < 160)) return false;
    const shape = (k) => `${k.tagName}${k.className}${!!k.querySelector('h2,h3,h4')}${!!k.querySelector('svg,i,img')}${!!k.querySelector('p')}`;
    return kids.every((k) => shape(k) === shape(kids[0]) && k.querySelector('h2,h3,h4'));
  });
  if (rows.length) out.push(['three-cards', `${rows.length} rows of three equal cards, first: ${[...rows[0].children].map((k) => short(k.querySelector('h2,h3,h4')?.innerText)).join(' / ')}`]);

  const labels = [...document.querySelectorAll('h1,h2')].filter(vis).map((h) => {
    let p = h.previousElementSibling;
    if (!p && h.parentElement && h.parentElement.firstElementChild === h) p = h.parentElement.previousElementSibling;
    if (!p || !vis(p) || p.matches('nav,ol,ul,h1,h2,h3,img,picture,figure,svg,header') || p.closest('nav') || p.querySelector('h1,h2,h3,img,nav,ol')) return null;
    const t = short(p.innerText);
    return t && t.split(' ').length <= (h.tagName === 'H1' ? 12 : 8) && !/[.!?:]$/.test(t) && !/\b\d{4}\b/.test(t) && parseFloat(getComputedStyle(p).fontSize) < parseFloat(getComputedStyle(h).fontSize) / 1.5 ? { t, h1: h.tagName === 'H1' } : null;
  }).filter(Boolean);
  if (labels.some((l) => l.h1)) out.push(['badge', `a label above the main headline: "${labels.find((l) => l.h1).t}"`]);
  if (labels.filter((l) => !l.h1).length > 1) out.push(['eyebrow', `${labels.filter((l) => !l.h1).length} small labels above section headings, for example "${labels.find((l) => !l.h1).t}"`]);

  const glass = all.filter((e) => { const c = getComputedStyle(e); return /blur/.test(c.backdropFilter || '') && !/(fixed|sticky)/.test(c.position) && ![...(function* () { for (let p = e.parentElement; p; p = p.parentElement) yield p; })()].some((p) => /(fixed|sticky)/.test(getComputedStyle(p).position)); });
  if (glass.length) out.push(['glass', `${glass.length} elements with blurred glass`]);
  const grad = all.filter((e) => { const c = getComputedStyle(e); return /text/.test(c.webkitBackgroundClip || c.backgroundClip || '') && /gradient/.test(c.backgroundImage); });
  if (grad.length) out.push(['gradient-text', `"${short(grad[0].innerText)}"`]);
  const purple = all.filter((e) => {
    const g = getComputedStyle(e).backgroundImage;
    if (!/gradient/.test(g)) return false;
    return [...g.matchAll(/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/g)].some(([, r, gr, b, a]) => {
      const v = [+r, +gr, +b], max = Math.max(...v), d = max - Math.min(...v);
      if (+(a ?? 1) < 0.15 || max < 60 || d / max < 0.35) return false;
      const h = ((max === v[0] ? ((v[1] - v[2]) / d) % 6 : max === v[1] ? (v[2] - v[0]) / d + 2 : (v[0] - v[1]) / d + 4) * 60 + 360) % 360;
      return h >= 248 && h <= 315;
    });
  });
  if (purple.length) out.push(['purple-gradient', `${purple.length} elements`]);
  if (/^["']?inter(?![a-su-z])/i.test(getComputedStyle(document.body).fontFamily)) out.push(['inter', getComputedStyle(document.body).fontFamily.split(',')[0]]);
  if (document.querySelector('svg.lucide,[data-lucide]')) out.push(['lucide', `${document.querySelectorAll('svg.lucide,[data-lucide]').length} icons`]);
  return out;
};

/* -------------------------------------------------------- using the page */

async function tryMenu(ctx, url, name) {
  const { page } = await open(ctx, url);
  try {
    const found = await page.evaluate(() => {
      const top = [...document.querySelectorAll('button,summary,[role=button],label[for],a[href^="#"]')].filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width > 1 && r.height > 1 && r.top < 140 && r.bottom > 0 && getComputedStyle(e).visibility !== 'hidden';
      });
      const score = (e) => {
        const t = `${e.innerText} ${e.getAttribute('aria-label') ?? ''} ${e.className} ${e.id}`.toLowerCase();
        return (/menu|meni|nav|burger|hamb|menü/.test(t) ? 4 : 0) + (e.matches('[aria-expanded],[aria-controls],[aria-haspopup],summary,[popovertarget]') ? 2 : 0) - (/lang|jezik|theme|search|cart/.test(t) ? 3 : 0);
      };
      const best = top.sort((a, b) => score(b) - score(a))[0];
      if (!best || score(best) < 2) return false;
      best.setAttribute('data-unrobotic-menu', '');
      return true;
    });
    if (!found) return say(null, 'menu', 'no menu button on the phone. Check in the picture that every page can still be reached');
    // Links a finger can really press: visible, on screen and not covered.
    const reachable = () => page.evaluate(() => [...document.querySelectorAll('a[href]')].filter((a) => {
      const r = a.getBoundingClientRect();
      if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight || getComputedStyle(a).visibility === 'hidden') return false;
      const at = document.elementFromPoint(Math.min(innerWidth - 1, r.left + r.width / 2), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)));
      return at && (a === at || a.contains(at));
    }).map((a) => a.href));
    const visible = () => page.evaluate(() => [...document.querySelectorAll('a[href]')].filter((a) => { const r = a.getBoundingClientRect(); return r.width > 1 && r.top < innerHeight && r.bottom > 0 && a.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false; }).map((a) => a.href));
    const before = new Set(await visible());
    const button = page.locator('[data-unrobotic-menu]');
    await button.tap({ timeout: 4000 });
    await page.waitForTimeout(700);
    const file = join(opt.out, `${name}-phone-menu.png`);
    await page.screenshot({ path: file });
    pictures.push(file);
    const fresh = (await visible()).filter((h) => !before.has(h));
    if (!fresh.length) return say(false, 'menu', 'tapped it and no new links appeared');
    const can = new Set(await reachable());
    const dead = fresh.filter((h) => !can.has(h));
    if (dead.length === fresh.length) return say(false, 'menu', 'it opens, but its links cannot be pressed (something covers them, or pointer-events is none)');
    const target = fresh.find((h) => can.has(h) && h.split('#')[0] !== url.split('#')[0]) ?? fresh.find((h) => can.has(h));
    const from = await page.evaluate(() => `${location.href}|${Math.round(scrollY)}`);
    const i = await page.evaluate((h) => [...document.querySelectorAll('a[href]')].findIndex((a) => { const r = a.getBoundingClientRect(); return a.href === h && r.width > 1 && r.top < innerHeight && r.bottom > 0 && a.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }), target);
    await page.locator('a[href]').nth(i).tap({ timeout: 4000 });
    await page.waitForTimeout(1200);
    const to = await page.evaluate(() => `${location.href}|${Math.round(scrollY)}`).catch(() => 'left the page');
    say(from !== to, 'menu', from !== to ? `opens, shows ${fresh.length} links that were not on the screen, tapping one goes to ${new URL(target).pathname}${new URL(target).hash}` : `tapping ${target} did nothing`);
  } catch (e) {
    say(false, 'menu', `could not be tapped (${e.message.split('\n')[0]})`);
  } finally {
    await page.close();
  }
}

async function tryForms(ctx, url, name) {
  const { page } = await open(ctx, url);
  try {
    const count = await page.evaluate(() => {
      let n = 0;
      for (const f of document.forms) {
        const r = f.getBoundingClientRect();
        if (r.width > 1 && r.height > 1 && !f.matches('[role=search]') && f.querySelector('input:not([type=search]):not([type=hidden]),textarea')) f.setAttribute('data-unrobotic-form', String(n++));
      }
      return n;
    });
    for (let i = 0; i < count; i++) {
      let sent = null;
      // From here on nothing that carries data leaves the browser.
      await page.unrouteAll();
      await page.route('**/*', (route) => {
        const r = route.request();
        if (r.method() === 'GET' && !r.isNavigationRequest()) return route.continue();
        sent = `${r.method()} ${new URL(r.url()).pathname}`;
        return r.isNavigationRequest() ? route.fulfill({ status: 200, contentType: 'text/html', body: '<title>stopped</title>' }) : route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
      });
      const form = page.locator(`[data-unrobotic-form="${i}"]`);
      const button = form.locator('button:not([type=button]):not([type=reset]),input[type=submit]').first();
      if (!(await button.count())) { say(null, `form ${i + 1}`, 'has no submit button'); continue; }
      await button.scrollIntoViewIfNeeded();
      await button.tap({ timeout: 4000 });
      await page.waitForTimeout(600);
      const empty = sent;
      if (empty) { say(false, `form ${i + 1}`, 'an empty form is sent'); continue; }
      const told = await form.evaluate((f) => ({
        invalid: f.querySelectorAll(':invalid,[aria-invalid=true]').length,
        focus: f.contains(document.activeElement) && document.activeElement.matches('input,select,textarea'),
        message: [...f.querySelectorAll('[role=alert],[aria-live],[id*=err],[class*=err]')].some((e) => e.innerText?.trim() && e.getBoundingClientRect().height > 1),
      }));
      const file = join(opt.out, `${name}-phone-form${count > 1 ? i + 1 : ''}.png`);
      await page.screenshot({ path: file });
      pictures.push(file);
      for (const field of await form.locator('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=file]),select,textarea').all()) {
        // Spam traps sit off the screen or have no size; a person never fills them.
        const box = await field.boundingBox().catch(() => null);
        if (!box || box.width < 3 || box.x < -50 || !(await field.isVisible()) || !(await field.isEditable().catch(() => false))) continue;
        const about = await field.evaluate((e) => ({ kind: e.tagName === 'INPUT' ? e.type : e.tagName.toLowerCase(), names: [e.name, e.id], hint: `${e.name} ${e.id} ${e.autocomplete}`.toLowerCase() }));
        const { kind } = about;
        const given = about.names.map((n) => opt.fill[n]).find((v) => v !== undefined);
        if (kind === 'checkbox' || kind === 'radio') await field.check({ force: true }).catch(() => {});
        else if (kind === 'select') await (given ? field.selectOption(given) : field.selectOption({ index: 1 })).catch(() => {});
        else await field.fill(given
          ?? { email: 'test@example.com', tel: '+12025550100', number: '2', url: 'https://example.com', date: '2030-01-15', time: '10:00', textarea: 'Test message. It is stopped in the browser and never sent.' }[kind]
          ?? (/mail/.test(about.hint) ? 'test@example.com' : /phone|mobile|\btel/.test(about.hint) ? '+12025550100' : /post-?code|postal|zip/.test(about.hint) ? '10001' : /name|ime/.test(about.hint) ? 'Test Person' : 'Test 123')).catch(() => {});
      }
      await page.waitForTimeout(2500); // some forms refuse a reply that is too fast
      const lines = () => page.evaluate(() => document.body.innerText.split('\n').map((l) => l.trim()).filter(Boolean)).catch(() => []);
      const before = new Set(await lines());
      await button.tap({ timeout: 4000 }).catch(() => {});
      await page.waitForTimeout(1500);
      let still = [];
      const answer = (await lines()).find((l) => !before.has(l));
      const after = file.replace(/\.png$/, '-after.png');
      await page.screenshot({ path: after });
      pictures.push(after);
      const refused = `empty is refused (${told.message ? 'message shown' : 'browser message only'}${told.focus ? ', focus on the field' : ''})`;
      if (sent) say(true, `form ${i + 1}`, `${refused}, filled goes to ${sent}, stopped here`);
      else if (await form.evaluate((f) => [...f.querySelectorAll(':invalid,[aria-invalid=true]')].map((e) => e.name || e.id).filter(Boolean)).then((l) => (still = [...new Set(l)]).length, () => 0))
        say(null, `form ${i + 1}`, `${refused}. The test values for ${still.join(', ')} are refused too. Run again with --fill ${still[0]}=VALUE`);
      else if (answer) say(null, `form ${i + 1}`, `${refused}, filled sends nothing, and the page says "${answer.slice(0, 80)}". Make sure it does not claim to be sent`);
      else say(false, `form ${i + 1}`, 'filled in, but nothing is sent and nothing on the page changes');
      break; // the page may have changed after sending
    }
    if (count > 1) say(null, 'forms', `${count} on the page, the first one was tried`);
  } catch (e) {
    say(false, 'form', e.message.split('\n')[0]);
  } finally {
    await page.close();
  }
}

/** Two speed numbers on a slowed phone. A quick look, not Lighthouse. */
async function trySpeed(url) {
  const ctx = await browser.newContext(PHONE);
  try {
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.addInitScript(() => {
      window.__u = { lcp: 0, cls: 0, what: '' };
      new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__u.lcp = e.startTime; window.__u.what = e.element?.tagName.toLowerCase() ?? ''; } }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__u.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(url, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(2500);
    const v = await page.evaluate(() => window.__u);
    say(v.lcp <= 2500 && v.cls <= 0.1 ? true : null, 'speed', `on a slowed phone the largest content (${v.what}) shows after ${(v.lcp / 1000).toFixed(1)} s, good is 2.5. Layout shift ${v.cls.toFixed(2)}, good is 0.1`);
  } catch (e) {
    say(null, 'speed', `not measured (${e.message.split('\n')[0]})`);
  } finally {
    await ctx.close();
  }
}

/* ------------------------------------------------------------------ run */

for (const url of urls) {
  const name = slug(url);
  console.log(`\n${url}`);
  const phone = await browser.newContext(PHONE);
  const desk = await browser.newContext(DESKTOP);
  try {
    const { page, errors, status } = await open(phone, url);
    if (status >= 400) say(false, 'page', `answered ${status}`);
    await scrollThrough(page, `${name}-phone`, { w: 390, h: 844 }, 4, 32);
    // Sections skipped by content-visibility have no text to measure.
    await page.addStyleTag({ content: '*{content-visibility:visible!important}' });
    await page.waitForTimeout(200);
    const m = await page.evaluate(measure);
    const few = (a, n = 4) => `${a.slice(0, n).join(', ')}${a.length > n ? ` and ${a.length - n} more` : ''}`;
    say(m.small.length === 0, 'tap targets', m.small.length ? `under 24px: ${few(m.small)}` : 'none under 24px');
    if (m.tight.length) say(null, 'tap targets', `${m.tight.length} between 24 and 44px high, 44 is comfortable: ${few(m.tight, 3)}`);
    if (m.fields.length) say(false, 'fields', `text under 16px makes an iPhone zoom in: ${few(m.fields)}`);
    if (m.tiny.length) say(null, 'small text', `under 12px: ${few(m.tiny)}`);
    if (m.broken.length) say(false, 'images', few(m.broken));
    for (const width of [320, 360, 390]) {
      await page.setViewportSize({ width, height: 740 });
      await page.waitForTimeout(200);
      const o = await page.evaluate(overflow);
      if (o) say(false, `sideways scroll at ${width}`, o);
    }
    await page.close();
    await tryMenu(phone, url, name);
    await tryForms(phone, url, name);
    await trySpeed(url);

    const d = await open(desk, url);
    await scrollThrough(d.page, `${name}-desktop`, { w: 1440, h: 900 }, 2, 16);
    await d.page.addStyleTag({ content: '*{content-visibility:visible!important}' });
    for (const width of [820, 1024, 1440]) {
      await d.page.setViewportSize({ width, height: 900 });
      await d.page.waitForTimeout(200);
      const o = await d.page.evaluate(overflow);
      if (o) say(false, `sideways scroll at ${width}`, o);
    }
    await d.page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    for (const [id, text] of await d.page.evaluate(signs)) say(null, id, `${text}. Needs a reason, or has to go`);
    const all = [...new Set([...errors, ...d.errors])];
    if (all.length) say(false, 'errors', few(all, 3));
    await d.page.close();

    if (opt.beside && url === urls[0]) {
      for (const [ctx, size, label] of [[phone, { w: 390, h: 844 }, 'phone'], [desk, { w: 1440, h: 900 }, 'desktop']]) {
        const shots = [];
        for (const u of [opt.beside, url]) {
          const p = await open(ctx, u);
          await p.page.waitForTimeout(800);
          shots.push(await p.page.screenshot());
          await p.page.close();
        }
        await sheet(shots, size, join(opt.out, `beside-${label}.png`), ['Before', 'After']);
      }
    }
  } catch (e) {
    say(false, 'page', e.message.split('\n')[0]);
  } finally {
    await phone.close();
    await desk.close();
  }
}
await browser.close();

console.log(`\n${problems} problems. Open every picture and look at it, the list above does not see what is ugly:`);
for (const p of pictures) console.log(`  ${resolve(p)}`);
process.exit(problems ? 1 : 0);
