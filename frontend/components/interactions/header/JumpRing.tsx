'use client';

/**
 * Interaction 11, stage the focus, for search jumps (brief section 8): the item a result lands
 * on gets a 3 px violet ring for 1.6 s. The ring is this part's own fixed overlay, drawn over the
 * target's rectangle and following it each frame while the page scrolls or a project row opens,
 * so nothing is written into section markup (decision D38). It fades over its last 0.6 s, and
 * stays solid for the whole 1.6 s under reduced motion (styles/interactions.css). Decorative and
 * hidden from screen readers. Owned by the Interactions part.
 */
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export const RING_MS = 1600;
const FADE_AT_MS = 1000;
/** Space between the target's edge and the ring, so the ring does not touch the text. */
const GAP = 6;

export interface JumpRingProps {
  readonly target: HTMLElement;
  readonly onDone: () => void;
}

export function JumpRing({ target, onDone }: JumpRingProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ref.current;
    if (!ring) return;
    let frame = 0;
    const follow = () => {
      const box = target.getBoundingClientRect();
      ring.hidden = !target.isConnected || target.getClientRects().length === 0;
      ring.style.transform = `translate(${box.left - GAP}px, ${box.top - GAP}px)`;
      ring.style.width = `${box.width + 2 * GAP}px`;
      ring.style.height = `${box.height + 2 * GAP}px`;
      frame = requestAnimationFrame(follow);
    };
    follow();
    const fade = window.setTimeout(() => ring.setAttribute('data-fading', ''), FADE_AT_MS);
    const done = window.setTimeout(onDone, RING_MS);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(fade);
      window.clearTimeout(done);
    };
  }, [target, onDone]);

  return createPortal(<div ref={ref} className="jump-ring" aria-hidden="true" data-jump-ring="" />, document.body);
}
