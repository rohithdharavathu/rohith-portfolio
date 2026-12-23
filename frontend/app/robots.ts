/** Everything indexable, /resume included (brief section 10). Owned by the Recruiter view part. */
import type { MetadataRoute } from 'next';
import { site } from '@/content/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: new URL('/sitemap.xml', site.person.liveUrl).toString(),
  };
}
