'use client';

/**
 * The particle portrait (brief 7.1, decision D7): a 2D canvas sampled from the colour cut-out at
 * photo-bw.jpg's framing (site.assets.portraitColour), each particle in its cell's colour. It reads
 * its handles from the build state (lib/sections.ts): it forms when its visual is placed and at
 * the start of the intro, scatters while the intro clears, and is drawn still, once, under reduced
 * motion or with the tour off. The loop stops while the canvas is out of view or the tab is in
 * the background. Loaded after the dialog choice (decision D2). Owned by the Effects part.
 *
 * The canvas carries data-particles (the mode), data-formed and data-count (the number of
 * particles), which the effects-* specs read.
 */
import { useEffect, useRef } from 'react';
import { site } from '@/content/site';
import { isPlaced, useBuild } from '@/lib/build-state';
import type { SectionId } from '@/lib/sections';
import { useTour } from '@/lib/tour';
import {
  NO_POINTER,
  PORTRAIT,
  coverRect,
  gridSize,
  isBuilding,
  kick,
  makeParticles,
  particleCap,
  portraitAction,
  sampleTargets,
  settle,
  spread,
  stepForm,
  stepScatter,
  type Particle,
  type PortraitAction,
  type PortraitInput,
  type PortraitMode,
} from './particles';
import { loadPhoto } from './photo';

export interface ParticlePortraitProps {
  readonly section: SectionId;
  readonly visual: string;
}

interface PortraitCanvas {
  update(input: PortraitInput): void;
  destroy(): void;
}

function createPortraitCanvas(canvas: HTMLCanvasElement): PortraitCanvas {
  const context = canvas.getContext('2d');
  if (!context) return { update() {}, destroy() {} };
  const pointer = { ...NO_POINTER };
  let width = 0;
  let height = 0;
  let photo: HTMLImageElement | null = null;
  let particles: Particle[] = [];
  let mode: PortraitMode = 'idle';
  let applied: PortraitInput | null = null;
  let pending: PortraitInput | null = null;
  let visible = false;
  let alive = true;
  let frame = 0;
  let time = 0;
  let fade = 1;
  let formed = false;

  const setMode = (next: PortraitMode) => {
    mode = next;
    canvas.dataset.particles = next;
  };
  const setFormed = (value: boolean) => {
    formed = value;
    if (value) canvas.dataset.formed = '';
    else delete canvas.dataset.formed;
  };

  const clear = () => context.clearRect(0, 0, width, height);

  /** Squares in their colours, one batch per palette colour (the particles are sorted by it). */
  const draw = (alpha: number) => {
    clear();
    context.globalAlpha = alpha;
    let shade = -1;
    for (const p of particles) {
      if (p.shade !== shade) {
        shade = p.shade;
        context.fillStyle = p.colour;
      }
      context.fillRect(p.x, p.y, p.size, p.size);
    }
    context.globalAlpha = 1;
  };

  const running = () => alive && visible && !document.hidden && (mode === 'form' || mode === 'scatter');
  const cancel = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  };
  const schedule = () => {
    if (!frame && running()) frame = requestAnimationFrame(tick);
  };

  function tick() {
    frame = 0;
    if (mode === 'scatter') {
      fade *= PORTRAIT.fade;
      stepScatter(particles);
      if (fade <= PORTRAIT.fadeEnd) {
        clear();
        setMode('idle');
        return;
      }
      draw(fade);
    } else if (mode === 'form') {
      time += 0.016;
      const distance = stepForm(particles, time, pointer);
      if (!formed && distance < PORTRAIT.formed) setFormed(true);
      draw(1);
    }
    schedule();
  }

  /**
   * The photo cover-fitted onto a transparent grid of about one cell per 2.5 CSS px, read back as
   * targets: the cut-out's transparent background leaves its cells empty.
   */
  const sample = () => {
    if (!photo || !width) return;
    const { columns, rows } = gridSize(width, height);
    const grid = document.createElement('canvas');
    grid.width = columns;
    grid.height = rows;
    const pen = grid.getContext('2d', { willReadFrequently: true });
    if (!pen) return;
    pen.imageSmoothingQuality = 'high';
    const fit = coverRect(photo.naturalWidth, photo.naturalHeight, columns, rows);
    pen.drawImage(photo, fit.x, fit.y, fit.width, fit.height);
    const pixels = pen.getImageData(0, 0, columns, rows).data;
    const targets = sampleTargets(pixels, columns, rows, width, height, particleCap(columns, rows));
    particles = makeParticles(targets, particles, width, height);
    canvas.dataset.count = String(particles.length);
  };

  const apply = (action: PortraitAction) => {
    if (action === 'still') {
      cancel();
      settle(particles);
      setFormed(true);
      setMode('still');
      draw(1);
    } else if (action === 'scatter') {
      kick(particles);
      fade = 1;
      setMode('scatter');
      schedule();
    } else if (action === 'clear') {
      cancel();
      setMode('idle');
      clear();
    } else if (action === 'form') {
      spread(particles, width, height);
      time = 0;
      setFormed(false);
      setMode('form');
      clear();
      schedule();
    }
  };

  /** Applies the latest input once the photo and the frame size are known. */
  const flush = () => {
    if (!pending || !photo || !width) return;
    const next = pending;
    pending = null;
    apply(portraitAction(applied, next, mode));
    applied = next;
  };

  // shortcut: the device pixel ratio is read on resize only; moving the window to a screen with
  // another ratio keeps the old one until the frame size changes.
  const resize = (nextWidth: number, nextHeight: number) => {
    if (nextWidth < 1 || nextHeight < 1) return;
    if (nextWidth === width && nextHeight === height) return;
    width = nextWidth;
    height = nextHeight;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    sample();
    if (mode === 'still') {
      settle(particles);
      draw(1);
    }
    flush();
  };

  const sizes = new ResizeObserver((entries) => {
    const box = entries[entries.length - 1]?.contentRect;
    if (box) resize(box.width, box.height);
  });
  sizes.observe(canvas);

  const view = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1]?.isIntersecting ?? false;
    if (visible) schedule();
    else cancel();
  });
  view.observe(canvas);

  const onVisibility = () => (document.hidden ? cancel() : schedule());
  document.addEventListener('visibilitychange', onVisibility);

  const onPointer = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer.x = event.clientX - box.left;
    pointer.y = event.clientY - box.top;
  };
  const onLeave = () => {
    pointer.x = NO_POINTER.x;
    pointer.y = NO_POINTER.y;
  };
  canvas.addEventListener('pointermove', onPointer);
  canvas.addEventListener('pointerdown', onPointer);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointercancel', onLeave);

  loadPhoto().then(
    (image) => {
      if (!alive) return;
      photo = image;
      sample();
      flush();
    },
    () => undefined,
  );

  return {
    update(input) {
      pending = input;
      flush();
    },
    destroy() {
      alive = false;
      cancel();
      sizes.disconnect();
      view.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointermove', onPointer);
      canvas.removeEventListener('pointerdown', onPointer);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointercancel', onLeave);
    },
  };
}

export default function ParticlePortrait({ section, visual }: ParticlePortraitProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const portrait = useRef<PortraitCanvas | null>(null);
  const state = useBuild(section);
  const { animate } = useTour();
  const still = !animate;
  const placed = isPlaced(state, visual);
  const clearing = section === 'intro' && (state.phase === 'clearing' || state.phase === 'exit');
  const building = isBuilding(state.phase);

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    const instance = createPortraitCanvas(node);
    portrait.current = instance;
    return () => {
      instance.destroy();
      portrait.current = null;
    };
  }, []);

  useEffect(() => {
    portrait.current?.update({ still, placed, clearing, building });
  }, [still, placed, clearing, building]);

  return <canvas ref={canvas} className="portrait__canvas" role="img" aria-label={site.selfWritten.portrait} />;
}
