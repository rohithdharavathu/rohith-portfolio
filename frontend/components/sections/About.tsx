'use client';

/**
 * About (02-CONTENT.md section 10), the end of the tour: bio and education beside the portrait,
 * then Papers, How this site was built and Get in touch. No next button.
 */
import { BuildGroup, BuildSection } from '@/components/build/Build';
import { PortraitSlot } from '@/components/fx/PortraitSlot';
import { site } from '@/content/site';
import { Contact } from './about/Contact';
import { HowBuilt } from './about/HowBuilt';
import { Papers } from './about/Papers';
import { SectionFooter } from './SectionFooter';
import { SectionHeading } from './SectionHeading';

const { about } = site;

export function About() {
  return (
    <BuildSection section="about" className="section">
      <SectionHeading section="about" text={about.heading} />
      <div className="about__top">
        <div>
          <BuildGroup section="about" group="bio" id="bio" as="p" className="about__bio">
            {about.bio}
          </BuildGroup>
          <BuildGroup section="about" group="education" id="education" className="about__education">
            <h3 className="meta">{about.educationLabel}</h3>
            <p className="about__degree">{about.education.degree}</p>
            <p className="meta">{about.education.school}</p>
          </BuildGroup>
        </div>
        <PortraitSlot section="about" visual="about-portrait" className="about__portrait" />
      </div>
      <Papers />
      <HowBuilt />
      <Contact />
      <SectionFooter section="about" />
    </BuildSection>
  );
}
