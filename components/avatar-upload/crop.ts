/** Which part of a picture is kept: its middle, as a share of the width and height, and how much it is enlarged. */
export interface Crop { x: number; y: number; zoom: number }
export interface Shape { width: number; height: number }
export const side = 512;
export const smallest = 200;

/** Half of what is kept, as a share of each side. */
const half = ({ width, height }: Shape, zoom: number) => { const s = Math.min(width, height) / zoom / 2; return { x: s / width, y: s / height }; };
/** The window is always full: the picture stops at its own edge. */
export function hold(crop: Crop, shape: Shape): Crop {
  const h = half(shape, crop.zoom);
  const into = (n: number, by: number) => Math.min(1 - by, Math.max(by, n));
  return { x: into(crop.x, h.x), y: into(crop.y, h.y), zoom: crop.zoom };
}
/** The picture is dragged by a number of points, in a window this many points wide. */
export function drag(crop: Crop, shape: Shape, by: { x: number; y: number }, window: number): Crop {
  const h = half(shape, crop.zoom);
  return hold({ ...crop, x: crop.x - (by.x / window) * h.x * 2, y: crop.y - (by.y / window) * h.y * 2 }, shape);
}
/** The square to cut out, in the picture's own points. */
export function square(crop: Crop, shape: Shape) { const h = half(shape, crop.zoom); return { x: (crop.x - h.x) * shape.width, y: (crop.y - h.y) * shape.height, size: h.x * 2 * shape.width }; }
/** Where the picture sits behind the window, as shares of the window. */
export function place(crop: Crop, shape: Shape) {
  const { x, y, size } = square(crop, shape);
  return { width: shape.width / size, height: shape.height / size, left: -x / size, top: -y / size };
}
/** A logo is kept whole, in the middle of the square. */
export function whole({ width, height }: Shape) { const s = side / Math.max(width, height); return { x: (side - width * s) / 2, y: (side - height * s) / 2, width: width * s, height: height * s }; }
