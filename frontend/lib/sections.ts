/**
 * The section registry: the one list of sections, their groups, visuals and landing ids.
 * The tour engine reads it to build a section, search reads it to land on an item, and the
 * section components render the ids it names. Changes go through the integrator.
 */
import { sectionProgress, site } from '@/content/site';

export const SECTION_IDS = ['intro', 'experience', 'projects', 'off-the-clock', 'about'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

/** Anchors inside About that links land on (brief section 5). */
export type AboutAnchor = 'papers' | 'how-built' | 'contact';

export type VisualKind = 'portrait' | 'gallery' | 'chart' | 'thumb';

/**
 * What a visual does as the build state moves, read from the state; nothing calls these directly.
 * Effects own form, scatter, still, start and grow; the Tour engine owns scan (decision D30).
 * - form: particles converge when the visual is placed (portrait).
 * - scatter: particles fly apart while the section clears (intro portrait).
 * - still: drawn once, final, when the tour is off or motion is reduced (portrait).
 * - start: the gallery starts when it is placed.
 * - grow: bars grow from zero when the group around the chart is filled.
 * - scan: the top-to-bottom mask reveal of every placed visual, in styles/tour-engine.css. The
 *   registry lists it on the thumbnails and the gallery's index, which have no other handle; the
 *   portraits, the gallery and the charts get the same scan when placed.
 */
export type VisualHandle = 'form' | 'scatter' | 'still' | 'start' | 'grow' | 'scan';

export interface GroupEntry {
  /** Rendered as data-box="<id>" on the group's element. */
  readonly id: string;
  /** Shown as "Subagent k: <title>" while a subagent fills the group. */
  readonly title: string;
}

export interface VisualEntry {
  /** Rendered as data-visual="<id>" next to data-img="<kind>". */
  readonly id: string;
  readonly kind: VisualKind;
  readonly handles: readonly VisualHandle[];
  /** The group the visual sits in, when it has one (charts grow when it is filled). */
  readonly group?: string;
}

export interface SectionEntry {
  readonly id: SectionId;
  readonly index: 0 | 1 | 2 | 3 | 4;
  /** Landmark label of the section and the section name search results show. */
  readonly label: string;
  /** Header nav label; the intro has none, the name link opens it. */
  readonly navLabel: string | null;
  readonly next: SectionId | null;
  /** The button at the bottom of the section; About has none. */
  readonly nextLabel: string | null;
  /** "Section n of 4" in the footer strip; the intro has no footer strip. */
  readonly progress: string | null;
  readonly groups: readonly GroupEntry[];
  readonly visuals: readonly VisualEntry[];
  /** DOM ids inside the section that search results and links scroll to. */
  readonly landings: readonly string[];
}

const PORTRAIT: readonly VisualHandle[] = ['form', 'scatter', 'still'];

const { experience, projects, offTheClock, about } = site;
const [hdfc, trianz] = experience.roles;

export const SECTIONS: readonly SectionEntry[] = [
  {
    id: 'intro',
    index: 0,
    label: site.brief.introLabel,
    navLabel: null,
    next: 'experience',
    nextLabel: site.intro.button,
    progress: null,
    groups: [],
    visuals: [{ id: 'intro-portrait', kind: 'portrait', handles: PORTRAIT }],
    landings: [],
  },
  {
    id: 'experience',
    index: 1,
    label: experience.heading,
    navLabel: site.header.nav[0],
    next: 'projects',
    nextLabel: experience.next,
    progress: sectionProgress(1),
    groups: [
      { id: 'hdfc', title: hdfc.company },
      ...hdfc.items.map((item) => ({ id: item.id, title: item.name })),
      { id: 'trianz', title: trianz.company },
      ...trianz.items.map((item) => ({ id: item.id, title: item.name })),
    ],
    visuals: [
      { id: 'qmon-chart', kind: 'chart', handles: ['grow'], group: 'qmon' },
      { id: 'pace-chart', kind: 'chart', handles: ['grow'], group: 'pace' },
      { id: 'lms-chart', kind: 'chart', handles: ['grow'], group: 'adaptive-lms' },
    ],
    landings: ['qmon', 'pace', 'adaptive-lms'],
  },
  {
    id: 'projects',
    index: 2,
    label: projects.heading,
    navLabel: site.header.nav[1],
    next: 'off-the-clock',
    nextLabel: projects.next,
    progress: sectionProgress(2),
    groups: projects.items.map((project) => ({ id: project.id, title: project.title })),
    visuals: projects.items.map((project) => ({
      id: `${project.id}-thumb`,
      kind: 'thumb' as const,
      handles: ['scan'] as const,
      group: project.id,
    })),
    landings: projects.items.map((project) => project.id),
  },
  {
    id: 'off-the-clock',
    index: 3,
    label: offTheClock.heading,
    navLabel: site.header.nav[2],
    next: 'about',
    nextLabel: offTheClock.next,
    progress: sectionProgress(3),
    groups: [
      { id: 'off-the-clock-line', title: offTheClock.heading },
      { id: 'gallery', title: site.search.entries.find((entry) => entry.target === 'gallery')?.title ?? offTheClock.heading },
    ],
    // The gallery stays first: GallerySlot takes the group's first visual as the gallery (visualForGroup).
    visuals: [
      { id: 'gallery-spiral', kind: 'gallery', handles: ['start'], group: 'gallery' },
      { id: 'gallery-index', kind: 'gallery', handles: ['scan'], group: 'gallery' },
    ],
    landings: ['gallery'],
  },
  {
    id: 'about',
    index: 4,
    label: about.heading,
    navLabel: site.header.nav[3],
    next: null,
    nextLabel: null,
    progress: sectionProgress(4),
    groups: [
      { id: 'bio', title: about.heading },
      { id: 'education', title: about.educationLabel },
      ...about.papers.items.map((paper) => ({ id: paper.id, title: paper.title })),
      { id: 'how-built-lead', title: about.howBuilt.heading },
      ...about.howBuilt.columns.map((column) => ({ id: `how-built-${column.badge}`, title: column.title })),
      { id: 'how-built-steps', title: about.howBuilt.stepsLabel },
      { id: 'contact-email', title: about.contact.heading },
      { id: 'contact-links', title: about.contact.heading },
      { id: 'closing', title: about.contact.heading },
    ],
    visuals: [{ id: 'about-portrait', kind: 'portrait', handles: PORTRAIT }],
    landings: ['bio', 'education', 'papers', ...about.papers.items.map((paper) => paper.id), 'how-built', 'contact'],
  },
];

export function sectionById(id: SectionId): SectionEntry {
  const entry = SECTIONS.find((section) => section.id === id);
  if (!entry) throw new Error(`Unknown section ${id}`);
  return entry;
}

/** The visual that sits in a group, for example the chart inside an Experience item. */
export function visualForGroup(section: SectionId, group: string): VisualEntry {
  const visual = sectionById(section).visuals.find((entry) => entry.group === group);
  if (!visual) throw new Error(`No visual in group ${group} of ${section}`);
  return visual;
}

/** The section that holds a landing id, for search results and links. */
export function sectionOfLanding(landing: string): SectionEntry | undefined {
  return SECTIONS.find((section) => section.landings.includes(landing));
}
