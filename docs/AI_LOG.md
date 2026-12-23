# AI Log

## Tools I used

- **Claude** for comparing the tracks, studying the data, reading research, planning, writing the code and tests, setting up GitHub, Vercel and AWS in my browser with my approval, and drafting these documents.
- **ChatGPT** as a second reviewer. It criticized the plan twice before any code was written. Later it helped my video talk sound natural.
- **Loom** removed pauses and filler words from my video with its built-in AI.

Planning, data checks and both reviews happened on December 22 before my 24 hours started. The code was written after.

## Three prompts that mattered

1. I asked Claude what makes data correct, and pushed back on taking the easy way. It tested standard data quality checks on the real file, which became the rules in this app.
2. I asked for research papers on trust. That led to source scores and to a third answer, "not sure", when matching houses.
3. I asked for a ChatGPT review before building. It called the first plan a no-go, so the plan got smaller and wrong merges moved to the top of the review queue.

## Where the AI was wrong

- **Claude said `02-04-2026` could not be read safely.** The file itself shows that dates with dashes put the day first. The app now learns this from each file.
- **Claude counted 124 houses, then 121.** The real number is 120, because "Street" and "St", or "Lane" and "Ln", are the same. The rules and a test now cover this.
- **ChatGPT said to cut the accuracy test.** We kept a small version, and its second review agreed.

## How I verified the work

- 75 tests, including 8 tricky cases ChatGPT suggested, such as apartments 2A and 2B.
- An accuracy test with mistakes made on purpose, including some that cannot be caught. See [ACCURACY.md](ACCURACY.md).
- The clean sample file goes through with no false alarms.
- I used the live app myself on December 23. I tried the city buttons, the snow switch and the three steps of "One house", opened houses to read their records, answered questions, took an answer back, and typed 99 as a size to see it refused. The keyboard hint confused me at first, so it was rewritten.
- I found the four rows for 1238 Ash Dr in the messy file, then checked that the export has one row for it and that the website shows the same price, $134,000. I also used the site on my phone.

## What I did without AI

The ideas and decisions were mine. AI was a good helper: it expanded my ideas, turned them into a working app, and made me much faster. It also got things wrong, as the section above shows, so I kept checking its work and made the final call.

- **The rules.** I decided the app can never say a listing is fake or true. It can only show that some data deserves more trust and some less. I also decided that a blank must go to a person and not be filled in silently.
- **The research.** I asked for research on trust before building, looked at the options that came back, and chose what to use.
- **The design.** The first version looked like a clean template. I asked for something more creative and attractive, and kept pushing until the home page became the 3D neighborhood.
- **Checking.** After each round I used the site myself, tried the buttons, and reported what was wrong or confusing.

## What I would not trust AI to do on a team

I would not trust AI with sensitive data, or to decide the rules on its own. It should follow rules set by a person who has experience with the work, and that person should supervise it. In this project it told me there were 124 houses, and that was wrong. The real number is 120.

## Full history

Everything is listed in [ai-history](ai-history/README.md).
