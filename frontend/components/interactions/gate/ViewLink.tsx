'use client';

/**
 * A link to the other view that saves the choice first, like the switch: "Switch to the full
 * site" and "Take the tour" on /resume, "Résumé · Recruiter view" in Get in touch.
 * prefetch is off: prefetching "/" from /resume carried the portrait photo's preload onto
 * /resume, where nothing used it and Chrome warned (decision D26).
 */
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ROUTES } from '@/lib/routes';
import { writeView, type ViewChoice } from '@/lib/storage';

export interface ViewLinkProps {
  readonly view: ViewChoice;
  readonly className?: string;
  readonly children: ReactNode;
}

export function ViewLink({ view, className, children }: ViewLinkProps) {
  return (
    <Link
      href={view === 'resume' ? ROUTES.resume : ROUTES.home}
      prefetch={false}
      className={className}
      onClick={() => writeView(view)}
    >
      {children}
    </Link>
  );
}
