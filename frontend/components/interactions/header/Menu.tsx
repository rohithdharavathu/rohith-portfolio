'use client';

/**
 * Interaction 7, origin-aware menu (brief section 8), for the résumé menu and the phone menu.
 * The menu opens under its button and scales up from 0.82 over 220 ms with its transform origin
 * on the button's centre, so it grows out of what was pressed (styles/interactions.css).
 *
 * A standard menu button (Jakob's law): Enter, Space or the down arrow opens it on the first
 * item and the up arrow on the last; the arrows, Home and End move between items; Esc closes it
 * and puts focus back on the button; Tab or a click elsewhere closes it. Choosing an item closes
 * the menu, returns focus to the button, then runs the item. Owned by the Interactions part.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export type MenuEntry =
  | {
      readonly kind: 'item';
      readonly label: string;
      /** Runs after the menu closed; gets the menu button, for example as the tour's `from`. */
      readonly onSelect: (button: HTMLButtonElement) => void;
    }
  | { readonly kind: 'separator'; readonly id: string };

export interface MenuButtonProps {
  readonly items: readonly MenuEntry[];
  /** Classes of the menu button. */
  readonly className?: string;
  /** The button's name when its content is an icon. */
  readonly label?: string;
  /** The button's content, given whether the menu is open. */
  readonly children: (open: boolean) => ReactNode;
}

/** Space kept between the menu and the button or the window's edge. */
const GAP = 8;

function place(menu: HTMLElement, button: HTMLElement): void {
  const box = button.getBoundingClientRect();
  const width = menu.offsetWidth;
  const viewport = document.documentElement.clientWidth;
  const left = Math.max(GAP, Math.min(box.right - width, viewport - width - GAP));
  const top = box.bottom + GAP;
  menu.style.left = `${left}px`;
  menu.style.top = `${top}px`;
  menu.style.transformOrigin = `${box.left + box.width / 2 - left}px ${box.top + box.height / 2 - top}px`;
}

export function MenuButton({ items, className, label, children }: MenuButtonProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const startAt = useRef<'first' | 'last'>('first');
  const buttonId = useId();
  const menuId = useId();

  const menuItems = () => [...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  const show = (at: 'first' | 'last') => {
    startAt.current = at;
    setOpen(true);
  };

  // Place the menu and focus its first or last item before it paints.
  useLayoutEffect(() => {
    const menu = menuRef.current;
    const button = buttonRef.current;
    if (!open || !menu || !button) return;
    place(menu, button);
    const all = [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    (startAt.current === 'last' ? all.at(-1) : all[0])?.focus();
  }, [open]);

  // While open: a press or focus outside closes it; a resize moves it, or closes it when its
  // button is gone (the phone menu's button hides from 1000 px up).
  useEffect(() => {
    if (!open) return;
    const inside = (target: EventTarget | null) =>
      target instanceof Node && (menuRef.current?.contains(target) || buttonRef.current?.contains(target));
    const onPointerDown = (event: PointerEvent) => {
      if (!inside(event.target)) close(false);
    };
    const onFocusIn = (event: FocusEvent) => {
      if (!inside(event.target)) close(false);
    };
    const onResize = () => {
      const menu = menuRef.current;
      const button = buttonRef.current;
      if (!menu || !button || button.getClientRects().length === 0) close(false);
      else place(menu, button);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('focusin', onFocusIn);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('focusin', onFocusIn);
      window.removeEventListener('resize', onResize);
    };
  }, [open, close]);

  const onButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    show(event.key === 'ArrowUp' ? 'last' : 'first');
  };

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const all = menuItems();
    const at = all.indexOf(document.activeElement as HTMLElement);
    const focus = (index: number) => all[(index + all.length) % all.length]?.focus();
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        focus(at + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        focus(at - 1);
        break;
      case 'Home':
        event.preventDefault();
        focus(0);
        break;
      case 'End':
        event.preventDefault();
        focus(all.length - 1);
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        close(true);
        break;
      case 'Tab':
        close(false);
        break;
      default:
        break;
    }
  };

  const choose = (entry: Extract<MenuEntry, { kind: 'item' }>) => {
    const button = buttonRef.current;
    close(true);
    if (button) entry.onSelect(button);
  };

  return (
    <>
      <button
        ref={buttonRef}
        id={buttonId}
        type="button"
        className={className}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => (open ? close(false) : show('first'))}
        onKeyDown={onButtonKeyDown}
      >
        {children(open)}
      </button>
      {open ? (
        <div ref={menuRef} id={menuId} role="menu" aria-labelledby={buttonId} className="menu" onKeyDown={onMenuKeyDown}>
          {items.map((entry) =>
            entry.kind === 'separator' ? (
              <div key={entry.id} role="separator" className="menu__separator" />
            ) : (
              <button
                key={entry.label}
                type="button"
                role="menuitem"
                tabIndex={-1}
                className="menu__item"
                onClick={() => choose(entry)}
              >
                {entry.label}
              </button>
            ),
          )}
        </div>
      ) : null}
    </>
  );
}
