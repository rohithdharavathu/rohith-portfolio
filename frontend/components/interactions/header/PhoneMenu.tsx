'use client';

/**
 * The phone menu (under 1000 px; 02-CONTENT.md section 5): Experience, Projects, Off the clock,
 * About, then the three résumé items. An origin-aware menu (interaction 7, ./Menu.tsx) whose
 * icon crossfades to a close icon while it is open (interaction 13). Its section items run the
 * clear-and-build transition through useTour().go (decision D8). Names are fixed for other
 * parts' tests (decision D33): the "Menu" button opens menu items named by the nav labels.
 */
import { useMemo } from 'react';
import { site } from '@/content/site';
import { SECTIONS } from '@/lib/sections';
import { useTour } from '@/lib/tour';
import { CloseIcon, CrossfadeIcon, MenuIcon } from '../CrossfadeIcon';
import { MenuButton, type MenuEntry } from './Menu';
import { useResumeItems } from './ResumeMenu';

export function PhoneMenu() {
  const { go } = useTour();
  const resumeItems = useResumeItems();
  const items = useMemo<readonly MenuEntry[]>(
    () => [
      ...SECTIONS.flatMap((section): MenuEntry[] =>
        section.navLabel
          ? [{ kind: 'item', label: section.navLabel, onSelect: (button) => void go(section.id, { from: button }) }]
          : [],
      ),
      { kind: 'separator', id: 'resume' },
      ...resumeItems,
    ],
    [go, resumeItems],
  );
  return (
    <MenuButton items={items} className="icon-button site-header__phone-menu" label={site.selfWritten.menu}>
      {(open) => <CrossfadeIcon swapped={open} from={<MenuIcon />} to={<CloseIcon size={22} />} />}
    </MenuButton>
  );
}
