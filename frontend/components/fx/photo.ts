/**
 * The portrait photo, the colour cut-out at photo-bw.jpg's framing, loaded once from the URL
 * app/page.tsx preloads, with a plain Image() and no crossOrigin: the request matches the
 * preload, so the browser uses it (decision D14), and the photo is same-origin, so the canvas can
 * read its pixels. PortraitSlot starts the load at mount; ParticlePortrait waits for it. Owned by
 * the Effects part.
 */
import { site } from '@/content/site';

let photo: Promise<HTMLImageElement> | undefined;

export function loadPhoto(): Promise<HTMLImageElement> {
  if (!photo) {
    const image = new window.Image();
    image.src = site.assets.portraitColour.src;
    photo = image.decode().then(
      () => image,
      (error: unknown) => {
        photo = undefined;
        throw error;
      },
    );
  }
  return photo;
}
