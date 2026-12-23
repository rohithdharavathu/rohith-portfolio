'use client';

/** The five sections in tour order. app/page.tsx renders this; only one shows at a time. */
import { About } from './About';
import { Experience } from './Experience';
import { Intro } from './Intro';
import { OffTheClock } from './OffTheClock';
import { Projects } from './Projects';

export function TourSections() {
  return (
    <>
      <Intro />
      <Experience />
      <Projects />
      <OffTheClock />
      <About />
    </>
  );
}
