/** A sitemap with both routes (brief section 10). Owned by the Recruiter view part. */
import type { MetadataRoute } from 'next';
import { site } from '@/content/site';
import { ROUTES } from '@/lib/routes';

export default function sitemap(): MetadataRoute.Sitemap {
  return [ROUTES.home, ROUTES.resume].map((path) => ({ url: new URL(path, site.person.liveUrl).toString() }));
}
