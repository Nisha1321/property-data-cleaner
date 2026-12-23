# Decision Log

## The user and the problem, in my own words

A manager at a property company gets house details from five places that don't agree. Success is importing a file and knowing, on one screen, what arrived, what was fixed, what needs a decision, and which source causes the most trouble.

## Five decisions I made

1. **Decision (product):** Blanks always go to a person. / **Options:** fill with an average, copy from another source, ask. / **Why:** a guessed bedroom count is a made-up fact. If another source has the value, the app suggests it, and a person accepts it with one click.
2. **Decision (product):** Show the evidence ("3 sources agree", "1 source only") instead of a trust score. / **Options:** require 3 sources, High/Medium/Low labels, show evidence. / **Why:** I first wanted at least 3 sources, but most houses in the file have only one. Rejecting those would throw away good data.
3. **Decision (technical):** Keep raw rows and human answers, and work everything else out. / **Options:** update clean records in place, or recalculate. / **Why:** every change can be explained and taken back, and a bad file can be removed without harming good data.
4. **Decision (technical):** Match on address and city only. / **Options:** ID, similar details, address. / **Why:** 24 IDs point to more than one address, and up to 11 addresses share the same details. If two addresses are close but not equal, a person decides.
5. **Decision (hosting):** Vercel with Amazon Aurora PostgreSQL. / **Options:** Neon, Supabase, Snowflake, Aurora. / **Why:** I had already used Neon and wanted to learn something new. Free Supabase projects pause after a week without use, and a Snowflake trial ends after 30 days, so a reviewer could find a dead link. Aurora is Postgres on AWS, which suits a small app with many small reads and writes.

## Assumptions

- A price outside $10,000 to $5,000,000, or a size outside 300 to 10,000 sq ft, is a mistake until a person says otherwise. If the company sells land or mansions, these limits must change.
- Dates follow the pattern the file proves. If a file proves nothing, a person decides.
- Listing date, status and days listed change over time, so the newest record is used.
- Price, ZIP, size, city and state must be known before a house is exported. Beds and baths can stay blank.

My answers to the brief's four open questions are in [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).

## What I cut

- **Fake-listing detection.** The file has no known fakes to learn from. The app only says a price is unusual.
- **Picking a winner when sources disagree.** The file has only 3 real price conflicts, so asking costs little and a wrong pick costs more.
- **Logins and AI-suggested matches.** The history records a reviewer's name, and rules that can be explained were enough for this file.

## What broke

- The app said "3 sources agree" on a house where they did not. Found by looking at the screens, fixed, and covered by a test.
- When two files gave a different status, the app asked a needless question. Found by checking the brief against the code, fixed, and covered by two tests.
- When the database could not be reached, the whole page failed. Now a message is shown.
- The first visit showed a blank page while the database woke up. I now keep it awake during the review.

## Hosting and cost

Vercel free plan and Aurora on AWS: $0 for now, paid from a $100 starter credit. Keeping the database awake uses about $1.44 a day, so the credit lasts about two months. After that it needs a paid plan or another Postgres. If 1,000 people used it tomorrow, the first problem would be that they all share one set of data. The second would be recalculating on every visit.

## If I had one more week

1. Logins and separate workspaces, so teams don't change each other's data.
2. Checking addresses against USPS or county records, because consistent is not the same as true.
3. Rules a manager can change on screen, such as price limits and known spellings.
