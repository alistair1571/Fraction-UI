'use client';
import '../button/button.css';
import { Avatar } from '../avatar/avatar.web';
import '../icon-button/icon-button.css';
import { Glyph } from '../icon/icon.web';
import { MenuList } from '../shared/menu-list.web';
import { useMoved } from '../shared/motion.web';
import './menu.css';
import { kindOf, titleOf, type MenuProps } from './menu.props';

export function Menu({ label, items, about, person, look = person ? 'button' : 'icon', size = 'md', rightClick }: MenuProps) {
  const name = about ? `${label}, ${about}` : label;
  const moved = useMoved(person?.name);
  const kind = kindOf(items, person);
  return (
    <MenuList items={items} title={titleOf(label, about)} name={name} rightClick={rightClick} person={person} align={person && look === 'button' ? 'start' : 'end'}>
      {(trigger, open) => {
        if (person && look === 'icon') return <button {...trigger} className="ds-menu-face" data-kind={kind} title={open ? undefined : label}><span className="ds-hidden">{`${name}, ${person.name}`}</span><Avatar name={person.name} kind={kind} {...(person.src ? { src: person.src } : {})} /></button>;
        if (person) {
          return (
            <button {...trigger} className="ds-menu-person">
              <span className="ds-hidden">{`${name}, `}</span>
              <Avatar size="sm" name={person.name} kind={kind} {...(person.src ? { src: person.src } : {})} />
              <span className="ds-menu-name"><span key={person.name} data-moved={moved || undefined}>{person.name}</span></span>
              <Glyph name="expand" />
            </button>
          );
        }
        return look === 'icon'
          ? <button {...trigger} className="ds-icon-button" data-variant="plain" data-size={size} aria-label={name} title={open ? undefined : label}><Glyph name="more" /></button>
          : <button {...trigger} className="ds-button" data-variant="secondary" data-size={size} aria-label={about ? name : undefined}><span className="ds-button-label">{label}</span><Glyph name="expand" /></button>;
      }}
    </MenuList>
  );
}
