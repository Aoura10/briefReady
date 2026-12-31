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

## 5. Manual Judge-Style Browser Checklist (Run Before Submission)

Status: **Pending live deployment check** (run in a fresh Incognito/Private window after deploying `dist/`):

- [ ] Open the live URL cold in an Incognito window with no prior cache or data.
- [ ] Confirm zero console errors and zero outbound network calls when pasting and clicking `Review`.
- [ ] Click `Review` on an empty box and on whitespace only → verify inline error, no crash.
- [ ] Paste `<script>alert(1)</script> Need a landing page ASAP.` → verify literal text renders safely with no alert popup.
- [ ] Paste > 20,000 characters → verify inline length error.
- [ ] Load each illustrative sample and verify side-by-side highlights match clicked review cards.
- [ ] Click `Review` twice in a row → verify counts and items do not duplicate.
- [ ] Click `Copy brief` and `Copy questions` twice → verify the button label switches to **`Copied`** for ~2 seconds and copied text matches what is shown (or shows the manual-copy message if blocked).
- [ ] Switch across all three tabs (**`Brief`**, **`Client questions`**, **`Checklist`**) after editing items → verify edits stay intact until `Reset` or `Clear`.
- [ ] Confirm `localStorage`, `sessionStorage`, and cookies remain empty in DevTools.
- [ ] Check layout on both desktop and a **`375px`** mobile viewport (original request stacked above results, tabs scrolling horizontally, legend and progress bar fitting with no overflow, buttons at least `44px` tall).
