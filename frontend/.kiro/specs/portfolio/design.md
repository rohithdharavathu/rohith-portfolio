# Design: Rohith Dharavathu portfolio

How the site is put together, so five parts can build it in parallel without editing each other's files. Requirements are in `requirements.md`, decisions D1 to D56 in `decisions.md`, the work split and the ownership map in `tasks.md`.

## Stack

| Piece | Version | Note |
| --- | --- | --- |
| Node | 24.16.0 | Through mise (`mise.toml`); run `mise trust` once in a new checkout or worktree (D22) |
| Next.js | 16.5.3 | App Router, Turbopack, TypeScript strict |
| React | 19.3.1 | |
| Tailwind CSS | 4.3.3 | CSS-first: tokens in `@theme` in app/globals.css; loaded through `@tailwindcss/turbopack` |
| Font | Schibsted Grotesk 400, 500, 600, 700, 900 | `next/font/google`, variable `--font-schibsted` |
| Unit tests | Vitest 5.1.2 | tests/unit, Node environment |
| End-to-end | Playwright 1.66.1, Chromium 1260 | tests/e2e, against the production build |
| Images | sharp 0.35.6 | The painting crop script and the asset test; Next.js uses it for next/image |

No animation or 3D library (brief section 2). No dark mode: `color-scheme: light` and the viewport's `colorScheme: 'light'`.

## Routes

| Route | Rendering | What it shows |
| --- | --- | --- |
| `/` | Static (prerendered) | The tour: header, five sections (one shown at a time), agent overlay, welcome dialog |
| `/?view=resume` | Redirect in next.config.ts (307) | Goes to /resume; "/" stays static because nothing reads the query (D14) |
| `/resume` | Static, server components with small client islands | The recruiter view: top bar with the switch, the résumé (D6) |
| `/rohith-dharavathu-resume.pdf` | Rewrite to /assets/resume.pdf | The one-page résumé PDF, public/assets/resume.pdf, made by `npm run resume:pdf`; every Download PDF button downloads it (D12, D55) |
| `/sitemap.xml`, `/robots.txt` | Static | Both routes, everything indexable |
| `/opengraph-image`, `/resume/opengraph-image` | Static | The 1200 × 630 PNG of each route, from the photo and the name; /resume has its own file because its page sets the whole openGraph object (D27) |
| `/icon.svg` | Static | The site icon: the "RD" ink badge (D26), linked from every page, so no browser asks for /favicon.ico |

`metadataBase` is the live URL in 02-CONTENT.md section 1, so the sitemap and Open Graph URLs are absolute. Each page sets its whole `openGraph` object, with the title "Rohith Dharavathu" from 02-CONTENT.md section 3, because a page's openGraph replaces the layout's (D27).

## What loads when

First load on "/" (measured by `npm run check:js`, D2): the framework, the content, the tour provider, the header, the dialog, the five section shells, the charts and two small slots (PortraitSlot, GallerySlot). After the dialog choice (or at once for a returning tour visitor), and only then:

- `components/tour/engine.ts` (dynamic import in TourProvider; not loaded at all under reduced motion),
- `components/fx/ParticlePortrait.tsx` (next/dynamic, `ssr: false`, in PortraitSlot),
- `components/fx/SpiralGallery.tsx` with the lightbox and the index of thumbnails (next/dynamic in GallerySlot).

A first visit paints the dialog without waiting for JavaScript: the inline head script sets `data-gate="ask"` on `<html>` and CSS shows the server-rendered dialog. React then turns it into a modal `<dialog>`.

## The gate

```
first paint                         hydration                        choice
html[data-gate] set by lib/gate.ts  TourProvider reads rd-view       WelcomeDialog writes rd-view
  resume -> location.replace        gate: checking -> ask | tour      tour -> chooseTour(), gate = tour
  tour   -> dialog hidden           ask  -> dialog.showModal()        resume -> router.push('/resume')
  other  -> dialog shown by CSS     (focus on "Yes, I'm hiring")      Esc -> same as tour
```

`lib/storage.ts` wraps every storage access in try/catch; when storage fails, readView returns null and the dialog asks again (REQ-2.5). The switch and the view links write rd-view before navigating (D15).

## The build contract (D3)

### Hooks in the markup

Every section renders through `components/build/Build.tsx`:

| Component | Renders | Attributes |
| --- | --- | --- |
| `BuildSection` | `<section>` | `id` and `data-section` = section id, `aria-label` from the registry, `data-phase`, `aria-busy` while building, `hidden` unless current |
| `BuildHeading` | `<h2>` | `data-type`; shows the typed part of the heading and a caret; full heading as aria-label while typing |
| `BuildGroup` | a content group | `data-box` = registry group id, `data-state` = `skeleton` or `filled` while building |
| `BuildVisual` | a visual | `data-img` = kind (`portrait`, `gallery`, `chart`, `thumb`), `data-visual` = registry visual id, `data-state` = `hidden` or `placed` while building |

The intro is special: its two lines, button wrapper (`data-intro-button`, `data-away`), CTA (`data-intro-cta`, `data-shown`), legend (`data-intro-legend`, `data-shown`) and skip link (`data-intro-skip`) render from the intro's build state in components/sections/Intro.tsx.

Each section heading sits in a `.heading-slot` (components/sections/SectionHeading.tsx) whose `data-reserve` lays the whole heading out invisibly in the same grid cell, and each intro line does the same; `[data-intro-line]` is the inline span that holds the typed text, so its rectangle is the text's (decision D39).

No `data-state` attribute means final: what the server renders, what reduced motion and "Skip the tour" show.

A placed visual inside a skeleton group shows at once, with its caption, labels and values, while the text around it is still skeleton (brief 6.4 step 3, D31); a chart's bars stay at zero until the group fills through the grow handle in `styles/effects.css` (E3). The skeleton rule in `styles/tour-engine.css` leaves `[data-img][data-state='placed']` and everything in it alone.

### The registry (lib/sections.ts)

`SECTIONS` lists, per section: id, index, landmark label, nav label, next section and its button label, the footer's progress text, and

- `groups`: `{ id, title }`; the title is what "Subagent k: title" shows; titles come from 02-CONTENT.md;
- `visuals`: `{ id, kind, handles, group? }`;
- `landings`: DOM ids that search results and links scroll to.

| Section | Groups | Visuals | Landings |
| --- | --- | --- | --- |
| intro | none | intro-portrait | none |
| experience | hdfc, qmon, pace, trianz, adaptive-lms | qmon-chart, pace-chart, lms-chart | qmon, pace, adaptive-lms |
| projects | nl-to-sql, paperqa2, job-ops, this-portfolio | one `<id>-thumb` per project | the four project ids |
| off-the-clock | off-the-clock-line, gallery | gallery-spiral, gallery-index (in that order, D54) | gallery |
| about | bio, education, paper-1 to 3, how-built-lead, how-built-claude, -codex, -gemini, -me, how-built-steps, contact-email, contact-links, closing | about-portrait | bio, education, papers, paper-1 to 3, how-built, contact |

tests/e2e/contract.spec.ts checks that the page renders every id the registry names.

### The build state (lib/build-state.ts)

```ts
interface BuildState {
  phase: 'final' | 'clearing' | 'exit' | 'skeleton' | 'layout' | 'visuals' | 'heading' | 'copy' | 'dock';
  typed: readonly number[] | null;   // characters per heading line; the intro has two lines
  caret: boolean;
  filled: readonly string[] | 'all'; // group ids with real text
  placed: readonly string[] | 'all'; // visual ids Gemini has placed
  cta: boolean; legend: boolean;     // intro: button and caption, then the legend
  highlight: boolean;                // intro clear: line 2 in violet
  remaining: number | null;          // intro clear: characters of line 2 left
  buttonAway: boolean;               // intro clear: Gemini dragged the button
}
```

- `buildStore.get / set / reset / completeAll / subscribe`: only the tour engine calls set, reset and completeAll.
- `useBuild(section)`: every component reads its section's state; the server snapshot is final.
- A section with no entry is final. `completeAll()` is what skip, cancel and replay use; `reset(section, 'skeleton')` starts a build.
- Test-only driver (D28): a build made with `NEXT_PUBLIC_E2E_DRIVER=1` (`npm run build:driver`, into `.next-e2e`) puts `window.__rdBuild` (`get`, `set`, `reset`, `completeAll`, `skeleton`, `final`) on the page, so end-to-end specs named `*.driver.spec.ts` can drive the state before the tour engine exists. In the normal build the flag is '0' and the block is dropped; `npm run check:output` fails if the driver is in the build.

The engine's own drawings (cursors, status bubbles, dashed layout boxes, the marquee) live in `AgentLayer`, a fixed overlay with `pointer-events: none` and `aria-hidden`. The engine may write freely there and nowhere else.

### Visual handles (read from the state; nobody calls them)

| Handle | Owner | Visual | When |
| --- | --- | --- | --- |
| form | Effects | portrait | its visual id becomes placed, and at the start of the intro, that is a new intro build in which the portrait is already placed |
| scatter | Effects | intro portrait | the intro's phase is `clearing` or `exit` |
| still | Effects | portrait | final with the tour off or reduced motion |
| start | Effects | gallery | its visual id becomes placed |
| grow | Effects | chart | the chart's group becomes filled; bars sit at scaleX(0) while it is a skeleton |
| scan | Tour engine | every placed visual | placed: a top-to-bottom mask reveal, in `styles/tour-engine.css` (D30) |

### When subagents are counted (D39)

Once, at the start of the copy step (brief 6.4 step 5), from the groups in view then. The Sections part reserves the final height of every heading and of both intro lines, so an empty heading does not shift the groups below it while Codex measures them or Claude types.

## The tour API (lib/tour.ts)

```ts
const { gate, current, seen, tourOn, animate, go, skip, replay, chooseTour } = useTour();
go(to: SectionId, { land?: string; from?: Element | null }): Promise<boolean>
```

`go` is the one transition: nav, phone menu, next buttons, search results (D5) and the "How it was built" link call it. It replaces a running transition, resolves true when `to` is built and any landing is in view, false when replaced. For the section already on screen it only scrolls to the landing, or the top, and does not rebuild (D29). The foundation's TourProvider switches instantly and moves focus to the new section; the Tour engine part replaces the internals and keeps the API. `animate` is false under reduced motion or after skip.

## Styles

`app/globals.css` holds the `@theme` tokens of brief section 4 (colours only these, the brief's breakpoints 600, 760, 900 and 1000 px, the type scale, radii, the panel shadow, the content inset and the 1280 px content width (the intro and Off the clock may be 1760 px wide, styles/sections.css, D54)), the base layer (white page, ink text, the 3 px violet focus ring, the violet selection tint, a reduced-motion guard) and one `@import` per part file, in this order: `styles/ui.css` (shared pieces), `sections.css`, `effects.css`, `recruiter-view.css`, `interactions.css`, `tour-engine.css` (last, so build states win). Part files use `@layer components`.

## Assets

`content/site.ts` `assets` lists every served image with its size; tests/unit/content.test.ts checks the files.

| File | From | Note |
| --- | --- | --- |
| public/assets/photo-bw.jpg | 1000311576.jpg | Unmodified |
| public/assets/portrait-colour.webp | assets-originals/portrait-colour-original.jpg | Cropped to photo-bw.jpg's framing with the black background made transparent; the particle portraits' photo (scripts/crop-portrait.mjs, D56) |
| public/assets/logos/claude.jpg, codex.jpg, gemini.jpg | 1000311575, 1000311574, 1000311573 | Unmodified, served unoptimized (D11) |
| public/assets/gallery/painting-01.jpg | 1000311596.jpg | Cropped to the canvas, 396 × 466 (scripts/crop-paintings.mjs) |
| public/assets/gallery/painting-02.jpg | 1000311597.jpg | Cropped to the canvas, 962 × 536 |
| public/assets/gallery/photo-01.jpg to photo-05.jpg | 1000311577 to 1000311581, in file-number order | Unmodified; all at most 1,568 px on the long side |
| public/assets/resume.pdf | `npm run resume:pdf` (scripts/resume-pdf/), from content/site.ts | One A4 page, tagged, Arial subsets; committed, and rebuilt when the résumé's text in site.ts changes, which tests/unit/recruiter-resume-pdf.test.ts enforces (D55) |
| assets-originals/ | the two uncropped painting photos and the colour portrait cut-out, the source of public/assets/portrait-colour.webp (D56) | Not served |

## Tests and scans

| Command | What it checks |
| --- | --- |
| `npm run test:unit` | content transcription, writing rules, banned list on all strings, asset files, registry, storage, the scanners themselves, the résumé PDF against content/site.ts (D55) |
| `npm run build` | type check and production build (NEXT_TELEMETRY_DISABLED=1, D45) |
| `npm run check:output` | banned topics and unknown numbers in the build, the source, README.md and docs/parts/ (D19, D44); the number scan leaves out the Open Graph and Twitter image tags' address, type and size and keeps their alt text, and a `.body` file holding a NUL byte (a prerendered image) is skipped and counted (D47); every PDF under public/ is decoded, its page text and all its other text (every string and name of its objects, XMP metadata, comments) scanned for banned topics and its page text for numbers, and a PDF with anything the reader does not read fails; its images are counted (D55); fails if the test-only driver is in the build (D28) |
| `npm run check:js` | first-load JS per route against the baseline (D2) |
| `npm run test:e2e` | Playwright on full Chromium against `next start` on the part's port; a console guard on every test; `console-settle.spec.ts` waits 5 s on each route and fails on any console message (D26); `meta.spec.ts` checks the Open Graph title (D27); `tap-targets.spec.ts` checks that every control's hit area is at least 44 px across at 360, 390, 768, 1024 and 1440 px (D53) |
| `npm run build:driver`, `npm run test:e2e:driver` | the driver build in `.next-e2e` and the `*.driver.spec.ts` specs against it, on the part's port + 100 (D28) |
| `npm test` | unit, build, check:output, check:js, e2e, in order |

## Security

The site is public, anonymous content, so it has no authentication. Local servers bind 127.0.0.1 only (D25). No secrets, no analytics, no external requests at runtime apart from the font, which next/font downloads at build time and serves from the site. The test-only driver exists only in the `.next-e2e` build, which nothing but `npm run test:e2e:driver` serves.

## Known limits

- The dog painting's canvas is only 396 px wide in the photo, so it looks soft in the lightbox on a 2× screen.
- The sky painting is landscape; portrait tiles show about its middle half.
- Lighthouse is for round 4, with the command in tasks.md (D43); this Mac is faster than a mid-range phone, so simulated throttling is generous (P14g).
