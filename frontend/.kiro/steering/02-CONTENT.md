# 02 · Content: every word, number and link on the site

This file is the single source of truth for copy and facts. Use the text exactly as written. If something here conflicts with `reference-demo.html` or with your own idea of better wording, this file wins. Never add a fact, number, employer, tool, date or link that is not in this file. If a slot has no content here, use the fallback named in `01-PRODUCT-BRIEF.md` and list it in your final report.

Writing rules for any text you must write yourself (alt text, aria labels, error states): plain sentences, first person where the site speaks as Rohith, sentence case, no em dashes, no exclamation marks, no "not X but Y" constructions, no lists of three for effect, no slogans.

---

## 1. Who the site is about

- **Name:** Rohith Dharavathu
- **Role:** Data Scientist, Digital Journeys & WhatsApp Banking, HDFC Bank, Bengaluru, India
- **At HDFC since:** January 2026
- **Before:** Software Product Engineer, AI/ML, Trianz, Bengaluru, September 2024 to December 2025
- **Education:** B.Tech, Computer Science and Engineering (AI), Amrita Vishwa Vidyapeetham, 2024
- **Email (the only contact address shown):** rohith.dharavathu.112@gmail.com
- **LinkedIn:** https://www.linkedin.com/in/rohith-dharavathu
- **GitHub:** https://github.com/rohithdharavathu
- **Live URL after launch:** https://rohith-portfolio-seven.vercel.app

## 2. Never say these things anywhere on the site, in metadata, alt text or code comments

- Anything about UDIR or "uncertainty-driven iterative retrieval".
- Anything about a patent or patent application.
- That Rohith is open to new roles, looking for a job, his notice period, salary or expected pay.
- A phone number.
- That any project is "fine-tuned".
- That the NL-to-SQL agent is in production. It is a proof of concept.
- Any number, result or customer count not written in this file.

## 3. Page title and metadata

- `<title>` for `/`: Rohith Dharavathu · LLM systems at HDFC Bank
- `<title>` for `/resume`: Rohith Dharavathu · Résumé
- Meta description: Data scientist at HDFC Bank building ML and LLM systems for WhatsApp banking, which reaches 10M+ people a month. Experience, projects, research and a one-page résumé.
- Open Graph title: Rohith Dharavathu
- Open Graph description: same as the meta description.

## 4. Welcome dialog (first visit to `/`)

- Heading: **Hi. Are you here to hire?**
- Line under it: Pick one and I'll show you the version that suits you.
- Option 1 (blue, primary): **Yes, I'm hiring** · small line: My résumé on one page, with a PDF
- Option 2 (outlined): **No, just looking around** · small line: Watch AI agents build the site
- Footer line: You can switch at any time from the top of the page.

## 5. Header (both views)

- Name at left: Rohith Dharavathu (on phones under 600 px: Rohith). Clicking it goes to the intro.
- Nav (tour view, desktop): Experience · Projects · Off the clock · About
- Search button: aria label "Search my work". Placeholder: Search my work. Empty state label: Try one of these. Starter chips: RAG · evaluation · agents · LangGraph · paintings. No results: Nothing matches yet. Try a tool or topic, like RAG or Databricks.
- Résumé menu (desktop): Open the recruiter view · Copy link to the recruiter view · Download PDF
- Switch label: Recruiter view (on phones: Recruiter). Always visible in the header, at every width, in both views.
- Phone menu: Experience, Projects, Off the clock, About, then the three résumé items.

## 6. Intro (hero)

- Line 1: Hi, I'm Rohith.
- Line 2: I build ML and LLM systems for HDFC Bank's WhatsApp banking, used by 10M+ people every month.
- Button: Show my experience
- Caption next to the button: The AI agents I built this site with will put the next page together.
- Agent legend, logo then text:
  - Claude logo · writes the copy, with subagents
  - Codex logo · builds the layout
  - Gemini logo · makes the images
- Link under it: Skip the tour
- Particle portrait made from Rohith's black-and-white photo. No caption once the photo exists.

## 7. Experience

Heading: **Experience**

### 7.1 HDFC Bank
- Header line: **HDFC Bank** · Data Scientist, Digital Journeys & WhatsApp Banking · Jan 2026 to now. WhatsApp banking reaches 10M+ people a month.

#### QMon
- Description: An LLM judge on Qwen 3.5 that reads each complaint, query or request (CQR) closure with its customer conversation and labels it adequate, inadequate or inconclusive.
- Stack line: Qwen 3.5, context engineering, batch scoring
- Figure caption: What changed with QMon
- Figure rows (draw each as a label, a value and a simple proportional bar; no invented baselines):
  - Inadequate closures the old rule-based checks let through: about 40%. Note under it: staff had learned how to get past the rules; QMon now flags these.
  - Inconclusive cases sent to manual or rule-based review: about 15% of volume
  - Resolution turnaround: down 2%
  - CQS closures: up 17%

#### PACE
- Description: An automated WhatsApp targeting platform. It picks the customer cohorts, applies the filters, builds the API payload for Axiom, which sends the messages through Sprinklr, and schedules each segment by its past interaction rate. It runs with no manual steps.
- Stack line: Python, PySpark, SQL, Databricks (data lake and lakehouse), Axiom, Sprinklr
- Figure caption: Before and after PACE
- Figure rows, each as a before bar and an after bar on the same scale:
  - WhatsApp monthly active users: 9.2M before, 10M to 12M after. Draw the after bar from 10M with a lighter extension to 12M.
  - Interaction rate: 7% before, 11% after
  - Retention: 36% before, 44% after
  - Contextual segments: 10 of 40 before, 22 of 50 after. Show as the share of segments (bar width = 10/40 and 22/50) with the "10 of 40" and "22 of 50" labels.
  - Time to target after the data refresh: next day (T+1) before, 2 hours after. Draw as 24 h against 2 h on one time axis.

### 7.2 Trianz
- Header line: **Trianz** · Software Product Engineer, AI/ML · Sep 2024 to Dec 2025

#### Adaptive LMS
- Description: A closed-loop multi-agent system: a planner, a retriever and an assessor track each learner's level and pick what they study next. It was named the top internal AI innovation at Trianz.
- Stack line: LangChain, AWS ECS, Azure DevOps
- Figure caption: Time to finish a course
- Figure: two bars. Before = 100% width. With Adaptive LMS = 65% width, labelled 35% shorter.

Button at the bottom: Show my projects

## 8. Projects

Heading: **Projects**

### 8.1 NL-to-SQL agent
- Meta: HDFC Bank, proof of concept
- Description: Ask a question in plain English and get SQL that runs on Databricks. Claude plans the query from a library of verified SQL blocks and a fixed composer assembles it; a person can step in at checkpoints before it runs.
- Stack line: LangGraph, ChromaDB, Claude Haiku and Sonnet, MCP gateway with 263 tools
- "How it works" steps: Question in plain English → Claude Haiku rewrites it → Claude Sonnet plans from verified SQL blocks → Fixed composer builds the query → Human checkpoint → Runs on Databricks
- Thumbnail (draw as SVG): a speech bubble, arrow, three stacked blocks with teal check marks, arrow, a small table with a teal header row.

### 8.2 PaperQA2 eval harness
- Meta: In progress
- Description: Tests PaperQA2, an open-source research assistant, on 10 open-access papers about RAG and LLM evaluation. Code checks and a Claude judge score each answer against 30 questions I label by hand, for correctness, citations and refusals, and every failure is traced to the first of six stages where the evidence was lost.
- Stack line: PaperQA2, Langfuse, Claude as judge, Python, McNemar A/B test
- "How it works" steps: 30 hand-labelled questions, 10 held back → Run PaperQA2 unchanged → Code checks and a Claude judge score each answer → The judge is checked against my labels → Trace six stages in Langfuse → Name the first stage that lost the evidence → A/B test 20 passages against 10
- Thumbnail: six horizontal bars of falling length with dots at left; the third bar teal with a small cross beside it.

### 8.3 Job Ops
- Meta: Personal tool
- Description: My job-search pipeline. Every morning a GitHub Actions run searches seven queries across job sources, keeps the roles that pass my filters, scores them against my profile and shows the best matches first on a Next.js site.
- Stack line: GitHub Actions, JSearch, SerpApi, Adzuna, Jooble, Next.js on Vercel, Hugging Face Spaces
- "How it works" steps: Daily run at 7 queries → Sources: Himalayas, YC, company career pages, and JSearch for LinkedIn, Naukri and Glassdoor; plus SerpApi (Google Jobs), Adzuna and Jooble → A source that fails or hits its cap is skipped and retried next run → Filter, then score each role against my profile → Best match first on the site → Chat search runs on a Hugging Face Space and is checked against a golden dataset
- Thumbnail: three kanban columns of small cards, one teal card moving between columns with a dashed trail.

### 8.4 This portfolio
- Meta: How it was built (a link that opens About and scrolls to its "How this site was built" part)
- Description: The site you're on. Claude subagents wrote the copy, Codex built the layout and Gemini made the images, which is the workflow the tour replays.
- Stack line: Next.js, Tailwind CSS, Vercel
- "How it works" steps: I write a short brief → Codex lays out the page → Gemini adds the visuals → Claude subagents write in parallel → I review and edit by hand → It ships
- Thumbnail: a small white page with two text lines and a dark button, and three small cursors in violet, amber and teal.

Button at the bottom: Show my paintings and photos

## 9. Off the clock

- Heading: **Off the clock**
- Line beside it: I paint, and I take photographs.
- Spiral gallery of the attached images. Paintings first, then photographs.
- Caption under the gallery: "Painting 2 of 5" or "Photograph 3 of 4", built from the counts of attached files. No titles, places or years.

Button at the bottom: About me

## 10. About

The last section of the tour. It has four parts, one under the other: bio and education, papers, how this site was built, and get in touch. Each part after the first has its own sub-heading.

Heading: **About**

### 10.1 Bio and education (top of the section)
- Bio (large text, left column): I'm a data scientist in Bengaluru. At HDFC Bank I build the ML and LLM systems behind WhatsApp banking. Before that, at Trianz, I built a multi-agent learning platform. I post notes on what I build on LinkedIn.
- Education box under the bio, small label "Education": B.Tech, Computer Science and Engineering (AI) · Amrita Vishwa Vidyapeetham, 2024
- Right column: the particle portrait forms again from the same photo as the intro. On phones it sits below the education box.

### 10.2 Papers
- Sub-heading: **Papers** (anchor `#papers`)
  - 2024 · Detection of Mental Illness from Social Media Text · IEEE ICCCNT 2024, IIT Mandi
  - 2023 · An Empirical Comparative Study of ML Algorithms for Telugu News Classification · ICACECS 2023, Atlantis Press (part of Springer Nature)
  - 2023 · A Comparative Study of TTS Models and Vocoder Combinations for High-Quality Synthesized Speech · IEEE ICECA 2023
- No paper links yet: show titles and venues without links.

### 10.3 How this site was built

- Sub-heading: **How this site was built** (anchor `#how-built`; the "How it was built" link in Projects scrolls here)
- Lead: The tour is a replay of how I built this site; the agents aren't working live while you watch. Claude subagents, Codex and Gemini did the drafting, and I wrote the brief and checked every fact before it shipped.
- Four columns, each with a logo badge (no name text on the badge) and a coloured top rule:
  - Claude logo · **Wrote the copy** · Split each section across subagents that drafted in parallel from my résumé and GitHub notes.
  - Codex logo · **Built the layout** · Turned each section's design into front-end code and fixed what broke.
  - Gemini logo · **Made the images** · Drew the project thumbnails and the small illustrations.
  - "RD" ink badge · **Directed and checked** · Wrote the brief, chose between options, and checked every fact and number.
- Steps label: How each section got made
- Steps: 1 I write a short brief · 2 Codex lays out the page, Gemini adds the visuals, then Claude subagents write in parallel · 3 I review and edit by hand · 4 It ships, and the tour replays it

### 10.4 Get in touch

- Sub-heading: **Get in touch** (anchor `#contact`)
- Line: Email is the quickest way to reach me.
- Email shown large: rohith.dharavathu.112@gmail.com, with a button "Copy email" that changes to "Copied".
- Three links:
  - LinkedIn · in/rohith-dharavathu · Where I post build notes
  - GitHub · rohithdharavathu · Code for the projects
  - Résumé · Recruiter view · One page, with a PDF
- Closing line: That's the tour. Thanks for watching it build.

No button at the bottom: About is the end of the tour. The footer strip (section 11) still shows.

## 11. Footer strip on every section after the intro

- "Built by" followed by the three logo badges, no names.
- Progress text: Section 1 of 4 on Experience, up to Section 4 of 4 on About (on section 3 add ", one to go").
- Button: Hold to replay. A short tap shows the toast: Keep holding to replay the tour

## 12. Recruiter view (`/resume`)

- Top bar: Recruiter view [switch] · Switch to the full site · Download PDF
- Big name: **Rohith Dharavathu.** with an oval "Résumé" tag and a blue cursor mark.
- Experience
  - **Data Scientist, HDFC Bank** · Digital Journeys & WhatsApp Banking. Jan 2026 to present, Bengaluru
    - Built QMon, an LLM judge on Qwen 3.5 that labels complaint, query and request closures as adequate, inadequate or inconclusive. It flags the roughly 40% of closures that were inadequate under the old rule-based checks and sends the 15% it can't call to manual review; resolution turnaround fell 2% and CQS closures rose 17%.
    - Built PACE, a Python and PySpark platform that picks WhatsApp cohorts, applies the filters, builds the API payload for Axiom and Sprinklr, and schedules each segment by its past interaction rate, with no manual steps. Monthly active users went from 9.2M to 10M–12M, interaction rate from 7% to 11% and retention from 36% to 44%; targeting now goes out 2 hours after the data refresh instead of the next day.
  - **Software Product Engineer, AI/ML, Trianz** · Sep 2024 to Dec 2025, Bengaluru
    - Architected Adaptive LMS, a closed-loop multi-agent system (planner, retriever, assessor) on LangChain, deployed on AWS ECS with Azure DevOps CI/CD.
    - Built agentic RAG over learner proficiency data: it updates a knowledge graph and routes each learner to the next piece of content, which cut course-completion cycles by 35%.
    - Recognised as the top internal AI innovation across the engineering org.
- Projects (four short entries)
  - **NL-to-SQL agent** · HDFC Bank, proof of concept · Plain-English questions to SQL on Databricks. LangGraph, verified SQL blocks in ChromaDB, Claude Haiku and Sonnet, an MCP gateway with 263 tools, and human checkpoints.
  - **PaperQA2 eval harness** · In progress · Tests PaperQA2 on 10 papers with 30 hand-labelled questions, traces six stages in Langfuse to find where each wrong answer lost its evidence, and A/B tests retrieval depth.
  - **Job Ops** · Personal tool · A daily GitHub Actions pipeline that searches job sources, filters and scores roles against my profile, and shows the best matches first on a Next.js site.
  - **This portfolio** · Live · Built with Claude subagents, Codex and Gemini; the tour on the full site replays how.
- Research: the three papers from section 10.2, title in bold, then venue.
- Side column: photo (black and white) · About: I build ML and LLM systems that run in production. At HDFC Bank I work on WhatsApp banking, which reaches 10M+ people a month. · Contact: email, LinkedIn, GitHub, Bengaluru, India · Skills (five groups, see below) · Education · Off the clock: Painting and photography.
- Skills
  - Agents: LangGraph, LangChain, MCP, Claude API, Qwen
  - Retrieval: pgvector, ChromaDB, BM25, knowledge graphs
  - Evaluation: LLM-as-judge, golden sets, Langfuse, A/B tests
  - Data: Python, PySpark, SQL, Databricks
  - Shipping: AWS ECS, Azure DevOps, FastAPI, GitHub Actions, Vercel, Railway
- Footer: Prefer the long version? Take the tour

## 13. Small messages (toasts and states)

- Link copied
- Couldn't copy here. The address is shown above.
- Keep holding to replay the tour
- Tour off. Hold to replay turns it back on.
- Download button states: Download PDF → Preparing PDF → Ready (then the real file downloads) → back to Download PDF

## 14. Search index (title · section · extra keywords)

- NL-to-SQL agent · Projects · nl sql text-to-sql databricks langgraph chromadb claude haiku sonnet mcp query agents hdfc
- PaperQA2 eval harness · Projects · evaluation eval golden set langfuse tracing mcnemar ab test paperqa rag judge
- Job Ops · Projects · job search pipeline github actions jsearch serpapi adzuna jooble scoring hugging face
- This portfolio · Projects · portfolio site agents claude codex gemini next.js
- QMon · Experience · qmon llm judge qwen quality closures complaints cqr evaluation hdfc
- PACE · Experience · pace whatsapp targeting cohorts pyspark databricks axiom sprinklr retention interaction hdfc
- Adaptive LMS · Experience · lms trianz multi agent langchain aws learning rag knowledge graph
- Three paper titles · About (Papers) · paper ieee springer atlantis nlp classification speech tts vocoder
- Paintings and photographs · Off the clock · painting photography art photos gallery hobbies
- Contact · About (Get in touch) · email contact hire linkedin github reach
- How this site was built · About · how built made agents claude codex gemini workflow subagents
- Education · About · education btech degree amrita university college
- About me · About · about bio background bengaluru

Synonyms the search must accept: rag ↔ retrieval, eval ↔ evaluation, agent ↔ agents ↔ agentic, sql ↔ text2sql, hire → contact, cv → résumé, art → painting. Accept one-letter typos in words of four letters or more.

## 15. Assets (attached by Rohith; copy into `/public/assets/` with these names)

- `photo-bw.jpg`: black-and-white portrait. Used by the particle portrait (intro and About), the recruiter view photo, and the Open Graph image.
- `gallery/painting-01.jpg` … `painting-NN.jpg` and `gallery/photo-01.jpg` … `photo-NN.jpg`: rename the attached images in the order given.
- `resume.pdf`: served at `/rohith-dharavathu-resume.pdf` and used by every Download PDF button.
- `logos/claude.svg`, `logos/codex.svg`, `logos/gemini.svg`: official logo files supplied by Rohith. Use them as supplied, unmodified, inside the round badges. Never redraw, recolour or approximate a logo.
