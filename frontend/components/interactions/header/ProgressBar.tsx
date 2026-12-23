'use client';

/**
 * Goal-gradient (brief section 9): a violet bar under the header that fills a quarter for each
 * of the four sections built since the last replay, easing to its new width over 0.6 s
 * (styles/interactions.css). Decorative: the footer's "Section n of 4" says the same in words.
 * Owned by the Interactions part.
 */
import type { CSSProperties } from 'react';
import { useTour } from '@/lib/tour';

export function ProgressBar() {
  const { seen } = useTour();
  const style = { '--progress': `${(seen.length / 4) * 100}%` } as CSSProperties;
  return <div className="site-progress" aria-hidden="true" style={style} />;
}
