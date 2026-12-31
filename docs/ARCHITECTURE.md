# Technical Architecture & Implementation Summary

I built BriefReady as a static, client-side web application using **React 19**, **Tailwind CSS v4**, and **Vite 6**, with a plain JavaScript rules-based extraction engine and **Vitest 3** for automated unit testing.

## Why This Architecture

The hardest requirement in BriefReady is making sure the generated brief **never presents an assumption as a fact**. Using a plain JavaScript rules-based extractor plus a separate automated validation step lets me prove that rule in code and verify it with unit tests, without relying on an external AI model, API keys, or paid services.

## Pipeline Overview

```text
Pasted Request (in-memory string)
        │
        ▼
1. Input Guard (src/engine/index.js)
   - Rejects empty/whitespace-only input
   - Enforces MAX_INPUT_LENGTH = 20,000 characters
        │
        ▼
2. Rules-Based Extractor (src/engine/extract.js)
   - Matches candidate spans across 5 categories:
     Deliverable, Feature, Constraint, Date, Responsibility
   - Flags vague terms (style, urgency, unspecified scope/assets)
   - Classifies explicit calendar dates as Confirmed candidates,
     and relative deadlines ("by Friday", "next week") as Unclear
   - Emits Missing items when key decisions are absent
     (core deliverable, scope size/count, deadline, budget,
      content/photo ownership, definition of "done")
        │
        ▼
3. Automated Quote-Backing Validator (src/engine/validate.js)
   - For every Confirmed item:
     • Requires a non-empty verbatim quote
     • Verifies exact substring match (sourceText.slice === quote
       or sourceText.includes(quote))
     • Downgrades failing items to Missing (no quote) or
       Unclear (non-matching quote removed)
     • Records downgradedCount and downgradedIds
   - For every Unclear item with a quote:
     • Removes the quote if it does not match verbatim
        │
        ▼
4. Generator (src/engine/generate.js)
   - Readiness score: "X of Y details confirmed"
   - Draft brief: strictly Confirmed quotes; unresolved = "To be confirmed"
   - Deliverables checklist: editable, unresolved = "To be confirmed"
   - Client questions: ranked High / Medium / Low from Missing & Unclear
```

## Integrations & External Data Sources

- **Integrations:** None.
- **External APIs / AI models:** None.
- **Databases / storage:** None by default. Pasted requests live only in React component state and disappear on refresh or `Clear`.
- **External data sources:** None. The four sample requests in `src/data/samples.js` are team-written illustrative examples derived from the Round 1 plan.

## Security & Privacy

- **Zero data egress:** The app makes no network requests after loading static assets (`index.html`, CSS, JS).
- **XSS-safe rendering:** The side-by-side quote highlighter (`src/components/SourceViewer.jsx`) splits `sourceText` into plain React text nodes and `<mark>` elements. It never uses `dangerouslySetInnerHTML`, `innerHTML`, or `eval`.
- **No persistence:** No `localStorage`, `sessionStorage`, IndexedDB, or cookies are read or written.
- **Clipboard safety:** Copying uses `navigator.clipboard.writeText` when available in a secure context, with an explicit hidden-`<textarea>` fallback and clear inline error message if the browser blocks copying.

## Originality

All extraction rules, the quote-backing validator, the brief/checklist/question generators, and the React UI were written specifically for BriefReady under Team Melexis using standard open-source libraries (React, Tailwind CSS, Vite, Vitest). No proprietary datasets or external prompt wrappers are used.
