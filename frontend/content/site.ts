/**
 * Every word and number shown on the site.
 *
 * - Transcribed groups hold text copied word for word from `.kiro/steering/02-CONTENT.md`.
 *   tests/unit/content.test.ts checks that each of these strings appears in that file.
 * - `brief` holds the few strings that `.kiro/steering/01-PRODUCT-BRIEF.md` specifies
 *   (agent status bubbles, the section 12 PDF fallback, the intro's landmark name). The same test
 *   checks them against the brief.
 * - `selfWritten` holds text written for this site (alt text, labels, one error state) under the
 *   writing rules at the top of 02-CONTENT.md. The test checks those rules.
 * - `assets` names the image files in public/assets (02-CONTENT.md section 15, with the logos as
 *   the JPG files supplied). The test checks that each file exists with these sizes.
 *
 * Components import from here and never hard-code copy. A part that needs a string of its own
 * puts it in content/parts/<part>.ts. Section 2 of 02-CONTENT.md is not transcribed: nothing
 * from that list may reach the site.
 */

export type AgentId = 'claude' | 'codex' | 'gemini';

export interface Person {
  readonly name: string;
  readonly shortName: string;
  readonly role: string;
  readonly hdfcSince: string;
  readonly before: string;
  readonly education: string;
  readonly email: string;
  readonly linkedin: string;
  readonly github: string;
  readonly liveUrl: string;
  readonly location: string;
}

export interface Meta {
  readonly homeTitle: string;
  readonly resumeTitle: string;
  readonly description: string;
  readonly ogTitle: string;
  readonly ogDescription: string;
}

export interface Choice {
  readonly label: string;
  readonly note: string;
}

export interface Welcome {
  readonly heading: string;
  readonly line: string;
  readonly hire: Choice;
  readonly browse: Choice;
  readonly footer: string;
}

export interface Header {
  readonly name: string;
  readonly nameShort: string;
  /** Tour order: Experience, Projects, Off the clock, About. */
  readonly nav: readonly string[];
  readonly search: {
    readonly ariaLabel: string;
    readonly placeholder: string;
    readonly emptyLabel: string;
    readonly chips: readonly string[];
    readonly noResults: string;
  };
  readonly resumeMenu: {
    readonly label: string;
    readonly open: string;
    readonly copyLink: string;
    readonly download: string;
  };
  readonly switchLabel: string;
  readonly switchLabelShort: string;
}

export interface LegendItem {
  readonly agent: AgentId;
  readonly text: string;
}

export interface Intro {
  readonly line1: string;
  readonly line2: string;
  readonly button: string;
  readonly caption: string;
  readonly legend: readonly LegendItem[];
  readonly skip: string;
}

/** A QMon row: a label, a value and a simple proportional bar (`bar` is the width in %). */
export interface ShareRow {
  readonly label: string;
  readonly value: string;
  readonly bar: number;
  /** Shown under the bar. Starts lower case as in 02-CONTENT.md ("Note under it: staff ..."). */
  readonly note?: string;
}

export interface Measure {
  readonly text: string;
  readonly value: number;
  /** Top of a range, for "10M to 12M". The bar is solid to `value` and lighter to `upTo`. */
  readonly upTo?: number;
}

/** A PACE row: a before bar and an after bar on the same scale. */
export interface BeforeAfterRow {
  readonly label: string;
  /** Scale shared by both bars of the row (same unit as `value`). */
  readonly scale: 'range' | 'share' | 'hours' | 'percent';
  readonly before: Measure;
  readonly after: Measure;
}

export interface CompareBar {
  readonly label: string;
  readonly bar: number;
  readonly value?: string;
}

export interface QmonFigure {
  readonly kind: 'qmon';
  readonly caption: string;
  readonly rows: readonly ShareRow[];
}

export interface PaceFigure {
  readonly kind: 'pace';
  readonly caption: string;
  readonly before: string;
  readonly after: string;
  readonly rows: readonly BeforeAfterRow[];
}

export interface LmsFigure {
  readonly kind: 'lms';
  readonly caption: string;
  readonly bars: readonly CompareBar[];
}

export type ExperienceFigure = QmonFigure | PaceFigure | LmsFigure;

export interface ExperienceItem {
  /** Also the DOM id of the item's group and the search target. */
  readonly id: 'qmon' | 'pace' | 'adaptive-lms';
  readonly name: string;
  readonly description: string;
  readonly stack: string;
  readonly figure: ExperienceFigure;
}

export interface Role {
  readonly id: 'hdfc' | 'trianz';
  readonly company: string;
  readonly title: string;
  readonly meta: string;
  readonly items: readonly ExperienceItem[];
}

export interface Experience {
  readonly heading: string;
  readonly roles: readonly Role[];
  readonly next: string;
}

export interface Project {
  /** Also the DOM id of the project row and the search target. */
  readonly id: 'nl-to-sql' | 'paperqa2' | 'job-ops' | 'this-portfolio';
  readonly title: string;
  readonly meta: string;
  /** Set when the meta line is a link into About (its anchor id). */
  readonly metaLink?: 'how-built';
  readonly description: string;
  readonly stack: string;
  readonly steps: readonly string[];
}

export interface Projects {
  readonly heading: string;
  readonly howItWorks: string;
  /** Between "How it works" steps, as 02-CONTENT.md writes them. */
  readonly stepSeparator: string;
  readonly items: readonly Project[];
  readonly next: string;
}

export type GalleryKind = 'painting' | 'photograph';

export interface OffTheClock {
  readonly heading: string;
  readonly line: string;
  readonly captionWords: { readonly painting: string; readonly photograph: string; readonly of: string };
  readonly next: string;
}

export interface Paper {
  readonly id: 'paper-1' | 'paper-2' | 'paper-3';
  readonly year: string;
  readonly title: string;
  readonly venue: string;
}

export interface BuiltColumn {
  readonly badge: AgentId | 'me';
  readonly title: string;
  readonly text: string;
}

export interface ContactLink {
  readonly label: string;
  readonly text: string;
  readonly note: string;
  readonly href: string;
}

export interface About {
  readonly heading: string;
  readonly bio: string;
  readonly educationLabel: string;
  readonly education: { readonly degree: string; readonly school: string };
  readonly papers: { readonly heading: string; readonly items: readonly Paper[] };
  readonly howBuilt: {
    readonly heading: string;
    readonly lead: string;
    readonly columns: readonly BuiltColumn[];
    readonly meBadge: string;
    readonly stepsLabel: string;
    readonly steps: readonly string[];
  };
  readonly contact: {
    readonly heading: string;
    readonly line: string;
    readonly email: string;
    readonly copy: string;
    readonly copied: string;
    readonly links: readonly ContactLink[];
    readonly closing: string;
  };
}

export interface FooterStrip {
  readonly builtBy: string;
  readonly hold: string;
  readonly holdToast: string;
}

export interface ResumeRole {
  readonly title: string;
  readonly meta: string;
  readonly bullets: readonly string[];
}

export interface ResumeProject {
  readonly title: string;
  readonly meta: string;
  readonly text: string;
}

export interface SkillGroup {
  readonly group: string;
  readonly items: string;
}

export interface Recruiter {
  readonly topBar: { readonly switchLabel: string; readonly fullSite: string; readonly download: string };
  readonly name: string;
  readonly tag: string;
  readonly headings: {
    readonly experience: string;
    readonly projects: string;
    readonly research: string;
    readonly about: string;
    readonly contact: string;
    readonly skills: string;
    readonly education: string;
    readonly offTheClock: string;
  };
  readonly experience: readonly ResumeRole[];
  readonly projects: readonly ResumeProject[];
  readonly about: string;
  readonly contact: {
    readonly email: string;
    readonly linkedin: { readonly label: string; readonly href: string };
    readonly github: { readonly label: string; readonly href: string };
    readonly location: string;
  };
  readonly skills: readonly SkillGroup[];
  readonly offTheClock: string;
  readonly footer: { readonly text: string; readonly link: string };
}

export interface Messages {
  readonly linkCopied: string;
  readonly copyFailed: string;
  readonly holdToast: string;
  readonly tourOff: string;
  readonly download: { readonly idle: string; readonly preparing: string; readonly ready: string };
}

export interface SearchEntry {
  readonly title: string;
  /** The section label exactly as 02-CONTENT.md section 14 writes it. */
  readonly where: string;
  readonly section: 'experience' | 'projects' | 'off-the-clock' | 'about';
  /** DOM id of the element a result jumps to. */
  readonly target: string;
  readonly keywords: string;
}

/**
 * Decision D13 (search for "cv" or "résumé"): 02-CONTENT.md section 14 maps "cv" to "résumé" but
 * lists no résumé entry. This result leads to /resume. Its words are taken from 02-CONTENT.md.
 */
export interface ResumeSearchEntry {
  readonly title: string;
  readonly where: string;
  readonly keywords: readonly string[];
}

export interface Search {
  readonly entries: readonly SearchEntry[];
  readonly resume: ResumeSearchEntry;
  /** Each group matches both ways ("rag" finds "retrieval" and back). */
  readonly synonymGroups: readonly (readonly string[])[];
  /** One way only: the first word also finds the second ("hire" finds "contact"). */
  readonly synonymOneWay: readonly (readonly [string, string])[];
  /** Accept one-letter typos in words of four letters or more. */
  readonly typo: { readonly maxEdits: 1; readonly minWordLength: 4 };
}

export interface BriefText {
  /** Landmark name of the first section, as the brief names it. */
  readonly introLabel: string;
  /** Brief section 12: the Download PDF button ends on this while no PDF exists. */
  readonly pdfComingSoon: string;
  /** Brief sections 6.2 to 6.4: the agents' status bubbles. */
  readonly status: {
    readonly selectingOldPage: string;
    readonly deletingIntro: string;
    readonly draggingButton: string;
    readonly deletingIt: string;
    readonly tidyingImages: string;
    readonly waitingForVisuals: string;
    readonly waitingForLayout: string;
    readonly placingVisuals: string;
    readonly visualsPlaced: string;
  };
}

/** Written for this site under the writing rules at the top of 02-CONTENT.md. */
export interface SelfWrittenText {
  readonly portrait: string;
  readonly photo: string;
  readonly nav: string;
  readonly gallery: string;
  readonly previous: string;
  readonly next: string;
  readonly close: string;
  readonly menu: string;
  readonly agentNames: { readonly claude: string; readonly codex: string; readonly gemini: string };
  readonly me: string;
  /** Decision D13: shown when copying the recruiter link fails. */
  readonly copyLinkFailed: string;
}

export interface ImageFile {
  readonly src: string;
  readonly width: number;
  readonly height: number;
}

export interface GalleryImage extends ImageFile {
  readonly kind: GalleryKind;
}

export interface Assets {
  readonly photo: ImageFile;
  /** The colour cut-out the particle portraits are drawn from, at photo-bw.jpg's framing (scripts/crop-portrait.mjs). */
  readonly portraitColour: ImageFile;
  /** The supplied logo JPGs, served unoptimized and unmodified (decision D11). */
  readonly logos: { readonly claude: ImageFile; readonly codex: ImageFile; readonly gemini: ImageFile };
  /** Paintings first, then photographs, each in file-number order (decision D12). */
  readonly gallery: readonly GalleryImage[];
}

export interface Site {
  readonly person: Person;
  readonly meta: Meta;
  readonly welcome: Welcome;
  readonly header: Header;
  readonly intro: Intro;
  readonly experience: Experience;
  readonly projects: Projects;
  readonly offTheClock: OffTheClock;
  readonly about: About;
  readonly footer: FooterStrip;
  readonly recruiter: Recruiter;
  readonly messages: Messages;
  readonly search: Search;
  readonly brief: BriefText;
  readonly selfWritten: SelfWrittenText;
  readonly assets: Assets;
}

const description =
  'Data scientist at HDFC Bank building ML and LLM systems for WhatsApp banking, which reaches 10M+ people a month. Experience, projects, research and a one-page résumé.';

const person: Person = {
  name: 'Rohith Dharavathu',
  shortName: 'Rohith',
  role: 'Data Scientist, Digital Journeys & WhatsApp Banking, HDFC Bank, Bengaluru, India',
  hdfcSince: 'January 2026',
  before: 'Software Product Engineer, AI/ML, Trianz, Bengaluru, September 2024 to December 2025',
  education: 'B.Tech, Computer Science and Engineering (AI), Amrita Vishwa Vidyapeetham, 2024',
  email: 'rohith.dharavathu.112@gmail.com',
  linkedin: 'https://www.linkedin.com/in/rohith-dharavathu',
  github: 'https://github.com/rohithdharavathu',
  liveUrl: 'https://rohith-portfolio-seven.vercel.app',
  location: 'Bengaluru, India',
};

const papers: readonly Paper[] = [
  {
    id: 'paper-1',
    year: '2024',
    title: 'Detection of Mental Illness from Social Media Text',
    venue: 'IEEE ICCCNT 2024, IIT Mandi',
  },
  {
    id: 'paper-2',
    year: '2023',
    title: 'An Empirical Comparative Study of ML Algorithms for Telugu News Classification',
    venue: 'ICACECS 2023, Atlantis Press (part of Springer Nature)',
  },
  {
    id: 'paper-3',
    year: '2023',
    title: 'A Comparative Study of TTS Models and Vocoder Combinations for High-Quality Synthesized Speech',
    venue: 'IEEE ICECA 2023',
  },
];

export const site: Site = {
  person,

  meta: {
    homeTitle: 'Rohith Dharavathu · LLM systems at HDFC Bank',
    resumeTitle: 'Rohith Dharavathu · Résumé',
    description,
    ogTitle: 'Rohith Dharavathu',
    ogDescription: description,
  },

  welcome: {
    heading: 'Hi. Are you here to hire?',
    line: "Pick one and I'll show you the version that suits you.",
    hire: { label: "Yes, I'm hiring", note: 'My résumé on one page, with a PDF' },
    browse: { label: 'No, just looking around', note: 'Watch AI agents build the site' },
    footer: 'You can switch at any time from the top of the page.',
  },

  header: {
    name: 'Rohith Dharavathu',
    nameShort: 'Rohith',
    nav: ['Experience', 'Projects', 'Off the clock', 'About'],
    search: {
      ariaLabel: 'Search my work',
      placeholder: 'Search my work',
      emptyLabel: 'Try one of these',
      chips: ['RAG', 'evaluation', 'agents', 'LangGraph', 'paintings'],
      noResults: 'Nothing matches yet. Try a tool or topic, like RAG or Databricks.',
    },
    resumeMenu: {
      label: 'Résumé',
      open: 'Open the recruiter view',
      copyLink: 'Copy link to the recruiter view',
      download: 'Download PDF',
    },
    switchLabel: 'Recruiter view',
    switchLabelShort: 'Recruiter',
  },

  intro: {
    line1: "Hi, I'm Rohith.",
    line2: "I build ML and LLM systems for HDFC Bank's WhatsApp banking, used by 10M+ people every month.",
    button: 'Show my experience',
    caption: 'The AI agents I built this site with will put the next page together.',
    legend: [
      { agent: 'claude', text: 'writes the copy, with subagents' },
      { agent: 'codex', text: 'builds the layout' },
      { agent: 'gemini', text: 'makes the images' },
    ],
    skip: 'Skip the tour',
  },

  experience: {
    heading: 'Experience',
    roles: [
      {
        id: 'hdfc',
        company: 'HDFC Bank',
        title: 'Data Scientist, Digital Journeys & WhatsApp Banking',
        meta: 'Jan 2026 to now. WhatsApp banking reaches 10M+ people a month.',
        items: [
          {
            id: 'qmon',
            name: 'QMon',
            description:
              'An LLM judge on Qwen 3.5 that reads each complaint, query or request (CQR) closure with its customer conversation and labels it adequate, inadequate or inconclusive.',
            stack: 'Qwen 3.5, context engineering, batch scoring',
            figure: {
              kind: 'qmon',
              caption: 'What changed with QMon',
              rows: [
                {
                  label: 'Inadequate closures the old rule-based checks let through',
                  value: 'about 40%',
                  bar: 40,
                  note: 'staff had learned how to get past the rules; QMon now flags these.',
                },
                {
                  label: 'Inconclusive cases sent to manual or rule-based review',
                  value: 'about 15% of volume',
                  bar: 15,
                },
                { label: 'Resolution turnaround', value: 'down 2%', bar: 2 },
                { label: 'CQS closures', value: 'up 17%', bar: 17 },
              ],
            },
          },
          {
            id: 'pace',
            name: 'PACE',
            description:
              'An automated WhatsApp targeting platform. It picks the customer cohorts, applies the filters, builds the API payload for Axiom, which sends the messages through Sprinklr, and schedules each segment by its past interaction rate. It runs with no manual steps.',
            stack: 'Python, PySpark, SQL, Databricks (data lake and lakehouse), Axiom, Sprinklr',
            figure: {
              kind: 'pace',
              caption: 'Before and after PACE',
              before: 'before',
              after: 'after',
              rows: [
                {
                  label: 'WhatsApp monthly active users',
                  scale: 'range',
                  before: { text: '9.2M', value: 9.2 },
                  after: { text: '10M to 12M', value: 10, upTo: 12 },
                },
                {
                  label: 'Interaction rate',
                  scale: 'percent',
                  before: { text: '7%', value: 7 },
                  after: { text: '11%', value: 11 },
                },
                {
                  label: 'Retention',
                  scale: 'percent',
                  before: { text: '36%', value: 36 },
                  after: { text: '44%', value: 44 },
                },
                {
                  label: 'Contextual segments',
                  scale: 'share',
                  before: { text: '10 of 40', value: 10 / 40 },
                  after: { text: '22 of 50', value: 22 / 50 },
                },
                {
                  label: 'Time to target after the data refresh',
                  scale: 'hours',
                  before: { text: 'next day (T+1)', value: 24 },
                  after: { text: '2 hours', value: 2 },
                },
              ],
            },
          },
        ],
      },
      {
        id: 'trianz',
        company: 'Trianz',
        title: 'Software Product Engineer, AI/ML',
        meta: 'Sep 2024 to Dec 2025',
        items: [
          {
            id: 'adaptive-lms',
            name: 'Adaptive LMS',
            description:
              "A closed-loop multi-agent system: a planner, a retriever and an assessor track each learner's level and pick what they study next. It was named the top internal AI innovation at Trianz.",
            stack: 'LangChain, AWS ECS, Azure DevOps',
            figure: {
              kind: 'lms',
              caption: 'Time to finish a course',
              bars: [
                { label: 'Before', bar: 100 },
                { label: 'With Adaptive LMS', bar: 65, value: '35% shorter' },
              ],
            },
          },
        ],
      },
    ],
    next: 'Show my projects',
  },

  projects: {
    heading: 'Projects',
    howItWorks: 'How it works',
    stepSeparator: '→',
    items: [
      {
        id: 'nl-to-sql',
        title: 'NL-to-SQL agent',
        meta: 'HDFC Bank, proof of concept',
        description:
          'Ask a question in plain English and get SQL that runs on Databricks. Claude plans the query from a library of verified SQL blocks and a fixed composer assembles it; a person can step in at checkpoints before it runs.',
        stack: 'LangGraph, ChromaDB, Claude Haiku and Sonnet, MCP gateway with 263 tools',
        steps: [
          'Question in plain English',
          'Claude Haiku rewrites it',
          'Claude Sonnet plans from verified SQL blocks',
          'Fixed composer builds the query',
          'Human checkpoint',
          'Runs on Databricks',
        ],
      },
      {
        id: 'paperqa2',
        title: 'PaperQA2 eval harness',
        meta: 'In progress',
        description:
          'Tests PaperQA2, an open-source research assistant, on 10 open-access papers about RAG and LLM evaluation. Code checks and a Claude judge score each answer against 30 questions I label by hand, for correctness, citations and refusals, and every failure is traced to the first of six stages where the evidence was lost.',
        stack: 'PaperQA2, Langfuse, Claude as judge, Python, McNemar A/B test',
        steps: [
          '30 hand-labelled questions, 10 held back',
          'Run PaperQA2 unchanged',
          'Code checks and a Claude judge score each answer',
          'The judge is checked against my labels',
          'Trace six stages in Langfuse',
          'Name the first stage that lost the evidence',
          'A/B test 20 passages against 10',
        ],
      },
      {
        id: 'job-ops',
        title: 'Job Ops',
        meta: 'Personal tool',
        description:
          'My job-search pipeline. Every morning a GitHub Actions run searches seven queries across job sources, keeps the roles that pass my filters, scores them against my profile and shows the best matches first on a Next.js site.',
        stack: 'GitHub Actions, JSearch, SerpApi, Adzuna, Jooble, Next.js on Vercel, Hugging Face Spaces',
        steps: [
          'Daily run at 7 queries',
          'Sources: Himalayas, YC, company career pages, and JSearch for LinkedIn, Naukri and Glassdoor; plus SerpApi (Google Jobs), Adzuna and Jooble',
          'A source that fails or hits its cap is skipped and retried next run',
          'Filter, then score each role against my profile',
          'Best match first on the site',
          'Chat search runs on a Hugging Face Space and is checked against a golden dataset',
        ],
      },
      {
        id: 'this-portfolio',
        title: 'This portfolio',
        meta: 'How it was built',
        metaLink: 'how-built',
        description:
          "The site you're on. Claude subagents wrote the copy, Codex built the layout and Gemini made the images, which is the workflow the tour replays.",
        stack: 'Next.js, Tailwind CSS, Vercel',
        steps: [
          'I write a short brief',
          'Codex lays out the page',
          'Gemini adds the visuals',
          'Claude subagents write in parallel',
          'I review and edit by hand',
          'It ships',
        ],
      },
    ],
    next: 'Show my paintings and photos',
  },

  offTheClock: {
    heading: 'Off the clock',
    line: 'I paint, and I take photographs.',
    captionWords: { painting: 'Painting', photograph: 'Photograph', of: 'of' },
    next: 'About me',
  },

  about: {
    heading: 'About',
    bio: "I'm a data scientist in Bengaluru. At HDFC Bank I build the ML and LLM systems behind WhatsApp banking. Before that, at Trianz, I built a multi-agent learning platform. I post notes on what I build on LinkedIn.",
    educationLabel: 'Education',
    education: {
      degree: 'B.Tech, Computer Science and Engineering (AI)',
      school: 'Amrita Vishwa Vidyapeetham, 2024',
    },
    papers: { heading: 'Papers', items: papers },
    howBuilt: {
      heading: 'How this site was built',
      lead: "The tour is a replay of how I built this site; the agents aren't working live while you watch. Claude subagents, Codex and Gemini did the drafting, and I wrote the brief and checked every fact before it shipped.",
      columns: [
        {
          badge: 'claude',
          title: 'Wrote the copy',
          text: 'Split each section across subagents that drafted in parallel from my résumé and GitHub notes.',
        },
        {
          badge: 'codex',
          title: 'Built the layout',
          text: "Turned each section's design into front-end code and fixed what broke.",
        },
        {
          badge: 'gemini',
          title: 'Made the images',
          text: 'Drew the project thumbnails and the small illustrations.',
        },
        {
          badge: 'me',
          title: 'Directed and checked',
          text: 'Wrote the brief, chose between options, and checked every fact and number.',
        },
      ],
      meBadge: 'RD',
      stepsLabel: 'How each section got made',
      steps: [
        'I write a short brief',
        'Codex lays out the page, Gemini adds the visuals, then Claude subagents write in parallel',
        'I review and edit by hand',
        'It ships, and the tour replays it',
      ],
    },
    contact: {
      heading: 'Get in touch',
      line: 'Email is the quickest way to reach me.',
      email: person.email,
      copy: 'Copy email',
      copied: 'Copied',
      links: [
        {
          label: 'LinkedIn',
          text: 'in/rohith-dharavathu',
          note: 'Where I post build notes',
          href: person.linkedin,
        },
        { label: 'GitHub', text: 'rohithdharavathu', note: 'Code for the projects', href: person.github },
        { label: 'Résumé', text: 'Recruiter view', note: 'One page, with a PDF', href: '/resume' },
      ],
      closing: "That's the tour. Thanks for watching it build.",
    },
  },

  footer: {
    builtBy: 'Built by',
    hold: 'Hold to replay',
    holdToast: 'Keep holding to replay the tour',
  },

  recruiter: {
    topBar: {
      switchLabel: 'Recruiter view',
      fullSite: 'Switch to the full site',
      download: 'Download PDF',
    },
    name: 'Rohith Dharavathu.',
    tag: 'Résumé',
    headings: {
      experience: 'Experience',
      projects: 'Projects',
      research: 'Research',
      about: 'About',
      contact: 'Contact',
      skills: 'Skills',
      education: 'Education',
      offTheClock: 'Off the clock',
    },
    experience: [
      {
        title: 'Data Scientist, HDFC Bank',
        meta: 'Digital Journeys & WhatsApp Banking. Jan 2026 to present, Bengaluru',
        bullets: [
          "Built QMon, an LLM judge on Qwen 3.5 that labels complaint, query and request closures as adequate, inadequate or inconclusive. It flags the roughly 40% of closures that were inadequate under the old rule-based checks and sends the 15% it can't call to manual review; resolution turnaround fell 2% and CQS closures rose 17%.",
          'Built PACE, a Python and PySpark platform that picks WhatsApp cohorts, applies the filters, builds the API payload for Axiom and Sprinklr, and schedules each segment by its past interaction rate, with no manual steps. Monthly active users went from 9.2M to 10M–12M, interaction rate from 7% to 11% and retention from 36% to 44%; targeting now goes out 2 hours after the data refresh instead of the next day.',
        ],
      },
      {
        title: 'Software Product Engineer, AI/ML, Trianz',
        meta: 'Sep 2024 to Dec 2025, Bengaluru',
        bullets: [
          'Architected Adaptive LMS, a closed-loop multi-agent system (planner, retriever, assessor) on LangChain, deployed on AWS ECS with Azure DevOps CI/CD.',
          'Built agentic RAG over learner proficiency data: it updates a knowledge graph and routes each learner to the next piece of content, which cut course-completion cycles by 35%.',
          'Recognised as the top internal AI innovation across the engineering org.',
        ],
      },
    ],
    projects: [
      {
        title: 'NL-to-SQL agent',
        meta: 'HDFC Bank, proof of concept',
        text: 'Plain-English questions to SQL on Databricks. LangGraph, verified SQL blocks in ChromaDB, Claude Haiku and Sonnet, an MCP gateway with 263 tools, and human checkpoints.',
      },
      {
        title: 'PaperQA2 eval harness',
        meta: 'In progress',
        text: 'Tests PaperQA2 on 10 papers with 30 hand-labelled questions, traces six stages in Langfuse to find where each wrong answer lost its evidence, and A/B tests retrieval depth.',
      },
      {
        title: 'Job Ops',
        meta: 'Personal tool',
        text: 'A daily GitHub Actions pipeline that searches job sources, filters and scores roles against my profile, and shows the best matches first on a Next.js site.',
      },
      {
        title: 'This portfolio',
        meta: 'Live',
        text: 'Built with Claude subagents, Codex and Gemini; the tour on the full site replays how.',
      },
    ],
    about:
      'I build ML and LLM systems that run in production. At HDFC Bank I work on WhatsApp banking, which reaches 10M+ people a month.',
    contact: {
      email: person.email,
      linkedin: { label: 'LinkedIn', href: person.linkedin },
      github: { label: 'GitHub', href: person.github },
      location: person.location,
    },
    skills: [
      { group: 'Agents', items: 'LangGraph, LangChain, MCP, Claude API, Qwen' },
      { group: 'Retrieval', items: 'pgvector, ChromaDB, BM25, knowledge graphs' },
      { group: 'Evaluation', items: 'LLM-as-judge, golden sets, Langfuse, A/B tests' },
      { group: 'Data', items: 'Python, PySpark, SQL, Databricks' },
      { group: 'Shipping', items: 'AWS ECS, Azure DevOps, FastAPI, GitHub Actions, Vercel, Railway' },
    ],
    offTheClock: 'Painting and photography.',
    footer: { text: 'Prefer the long version?', link: 'Take the tour' },
  },

  messages: {
    linkCopied: 'Link copied',
    copyFailed: "Couldn't copy here. The address is shown above.",
    holdToast: 'Keep holding to replay the tour',
    tourOff: 'Tour off. Hold to replay turns it back on.',
    download: { idle: 'Download PDF', preparing: 'Preparing PDF', ready: 'Ready' },
  },

  search: {
    entries: [
      {
        title: 'NL-to-SQL agent',
        where: 'Projects',
        section: 'projects',
        target: 'nl-to-sql',
        keywords: 'nl sql text-to-sql databricks langgraph chromadb claude haiku sonnet mcp query agents hdfc',
      },
      {
        title: 'PaperQA2 eval harness',
        where: 'Projects',
        section: 'projects',
        target: 'paperqa2',
        keywords: 'evaluation eval golden set langfuse tracing mcnemar ab test paperqa rag judge',
      },
      {
        title: 'Job Ops',
        where: 'Projects',
        section: 'projects',
        target: 'job-ops',
        keywords: 'job search pipeline github actions jsearch serpapi adzuna jooble scoring hugging face',
      },
      {
        title: 'This portfolio',
        where: 'Projects',
        section: 'projects',
        target: 'this-portfolio',
        keywords: 'portfolio site agents claude codex gemini next.js',
      },
      {
        title: 'QMon',
        where: 'Experience',
        section: 'experience',
        target: 'qmon',
        keywords: 'qmon llm judge qwen quality closures complaints cqr evaluation hdfc',
      },
      {
        title: 'PACE',
        where: 'Experience',
        section: 'experience',
        target: 'pace',
        keywords: 'pace whatsapp targeting cohorts pyspark databricks axiom sprinklr retention interaction hdfc',
      },
      {
        title: 'Adaptive LMS',
        where: 'Experience',
        section: 'experience',
        target: 'adaptive-lms',
        keywords: 'lms trianz multi agent langchain aws learning rag knowledge graph',
      },
      ...papers.map(
        (paper): SearchEntry => ({
          title: paper.title,
          where: 'About (Papers)',
          section: 'about',
          target: paper.id,
          keywords: 'paper ieee springer atlantis nlp classification speech tts vocoder',
        }),
      ),
      {
        title: 'Paintings and photographs',
        where: 'Off the clock',
        section: 'off-the-clock',
        target: 'gallery',
        keywords: 'painting photography art photos gallery hobbies',
      },
      {
        title: 'Contact',
        where: 'About (Get in touch)',
        section: 'about',
        target: 'contact',
        keywords: 'email contact hire linkedin github reach',
      },
      {
        title: 'How this site was built',
        where: 'About',
        section: 'about',
        target: 'how-built',
        keywords: 'how built made agents claude codex gemini workflow subagents',
      },
      {
        title: 'Education',
        where: 'About',
        section: 'about',
        target: 'education',
        keywords: 'education btech degree amrita university college',
      },
      {
        title: 'About me',
        where: 'About',
        section: 'about',
        target: 'bio',
        keywords: 'about bio background bengaluru',
      },
    ],
    resume: { title: 'Recruiter view', where: 'Résumé', keywords: ['cv', 'résumé'] },
    synonymGroups: [
      ['rag', 'retrieval'],
      ['eval', 'evaluation'],
      ['agent', 'agents', 'agentic'],
      ['sql', 'text2sql'],
    ],
    synonymOneWay: [
      ['hire', 'contact'],
      ['cv', 'résumé'],
      ['art', 'painting'],
    ],
    typo: { maxEdits: 1, minWordLength: 4 },
  },

  brief: {
    introLabel: 'Intro',
    pdfComingSoon: 'PDF coming soon',
    status: {
      selectingOldPage: 'Selecting the old page',
      deletingIntro: 'Deleting the intro',
      draggingButton: 'Dragging the button away',
      deletingIt: 'Deleting it',
      tidyingImages: 'Tidying the images',
      waitingForVisuals: 'Waiting for the visuals',
      waitingForLayout: 'Waiting for the layout',
      placingVisuals: 'Placing the visuals',
      visualsPlaced: 'Visuals placed',
    },
  },

  selfWritten: {
    portrait: 'A colour portrait of me, drawn in dots',
    photo: 'A black-and-white photo of me',
    nav: 'Sections',
    gallery: 'Paintings and photographs. Drag, scroll or use the arrow keys.',
    previous: 'Previous',
    next: 'Next',
    close: 'Close',
    menu: 'Menu',
    agentNames: { claude: 'Claude', codex: 'Codex', gemini: 'Gemini' },
    me: 'Rohith',
    copyLinkFailed: "Couldn't copy here. Open the recruiter view and copy its address.",
  },

  assets: {
    photo: { src: '/assets/photo-bw.jpg', width: 1082, height: 1324 },
    portraitColour: { src: '/assets/portrait-colour.webp', width: 816, height: 999 },
    logos: {
      claude: { src: '/assets/logos/claude.jpg', width: 588, height: 330 },
      codex: { src: '/assets/logos/codex.jpg', width: 447, height: 447 },
      gemini: { src: '/assets/logos/gemini.jpg', width: 192, height: 192 },
    },
    gallery: [
      { kind: 'painting', src: '/assets/gallery/painting-01.jpg', width: 396, height: 466 },
      { kind: 'painting', src: '/assets/gallery/painting-02.jpg', width: 962, height: 536 },
      { kind: 'photograph', src: '/assets/gallery/photo-01.jpg', width: 1176, height: 1568 },
      { kind: 'photograph', src: '/assets/gallery/photo-02.jpg', width: 1391, height: 1392 },
      { kind: 'photograph', src: '/assets/gallery/photo-03.jpg', width: 1176, height: 1568 },
      { kind: 'photograph', src: '/assets/gallery/photo-04.jpg', width: 883, height: 1568 },
      { kind: 'photograph', src: '/assets/gallery/photo-05.jpg', width: 1086, height: 1448 },
    ],
  },
};

/** "Section 1 of 4" on Experience up to "Section 4 of 4" on About, with ", one to go" on section 3. */
export function sectionProgress(n: 1 | 2 | 3 | 4): string {
  return `Section ${n} of 4${n === 3 ? ', one to go' : ''}`;
}

/** "Painting 2 of 5" or "Photograph 3 of 4", built from the counts of attached files. */
export function galleryCaption(kind: GalleryKind, n: number, total: number): string {
  const words = site.offTheClock.captionWords;
  return `${kind === 'painting' ? words.painting : words.photograph} ${n} ${words.of} ${total}`;
}

/** Brief 6.4 step 5: the main Claude cursor's status while subagents fill the copy. */
export function splittingStatus(n: number): string {
  return `Splitting the copy across ${n} subagents`;
}

/** Brief 6.4 step 5: a subagent's status, "Subagent k: <group title>". */
export function subagentStatus(k: number, groupTitle: string): string {
  return `Subagent ${k}: ${groupTitle}`;
}

export interface CaptionedImage extends GalleryImage {
  readonly caption: string;
}

/** The gallery in order, each image with its caption counted per kind ("Painting 1 of 2"). */
export const gallery: readonly CaptionedImage[] = (() => {
  const total = (kind: GalleryKind) => site.assets.gallery.filter((image) => image.kind === kind).length;
  const seen: Record<GalleryKind, number> = { painting: 0, photograph: 0 };
  return site.assets.gallery.map((image) => {
    seen[image.kind] += 1;
    return { ...image, caption: galleryCaption(image.kind, seen[image.kind], total(image.kind)) };
  });
})();
