'use client';

/**
 * "Copy email" (02-CONTENT.md section 10.4): copies the text and changes to "Copied" for a
 * moment, announced politely; when the clipboard is not available it shows the failure message
 * as a toast. On success a violet ring pulses out (interaction 10, ./pulse.ts) and the copy icon
 * crossfades with blur into a check mark (interaction 13, ./CrossfadeIcon.tsx), which is the
 * Feedback law of brief section 9. Owned by the Interactions part.
 */
import { useEffect, useRef, useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/cn';
import { CheckIcon, CopyIcon, CrossfadeIcon } from './CrossfadeIcon';
import { usePulse } from './pulse';

const COPIED_MS = 2200;

export interface CopyButtonProps {
  readonly text: string;
  readonly label: string;
  readonly copiedLabel: string;
  readonly failMessage: string;
  readonly className?: string;
}

export function CopyButton({ text, label, copiedLabel, failMessage, className }: CopyButtonProps) {
  const toast = useToast();
  const pulse = usePulse();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async (button: HTMLButtonElement) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      pulse(button);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
    } catch {
      toast.show(failMessage);
    }
  };

  return (
    <button
      type="button"
      className={cn('copy-button', className)}
      data-copied={copied || undefined}
      onClick={(event) => void copy(event.currentTarget)}
    >
      <CrossfadeIcon swapped={copied} from={<CopyIcon />} to={<CheckIcon />} />
      <span className="copy-button__label" aria-live="polite">
        {copied ? copiedLabel : label}
      </span>
    </button>
  );
}
