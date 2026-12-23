'use client';

/**
 * The résumé menu (desktop, from 1000 px; 02-CONTENT.md section 5), an origin-aware menu
 * (interaction 7, ./Menu.tsx). Its three items, which the phone menu repeats:
 * - "Open the recruiter view" saves the choice and opens /resume, as the switch does (D15);
 * - "Copy link to the recruiter view" copies /resume on the page's own origin (lib/routes.ts
 *   recruiterLink), then shows "Link copied", or site.selfWritten.copyLinkFailed when the
 *   clipboard refuses (decision D13);
 * - "Download PDF" saves the choice and opens /resume#download, where the Download PDF button
 *   starts on arrival.
 * These items do not run the clear-and-build transition (decision D8).
 */
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { useToast } from '@/components/ui/Toast';
import { site } from '@/content/site';
import { recruiterLink, ROUTES } from '@/lib/routes';
import { writeView } from '@/lib/storage';
import { MenuButton, type MenuEntry } from './Menu';

const { resumeMenu } = site.header;

export function useResumeItems(): readonly MenuEntry[] {
  const router = useRouter();
  const toast = useToast();
  return useMemo<readonly MenuEntry[]>(() => {
    const open = (href: string) => {
      writeView('resume');
      router.push(href);
    };
    const copyLink = async () => {
      try {
        await navigator.clipboard.writeText(recruiterLink(window.location.origin));
        toast.show(site.messages.linkCopied);
      } catch {
        toast.show(site.selfWritten.copyLinkFailed);
      }
    };
    return [
      { kind: 'item', label: resumeMenu.open, onSelect: () => open(ROUTES.resume) },
      { kind: 'item', label: resumeMenu.copyLink, onSelect: () => void copyLink() },
      { kind: 'item', label: resumeMenu.download, onSelect: () => open(ROUTES.resumeDownload) },
    ];
  }, [router, toast]);
}

export function ResumeMenu() {
  const items = useResumeItems();
  return (
    <MenuButton items={items} className="text-button site-header__resume">
      {() => resumeMenu.label}
    </MenuButton>
  );
}
