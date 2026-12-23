/**
 * Strings the Effects part writes itself (alt text, labels, error states), under the writing rules
 * at the top of .kiro/steering/02-CONTENT.md. Copy from 02-CONTENT.md stays in content/site.ts.
 * tests/unit/content.test.ts checks every string exported here. Owned by the Effects part.
 */
export const strings = {
  /** components/fx/SpiralGallery.tsx: the gallery's aria-roledescription, which screen readers announce. */
  carousel: 'Carousel',
} as const satisfies Readonly<Record<string, string>>;
