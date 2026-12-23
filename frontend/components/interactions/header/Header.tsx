'use client';

/**
 * The tour header (02-CONTENT.md section 5), laid out the way people expect (Jakob's law): the
 * name at the top left goes to the intro, the nav sits on top, then the search, the résumé menu
 * (from 1000 px), the recruiter switch at every width and the phone menu (under 1000 px); the
 * progress bar sits under it (goal-gradient). It stays in place as the page scrolls, and a
 * landing scrolled into view stops below it (styles/interactions.css). /resume has its own top
 * bar. Owned by the Interactions part.
 */
import Link from 'next/link';
import { site } from '@/content/site';
import { ROUTES } from '@/lib/routes';
import { useTour } from '@/lib/tour';
import { RecruiterSwitch } from '../RecruiterSwitch';
import { Nav } from './Nav';
import { PhoneMenu } from './PhoneMenu';
import { ProgressBar } from './ProgressBar';
import { ResumeMenu } from './ResumeMenu';
import { SearchButton } from './SearchButton';

export function Header() {
  const { go } = useTour();
  return (
    <header className="site-header">
      <div className="site-header__row">
        <Link
          href={ROUTES.home}
          className="site-header__name"
          onClick={(event) => {
            event.preventDefault();
            void go('intro', { from: event.currentTarget });
          }}
        >
          <span className="site-header__name-long">{site.header.name}</span>
          <span className="site-header__name-short">{site.header.nameShort}</span>
        </Link>
        <Nav />
        <div className="site-header__tools">
          <SearchButton />
          <ResumeMenu />
          <RecruiterSwitch view="tour" />
          <PhoneMenu />
        </div>
      </div>
      <ProgressBar />
    </header>
  );
}
