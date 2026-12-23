/**
 * The agent cursors (brief 6.1, interaction 9a): flights along a quadratic curve whose control
 * point sits 0.28 times the distance off the straight line, with cubic ease-in-out and velocity
 * tilt; status bubbles that flip near the right edge; the marquee and the dashed layout boxes.
 * Everything here writes only inside AgentLayer (decision D3). The math is exported for the unit
 * tests. Loaded with the engine, after the dialog choice. Owned by the Tour engine part.
 */
import { bubbleFlips } from './timing';
import { CURSOR_TILT, velocityTilt } from './tilt';

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Brief 6.1: the control point's offset from the straight line, as a share of the distance. */
export const CURVE = 0.28;

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/** The midpoint pushed 0.28 times the distance along the perpendicular. */
export function controlPoint(from: Point, to: Point): Point {
  return {
    x: (from.x + to.x) / 2 + (to.y - from.y) * CURVE,
    y: (from.y + to.y) / 2 - (to.x - from.x) * CURVE,
  };
}

/** The point at progress e (0 to 1) on the quadratic curve from, control, to. */
export function curvePoint(from: Point, control: Point, to: Point, e: number): Point {
  const u = 1 - e;
  return {
    x: u * u * from.x + 2 * u * e * control.x + e * e * to.x,
    y: u * u * from.y + 2 * u * e * control.y + e * e * to.y,
  };
}

const OFF_SCREEN = -200;

/** One cursor element AgentLayer rendered: an arrow, a logo badge and a status bubble. */
export class Cursor {
  x = OFF_SCREEN;
  y = OFF_SCREEN;
  private readonly arrow: HTMLElement | SVGElement | null;
  private readonly bubble: HTMLElement | null;

  constructor(readonly element: HTMLElement) {
    this.arrow = element.querySelector<SVGElement>('[data-arrow]');
    this.bubble = element.querySelector<HTMLElement>('[data-bubble]');
  }

  place(x: number, y: number, tilt = 0): void {
    this.x = x;
    this.y = y;
    this.element.style.transform = `translate(${x}px, ${y}px)`;
    if (this.arrow) this.arrow.style.transform = `rotate(${tilt}deg)`;
    this.element.toggleAttribute('data-flip', bubbleFlips(x, window.innerWidth));
  }

  /** The bubble text; an empty bubble is hidden by CSS (decision D37). */
  say(text: string): void {
    if (this.bubble && this.bubble.textContent !== text) this.bubble.textContent = text;
  }

  show(on: boolean): void {
    this.element.toggleAttribute('data-on', on);
  }

  get shown(): boolean {
    return this.element.hasAttribute('data-on');
  }

  /** Back off screen, hidden, with an empty bubble. */
  park(): void {
    this.show(false);
    this.say('');
    this.place(OFF_SCREEN, OFF_SCREEN);
  }
}

/**
 * Moves a cursor to `to` over `duration` ms. Resolves on arrival, or at once when `live()`
 * turns false (a later run replaced this one); it never rejects, so a flight nobody awaits any
 * more cannot leave an unhandled rejection. `step` sees each point and the eased progress.
 */
export function fly(
  cursor: Cursor,
  to: Point,
  duration: number,
  live: () => boolean,
  step?: (point: Point, progress: number) => void,
): Promise<void> {
  return new Promise((resolve) => {
    const from = { x: cursor.x, y: cursor.y };
    const control = controlPoint(from, to);
    const start = performance.now();
    let previousX = from.x;
    const frame = (now: number) => {
      if (!live()) {
        resolve();
        return;
      }
      const t = duration <= 0 ? 1 : Math.min(1, (now - start) / duration);
      const e = easeInOutCubic(t);
      const point = curvePoint(from, control, to, e);
      cursor.place(point.x, point.y, velocityTilt(point.x - previousX, CURSOR_TILT));
      previousX = point.x;
      step?.(point, e);
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        cursor.place(to.x, to.y, 0);
        resolve();
      }
    };
    requestAnimationFrame(frame);
  });
}

export interface Rect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/** A dashed overlay (the marquee or a layout box), positioned in viewport pixels. */
export class Outline {
  constructor(readonly element: HTMLElement) {}

  resize(width: number, height: number): void {
    this.element.style.width = `${Math.max(0, width)}px`;
    this.element.style.height = `${Math.max(0, height)}px`;
  }

  /** Layout box: reveal from top-left to bottom-right (CSS transition on clip-path, 550 ms). */
  draw(): void {
    requestAnimationFrame(() => this.element.setAttribute('data-drawn', ''));
  }

  fade(): void {
    this.element.setAttribute('data-fading', '');
  }

  remove(): void {
    this.element.remove();
  }
}

/**
 * The overlay AgentLayer renders: the three main cursors, four subagent cursors and a container
 * for the marquee and the layout boxes. The container follows the page while the visitor scrolls
 * during a build, so the boxes stay on their groups.
 */
export class Stage {
  readonly claude: Cursor;
  readonly codex: Cursor;
  readonly gemini: Cursor;
  readonly subagents: readonly Cursor[];
  private readonly overlays: HTMLElement;
  private origin: Point | null = null;

  constructor(layer: HTMLElement) {
    const cursor = (name: string) => {
      const element = layer.querySelector<HTMLElement>(`[data-cursor="${name}"]`);
      if (!element) throw new Error(`AgentLayer has no cursor ${name}`);
      return new Cursor(element);
    };
    const overlays = layer.querySelector<HTMLElement>('[data-overlays]');
    if (!overlays) throw new Error('AgentLayer has no overlay container');
    this.claude = cursor('claude');
    this.codex = cursor('codex');
    this.gemini = cursor('gemini');
    this.subagents = [1, 2, 3, 4].map((k) => cursor(`subagent-${k}`));
    this.overlays = overlays;
  }

  /** Claude, Codex, Gemini: the order of the badges in the "Built by" strip. */
  get main(): readonly Cursor[] {
    return [this.claude, this.codex, this.gemini];
  }

  anyShown(): boolean {
    return this.main.some((cursor) => cursor.shown);
  }

  private readonly follow = () => {
    if (!this.origin) return;
    this.overlays.style.transform = `translate(${this.origin.x - window.scrollX}px, ${this.origin.y - window.scrollY}px)`;
  };

  private outline(className: string, rect: Rect): Outline {
    if (!this.origin) {
      this.origin = { x: window.scrollX, y: window.scrollY };
      window.addEventListener('scroll', this.follow, { passive: true });
    }
    const element = document.createElement('div');
    element.className = className;
    element.style.left = `${rect.left + window.scrollX - this.origin.x}px`;
    element.style.top = `${rect.top + window.scrollY - this.origin.y}px`;
    element.style.width = `${Math.max(0, rect.width)}px`;
    element.style.height = `${Math.max(0, rect.height)}px`;
    this.overlays.append(element);
    return new Outline(element);
  }

  /** Codex's marquee, dragged from its top-left corner (brief 6.2 step 2 and 6.3). */
  marquee(left: number, top: number): Outline {
    return this.outline('agent-marquee', { left, top, width: 0, height: 0 });
  }

  /** A dashed layout box around a group, 6 px outside it (brief 6.4 step 2). */
  box(rect: Rect, pad: number): Outline {
    return this.outline('agent-box', {
      left: rect.left - pad,
      top: rect.top - pad,
      width: rect.width + 2 * pad,
      height: rect.height + 2 * pad,
    });
  }

  fadeOutlines(): void {
    for (const element of this.overlays.children) element.setAttribute('data-fading', '');
  }

  /** Removes the marquee, the boxes and the subagents of the run that is ending or replaced. */
  clearOverlays(): void {
    this.overlays.replaceChildren();
    this.overlays.style.transform = '';
    this.origin = null;
    window.removeEventListener('scroll', this.follow);
    for (const subagent of this.subagents) subagent.park();
  }

  /** The three agents fade where they are, at the end of a build (brief 6.4 step 6). */
  fadeOut(): void {
    for (const cursor of this.main) {
      cursor.say('');
      cursor.show(false);
    }
  }

  /** Everything off: overlays removed, every cursor hidden. */
  clear(): void {
    this.clearOverlays();
    for (const cursor of this.main) cursor.park();
  }
}
