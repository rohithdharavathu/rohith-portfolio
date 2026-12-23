'use client';

/**
 * Interaction 12b, expand the same element, for the gallery (brief 7.2, decision D40): the demo's
 * overlay copy with FLIP. A modal dialog over a dark backdrop holds a copy of the tile's image,
 * drawn from the file the tile already loaded. The copy starts on the tile's rectangle, grows to
 * a centred 4:5.2 frame and shrinks back to the tile on close. It closes on a tap anywhere, the
 * close button or Esc; the gallery then gives focus back to the gallery or tile that opened it.
 * Under reduced motion it opens and closes at once. Loaded with the gallery, after the dialog
 * choice (decision D2). Owned by the Effects part.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, type SyntheticEvent } from 'react';
import { createPortal } from 'react-dom';
import { site, type CaptionedImage } from '@/content/site';
import { usePrefersReducedMotion } from '@/lib/motion';

/** How long the frame takes to shrink back to the tile; styles/effects.css uses the same time. */
const SHRINK_MS = 430;

export interface LightboxProps {
  readonly image: CaptionedImage;
  /** The tile's image element: where the frame grows from and shrinks back to. */
  readonly from: HTMLImageElement;
  /** Called once the lightbox has closed. */
  readonly onClose: () => void;
}

/** The transform that puts a box laid out at `last` onto `first` (transform-origin 0 0). */
function invert(first: DOMRect, last: DOMRect): string {
  const x = first.left - last.left;
  const y = first.top - last.top;
  return `translate(${x}px, ${y}px) scale(${first.width / last.width}, ${first.height / last.height})`;
}

export default function Lightbox({ image, from, onClose }: LightboxProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  const grow = useRef(0);
  const timer = useRef(0);
  const reduced = usePrefersReducedMotion();
  const captionId = useId();
  const source = from.currentSrc || from.src;

  useLayoutEffect(() => {
    const node = dialog.current;
    const box = frame.current;
    if (!node || !box) return;
    if (!node.open) node.showModal();
    closeButton.current?.focus({ preventScroll: true });
    if (reduced) return;
    box.style.transition = 'none';
    box.style.transform = invert(from.getBoundingClientRect(), box.getBoundingClientRect());
    box.getBoundingClientRect();
    grow.current = requestAnimationFrame(() => {
      box.style.transition = '';
      box.style.transform = '';
    });
    return () => cancelAnimationFrame(grow.current);
  }, [from, reduced]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Every way out ends in the dialog's close event, which tells the gallery (onClose below), so a
  // dialog the browser closes on its own (a second Esc during the shrink) is handled the same way.
  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const node = dialog.current;
    const box = frame.current;
    if (!node) return;
    const finish = () => {
      if (node.open) node.close();
    };
    cancelAnimationFrame(grow.current);
    if (!box || reduced || !from.isConnected) {
      finish();
      return;
    }
    node.dataset.closing = '';
    // Hold the frame where it is (it may still be growing), then shrink it onto the tile.
    const now = box.getBoundingClientRect();
    box.style.transition = 'none';
    box.style.transform = '';
    const last = box.getBoundingClientRect();
    box.style.transform = invert(now, last);
    box.getBoundingClientRect();
    box.style.transition = '';
    box.style.transform = invert(from.getBoundingClientRect(), last);
    timer.current = window.setTimeout(finish, SHRINK_MS);
  }, [from, reduced]);

  const onCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    close();
  };

  return createPortal(
    <dialog ref={dialog} className="lightbox" aria-labelledby={captionId} onCancel={onCancel} onClose={onClose} onClick={close}>
      <div className="lightbox__backdrop" aria-hidden="true" />
      <div ref={frame} className="lightbox__frame" aria-hidden="true" style={{ backgroundImage: `url("${source}")` }} />
      <p id={captionId} className="lightbox__caption">
        {image.caption}
      </p>
      <button ref={closeButton} type="button" className="lightbox__close" aria-label={site.selfWritten.close}>
        <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="5" y1="5" x2="17" y2="17" />
            <line x1="17" y1="5" x2="5" y2="17" />
          </g>
        </svg>
      </button>
    </dialog>,
    document.body,
  );
}
