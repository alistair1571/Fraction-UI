// Whether a theme's colours can be read together. Used by the build, and on every brand.
import type { Theme } from './contract.ts';
import { contrast, over } from './colour.ts';

export function checkTheme(t: Theme): string[] {
  const out: string[] = [];
  for (const mode of ['light', 'dark'] as const) {
    const c = t.color[mode];
    for (const [k, v] of Object.entries(c)) if (!(k === 'tray' || k === 'lineSoft' ? /^#([0-9A-F]{6}|[0-9A-F]{8})$/i : /^#[0-9A-F]{6}$/i).test(v)) out.push(`${t.name} ${mode}: ${k} is not a valid hex colour: ${v}`);
    const need = (fg: keyof typeof c, bg: keyof typeof c, min: number) => {
      const r = contrast(c[fg], over(c[bg], c.canvas));
      if (r < min) out.push(`${t.name} ${mode}: ${fg} on ${bg} is ${r.toFixed(2)}:1, needs ${min}:1`);
    };
    for (const bg of ['canvas', 'surface', 'sunken', 'soft', 'tray'] as const) {
      for (const fg of ['ink', 'inkMuted', 'positive', 'negative', 'caution'] as const) need(fg, bg, 4.5);
      need('focus', bg, 3);
    }
    // Quiet by choice, but never the same as what it sits on.
    for (const bg of ['canvas', 'surface'] as const) need('controlLine', bg, 1.2);
    need('onAction', 'action', 4.5);
    need('onAccent', 'accentFill', 4.5);
    need('accent', 'surface', 3);
    for (const [fg, bg] of [['positive', 'positiveSoft'], ['negative', 'negativeSoft'], ['ink', 'positiveSoft'], ['ink', 'negativeSoft']] as const) need(fg, bg, 4.5);
    for (const n of [1, 2, 3, 4, 5] as const) { need(`data${n}`, 'surface', 3); need(`onData${n}`, `data${n}`, 4.5); }
    // Less to more: each step stands out further from the page than the one before.
    const steps = ([1, 2, 3, 4] as const).map((n) => contrast(c[`dataStep${n}`], c.surface));
    if (steps.some((v, i) => i > 0 && v < steps[i - 1]! * 1.2)) out.push(`${t.name} ${mode}: the four data steps are too close`);
  }
  if ((t.text.body.touch ?? t.text.body).size < 16) out.push(`${t.name}: body text is under 16 under a finger`);
  for (const [k, s] of Object.entries(t.text)) {
    if (Math.min(s.size, s.compact?.size ?? 99, s.touch?.size ?? 99) < 12) out.push(`${t.name}: ${k} is under 12`);
    if (!t.font[s.font].native[s.weight]) out.push(`${t.name}: ${k} uses weight ${s.weight}, which has no native ${s.font} font`);
  }
  const s = t.space;
  const order = [s.pair, s.tight, s.related, s.group, s.block, s.section, s.page];
  if (order.some((v, i) => i > 0 && v < order[i - 1]!)) out.push(`${t.name}: spacing must not shrink from pair to page`);
  if (s.section <= s.group) out.push(`${t.name}: section must be larger than group`);
  return out;
}
