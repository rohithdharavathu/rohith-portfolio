'use client';

/**
 * Where the particle portrait sits (intro and About). This part is in the first load: it renders
 * the frame, which the Sections part sizes and this part fills (4:5), and it starts loading the
 * preloaded photo at mount, so the preload app/page.tsx starts is used straight away (decision
 * D14). The portrait itself (./ParticlePortrait) loads after the dialog choice (decision D2).
 * Owned by the Effects part.
 */
import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import { BuildVisual } from '@/components/build/Build';
import { cn } from '@/lib/cn';
import type { SectionId } from '@/lib/sections';
import { useTour } from '@/lib/tour';
import { loadPhoto } from './photo';

const ParticlePortrait = dynamic(() => import('./ParticlePortrait'), { ssr: false });

export interface PortraitSlotProps {
  readonly section: Extract<SectionId, 'intro' | 'about'>;
  /** The registry visual id: 'intro-portrait' or 'about-portrait'. */
  readonly visual: string;
  readonly className?: string;
}

export function PortraitSlot({ section, visual, className }: PortraitSlotProps) {
  const { gate } = useTour();

  useEffect(() => {
    loadPhoto().catch(() => undefined);
  }, []);

  return (
    <BuildVisual section={section} visual={visual} kind="portrait" as="figure" className={cn('portrait', className)}>
      {gate === 'tour' ? <ParticlePortrait section={section} visual={visual} /> : null}
    </BuildVisual>
  );
}
