# Decision Log

## The user and the problem, in my own words

A manager at a property company gets house details from five places that don't agree. Success is importing a file and knowing, on one screen, what arrived, what was fixed, what needs a decision, and which source causes the most trouble.

## Five decisions I made

1. **Decision (product):** Blanks always go to a person. / **Options:** fill with an average, copy from another source, ask. / **Why:** a guessed bedroom count is a made-up fact. If another source has the value, the app suggests it, and a person accepts it with one click.
2. **Decision (product):** Show the evidence ("3 sources agree", "1 source only") instead of a trust score. / **Options:** require 3 sources, High/Medium/Low labels, show evidence. / **Why:** I first wanted at least 3 sources, but most houses in the file have only one. Rejecting those would throw away good data.
3. **Decision (technical):** Keep raw rows and human answers, and work everything else out. / **Options:** update clean records in place, or recalculate. / **Why:** every change can be explained and taken back, and a bad file can be removed without harming good data.
4. **Decision (technical):** Match on address and city only. / **Options:** ID, similar details, address. / **Why:** 24 IDs point to more than one address, and up to 11 addresses share the same details. If two addresses are close but not equal, a person decides.
5. **Decision (hosting):** Vercel with Amazon Aurora PostgreSQL. / **Options:** Neon, Supabase, Snowflake, Aurora. / **Why:** I had already used Neon and wanted to learn something new. Free Supabase projects pause after a week without use, and a Snowflake trial ends after 30 days, so a reviewer could find a dead link. Aurora is Postgres on AWS, which suits a small app with many small reads and writes.

## The brief's open questions

- **What is fixed, flagged or rejected?** Fixed: only changes that cannot alter the meaning, such as letter case, spaces, known spellings and number formats. Flagged: anything missing, impossible or in conflict. Rejected by the app: only a row with no usable address. Rejecting a house is always a person's choice.
- **Which source wins?** None wins automatically. The app shows who said what, and a person picks. Listing date, status and days listed are the exception, because they change over time, so the newest record is used.
- **What is data quality as a number?** The share of a source's rows that arrived with nothing for a person to check. It is shown for each file, so a manager can see a source getting better or worse. It measures how tidy a source is, not whether it is true.
- **How does a bad file not harm good data?** Every file is shown as a report before it is added. A new value never replaces one a person approved, and a whole file can be removed later.

## Assumptions

- A price under $10,000 or over $5,000,000, or a size under 300 or over 10,000 sq ft, is a mistake until a person says otherwise. If the company sells land or mansions, these limits must change.
- Dates follow the pattern the file proves. In the sample file, no date with dashes has a month above 12 in second place, but some start with a number above 12, so dashes mean day first. If a file proves nothing, a person decides.
- Listing date, status and days listed change over time, so differences there are not conflicts.
- Price, ZIP, size, city and state must be known before a house is exported. Beds and baths can stay blank.

## What I cut

- **Fake-listing detection.** The file has no photos, descriptions or known fakes to learn from. The app only says a price is unusual.
- **Choosing a winner automatically when sources disagree.** The file has only 3 real price conflicts, so asking costs little and a wrong pick costs more.
- **Logins and roles.** The history records the reviewer's name, which is enough to show the idea.
- **AI-suggested matches.** Rules that can be explained were enough for this file.

## What broke

- The first version said "3 sources agree" on a house where they did not. Found by looking at the screens, fixed, and now covered by a test.
- On phones, the file picker was wider than the screen and long buttons wrapped badly. Found with phone-size screenshots.
- When the database could not be reached, the whole page failed instead of showing our message, because the menu needed the same data. The menu now works without it.
- When two files gave a different status or days listed, the app asked a needless question and left the value blank. This log said the newest should win, but the code did it only for the listing date. Found by checking each line of the brief against the code, fixed, and covered by two tests.
- The first visit to the live app showed a blank page while the database woke up. It now shows a message, and I keep the database awake during the review.

## Hosting and cost

Vercel free plan and Aurora on AWS starter credit: $0 for now. The credit is $100 and lasts up to six months. Keeping the database awake uses about $1.44 a day of it, so it would last about two months. After that it needs a paid plan or a move to another Postgres, which only means changing the connection settings. If 1,000 people used it tomorrow, the first problem would be that they all share one set of data. The second would be the recalculation on every visit.

## If I had one more week

1. Logins and separate workspaces, so teams don't change each other's data.
2. Checking addresses against USPS or county records, because consistent is not the same as true.
3. Rules a manager can change on screen, such as price limits and known spellings.
