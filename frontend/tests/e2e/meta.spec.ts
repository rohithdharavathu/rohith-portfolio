/**
 * Metadata from 02-CONTENT.md section 3 on the built pages (decision D27): the Open Graph title
 * is "Rohith Dharavathu" on both routes, whatever each page's own title. Shared file: changes go
 * through the integrator.
 */
import { site } from '@/content/site';
import { expect, test } from './fixtures';

test('both routes carry the Open Graph title and description from Content.md', async ({ request }) => {
  for (const route of ['/', '/resume']) {
    const html = await (await request.get(route)).text();
    const og = (property: string) => new RegExp(`<meta property="og:${property}" content="([^"]*)"`).exec(html)?.[1];
    expect(og('title'), `og:title on ${route}`).toBe(site.meta.ogTitle);
    expect(og('description')?.replace(/&#x27;/g, "'"), `og:description on ${route}`).toBe(site.meta.ogDescription);
  }
});
