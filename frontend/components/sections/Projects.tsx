'use client';

/**
 * Projects (02-CONTENT.md section 8): four rows split by hairlines; "How it works" opens inside
 * each row (interactions 11 and 12, components/interactions/Expand.tsx).
 */
import { Fragment } from 'react';
import { BuildGroup, BuildSection } from '@/components/build/Build';
import { ExpandGroup, ExpandItem, ExpandPanel, ExpandToggle } from '@/components/interactions/Expand';
import { site } from '@/content/site';
import { useTour } from '@/lib/tour';
import { ProjectThumb } from './ProjectThumb';
import { SectionFooter } from './SectionFooter';
import { SectionHeading } from './SectionHeading';

const { projects } = site;

export function Projects() {
  const { go } = useTour();
  return (
    <BuildSection section="projects" className="section">
      <SectionHeading section="projects" text={projects.heading} />
      <ExpandGroup className="projects">
        {projects.items.map((project) => (
          <BuildGroup key={project.id} section="projects" group={project.id} id={project.id} as="article" className="project">
            <ExpandItem id={project.id}>
              <div className="project__row">
                <div className="project__title">
                  <h3>{project.title}</h3>
                  {project.metaLink ? (
                    <button
                      type="button"
                      className="text-link meta"
                      onClick={(event) => void go('about', { land: project.metaLink, from: event.currentTarget })}
                    >
                      {project.meta}
                    </button>
                  ) : (
                    <p className="meta">{project.meta}</p>
                  )}
                </div>
                <div className="project__body">
                  <p>{project.description}</p>
                  <p className="meta">{project.stack}</p>
                  <ExpandToggle className="project__more">{projects.howItWorks}</ExpandToggle>
                </div>
                <ProjectThumb project={project} />
              </div>
              <ExpandPanel>
                <ol className="steps">
                  {project.steps.map((step, n) => (
                    <Fragment key={step}>
                      {n > 0 ? (
                        <li className="steps__arrow" aria-hidden="true">
                          {projects.stepSeparator}
                        </li>
                      ) : null}
                      <li className="steps__step">{step}</li>
                    </Fragment>
                  ))}
                </ol>
              </ExpandPanel>
            </ExpandItem>
          </BuildGroup>
        ))}
      </ExpandGroup>
      <SectionFooter section="projects" />
    </BuildSection>
  );
}
