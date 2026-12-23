# AI Log

## Tools I used

- **Claude** for comparing the tracks, studying the data, reading research, planning, writing the code and tests, setting up GitHub, Vercel and AWS in my browser with my approval, and drafting these documents.
- **ChatGPT** as a second reviewer. It criticized the plan twice before any code was written.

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

- 73 tests, including 8 tricky cases ChatGPT suggested, such as apartments 2A and 2B.
- An accuracy test with mistakes made on purpose, including some that cannot be caught. See [ACCURACY.md](ACCURACY.md).
- The clean sample file goes through with no false alarms.
- I used the live app myself on December 23. I tried the city buttons, the snow switch and the three steps of "One house", opened houses to read their records, answered questions, took an answer back, and typed 99 as a size to see it refused. The keyboard hint confused me at first, so it was rewritten.

## What I did without AI

TODO (Nisha): write this part yourself.

## Full history

Everything is listed in [ai-history](ai-history/README.md).
