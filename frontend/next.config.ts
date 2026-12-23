import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { NextConfig } from 'next';

/** Dropping public/assets/resume.pdf in and rebuilding is the only change the PDF needs (decision D12). */
const hasResumePdf = existsSync(join(process.cwd(), 'public', 'assets', 'resume.pdf'));

/**
 * The test-only build-state driver (decision D28) is built only by `npm run build:driver`,
 * into its own folder, so the normal build in .next never carries it.
 */
const e2eDriver = process.env.NEXT_PUBLIC_E2E_DRIVER === '1';
const distDir = process.env.NEXT_DIST_DIR || '.next';
if (e2eDriver && distDir === '.next') {
  throw new Error('A build with NEXT_PUBLIC_E2E_DRIVER=1 goes to .next-e2e: run `npm run build:driver`.');
}

const nextConfig: NextConfig = {
  distDir,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  env: {
    NEXT_PUBLIC_HAS_RESUME_PDF: hasResumePdf ? 'true' : 'false',
    NEXT_PUBLIC_E2E_DRIVER: e2eDriver ? '1' : '0',
  },
  async redirects() {
    return [
      {
        source: '/',
        has: [{ type: 'query', key: 'view', value: 'resume' }],
        destination: '/resume',
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return [{ source: '/rohith-dharavathu-resume.pdf', destination: '/assets/resume.pdf' }];
  },
};

export default nextConfig;
