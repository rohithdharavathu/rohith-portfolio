'use client';

/**
 * Download PDF (interaction 6, brief section 8): the button widens into a rounded bar, fills
 * with "Preparing PDF", shows "Ready", starts the download, then returns to "Download PDF".
 * Without a PDF it ends on "PDF coming soon" (brief section 12). Used on /resume and by the
 * résumé menu. The sequence lives in components/recruiter-view/progress-sequence.ts.
 */
import { useProgressSequence, type ProgressPhase } from '@/components/recruiter-view/progress-sequence';
import { cn } from '@/lib/cn';

export interface ProgressButtonProps {
  /** The file to download: ROUTES.pdf. */
  readonly href: string;
  /** Name the browser saves it under. */
  readonly fileName: string;
  /** False while no PDF exists; the button then ends on labels.unavailable. */
  readonly available: boolean;
  readonly labels: Readonly<Record<ProgressPhase, string>>;
  /** Start on arrival when the page's hash equals this, for example "#download". */
  readonly startOnHash?: string;
  readonly className?: string;
}

export function ProgressButton({ href, fileName, available, labels, startOnHash, className }: ProgressButtonProps) {
  const { phase, start } = useProgressSequence({ href, fileName, available, startOnHash });
  return (
    <button type="button" className={cn('progress-button', className)} data-phase={phase} onClick={start}>
      <span className="progress-button__fill" aria-hidden="true" />
      <span className="progress-button__label" aria-live="polite">
        {labels[phase]}
      </span>
    </button>
  );
}
