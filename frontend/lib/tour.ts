/**
 * The tour API every part calls (decision D10). components/tour/TourProvider.tsx implements it;
 * this file only fixes its shape. Changes go through the integrator.
 */
import { createContext, useContext } from 'react';
import type { SectionId } from './sections';

/**
 * The welcome gate on "/": 'checking' until the saved choice is read, 'ask' while the dialog is
 * open, 'tour' once the visitor chose the tour (now or on an earlier visit).
 */
export type Gate = 'checking' | 'ask' | 'tour';

export interface GoOptions {
  /** Element id to scroll to once the section is built: an About anchor or a search landing. */
  readonly land?: string;
  /** The control that started the transition; the agents appear at its centre. */
  readonly from?: Element | null;
}

export interface TourApi {
  readonly gate: Gate;
  /** The section on screen. */
  readonly current: SectionId;
  /** Sections built at least once since the last replay, in the order they were first built. */
  readonly seen: readonly SectionId[];
  /** False after "Skip the tour" until "Hold to replay". */
  readonly tourOn: boolean;
  /** True when transitions animate: the tour is on and the visitor has not asked for reduced motion. */
  readonly animate: boolean;
  /**
   * Clear the current section and build `to`: the nav, the phone menu, next buttons, search
   * results and the "How it was built" link all call this. A transition already running is
   * replaced. Resolves true once `to` is built and any landing is scrolled into view, false
   * when a later call replaced this one.
   *
   * When `to` is the section already on screen, go does not clear or rebuild it: it scrolls to
   * `land` (or to the top when there is none) and resolves true (decision D29).
   */
  go(to: SectionId, options?: GoOptions): Promise<boolean>;
  /** "Skip the tour": agents off, every later transition instant. */
  skip(): void;
  /** "Hold to replay": agents on again, the tour restarts from the intro. */
  replay(): void;
  /** The welcome dialog's "No, just looking around" and Esc. */
  chooseTour(): void;
}

export const TourContext = createContext<TourApi | null>(null);

export function useTour(): TourApi {
  const api = useContext(TourContext);
  if (!api) throw new Error('useTour() needs <TourProvider> above it (app/page.tsx).');
  return api;
}
