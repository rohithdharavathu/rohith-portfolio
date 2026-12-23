/**
 * The Download PDF sequence behind components/ui/ProgressButton.tsx (interaction 6, brief
 * section 8): the button widens into a rounded bar and fills over 1.1 s with "Preparing PDF",
 * shows "Ready", starts the real download, then returns to "Download PDF". While no PDF exists it
 * ends on "PDF coming soon" instead (brief section 12). The look of each phase is in
 * styles/recruiter-view.css. Owned by the Recruiter view part.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

export type ProgressPhase = 'idle' | 'preparing' | 'ready' | 'unavailable';

/** Brief section 8: the fill takes 1.1 s. */
export const FILL_MS = 1100;
/** How long "Ready" shows before the button returns, as in the reference demo. */
export const READY_MS = 1650;

export interface ProgressStep {
  readonly phase: ProgressPhase;
  /** Milliseconds after the click. */
  readonly at: number;
  /** The download starts with this step. */
  readonly download?: true;
}

/** The phases a click runs through. Without a PDF the last one is 'unavailable', which stays. */
export function progressSteps(available: boolean): readonly ProgressStep[] {
  return available
    ? [
        { phase: 'preparing', at: 0 },
        { phase: 'ready', at: FILL_MS, download: true },
        { phase: 'idle', at: FILL_MS + READY_MS },
      ]
    : [
        { phase: 'preparing', at: 0 },
        { phase: 'unavailable', at: FILL_MS },
      ];
}

interface Options {
  readonly href: string;
  readonly fileName: string;
  readonly available: boolean;
  /** Start on arrival, and on a later hash change, when the page's hash equals this. */
  readonly startOnHash?: string;
}

function download(href: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = href;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
}

export function useProgressSequence({ href, fileName, available, startOnHash }: Options) {
  const [phase, setPhase] = useState<ProgressPhase>('idle');
  const running = useRef(false);
  const timers = useRef<number[]>([]);

  const start = useCallback(() => {
    // A click while the sequence runs changes nothing; after it ends, a click runs it again.
    if (running.current) return;
    running.current = true;
    const steps = progressSteps(available);
    steps.forEach((step, index) => {
      const run = () => {
        setPhase(step.phase);
        if (step.download) download(href, fileName);
        if (index === steps.length - 1) running.current = false;
      };
      if (step.at === 0) run();
      else timers.current.push(window.setTimeout(run, step.at));
    });
  }, [available, href, fileName]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  useEffect(() => {
    if (!startOnHash) return;
    const startIfAsked = () => {
      if (window.location.hash === startOnHash) start();
    };
    // On arrival: one tick after mount, so the first paint shows the button at rest.
    const id = window.setTimeout(startIfAsked, 0);
    window.addEventListener('hashchange', startIfAsked);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('hashchange', startIfAsked);
    };
  }, [startOnHash, start]);

  return { phase, start };
}
