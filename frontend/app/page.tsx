/**
 * "/" : the tour (brief section 3). Static: the ?view=resume redirect is in next.config.ts, so
 * nothing here reads the query. Each slot below belongs to one part; this file itself is shared
 * and changes go through the integrator.
 */
import type { Metadata } from 'next';
import { preload } from 'react-dom';
import { WelcomeDialog } from '@/components/interactions/gate/WelcomeDialog';
import { Header } from '@/components/interactions/header/Header';
import { TourSections } from '@/components/sections';
import { AgentLayer } from '@/components/tour/AgentLayer';
import { TourProvider } from '@/components/tour/TourProvider';
import { site } from '@/content/site';
import { ROUTES } from '@/lib/routes';

// A page's openGraph replaces the layout's, so each page sets the whole object (decision D27).
export const metadata: Metadata = {
  title: { absolute: site.meta.homeTitle },
  alternates: { canonical: ROUTES.home },
  openGraph: {
    type: 'website',
    title: site.meta.ogTitle,
    description: site.meta.ogDescription,
    url: ROUTES.home,
  },
};

export default function HomePage() {
  // The portrait photo is preloaded on "/" (brief section 10); PortraitSlot fetches it at mount.
  preload(site.assets.portraitColour.src, { as: 'image', fetchPriority: 'high' });
  return (
    <TourProvider>
      <Header />
      <main id="main" className="tour-main">
        <TourSections />
      </main>
      <AgentLayer />
      <WelcomeDialog />
    </TourProvider>
  );
}
