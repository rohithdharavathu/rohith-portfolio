# 01 · Product brief: Rohith Dharavathu portfolio

Read this whole file before planning. Copy and facts live in `02-CONTENT.md`; this file covers what to build, how it should look and move, and how to know you're done. `reference-demo.html` is a working single-file prototype of the design: open it in a browser, use it for look, timing and behaviour, and port its logic into the Next.js structure below. Where the demo and these two files differ, these files win.

---

## 1\. Product memo

**Who it's for.** Rohith Dharavathu is a data scientist at HDFC Bank in Bengaluru. He builds ML and LLM systems for the bank's WhatsApp banking, which reaches 10M+ people a month, and before that he built a multi-agent learning system at Trianz. He wants roles as an AI engineer, GenAI engineer or applied scientist. The site has two audiences with opposite needs:

1. **Recruiters and hiring managers.** They decide in under a minute and want facts: role, projects, numbers, contact, PDF. Anything between them and the résumé costs him.  
2. **Engineers, peers and LinkedIn visitors.** They will remember a site that shows how he works. The thing worth showing is that he builds with several AI agents and directs and checks their work.

**The product.** One site with two views behind a single welcome question:

- **Recruiter view (`/resume`):** a one-page web résumé in an editorial blue-on-white style, fast and plain, with a real PDF download.  
- **Tour view (`/`):** the full portfolio. After the intro types itself out, animated agent cursors for Claude, Codex and Gemini clear each page and build the next one, replaying the workflow he used to build the site. Claude splits the writing across several subagent cursors working in parallel.

**What the site must prove, in order:** he ships LLM systems at scale (QMon, PACE, NL-to-SQL); he measures results (the before-and-after numbers); he can direct multiple AI agents and check their work (the tour and "How this site was built"); he has taste and care (the design, the motion, the details).

**Risks and how the design handles them**

| Risk | Handling |
| :---- | :---- |
| The animation slows recruiters down | The welcome question sends them straight to `/resume`; links he sends in applications use `/resume` directly; the choice is remembered; "Skip the tour" is always visible. |
| Visitors think the agents run live | "How this site was built" says plainly that the tour is a replay. |
| Overclaiming in interviews | Content is fixed in `02-CONTENT.md`; nothing may be invented or upgraded. |
| HDFC colleagues read it as a job hunt | No "open to work" line, no notice period, no salary anywhere. |
| Logos used carelessly | Only the official files he supplies, unmodified; a neutral role icon until they exist. |

## 2\. MVP scope

**In the MVP**

1. Welcome dialog on first visit to `/`, with the choice remembered per browser.  
2. Recruiter view at `/resume`: full résumé, photo, PDF download, switch back to the tour.  
3. Tour view at `/` with five sections shown one at a time, in this order: Intro, Experience, Projects, Off the clock, About. About is the last section and holds the bio and education, the papers, "How this site was built" and "Get in touch".  
4. The agent animation for every transition between sections, as specified in section 6\.  
5. Particle portrait (intro and About), spiral gallery (Off the clock), animated charts (Experience).  
6. All 15 micro-interactions in section 8, mapped to the 20 UX laws in section 9\.  
7. Header: name, nav with gliding pill, expanding search, résumé menu, recruiter switch always visible at every width.  
8. Phone layouts for every section, keyboard support, reduced-motion mode.  
9. Deployed on Vercel at the existing URL, from a new GitHub repo.

**Not in the MVP. Do not build, stub or mention these**

- The chatbot. No chat button, panel, API route or placeholder. It will be added later as a separate piece of work.  
- Dark mode. The site is always white, even when the device is in dark mode.  
- A CMS, database, login, contact form, newsletter, blog, comments or analytics.  
- Extra pages or sections beyond the five listed, and any content beyond `02-CONTENT.md`.  
- The "Design notes" overlay from the demo. It was a review aid, not a product feature.  
- Skill bars, ratings, testimonials, stock photos, emoji, cookie banners.  
- Heavy 3D or animation libraries (three.js, GSAP, Lottie). Canvas 2D, CSS 3D and requestAnimationFrame are enough.

## 3\. Routes and flows

| Route | What it shows |
| :---- | :---- |
| `/` | Tour view. Shows the welcome dialog on a first visit with no saved choice. |
| `/?view=resume` | Redirects to `/resume`. |
| `/resume` | Recruiter view. Never shows the dialog. |
| `/rohith-dharavathu-resume.pdf` | The attached PDF. |

**First visit to `/`.** Dialog over a faint copy of the intro text. Focus starts on "Yes, I'm hiring". Esc picks the tour. The choice is saved in `localStorage` under `rd-view` (`resume` or `tour`); storage may fail, so wrap it in try/catch and fall back to asking every time.

**Returning visitor.** Saved `resume` goes to `/resume`; saved `tour` plays the intro without the dialog.

**Switching views.** The header switch, labelled "Recruiter view" ("Recruiter" under 600 px), is in the header of both views at every screen width. Toggling it animates (toggle squash), then goes to the other view after about 260 ms.

**Tour.** The order is fixed: Intro → Experience → Projects → Off the clock → About. The intro types itself; the visitor clicks "Show my experience"; the agents clear the intro and build Experience; the next button at the bottom of each section, the nav, search results and the résumé menu all trigger the same clear-and-build transition. Sections already seen build again at 0.6× duration. "Skip the tour" turns the agents off: every later transition is instant until "Hold to replay" restarts the tour from the intro. A link to a part of About (the "How it was built" link in Projects, a search result for a paper or for contact) builds About first, then scrolls to that part.

## 4\. Design system

Always white. Use these exact values.

| Token | Value | Use |
| :---- | :---- | :---- |
| bg | `#FFFFFF` | Page |
| ink | `#16163F` | Text, primary buttons, Rohith's cursor |
| muted | `#5C5B7A` | Secondary text |
| line | `#E4E3EE` | Hairline rules, borders |
| skeleton | `#EEEDF4` | Skeleton blocks |
| soft | `#F6F6FA` | Thumbnail grounds, search field |
| claude | `#5B3DF5` | Claude cursor, badges, selection tint (22% alpha) |
| codex | `#F2B21B`, dashed lines `#D99A00` | Codex cursor; text on amber is ink |
| gemini | `#0B8378` | Gemini cursor, thumbnail accents |
| blue | `#1A2DB8` | Recruiter view ink, "Yes, I'm hiring" button |
| rule | `rgba(26,45,184,0.3)` | Recruiter view grid lines |

- **Type:** Schibsted Grotesk (Google Fonts via `next/font`), weights 400, 500, 600, 700, 900\. Intro `clamp(34px, 4.9vw, 68px)`, weight 500, line-height 1.05, letter-spacing −0.028em. Section headings `clamp(32px, 4vw, 48px)`, 600\. Body 16–17px, line-height 1.5. Meta 14px muted. Recruiter name `clamp(40px, 8vw, 118px)`, 900, letter-spacing −0.045em.  
- **Shape:** buttons 8px radius, 48px tall minimum; pills and chips fully round; panels and menus 12px radius with shadow `0 18px 44px rgb(22 22 63 / .14)`; hairline rules between items instead of cards.  
- **Layout:** content inset `clamp(16px, 5vw, 80px)`; max content width 1280px; left-aligned; one big heading per screen; every section ends with a footer row (next button left, "Built by" strip right).  
- **Agent cursor:** an arrow pointer filled with the agent's colour and a white 1.6px outline; beside it a round logo badge (28px; subagents 22px) holding the official logo on white with a 2px ring in the agent's colour; below that a status bubble (white, 1px border in the agent's colour at 45%, 8px radius, 13px text, coloured dot before the text). Fallback badge until the logos exist: a solid circle in the agent's colour with a simple role icon (pen for Claude, layout grid for Codex, picture for Gemini). Never draw anything that imitates a brand's logo.  
- **Recruiter view:** white page, blue ink, 1px blue grid rules framing the page and splitting the columns, the giant name with a period, an oval "Résumé" tag and a solid blue cursor mark. Two columns: Experience, Projects and Research on the left; photo, About, Contact, Skills, Education and Off the clock on the right. They stack under 900px.

## 5\. Section layouts

| Section | Desktop | Phone |
| :---- | :---- | :---- |
| Intro | Two columns: text left (1.3fr), particle portrait right (0.7fr, 4:5). Button and caption, then the agent legend, then "Skip the tour". | Text, then button, legend and skip link, then the portrait (max 300px wide). |
| Experience | A timeline line on the left. HDFC header, QMon row, PACE row, Trianz header, Adaptive LMS row. Each row: text (420px) beside its figure. | Text above its figure. |
| Projects | Four rows split by hairlines: title and meta (280px) · description, stack and "How it works" · thumbnail 192×112. | Rows stack; the thumbnail goes full width. |
| Off the clock | Heading with intro line, spiral gallery (380–560px tall), caption with prev/next buttons. | Same, smaller tiles. |
| About | Top: bio in large text (21–27px, max 38ch) with the education box under it on the left (1.25fr), particle portrait on the right (0.75fr). Then, full width and one under the other, each with a sub-heading (`clamp(25px, 2.6vw, 34px)`, 600, 64px space above): Papers (year column 110px), How this site was built (lead, four columns with coloured top rules, four numbered steps), Get in touch (email with Copy, three links, closing line). Anchors `#papers`, `#how-built`, `#contact`. | One column: bio, education, then the portrait (max 260px); the four columns become two. |

## 6\. The agent tour (the signature feature)

Cast: **Codex** (amber) lays out, **Gemini** (teal) places visuals, **Claude** (violet) writes, alone or through 2 to 4 **Claude subagent** cursors. All agent elements live in one fixed overlay layer with `pointer-events: none` and `aria-hidden="true"`.

### 6.1 Movement

- Agents fly along a quadratic curve whose control point is offset from the straight line by 0.28 × the distance, perpendicular, with cubic ease-in-out.  
- **Velocity tilt:** rotate the cursor by `clamp(dx × 1.6, −18°, 18°)` per frame from the horizontal speed; settle to 0 on arrival.  
- Status bubbles flip to the cursor's left when it is within 230px of the right edge.  
- Durations below are the first visit; multiply by 0.6 for a section already seen.

### 6.2 Clearing the intro (about 1.5 s)

1. On "Show my experience", the button pulses (ring) and the three agents appear at its centre.  
2. Codex flies to the top-left of the intro text, then drags a dashed amber marquee to the bottom-right (700ms). Status: "Selecting the old page".  
3. Claude highlights line 2 in violet and deletes it from the end, four characters per 12ms. Status: "Deleting the intro".  
4. Gemini grabs the button and drags it 240px right and 90px down, rotating −7° and fading to 40% (700ms). Status: "Dragging the button away".  
5. The particle portrait scatters outward under gravity and fades.  
6. The section wipes away upward with a clip-path mask and a 4px blur (450ms).

### 6.3 Clearing any other section (about 1.2 s)

Codex marquee over the visible part of the section; Claude "Deleting it"; Gemini "Tidying the images"; the same mask wipe.

### 6.4 Building a section: layout first, then visuals, then words and numbers

Every section exposes three hooks so one engine can build any of them:

- `data-type` on the heading, which gets typed out;  
- `data-box` on each content group, which starts as a skeleton and gets a dashed layout box;  
- `data-img` on each visual (thumbnail, chart figure, gallery, portrait), which Gemini places.

Order:

1. **Skeletons.** All `data-box` groups render as skeletons: text becomes rounded `#EEEDF4` blocks with a slow pulse, visuals are hidden, chart bars sit at zero, and the heading is empty.  
2. **Layout (Codex).** For each group in view: fly to its top-left, draw a dashed amber box that reveals from top-left to bottom-right (clip-path, 550ms) while flying to its bottom-right. Claude and Gemini wait near the heading ("Waiting for the visuals", "Waiting for the layout").  
3. **Visuals (Gemini).** For each visual in view: fly to its centre, then reveal it with a top-to-bottom mask scan (750ms) while text around it is still skeleton. Chart frames appear with their bars still at zero. The gallery is built here, and on About the portrait forms here. Status: "Placing the visuals", then "Visuals placed".  
4. **Heading (Claude).** Type the heading at 34ms per character with a blinking caret; the cursor follows the caret.  
5. **Copy and numbers (Claude subagents).** With three or more groups in view, spawn `n = min(4, max(2, groups − 1))` smaller Claude cursors from the main Claude cursor. Status on the main cursor: "Splitting the copy across n subagents". Groups are dealt round-robin. Each subagent flies to its group, shows "Subagent k: <group title>", and fills it: the skeleton fades into text with a 500ms blur hand-off, and any chart bars inside grow to their values (800–900ms). When all are done, the subagents fly back into the main Claude cursor and disappear. With fewer than three groups, Claude fills them alone.  
6. **Dock.** Layout boxes fade out; the three agents fly into their logo badges in the section's "Built by" strip and fade away.

A first build takes about 6 to 9 seconds per section. Groups below the fold skip the animation and appear filled at the end.

### 6.5 Cancelling and speed

- Every sequence carries a run id. Starting a new transition increments it; anything awaiting with an old id stops, and any leftover overlays and subagent cursors are removed.  
- A transition already running is replaced, not queued.  
- Reduced motion (`prefers-reduced-motion: reduce`) or "Skip the tour": no cursors, no typing, no masks; sections switch instantly, charts show their final values, the portrait is drawn still.

### 6.6 Intro

The portrait forms first (particles converge from scattered positions over about 0.9 s). Then line 1 types, then line 2, at 34ms per character with 380ms pauses after full stops and 160ms after commas. The button and caption fade in, then the legend 180ms later. The button is not clickable until it is visible. The caret blinks three more times, then stops.

### 6.7 About (the end)

The portrait forms again at the top right as Gemini's visual, next to the bio, and the closing line "That's the tour. Thanks for watching it build." sits at the very bottom, after "Get in touch". About has no next button. This is the peak-end moment.

## 7\. Visual effects

### 7.1 Particle portrait

- Canvas 2D. Sample `photo-bw.jpg` cover-fitted onto a grid of about one cell per 4 CSS px. Keep a cell with probability `0.3 + 0.7k`, where `k = clamp((1 − luminance − 0.08) × 1.4, 0, 1)`. Cap at 5,200 particles on desktop and 2,600 below 760px.  
- Each particle springs to its target (stiffness 0.05, damping 0.84) with a ±0.5px idle wobble. The pointer pushes particles away within a 64px radius. Draw squares of `0.9 + 1.5k` px in ink at four alpha levels, sorted by level to batch fills.  
- Use device pixel ratio up to 2 and a ResizeObserver to resample. Stop the loop when the section is hidden or the tab is in the background. Reduced motion: draw the final image once, with no pointer effect.

### 7.2 Spiral gallery

- CSS 3D: a container with `perspective: 1100px` and a helix with `transform-style: preserve-3d`. For tile `i` at position `pos = i − t`: `translateY(pos × Y) rotateY(pos × 34°) translateZ(R)`, with `R = 300 / Y = 34` on desktop and `R = 150 / Y = 26` under 600px. Tile 170×221 (120×156 on phones), 10px radius.  
- Opacity `0.35 + 0.65 × cos(angle)` for tiles facing front and 0.18 for tiles facing away, which also turn grey; captions on the tile show only when it faces front.  
- Drag (pointer events, horizontal), wheel and arrow keys move `t`. Inertia: velocity × 0.92 per frame, then snap to the nearest tile. **Rubber band:** past either end, movement is resisted at 0.35× and springs back. **Velocity tilt:** tiles rotate `clamp(velocity × 60, −14°, 14°)` around Z while moving.  
- Tap the front tile to open it in a lightbox: **expand the same element** with a FLIP transform from the tile's rect to a centred 4:5.2 frame, dark backdrop, close on tap, close button or Esc, and shrink back to the tile.  
- Prev and next buttons are 52px circles. The caption under the gallery reads "Painting 2 of 5" and is announced in an `aria-live` region.

### 7.3 Charts (Experience)

Plain HTML bars with % widths, no chart library. Bars start at `scaleX(0)` and grow from the left when Claude's subagent fills the group. Every bar carries its value as text. PACE rows show a before bar in `#C9C8DA` and an after bar in ink on the same scale; the 10M–12M range shows as a solid bar to 10M with a lighter extension to 12M. The turnaround row is a time axis with a 24 h bar and a 2 h bar.

## 8\. Micro-interactions (all 15 are required)

| \# | Interaction | Where | Spec |
| :---- | :---- | :---- | :---- |
| 1 | Toggle squash | Recruiter switch | The knob scales to (1.45, 0.72), then (0.92, 1.08), then back over 320ms while sliding. |
| 2 | Hold to confirm | "Hold to replay" | A fill sweeps across the button over 900ms while held; releasing early drains it back. Works with Space or Enter held. A short tap shows a toast. |
| 3 | Magnetic button | "Show my experience" and every next button | Within 0.9 × the button size, the button moves toward the pointer by up to 12px × 10px. Fine pointers only; off under reduced motion; off while Gemini drags it. |
| 4 | Tab pill glide | Header nav | A soft pill behind the active item slides and resizes with spring easing (`cubic-bezier(.3,1.35,.5,1)`, 420ms). |
| 5 | Skeleton handoff | Every section build | Skeleton blocks blur and fade into real text (500ms). |
| 6 | Button to progress | Download PDF | The button widens into a rounded bar, fills over 1.1s with "Preparing PDF", shows "Ready", starts the real download, then returns to "Download PDF". |
| 7 | Origin-aware menu | Résumé menu and phone menu | The menu scales from 0.82 with its transform-origin set to the trigger's centre (220ms). |
| 8 | Search expand | Header search | The 44px icon button grows into a 280px field; the icon crossfades to a close icon; suggestions and results drop below. |
| 9 | Velocity tilt | Agent cursors, gallery tiles | See 6.1 and 7.2. |
| 10 | Pulse to confirm | "Copy email", "Show my experience" | An expanding ring in Claude violet (550ms). |
| 11 | Stage the focus | Welcome dialog, "How it works", search jumps | Dialog: blurred white backdrop. Open project: other projects fade to 40%. Search jump: the target item gets a 3px violet ring for 1.6s. |
| 12 | Expand the same element | "How it works" rows, gallery tiles | The row grows in place (`grid-template-rows: 0fr → 1fr`, 450ms) to show the steps; the gallery uses FLIP. |
| 13 | Crossfade icons with blur | Search, phone menu, Copy email | The outgoing icon blurs 6px and scales to 0.6 while the incoming one sharpens (250ms). |
| 14 | Rubber band past the edge | Gallery | See 7.2. |
| 15 | Reveal with masks | Headings, visuals, section exits | Clip-path wipes: headings left to right, visuals top to bottom, exits upward. |

## 9\. UX laws (all 20 must hold; note in the README where each lives)

| Law | Where it shows |
| :---- | :---- |
| Aesthetic-usability effect | Particle portrait, one accent per screen, careful type |
| Hick's law | Two choices in the welcome dialog; four nav items; five starter chips in search |
| Fitts's law | Big primary buttons, 52px gallery arrows, 44px minimum targets, magnetic buttons |
| Jakob's law | Name at top left goes home; nav on top; Esc closes; standard dialog and switch |
| Miller's law | Four nav items, four projects, five skill groups |
| Doherty threshold | Every input answers within 100ms; skeletons appear immediately |
| Law of proximity | Year beside paper, meta under title, stack under description |
| Law of similarity | One colour and one logo per agent everywhere |
| Law of common region | Project rows, résumé columns, dialog box |
| Visual hierarchy | One large heading per screen, then items, then numbers |
| Progressive disclosure | "How it works" opens inside each project |
| Recognition over recall | Search suggestions, the agent legend, gallery captions |
| Von Restorff effect | The single blue "Yes, I'm hiring" option; the single dark primary button per screen |
| Peak-end rule | Peak: agents building a page; end: the portrait and thank-you in About |
| Goal-gradient effect | Progress bar under the header and "Section n of 4, one to go" |
| Serial position effect | Experience first and About last in the nav; strongest project first |
| Tesler's law | Remembered choice, `/resume` links, skip, reduced motion handled by the site |
| Postel's law | Search accepts typos and synonyms; mouse, touch and keyboard all work |
| Occam's razor | No skill bars, no decoration that says nothing |
| Feedback | Agent status bubbles, pulses, toasts, progress states |

## 10\. Accessibility, performance and SEO

- Keyboard: everything reachable with Tab; visible focus ring (3px violet, 3px offset); Esc closes the dialog, menus, search and lightbox; arrow keys move the gallery.  
- Screen readers: the agent overlay is `aria-hidden`; each section is a landmark with a label; the gallery caption, toasts and copy states use `aria-live="polite"`; the switch uses `role="switch"` and `aria-checked`.  
- Contrast: 4.5:1 for all text, including muted text on white.  
- Reduced motion as in 6.5.  
- Performance: Lighthouse mobile scores for `/` and `/resume` of performance 90+, accessibility 95+, best practices 95+, SEO 95+. JavaScript under 150 KB gzipped excluding fonts. Images through `next/image`, gallery images lazy-loaded, the portrait photo preloaded on `/`.  
- SEO: metadata from `02-CONTENT.md`; Open Graph image made from the photo and name; `/resume` indexable; a sitemap with both routes.  
- No horizontal scroll at 360px. Test at 360, 390, 768, 1024, 1440 and 1920px.

## 11\. Technical approach

- Next.js (App Router, TypeScript, strict), Tailwind CSS with the tokens above in the theme, `next/font` for Schibsted Grotesk. Deploy on Vercel.  
- `/resume` is a server-rendered page. The tour is a client component tree under `/`.  
- Content lives in `content/site.ts`, typed, transcribed from `02-CONTENT.md`; components never hard-code copy.  
- Suggested structure:  
  - `app/page.tsx`, `app/resume/page.tsx`, `app/layout.tsx`  
  - `components/header/` (Nav with pill, Search, ResumeMenu, RecruiterSwitch, MobileMenu)  
  - `components/gate/WelcomeDialog.tsx`  
  - `components/sections/` (Intro, Experience, Projects, OffTheClock, About with its parts Papers, HowBuilt and Contact, SectionFooter)  
  - `components/tour/` (AgentLayer, agent.ts for fly/place/say, engine.ts for the clear and build orchestration and run ids, typing.ts, subagents.ts)  
  - `components/fx/` (ParticlePortrait, SpiralGallery, Lightbox, charts)  
  - `components/ui/` (MagneticButton, HoldButton, ProgressButton, CopyButton, Toast, LogoBadge)  
  - `lib/` (storage, search with synonyms and typo tolerance, reduced-motion hook)  
  - `public/assets/` as listed in `02-CONTENT.md` section 15  
- Tests: Playwright end-to-end for the dialog choices and persistence, `/resume` and `?view=resume`, a full tour run with no console errors, skip and replay, reduced motion, search jump, gallery keyboard use, and the switch at 360px. Add unit tests for the search matcher.

## 12\. When something is missing

| Missing | Do this |
| :---- | :---- |
| Official logos | Use the fallback role-icon badges from section 4\. |
| Photo | Draw the particle portrait from a neutral head-and-shoulders silhouette made on an offscreen canvas, and show a "Photo" slot in the recruiter view. |
| Gallery images | Show ten abstract gradient tiles labelled "Sample". |
| Résumé PDF | Keep the button with its progress animation and end on "PDF coming soon" instead of downloading. |
| Any fact | Leave it out. Never write a placeholder bracket on the page. List it in the final report. |

## 13\. Acceptance checklist: stop when every item passes

1. Every word and number on the site matches `02-CONTENT.md`. A script greps the built output for the banned topics in its section 2 and finds none.  
2. First visit to `/` shows the dialog; both choices work; the choice persists; `/resume` and `/?view=resume` never show it.  
3. The recruiter switch is visible in the header at 360, 390, 768, 1024 and 1440px in both views.  
4. The tour runs Intro → Experience → Projects → Off the clock → About, each build in the order layout → visuals → words and numbers, and with 2 to 4 Claude subagents on sections that have three or more groups.  
5. Nav, search, next buttons, skip and hold-to-replay all work mid-animation without leftover cursors, boxes or half-typed text.  
6. All 15 interactions and all 20 laws are present and listed in the README.  
7. Reduced motion and keyboard-only runs pass.  
8. Lighthouse targets met for `/` and `/resume` on mobile.  
9. No console errors or warnings on any route.  
10. Deployed to the Vercel URL, with the README covering setup, content editing, asset replacement and where each law and interaction lives.

When all ten pass, stop. Do not add features, polish further, or start the chatbot. Write the final report described in the prompt.