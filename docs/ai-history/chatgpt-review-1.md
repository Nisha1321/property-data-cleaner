# ChatGPT review 1

December 22, 2026, in a signed-out chat, which cannot be shared by link. Copied from the page, with tables written out as text. The house count of 121 in the prompt was a mistake by Claude. The real count is 120.

## Prompt, written by Claude

Act as a critical senior engineer reviewing a plan before any code is written. Do not be polite; find what is wrong.

CONTEXT: a 24-hour intern build challenge (about 4-6 focused hours expected). Problem: property listings arrive from five sources (county records, partner feed, agent spreadsheet, legacy system, manual entry). The same house appears several times with different prices, city names are misspelled, ZIPs are missing, some sizes are typos. Build a deployed web app that turns this into data people can trust, with a record of what was fixed, flagged, and left for a human.

REQUIRED: import through the UI, counts by problem type before/after, duplicates handled by an explainable rule, a review queue (approve/reject/edit) that persists, clean export, tests for the rules, mobile layout. Reviewers may run it on an unseen file. SCORING: concept grasp 25, AI creativity and verification 25, shipping 20, product judgment 15, code quality 15.

DATA FACTS: 187 rows, 121 houses, 91 of them from one source only; 59 blank values; 10 impossible prices such as 12 or 9999999; 10 impossible sizes; only 2 real price conflicts; record IDs are unreliable; up to 11 different addresses share the same year, lot size and estimates; dashed dates are day-first and slashed dates are month-first.

PLAN: (1) save original rows untouched; (2) auto-fix only safe things: spelling, case, spaces, currency signs, date formats; (3) validate each value; (4) match houses on normalized address plus city, never on ID, with three outcomes: same, different, not sure; (5) trust level per house (3+ agreeing sources = High, 2 = Medium, 1 = Low) and a quality score per source; (6) review queue ordered impossible prices, then conflicts, then blanks; (7) export finished houses only.

RULES: every blank goes to a human and is never auto-filled, though a value from another source is shown as a suggestion; a new import never overwrites a human-approved value, it asks again; listings can be called suspicious but never fake; AI may suggest duplicates but never decides. Also: change history per value, undo an import, and an accuracy test that injects known errors into clean data and measures how many are caught. Stack: Next.js, TypeScript, Postgres, Vercel.

QUESTIONS: 1) What are the 5 biggest weaknesses, ranked? 2) Which rule is wrong or will hurt the user? 3) What should be cut to finish in 24 hours? 4) What important thing is missing? 5) Go or no-go? Keep it under 500 words.

## ChatGPT's reply

Engineering verdict: NO-GO on the plan as written. GO on a reduced version.

The plan understands data quality but underestimates entity resolution, provenance, and the complexity of making decisions reversible. The biggest risk is building an impressive dashboard that produces confidently wrong houses.

### 1. Five biggest weaknesses (ranked)

1. **Address + city matching is too brittle.** This will miss genuine duplicates when city names are misspelled, ZIPs are missing, or addresses are formatted differently. Worse, similar addresses can merge distinct properties. You need: Normalize street suffixes, unit numbers, punctuation, and whitespace. Use ZIP and city as supporting evidence, not mandatory identity fields. Treat ambiguous matches as human review. Never automatically merge based on weak similarity. The 11 properties sharing year, lot size, and estimates demonstrate why naive fuzzy matching is dangerous.
2. **Your trust score measures source quantity, not truth.** Three sources agreeing doesn't mean three independent sources. 91 of 121 houses come from one source only. Multiple feeds could also repeat the same underlying data. A source quality score is meaningless without verified outcomes. Replace trust levels with explicit evidence: source count, independent-source count, conflicting values, and unresolved fields.
3. **Your auto-fix definition is dangerously vague.** Spelling correction is not always safe. A city correction can change property identity. Date parsing is especially risky. You have two date conventions: Dashed = day-first. Slashed = month-first. Preserve raw values and record every transformation. Never silently change ambiguous dates.
4. **Your review queue doesn't resolve the actual business problem.** Ordering impossible prices, conflicts, then blanks ignores impact and dependencies. A blank price and an impossible price aren't equivalent. A duplicate decision can affect every downstream count. Prioritize: Potential incorrect merges. Impossible values. Material conflicts. Missing critical fields.
5. **Your persistence and undo design is underspecified.** What exactly does undo import reverse? What if someone approves a value after that import? What happens when a subsequent import references the same house? Without import-level transactions, immutable raw records, and auditable decisions, undo becomes dangerous.

### 2. Which rule is wrong?

Change this: Every blank goes to a human. This creates unnecessary work and an unusable queue. Keep blanks unresolved, but distinguish: Missing critical field. Missing optional field. Suggested value available. No suggestion available. A human should explicitly approve a suggested value before it becomes canonical. Also, never assume a new import should reopen a previously approved decision. Reopen only when new evidence materially conflicts with that decision.

### 3. What should be cut?

For a 4–6-hour build, cut: AI duplicate suggestions: Cut. Source quality scoring: Cut. Trust levels: Cut. Accuracy injection framework: Cut. Full change-history UI: Simplify. Undo import: Simplify to rollback entire import. Advanced fuzzy matching: Cut.

Keep deterministic normalization, validation, conservative duplicate detection, persistent review decisions, and clean export. Use seeded tests for known edge cases instead of building a separate accuracy-testing framework.

### 4. What's missing?

Import isolation and reproducibility. Every import needs: Import ID and timestamp. Original filename and source. Raw row preservation. Processing status. Row-level validation and matching outcomes. Error reporting.

Most importantly, counts must reconcile: Imported = accepted + rejected + pending. And duplicate decisions must be traceable to the evidence and rule that produced them.

Also, test against an unseen file with different column names, ordering, missing values, and malformed rows. Otherwise, you're demoing a fixture, not building a product.

### 5. Go or no-go?

GO — with scope reduction. Build this in order: Import CSV through UI and preserve raw rows. Deterministic normalization and validation. Conservative duplicate candidates with explainable evidence. Persistent approve/reject/edit review queue. Before/after problem counts. Export canonical records with unresolved issues excluded. Tests for date parsing, validation, matching, and persistence. Mobile layout and deployment.

One final engineering challenge: Your dataset has only two genuine price conflicts. Don't optimize the entire product around resolving conflicts. The bigger problem is identifying 121 distinct houses without merging different properties or losing provenance.

My acceptance criterion: A reviewer uploads an unseen file, can explain why two records were or weren't matched, can correct a decision, refresh the page without losing it, and export data without silently inheriting unresolved errors.

If that works, you've built something credible. If it only looks clean on the supplied 187 rows, you've built a demo.
