'use client';

/**
 * A section's typed heading in a slot that keeps the heading's final size (decision D39). The
 * slot lays the full heading out invisibly from its data-reserve attribute (styles/sections.css)
 * and the typed heading sits in the same grid cell, so an empty or half-typed heading moves
 * nothing below or beside it. The hidden copy is CSS content with visibility: hidden, so it is
 * not page text and screen readers skip it.
 */
import { BuildHeading } from '@/components/build/Build';
import type { SectionId } from '@/lib/sections';

export function SectionHeading({ section, text }: { readonly section: Exclude<SectionId, 'intro'>; readonly text: string }) {
  return (
    <div className="heading-slot" data-reserve={text}>
      <BuildHeading section={section} text={text} className="section__heading" />
    </div>
  );
}
