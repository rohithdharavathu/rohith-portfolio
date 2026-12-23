/**
 * The four project thumbnails, drawn as SVG from the descriptions in 02-CONTENT.md section 8:
 * 192 × 112 beside each project, full width on phones (styles/sections.css). Soft ground, ink
 * shapes and the Gemini teal as the one accent (brief section 4); the cursors in This portfolio
 * are plain arrow pointers in the agents' colours. No logo is drawn. Decorative: the project's
 * title and text sit beside it, so the drawing is hidden from screen readers.
 */
import type { ComponentType } from 'react';
import { BuildVisual } from '@/components/build/Build';
import type { Project } from '@/content/site';
import { visualForGroup } from '@/lib/sections';

/** An arrow pointer with its tip at (x, y), about 12 × 16. */
const pointer = (x: number, y: number) => `M${x} ${y}v14l4-3.5 3 5.5 2.5-1-2.5-5.5 5-.3Z`;

/** A speech bubble, an arrow, three stacked blocks with teal check marks, an arrow, a small table with a teal header row. */
function NlToSql() {
  return (
    <g transform="translate(0 3)">
      <path
        className="thumb-paper"
        d="M19 36h32a7 7 0 0 1 7 7v16a7 7 0 0 1-7 7H28l-8 7v-7.4A7 7 0 0 1 12 59V43a7 7 0 0 1 7-7Z"
      />
      <path className="thumb-text" d="M20 46h28M20 55h18" />
      <path className="thumb-arrow" d="M64 51h11m-4-4 4 4-4 4" />
      <rect className="thumb-paper" x="81" y="25" width="42" height="16" rx="3" />
      <rect className="thumb-paper" x="81" y="45" width="42" height="16" rx="3" />
      <rect className="thumb-paper" x="81" y="65" width="42" height="16" rx="3" />
      <path className="thumb-mark" d="m86 33 3 3 5-6m-8 23 3 3 5-6m-8 23 3 3 5-6" />
      <path className="thumb-text thumb-text--thin" d="M99 33h17M99 53h13M99 73h15" />
      <path className="thumb-arrow" d="M129 51h11m-4-4 4 4-4 4" />
      <rect className="thumb-paper" x="146" y="26" width="34" height="52" rx="3" />
      <path className="thumb-accent" d="M149 26h28a3 3 0 0 1 3 3v9h-34v-9a3 3 0 0 1 3-3Z" />
      <path className="thumb-grid" d="M146 51h34M146 64h34M163 38v40" />
    </g>
  );
}

const PAPERQA2_BARS = [132, 116, 100, 82, 66, 50] as const;

/** Six horizontal bars of falling length with dots at left; the third bar teal with a small cross beside it. */
function PaperQa2() {
  return (
    <g>
      {PAPERQA2_BARS.map((length, n) => {
        const y = 21 + n * 14;
        return (
          <g key={length}>
            <circle className="thumb-dot" cx="22" cy={y} r="2.6" />
            <rect className={n === 2 ? 'thumb-accent' : 'thumb-bar'} x="34" y={y - 4} width={length} height="8" rx="2" />
          </g>
        );
      })}
      <path className="thumb-mark" d="M142 45l8 8m0-8-8 8" />
    </g>
  );
}

const KANBAN = [
  { x: 14, cards: [26, 46, 66] },
  { x: 72, cards: [26] },
  { x: 130, cards: [26, 46] },
] as const;

/** Three kanban columns of small cards, one teal card moving between columns with a dashed trail. */
function JobOps() {
  return (
    <g transform="translate(0 8)">
      {KANBAN.map((column) => (
        <g key={column.x}>
          <rect className="thumb-head" x={column.x} y="14" width="30" height="4" rx="2" />
          {column.cards.map((y) => (
            <rect key={y} className="thumb-paper" x={column.x} y={y} width="48" height="16" rx="3" />
          ))}
        </g>
      ))}
      <path className="thumb-trail" d="M92 46c0 14 6 22 16 24" />
      <rect className="thumb-accent" x="104" y="64" width="46" height="16" rx="3" transform="rotate(-6 127 72)" />
    </g>
  );
}

/** A small white page with two text lines and a dark button, and three small cursors in violet, amber and teal. */
function ThisPortfolio() {
  return (
    <g>
      <rect className="thumb-paper" x="22" y="14" width="148" height="84" rx="4" />
      <path className="thumb-title" d="M38 36h72M38 49h90" />
      <rect className="thumb-ink" x="38" y="62" width="34" height="12" rx="3" />
      <path className="thumb-cursor thumb-cursor--claude" d={pointer(94, 60)} />
      <path className="thumb-cursor thumb-cursor--codex" d={pointer(140, 22)} />
      <path className="thumb-cursor thumb-cursor--gemini" d={pointer(132, 72)} />
    </g>
  );
}

const ART: Record<Project['id'], ComponentType> = {
  'nl-to-sql': NlToSql,
  paperqa2: PaperQa2,
  'job-ops': JobOps,
  'this-portfolio': ThisPortfolio,
};

export function ProjectThumb({ project }: { readonly project: Project }) {
  const visual = visualForGroup('projects', project.id);
  const Art = ART[project.id];
  return (
    <BuildVisual section="projects" visual={visual.id} kind="thumb" className="project__thumb" aria-hidden="true">
      <svg viewBox="0 0 192 112" className="project__thumb-art">
        <rect className="thumb-ground" width="192" height="112" rx="8" />
        <Art />
      </svg>
    </BuildVisual>
  );
}
