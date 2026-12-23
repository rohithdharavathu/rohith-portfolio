// Renders the résumé page of ./resume.mjs with Playwright's Chromium: the A4 PDF, with its author
// set by ./pdf-info.mjs, and the same page on US Letter, which is only read and counted. Shared by
// ./build.mjs and tests/unit/recruiter-resume-pdf.test.ts, so the test can tell whether the
// committed file is still what the build would write.
import { existsSync, readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { readPdf } from '../pdf-text.mjs';
import { setInfo } from './pdf-info.mjs';
import { FONTS, resumeHtml } from './resume.mjs';

/** Whether the Arial files of FONTS are on this system. */
export const fontsPresent = () => Object.values(FONTS).every((path) => existsSync(path));

/** The two Arial files, read. */
export const readFonts = () => ({ regular: readFileSync(FONTS.regular), bold: readFileSync(FONTS.bold) });

/** { pdf, letter }: the A4 file's bytes, author set, and the US Letter render's bytes. */
export async function renderResume(model, fonts) {
  const browser = await chromium.launch({ channel: 'chromium' });
  try {
    const page = await browser.newPage();
    // The CSS page size and margins of ./resume.mjs, with no header, footer or page number.
    const print = async (size) => {
      await page.setContent(resumeHtml(model, fonts, size), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      return page.pdf({ preferCSSPageSize: true, tagged: true, outline: false, displayHeaderFooter: false });
    };
    const a4 = await print('A4');
    const letter = await print('Letter');
    // Chromium writes the title from <title>, the creator, the producer and the dates; no author.
    const { info } = readPdf(a4);
    const pdf = setInfo(a4, {
      Title: info.Title,
      Author: model.author,
      Creator: info.Creator,
      Producer: info.Producer,
      CreationDate: info.CreationDate,
      ModDate: info.ModDate,
    });
    return { pdf, letter };
  } finally {
    await browser.close();
  }
}
