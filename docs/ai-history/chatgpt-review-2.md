# ChatGPT review 2

December 22, 2026, 9:18 PM ET, before the 24 hours started. Copied from the chat "Review Revised Data Cleaning Plan", with tables written as lists. The house count of 121 in the prompt was a mistake by Claude. The real count is 120.

## Prompt, written by Claude

Act as a critical senior data engineer. Review this revised plan before any code is written. Be blunt and specific.

CONTEXT: a 24-hour intern build challenge, 4-6 focused hours expected. Property listings arrive from five sources (county records, partner feed, agent spreadsheet, legacy system, manual entry). The same house appears several times with different values, cities are misspelled, ZIPs are missing, sizes have typos. Build a deployed web app that turns this into data people can trust, with a clear record of what was fixed, flagged, and left for a human.

REQUIRED: import through the UI, counts by problem type before and after, duplicates handled by an explainable rule, a persistent review queue (approve, reject, edit), clean export, tests for the rules, mobile layout. Reviewers may run it on an unseen file. The brief also says a manager should see whether each source is getting better or worse. SCORING: concept grasp 25, AI creativity and verification 25, shipping 20, product judgment 15, code quality 15.

DATA FACTS: 187 rows, 121 houses, 91 from one source only; 59 blanks (24 have a value in another source); 10 impossible prices; 10 impossible sizes; 2 real price conflicts; IDs are unreliable; up to 11 different addresses share the same city, year, lot size and estimates.

PLAN: (1) keep raw rows untouched, with an import ID, filename and time; (2) auto-fix only from known lists: city aliases, letter case, spaces, currency signs, street suffixes; an unknown city spelling goes to review; dates are parsed by a format rule and the original is kept; (3) validate values; (4) match on normalized address plus corrected city, with ZIP and unit number as supporting evidence; outcomes are same, different, not sure; (5) show evidence instead of a trust score: one source only, 2 sources agree, 3+ sources agree, plus any open problems; (6) review order: uncertain merges, impossible values, conflicts, critical blanks (price, ZIP, size), then optional blanks (beds, baths); blanks are never auto-filled, but a value from another source can be accepted in one click; (7) approved values stay, and reopen only if new data materially conflicts; (8) undo reverses a whole import and is blocked if later human decisions depend on it; (9) counts must reconcile: imported = accepted + rejected + pending; (10) export only finished houses.

An earlier reviewer said to cut two things that I want to keep in small form: A) an accuracy test script that injects known errors into clean data and reports caught, missed and wrongly changed, because verification is worth 25 points; B) a per-source pass rate, meaning the share of rows passing the checks, not a claim of truth, because the brief asks for it. AI duplicate suggestions are optional and come last. Stack: Next.js, TypeScript, Postgres, Vercel.

QUESTIONS: 1) Am I right to keep A and B? 2) What are the 3 biggest remaining risks? 3) Which rule is still wrong? 4) Give 8 tricky test cases an unseen file might contain. 5) Go or no-go? Under 450 words.

## ChatGPT's reply

### 1. Keep A and B? Yes, both.

**A — Accuracy test script:** Keep it. It demonstrates verification rather than merely claiming that your cleaning rules work. Use independently defined expected outcomes, deterministic error injection, and untouched control rows. Report caught, missed, and incorrectly modified values. Do not present synthetic accuracy as real-world accuracy.

**B — Per-source pass rate:** Keep it. The brief explicitly requires source-quality monitoring. Track raw-data pass rates across imports, using consistent validation rules. Display sample sizes alongside percentages. Post-cleaning pass rates measure your pipeline, not source improvement. With one import, show a baseline, not a trend.

### 2. Three biggest remaining risks

- **False merges:** Conflicting unit numbers must prevent automatic merging. Missing units create uncertainty. Never merge using shared property characteristics alone. Avoid transitive merges through ambiguous records.
- **Persistence and state complexity:** Import undo, approval history, reimporting and reopening decisions can consume your entire build window. Use database transactions, stable internal IDs and append-only decision history.
- **Unseen-file compatibility:** Handle reordered columns, missing headers, malformed values, unexpected sources and repeated imports. Provide actionable import errors rather than silently dropping data.

### 3. Which rule is still wrong?

Rule 9 is underspecified and potentially misleading. You are mixing source rows, canonical houses and review decisions. They are different accounting units. Use separate reconciliation equations:

- Input rows = successfully ingested + ingestion failures.
- Review items = pending + approved + rejected + superseded.
- Canonical houses = export-ready + blocked.

Additionally, rule 10 needs an explicit definition of finished. Missing optional fields should not block export. Unresolved identity questions, critical blanks and material conflicts should.

### 4. Eight tricky unseen-file test cases

| Test case | Expected behavior |
|---|---|
| Same address, apartments 2A and 2B | Keep separate |
| Same address, one missing apartment number | Review |
| Different addresses, identical property characteristics | Never merge |
| Same external ID, different addresses | Flag ID inconsistency |
| ZIP 02108 | Preserve leading zero |
| Price $450,000 versus 450000 | Normalize; no conflict |
| Ambiguous date 03/04/2025 | Review unless source format is known |
| Previously approved price contradicted by a new import | Reopen review; preserve approved value and history |

### 5. Verdict: Conditional GO

Your concept is strong. Your scope is the problem. Allocate your six hours approximately as follows:

- Database and import: 60 min
- Normalization, validation and matching: 75 min
- Persistent review workflow: 75 min
- Dashboard, source metrics and export: 60 min
- Tests and error injection: 45 min
- Deployment and mobile verification: 45 min

Cut full import undo and AI duplicate suggestions first. Neither is explicitly required. Use AI to generate adversarial tests, then independently verify their expected outcomes and document that process.

A deployed, deterministic, auditable application beats an ambitious but unreliable AI-powered prototype.
