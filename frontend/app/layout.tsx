/**
 * Root layout for both routes: the font, the default metadata (02-CONTENT.md section 3), the
 * gate boot script and the toast host. Tour providers stay in app/page.tsx so /resume carries
 * none of the tour (decision D14). Shared file: changes go through the integrator.
 */
import type { Metadata, Viewport } from 'next';
import { Schibsted_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import { ToastProvider } from '@/components/ui/Toast';
import { site } from '@/content/site';
import { GATE_BOOT_SCRIPT } from '@/lib/gate';
import './globals.css';

const schibsted = Schibsted_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '900'],
  variable: '--font-schibsted',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(site.person.liveUrl),
  title: site.meta.homeTitle,
  description: site.meta.description,
  openGraph: {
    type: 'website',
    title: site.meta.ogTitle,
    description: site.meta.ogDescription,
  },
};

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#FFFFFF',
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en" className={schibsted.variable} suppressHydrationWarning>
      <head>
        {/* A plain inline script runs while the head is parsed, before the first paint.
            next/script's beforeInteractive would wait for the framework chunks. */}
        <script dangerouslySetInnerHTML={{ __html: GATE_BOOT_SCRIPT }} />
      </head>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
