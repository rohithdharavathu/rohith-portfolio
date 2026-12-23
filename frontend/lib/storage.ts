/**
 * The visitor's saved view (brief section 3). Storage may be blocked or throw, so every access
 * sits in try/catch; when it fails the site asks again on the next visit.
 */
export const VIEW_KEY = 'rd-view';

export type ViewChoice = 'resume' | 'tour';

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

/** Reaching window.localStorage can itself throw, so it is read inside the try blocks below. */
const browserStorage = (): StorageLike => window.localStorage;

export function readView(storage: () => StorageLike = browserStorage): ViewChoice | null {
  try {
    const value = storage().getItem(VIEW_KEY);
    return value === 'resume' || value === 'tour' ? value : null;
  } catch {
    return null;
  }
}

/** Returns false when the choice could not be saved. */
export function writeView(view: ViewChoice, storage: () => StorageLike = browserStorage): boolean {
  try {
    storage().setItem(VIEW_KEY, view);
    return true;
  } catch {
    return false;
  }
}
