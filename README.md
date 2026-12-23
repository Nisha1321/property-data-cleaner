# Porchlight

Track 3 of the build challenge, Messy Property Data. The porch light is on when a house's data is ready to use.

For property teams who get the same house from five sources and don't know whose numbers to trust.

**Live URL:** https://property-data-cleaner.vercel.app
**Track:** 3, Messy Property Data
**Video walkthrough:** https://www.loom.com/share/f406c01bb10a4f80b2c0e557ca58157a

![The home page: a 3D neighborhood where lit houses are ready to use](docs/images/home.png)

## The problem

The same house arrives several times with different prices, misspelled cities, missing ZIPs and typed-in mistakes. Every team keeps its own spreadsheet, so meetings start with an argument about whose numbers are right.

## What I built

1. **Import** a CSV, or click **Use the sample file**. You see a full report before anything is added.
2. **Add this file.** Safe mistakes are fixed by rules, and repeat records are joined into one house.
3. **Review** the questions only a person can answer, each beside its house, most harmful first. Pick a source's value, type one, leave it blank, or reject the house. It works from the keyboard, and the last answer can be taken back in one click.
4. **Open any house** to see what each source sent, what was changed and why, and who decided what. Any answer can be taken back.
5. **Export** the finished houses. Houses with open questions stay out.
6. **Sources** shows how tidy each source is, file by file. Choose a building to see what that source gets wrong.

The home page draws every house in 3D. Lights on means the data is ready to use, and dark means it needs a person. Drag to turn the neighborhood, and click a house to open it. Below it, four houses show where every problem ended up. Three buttons under it show the data as it arrived, after the rules, and now. The **Guide** page has a pretend house to play with, so you can see what turns the lights on.

## Key decisions

The full list is in the [decision log](docs/DECISION_LOG.md). The top three:

1. **Nothing is overwritten.** The database keeps the raw rows and the human answers. Everything on screen is worked out from those two, so any answer or file can be taken back safely.
2. **Only the address can say two records are the same house.** In the sample file, up to 11 different addresses share the same city, year, lot size and estimates, so matching on details would join different houses.
3. **A blank is never filled in silently.** If another source has the value, it is offered as a one-click suggestion.

## Architecture

- **Next.js and TypeScript** on Vercel, **Amazon Aurora PostgreSQL** on AWS. Expected cost at this scale: $0 while the $100 of AWS starter credit lasts (up to six months).
- **No database password.** Vercel proves who it is to AWS, and AWS signs a login token that lasts 15 minutes.
- `src/lib/rules/` holds all the rules as plain functions with no database or screen code, so they are easy to test.
- `src/lib/store.ts` loads raw rows and answers, runs the rules, and saves new answers.
- Three tables: `imports`, `raw_rows`, `decisions`. Answers are only added, never edited.

```
CSV -> raw_rows ----+
                    +--> clean -> check -> match -> settle each field --> screens and export
person -> decisions +
```

## Running locally

Needs Node 22 and a Postgres database.

```
git clone https://github.com/Nisha1321/property-data-cleaner
cd property-data-cleaner
npm install
cp .env.example .env.local   # then set DATABASE_URL
npm run dev
```

The tables are created on the first visit.

## Tests

- `npm test` checks the cleaning, date, matching, decision, counting and export rules.
- `npm run accuracy` puts known mistakes into clean data and reports what was caught, missed or wrongly flagged. [Latest result](docs/ACCURACY.md).

GitHub runs the type check and the tests on every push.

## How it was made

The [checklist](docs/CHECKLIST.md) compares this project with the brief, point by point. The [project journal](docs/PROJECT_JOURNAL.md) covers the research, the rules, what we chose, what we dropped and why.

## AI usage

See the [AI log](docs/AI_LOG.md) and the [AI history](docs/ai-history).

## Known limitations

- Keeping the database awake costs about $1.44 a day. If it is allowed to sleep, the first visit after a quiet spell takes about 20 seconds.
- A wrong value that looks normal, such as 4 beds instead of 3, can only be caught if another source disagrees.
- A typo in the house number makes a separate house. Guessing there would risk joining neighbors.
- The app checks whether values are possible and consistent. It cannot prove that they are true.
- There is no login, so everyone with the link shares one set of data.
- Everything is worked out again on each visit. That is fast for thousands of rows, but not for millions.
