# Testing Details

Testing combines automated Vitest unit tests (`npm test`), a production bundle build (`npm run build`), exploratory phrasing tests recorded honestly below, and a manual judge-style checklist to run on the live deployed URL in a private window.

## 1. Automated Unit Tests (`src/engine/engine.test.js`)

Run command: `npm test`  
Result: **22 passed, 0 failed** (1 test file, 25 ms test runtime).

What is verified automatically:
- **Quote-backing validation gate (5 tests):**
  - Verbatim `Confirmed` quotes pass and preserve exact `[startIndex, endIndex]` slices.
  - `Confirmed` items with no quote are automatically downgraded to `Missing`.
  - `Confirmed` items with fabricated or case-mismatched quotes are automatically downgraded to `Unclear` with the bogus quote stripped.
  - `Unclear` items with non-verbatim quotes have those quotes stripped.
  - Stale character offsets are re-resolved accurately when the quote still exists verbatim.
- **End-to-end sample consistency (8 tests):**
  - All 4 illustrative samples pass with `downgradedCount === 0`.
  - Readiness arithmetic (`confirmed`, `unclear`, `missing`, `total`, and `"X of Y details confirmed"`) matches the exact items returned.
  - Every `Confirmed` item and quoted `Unclear` item matches `sourceText` verbatim.
  - Cafe flags `"fresh and fun"`, `"soon"`, and `"usual photos"`.
  - Bakery keeps `"need it by Friday"` as `Unclear` (and draft brief timeline reads `To be confirmed`).
  - Detailed dental clinic sample extracts `2027-02-15`, `Budget: $1,500`, `WordPress`, and the responsibility clause.
  - Running `analyzeRequest` twice on the same input is idempotent.
- **Edge & bad inputs (9 tests):**
  - Empty string and whitespace-only strings return `"Paste a project request to review."`.
  - Inputs over 20,000 characters return `"This request is over the 20,000-character limit. Shorten it or split it into separate requests."`.
  - Very short input (under 15 words) still runs the review and adds the short-input warning.
  - Zero-detail input (e.g., `"hello"`) displays both the short-input warning and `"No details were found. Check that the request describes what the client wants."`.
  - All three Round 1 samples (Cafe, Bakery, Yoga studio) trigger zero warnings.
  - HTML/`<script>` input is handled as plain text without losing validation.
  - Gibberish/symbol-only input produces `0` Confirmed items and flags `Missing: Core deliverable`.
  - Regression test: `"colors"` does **not** falsely trigger currency detection (`Rs.`).
  - Colloquial phrasing never produces unquoted `Confirmed` items.
  - Detailed dental clinic sample confirms `2027-02-15`, asks for time and timezone in both the brief and client questions, and surfaces the single `Missing` item (`What "done" means`) in the checklist as `To be confirmed`.

## 2. Production Build Check

Run command: `npm run build`  
Result: **Succeeded cleanly** (Vite v6.4.6, 41 modules transformed, built in 826 ms).
- `dist/index.html` — 0.73 kB (gzip: 0.45 kB)
- `dist/assets/index-CZwWyW3D.css` — 18.52 kB (gzip: 4.46 kB)
- `dist/assets/index-B2utEFVs.js` — 278.08 kB (gzip: 84.76 kB)

## 2b. Static UI & Privacy Scans

- Confirmed zero uses of `localStorage`, `sessionStorage`, `document.cookie`, `dangerouslySetInnerHTML`, `innerHTML`, `fetch(`, `XMLHttpRequest`, or `eval(` in application source code.
- Confirmed zero occurrences of `transition`, `animate-`, `duration-`, `font-mono`, `dark:`, smooth scrolling, or off-palette Tailwind colour classes (`teal`, `slate`, `emerald`, `rose`, `amber`).

## 3. Bugs Found & Fixed During Testing

1. **False currency match on `"colors"`:** The initial budget regex matched `Rs` without a leading word boundary, so `"tweak the colors"` prevented `Missing: Budget or cost limit` from firing. Fixed with `\b` around currency abbreviations (`USD`, `INR`, `Rs\.?`, `EUR`, `GBP`, `budget`, `free`), and locked down with a regression test.
2. **Duplicate `"Budget:"` prefix in display title:** `"Budget is $1,500"` initially rendered as `Budget: Budget is $1,500`. Cleaned up the display title while preserving the exact verbatim quote (`"Budget is $1,500"`).
3. **Draft brief contradiction on Definition of Done:** Section 6 of the draft brief previously hardcoded `To be confirmed` even when the request stated `"Done means..."`. Updated to detect when definition-of-done is present so the brief stays consistent with the readiness score.
4. **Date-only Confirmed deadline omitted time/timezone reminder:** In the dental clinic sample, `2027-02-15` was `Confirmed` without noting that time and timezone were still unstated. Updated `generate.js` (without changing extraction, validation, or readiness counts) to append `time and timezone: To be confirmed` in the brief and add a linked client question.
5. **Stale review remained visible on over-limit submit:** Submitting > 20,000 characters after an earlier valid review could leave the old review visible beneath the error message. Updated `runReview` in `App.jsx` to clear `analysis` when `ok` is `false`.

## 4. Honest Phrasing Misses (Rules-Based Tradeoff)

Testing four fresh non-sample requests revealed these expected limitations of a plain JavaScript rules-based engine:

| Input tested | Observed miss | Safety behavior |
| --- | --- | --- |
| `"We want a redesign of our online presence sometime before Diwali. Make it pop!"` | `"before Diwali"` (festival date) and `"Make it pop!"` (colloquial vague term) were not flagged specifically. | Safely reported `Target deadline` as `Missing` and did not invent any `Confirmed` facts. |
| `"Can someone fix the navbar on mobile and tweak the colors a bit? Need this ASAP."` | Maintenance/bugfix phrasing (`"fix the navbar"`) was not recognized as a deliverable; `"tweak ... a bit"` was not flagged as vague. | Correctly flagged `"ASAP"` as `Unclear` and reported `Core deliverable not specified` as `Missing`. |
| `"Looking for a 10-slide pitch deck for investors..."` | Audience phrase `"for investors"` was not captured as a constraint/context item. | Captured `pitch deck`, `10-slide`, `Rs. 15,000`, `copy provided by our founder`, and `"clean"` accurately without guessing extra facts. |

These misses are acceptable for Round 2 because the tool still fails safely — it never invents a `Confirmed` claim when phrasing is unfamiliar.

## 5. Live Deployed Verification & Repeat-Action Results

- **Final live URL:** `https://brief-ready-melexis.vercel.app/` (renamed from initial Vercel alias `https://brief-ready-alpha-eight.vercel.app/`, same deployment & commit; signed-out access confirmed by user).
- **Source repository:** `https://github.com/Aoura10/briefReady` (public).
- **How each column was checked:**
  - **Engine (×2):** Automated Vitest/Node check executed twice programmatically (`JSON.stringify(run1) === JSON.stringify(run2)`). Marked `N/A` for UI-only features that do not run inside `src/engine/`.
  - **Code review:** Direct inspection of source files (`src/App.jsx`, `src/components/`, `src/utils/clipboard.js`).
  - **Live browser check:** Run in an automated headless browser session against `https://brief-ready-alpha-eight.vercel.app/` (prior to the alias rename to `brief-ready-melexis.vercel.app`). Button heights at `375×812` were measured with `getBoundingClientRect().height` in that session.

| Test step | Engine (×2) | Code review | Live browser check | Observed result |
| --- | --- | --- | --- | --- |
| Cold load / empty input (`""`) | PASS | PASS | PASS | `"Paste a project request to begin"` shown; `Review` disabled; all 4 sample buttons visible; empty submit returns `"Paste a project request to review."`. |
| Whitespace-only input (`"   \t\n  "`) | PASS | PASS | PASS | `Review` stayed disabled; engine returns `"Paste a project request to review."`. |
| Sample: Cafe menu page | PASS | PASS | PASS | `1 of 9 details confirmed (11%)`; `"fresh and fun"`, `"soon"`, and `"usual photos"` all `Unclear` with reasons; clicking `"fresh and fun"` in source text highlighted the matching card and showed `Clear highlight`. |
| Sample: Bakery website | PASS | PASS | PASS | `2 of 10 details confirmed (20%)`; `"need it by Friday"`, `"modern"`, `"quickly"`, and `"simple"` flagged `Unclear`; single-word quote note reads `Short quote “website”: check that the client clearly asked for this.`. |
| Sample: Yoga studio landing page | PASS | PASS | PASS | `2 of 8 details confirmed (25%)`; `"Clean look"` and `"ready by next week"` flagged `Unclear`. |
| Sample: Detailed booking site (dental clinic) | PASS | PASS | PASS | `8 of 9 details confirmed (89%)`; `"2027-02-15"` `Confirmed` with quote; Brief notes `time and timezone: To be confirmed`; Client questions lists 2 questions (including time & timezone for `"2027-02-15"`); Checklist lists `What "done" means: To be confirmed`. |
| Very short input (`"Build a website by Friday."`, 5 words) | PASS | PASS | PASS (via `"hello"`) | Review still runs with short-input warning: `"This request is very short, so most details will be Missing. Add the client's deliverables, deadline, or budget if you have them."`. |
| No details (`"hello"`, 1 word) | PASS | PASS | PASS | `0 of 5 details confirmed (0%)`; both the short-input warning and `"No details were found. Check that the request describes what the client wants."` displayed. |
| Over-limit input (`20,001` `"a"` chars) | PASS | PASS | PASS | Blocked with `"This request is over the 20,000-character limit. Shorten it or split it into separate requests."`; cleared stale previous review back to the empty state. |
| `Copy brief` button | N/A | PASS | PASS | Label switched to **`Copied`** immediately with no error (`2000 ms` restore timer and manual-copy fallback confirmed in source). |
| `Copy questions` button | N/A | PASS | PASS | Label switched to **`Copied`** immediately with no error (`2000 ms` restore timer and manual-copy fallback confirmed in source). |
| Switching all 3 tabs (`Brief`, `Client questions`, `Checklist`) | N/A | PASS | PASS | Draft brief text and 5 checklist rows rendered cleanly; switching away and back kept content intact. |
| Mobile layout (`375×812`) | N/A | PASS | PASS | No horizontal page overflow (`html`/`body`/`main`/`footer` `360px` inside `375px` viewport with scrollbar); `Original request` stacked above `Extracted review items`; tabs scrolled horizontally inside the tab bar; visible buttons measured `44px` tall via `getBoundingClientRect().height`. |
| Console errors | N/A | N/A | PASS | 0 console errors observed across all live browser steps. |
| `localStorage`, `sessionStorage`, cookies empty | N/A | PASS (static scan: 0 refs) | Manual check pending | Automated browser tool could not inspect storage directly. Check DevTools → **Application** before & after a review on `https://brief-ready-melexis.vercel.app/` and replace this status with the actual result. |
