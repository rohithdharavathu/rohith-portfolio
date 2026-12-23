'use client';

/**
 * The build contract in markup (brief 6.4, decision D3). Section components wrap their parts in
 * these so every section exposes the same hooks: data-section on the section, data-type on the
 * heading, data-box on each content group and data-img on each visual. Each element renders its
 * own state from the build store; the tour engine never writes into this markup.
 */
import type { HTMLAttributes, ReactNode } from 'react';
import { isFilled, isPlaced, shownText, useBuild } from '@/lib/build-state';
import { cn } from '@/lib/cn';
import { sectionById, type SectionId, type VisualKind } from '@/lib/sections';
import { useTour } from '@/lib/tour';

type BoxTag = 'div' | 'article' | 'li' | 'p' | 'figure' | 'header' | 'span';

interface SectionProps {
  readonly section: SectionId;
  readonly className?: string;
  readonly children: ReactNode;
}

/** The section landmark: shown only while it is the current section. */
export function BuildSection({ section, className, children }: SectionProps) {
  const { current } = useTour();
  const state = useBuild(section);
  const entry = sectionById(section);
  return (
    <section
      id={section}
      data-section={section}
      data-phase={state.phase}
      aria-label={entry.label}
      aria-busy={state.phase !== 'final' || undefined}
      hidden={current !== section}
      tabIndex={-1}
      className={cn('build-section', className)}
    >
      {children}
    </section>
  );
}

interface HeadingProps {
  readonly section: SectionId;
  readonly text: string;
  readonly as?: 'h2' | 'h3';
  readonly className?: string;
}

/** The heading Claude types (data-type). Screen readers always get the whole heading. */
export function BuildHeading({ section, text, as: Tag = 'h2', className }: HeadingProps) {
  const state = useBuild(section);
  const typing = state.typed !== null;
  return (
    <Tag data-type="" aria-label={typing ? text : undefined} className={className}>
      {shownText(state, text)}
      {state.caret ? <span className="build-caret" aria-hidden="true" /> : null}
    </Tag>
  );
}

interface GroupProps extends HTMLAttributes<HTMLElement> {
  readonly section: SectionId;
  /** The registry group id (lib/sections.ts). */
  readonly group: string;
  readonly as?: BoxTag;
}

/** A content group (data-box): a skeleton until its copy is filled in. */
export function BuildGroup({ section, group, as: Tag = 'div', children, ...rest }: GroupProps) {
  const state = useBuild(section);
  const building = state.phase !== 'final';
  return (
    <Tag
      data-box={group}
      data-state={building ? (isFilled(state, group) ? 'filled' : 'skeleton') : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}

interface VisualProps extends HTMLAttributes<HTMLElement> {
  readonly section: SectionId;
  /** The registry visual id (lib/sections.ts). */
  readonly visual: string;
  readonly kind: VisualKind;
  readonly as?: BoxTag;
}

/** A visual (data-img): hidden until Gemini places it. */
export function BuildVisual({ section, visual, kind, as: Tag = 'div', children, ...rest }: VisualProps) {
  const state = useBuild(section);
  const building = state.phase !== 'final';
  return (
    <Tag
      data-img={kind}
      data-visual={visual}
      data-state={building ? (isPlaced(state, visual) ? 'placed' : 'hidden') : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}
