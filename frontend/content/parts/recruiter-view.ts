/**
 * Strings the Recruiter view part writes itself (alt text, labels, error states), under the writing rules
 * at the top of .kiro/steering/02-CONTENT.md. Copy from 02-CONTENT.md stays in content/site.ts.
 * tests/unit/content.test.ts checks every string exported here. Owned by the Recruiter view part.
 */
export const strings = {
  /** app/opengraph-image.tsx: what the link preview image shows. */
  ogImageAlt: 'My name in large blue type beside a black-and-white photo of me',
  /**
   * scripts/resume-pdf: the standard section headings the résumé PDF adds, so applicant tracking
   * systems find each part. Every other word in the PDF is from site.ts.
   */
  pdfSummary: 'Summary',
  pdfPublications: 'Publications',
  pdfInterests: 'Interests',
} as const satisfies Readonly<Record<string, string>>;
