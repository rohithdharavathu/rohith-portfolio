'use client';

/** Experience (02-CONTENT.md section 7): a timeline of roles, each item beside its figure. */
import { Fragment } from 'react';
import { BuildGroup, BuildSection } from '@/components/build/Build';
import { ExperienceFigure } from '@/components/fx/charts';
import { site } from '@/content/site';
import { SectionFooter } from './SectionFooter';
import { SectionHeading } from './SectionHeading';

const { experience } = site;

export function Experience() {
  return (
    <BuildSection section="experience" className="section">
      <SectionHeading section="experience" text={experience.heading} />
      <div className="timeline">
        {experience.roles.map((role) => (
          <Fragment key={role.id}>
            <BuildGroup section="experience" group={role.id} className="timeline__role">
              <h3 className="timeline__company">{role.company}</h3>
              <p>{role.title}</p>
              <p className="meta">{role.meta}</p>
            </BuildGroup>
            {role.items.map((item) => (
              <BuildGroup key={item.id} section="experience" group={item.id} id={item.id} as="article" className="timeline__item">
                <div className="timeline__text">
                  <h4 className="timeline__name">{item.name}</h4>
                  <p>{item.description}</p>
                  <p className="meta">{item.stack}</p>
                </div>
                <ExperienceFigure group={item.id} figure={item.figure} />
              </BuildGroup>
            ))}
          </Fragment>
        ))}
      </div>
      <SectionFooter section="experience" />
    </BuildSection>
  );
}
