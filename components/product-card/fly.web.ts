import { moves, play } from '../shared/motion.web';

const ms = 480;
/** A small copy of a picture goes in an arc to the basket, and the basket gives as it lands. False when the basket is not in sight, so that it can be said in words. */
export function flyTo(id: string, picture: HTMLElement): boolean {
  const basket = document.getElementById(id), to = basket?.getBoundingClientRect(), from = picture.getBoundingClientRect(), img = picture.querySelector('img');
  if (!basket || !to || !to.width || to.bottom <= 0 || to.right <= 0 || to.top >= innerHeight || to.left >= innerWidth || basket.closest('[inert]')) return false;
  if (!img || !basket.animate || !moves(picture)) return true;
  const copy = document.createElement('span'), inner = document.createElement('span'), theme = picture.closest<HTMLElement>('[data-theme]')?.dataset;
  copy.className = 'ds-product-fly';
  copy.ariaHidden = 'true';
  copy.popover = 'manual';
  if (theme?.theme) copy.dataset.theme = theme.theme;
  if (theme?.mode) copy.dataset.mode = theme.mode;
  Object.assign(copy.style, { left: `${from.left}px`, top: `${from.top + (from.height - from.width) / 2}px`, width: `${from.width}px`, height: `${from.width}px` });
  inner.append(Object.assign(document.createElement('img'), { src: img.currentSrc || img.src, alt: '' }));
  copy.append(inner);
  document.body.append(copy);
  copy.showPopover?.();
  const x = to.left + to.width / 2 - from.left - from.width / 2, y = to.top + to.height / 2 - from.top - from.height / 2, small = 22 / (from.width || 22);
  copy.animate([{ transform: 'none' }, { transform: `translateX(${x}px)` }], { duration: ms, easing: 'cubic-bezier(0.45, 0, 0.7, 0.7)', fill: 'forwards' });
  inner.animate([{ transform: 'scale(0.92)', opacity: 1 }, { transform: `translateY(${y * 0.7}px) scale(0.56)`, opacity: 1, offset: 0.45 }, { transform: `translateY(${y}px) scale(${small})`, opacity: 1, offset: 0.92 }, { transform: `translateY(${y}px) scale(${small * 0.6})`, opacity: 0 }], { duration: ms, fill: 'forwards' }).finished.finally(() => { copy.remove(); play(basket, [{ scale: 1 }, { scale: 1.08 }, { scale: 1 }], 'touch'); }).catch(() => {});
  return true;
}
