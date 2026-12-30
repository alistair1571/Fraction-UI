import { moves } from '../shared/motion.web';
import { burst } from './button.props';

/** A few small marks leave the edge of a button, slow down, and are gone. */
export function celebrates(el: HTMLElement) {
  if (!el.animate || !moves(el)) return;
  const at = (x: number, y: number) => `${x}px ${y}px`;
  for (const { kind, turn, from, by, ms } of burst(el.offsetWidth, el.offsetHeight, Math.random)) {
    const mark = Object.assign(document.createElement('i'), { className: 'ds-button-mark', ariaHidden: 'true' });
    mark.dataset.kind = String(kind);
    mark.style.rotate = `${turn}rad`;
    el.append(mark);
    mark.animate([{ translate: at(from.x, from.y), scale: '0.3 1', opacity: 1 }, { translate: at(from.x + by.x * 0.8, from.y + by.y * 0.8), scale: '1 1', opacity: 1, offset: 0.45 }, { translate: at(from.x + by.x, from.y + by.y), scale: '0.1 1', opacity: 0 }], { duration: ms, easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)', fill: 'forwards' }).finished.finally(() => mark.remove()).catch(() => {});
  }
}
