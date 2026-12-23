/**
 * The Open Graph image of /resume, the same image as "/". The page sets its whole openGraph object
 * (decision D27), which replaces the image the root file adds, so the route has its own file.
 * Owned by the Recruiter view part.
 */
import {
  OG_ALT,
  OG_CONTENT_TYPE,
  OG_SIZE,
  renderOpenGraphImage,
} from '@/components/recruiter-view/open-graph/image';

export const alt = OG_ALT;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderOpenGraphImage();
}
