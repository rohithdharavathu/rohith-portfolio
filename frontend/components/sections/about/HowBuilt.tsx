'use client';

/**
 * How this site was built, anchor #how-built (02-CONTENT.md section 10.3): the lead, four columns
 * with coloured top rules and badges, and the four numbered steps.
 */
import type { CSSProperties } from 'react';
import { BuildGroup } from '@/components/build/Build';
import { LogoBadge } from '@/components/ui/LogoBadge';
import { site } from '@/content/site';

const { howBuilt } = site.about;

export function HowBuilt() {
  return (
    <div id="how-built" className="about__part">
      <h3 className="about__subheading">{howBuilt.heading}</h3>
      <BuildGroup section="about" group="how-built-lead" as="p" className="how-built__lead">
        {howBuilt.lead}
      </BuildGroup>
      <div className="how-built__columns">
        {howBuilt.columns.map((column) => (
          <BuildGroup
            key={column.badge}
            section="about"
            group={`how-built-${column.badge}`}
            className="how-built__column"
            style={{ '--rule': column.badge === 'me' ? 'var(--color-ink)' : `var(--color-${column.badge})` } as CSSProperties}
          >
            <LogoBadge agent={column.badge} size={38} />
            <h4 className="how-built__title">{column.title}</h4>
            <p>{column.text}</p>
          </BuildGroup>
        ))}
      </div>
      <BuildGroup section="about" group="how-built-steps" className="how-built__steps">
        <p className="meta">{howBuilt.stepsLabel}</p>
        <ol className="how-built__flow">
          {howBuilt.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </BuildGroup>
    </div>
  );
}
