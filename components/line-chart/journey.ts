import { useMemo, useState } from 'react';
import { reached, reading, useAt, useStory } from '../shared/clock';
import type { LineChartProps, Stops } from './line-chart.props';

/** How long the mark takes from one stop to the next while it plays. The words are read after that. */
const travel = 500;
/** The figure at any place on the line, also between two moments. */
export function between(values: (number | null)[], p: number): number | null {
  const a = Math.floor(p), v = values[a] ?? null, w = values[Math.min(values.length - 1, a + 1)] ?? null;
  return v === null ? null : w === null ? v : v + (w - v) * (p - a);
}
export const nearest = (stops: Stops, p: number) => stops.reduce((best, s, i) => (Math.abs(s.at - p) < Math.abs(stops[best]!.at - p) ? i : best), 0);
/** 61 in 100, or one for each line with its name. */
export const figureAt = ({ lines }: Pick<LineChartProps, 'lines'>, i: number, show: (n: number) => string) => lines.map((l) => { const v = l.values[i] ?? null; return `${lines.length > 1 ? `${l.name} ` : ''}${v === null ? 'not known' : show(v)}`; }).join(', ');
export const sayOf = (s: Stops[number], props: Pick<LineChartProps, 'lines'>, show: (n: number) => string) => `${s.title}, ${figureAt(props, s.at, show)}${s.text ? `. ${s.text}` : ''}`;

/** Which stop is chosen: by Play, by a finger on the line, or by its name. At rest it is the last. */
export function useJourney(stops: Stops) {
  const starts = useMemo(() => { let ms = 0; return stops.map((s) => { const at = ms; ms += travel + reading(`${s.title} ${s.text ?? ''}`); return at; }); }, [stops]);
  const last = stops.length - 1;
  const story = useStory((starts[last] ?? 0) + travel);
  const k = useAt(story.clock, (ms) => (ms < 0 ? -1 : reached(starts, ms)));
  const [mine, setMine] = useState(last);
  const [held, setHeld] = useState<number>();
  const chosen = held !== undefined ? nearest(stops, held) : Math.min(last, k >= 0 ? k : mine);
  const go = (i: number) => { story.rest(); setMine(Math.max(0, Math.min(last, i))); };
  return {
    story: { ...story, press: () => { setMine(last); story.press(); } }, chosen, go, held,
    /** Where the mark should be. */ to: held ?? stops[chosen]?.at ?? 0,
    hold: (p: number) => { if (story.clock.ms >= 0) story.rest(); setHeld(p); },
    letGo: () => { if (held === undefined) return; setMine(nearest(stops, held)); setHeld(undefined); },
  };
}
