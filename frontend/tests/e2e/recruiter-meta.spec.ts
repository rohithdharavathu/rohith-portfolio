/**
 * Search and sharing (brief section 10): the Open Graph image made from the photo and the name on
 * both routes, the sitemap with both routes and robots that let everything be indexed. The
 * Open Graph title itself is checked by tests/e2e/meta.spec.ts (decision D27). Owned by the
 * Recruiter view part.
 */
import { strings } from '@/content/parts/recruiter-view';
import { site } from '@/content/site';
import { ROUTES } from '@/lib/routes';
import { expect, test } from './fixtures';

const live = (path: string) => new URL(path, site.person.liveUrl).toString();

function metaContent(html: string, key: string): string | undefined {
  return new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`).exec(html)?.[1];
}

test.describe('sharing and search', () => {
  for (const route of [ROUTES.home, ROUTES.resume]) {
    test(`${route} names a 1200 x 630 PNG made for it as its Open Graph and Twitter image`, async ({ request }) => {
      const html = await (await request.get(route)).text();
      const image = metaContent(html, 'og:image');
      expect(image, 'og:image').toBeDefined();
      const url = new URL(image!);
      expect(`${url.origin}${url.pathname}`).toBe(live(route === ROUTES.home ? '/opengraph-image' : '/resume/opengraph-image'));
      expect(metaContent(html, 'twitter:image')).toBe(image);
      expect(metaContent(html, 'twitter:card')).toBe('summary_large_image');
      expect(metaContent(html, 'og:image:alt')).toBe(strings.ogImageAlt);
      expect(metaContent(html, 'og:image:type')).toBe('image/png');
      expect([metaContent(html, 'og:image:width'), metaContent(html, 'og:image:height')]).toEqual(['1200', '630']);

      const file = await request.get(`${url.pathname}${url.search}`);
      expect(file.status()).toBe(200);
      expect(file.headers()['content-type']).toBe('image/png');
      const png = await file.body();
      expect(png.subarray(1, 4).toString('latin1')).toBe('PNG');
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    });
  }

  test('the sitemap lists both routes on the live address', async ({ request }) => {
    const response = await request.get('/sitemap.xml');
    expect(response.status()).toBe(200);
    const locations = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locations).toEqual([live(ROUTES.home), live(ROUTES.resume)]);
  });

  test('robots let every page be indexed and point to the sitemap', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toMatch(/User-Agent: \*\nAllow: \/\n/);
    expect(robots).not.toMatch(/Disallow/);
    expect(robots).toContain(`Sitemap: ${live('/sitemap.xml')}`);
  });

  test('/resume carries its own title and the meta description of Content.md section 3', async ({ request }) => {
    const html = await (await request.get(ROUTES.resume)).text();
    expect(/<title>([^<]*)<\/title>/.exec(html)?.[1]).toBe(site.meta.resumeTitle);
    expect(metaContent(html, 'description')?.replace(/&#x27;/g, "'")).toBe(site.meta.description);
  });
});
