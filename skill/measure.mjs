#!/usr/bin/env node
// Opens a page that is running and measures it: layout, touch, focus, names, contrast, movement and long content. Presses only Tab, unless --press names something to open first.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { addressOf, chrome, stop } from './chrome.mjs';

const all = ['layout', 'touch', 'focus', 'names', 'contrast', 'motion', 'stress'];
const usage = `Usage: node measure.mjs <address> [--only ${all.join(',')}] [--widths 360,768,1280] [--out folder] [--wait 1200] [--press "Filters"]
Says what is wrong and where, and saves a picture at every width, light and dark. Ends with 1 if it found something.`;
const argv = process.argv.slice(2);
const option = (name) => { const i = argv.indexOf(`--${name}`); if (i < 0) return; const v = argv.splice(i, 2)[1]; if (!v || v.startsWith('--')) stop(`--${name} needs a value.\n${usage}`); return v; };
const only = option('only')?.split(',') ?? all;
const widths = (option('widths') ?? '360,768,1280').split(',').map(Number);
const wait = Number(option('wait') ?? 1200);
const given = option('out');
const press = option('press')?.split('>').map((x) => x.trim()).filter(Boolean) ?? [];
if (argv.length !== 1) stop(usage);
const wrong = only.find((x) => !all.includes(x));
if (wrong) stop(`There is no check called ${wrong}.\n${usage}`);
if (widths.some((w) => !(w >= 240 && w <= 3840))) stop('--widths takes numbers from 240 to 3840, such as 360,768,1280.');
const url = addressOf(argv[0]);
const out = given ? resolve(given) : mkdtempSync(join(tmpdir(), 'fraction-measure-'));
try { mkdirSync(out, { recursive: true }); } catch { stop(`${out} cannot be used for the pictures. Is there a file with that name?`); }

/** Runs inside the page. Everything a check needs to name an element and to tell whether it is seen. */
const helpers = `
  const __f = {
    seen: (e) => { if (!e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && !e.closest('[aria-hidden="true"], [inert]'); },
    say: (e) => { const words = (e.getAttribute('aria-label') || e.innerText || e.value || e.getAttribute('placeholder') || '').trim().replace(/\\s+/g, ' ').slice(0, 40); const c = typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.') : ''; return e.tagName.toLowerCase() + (c || (e.id ? '#' + e.id : __f.near(e))) + (words ? ' "' + words + '"' : ''); },
    near: (e) => { const p = e.parentElement?.closest('body [class]'); return p && typeof p.className === 'string' ? ' in .' + p.className.trim().split(/\\s+/)[0] : ''; },
    press: 'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=checkbox], [role=radio], [role=switch], [role=tab], [role=menuitem], [role=option], [tabindex]:not([tabindex="-1"])',
    once: (list) => [...new Set(list)],
  };`;
const inside = (body) => `(() => { ${helpers} ${body} })()`;

const checks = {
  layout: inside(`
    const wide = Math.min(document.documentElement.clientWidth, __WIDTH__), sideways = [], cut = [], small = [];
    if (document.documentElement.scrollWidth > wide + 1) {
      for (const e of document.body.querySelectorAll('*')) { const r = e.getBoundingClientRect(); if (r.right <= wide + 1 || !__f.seen(e)) continue;
        let held = false; for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') { held = true; break; }
        if (!held && ![...e.children].some((c) => c.getBoundingClientRect().right > wide + 1)) sideways.push(__f.say(e) + ', ' + Math.round(r.right - wide) + 'px past the edge'); }
      if (!sideways.length) sideways.push('the page itself is ' + (document.documentElement.scrollWidth - wide) + 'px too wide');
    }
    for (const e of document.body.querySelectorAll('*')) { if (!__f.seen(e) || ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue; const s = getComputedStyle(e);
      if (parseFloat(s.fontSize) < 12) small.push(__f.say(e) + ', ' + parseFloat(s.fontSize) + 'px');
      if (e.matches('input, textarea, select') || s.webkitLineClamp !== 'none') continue;
      const x = e.scrollWidth > e.clientWidth + 1 && ['hidden', 'clip'].includes(s.overflowX), y = e.scrollHeight > e.clientHeight + 3 && ['hidden', 'clip'].includes(s.overflowY);
      if ((x || y) && e.clientWidth > 1 && e.clientHeight > 1) cut.push(__f.say(e) + (s.textOverflow === 'ellipsis' ? ', ends in …' : ', cut with no sign')); }
    // Words against the glass, and two boxes with nothing between them: both mean that the page has no padding or gap of its own.
    const edge = [], touching = [];
    if (wide < 600) { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), range = document.createRange(); for (let n; (n = w.nextNode());) { const e = n.parentElement; if (!n.data.trim() || !__f.seen(e)) continue; range.selectNodeContents(n); const r = range.getBoundingClientRect(); if (r.width < 2 || r.right <= 0 || r.left >= wide) continue;
      let held = false; for (let p = e; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible' && p.scrollWidth > p.clientWidth + 1) { held = true; break; }
      if (!held && r.left < 8) edge.push(__f.say(e) + ', ' + Math.round(r.left) + 'px from the edge'); } }
    const boxes = [...document.body.querySelectorAll('*')].filter((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return r.width > 160 && r.height > 40 && parseFloat(s.borderTopWidth) > 0 && parseFloat(s.borderBottomWidth) > 0 && parseFloat(s.borderBottomLeftRadius) > 0 && parseFloat(s.borderTopLeftRadius) > 0 && __f.seen(e); }).slice(0, 300);
    for (const a of boxes) for (const b of boxes) { if (a === b || a.contains(b) || b.contains(a)) continue; const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); if (Math.abs(q.top - p.bottom) < 3 && Math.min(p.right, q.right) - Math.max(p.left, q.left) > Math.min(p.width, q.width) / 2) touching.push(__f.say(b) + ' sits against ' + __f.say(a)); }
    return { edge: __f.once(edge), touching: __f.once(touching), sideways: __f.once(sideways), cut: __f.once(cut), small: __f.once(small) };`),
  // A small drawing can have a larger area round it, so this feels for the edges and does not trust the box.
  touch: inside(`
    const bad = [];
    for (const e of document.querySelectorAll(__f.press)) { if (!__f.seen(e) || e.disabled) continue; const s = getComputedStyle(e);
      if (s.display === 'inline' && e.matches('a') && e.parentElement.innerText.trim() !== e.innerText.trim()) continue;
      e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); const target = e.labels?.[0] ?? e; const r = e.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const mine = (x, y) => { const h = document.elementFromPoint(x, y); return !!h && (e.contains(h) || target.contains(h) || h.contains(e) && (h.matches('label, a, button') || e.matches('input, textarea') && getComputedStyle(h).cursor === 'text')); };
      if (!mine(cx, cy)) continue;
      const reach = (dx, dy) => { let n = 0; while (n < 24 && mine(cx + dx * (n + 1), cy + dy * (n + 1))) n++; return n; };
      const sides = [reach(1, 0), reach(-1, 0), reach(0, 1), reach(0, -1)], w = sides[0] + sides[1] + 1, h = sides[2] + sides[3] + 1, whole = target.getBoundingClientRect();
      // The feeling stops at 24 each way, so past that the box says how large it is.
      const [ww, hh] = [[w, r.width, whole.width, Math.max(sides[0], sides[1])], [h, r.height, whole.height, Math.max(sides[2], sides[3])]].map(([felt, box, all, far]) => Math.round(far >= 24 ? Math.max(felt, box, all) : Math.max(felt, Math.min(box, 48))));
      if (Math.min(ww, hh) < 24) bad.push(__f.say(e) + ', ' + ww + ' by ' + hh + ', too small to press reliably'); else if (hh < 36 || ww < 36) bad.push(__f.say(e) + ', ' + ww + ' by ' + hh); }
    scrollTo(0, 0); return __f.once(bad);`),
  // Large words can leave a column one letter wide, or lie on top of each other, and still fit the page.
  crowded: inside(`
    const out = [], had = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), range = document.createRange();
    for (let n; (n = w.nextNode()) && had.length < 500;) { const e = n.parentElement, t = n.data.trim(); if (t.length < 2 || !__f.seen(e) || e.closest('svg, select, textarea, pre, code')) continue; range.selectNodeContents(n); const r = range.getBoundingClientRect(), s = getComputedStyle(e), size = parseFloat(s.fontSize), line = parseFloat(s.lineHeight) || size * 1.3;
      if (r.width < 2 || r.height < 2) continue; let still = false; for (let p = e; p; p = p.parentElement) if (['fixed', 'sticky', 'absolute'].includes(getComputedStyle(p).position)) { still = true; break; }
      const lines = Math.round(r.height / line), longest = Math.max(...t.split(/\\s+/).map((x) => x.length));
      if (longest > 4 && r.width < size * 2 && lines > 3) out.push(__f.say(e) + ', squeezed to ' + Math.round(r.width) + 'px wide');
      if (!still) had.push([e, r]); }
    for (let i = 0; i < had.length; i++) for (let j = i + 1; j < had.length; j++) { const [a, p] = had[i], [b, q] = had[j]; if (a.contains(b) || b.contains(a)) continue; if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 6 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 8) out.push(__f.say(b) + ' lies over ' + __f.say(a)); }
    return __f.once(out);`),
  contrast: inside(`
    const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); c.canvas.width = c.canvas.height = 1;
    const rgb = (v) => { c.clearRect(0, 0, 1, 1); c.fillStyle = '#000'; c.fillStyle = v; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
    const light = (v) => { const [r, g, b] = v.map((x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const bad = []; let unsure = 0;
    for (const e of document.body.querySelectorAll('*')) { if (!__f.seen(e) || ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || e.closest(':disabled, [aria-disabled="true"]')) continue;
      const s = getComputedStyle(e), layers = []; let picture = false, solid = false, fade = 1;
      for (let p = e; p; p = p.parentElement) { const q = getComputedStyle(p); fade *= +q.opacity; if (!solid) { if (q.backgroundImage !== 'none') picture = true; const b = rgb(q.backgroundColor); if (b[3]) layers.push(b); if (b[3] === 1) solid = true; } }
      if (picture) { unsure++; continue; }
      let under = matchMedia('(prefers-color-scheme: dark)').matches && getComputedStyle(document.documentElement).colorScheme.includes('dark') ? [18, 18, 18, 1] : [255, 255, 255, 1];
      for (const b of layers.reverse()) under = over(b, under);
      const ink = rgb(s.color); ink[3] *= fade; const [a, b] = [light(over(ink, under)), light(under)].sort((x, y) => y - x); const ratio = (a + 0.05) / (b + 0.05);
      const size = parseFloat(s.fontSize), needs = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5;
      if (ratio < needs - 0.05) bad.push(__f.say(e) + ', ' + ratio.toFixed(1) + ' to 1, needs ' + needs); }
    return { bad: __f.once(bad), unsure };`),
  page: inside(`
    const out = [], hs = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role=heading]')].filter(__f.seen).map((e) => [+(e.getAttribute('aria-level') || e.tagName[1]), __f.say(e)]);
    if (!document.querySelector('meta[name=viewport]')) out.push('there is no viewport meta tag, so a phone draws the page at desktop width and shrinks it');
    if (!document.documentElement.lang) out.push('the html element has no lang');
    if (!document.title.trim()) out.push('the page has no title');
    if (!document.querySelector('main, [role=main]')) out.push('there is no main element, so nobody can skip to the content');
    if (document.querySelectorAll('main, [role=main]').length > 1) out.push('there are ' + document.querySelectorAll('main, [role=main]').length + ' main elements, where one is right');
    const ones = hs.filter(([n]) => n === 1).length; if (ones !== 1) out.push(ones ? ones + ' headings of level 1, where one is right' : 'no heading of level 1');
    hs.forEach(([n, t], i) => { if (i && n > hs[i - 1][0] + 1) out.push(t + ' jumps from level ' + hs[i - 1][0] + ' to ' + n); });
    for (const i of document.images) if (!i.hasAttribute('alt') && !i.closest('[aria-hidden="true"]') && !['presentation', 'none'].includes(i.getAttribute('role'))) out.push('img ' + i.currentSrc.split('/').pop().slice(0, 40) + ' has no alt');
    const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); for (const x of new Set(ids.filter((v, i) => ids.indexOf(v) !== i))) out.push('two elements have the id ' + x);
    for (const e of document.body.querySelectorAll('*')) { if (getComputedStyle(e).cursor !== 'pointer' || !__f.seen(e) || e.closest(__f.press + ', label') || e.querySelector(__f.press) || getComputedStyle(e.parentElement).cursor === 'pointer') continue; out.push(__f.say(e) + ' looks pressable, but the keyboard cannot reach it'); }
    return __f.once(out);`),
  // Under reduced motion only fading is left.
  still: inside(`
    const moves = /^(all|transform|translate|scale|rotate|width|height|max-height|top|left|right|bottom|inset.*|margin.*|padding.*|grid-template.*|flex.*)$/, bad = [];
    const long = (v) => v.split(',').map((x) => parseFloat(x) * (x.trim().endsWith('ms') ? 1 : 1000));
    for (const e of document.querySelectorAll('*')) { const s = getComputedStyle(e), t = long(s.transitionDuration), p = s.transitionProperty.split(',').map((x) => x.trim()); const i = p.findIndex((x, n) => moves.test(x) && t[n % t.length] > 10); if (i >= 0 && s.display !== 'none') bad.push(__f.say(e).replace(/ ".*/, '') + ' still moves (' + p[i] + ', ' + t[i % t.length] + ' ms)'); }
    for (const a of document.getAnimations()) { if (a.playState !== 'running' || a instanceof CSSTransition) continue; const k = a.effect?.getKeyframes?.() ?? []; if (k.some((x) => ['transform', 'translate', 'scale', 'rotate', 'width', 'height', 'left', 'top'].some((y) => y in x))) bad.push(__f.say(a.effect.target).replace(/ ".*/, '') + ' still runs ' + (a.animationName ?? 'an animation')); }
    return __f.once(bad);`),
  moving: inside(`
    const out = [], layout = /\\b(width|height|top|left|right|bottom|margin|padding)\\b/;
    const read = (rules) => { for (const r of rules) { if (r.cssRules && !(r instanceof CSSKeyframesRule)) read(r.cssRules); if (!r.style || !r.selectorText || /\\.ds-/.test(r.selectorText)) continue;
      // One stylesheet often serves every page. Only what this page uses is its fault.
      try { if (!document.querySelector(r.selectorText.replace(/::[\\w-]+(\\([^)]*\\))?|:(hover|active|focus|focus-visible|focus-within|visited|target)\\b/g, '') || '*')) continue; } catch {}
      const t = r.style.transition || r.style.transitionProperty, all = r.style.cssText; if (!t && !r.style.animation) continue; const name = r.selectorText.slice(0, 60);
      if (/(^|,)\\s*all\\b/.test(t) || /^\\s*[\\d.]+m?s/.test(t)) out.push(name + ' moves everything (transition: all)');
      if (layout.test(t)) out.push(name + ' moves ' + layout.exec(t)[1] + ', which makes the page work out its layout on every frame');
      if (!/var\\(--motion/.test(all) && /[\\d.]m?s/.test(t + r.style.animation)) out.push(name + ' has its own time and curve, not a motion token');
      const ms = [...(t + ' ' + r.style.animation).matchAll(/(?<![\\w.-])([\\d.]+)(m?s)\\b/g)].map((m) => m[1] * (m[2] === 's' ? 1000 : 1)); if (Math.max(0, ...ms) > 600 && !/infinite/.test(r.style.animation)) out.push(name + ' takes ' + Math.max(...ms) + ' ms, which people wait for'); } };
    for (const s of document.styleSheets) try { read(s.cssRules); } catch {}
    for (const a of document.getAnimations()) if (a.effect?.getComputedTiming().iterations === Infinity && !/(^|\\s)ds-/.test(a.effect.target?.className ?? '')) out.push(__f.say(a.effect.target) + ' never stops moving');
    return __f.once(out);`),
};
/** Words grow by about two fifths when they are translated, and names are longer than the one in the drawing. */
const stretch = `(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), list = []; while (w.nextNode()) list.push(w.currentNode);
  for (const n of list) { const t = n.data.trim(); if (t.length < 2 || n.parentElement.closest('script, style, svg, [aria-hidden="true"]') || /^[\\d\\s.,:%£$€+-]+$/.test(t)) continue; const more = Math.max(3, Math.round(t.length * 0.4)); n.data = n.data.trimEnd() + ' ' + t.repeat(Math.ceil(more / t.length)).slice(0, more).trim(); } })()`;
const frozen = `(() => { const s = document.createElement('style'); s.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }'; document.head.append(s); })()`;
const marks = `const look = (e) => { let t = ''; for (let p = e, i = 0; p && i < 4; p = p.parentElement, i++) for (const k of [null, '::before', '::after']) { const s = getComputedStyle(p, k); t += [s.outlineStyle === 'none' ? 0 : s.outlineWidth + s.outlineColor, s.boxShadow, s.borderColor, s.backgroundColor, s.textDecorationLine, s.color, s.opacity, s.transform].join('|') + ';'; } return t; };`;

/** Tab through the page as a person would. */
async function focus(tab) {
  await tab.js(`(() => { ${helpers} ${marks} window.__f = __f; window.__look = look; window.__at = []; })()`);
  await tab.js(frozen);
  const notes = [];
  let stuck = 0, stops = 0, ends = 0;
  for (let i = 0; i < 250; i++) {
    for (const type of ['keyDown', 'keyUp']) await tab.go('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    const now = await tab.js(`(() => { const e = document.activeElement; if (!e || e === document.body || e === document.documentElement) return 'end'; const i = __at.findIndex((x) => x.e === e); if (i >= 0) return i === __at.length - 1 ? 'stuck' : 'round'; const r = e.getBoundingClientRect(); __at.push({ e, on: __look(e), out: r.width < 1 || r.height < 1 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth }); return 'next'; })()`);
    // A frame, such as a video, holds several stops that look like one from here.
    if (now === 'stuck') { if (++stuck > 12) { notes.push(`${await tab.js('__f.say(document.activeElement)')} keeps the focus, so Tab cannot leave it`); break; } } else stuck = 0;
    // An open dialog starts somewhere inside, so go past its end once to meet what is before that.
    if (now === 'end' && !ends++ && await tab.js(`!!document.querySelector('dialog[open]')`)) continue;
    if (now === 'end' || now === 'round') break;
    if (now === 'next') stops++;
  }
  notes.push(...await tab.js(`(() => { document.activeElement?.blur(); const out = []; for (const { e, on, out: away } of __at) { if (!e.isConnected) continue; if (away) out.push(__f.say(e) + ' is out of sight when it has the focus'); else if (__look(e) === on) out.push(__f.say(e) + ' looks the same with and without the focus'); if (e.tabIndex > 0) out.push(__f.say(e) + ' has tabindex ' + e.tabIndex + ', which breaks the order'); } return __f.once(out); })()`));
  return { notes, stops };
}
const roles = ['button', 'link', 'textbox', 'searchbox', 'combobox', 'checkbox', 'radio', 'switch', 'slider', 'spinbutton', 'tab', 'menuitem', 'dialog', 'img'];
async function names(tab) {
  await tab.go('Accessibility.enable');
  const { nodes } = await tab.go('Accessibility.getFullAXTree');
  const bad = [];
  for (const n of nodes.filter((x) => !x.ignored && roles.includes(x.role?.value) && !x.name?.value?.trim() && x.backendDOMNodeId).slice(0, 40)) {
    const { object } = await tab.go('DOM.resolveNode', { backendNodeId: n.backendDOMNodeId });
    const { result } = await tab.go('Runtime.callFunctionOn', { objectId: object.objectId, returnByValue: true, functionDeclaration: `function () { ${helpers} return __f.say(this); }` });
    bad.push(`${result.value} is a ${n.role.value} with no name`);
  }
  return [...new Set(bad)];
}

// ---- Measure ----
const found = new Map();
/** The same fault at several widths is one line. */
const note = (check, title, fix, lines, where) => {
  if (!lines.length) return;
  const key = `${check}|${title}`;
  if (!found.has(key)) found.set(key, { check, title, fix, lines: new Map() });
  const { lines: had } = found.get(key);
  for (const l of lines) had.set(l, [...(had.get(l) ?? []), where]);
};
const asked = (x) => only.includes(x);
const { open: blank } = await chrome();
/** What each tab showed first. A page that can fail or change by itself is not one page. */
const saw = new Map();
const open = async (where, how) => {
  const tab = await blank(where, how);
  // What loads is given up to three more seconds to arrive and stand still.
  if (how.wait >= 1000) await tab.js(`(async () => { let was = ''; for (let i = 0; i < 10; i++) { const now = document.body.innerText + document.querySelectorAll('[aria-busy=true]').length; if (now === was) break; was = now; await new Promise((r) => setTimeout(r, 300)); } })()`);
  for (const words of press) {
    let at; for (let i = 0; i < 12 && !at; i++) { if (i) await new Promise((done) => setTimeout(done, 300)); at = await tab.js(`(() => { ${helpers} const want = ${JSON.stringify(words)}.toLowerCase(); const named = (e) => (e.getAttribute('aria-label') || e.innerText || e.value || '').trim().replace(/\\s+/g, ' ').toLowerCase(); const top = [...document.querySelectorAll('dialog[open], [popover]:popover-open')].at(-1) ?? document; const all = [...top.querySelectorAll(__f.press)].filter(__f.seen); const e = all.find((x) => named(x) === want) ?? all.find((x) => named(x).includes(want)); if (!e) return null; e.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; })()`); }
    if (!at) { await tab.close(); throw new Error(`Nothing called "${words}" can be pressed at ${how.width}`); }
    for (const type of ['mousePressed', 'mouseReleased']) await tab.go('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'left', clickCount: 1 });
    await new Promise((done) => setTimeout(done, 700));
  }
  const first = await tab.js(`(document.querySelector('h1')?.innerText || document.title || '').trim().slice(0, 60) + ([...document.querySelectorAll('[role=alert]')].some((e) => e.innerText.trim() && e.checkVisibility()) ? ', with an alert showing' : '')`);
  if (how.wait >= 1000) saw.set(first, (saw.get(first) ?? 0) + 1);
  return tab;
};
const errors = new Set(), notes = [], pictures = [], missed = [];
const work = [];
for (const width of widths) for (const dark of [false, true]) work.push(async () => {
  const touch = width < 1024, where = `${width}${dark ? ' dark' : ''}`;
  const tab = await open(url, { width, dark, touch, wait });
  // Things that load when they are reached.
  await tab.js(`(async () => { for (let y = 0; y < Math.min(12000, document.documentElement.scrollHeight); y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); await new Promise((r) => setTimeout(r, 400)); })()`);
  const file = `${width}-${dark ? 'dark' : 'light'}.png`;
  writeFileSync(join(out, file), await tab.picture());
  if (!pictures.includes(file)) pictures.push(file);
  if (asked('contrast')) { const { bad, unsure } = await tab.js(checks.contrast); note('contrast', 'Words that are hard to read', 'Use the ink and tone tokens, which are checked in light and dark.', bad, where); if (unsure && !dark && width === widths[0]) notes.push(`${unsure} pieces of text lie on a picture or a gradient. Look at those yourself.`); }
  if (!dark) {
    if (asked('layout')) {
      const { sideways, cut, small, edge, touching } = await tab.js(checks.layout.replace('__WIDTH__', width));
      note('layout', 'Scrolls sideways', 'Let it wrap or shrink: minmax(0, 1fr) in a grid, min-width: 0 in a row, or its own scrolling.', sideways, where);
      note('layout', 'Words are cut off', 'Give them room or let them wrap. Shortening with … is right only where the whole can be opened.', cut, where);
      note('layout', 'Words against the edge of the screen', 'Give the page its own padding: inset="screen" on Stack, or padding-inline on the shell.', edge, where);
      note('layout', 'Boxes with nothing between them', 'Put them in a Stack with a gap. A component stops at its own edge.', touching, where);
      note('layout', 'Smaller than 12', 'Use a text token. None is under 12.', small, where);
    }
    if (asked('layout')) note('layout', 'Words crowd each other', 'Let the row wrap, or give the words a least width. A row holds one control beside its words.', await tab.js(checks.crowded), where);
    if (asked('touch') && touch) note('touch', 'Small to press with a finger', 'Aim for 44 by 44. A larger size, or room round it that also takes the press.', await tab.js(checks.touch), where);
    if (asked('names') && width === widths.at(-1)) { note('names', 'No name for a screen reader', 'Give it words: label, aria-label or alt.', await names(tab), where); note('names', 'Structure', 'One level 1 heading, levels in order, and real buttons and links.', await tab.js(checks.page), where); }
  }
  for (const e of tab.errors) errors.add(e.slice(0, 200));
  await tab.close();
});
if (asked('focus')) for (const width of [...new Set([widths[0], widths.at(-1)])]) work.push(async () => {
  const tab = await open(url, { width, wait });
  const { notes: bad, stops } = await focus(tab);
  note('focus', 'With the keyboard', 'Every stop is seen and shown. Fraction components draw their own ring, so take away whatever hides it.', bad, `${width}`);
  notes.push(`Tab makes ${stops} stops at ${width}.`);
  await tab.close();
});
if (asked('motion')) {
  work.push(async () => { const tab = await open(url, { width: widths.at(-1), still: true, wait }); note('motion', 'Moves when someone asked for less movement', 'Use the --motion-move tokens, which take no time then, with a short fade.', await tab.js(checks.still), 'reduced motion'); await tab.close(); });
  work.push(async () => { const tab = await open(url, { width: widths.at(-1), wait: Math.min(wait, 300) }); note('motion', 'How it moves', 'See motion.md: the token follows what changes.', await tab.js(checks.moving), `${widths.at(-1)}`); await tab.close(); });
}
if (asked('stress')) for (const width of [widths[0], widths.at(-1)]) for (const [kind, change] of [['words 40% longer', stretch], ['text at 200%', "document.documentElement.style.fontSize = '200%'"]]) work.push(async () => {
  const tab = await open(url, { width, still: true, wait });
  const before = await tab.js(checks.layout.replace('__WIDTH__', width)), tight = await tab.js(checks.crowded);
  await tab.js(change);
  await new Promise((r) => setTimeout(r, 300));
  const after = await tab.js(checks.layout.replace('__WIDTH__', width));
  const bare = (l) => l.replace(/ ".*?"(?=,)/, ''), had = new Set([...before.cut, ...before.sideways].map((l) => bare(l).replace(/\d+px/, '')));
  const fresh = (l) => !had.has(bare(l).replace(/\d+px/, ''));
  note('stress', 'Breaks when the content grows', 'Let it wrap, grow or scroll. Never fix the height of something that holds words.', [...(await tab.js(checks.crowded)).filter((l) => !tight.includes(l)), ...after.sideways, ...after.cut.filter((l) => !l.endsWith('…'))].filter(fresh).map((l) => l.replace(/, (\d+px past the edge)/, ', $1')), `${width}, ${kind}`);
  const file = `${width}-${kind.startsWith('text') ? 'large-text' : 'long-words'}.png`;
  writeFileSync(join(out, file), await tab.picture());
  if (!pictures.includes(file)) pictures.push(file);
  await tab.close();
});
// Three at a time, so that the computer stays usable.
await Promise.all(Array.from({ length: 3 }, async () => { for (let job; (job = work.shift());) { try { await job(); } catch { try { await job(); } catch (e) { missed.push(e.message.split('\n')[0]); } } } }));

// ---- Say it ----
const list = [...found.values()].sort((a, b) => all.indexOf(a.check) - all.indexOf(b.check));
let total = 0, ours = false;
for (const { check, title, fix, lines } of list) {
  // Forty rows with one fault are one fault. The words and the figures differ, and the element does not.
  const kinds = new Map();
  for (const [l, where] of lines) { const kind = /^[\w-]+( in )?\.[^" ]+/.test(l) ? l.replace(/ ".*?"(?=,|$| )/g, '').replace(/[\d.]+/g, '') : l; const k = kinds.get(kind) ?? { l, more: 0, where: [] }; if (kinds.has(kind)) k.more++; k.where.push(...where); kinds.set(kind, k); }
  total += kinds.size;
  console.log(`\n${check} (${kinds.size}): ${title}. ${fix}`);
  for (const { l, more, where } of [...kinds.values()].slice(0, 12)) { ours ||= /^[\w-]+\.ds-/.test(l); console.log(`  ${l}${more ? `, and ${more} more like it` : ''}  [${[...new Set(where)].join('; ')}]`); }
  if (kinds.size > 12) console.log(`  and ${kinds.size - 12} more`);
}
if (errors.size) { total += errors.size; console.log(`\nerrors (${errors.size}): The page reported these itself.\n${[...errors].slice(0, 8).map((e) => `  ${e}`).join('\n')}`); }
if (saw.size > 1) notes.unshift(`The page was not the same each time it was opened: ${[...saw].map(([x, n]) => `"${x}" (${n})`).join(', ')}. Make its data hold still, and measure each state by itself.`);
else if ([...saw.keys()][0]?.endsWith('alert showing')) notes.unshift('An alert was showing. If that is a failure, this measured the failure and not the page.');
if (ours) notes.unshift('What starts with ds- is a part of Fraction. First see whether the way it is used causes this: its place, its props, its words. If not, it is a fault in Fraction. Tell the user, and do not edit the copy.');
for (const n of notes) console.log(`\nNote: ${n}`);
console.log(`\nPictures in ${out}: ${pictures.sort((a, b) => parseInt(a) - parseInt(b) || a.localeCompare(b)).join(', ')}`);
if (missed.length) console.log(`\nNOT FINISHED: ${missed.length} part${missed.length === 1 ? '' : 's'} could not be measured, after two tries. ${[...new Set(missed)].join('. ')}. Run it again before trusting the rest.`);
console.log(total ? `\n${total} to look at. Checked ${only.join(', ')} at ${widths.join(', ')}.` : missed.length ? '\nNothing found in the parts that were measured.' : `\nOK: nothing found. Checked ${only.join(', ')} at ${widths.join(', ')}.`);
console.log('It measures and does not judge. Look at the pictures before saying that the page is good.');
process.exit(missed.length ? 2 : total ? 1 : 0);
