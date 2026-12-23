/**
 * The /resume top bar (02-CONTENT.md section 12): "Recruiter view" with the switch, "Switch to
 * the full site" and Download PDF. It is the recruiter view's only header, with no search or
 * résumé menu (decision D6). The switch stays inside the top 120 px at every width, which
 * tests/e2e/switch.spec.ts checks. /resume#download starts Download PDF on arrival (the résumé
 * menu's item on "/"). Owned by the Recruiter view part.
 */
import { ViewLink } from '@/components/interactions/gate/ViewLink';
import { RecruiterSwitch } from '@/components/interactions/RecruiterSwitch';
import { ProgressButton } from '@/components/ui/ProgressButton';
import { site } from '@/content/site';
import { DOWNLOAD_HASH, PDF_FILE_NAME, RESUME_PDF_AVAILABLE, ROUTES } from '@/lib/routes';

const { topBar } = site.recruiter;

export function ResumeTopBar() {
  return (
    <header className="resume-bar">
      <RecruiterSwitch view="resume" className="resume-bar__switch" />
      <ViewLink view="tour" className="resume-link resume-bar__full-site">
        {topBar.fullSite}
      </ViewLink>
      <ProgressButton
        href={ROUTES.pdf}
        fileName={PDF_FILE_NAME}
        available={RESUME_PDF_AVAILABLE}
        labels={{
          idle: topBar.download,
          preparing: site.messages.download.preparing,
          ready: site.messages.download.ready,
          unavailable: site.brief.pdfComingSoon,
        }}
        startOnHash={DOWNLOAD_HASH}
        className="resume-bar__download"
      />
    </header>
  );
}
