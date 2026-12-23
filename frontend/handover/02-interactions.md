# Handover 02: Interactions

Written Tue 22 Dec 2026, about 04:23 IST, in the worktree `../rohith-portfolio-interactions` on branch `interactions`. Paths are relative to the repo.

**Last code commit:** `23777fe` ("Mark the interactions and laws done in the part's README rows"), the parent of the commit that adds this file. The branch is 8 commits past `77f8ff1`, then this one, all with the repo-local identity "Portfolio build". Nothing was pushed; there is no remote.

**Files the branch changes (25, all the part's own):** `components/interactions/` (CopyButton.tsx, CrossfadeIcon.tsx new, Expand.tsx, HoldButton.tsx, RecruiterSwitch.tsx, magnet.ts, pulse.ts, search-match.ts new, gate/WelcomeDialog.tsx, header/Header.tsx, header/JumpRing.tsx new, header/Menu.tsx new, header/Nav.tsx, header/PhoneMenu.tsx, header/ProgressBar.tsx, header/ResumeMenu.tsx, header/SearchButton.tsx), `styles/interactions.css`, `docs/parts/interactions.md`, `tests/e2e/gate.spec.ts`, `tests/e2e/switch.spec.ts`, `tests/e2e/interactions-header.spec.ts` new, `tests/e2e/interactions-controls.spec.ts` new, `tests/e2e/interactions-helpers.ts` new, `tests/unit/search-match.test.ts` new. With this file, 26. `content/parts/interactions.ts` is unchanged: every string comes from `content/site.ts`. `components/interactions/gate/ViewLink.tsx` is unchanged, so `prefetch={false}` stays (I7, D26).

| Commit | What it adds |
| --- | --- |
| `962a7d9` | The search matcher and its unit tests |
| `95809e4` | The icon crossfade, the pulse and the magnet |
| `99c8429` | The origin-aware menu, used by the résumé and phone menus |
| `60b5edf` | The header search and the jump ring |
| `c0a499a` | The nav pill glide, the switch squash, the hold fill, the Copy email icon; comments naming the laws |
| `7399579` | `styles/interactions.css` for all of the above, and the header and main hidden behind the dialog |
| `538bc6e` | The end-to-end specs |
| `23777fe` | The README rows |

## 1. What was built, task by task

| Task | Built | Where |
| --- | --- | --- |
| I1 nav pill (4) | A soft pill behind the current nav item slides and resizes to it, cubic-bezier(.3, 1.35, .5, 1) over 420 ms; measured again when the nav changes size (font load, the nav reappearing at 1000 px); hidden on the intro | header/Nav.tsx |
| I1 search (8, 13) | From 760 px the 44 px button grows to the left into a 280 px field over what sits there (the nav does not move), and its icon crossfades to a close icon. Under 760 px the field and results drop below the header in one sheet, so the name stays readable and the switch stays in view (REQ-3.1). Empty: "Try one of these" and the five chips. Results: at most six, each a button named by its entry title, with its section as the description. "Nothing matches yet ..." in a polite status line. Enter picks the first result; the arrows move between the field and the list; Esc, the button, a click or focus elsewhere closes it, and Esc returns focus to the button | header/SearchButton.tsx |
| I1 matcher | Folds case and accents ("resume" finds "résumé"); synonyms from `site.search` (groups both ways, pairs one way, typos forgiven in them too); one wrong, missing or extra letter in typed words of four letters or more; a typed word also matches the start of a longer word (short words only while they are the last one typed); titles weigh more than keywords, keywords more than the section label; one matching word is enough; ties keep index order. The résumé entry answers "cv" and "résumé" (D13) | search-match.ts |
| I1 jump (11, D38, D29) | A result calls `go(section, { land, from })` every time; for the section on screen that only scrolls (D29). Once it resolves true, a project row gets `rd:expand` and the target gets the ring: a fixed overlay 6 px outside the target's rectangle with a 3 px violet ring, following it each frame for 1.6 s and fading over the last 0.6 s (solid for all 1.6 s under reduced motion). Nothing is written into section markup. The résumé result saves `resume` and opens /resume | header/JumpRing.tsx, header/SearchButton.tsx |
| I1 résumé menu (7) | "Open the recruiter view" and "Download PDF" save `resume` (as the switch and ViewLink do, D15) and open `/resume` or `/resume#download`; "Copy link to the recruiter view" copies `recruiterLink(location.origin)` and shows "Link copied", or `site.selfWritten.copyLinkFailed` when the clipboard refuses. These items do not run the transition (D8) | header/ResumeMenu.tsx |
| I1 phone menu (7, 13) | The "Menu" button opens Experience, Projects, Off the clock, About, a separator, then the three résumé items; its icon crossfades to a close icon; section items call `go(section, { from: button })` (D8) | header/PhoneMenu.tsx |
| I1 menus | A standard menu button: Enter, Space or the down arrow opens on the first item, the up arrow on the last; the arrows (wrapping), Home and End move; Esc closes and returns focus; Tab or a click elsewhere closes; choosing an item closes, returns focus, then runs it. It opens under its button, inside the window, and scales from 0.82 over 220 ms with its transform origin on the button's centre | header/Menu.tsx |
| I1 progress bar | Fills a quarter per section in `seen`, easing over 0.6 s | header/ProgressBar.tsx |
| I2 squash (1) | The knob squashes to (1.45, 0.72), then (0.92, 1.08), and back over 320 ms while it slides; the view changes 260 ms after the toggle. The switch's hit area is 44 px tall around its 30 px track | RecruiterSwitch.tsx |
| I3 hold (2) | The violet fill sweeps across in 900 ms while held by mouse, finger, pen, Space or Enter, and drains back in up to 250 ms when let go early. A short tap or key press calls `onShortTap` (the toast). The sweep is drawn per frame, so it keeps its timing under reduced motion, where the site's guard would otherwise jump it to full at once | HoldButton.tsx |
| I4 magnet (3) | Within 0.9 × the button's larger side from its centre, the inner button leans toward the pointer by 0.22 and 0.3 of the distance, capped at 12 px and 10 px, with `translate` only; mouse and pen on a hover-capable device; off under reduced motion, on disabled or hidden buttons, and while `magnet` is false (D10). One shared listener measures the buttons once per frame | magnet.ts |
| I4 pulse (10) | An expanding violet ring over 550 ms, restarted on a second click; the attribute that starts it is cleared when it ends, is cancelled, or never starts because the click hid the button | pulse.ts |
| I5 rows (12a, 11) | "How it works" grows its row in place (grid rows 0fr to 1fr, 450 ms) and turns its chevron; a closed panel is inert and hidden once it has shrunk; one row open at a time; the others fade to 40% | Expand.tsx (unchanged logic), styles/interactions.css |
| I5 dialog (11) | While `html[data-gate='ask']` is set, the header and main are hidden, so only the faint copy shows behind the dialog | styles/interactions.css |
| I6 Copy email (10, 13) | On success the copy icon crossfades into a teal check mark and the ring pulses; the label changes to "Copied" for 2.2 s; a refused clipboard shows `site.messages.copyFailed` | CopyButton.tsx |
| I7 | `prefetch={false}` kept on ViewLink | gate/ViewLink.tsx (unchanged) |
| I8 | Unit tests for the matcher; gate.spec.ts and switch.spec.ts extended and green; header and controls specs by mouse and keyboard, with and without reduced motion | tests/ |
| I9 | README rows for 1, 2, 3, 4, 7, 8, 10, 11, 12a and 13 and the nine laws, every file listed (D41), all marked done | docs/parts/interactions.md |

Landings stop below the sticky header: `html:has(.site-header) { scroll-padding-top: 89px }` (the 73 px header plus 16 px) in styles/interactions.css. This also helps the tour engine's own `scrollIntoView` calls on "/".

## 2. Commands and results

Run in this worktree on the code at `23777fe`, one at a time, Playwright at 2 workers (playwright.config.ts), no server left running.

| Command | Result (IST) |
| --- | --- |
| `npm run lint` | 0 problems (04:19) |
| `npm run typecheck` | 0 errors (04:19) |
| `npm run test:unit` | 58 passed in 4 files: the foundation's 35 and 23 in tests/unit/search-match.test.ts (04:19) |
| `npm run build` | passed; 6 static routes: `/`, `/_not-found`, `/icon.svg`, `/resume`, `/robots.txt`, `/sitemap.xml` (04:20) |
| `npm run check:output` | passed: 122 files scanned (44 built, 78 source and docs), public file names checked, 48 distinct numbers on 2 pages all in 02-CONTENT.md, no test driver in the build (04:20) |
| `npm run check:js` | passed (section 3) |
| `npm run test:e2e` | 75 passed in 32.4 s, 04:20:12 to 04:20:45: 69 in chromium, 6 in reduced-motion, 0 in tour (no tour specs here yet) |
| `npm run build:driver && npm run test:e2e:driver` | 1 passed (the foundation's build-driver spec; this part has no driver specs) (04:21) |
| `npm run build`, then `npm run check:output` again | passed, same counts (04:21) |

End-to-end tests per file in that run:

| Spec | chromium | reduced-motion |
| --- | --- | --- |
| gate.spec.ts (2 added: header and main hidden while it asks; two choices and keyboard) | 10 | 1 |
| switch.spec.ts (3 added: squash, 44 px hit area, keyboard) | 17 | 0 |
| interactions-header.spec.ts (new) | 25 | 2 |
| interactions-controls.spec.ts (new) | 11 | 3 |
| contract.spec.ts, console-settle.spec.ts, meta.spec.ts (other owners) | 2, 3, 1 | 0 |

The unit tests cover "résumé" and "resume", "cv", one-letter typos (and none for words under four letters or with two wrong letters), the synonym groups both ways, the one-way pairs, every starter chip, ranking, section labels and the six-result limit.

## 3. check:js

gzip level 6, the noModule polyfill left out, against the 136,735 B baseline:

| Route | Scripts | Gzipped total | Site's own share | Limit | Before this part (handover/01b) |
| --- | --- | --- | --- | --- | --- |
| `/` | 8 | 167,821 B (163.9 KiB) | 31,086 B (30.4 KiB) | 150,000 B, within | 26,765 B |
| `/resume` | 7 | 154,289 B (150.7 KiB) | 17,554 B (17.1 KiB) | 150,000 B, within | 17,226 B |

The part adds 4,321 B on `/` and 328 B on `/resume` (the squash in the switch).

## 4. README rows

In `docs/parts/interactions.md`, all marked done with how to see each one. Against the current `README.md` tables, the rows add:

- Interaction 7 now exists at `components/interactions/header/Menu.tsx`, used by header/ResumeMenu.tsx and header/PhoneMenu.tsx.
- Interaction 11 lists `components/interactions/header/JumpRing.tsx` beside `styles/interactions.css`.
- Interactions 1 and 10 name their keyframes in `styles/interactions.css`; 8 names `components/interactions/search-match.ts`.
- Fitts's law adds `styles/interactions.css` (44 px nav links, chips, results, menu items, "How it works" and the switch's hit area).
- Hick's law notes the six-result limit; the other laws keep the files tasks.md lists.

## 5. Requests to the integrator

None blocks this part's checks, so none was raised as a question.

1. At merge, copy the rows of `docs/parts/interactions.md` into the README tables, with the additions in section 4.
2. `site.selfWritten.closeSearch` ("Close search") and `site.selfWritten.closeMenu` ("Close menu") in `content/site.ts` are unused: D33 fixes the names "Search my work" and "Menu", so the buttons keep them while open and `aria-expanded` carries the state. Keep them or drop them.
3. The search and phone-menu cases of `tests/e2e/tour-interrupt.spec.ts` can be turned on once both branches are on main: the names match D33 (checked here by `interactions-header.spec.ts`).
4. For the tour-engine merge: this part's specs turn the tour off first with "Skip the tour" (`tests/e2e/interactions-helpers.ts`), relying on D24 (skip on the intro goes on to Experience), on transitions being instant after skip, and on `data-phase="final"` once a section has settled; they then wait up to 2 s for focus to move to the new section before using the keyboard. If the engine changes any of these, those specs need the same change.

## 6. Choices made inside the part

- Under 760 px the search drops below the header instead of growing in the row: a 280 px field plus the name and the switch does not fit at 360 px, and REQ-3.1 keeps the switch in view. From 760 px it grows to the left over what sits there, so the nav does not move; in screenshots at 1024 px the open field covered the last two nav items until it closed, and at 1440 px it fitted beside them.
- The menus render inside the header with no portal, so the tab order runs from each menu button into its items. Only the jump ring, which is never focused, is portalled to the end of the body.
- A short key press on "Hold to replay" shows the same toast as a short tap, so keyboard users get the same hint.
- The ring sits 6 px outside the target so it does not touch the text.
- The matcher also reads each entry's section label, so "projects" or "papers" list those entries; 02-CONTENT.md section 14 gives the section as part of each index line.

## 7. Could not check

- The real tour engine: this worktree has the instant stub, so search jumps, the phone menu and the pulse on "Show my experience" were seen only with instant transitions. That pulse was checked as started and cleared; the ring itself was seen on Copy email.
- Touch devices, Safari and Firefox: only Chromium with a mouse and a keyboard was run. Touch paths (hold with a finger, magnet off for touch) are in the code, untested.
- Screen readers: roles, names, descriptions and focus were checked through Playwright; no screen reader was run.
- Lighthouse: round 4, by the plan.

What I skipped or did not check: the items in section 7; the risk is in the tour-engine merge, where search results ring only after the build finishes, and where this part's specs depend on the skip behaviour in request 4.
