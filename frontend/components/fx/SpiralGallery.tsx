'use client';

/**
 * The spiral gallery (brief 7.2, decision D9): Rohith's paintings, then his photographs, on a CSS
 * 3D helix, one image element per tile. Drag (pointer events), wheel and arrow keys move it, with
 * inertia, the rubber band past either end (interaction 14) and the velocity tilt of the tiles
 * (interaction 9b, from components/tour/tilt.ts). Tapping the front tile, or Enter, opens it in
 * the lightbox (interaction 12b, ./Lightbox). The helix scales to its stage (decision D54).
 *
 * Beside the stage (under it below 1000 px) sit the index, the caption and the 52 px arrows. The
 * index is one visual of seven thumbnail buttons, each named by its picture's caption; a press
 * brings that picture to the front, and the one in front or on its way there carries
 * aria-current. The caption, announced politely, names that picture too, so a jump across
 * several tiles is announced once. The arrows step one tile.
 *
 * Its handle is start: it rests, inert, until its visual is placed, then starts from the first
 * tile. Under reduced motion it moves without gliding, snapping or tilting, and the index's jumps
 * are instant. Loaded after the dialog choice (decision D2). Owned by the Effects part.
 */
import Image from 'next/image';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { BuildVisual } from '@/components/build/Build';
import { strings } from '@/content/parts/effects';
import { gallery, site } from '@/content/site';
import { isPlaced, useBuild } from '@/lib/build-state';
import { usePrefersReducedMotion } from '@/lib/motion';
import Lightbox from './Lightbox';
import {
  SPIRAL,
  advance,
  atTile,
  drag,
  fitSpiral,
  frontTile,
  push,
  rest,
  step,
  tileLook,
  type Motion,
  type SpiralSize,
} from './spiral';

/**
 * Tile images are requested at the lightbox's size (decision D9), so the lightbox's copy shows
 * the file the tile already has: the frame is at most 80% of the width and 72% of the height
 * over 1.3.
 */
const TILE_SIZES = '(max-width: 599px) 80vw, 56vh';

/** The index's thumbnails are at most about 90 px wide (styles/effects.css). */
const THUMB_SIZES = '96px';

/** Wheel steps under reduced motion: at most one tile per this many ms. */
const WHEEL_STEP_MS = 250;

export interface SpiralGalleryProps {
  /** The registry visual id of the helix: 'gallery-spiral'. */
  readonly visual: string;
  /** The visual id of the index of thumbnails beside it: 'gallery-index'. */
  readonly index: string;
}

/** Where the gallery is: the tile facing front, and the tile it is on its way to, else the same. */
interface Place {
  readonly front: number;
  readonly aim: number;
}

interface SpiralHandle {
  /** The start handle: true once the visual is placed. */
  setStarted(started: boolean): void;
  setReduced(reduced: boolean): void;
  /** One tile back or on, from the arrows. */
  move(by: number): void;
  /** Brings tile `index` to the front, from the index of thumbnails. */
  show(index: number): void;
  /** Arrow keys move; Enter on the stage itself asks to open the front tile. */
  key(name: string, onStage: boolean): 'moved' | 'open' | null;
  /** A tap or click on tile `index`: true when it faces front and should open. */
  tap(index: number): boolean;
  destroy(): void;
}

function mountSpiral(stage: HTMLElement, count: number, onPlace: (place: Place) => void): SpiralHandle {
  const last = count - 1;
  const motion: Motion = atTile(0);
  let size: SpiralSize = fitSpiral(0, 0, window.innerWidth);
  let started = false;
  let reduced = false;
  let place: Place = { front: 0, aim: 0 };
  let frame = 0;
  let wheelStep = -Infinity;
  let dragged = false;
  let press: { id: number; x: number; time: number; moved: number; captured: boolean } | null = null;

  /** The helix scaled to the stage (decision D54): the tiles' size in CSS, the distance inline. */
  const measure = () => {
    size = fitSpiral(stage.clientWidth, stage.clientHeight, window.innerWidth);
    stage.style.setProperty('--spiral-tile', `${size.tile}px`);
    stage.style.perspective = `${Math.round(size.perspective)}px`;
  };

  const paint = () => {
    const helix = stage.querySelector<HTMLElement>('[data-helix]');
    if (helix) helix.style.transform = `translateZ(${-Math.round(size.radius * 1000) / 1000}px)`;
    stage.querySelectorAll<HTMLElement>('[data-tile]').forEach((tile, index) => {
      const look = tileLook(index, motion.t, reduced ? 0 : motion.tilt, size);
      tile.style.transform = look.transform;
      tile.style.opacity = String(look.opacity);
      tile.style.pointerEvents = look.tappable ? '' : 'none';
      tile.toggleAttribute('data-away', look.away);
      tile.toggleAttribute('data-caption', look.caption);
    });
    const front = frontTile(motion, last);
    const aim = motion.target ?? front;
    if (front !== place.front || aim !== place.aim) {
      place = { front, aim };
      onPlace(place);
    }
  };

  const halt = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  };
  const tick = () => {
    frame = 0;
    const moving = advance(motion, last);
    paint();
    if (moving) frame = requestAnimationFrame(tick);
  };
  const run = () => {
    if (reduced) {
      halt();
      rest(motion, last);
      paint();
    } else if (!frame) {
      frame = requestAnimationFrame(tick);
    }
  };
  const goTo = (k: number) => {
    if (reduced) {
      Object.assign(motion, atTile(Math.min(last, Math.max(0, k))));
      paint();
      return;
    }
    step(motion, k, last);
    run();
  };
  /** Where the arrows count from: the tile it is snapping to, else the front tile. */
  const base = () => motion.target ?? place.front;

  const onDown = (event: PointerEvent) => {
    if (!started || press || (event.pointerType === 'mouse' && event.button !== 0)) return;
    halt();
    motion.target = null;
    motion.v = 0;
    dragged = false;
    press = { id: event.pointerId, x: event.clientX, time: event.timeStamp, moved: 0, captured: false };
  };
  const onMove = (event: PointerEvent) => {
    if (!press || event.pointerId !== press.id) return;
    const dx = event.clientX - press.x;
    const ms = event.timeStamp - press.time;
    press.x = event.clientX;
    press.time = event.timeStamp;
    press.moved += Math.abs(dx);
    if (!press.captured && press.moved > SPIRAL.tapSlop) {
      press.captured = true;
      dragged = true;
      stage.setPointerCapture(event.pointerId);
      stage.dataset.dragging = '';
    }
    if (dx !== 0) {
      drag(motion, dx, ms, size.tile, last);
      paint();
    }
  };
  const onUp = (event: PointerEvent) => {
    if (!press || event.pointerId !== press.id) return;
    press = null;
    delete stage.dataset.dragging;
    if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    // A click that follows a drag is not a tap; later clicks are.
    if (dragged) window.setTimeout(() => (dragged = false), 0);
    run();
  };
  const onWheel = (event: WheelEvent) => {
    if (!started) return;
    event.preventDefault();
    const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1;
    const delta = (event.deltaY + event.deltaX) * scale;
    if (!delta) return;
    if (reduced) {
      if (event.timeStamp - wheelStep < WHEEL_STEP_MS) return;
      wheelStep = event.timeStamp;
      goTo(base() + Math.sign(delta));
      return;
    }
    push(motion, delta);
    run();
  };
  // The stage's size comes from CSS and the viewport; the helix follows it. A hidden section's
  // stage has no size, and is measured again when it shows, before it is painted.
  const sizes = new ResizeObserver(() => {
    measure();
    paint();
  });
  sizes.observe(stage);

  stage.addEventListener('pointerdown', onDown);
  stage.addEventListener('pointermove', onMove);
  stage.addEventListener('pointerup', onUp);
  stage.addEventListener('pointercancel', onUp);
  stage.addEventListener('wheel', onWheel, { passive: false });
  measure();
  paint();

  return {
    setStarted(value) {
      if (value && !started) {
        halt();
        Object.assign(motion, atTile(0));
        paint();
      }
      started = value;
    },
    setReduced(value) {
      reduced = value;
      if (reduced) {
        halt();
        rest(motion, last);
      }
      paint();
    },
    move(by) {
      if (started) goTo(base() + by);
    },
    show(index) {
      if (started && index !== base()) goTo(index);
    },
    key(name, onStage) {
      if (!started) return null;
      if (name === 'ArrowRight' || name === 'ArrowDown') {
        goTo(base() + 1);
        return 'moved';
      }
      if (name === 'ArrowLeft' || name === 'ArrowUp') {
        goTo(base() - 1);
        return 'moved';
      }
      return name === 'Enter' && onStage ? 'open' : null;
    },
    tap(index) {
      if (!started || dragged) return false;
      if (index === place.front) return true;
      goTo(index);
      return false;
    },
    destroy() {
      halt();
      sizes.disconnect();
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onUp);
      stage.removeEventListener('wheel', onWheel);
    },
  };
}

interface Opened {
  /** One per opening, so each opening gets a fresh lightbox and a late close clears only its own. */
  readonly id: number;
  readonly index: number;
  readonly from: HTMLImageElement;
  /** What had focus when it opened (the stage or the tile); it gets focus back on close. */
  readonly focus: HTMLElement | null;
}

export default function SpiralGallery({ visual, index }: SpiralGalleryProps) {
  const stage = useRef<HTMLDivElement>(null);
  const spiral = useRef<SpiralHandle | null>(null);
  const openings = useRef(0);
  const [place, setPlace] = useState<Place>({ front: 0, aim: 0 });
  const [opened, setOpened] = useState<Opened | null>(null);
  const state = useBuild('off-the-clock');
  const started = isPlaced(state, visual);
  const reduced = usePrefersReducedMotion();
  const { front, aim } = place;

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const handle = mountSpiral(node, gallery.length, setPlace);
    spiral.current = handle;
    return () => {
      handle.destroy();
      spiral.current = null;
    };
  }, []);

  useEffect(() => {
    spiral.current?.setReduced(reduced);
  }, [reduced]);

  useEffect(() => {
    spiral.current?.setStarted(started);
  }, [started]);

  // Focus follows the front tile when the arrow keys move it from a focused tile.
  useEffect(() => {
    const node = stage.current;
    const active = document.activeElement;
    if (!node || !active || active === node || !node.contains(active)) return;
    node.querySelectorAll<HTMLElement>('[data-tile] button')[front]?.focus({ preventScroll: true });
  }, [front]);

  const open = (index: number, button: HTMLElement | null | undefined) => {
    const image = button?.querySelector('img');
    if (!image) return;
    const active = document.activeElement;
    const focus = active instanceof HTMLElement && active !== document.body ? active : (button ?? null);
    openings.current += 1;
    setOpened({ id: openings.current, index, from: image, focus });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const result = spiral.current?.key(event.key, event.target === event.currentTarget);
    if (!result) return;
    event.preventDefault();
    if (result === 'open') open(front, stage.current?.querySelectorAll<HTMLElement>('[data-tile] button')[front]);
  };

  const closed = (which: Opened) => {
    setOpened((current) => (current?.id === which.id ? null : current));
    which.focus?.focus({ preventScroll: true });
  };

  const shown = opened ? gallery[opened.index] : undefined;

  return (
    <div className="gallery">
      <BuildVisual section="off-the-clock" visual={visual} kind="gallery" className="gallery__stage">
        <div
          ref={stage}
          className="spiral"
          role="region"
          aria-roledescription={strings.carousel}
          aria-label={site.selfWritten.gallery}
          tabIndex={0}
          onKeyDown={onKeyDown}
        >
          <ul className="spiral__helix" data-helix="">
            {gallery.map((image, k) => (
              <li key={image.src} className="spiral__tile" data-tile="">
                <button
                  type="button"
                  className="spiral__button"
                  tabIndex={k === front ? 0 : -1}
                  onClick={(event) => {
                    if (spiral.current?.tap(k)) open(k, event.currentTarget);
                  }}
                >
                  <Image
                    src={image.src}
                    width={image.width}
                    height={image.height}
                    alt={image.caption}
                    sizes={TILE_SIZES}
                    draggable={false}
                    className="spiral__image"
                  />
                  <span className="spiral__caption" aria-hidden="true">
                    {image.caption}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </BuildVisual>
      <div className="gallery__side">
        <BuildVisual section="off-the-clock" visual={index} kind="gallery" className="gallery__index">
          <ul className="gallery__thumbs">
            {gallery.map((image, k) => (
              <li key={image.src} className="gallery__thumb-slot">
                <button
                  type="button"
                  className="gallery__thumb"
                  aria-current={k === aim ? 'true' : undefined}
                  onClick={() => spiral.current?.show(k)}
                >
                  <Image
                    src={image.src}
                    width={image.width}
                    height={image.height}
                    alt={image.caption}
                    sizes={THUMB_SIZES}
                    draggable={false}
                    className="gallery__thumb-image"
                  />
                </button>
              </li>
            ))}
          </ul>
        </BuildVisual>
        <div className="gallery__bar">
          <p className="gallery__caption" aria-live="polite">
            {gallery[aim]?.caption}
          </p>
          <div className="gallery__arrows">
            <button type="button" className="gallery__arrow" aria-label={site.selfWritten.previous} onClick={() => spiral.current?.move(-1)}>
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M11 3 5 9l6 6" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
            <button type="button" className="gallery__arrow" aria-label={site.selfWritten.next} onClick={() => spiral.current?.move(1)}>
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="m7 3 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      {opened && shown ? <Lightbox key={opened.id} image={shown} from={opened.from} onClose={() => closed(opened)} /> : null}
    </div>
  );
}
