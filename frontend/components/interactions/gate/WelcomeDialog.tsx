'use client';

/**
 * The welcome question on a first visit to "/" (02-CONTENT.md section 4, brief section 3).
 * Server-rendered and shown before hydration when the boot script set data-gate="ask"
 * (decision D14); once React runs it becomes a modal <dialog>. Focus starts on "Yes, I'm
 * hiring", which works as a plain link even before hydration; Esc picks the tour. The faint copy
 * of the intro behind it is drawn by CSS from data-ghost, so it is not page text, and while it
 * asks the header and main are hidden, so only that copy shows (stage the focus).
 *
 * Laws of brief section 9 here: two choices (Hick's law), the single blue option (Von Restorff),
 * one box holding the question and both answers (common region), a standard dialog that Esc
 * closes (Jakob's law). Owned by the Interactions part.
 */
import { useRouter } from 'next/navigation';
import { useEffect, useRef, type MouseEvent, type SyntheticEvent } from 'react';
import { site } from '@/content/site';
import { ROUTES } from '@/lib/routes';
import { writeView } from '@/lib/storage';
import { useTour } from '@/lib/tour';

const { welcome, intro } = site;

export function WelcomeDialog() {
  const { gate, chooseTour } = useTour();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const hire = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (gate === 'ask' && !node.open) {
      node.showModal();
      hire.current?.focus();
    } else if (gate !== 'ask' && node.open) {
      node.close();
    }
  }, [gate]);

  const pickTour = () => {
    writeView('tour');
    chooseTour();
  };

  const pickResume = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    writeView('resume');
    router.push(ROUTES.resume);
  };

  const onCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    pickTour();
  };

  return (
    <dialog ref={dialog} className="welcome" aria-labelledby="welcome-heading" onCancel={onCancel}>
      <div className="welcome__ghost" aria-hidden="true" data-ghost={`${intro.line1} ${intro.line2}`} />
      <div className="welcome__card">
        <h2 id="welcome-heading" className="welcome__heading">
          {welcome.heading}
        </h2>
        <p className="welcome__line">{welcome.line}</p>
        <a ref={hire} href={ROUTES.resume} className="welcome__option welcome__option--hire" onClick={pickResume}>
          <span className="welcome__option-text">
            <b>{welcome.hire.label}</b>
            <small>{welcome.hire.note}</small>
          </span>
          <svg className="welcome__icon" width="40" height="50" viewBox="0 0 46 56" aria-hidden="true">
            <rect x="1" y="1" width="44" height="54" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
            <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <line x1="10" y1="14" x2="36" y2="14" />
              <line x1="10" y1="24" x2="30" y2="24" />
              <line x1="10" y1="34" x2="34" y2="34" />
              <line x1="10" y1="44" x2="24" y2="44" />
            </g>
          </svg>
        </a>
        <button type="button" className="welcome__option" onClick={pickTour}>
          <span className="welcome__option-text">
            <b>{welcome.browse.label}</b>
            <small>{welcome.browse.note}</small>
          </span>
          <span className="welcome__cursors" aria-hidden="true">
            {(['claude', 'codex', 'gemini'] as const).map((agent) => (
              <svg key={agent} width="18" height="20" viewBox="0 0 24 26" className={`welcome__cursor welcome__cursor--${agent}`}>
                <path d="M3 2.5 3 21 8.2 16.3 11.6 24 15 22.5 11.7 15 18.6 14.6Z" fill="currentColor" />
              </svg>
            ))}
          </span>
        </button>
        <p className="welcome__footer">{welcome.footer}</p>
      </div>
    </dialog>
  );
}
