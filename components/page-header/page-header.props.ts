import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import type { ButtonProps } from '../button/button.props';
import type { MenuItem, MenuProps } from '../menu/menu.props';

export interface PageHeaderProps {
  title: string;
  detail?: string;
  crumbs?: { label: string; href: string }[];
  status?: ReactNode;
  actions?: ReactNode;
  below?: ReactNode;
  stays?: boolean;
}
const flat = (node: ReactNode): ReactNode[] => Children.toArray(node).flatMap((x) => (isValidElement<{ children?: ReactNode }>(x) && x.type === Fragment ? flat(x.props.children) : [x]));
/** For a phone: the main Button by itself, the rest as lines of one Menu, and whatever is neither as it was. */
export function sorted(actions: ReactNode, Button: unknown, Menu: unknown) {
  let main: ReactNode;
  const items: MenuItem[] = [];
  const others: ReactNode[] = [];
  for (const x of flat(actions)) {
    if (isValidElement<ButtonProps>(x) && x.type === Button) {
      const { label, variant = 'primary', icon, disabled, href, onPress } = x.props;
      if (variant === 'primary') main = x;
      else items.push({ label, ...(icon ? { icon } : {}), ...(disabled ? { disabled } : {}), ...(variant === 'danger' ? { tone: 'negative' as const } : {}), ...(href !== undefined ? { href } : { onPress: () => { void onPress?.(); } }) });
    } else if (isValidElement<MenuProps>(x) && x.type === Menu && !x.props.person) items.push(...x.props.items);
    else others.push(x);
  }
  return { main, items, others };
}
