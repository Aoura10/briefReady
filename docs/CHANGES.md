# Changes From the Round 1 Proposal

I kept the Round 2 scope strictly aligned with the Round 1 plan: **no features were cut**, and I did not add a backend, paid API, or integrations. Below are the honest differences between the Round 1 handoff slides and the working Round 2 build.

## 1. Readiness Counts Updated to Match Live Engine Output

In the Round 1 slides, illustrative counts were written by hand on different slides:
- **Cafe menu page (Round 1 Slide 4):** shown as `3 of 9` in the deck, because `"for a cafe"` and `"Use our usual photos"` were listed under Confirmed.
- **Bakery website (Round 1 Slide 6):** shown as `2 of 7` in the deck (which also differed from Slide 4's Cafe example).

In the working Round 2 build, the readiness score is computed automatically from the actual extracted items, and every item is counted consistently across every request:
- **Cafe menu page:** **`1 of 9 details confirmed`** — `"menu page"` is `Confirmed`; `"fresh and fun"`, `"soon"`, and `"usual photos"` are `Unclear` (the engine refuses to treat `"usual photos"` as confirmed because it does not identify which files to use); 5 missing decisions (`Number of menu items`, `Whether prices are included`, `Budget or cost limit`, `Which photos to use and who supplies them`, `What "done" means`).
- **Bakery website:** **`2 of 10 details confirmed`** — `"website"` and `"for our bakery"` are `Confirmed`; `"need it by Friday"`, `"modern"`, `"quickly"`, and `"simple"` are `Unclear`; 4 missing decisions (`Number of pages`, `Budget or cost limit`, `Who provides content and assets`, `What "done" means`).
- **Yoga studio landing page:** **`2 of 8 details confirmed`** — `"landing page"` and `"for my studio"` are `Confirmed`; `"ready by next week"` and `"Clean look"` are `Unclear`; 4 missing decisions.
- **Added contrasting detailed sample (illustrative):** I added one team-written detailed dental clinic example (`8 of 9 details confirmed`) so judges can immediately see the tool distinguish a vague request from a well-specified one.

## 2. Explicit Coverage of Missing Round 1 Deck Details

The Round 1 deck did not explicitly document integrations/data sources, originality, or security. I covered all three directly in [`docs/ARCHITECTURE.md`](ARCHITECTURE.md) and in the app footer.

## 3. UI Refinements Made During Round 2 Polish (No Scope Additions)

Without changing the extraction rules, quote validation, readiness logic, or Round 1 workflow, I refined the interface for clarity, accessibility, and mobile usability:
- **Three separate output tabs:** Turned the brief, client questions, and deliverables checklist into three labelled tabs (`Brief`, `Client questions`, `Checklist`) that keep edits intact in memory and scroll horizontally on narrow phones (`< 640px`).
- **Empty state & specific error/warning messages:** Added `"Paste a project request to begin"` with `Review` disabled while empty, plus specific messages for empty/whitespace input, very short requests (< 15 words), inputs over 20,000 characters (clearing any stale prior review), and requests with zero extracted details (e.g., `"hello"`). Added an `ErrorBoundary` so rendering errors never produce a blank screen.
- **Copy feedback:** Both `Copy brief` and `Copy questions` switch to `"Copied"` for ~2 seconds after copying, and show `"Could not copy. Select the text and copy it manually."` if clipboard access is blocked.
- **Consistent labels, legend & short-quote caution:** Used shared icons and colours for `Confirmed`, `Unclear`, and `Missing` everywhere with a one-line legend above the results. Single-word `Confirmed` quotes show `Short quote "<word>": check that the client clearly asked for this.` without changing the `Confirmed` label.
- **Date-only deadline follow-up (generation only):** When a `Confirmed` calendar date (such as `2027-02-15` in the dental clinic sample) omits time and timezone, the generated brief appends `time and timezone: To be confirmed` and the client questions tab adds a follow-up question asking for both.
- **Visual & mobile polish:** Adopted a green, cream, and lime palette (`#163a28`, `#f8f6ee`, `#84cc16`) with one sans-serif font family, three body/UI text sizes (`12px`, `14px`, `16px`), zero animations, no dark mode, and `44px` minimum button heights.

## 4. Consistent Solo Voice

All Round 2 documentation and README copy use first-person singular (`I`) consistently for the solo team (Melexis).

## 5. Round 1 Deck Items Still Requiring Manual Check Before Final PDF Export

- Fix the Slide 6 vs. Slide 4 mismatch in the final Round 2 product PDF so it matches the live engine output above.
- Remove the stray asterisk on Slide 2 before the example bullet.
- Manually verify the three published reference links cited in Round 1 before final submission:
  - Twine — *How to handle scope creep as a freelancer* (`twine.net/blog`)
  - UCL — *Freelancer employer relationships: good practice guidance* (2026)
  - Upwork Resources — *How to avoid scope creep* (`upwork.com/resources`)

## 6. Primary Validation Research Status

The Round 1 deck planned to ask 5 freelancers or small agencies for one recent vague request before Round 2. **Status: not started yet.** I have not invented any interviews, quotes, user counts, or testimonials.
