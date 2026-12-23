/**
 * Interaction 10, pulse to confirm (brief section 8): an expanding ring in Claude violet over
 * 550 ms, on "Copy email" and "Show my experience" (Feedback, brief section 9). The ring is the
 * rd-pulse animation in styles/interactions.css, started by a data-pulse attribute; under reduced
 * motion the site's guard shortens it to nothing. Owned by the Interactions part. usePulse
 * returns a function to call with the element to pulse; components/ui/MagneticButton.tsx calls
 * it on click.
 */

const PULSE = { attribute: 'data-pulse', animation: 'rd-pulse' } as const;

export interface AttributeAnimation {
  /** The attribute that starts the animation in CSS. */
  readonly attribute: string;
  /** The @keyframes name, used to find it running and to tell when it ends. */
  readonly animation: string;
}

const wired = new WeakMap<HTMLElement, Set<string>>();

/**
 * Plays a CSS animation that an attribute starts, from the beginning: a second call while it
 * runs restarts it, and the attribute is removed when it ends or is cancelled (for example when
 * the element is hidden), so it never replays on its own when the element shows again.
 */
export function playAttributeAnimation(element: HTMLElement, { attribute, animation }: AttributeAnimation): void {
  const running = element
    .getAnimations()
    .find((item) => item instanceof CSSAnimation && item.animationName === animation);
  if (running) {
    running.currentTime = 0;
    return;
  }
  const names = wired.get(element) ?? new Set<string>();
  if (!names.has(animation)) {
    names.add(animation);
    wired.set(element, names);
    const clear = (event: AnimationEvent) => {
      if (event.target === element && event.animationName === animation) element.removeAttribute(attribute);
    };
    element.addEventListener('animationend', clear);
    element.addEventListener('animationcancel', clear);
  }
  element.setAttribute(attribute, '');
  // If the click also hid the element (a section switch), the animation never starts and no event
  // would clear the attribute; check once styles have caught up.
  requestAnimationFrame(() => {
    const started = element.getAnimations().some((item) => item instanceof CSSAnimation && item.animationName === animation);
    if (!started) element.removeAttribute(attribute);
  });
}

function pulse(target: HTMLElement): void {
  playAttributeAnimation(target, PULSE);
}

export function usePulse(): (target: HTMLElement) => void {
  return pulse;
}
