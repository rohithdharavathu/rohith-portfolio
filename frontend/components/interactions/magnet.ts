/**
 * Interaction 3, magnetic button (brief section 8; Fitts's law, brief section 9): within 0.9 ×
 * the button's size, measured from its centre, the button moves toward the pointer by up to
 * 12 px across and 10 px down or up. Fine pointers only (a mouse or a pen on a device that can
 * hover), off under reduced motion, and off while the caller passes enabled = false, which the
 * intro does while Gemini drags the button (decision D10). Owned by the Interactions part.
 *
 * useMagnet returns a ref callback for the inner button of components/ui/MagneticButton.tsx; it
 * writes only that button's `translate`, so the outer wrapper stays free for the tour engine.
 * One shared listener serves every magnetic button and measures them once per animation frame.
 */
import { useCallback, useRef } from 'react';

/** Reach as a share of the button's larger side, and the pull per px of distance, capped. */
const REACH = 0.9;
const PULL = { x: 0.22, y: 0.3 } as const;
const MAX = { x: 12, y: 10 } as const;

const FINE_POINTER = '(hover: hover) and (pointer: fine)';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

const buttons = new Set<HTMLElement>();
let pointer: { x: number; y: number } | null = null;
let frame = 0;

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));
const round = (value: number) => Math.round(value * 100) / 100;

function setPull(button: HTMLElement, x: number, y: number): void {
  const next = round(x) === 0 && round(y) === 0 ? '' : `${round(x)}px ${round(y)}px`;
  if (button.style.translate !== next) button.style.translate = next;
}

/** The button's current translate, read back so the measured box is the resting one. */
function currentPull(button: HTMLElement): { x: number; y: number } {
  const [x = '0', y = '0'] = getComputedStyle(button).translate.split(' ');
  return { x: Number.parseFloat(x) || 0, y: Number.parseFloat(y) || 0 };
}

function update(): void {
  frame = 0;
  const active = pointer !== null && window.matchMedia(FINE_POINTER).matches && !window.matchMedia(REDUCED_MOTION).matches;
  for (const button of buttons) {
    if (!active || !pointer || button.matches(':disabled') || button.getClientRects().length === 0) {
      setPull(button, 0, 0);
      continue;
    }
    const box = button.getBoundingClientRect();
    const pull = currentPull(button);
    const dx = pointer.x - (box.left - pull.x + box.width / 2);
    const dy = pointer.y - (box.top - pull.y + box.height / 2);
    if (Math.hypot(dx, dy) < Math.max(box.width, box.height) * REACH) {
      setPull(button, clamp(dx * PULL.x, MAX.x), clamp(dy * PULL.y, MAX.y));
    } else {
      setPull(button, 0, 0);
    }
  }
}

function schedule(): void {
  if (!frame) frame = requestAnimationFrame(update);
}

function onPointerMove(event: PointerEvent): void {
  if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
  pointer = { x: event.clientX, y: event.clientY };
  schedule();
}

/** The pointer left the window: let every button rest. */
function onPointerOut(event: PointerEvent): void {
  if (event.relatedTarget !== null) return;
  pointer = null;
  schedule();
}

function attach(button: HTMLElement): void {
  if (buttons.size === 0) {
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerout', onPointerOut, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
  }
  buttons.add(button);
  schedule();
}

function detach(button: HTMLElement): void {
  buttons.delete(button);
  setPull(button, 0, 0);
  if (buttons.size === 0) {
    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerout', onPointerOut);
    window.removeEventListener('scroll', schedule);
  }
}

export function useMagnet(enabled: boolean): (node: HTMLElement | null) => void {
  const attached = useRef<HTMLElement | null>(null);
  return useCallback(
    (node: HTMLElement | null) => {
      if (attached.current) detach(attached.current);
      attached.current = node && enabled ? node : null;
      if (attached.current) attach(attached.current);
    },
    [enabled],
  );
}
