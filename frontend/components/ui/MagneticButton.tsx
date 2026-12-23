'use client';

/**
 * The dark primary button: "Show my experience" and every next button (brief section 8).
 * Two elements so two owners never write the same transform (decision D10): the caller renders
 * the outer wrapper's attributes from the build state, and the tour engine's CSS animates the
 * wrapper (Gemini's drag on the intro); the magnet (interaction 3) moves only the inner button.
 * The magnet and the pulse (interaction 10) live in components/interactions/.
 */
import { useCallback, type ButtonHTMLAttributes, type HTMLAttributes, type MouseEvent, type Ref } from 'react';
import { useMagnet } from '@/components/interactions/magnet';
import { usePulse } from '@/components/interactions/pulse';
import { cn } from '@/lib/cn';

type DataAttributes = { readonly [key: `data-${string}`]: string | undefined };

export interface MagneticButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  readonly type?: 'button' | 'submit';
  /** Interaction 3. On by default; pass false while the tour engine drags the button. */
  readonly magnet?: boolean;
  /** Interaction 10: a violet ring pulses out on click. */
  readonly pulse?: boolean;
  /** Attributes of the outer wrapper, for state the caller renders (for example data-away). */
  readonly outer?: HTMLAttributes<HTMLSpanElement> & DataAttributes;
  readonly ref?: Ref<HTMLButtonElement>;
}

export function MagneticButton({
  magnet = true,
  pulse = false,
  outer,
  className,
  onClick,
  type = 'button',
  ref,
  children,
  ...rest
}: MagneticButtonProps) {
  const magnetRef = useMagnet(magnet);
  const runPulse = usePulse();

  const setRef = useCallback(
    (node: HTMLButtonElement | null) => {
      magnetRef(node);
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [magnetRef, ref],
  );

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (pulse) runPulse(event.currentTarget);
    onClick?.(event);
  };

  return (
    <span {...outer} className={cn('magnetic', outer?.className)}>
      <button ref={setRef} type={type} className={cn('button-primary', className)} onClick={handleClick} {...rest}>
        {children}
      </button>
    </span>
  );
}
