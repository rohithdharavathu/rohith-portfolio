/**
 * Interaction 13, crossfade icons with blur (brief section 8): the outgoing icon blurs 6 px and
 * scales to 0.6 while the incoming one sharpens, over 250 ms (styles/interactions.css). Used by
 * the search button, the phone menu button and "Copy email". Decorative: the control around it
 * carries the name and the state. Owned by the Interactions part.
 */
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface CrossfadeIconProps {
  /** True shows `to`, false shows `from`. */
  readonly swapped: boolean;
  readonly from: ReactNode;
  readonly to: ReactNode;
  readonly className?: string;
}

export function CrossfadeIcon({ swapped, from, to, className }: CrossfadeIconProps) {
  return (
    <span className={cn('crossfade', className)} data-swapped={swapped || undefined} aria-hidden="true">
      <span className="crossfade__icon crossfade__icon--from">{from}</span>
      <span className="crossfade__icon crossfade__icon--to">{to}</span>
    </span>
  );
}

/** The icons the header and Copy email swap between, drawn on a 20 px grid. */
export function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
      <line x1="13" y1="13" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CloseIcon({ size = 20 }: { readonly size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <line x1="4.5" y1="4.5" x2="15.5" y2="15.5" />
        <line x1="15.5" y1="4.5" x2="4.5" y2="15.5" />
      </g>
    </svg>
  );
}

export function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <line x1="3" y1="7" x2="19" y2="7" />
        <line x1="3" y1="15" x2="19" y2="15" />
      </g>
    </svg>
  );
}

export function CopyIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <rect x="6" y="6" width="11" height="11" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M13 3H5a2 2 0 0 0-2 2v8" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="m4 10.5 4 4 8-9"
        fill="none"
        stroke="var(--color-gemini)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
