'use client';

/** Off the clock (02-CONTENT.md section 9): the heading with its line, then the gallery. */
import { BuildGroup, BuildSection } from '@/components/build/Build';
import { GallerySlot } from '@/components/fx/GallerySlot';
import { site } from '@/content/site';
import { SectionFooter } from './SectionFooter';
import { SectionHeading } from './SectionHeading';

const { offTheClock } = site;

export function OffTheClock() {
  return (
    <BuildSection section="off-the-clock" className="section">
      <div className="off-the-clock__head">
        <SectionHeading section="off-the-clock" text={offTheClock.heading} />
        <BuildGroup section="off-the-clock" group="off-the-clock-line" as="p" className="off-the-clock__line">
          {offTheClock.line}
        </BuildGroup>
      </div>
      <BuildGroup section="off-the-clock" group="gallery" id="gallery" className="off-the-clock__gallery">
        <GallerySlot />
      </BuildGroup>
      <SectionFooter section="off-the-clock" />
    </BuildSection>
  );
}
