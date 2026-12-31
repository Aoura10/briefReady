# BriefReady

**Team Melexis** (solo: Manoj Chaudhary) · Unstop Hackathon — Round 2

BriefReady turns vague project requests into clear, quote-checked briefs. Paste one project request and get a side-by-side breakdown of **Confirmed**, **Unclear**, and **Missing** details, flagged vague terms, a readiness score, an editable draft brief, an editable deliverables checklist, and a prioritised list of client questions you can copy and send.

## Key Features (Round 1 Plan, Completed)

- **Side-by-side review:** original request text shown next to labelled review items, with clickable quote highlights.
- **Automatic rules-based extraction:** identifies deliverables, features, constraints, dates, responsibilities, and vague terms.
- **Confirmed / Unclear / Missing labels:** every Confirmed and Unclear item cites the verbatim phrase from the pasted text.
- **Automated quote-backing check:** any item marked `Confirmed` without an exact substring match in the source text is automatically downgraded to `Unclear` or `Missing`.
- **Vague-term flagging:** highlights subjective or relative phrases (such as `modern`, `simple`, `clean look`, `fresh and fun`, `ASAP`, `quickly`, `soon`, `usual photos`, `by Friday`, `next week`).
- **Readiness score:** displayed as `X of Y details confirmed`, where every counted item links directly to its quote.
- **Editable outputs in three tabs (`Brief`, `Client questions`, `Checklist`):** unresolved fields read `To be confirmed`; `Copy brief` and `Copy questions` show `Copied` feedback for 2 seconds (plus a manual-copy fallback error if blocked); confirmed date-only deadlines still ask for time and timezone.
- **Illustrative samples included:** clearly marked as team-written examples, never real client data.
- **Responsible design:** everything runs in browser memory only. Nothing is stored, logged, or sent to a server.

## Tech Stack

- **Interface:** React 19, Tailwind CSS v4, Vite 6
- **Extraction engine:** Plain JavaScript rules-based pipeline (`src/engine/`) — no AI API keys, no backend, no external services
- **Tests:** Vitest 3
- **Cost:** Free and open-source tools only

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or newer (tested on v24.14.1)
- npm (included with Node.js)

## Setup & Run Locally

Environment variables: **none required**.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## Tests & Production Build

```bash
# Run automated unit tests (quote validation, samples, edge cases)
npm test

# Build static production bundle into dist/
npm run build

# Preview the production build locally
npm run preview
```

## Deploying (Free Static Hosting)

BriefReady compiles to a static site in `dist/` with no backend or environment variables. It can be deployed on any free static host such as **Vercel**, **Netlify**, or **GitHub Pages** — please check each host's current free-tier terms before choosing.

- **Build command:** `npm run build`
- **Output directory:** `dist`

## Project Structure

```text
briefready/
├── src/
│   ├── engine/
│   │   ├── extract.js        # Rules-based extractor & vague-term detector
│   │   ├── validate.js       # Automated verbatim quote-backing validator
│   │   ├── generate.js       # Readiness score, draft brief, checklist, questions
│   │   ├── index.js          # Entry point with input validation (max 20,000 chars)
│   │   └── engine.test.js    # Automated Vitest suite (22 tests)
│   ├── components/
│   │   ├── LabelBadge.jsx        # Shared Confirmed / Unclear / Missing icons & styles
│   │   ├── ErrorBoundary.jsx     # Friendly error fallback (no blank screens)
│   │   ├── SourceViewer.jsx      # Safe React text-node highlighter & vague terms
│   │   ├── ReviewItemCard.jsx    # Labelled item card with source quote link
│   │   ├── ChecklistPanel.jsx    # Editable deliverables checklist
│   │   └── QuestionsPanel.jsx    # Editable questions list + Copy questions button
│   ├── data/
│   │   └── samples.js        # Team-written illustrative samples
│   ├── utils/
│   │   └── clipboard.js      # Clipboard API helper with legacy fallback
│   ├── App.jsx               # Main workflow UI
│   ├── index.css             # Tailwind v4 styles
│   └── main.jsx              # App mount
├── docs/
│   ├── FEATURES.md
│   ├── ARCHITECTURE.md
│   ├── CHANGES.md
│   ├── TESTING.md
│   └── ROADMAP.md
├── index.html
├── package.json
└── vite.config.js
```

## Honest Limitations

- **Rules-based coverage:** Because the extractor uses plain JavaScript rules instead of an external LLM API, it can miss informal or unexpected phrasing (specific misses observed during testing are listed in [`docs/TESTING.md`](docs/TESTING.md)). When it misses something, it avoids inventing a `Confirmed` fact.
- **Primary research status:** I have not yet completed the planned 5-freelancer validation interviews described in the Round 1 deck. No interview results, statistics, or testimonials are claimed anywhere in this project.
- **Human review required:** BriefReady produces a draft. You should review every field, quote, and question before copying anything to a client.

## License & Contact

Built solo for the Unstop Hackathon (Team Melexis) by Manoj Chaudhary (`manoj885chaudhary@gmail.com`).
