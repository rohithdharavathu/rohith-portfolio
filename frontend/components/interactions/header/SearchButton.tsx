'use client';

/**
 * The header search (interaction 8): the 44 px icon button grows into a 280 px field and its icon
 * crossfades to a close icon (interaction 13); suggestions and results drop below. Under 760 px
 * the field drops below the header instead of growing in it, so the name stays readable and the
 * recruiter switch stays in view. Matching is in ../search-match.ts (Postel's law).
 *
 * Empty, it shows "Try one of these" and the five starter chips (Hick's law, recognition over
 * recall). Names are fixed for other parts' tests (decision D33): the button "Search my work"
 * opens a searchbox named "Search my work", and each result is a button named by its entry
 * title. A result calls go(section, { land }), which only scrolls when the section is already on
 * screen (decision D29); a project row then opens through rd:expand, and the target gets the
 * jump ring (interaction 11, ./JumpRing.tsx, decision D38). The résumé result opens /resume
 * (decision D13). Enter picks the first result, the arrows move through the list, and Esc, the
 * button again, a click or focus elsewhere closes it (Jakob's law). Owned by the Interactions part.
 */
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { site } from '@/content/site';
import { ROUTES } from '@/lib/routes';
import { writeView } from '@/lib/storage';
import { useTour } from '@/lib/tour';
import { CloseIcon, CrossfadeIcon, SearchIcon } from '../CrossfadeIcon';
import { EXPAND_EVENT } from '../Expand';
import { searchSite, toWords, type SearchItem } from '../search-match';
import { JumpRing } from './JumpRing';

const { search } = site.header;

interface Ring {
  readonly target: HTMLElement;
  readonly key: number;
}

export function SearchButton() {
  const { go } = useTour();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [ring, setRing] = useState<Ring | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const panelId = useId();
  const chipsLabelId = useId();

  const empty = toWords(query).length === 0;
  const results = useMemo(() => searchSite(query), [query]);

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  const endRing = useCallback(() => setRing(null), []);

  // Opening moves focus into the field.
  useEffect(() => {
    if (open) inputRef.current?.focus({ preventScroll: true });
  }, [open]);

  // While open, a press or focus outside the search closes it.
  useEffect(() => {
    if (!open) return;
    const inside = (target: EventTarget | null) => target instanceof Node && Boolean(rootRef.current?.contains(target));
    const onPointerDown = (event: PointerEvent) => {
      if (!inside(event.target)) close(false);
    };
    const onFocusIn = (event: FocusEvent) => {
      if (!inside(event.target)) close(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, [open, close]);

  const pick = (item: SearchItem) => {
    close(true);
    if (!item.entry) {
      writeView('resume');
      router.push(ROUTES.resume);
      return;
    }
    const { section, target } = item.entry;
    void go(section, { land: target, from: buttonRef.current }).then((landed) => {
      const element = landed ? document.getElementById(target) : null;
      if (!element) return;
      if (section === 'projects') element.dispatchEvent(new CustomEvent(EXPAND_EVENT));
      setRing((previous) => ({ target: element, key: (previous?.key ?? 0) + 1 }));
    });
  };

  const choose = (chip: string) => {
    setQuery(chip);
    inputRef.current?.focus();
  };

  /** The chips or results, in order, for the arrow keys. */
  const panelButtons = () => [...(panelRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])];

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape' || !open) return;
    event.preventDefault();
    close(true);
  };

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && results[0]) {
      event.preventDefault();
      pick(results[0]);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      panelButtons()[0]?.focus();
    }
  };

  const onPanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const all = panelButtons();
    const at = all.indexOf(document.activeElement as HTMLButtonElement);
    const next = at + (event.key === 'ArrowDown' ? 1 : -1);
    if (next < 0) inputRef.current?.focus();
    else all[Math.min(next, all.length - 1)]?.focus();
  };

  return (
    <div ref={rootRef} className="search" role="search" data-open={open || undefined} onKeyDown={onKeyDown}>
      <div className="search__bar">
        <button
          ref={buttonRef}
          type="button"
          className="icon-button search__button"
          aria-label={search.ariaLabel}
          aria-expanded={open}
          aria-controls={inputId}
          onClick={() => (open ? close(false) : setOpen(true))}
        >
          <CrossfadeIcon swapped={open} from={<SearchIcon />} to={<CloseIcon />} />
        </button>
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          className="search__input"
          aria-label={search.ariaLabel}
          aria-controls={open ? panelId : undefined}
          placeholder={search.placeholder}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          value={query}
          inert={!open}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onInputKeyDown}
        />
      </div>
      {open ? (
        <div ref={panelRef} id={panelId} className="search__panel" onKeyDown={onPanelKeyDown}>
          {empty ? (
            <>
              <p id={chipsLabelId} className="search__label">
                {search.emptyLabel}
              </p>
              <div className="search__chips" role="group" aria-labelledby={chipsLabelId}>
                {search.chips.map((chip) => (
                  <button key={chip} type="button" className="search__chip" onClick={() => choose(chip)}>
                    {chip}
                  </button>
                ))}
              </div>
            </>
          ) : results.length > 0 ? (
            <ul className="search__results">
              {results.map((item, n) => (
                <li key={item.title}>
                  <button
                    type="button"
                    className="search__result"
                    aria-describedby={`${panelId}-where-${n}`}
                    onClick={() => pick(item)}
                  >
                    <span className="search__title">{item.title}</span>
                    <span id={`${panelId}-where-${n}`} className="search__where" aria-hidden="true">
                      {item.where}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <p className="search__label search__status" role="status">
            {!empty && results.length === 0 ? search.noResults : null}
          </p>
        </div>
      ) : null}
      {ring ? <JumpRing key={ring.key} target={ring.target} onDone={endRing} /> : null}
    </div>
  );
}
