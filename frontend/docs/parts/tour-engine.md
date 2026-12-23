# README rows: Tour engine

Owned by the Tour engine part. The integrator copies these rows into the README tables at merge. Keep one row per item; set Status to "done" once the item works in the running site, and say in Notes how to see it.

## Interactions (brief section 8)

| # | Interaction | File | Status | Notes |
| --- | --- | --- | --- | --- |
| 5 | Skeleton handoff | styles/tour-engine.css | done | Choose the tour and press "Show my experience": each group is a pulsing block until a Claude cursor fills it, then it blurs and fades into its text over 500 ms. A chart Gemini has placed shows its caption, labels and values while its group is still a block (decision D31). |
| 9a | Velocity tilt, agent cursors | components/tour/agent.ts (the formula in components/tour/tilt.ts) | done | Watch any cursor in flight: it leans up to 18 degrees with its horizontal speed and settles upright on arrival. |
| 15 | Reveal with masks | styles/tour-engine.css | done | During a build every visual Gemini places is revealed top to bottom (750 ms, decision D30), the heading wipes in left to right as Claude types it, and on the next transition the section wipes away upward with a 4 px blur. |

## UX laws (brief section 9)

| Law | Where it shows (brief) | File | Status | Notes |
| --- | --- | --- | --- | --- |
| Doherty threshold | Every input answers within 100 ms; skeletons appear immediately | components/tour/TourProvider.tsx and components/tour/engine.ts (the agents appear at the control as it is pressed); styles/tour-engine.css (the next section arrives as skeletons) | done | Press a next button: the three cursors appear at the button at once, and the new section comes in as skeletons the moment the old one has wiped away. |
| Law of similarity | One colour and one logo per agent everywhere | components/tour/AgentLayer.tsx (cursors); components/ui/LogoBadge.tsx (one logo per agent); app/globals.css (one colour per agent) | done | Claude is always violet with its badge, Codex amber, Gemini teal: in the cursors, the bubbles' dots and borders, the legend and the "Built by" strip. |
| Peak-end rule | Peak: agents building a page; end: the portrait and thank-you in About | components/tour/engine.ts (peak: agents building a page); components/sections/About.tsx, components/sections/about/Contact.tsx and components/fx/ParticlePortrait.tsx (end: the portrait and thank-you in About) | done | The builds are the peak; About is built last, with its portrait placed by Gemini, and ends on the closing line. |
| Tesler's law | Remembered choice, /resume links, skip, reduced motion handled by the site | components/tour/TourProvider.tsx (skip, reduced motion handled by the site); lib/storage.ts and lib/gate.ts (remembered choice); components/interactions/gate/ViewLink.tsx (/resume links) | done | "Skip the tour" turns every later transition instant until "Hold to replay"; with reduced motion the engine never loads and every switch is instant. |
| Feedback | Agent status bubbles, pulses, toasts, progress states | components/tour/AgentLayer.tsx (status bubbles, written by components/tour/engine.ts); components/interactions/pulse.ts (pulses); components/ui/Toast.tsx (toasts); components/recruiter-view/progress-sequence.ts (progress states) | done | Each agent says what it does in its bubble, only in the brief's words ("Selecting the old page", "Splitting the copy across 3 subagents", "Subagent 2: QMon"); where the brief gives no words the bubble stays empty (decision D37). |

## Other README notes

- How the tour runs: `components/tour/TourProvider.tsx` implements `useTour()` and loads `components/tour/engine.ts` in its own chunk after the dialog choice, never under reduced motion. Every go, skip and replay takes a new run id; the running sequence stops at its next step and its cursors and boxes are removed. The engine only advances `lib/build-state.ts` and draws in `AgentLayer`.
- While the engine loads, the intro's lines, button, legend and portrait stay hidden, so the intro never shows in full and then vanishes; "Skip the tour" stays visible. If the engine chunk fails, or has not arrived after 4 s, nothing is hidden and transitions are instant.
- Subagents: with three or more groups in view when Claude starts the copy, n = min(4, max(2, groups - 1)) subagent cursors share the groups round-robin (decision D39). At 1440 x 900 with the first section shells that gave Experience 2, Projects 3, and Off the clock and About Claude alone; the counts follow the final layouts, and the test works them out from what it finds in view.
- A section already seen builds again at 0.6 times: AgentLayer's `data-pace` drives the CSS durations through `--tour-pace`, and the engine scales its flights and waits.
- Tests: `tests/e2e/tour-build.spec.ts` (checklist item 4), `tour-interrupt.spec.ts` (item 5, with the search and phone-menu cases), `tour-skip.spec.ts`, `tour-intro.spec.ts`, `tour-phone.spec.ts`, `tour-reduced-motion.spec.ts`, and `tests/unit/tour-motion.test.ts`.
