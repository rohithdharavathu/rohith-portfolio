/** Routes and the résumé PDF (brief section 3, decision D12). */

/** On /resume this hash starts the Download PDF button on arrival (the résumé menu's item). */
export const DOWNLOAD_HASH = '#download';

export const ROUTES = {
  home: '/',
  resume: '/resume',
  resumeDownload: `/resume${DOWNLOAD_HASH}`,
  /** Redirects to /resume (next.config.ts). */
  viewResume: '/?view=resume',
  /** Serves public/assets/resume.pdf once that file exists (next.config.ts). */
  pdf: '/rohith-dharavathu-resume.pdf',
} as const;

/** File name the browser saves the PDF under. */
export const PDF_FILE_NAME = 'rohith-dharavathu-resume.pdf';

/** True when public/assets/resume.pdf existed at build time; next.config.ts sets the variable. */
export const RESUME_PDF_AVAILABLE = process.env.NEXT_PUBLIC_HAS_RESUME_PDF === 'true';

/** The link "Copy link to the recruiter view" copies: /resume on the page's own origin. */
export function recruiterLink(origin: string): string {
  return new URL(ROUTES.resume, origin).toString();
}
