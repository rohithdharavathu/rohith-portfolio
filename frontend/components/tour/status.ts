/**
 * What AgentLayer shows on its own element, for CSS to read (styles/tour-engine.css):
 * - engine: 'waiting' while the animated engine loads (the intro stays hidden, task T2),
 *   'ready' once it runs, 'off' when there is none (reduced motion, "Skip the tour", or the
 *   engine chunk failed). The server render says 'waiting'; CSS hides nothing unless the gate is
 *   'tour' and motion is allowed, so a page without JavaScript shows everything.
 * - pace: 'seen' while a section already seen builds at 0.6 times (brief 6.1).
 * TourProvider and the engine write it; AgentLayer reads it. Owned by the Tour engine part.
 */
import { useSyncExternalStore } from 'react';

export type EngineStatus = 'waiting' | 'ready' | 'off';
export type Pace = 'first' | 'seen';

export interface LayerState {
  readonly engine: EngineStatus;
  readonly pace: Pace;
}

const INITIAL: LayerState = { engine: 'waiting', pace: 'first' };

let state: LayerState = INITIAL;
const listeners = new Set<() => void>();

export const layerStore = {
  get(): LayerState {
    return state;
  },
  set(patch: Partial<LayerState>): void {
    const next = { ...state, ...patch };
    if (next.engine === state.engine && next.pace === state.pace) return;
    state = next;
    for (const listener of listeners) listener();
  },
  /** Back to the server's state, when the tour page unmounts. */
  reset(): void {
    layerStore.set(INITIAL);
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

const serverState = (): LayerState => INITIAL;

export function useLayerState(): LayerState {
  return useSyncExternalStore(layerStore.subscribe, layerStore.get, serverState);
}
