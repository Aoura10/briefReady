# Product Roadmap & Future Development Plan

Consistent with Round 1 Slide 12, here are the **next three concrete things** I plan to build after Round 2, in priority order, and why each one matters. *(Before adding new code features, I also plan to run the pending 5-freelancer validation exercise from Round 1 so these choices are grounded in real user requests.)*

## 1. Saved Brief & Question Templates
- **What:** Let freelancers save reusable local templates for common project types (e.g., landing page, menu page, pitch deck) with their standard checklist items and default client questions.
- **Why:** Freelancers repeatedly check the same missing decisions (`number of pages`, `who provides copy`, `revision limits`, `handoff format`). Templates cut repetitive editing without introducing accounts or external storage if saved as exportable JSON or opt-in browser storage.

## 2. Shareable Read-Only Briefs
- **What:** Generate a clean, printable/exportable client summary (for example, Markdown/PDF export or an encoded read-only link) showing confirmed items, `To be confirmed` fields, and open questions side by side.
- **Why:** Currently users copy plain text into email or chat. A structured read-only view makes it easier for clients to spot gaps quickly and confirm missing details without losing the quote-to-item trace.

## 3. Multi-Message / Email Thread Review
- **What:** Accept follow-up client replies alongside the original request, updating `Missing` and `Unclear` items to `Confirmed` only when a reply supplies an exact quote that resolves them.
- **Why:** Real scoping rarely finishes in one message. Extending the same `validateConfirmedQuotes` gate across multiple dated messages keeps an auditable trail of who confirmed what and when, preventing scope creep after kickoff.

## Prerequisite Research Step (Not Yet Completed)
- Ask 5 freelancers or small agencies to share one recent vague request (with client names removed).
- Run each request through BriefReady, measure how many details are confirmed/unclear/missing, and record every real phrasing miss to expand `src/engine/extract.js` with evidence instead of guesswork.
