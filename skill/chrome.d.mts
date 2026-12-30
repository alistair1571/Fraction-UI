export interface Tab { js: (code: string) => Promise<unknown>; go: (method: string, params?: object) => Promise<{ data: string }>; errors: string[]; picture: () => Promise<Buffer>; close: () => Promise<unknown> }
export function chrome(): Promise<{ open: (url: string, how: { width: number; height?: number; dark?: boolean; still?: boolean; touch?: boolean; wait?: number }) => Promise<Tab> }>;
