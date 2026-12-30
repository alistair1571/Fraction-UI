// A sample page that uses token variables only, to judge the style on real layouts. Not the finished components.
import { colorTokens, textTokens, type Theme } from '../tokens/contract.ts';

const kebab = (s: string) => s.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();

// Sample data: one home's electricity through a winter day, in made-up numbers.
const hours = Array.from({ length: 48 }, (_, i) => {
  const h = i / 2;
  const bump = (at: number, width: number, size: number) => size * Math.exp(-(((h - at) / width) ** 2));
  const heat = 0.1 + bump(6.5, 1.8, 0.34) + bump(18.5, 3, 0.38);
  const kitchen = 0.05 + bump(7.5, 0.9, 0.2) + bump(18, 1.3, 0.42) + bump(12.5, 0.8, 0.12);
  const car = h < 4.5 ? 0.42 : 0;
  return { heat, kitchen, car };
});

const area = (() => {
  const v = Array.from({ length: 80 }, (_, i) => 34 + i * 0.62 + 5 * Math.sin(i / 4.1) + 3 * Math.sin(i / 1.7 + 1) + 1.6 * Math.sin(i * 1.31));
  const x = (i: number) => +((i / 79) * 400).toFixed(1);
  const y = (n: number) => +(112 - n * 1.12).toFixed(1);
  const line = v.map((n, i) => `${i ? 'L' : 'M'}${x(i)} ${y(n)}`).join('');
  return (id: string) => `<svg class="area" viewBox="0 0 400 116" preserveAspectRatio="none" role="img" aria-label="Solar generation over the last year, rising"><defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--color-ink)" stop-opacity=".14"/><stop offset="1" stop-color="var(--color-ink)" stop-opacity="0"/></linearGradient></defs><path d="${line}L400 116L0 116Z" fill="url(#${id})"/><path d="${line}" fill="none" stroke="var(--color-ink)" stroke-width="1.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
})();

const bars = (() => {
  const top = Math.max(...hours.map((h) => h.heat + h.kitchen + h.car));
  const pc = (n: number) => ((n / top) * 100).toFixed(1);
  return `<div class="bars" role="img" aria-label="Electricity used each half hour: car overnight, heating morning and evening, kitchen at mealtimes">${hours.map((h) => `<span><i style="height:${pc(h.kitchen)}%;background:var(--color-data2)"></i><i style="height:${pc(h.heat)}%;background:var(--color-data1)"></i><i style="height:${pc(h.car)}%;background:var(--color-data3)"></i></span>`).join('')}</div>
  <div class="axis t-caption muted"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>`;
})();

const row = (title: string, detail: string, value: string, tone = '') => `<div class="row"><span><span class="t-strong regular">${title}</span><span class="t-caption muted">${detail}</span></span><span class="t-strong regular num ${tone}">${value}</span></div>`;
const seg = (items: string[], on: number) => `<div class="seg">${items.map((x, i) => `<button type="button" class="t-micro" aria-pressed="${i === on}">${x}</button>`).join('')}</div>`;
const legend = (items: [string, string][]) => `<div class="legend t-caption muted">${items.map(([n, c]) => `<span><i style="background:var(--color-${c})"></i>${n}</span>`).join('')}</div>`;
const strip = (items: [string, string][], cls = '') => `<div class="strip ${cls}">${items.map(([k, v]) => `<div><span class="t-caption muted">${k}</span><span class="${cls ? 't-heading' : 't-figure'} num">${v}</span></div>`).join('')}</div>`;

const split: [string, number, string][] = [['Heating', 46, 'data1'], ['Car', 24, 'data3'], ['Kitchen', 16, 'data2'], ['Lights', 9, 'data4'], ['Standby', 5, 'data5']];

const page = `
<nav><span class="t-heading">Hearthline</span><span class="links t-strong muted"><a href="#usage">Usage</a><a href="#tariffs">Tariffs</a><a href="#type">Type</a><a href="#colour">Colour</a></span><span class="acts"><button type="button" class="btn sm soft">Sign in</button><button type="button" class="btn sm solid">Get the app</button></span></nav>
<header class="hero">
  <div>
    <h1 class="t-display">Know what your home uses, room by room.</h1>
    <p class="t-body muted">Read your meter, plan your charging and switch tariff from one place.</p>
    <form class="capture" onsubmit="return false"><input class="t-body" type="email" aria-label="Email address" placeholder="Email address"><button class="btn lg solid">Send me a link</button></form>
    <p class="t-caption muted">Works with any smart meter in Great Britain. We email you once.</p>
  </div>
  <aside class="panel">
    <div><p class="t-heading">Today at home</p><p class="t-caption muted">Updated at 16:30</p></div>
    ${strip([['Used', '11.4 kWh'], ['Cost', '£2.86']], 'sm')}
    <div><div class="between"><span class="t-strong">Solar generated</span><span class="t-caption"><span class="positive">+12.4%</span> <span class="muted">this year</span></span></div>${area('a1')}</div>
    <div class="lines">${row('Heat pump', 'Upstairs and hall', '5.2 kWh')}${row('Car charger', 'Finished at 04:30', '2.7 kWh')}${row('Oven', 'Used twice', '1.1 kWh')}</div>
  </aside>
</header>
<section id="usage">
  <h2 class="t-title centre">See where it goes,<br>and when.</h2>
  <div class="two">
    <article class="tray"><div class="card">
      <div class="between"><span class="t-section">December</span>${seg(['1W', '1M', '3M', '1Y'], 1)}</div>
      <div><p class="t-caption muted">Used so far</p><p class="between base"><span><span class="t-figure num">268.4 kWh</span><span class="t-caption positive delta">↓ 6.1% on last year</span></span></p></div>
      <div><p class="t-caption muted gap">By use</p><div class="split" role="img" aria-label="Heating 46%, car 24%, kitchen 16%, lights 9%, standby 5%">${split.map(([, n, c]) => `<i style="flex:${n};background:var(--color-${c})"></i>`).join('')}</div>
      <div class="keys t-caption">${split.map(([n, v, c]) => `<span><i style="background:var(--color-${c})"></i><span class="muted">${n}</span><b class="num">${v}%</b></span>`).join('')}</div></div>
      <div class="soft-rows">${row('Heat pump', 'Hall cupboard', '123.5 kWh')}${row('Car charger', 'Driveway', '64.4 kWh')}${row('Kitchen', 'Six appliances', '42.9 kWh')}</div>
    </div><h3 class="t-heading">Every circuit in one view</h3><p class="t-small muted">Heating, car and kitchen together, with the share each one takes and how it compares with last year.</p></article>
    <article class="tray"><div class="card">
      <div class="between"><span class="t-section">Tuesday</span>${seg(['Use', 'Cost'], 0)}</div>
      ${strip([['Cheapest', '02:00'], ['Peak', '18:00'], ['Standby', '0.4 kWh']], 'sm')}
      ${bars}
      ${legend([['Car', 'data3'], ['Heating', 'data1'], ['Kitchen', 'data2']])}
    </div><h3 class="t-heading">Half an hour at a time</h3><p class="t-small muted">See what ran at each point in the day, then move the flexible things to the cheaper hours.</p></article>
  </div>
</section>
<section id="tariffs">
  <h2 class="t-title">Four tariffs, priced on your own meter.</h2>
  <p class="t-body muted">We run last year’s readings through each one, so the totals are yours and not an average.</p>
  ${strip([['Fixed', '£1,184'], ['Tracker', '£1,092'], ['Overnight', '£968'], ['Flexible', '£1,240']])}
  <p class="t-caption muted">Sample figures for this preview.</p>
</section>`;

const reference = (t: Theme) => `
<section id="type"><h2 class="t-title">Type</h2><div class="types">${Object.keys(textTokens).map((k) => { const s = t.text[k as keyof typeof t.text]; return `<div><span class="t-caption muted">${k}<br>${s.size}/${s.line}, ${s.weight}${s.compact ? `<br>phone ${s.compact.size}/${s.compact.line}` : ''}</span><span class="t-${k}">${k === 'figure' ? '£1,092.40' : k === 'display' || k === 'title' ? 'Warm by seven.' : 'Your heating starts at 06:30 tomorrow'}</span></div>`; }).join('')}</div></section>
<section id="colour"><h2 class="t-title">Colour</h2><div class="swatches">${Object.keys(colorTokens).map((k) => `<div><i style="background:var(--color-${kebab(k)})"></i><span class="t-micro">${k}</span></div>`).join('')}</div></section>
<section><h2 class="t-title">Controls</h2><div class="controls"><button type="button" class="btn lg solid">Save changes</button><button type="button" class="btn solid">Save</button><button type="button" class="btn soft">Cancel</button><button type="button" class="btn soft danger">Delete home</button><button type="button" class="btn sm soft">Retry</button><label><span class="t-strong">Postcode</span><input class="field t-body" value="DE1 2AB"></label></div></section>`;

export function preview(t: Theme, css: string): string {
  return `<!DOCTYPE html>
<html lang="en" data-theme="${t.name}" data-mode="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Style preview</title>
<style>
${css}
*{box-sizing:border-box;margin:0}
html{scroll-padding-top:64px}
html{background:var(--color-canvas)}
body{color:var(--color-ink);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
${Object.keys(textTokens).map((k) => `.t-${k}{font:var(--text-${kebab(k)});letter-spacing:var(--text-${kebab(k)}-tracking);text-transform:var(--text-${kebab(k)}-case)}`).join('\n')}
h1,h2{text-wrap:balance}p{text-wrap:pretty}
.regular{font-weight:400}.muted{color:var(--color-ink-muted)}.positive{color:var(--color-positive)}.num{font-variant-numeric:tabular-nums}
a{color:inherit;text-decoration:none}a:hover{color:var(--color-ink)}
body::before{content:'';position:fixed;inset:0;z-index:-1;background-image:var(--backdrop)}
nav,.hero,section{max-width:1440px;margin:0 auto;padding-inline:clamp(20px,3.4vw,48px)}
nav{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;height:52px}
.links{display:flex;gap:24px}.acts{display:flex;gap:var(--space-related);justify-content:end}
.hero{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:var(--space-section);align-items:center;padding-block:var(--space-page) calc(var(--space-page)*1.3)}
.hero h1{max-width:12.5em}.hero p.t-body{margin-top:20px}.hero .capture{margin:28px 0 12px}
.capture{display:flex;max-width:576px;padding:6px;background:color-mix(in srgb,var(--color-surface) 80%,transparent);border:var(--border-control) solid var(--color-control-line);border-radius:calc(var(--radius-button-lg) + 6px)}
.capture input{flex:1;min-width:0;border:0;background:none;color:inherit;padding:0 12px;outline:0}.capture:focus-within{outline:var(--border-focus) solid var(--color-focus);outline-offset:1px}
::placeholder{color:var(--color-ink-muted);opacity:1}
.btn{font:var(--text-button);border:0;min-height:var(--size-control-md);padding:0 14px;border-radius:var(--radius-button);cursor:pointer;white-space:nowrap;transition:transform var(--motion-move-fast),opacity var(--motion-effect-fast)}
.btn.sm{min-height:var(--size-control-sm);padding:0 12px}.btn.lg{min-height:var(--size-control-lg);padding:0 16px;border-radius:var(--radius-button-lg)}
.btn:hover{opacity:.88}.btn:active{transform:scale(var(--motion-press-scale))}
.solid{background:var(--color-action);color:var(--color-on-action)}.soft{background:var(--color-sunken);color:var(--color-ink)}.danger{color:var(--color-negative)}
:focus-visible{outline:var(--border-focus) solid var(--color-focus);outline-offset:2px}.capture input:focus-visible{outline:0}
.panel{justify-self:center;width:100%;max-width:400px;display:grid;gap:16px;padding:var(--space-inset);background:color-mix(in srgb,var(--color-surface) 88%,transparent);border:var(--border-card) solid var(--color-line);border-radius:var(--radius-sheet);box-shadow:var(--shadow-overlay)}
.between{display:flex;justify-content:space-between;align-items:center;gap:12px}
.area{display:block;width:100%;height:104px;margin-top:8px}
.row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0}.row>span:first-child{display:grid;gap:var(--space-pair)}
.lines .row{border-top:var(--border-divider) solid var(--color-line)}.lines{margin-bottom:-10px}
.soft-rows{display:grid;gap:6px}.soft-rows .row{padding:9px 12px;background:var(--color-tray);border-radius:var(--radius-button)}
.strip{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);border:var(--border-card) solid var(--color-line);border-radius:var(--radius-card);background:var(--color-surface);overflow:hidden}
.strip>div{display:grid;gap:4px;padding:20px}.strip.sm>div{padding:10px 12px;gap:2px}.strip>div+div{border-left:var(--border-divider) solid var(--color-line)}
section{padding-block:var(--space-page);border-top:var(--border-divider) solid color-mix(in srgb,var(--color-line) 60%,transparent)}
.centre{text-align:center}section>.t-title+*{margin-top:12px}section>.t-title+.two,section>.t-title+div{margin-top:var(--space-section)}section>.strip{margin:var(--space-section) 0 12px}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.tray{display:grid;grid-row:span 3;grid-template-rows:subgrid;row-gap:0;background:var(--color-tray);border-radius:var(--radius-tray);padding:8px 8px 28px}.tray>h3{margin:24px 12px 6px}.tray>p{margin:0 12px;max-width:52ch}
.card{display:grid;align-content:space-between;gap:20px;min-height:440px;padding:var(--space-inset);background:var(--color-surface);border:var(--border-card) solid var(--color-line);border-radius:var(--radius-card);box-shadow:var(--shadow-card)}
.seg{display:flex;padding:2px;background:var(--color-sunken);border-radius:calc(var(--radius-button) + 2px)}
.seg button{border:0;background:none;color:var(--color-ink-muted);min-height:26px;padding:0 10px;border-radius:var(--radius-button);cursor:pointer;transition:background-color var(--motion-effect-fast)}
.seg button[aria-pressed=true]{background:var(--color-surface);color:var(--color-ink);box-shadow:var(--shadow-card)}
.gap{margin-bottom:8px}.delta{margin-left:8px}.split{display:flex;gap:2px}.split i{height:7px;border-radius:99px}
.keys{display:grid;grid-template-columns:1fr 1fr;gap:6px 24px;margin-top:12px}.keys>span{display:flex;align-items:center;gap:6px}.keys b{font-weight:475;margin-left:auto}.keys i,.legend i{width:6px;height:6px;border-radius:50%;flex:none}
.legend{display:flex;gap:16px}.legend span{display:flex;align-items:center;gap:6px}
.bars{display:flex;gap:1px;height:190px;align-items:end;margin-top:auto}.bars span{flex:1;height:100%;display:flex;flex-direction:column;justify-content:end}.bars i:first-child{border-radius:2px 2px 0 0}
.axis{display:flex;justify-content:space-between;margin-top:-12px}
.types{display:grid}.types>div{display:grid;grid-template-columns:140px minmax(0,1fr);gap:24px;align-items:center;padding:16px 0;border-top:var(--border-divider) solid var(--color-line)}
.swatches{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:20px 12px}.swatches i{display:block;height:64px;border:1px solid var(--color-line);border-radius:var(--radius-card);margin-bottom:8px}
.controls{display:flex;flex-wrap:wrap;gap:12px;align-items:end}.controls label{display:grid;gap:var(--space-tight);flex-basis:100%;max-width:320px}
.field{height:var(--size-control-lg);padding:0 12px;color:inherit;background:var(--color-surface);border:var(--border-control) solid var(--color-control-line);border-radius:var(--radius-control)}
#bar{position:fixed;right:16px;bottom:16px;display:flex;gap:4px;padding:4px;background:#1c1917;border-radius:10px;font:13px/1 system-ui,sans-serif}
#bar button{font:inherit;color:#fafaf9;background:#292524;border:0;border-radius:7px;min-height:32px;padding:0 10px}
@media (max-width:899px){.hero,.two{grid-template-columns:minmax(0,1fr)}.links{display:none}nav{grid-template-columns:1fr auto}.hero{padding-top:var(--space-page);text-align:center}.hero h1{margin-inline:auto}.hero .capture{margin-inline:auto}.panel{text-align:left}}
@media (max-width:599px){section>.strip{grid-auto-flow:row;grid-template-columns:1fr 1fr}section>.strip>div:nth-child(odd){border-left:0}section>.strip>div:nth-child(n+3){border-top:var(--border-divider) solid var(--color-line)}.types>div{grid-template-columns:96px minmax(0,1fr);gap:12px}.acts .soft{display:none}.keys{grid-template-columns:1fr}}
</style></head><body>
${page}
${reference(t)}
<div id="bar"><button type="button">Dark</button></div>
<script>
const root=document.documentElement,btn=document.querySelector('#bar button');
const mode=(m)=>{root.dataset.mode=m;btn.textContent=m==='dark'?'Light':'Dark'};
btn.onclick=()=>mode(root.dataset.mode==='dark'?'light':'dark');
document.querySelectorAll('.seg').forEach((s)=>s.onclick=(e)=>{const b=e.target.closest('button');if(b)s.querySelectorAll('button').forEach((x)=>x.setAttribute('aria-pressed',x===b))});
const q=new URLSearchParams(location.search);if(q.get('mode'))mode(q.get('mode'));
</script></body></html>
`;
}
