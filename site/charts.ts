/** Sample figures for the chart pages. They are made up, and say so nowhere else. */
export const pounds = (n: number) => `${n < 0 ? '−' : ''}£${Math.abs(Math.round(n)).toLocaleString('en-GB')}`;
export const gigabytes = (n: number) => `${Math.round(n * 10) / 10} GB`;
export const degrees = (n: number) => `${n}°`;
export const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const derby = [2200, 2480, 2120, 2790, 2710, 3320, 3050, 3480, 3390, 3810, 3760, 4210];
export const matlock = [2810, 2740, 2900, 2860, 3010, 2950, 2880, 3040, 2930, 3010, 2870, 2940];
export const belper = [1100, 1240, 1180, 1390, 1460, 1420, 1610, 1580, 1720, 1690, 1830, 1880];
export const lastYear = { derby: [1900, 2100, 2260, 2140, 2380, 2290, 2460, 2350, 2510, 2440, 2330, 2170], matlock: [3120, 3040, 3210, 2980, 2870, 2920, 2760, 2810, 2740, 2790, 2830, 2780], belper: [820, 860, 910, 880, 960, 1010, 990, 1040, 1080, 1060, 1120, 1090] };
export const saved = [6200, 7300, 8500, 9900, 11200, 12600, 13900, 15300, 16600, 17900, 19200, 20500];
const day = (i: number) => new Date(Date.UTC(2027, 0, 1 + i));
export const days = Array.from({ length: 365 }, (_, i) => day(i).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(',', ''));
export const visitors = days.map((_, i) => Math.round(520 + 300 * Math.sin(((i - 95) / 364) * 2 * Math.PI) + 60 * Math.sin(i * 0.9) + 40 * Math.sin(i * 2.3)));
export const orders = Array.from({ length: 365 }, (_, i) => { const d = day(i), w = d.getUTCDay(); return { date: d.toISOString().slice(0, 10), value: w === 0 ? 0 : Math.max(0, Math.round(5 + (w === 5 ? 8 : w === 1 ? -3 : 0) + 5 * Math.sin(i * 1.7) + 4 * Math.sin(i / 23) - (d.getUTCMonth() === 7 ? 7 : 0))) }; });
export const calls = Array.from({ length: 5 }, (_, d) => [8, 9, 10, 11, 12, 13, 14, 15, 16].map((h) => ({ date: `2027-03-0${d + 1}T${String(h).padStart(2, '0')}`, value: Math.max(0, Math.round(16 - (h - 8) * 1.4 - d * 1.9 + 3 * Math.sin(h * (d + 1)))) }))).flat();
export const quarters = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const online = [180, 260, 340, 410], shop = [310, 290, 300, 280];
export const march = [{ name: 'Materials', value: 4510 }, { name: 'Wages', value: 2130 }, { name: 'Vans', value: 980 }, { name: 'Office', value: 580 }];
export const april = [{ name: 'Materials', value: 2380 }, { name: 'Wages', value: 3120 }, { name: 'Vans', value: 1240 }, { name: 'Office', value: 610 }];
export const folders = [
  { name: 'Photos', value: 20.2, parts: [{ name: 'Harbour Loft', value: 8.1 }, { name: 'Mill Lane', value: 5.4 }, { name: 'Quay Street', value: 3.3 }, { name: 'Station Road', value: 2.1 }, { name: 'Elm Row', value: 1.3 }] },
  { name: 'Video', value: 6.4 }, { name: 'Plans', value: 4.1 }, { name: 'Models', value: 2.6 }, { name: 'Scans', value: 1.9 }, { name: 'Email', value: 1.2 },
  ...Array.from({ length: 12 }, (_, i) => ({ name: `Archive ${i + 1}`, value: 0.13 })),
];
export const holdings = [{ name: 'Northwind', value: 8200, group: 'Energy' }, { name: 'Tidal', value: 3900, group: 'Energy' }, { name: 'Halden', value: 6400, group: 'Shops' }, { name: 'Marlow', value: 4100, group: 'Shops' }, { name: 'Penrose', value: 2600, group: 'Shops' }, { name: 'Corvid', value: 5200, group: 'Health' }, { name: 'Lumen', value: 3100, group: 'Health' }];
/** The same homes in 80 narrow steps, too many to make out. */
export const everyHome = Array.from({ length: 80 }, (_, i) => Math.round(30 * Math.exp(-(((i - 26) / 13) ** 2)) + 10 * Math.exp(-(((i - 58) / 9) ** 2)) + ((i * 7) % 5)));
export const visitsByWeek = Array.from({ length: 52 }, (_, i) => Math.round(220 + i * 5 + 90 * Math.sin(i / 4.2) + ((i * 37) % 50)));
export const homes = Array.from({ length: 28 }, (_, i) => Math.round(36 * Math.exp(-(((i - 9) / 5) ** 2)) + 12 * Math.exp(-(((i - 19) / 4) ** 2)) + (i % 3)));

/** A model that is learning: how many words in a hundred it gets wrong, every 250 rounds. */
export const rounds = Array.from({ length: 49 }, (_, i) => (i * 250).toLocaleString('en-GB'));
export const mistakes = rounds.map((_, i) => Math.round(3.3 + 57.7 * Math.exp(-i / 11) + (i && i < 44 ? Math.sin(i * 1.9) * 1.6 * Math.exp(-i / 30) : 0)));
export const wrote = [{ at: 0, title: 'Before', text: 'the the boat of is of six' }, { at: 8, title: 'After 2,000 rounds', text: 'the boat the harbour is at' }, { at: 22, title: 'After 5,500 rounds', text: 'The boat is in the harbour on six.' }, { at: 48, title: 'After 12,000 rounds', text: 'The boat is back in the harbour by six.' }];
