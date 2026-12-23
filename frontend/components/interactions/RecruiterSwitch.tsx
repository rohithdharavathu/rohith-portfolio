'use client';

/**
 * The recruiter switch, in the header of both views at every width (brief section 3), a standard
 * switch (role="switch", aria-checked; Jakob's law). It saves the other view in rd-view and goes
 * there about 260 ms after the toggle (decision D15), so coming back to "/" from /resume plays
 * the intro without the dialog. Interaction 1, toggle squash: while the knob slides, it squashes
 * to (1.45, 0.72), then (0.92, 1.08), then back over 320 ms (the rd-squash animation in
 * styles/interactions.css). Its hit area is 44 px tall (Fitts's law). Owned by the Interactions part.
 */
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { site } from '@/content/site';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/lib/routes';
import { writeView, type ViewChoice } from '@/lib/storage';
import { playAttributeAnimation } from './pulse';

const SWITCH_DELAY_MS = 260;
const SQUASH = { attribute: 'data-squash', animation: 'rd-squash' } as const;

export interface RecruiterSwitchProps {
  /** The view the switch sits in: 'tour' on "/", 'resume' on /resume. */
  readonly view: ViewChoice;
  readonly className?: string;
}

export function RecruiterSwitch({ view, className }: RecruiterSwitchProps) {
  const router = useRouter();
  const [checked, setChecked] = useState(view === 'resume');
  const timer = useRef<number | undefined>(undefined);
  const knob = useRef<HTMLSpanElement>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const toggle = () => {
    const next: ViewChoice = checked ? 'tour' : 'resume';
    if (knob.current) playAttributeAnimation(knob.current, SQUASH);
    setChecked(!checked);
    writeView(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => router.push(next === 'resume' ? ROUTES.resume : ROUTES.home),
      SWITCH_DELAY_MS,
    );
  };

  return (
    <div className={cn('recruiter-switch', className)}>
      <span className="recruiter-switch__label recruiter-switch__label--long" aria-hidden="true">
        {site.header.switchLabel}
      </span>
      <span className="recruiter-switch__label recruiter-switch__label--short" aria-hidden="true">
        {site.header.switchLabelShort}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={site.header.switchLabel}
        className="recruiter-switch__track"
        onClick={toggle}
      >
        <span ref={knob} className="recruiter-switch__knob" aria-hidden="true" />
      </button>
    </div>
  );
}
