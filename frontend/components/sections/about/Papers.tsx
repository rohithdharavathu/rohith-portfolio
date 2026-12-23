'use client';

/** Papers, anchor #papers (02-CONTENT.md section 10.2): year beside each title, no links yet. */
import { BuildGroup } from '@/components/build/Build';
import { site } from '@/content/site';

const { papers } = site.about;

export function Papers() {
  return (
    <div id="papers" className="about__part">
      <h3 className="about__subheading">{papers.heading}</h3>
      <ol className="papers">
        {papers.items.map((paper) => (
          <BuildGroup key={paper.id} section="about" group={paper.id} id={paper.id} as="li" className="papers__item">
            <span className="papers__year">{paper.year}</span>
            <div>
              <p className="papers__title">{paper.title}</p>
              <p className="meta">{paper.venue}</p>
            </div>
          </BuildGroup>
        ))}
      </ol>
    </div>
  );
}
