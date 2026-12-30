#!/usr/bin/env node
// Reads the look of a website someone owns: its colours by the job they do, its fonts and its corners, with a first draft of a brand file. Changes nothing.
import { addressOf, chrome, stop } from './chrome.mjs';

const args = process.argv.slice(2);
if (!args.length || args.length > 4 || args.some((a) => a.startsWith('--'))) stop('Usage: node sample.mjs <address> [up to three more pages of the same site]\nPrints what the site wears and a draft of brand.json. Only for a site the user owns or works on.');
const pages = args.map(addressOf);

const look = `(() => {
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); c.canvas.width = c.canvas.height = 1;
  const hex = (v) => { c.clearRect(0, 0, 1, 1); c.fillStyle = '#000'; c.fillStyle = v; c.fillRect(0, 0, 1, 1); const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data; return a < 250 ? null : '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase(); };
  const out = { page: {}, box: {}, button: {}, words: {}, heading: {}, link: {}, edge: {}, corner: {}, boxCorner: {}, font: {}, headFont: {}, named: {} };
  const add = (k, v, n) => { if (v) out[k][v] = (out[k][v] ?? 0) + n; };
  add('page', hex(getComputedStyle(document.body).backgroundColor) ?? hex(getComputedStyle(document.documentElement).backgroundColor) ?? '#FFFFFF', 1);
  for (const e of document.body.querySelectorAll('*')) {
    if (!e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })) continue;
    const s = getComputedStyle(e), r = e.getBoundingClientRect(), back = hex(s.backgroundColor), area = Math.round(r.width * r.height);
    if (area < 16 || e.closest('iframe, svg')) continue;
    const words = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data.trim()).join('').length, pressed = e.matches('button, [role=button], input[type=submit], a') && r.height >= 24 && r.height <= 80 && r.width < 420;
    if (back && pressed) { add('button', back, 1); add('corner', Math.round(Math.min(parseFloat(s.borderTopLeftRadius) || 0, r.height / 2)) + (parseFloat(s.borderTopLeftRadius) >= r.height / 2 - 1 ? ' (a pill)' : ''), 1); }
    else if (back && r.width > 160 && r.height > 60) { add('box', back, area); if (parseFloat(s.borderTopLeftRadius) > 0 && r.width < innerWidth * 0.9) add('boxCorner', Math.round(parseFloat(s.borderTopLeftRadius)), 1); }
    if (words) { const f = s.fontFamily.split(',')[0].replace(/["']/g, '').trim(), head = e.closest('h1, h2, h3'); add(head ? 'heading' : e.closest('a') && !pressed ? 'link' : 'words', hex(s.color), words); add(head ? 'headFont' : 'font', f + ' ' + s.fontWeight, words); }
    if (parseFloat(s.borderBottomWidth) > 0 && s.borderBottomStyle === 'solid') add('edge', hex(s.borderBottomColor), 1);
  }
  const root = getComputedStyle(document.documentElement);
  for (const s of document.styleSheets) try { for (const r of s.cssRules) if (/:root|^html|^body/.test(r.selectorText ?? '')) for (const p of r.style) if (p.startsWith('--') && /brand|primary|accent|main|theme/i.test(p)) { const v = root.getPropertyValue(p).trim(); if (/^(#|rgb|hsl|oklch|oklab|lab|lch|color\\()/.test(v)) add('named', p + ' ' + (hex(v) ?? v), 1); } } catch {}
  const t = document.querySelector('meta[name=theme-color]')?.content; if (t && hex(t)) out.named['theme-color ' + hex(t)] = 1;
  return out;
})()`;

const { open } = await chrome();
const sum = {};
for (const url of pages) {
  const tab = await open(url, { width: 1280, still: true, wait: 1500 });
  for (const [k, v] of Object.entries(await tab.js(look))) for (const [x, n] of Object.entries(v)) { sum[k] ??= {}; sum[k][x] = (sum[k][x] ?? 0) + n; }
  await tab.close();
}
const top = (k, n = 5) => Object.entries(sum[k] ?? {}).sort((a, b) => b[1] - a[1]).slice(0, n).map(([x]) => x);
const parts = [['Behind the page', 'page', 2], ['Boxes, largest first', 'box'], ['Buttons', 'button'], ['Words', 'words'], ['Headings', 'heading', 3], ['Links', 'link', 3], ['Edges', 'edge', 3], ['Button corners', 'corner', 3], ['Box corners', 'boxCorner', 3], ['Text fonts, with weights', 'font'], ['Heading fonts', 'headFont', 3], ['Named by the site itself', 'named', 8]];
console.log(`${pages.length === 1 ? 'What this page wears' : `What these ${pages.length} pages wear`}, most used first:\n`);
for (const [title, k, n] of parts) if (top(k, n).length) console.log(`${title}: ${top(k, n).join(', ')}`);

const grey = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return Math.max(r, g, b) - Math.min(r, g, b) < 24; };
const light = (h) => [1, 3, 5].reduce((t, i) => t + parseInt(h.slice(i, i + 2), 16), 0) / 765;
const page = top('page', 1)[0], buttons = top('button', 12).filter((x) => x !== page);
// The strongest button is the main one. A white or pale one is a second button.
const main = buttons.find((x) => !grey(x) && light(x) < 0.8) ?? buttons.find((x) => light(x) < 0.4);
// Most words are often a quiet grey, so ink is the strongest of the common ones.
const ink = [...top('words', 3), ...top('heading', 2)].sort((a, b) => light(a) - light(b))[0];
const family = (k) => top(k, 1)[0]?.replace(/ \d+$/, '');
const draft = { name: new URL(pages[0]).hostname.replace(/^www\./, '').split('.')[0] || 'Brand', colour: { ...(main ? { main } : {}), page, ...(ink ? { ink } : {}), ...(top('box', 6).find((x) => x !== page && light(x) > 0.9) ? { card: top('box', 6).find((x) => x !== page && light(x) > 0.9) } : {}), ...(top('edge', 1)[0] && light(top('edge', 1)[0]) > 0.7 ? { line: top('edge', 1)[0] } : {}) }, ...(top('corner', 1).length ? { corner: Math.min(24, parseInt(top('corner').find((x) => !x.includes('pill')) ?? 24)) } : {}) };
console.log(`\nA draft to correct, and not an answer:\n${JSON.stringify(draft, null, 2)}`);
if (!main) console.log('No clear main colour was found on a button. Ask the user which it is, as the file needs one.');
console.log(`\nFonts: ${[...new Set([family('font'), family('headFont')])].filter(Boolean).join(' and ')}. Ask for the files and check that the licence allows them. Do not take them from the site.`);
process.exit(0);
