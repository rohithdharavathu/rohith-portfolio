'use client';

/**
 * The footer row of every section after the intro (02-CONTENT.md section 11): the next button on
 * the left; "Built by", the three badges the agents dock into, the progress text and "Hold to
 * replay" on the right. About has no next button, so its strip sits on the right alone.
 */
import { HoldButton } from '@/components/interactions/HoldButton';
import { LogoBadge } from '@/components/ui/LogoBadge';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { useToast } from '@/components/ui/Toast';
import { site } from '@/content/site';
import { sectionById, type SectionId } from '@/lib/sections';
import { useTour } from '@/lib/tour';

const AGENTS = ['claude', 'codex', 'gemini'] as const;

export function SectionFooter({ section }: { readonly section: Exclude<SectionId, 'intro'> }) {
  const { go, replay } = useTour();
  const toast = useToast();
  const entry = sectionById(section);
  const next = entry.next;

  return (
    <div className={next ? 'section-footer' : 'section-footer section-footer--end'}>
      {next && entry.nextLabel ? (
        <MagneticButton onClick={(event) => void go(next, { from: event.currentTarget })}>{entry.nextLabel}</MagneticButton>
      ) : null}
      <div className="section-footer__built">
        <span>{site.footer.builtBy}</span>
        <span className="section-footer__badges">
          {AGENTS.map((agent) => (
            <LogoBadge key={agent} agent={agent} dock />
          ))}
        </span>
        <span>{entry.progress}</span>
        <HoldButton label={site.footer.hold} onConfirm={replay} onShortTap={() => toast.show(site.footer.holdToast)} />
      </div>
    </div>
  );
}
