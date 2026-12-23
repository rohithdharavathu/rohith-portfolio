'use client';

/**
 * Expand the same element (interaction 12a, "How it works" rows) and stage the focus
 * (interaction 11): the row grows in place from 0fr to 1fr over 450 ms to show its steps, and
 * while one project is open the others fade to 40% (styles/interactions.css). This is the
 * progressive disclosure of brief section 9: the steps stay out of the way until asked for. One
 * item is open at a time; a closed panel is inert and hidden once it has shrunk. A search result
 * opens an item by dispatching "rd:expand" on the element with the item's id. Owned by the
 * Interactions part.
 */
import { createContext, useContext, useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export const EXPAND_EVENT = 'rd:expand';

interface GroupState {
  readonly open: string | null;
  readonly setOpen: (id: string | null) => void;
}

const GroupContext = createContext<GroupState | null>(null);

interface ItemState {
  readonly id: string;
  readonly open: boolean;
  readonly toggle: () => void;
  readonly panelId: string;
}

const ItemContext = createContext<ItemState | null>(null);

function useItem(): ItemState {
  const item = useContext(ItemContext);
  if (!item) throw new Error('ExpandToggle and ExpandPanel go inside <ExpandItem>.');
  return item;
}

export function ExpandGroup({ className, children }: { readonly className?: string; readonly children: ReactNode }) {
  const [open, setOpen] = useState<string | null>(null);
  const value = useMemo(() => ({ open, setOpen }), [open]);
  return (
    <div className={cn('expand-group', className)} data-expand-group="" data-focusing={open ? '' : undefined}>
      <GroupContext value={value}>{children}</GroupContext>
    </div>
  );
}

export interface ExpandItemProps {
  /** DOM id of the element search lands on; the item listens there for "rd:expand". */
  readonly id: string;
  readonly className?: string;
  readonly children: ReactNode;
}

export function ExpandItem({ id, className, children }: ExpandItemProps) {
  const group = useContext(GroupContext);
  if (!group) throw new Error('<ExpandItem> goes inside <ExpandGroup>.');
  const { open, setOpen } = group;
  const panelId = useId();
  const isOpen = open === id;

  useEffect(() => {
    const target = document.getElementById(id);
    if (!target) return;
    const onExpand = () => setOpen(id);
    target.addEventListener(EXPAND_EVENT, onExpand);
    return () => target.removeEventListener(EXPAND_EVENT, onExpand);
  }, [id, setOpen]);

  const value = useMemo(
    () => ({ id, open: isOpen, panelId, toggle: () => setOpen(isOpen ? null : id) }),
    [id, isOpen, panelId, setOpen],
  );

  return (
    <div className={cn('expand-item', className)} data-expand-item="" data-open={isOpen || undefined}>
      <ItemContext value={value}>{children}</ItemContext>
    </div>
  );
}

export function ExpandToggle({ className, children }: { readonly className?: string; readonly children: ReactNode }) {
  const { open, toggle, panelId } = useItem();
  return (
    <button type="button" className={cn('expand-toggle', className)} aria-expanded={open} aria-controls={panelId} onClick={toggle}>
      {children}
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className="expand-toggle__chevron">
        <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    </button>
  );
}

export function ExpandPanel({ className, children }: { readonly className?: string; readonly children: ReactNode }) {
  const { open, panelId } = useItem();
  return (
    <div id={panelId} className={cn('expand-panel', className)} data-open={open || undefined} inert={!open}>
      <div className="expand-panel__inner">{children}</div>
    </div>
  );
}
