/** The saved view (brief section 3): storage may fail, so the site asks again. */
import { describe, expect, it } from 'vitest';
import { readView, VIEW_KEY, writeView } from '@/lib/storage';

function memory(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return () => ({
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  });
}

const throwing = () => {
  throw new DOMException('Storage is blocked', 'SecurityError');
};

describe('rd-view storage', () => {
  it('uses the key rd-view', () => {
    expect(VIEW_KEY).toBe('rd-view');
  });

  it('reads back a saved choice', () => {
    const storage = memory();
    expect(writeView('tour', storage)).toBe(true);
    expect(readView(storage)).toBe('tour');
    expect(writeView('resume', storage)).toBe(true);
    expect(readView(storage)).toBe('resume');
  });

  it('treats an unknown value as no choice', () => {
    expect(readView(memory({ 'rd-view': 'something' }))).toBeNull();
  });

  it('returns no choice when storage throws, so the dialog asks again', () => {
    expect(readView(throwing)).toBeNull();
    expect(writeView('tour', throwing)).toBe(false);
  });

  it('returns no choice where there is no window', () => {
    expect(readView()).toBeNull();
    expect(writeView('tour')).toBe(false);
  });
});
