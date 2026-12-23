'use client';

/**
 * Interaction 2, hold to confirm (brief section 8): while "Hold to replay" is held, a fill sweeps
 * across it over 900 ms and the tour replays when it is full; let go early and the fill drains
 * back. It works with a mouse, a finger, a pen, or Space or Enter held (Postel's law). A short
 * tap or key press calls onShortTap, which shows the toast "Keep holding to replay the tour".
 *
 * The fill is drawn each frame from the time held, so it keeps the 900 ms under reduced motion
 * too, where the site's guard cuts CSS transitions to nothing: it shows how long is left, which
 * a jump to full would hide. Owned by the Interactions part.
 */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { cn } from '@/lib/cn';

const HOLD_MS = 900;
/** A full fill drains back in 250 ms. */
const DRAIN_MS = 250;

export interface HoldButtonProps {
  readonly label: string;
  readonly onConfirm: () => void;
  readonly onShortTap?: () => void;
  readonly className?: string;
}

interface Hold {
  held: boolean;
  /** 0 to 1: how far the fill has swept. */
  progress: number;
  /** Set when a hold confirmed, so the click or key-up that ends it is not a short tap. */
  fired: boolean;
  last: number;
  frame: number;
}

export function HoldButton({ label, onConfirm, onShortTap, className }: HoldButtonProps) {
  const [holding, setHolding] = useState(false);
  const fill = useRef<HTMLSpanElement>(null);
  const hold = useRef<Hold>({ held: false, progress: 0, fired: false, last: 0, frame: 0 });
  const confirm = useRef(onConfirm);

  useEffect(() => {
    confirm.current = onConfirm;
  }, [onConfirm]);

  useEffect(() => {
    const state = hold.current;
    return () => cancelAnimationFrame(state.frame);
  }, []);

  const draw = () => {
    if (fill.current) fill.current.style.transform = `scaleX(${hold.current.progress})`;
  };

  const tick = (now: number) => {
    const state = hold.current;
    const elapsed = now - state.last;
    state.last = now;
    state.progress = state.held
      ? Math.min(1, state.progress + elapsed / HOLD_MS)
      : Math.max(0, state.progress - elapsed / DRAIN_MS);
    if (state.held && state.progress >= 1) {
      state.held = false;
      state.fired = true;
      state.progress = 0;
      state.frame = 0;
      draw();
      setHolding(false);
      confirm.current();
      return;
    }
    draw();
    state.frame = state.held || state.progress > 0 ? requestAnimationFrame(tick) : 0;
  };

  const run = () => {
    const state = hold.current;
    if (state.frame) return;
    state.last = performance.now();
    state.frame = requestAnimationFrame(tick);
  };

  const start = () => {
    const state = hold.current;
    if (state.held) return;
    state.held = true;
    state.fired = false;
    setHolding(true);
    run();
  };

  /** Lets go; returns true when this ended a hold that had not confirmed, which is a short tap. */
  const stop = (): boolean => {
    const state = hold.current;
    const early = state.held;
    state.held = false;
    setHolding(false);
    run();
    return early;
  };

  const isHoldKey = (event: KeyboardEvent) => event.key === ' ' || event.key === 'Enter';

  return (
    <button
      type="button"
      className={cn('hold-button', className)}
      data-holding={holding || undefined}
      onPointerDown={(event: PointerEvent) => {
        if (event.button === 0) start();
      }}
      onPointerUp={() => stop()}
      onPointerLeave={() => stop()}
      onPointerCancel={() => stop()}
      onBlur={() => stop()}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (!isHoldKey(event)) return;
        event.preventDefault();
        if (!event.repeat) start();
      }}
      onKeyUp={(event) => {
        if (!isHoldKey(event)) return;
        event.preventDefault();
        if (stop()) onShortTap?.();
      }}
      onClick={(event) => {
        const { fired } = hold.current;
        hold.current.fired = false;
        // Pointer clicks only: a key press already answered on key-up.
        if (!fired && event.detail > 0) onShortTap?.();
      }}
    >
      <span ref={fill} className="hold-button__fill" aria-hidden="true" />
      <span className="hold-button__label">{label}</span>
    </button>
  );
}
