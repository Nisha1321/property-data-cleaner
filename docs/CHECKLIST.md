# Checklist

Every point in the [challenge](https://github.com/manpow/intern-build-challenge), compared with this project on December 23, 2026.

## Still to do

- [ ] AI log: one sentence on what I would not trust AI to do on a team
- [ ] Final read of the decision log and AI log
- [ ] Submission email, with the end time and hours worked

## Needed on every track

- [x] A live URL with no login: https://property-data-cleaner.vercel.app
- [x] One main flow that works from start to finish: import, review, export
- [x] Data that survives a refresh and a new deploy. It is in Amazon Aurora PostgreSQL
- [x] A phone layout that works, tested on a real phone
- [x] Tests for the main rules: 75, run on GitHub for every push
- [x] A public repo with a README a stranger can follow
- [x] AI log and decision log, except the points above
- [x] AI history: ChatGPT transcripts, and the important parts of the Claude chat, in [ai-history](ai-history/README.md)
- [x] Video walkthrough of 4 minutes 58 seconds, linked in the README

## Needed on track 3

- [x] The messy file is imported through the app, not by editing code
- [x] Counts by problem type, before and after, on the import report and the Overview
- [x] Repeats found by a rule we can explain: the same address and city, however they are written
- [x] A review queue where a person can approve, type a value or reject, and the answer is saved
- [x] Clean data can be exported
- [x] Cleaning and matching rules are tested
- [x] Works on files it has not seen: other column names, other order, missing columns, broken rows

## Ideas the company grades on

- [x] **Validation.** Impossible, not valid, unusual and blank are four different things
- [x] **Deduplication.** Same, different, or not sure. "Not sure" goes to a person
- [x] **Human review.** Most harmful questions first
- [x] **Auditability.** Each house shows what changed, from what, to what, why, and who decided
- [x] **One screen for a manager.** What arrived, what was fixed and what is waiting is on the Overview. Whether a source is getting better or worse is on Sources
- [x] **Open questions in the brief.** Answered in the [decision log](DECISION_LOG.md)

## The optional ideas

- [x] Quality score for each source
- [x] Import history, and any file can be removed
- [x] Rules in plain words, on the Guide page
- [ ] Changing the rules on screen. Not built. It is on the list for one more week
- [ ] Side-by-side merge view. Partly there: the house page lists each source's record one under another
- [ ] AI-suggested matches. Cut on purpose. The rules were enough for this file and can be explained

## Added beyond the brief

- [x] 3D neighborhood that shows which houses are ready, with the data as it arrived, after the rules, and now
- [x] An accuracy test with mistakes made on purpose: 743 of 745 caught, and no false alarms
- [x] Keyboard answers and one-click take back

## Tracks 1 and 2

Not built. The challenge asks for one track. Track 1 is a marketplace that helps investors choose listings, and track 2 is a deal tracker for agents.
