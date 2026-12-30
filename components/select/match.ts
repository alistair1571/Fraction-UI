/** A search box appears by itself above this many options. */
export const searchAbove = 12;
/** Ignores capitals and accents, so Cote finds Côte. */
export const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
