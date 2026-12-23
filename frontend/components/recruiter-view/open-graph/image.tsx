/**
 * The Open Graph image (brief section 10): the photo and the name, drawn in the recruiter view's
 * blue on white with its grid rules and cursor mark (brief section 4). app/opengraph-image.tsx and
 * app/resume/opengraph-image.tsx both render it; /resume needs its own file because its page sets
 * the whole openGraph object (decision D27), which drops the image the root file adds.
 *
 * It is rendered at build time. The name is set in Schibsted Grotesk 900 from the TTF next to this
 * file (SIL Open Font License, OFL.txt), because next/og reads no WOFF2 and bundles only Geist
 * Regular, and fetching the font during the build proved unreliable on this Mac. Owned by the
 * Recruiter view part.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { strings } from '@/content/parts/recruiter-view';
import { site } from '@/content/site';

export const OG_ALT = strings.ogImageAlt;
export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = 'image/png';

const FONT_FILE = join('components', 'recruiter-view', 'open-graph', 'SchibstedGrotesk-Black.ttf');

/** Brief section 4: the recruiter view's ink and its grid rules. */
const BLUE = '#1A2DB8';
const RULE = '1px solid rgba(26, 45, 184, 0.3)';
const NAME_PX = 100;
const PHOTO_WIDTH = 380;

export async function renderOpenGraphImage(): Promise<ImageResponse> {
  const [font, photo] = await Promise.all([
    readFile(join(process.cwd(), FONT_FILE)),
    readFile(join(process.cwd(), 'public', site.assets.photo.src)),
  ]);
  const [firstName, ...restOfName] = site.recruiter.name.split(' ');

  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', padding: '0 56px', background: '#FFFFFF' }}>
        <div style={{ display: 'flex', flex: 1, borderLeft: RULE, borderRight: RULE }}>
          <div
            style={{
              display: 'flex',
              flex: 1,
              flexDirection: 'column',
              justifyContent: 'space-between',
              borderRight: RULE,
              color: BLUE,
            }}
          >
            {/* The rule under the top bar, as on /resume. */}
            <div style={{ display: 'flex', height: 72, borderBottom: RULE }} />
            <div style={{ display: 'flex', flexDirection: 'column', padding: '0 44px 56px' }}>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  fontFamily: 'Schibsted Grotesk',
                  fontSize: NAME_PX,
                  fontWeight: 900,
                  lineHeight: 0.92,
                  letterSpacing: NAME_PX * -0.045,
                }}
              >
                <span>{firstName}</span>
                <span>{restOfName.join(' ')}</span>
              </div>
              <svg width="64" height="70" viewBox="0 0 24 26" style={{ marginTop: 30 }}>
                <path d="M3 2.5 3 21 8.2 16.3 11.6 24 15 22.5 11.7 15 18.6 14.6Z" fill={BLUE} />
              </svg>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- next/og draws plain img elements */}
          <img
            src={`data:image/jpeg;base64,${photo.toString('base64')}`}
            alt=""
            width={PHOTO_WIDTH}
            height={OG_SIZE.height}
            style={{ objectFit: 'cover' }}
          />
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [{ name: 'Schibsted Grotesk', data: font, weight: 900, style: 'normal' }],
    },
  );
}
