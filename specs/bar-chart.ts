import { chartProps as c, chartReading, chartStates, honest } from './chart.ts';
import type { Spec } from './types.ts';

export const barChart: Spec = {
  name: 'BarChart', status: 'built',
  purpose: 'Amounts side by side, so the longest is plain.',
  useWhen: ['Things of one kind are compared: shops, products, months.', 'A short run of time is compared month with month.'],
  avoidWhen: [
    { when: 'There are more than about 24 moments.', use: 'LineChart' },
    { when: 'It is how one whole divides.', use: 'SplitBar' },
    { when: 'There is one amount against a limit.', use: 'Gauge' },
    { when: 'There are only two amounts.', use: 'MetricCard' },
  ],
  variants: [
    { name: 'columns', use: 'The default. Upright, for time.' },
    { name: 'rows', use: 'With rows. Lying down, longest first, for things with names.' },
    { name: 'side by side', use: 'Two or three sets, for comparing within each group.' },
    { name: 'stacked', use: 'With stacked, when the total matters most and its parts second.' },
  ],
  states: [
    { name: 'default', behaviour: 'Bars up to 24 thick from one line at zero, with the far end rounded by 4. Only the highest and the latest carry their amount.' },
    { name: 'rows', behaviour: 'The name on the left and the amount at the end of each bar. No scale, as every amount is written.' },
    { name: 'pointing', behaviour: 'The rest fade back, and a small panel gives the amounts. The whole column can be pointed at, not only the bar.' },
    { name: 'picked out', behaviour: 'With mark, one bar keeps its colour and the rest are grey.' },
    { name: 'below zero', behaviour: 'Hangs from the same line, in the same colour.' },
    ...chartStates,
    { name: 'together', behaviour: 'The parts slide onto each other, and the total is written on top.' },
    { name: 'every amount', behaviour: 'Over each bar, or inside a part that is tall enough. One that does not fit is left out, and is still in the panel.' },
    { name: 'nothing in it', behaviour: 'The names and the line at zero stay, with one line above them saying why.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { state: 'empty' },
    error: { page: 'Put an Alert with Try again in its place.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the chart.' }, { keys: ['←', '→'], does: 'The bar before or after.' }, { keys: ['Home', 'End'], does: 'The first or the last.' }, { keys: ['Enter'], does: 'With onPress, opens what the bar stands for.' }],
  props: [
    c.label, c.summary,
    { name: 'at', type: 'string[]', required: true, note: 'The name of each bar or group.' },
    { name: 'bars', type: '{ name: string; values: number[] }[]', required: true, note: 'One set for plain bars. Up to three side by side, or five stacked.' },
    c.show,
    { name: 'rows', type: 'boolean', default: 'false', note: 'Lies the bars down. Use it when a name is longer than a month.' },
    { name: 'stacked', type: 'boolean', default: 'false', note: 'One bar for each group, made of its parts.' },
    { name: 'mark', type: 'number', note: 'The place in at of the one bar the sentence is about.' },
    { name: 'target', type: '{ name: string; value: number }', note: 'A dashed line across, with its name and amount.' },
    { name: 'onPress', type: '(place: number) => void', note: 'Opens what a bar stands for.' },
    c.loading, c.empty,
    { name: 'onStacked', type: '(stacked: boolean) => void', note: 'Adds the control Together or Side by side. Only with two or three sets.' },
    { name: 'amounts', type: "'few' | 'all'", default: "'few'", note: 'few writes the highest and the latest, as now. all writes one on every bar that has room.' },
  ],
  tokens: ['border.divider', 'border.focus', 'color.data1', 'color.data2', 'color.data3', 'color.data4', 'color.data5', 'color.dataRest', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.onData1', 'color.onData2', 'color.onData3', 'color.onData4', 'color.onData5', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.move', 'motion.moveFast', 'radius.button', 'radius.tag', 'shadow.overlay', 'size.controlSm', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.caption', 'text.micro', 'text.small', 'text.strong'],
  usage: `<BarChart
  label="Sales each month"
  summary="December was the best month, at £4,210"
  at={months}
  bars={[{ name: 'Sales', values: sales }]}
  show={pounds}
/>`,
  examples: [
    { title: 'Things with names', code: `<BarChart
  label="Orders by shop"
  summary="Derby takes the most orders, twice as many as Buxton"
  at={['Derby', 'Matlock', 'Belper', 'Buxton']}
  bars={[{ name: 'Orders', values: [412, 338, 260, 198] }]}
  rows
/>` },
    { title: 'A total and its parts', code: `<BarChart
  label="Orders each quarter"
  summary="Online orders grew in every quarter"
  at={quarters}
  bars={[{ name: 'Online', values: online }, { name: 'In a shop', values: shop }]}
  stacked
/>` },
    { title: 'Together or side by side', code: `<BarChart
  label="Orders by room"
  summary="Kitchens bring in more than half of every month."
  at={months}
  bars={[{ name: 'Kitchens', values: kitchens }, { name: 'Bathrooms', values: bathrooms }]}
  show={pounds}
  stacked={together}
  onStacked={setTogether}
  amounts="all"
/>` },
  ],
  wrong: { code: `<BarChart label="Orders by shop" at={shops} bars={shops.map((s) => ({ name: s.name, values: [s.orders] }))} />`, why: 'Every shop has its own colour, though the name is already beside the bar. The colours mean nothing and make people look for what they mean.', instead: `<BarChart label="Orders by shop" summary="Derby takes the most orders" at={names} bars={[{ name: 'Orders', values: orders }]} rows />` },
  accessibility: [...chartReading, 'With more than one set there is a key, in the same order as the bars.', 'With onPress each bar is a button.'],
  motion: ['Bars grow or shrink from the line to their new amount, together. None grow on opening the page.', 'When the order changes, rows slide to their new places.', 'With reduced motion the new amounts fade in.', 'The bars slide across first and then up, so each can be followed.', 'The scale settles at the same time.', 'With reduced motion one fades into the other.'],
  responsive: ['Bars get thinner with the space, down to 6. Below that it should be a Line Chart.', 'On a phone, rows put the name above the bar.', 'Side by side becomes rows on a phone when there are more than six groups.'],
  performance: ['One drawing. About 60 bars at most.'],
  notesForAI: ['Bars always start at zero. There is no setting to change it.', 'One set is one colour. Never give each bar its own.', 'Sort rows by amount, unless the names have an order of their own.', honest, 'Choose the right one yourself first. Add the control only if people ask both questions: how much in all, and which is bigger.', 'amounts all is for up to about twelve bars.', 'Lying down or upright is not a choice for people. Use rows when the names are long.'],
};
