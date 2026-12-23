'use client';

/**
 * Where the spiral gallery sits in Off the clock. In the first load it reserves the stage, the
 * index's seven cells and the bar, and shows the first caption, so nothing moves when the gallery
 * arrives; the gallery itself (./SpiralGallery, with the lightbox) loads after the dialog choice
 * (decision D2). Owned by the Effects part.
 */
import dynamic from 'next/dynamic';
import { BuildVisual } from '@/components/build/Build';
import { gallery } from '@/content/site';
import { visualForGroup } from '@/lib/sections';
import { useTour } from '@/lib/tour';

/** The registry visual id of the gallery: 'gallery-spiral'. */
const VISUAL = visualForGroup('off-the-clock', 'gallery').id;

/**
 * The index of thumbnails beside the helix: a visual of its own in the same group, so Gemini
 * places it once (decision D54). The tour engine finds the visuals on the page, so it places this
 * one too; listing it in the registry (lib/sections.ts) is the integrator's, after gallery-spiral,
 * since VISUAL above is the first visual of the group.
 */
const INDEX = 'gallery-index';

function GalleryFrame() {
  return (
    <div className="gallery">
      <BuildVisual section="off-the-clock" visual={VISUAL} kind="gallery" className="gallery__stage" />
      <div className="gallery__side">
        <BuildVisual section="off-the-clock" visual={INDEX} kind="gallery" className="gallery__index">
          <ul className="gallery__thumbs">
            {gallery.map((image) => (
              <li key={image.src} className="gallery__thumb-slot" />
            ))}
          </ul>
        </BuildVisual>
        <div className="gallery__bar">
          <p className="gallery__caption" aria-live="polite">
            {gallery[0]?.caption}
          </p>
        </div>
      </div>
    </div>
  );
}

const SpiralGallery = dynamic(() => import('./SpiralGallery'), { ssr: false, loading: GalleryFrame });

export function GallerySlot() {
  const { gate } = useTour();
  return gate === 'tour' ? <SpiralGallery visual={VISUAL} index={INDEX} /> : <GalleryFrame />;
}
