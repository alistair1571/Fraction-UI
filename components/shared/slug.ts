/** The end of an address for a heading: Soup in summer becomes soup-in-summer. */
export const slug = (text: string) => text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f’']/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
