# Project Journal

What we did, in order, and why. "We" is Nisha, who asked the questions and made the decisions, and Claude, who did the research, code and first drafts. ChatGPT reviewed the plan.

## 1. Choosing the track

| Track | Good | Not so good |
| --- | --- | --- |
| 1. Investor Marketplace | Fastest to finish, simple math | Easy for AI, so harder to stand out |
| 2. Agent Pipeline | Useful and easy to show | Looks like a common deal board, and the data has to be invented |
| 3. Messy Property Data | Real data problems, results can be measured | Hardest to get right |

**Nisha chose Track 3** because she had not worked on a data-cleaning project before and wanted new skills, not a repeat of earlier work. Claude had suggested Track 1 as the safer choice.

## 2. Questions that shaped the rules

| Question | What we tested or read | Rule |
| --- | --- | --- |
| Should a house need 3 sources to be accepted? | Most houses in the file have only one | Accept one source, but say "1 source only" |
| Should blanks be filled in? | Filling with estimates can distort data | Never fill in silently. Suggest, and let a person accept |
| Who is the "person"? | | A data reviewer at the company, using the review page |
| Can we look houses up online? | The challenge says all addresses are invented | Not for this data. Next step for real data |
| Can a source be fully trusted? | No source in the file was free of problems | Score each source, never trust or reject it completely |
| Can we detect fake listings? | Studies use photos, descriptions and known fakes. This file has none | Say "unusual", never "fake" |

## 3. What the data showed

- 187 rows describe 120 houses.
- 24 property IDs point to more than one address, so IDs cannot be used to match.
- Up to 11 different addresses share the same city, year, lot size and estimates, so matching on details would join different houses.
- Dates with dashes put the day first, and dates with slashes put the month first. The file proves it.
- Sources disagree on price for only 3 houses.

## 4. Research we used

| Paper | Idea | What we did with it |
| --- | --- | --- |
| [Li 2016, A Survey on Truth Discovery](https://doi.org/10.1145/2897350.2897352) | Learn how reliable each source is from the data | A simple score per source. The full method needs more disagreements than this file has |
| [Dong 2009, Integrating Conflicting Data](https://doi.org/10.14778/1687627.1687690) | Sources that share the same mistake may be copying | Not built. We found no such case in the file |
| [Elmagarmid 2007, Duplicate Record Detection](https://doi.org/10.1109/TKDE.2007.250581) | Tidy addresses first, and send unclear pairs to a person | Three answers: same, different, not sure |
| [FADAML 2025](https://doi.org/10.48550/arXiv.2501.10848) (preprint) | Compare the price with an expected price | Flag a price far from the after-repair value |
| [Mohd Amin 2024](https://doi.org/10.7717/peerj-cs.2019) | Group listings to find fakes | Not used. Low prices are normal for houses that need work |

These were read through automatic summaries of the full text, not page by page.

## 5. Reviews before building

- **ChatGPT review 1:** no-go on the first plan, go on a smaller one. It wanted wrong merges at the top of the queue, evidence instead of trust labels, and clear counts. We agreed.
- **We disagreed on two points.** It wanted to cut the accuracy test and the source scores. We kept small versions of both.
- **ChatGPT review 2:** conditional go. It agreed with keeping both and gave 8 tricky test cases. All 8 are now covered by tests.

## 6. Choosing the database

| Option | Why or why not |
| --- | --- |
| Neon | Works well, but Nisha had already used it |
| Supabase | Free projects pause after a week without use |
| Snowflake | Made for large analysis, not many small saves. The trial ends after 30 days |
| MongoDB | Also used before, and this data has a fixed shape that suits tables |
| **Amazon Aurora PostgreSQL** | **Chosen.** New to Nisha, runs on AWS, and is still Postgres |

## 7. What went wrong, and how we found it

| Problem | How we found it | Fix |
| --- | --- | --- |
| Claude called `02-04-2026` unclear | Looked at all dates with dashes together | The app learns the order from each file |
| Claude counted 124 houses, then 121 | "Lane" and "Ln" were still counted as different | The real count is 120, now checked by a test |
| The app said "sources agree" when they did not | Looked at the screens | Fixed, with a test |
| The page was too wide on phones | Phone-size screenshots | Fixed |
| A test expected the wrong text | The test failed, and the app was right | Fixed the test |

## 8. Going online

1. Nisha gave Vercel access to this repo on GitHub, and approved a new AWS account on the free plan.
2. We created the Aurora database in N. Virginia, the same region the app runs in, so the two are close together.
3. The first deploy showed an error page, as expected, because no database was connected yet.
4. We connected the database in Vercel, which adds the connection settings on its own, and deployed again.
5. We tested the live app: the sample file gives 72 houses ready and 48 for a person, the same as our local tests. The imported file was still there after another deploy, and an answer could be saved and taken back.
6. The database sleeps when nobody uses it. After 8 idle minutes the first visit took 20 seconds, then about half a second a page. It used to show a blank page while it woke up, so we added a message.
7. A 20-second wait is a bad first impression, so Nisha chose to keep the database awake during the review. That means a minimum of 0.5 capacity units instead of 0, about $1.44 a day from the AWS credit.

## 9. Making it worth looking at

The first design worked but looked like a common dashboard, and Nisha asked for something more creative. We turned the home page into a 3D neighborhood at dusk, grouped by city. Each house is a real house from the data.

- **Lights on** means ready to use. **Dark with an amber marker** means it needs a person. When an answer finishes a house, its lights come on.
- The picture carries the main number, so a manager can see the state of the data before reading anything.
- The same information is on the Houses page as a list, for phones, keyboards and screen readers.
- On the Sources page, each source is a building. Each lit window is a tenth of its rows that arrived with nothing to check.
- We added a Guide page, because words like "not valid" and "impossible" were not clear enough on their own.

Nisha then said the top was good but the numbers below it were still plain. So the rest of the page became part of the same story:

- **Three steps under the neighborhood.** As it arrived, after the rules, and now. Choosing one turns the lights on or off, so people see what the rules did and what people did.
- **City buttons** move the view to one city, and the three numbers change with it.
- **One house, start to finish.** The app picks the messiest real house in the data and shows its records becoming one. Nothing in it is made up.
- **Bars instead of a table.** The biggest problems are seen first, and each open one links to its questions. The full table is still there, one click away.

While checking this, we found that "as it arrived" was showing tidied numbers, `2,282` instead of `2282`. It now shows the exact text from the file, and a test checks that.

## 10. A last round before sending

We compared the app with other tools that ask people to review data. The good ones let a person work without the mouse and fix a slip right away. Ours did neither, so we added both:

- **Keyboard answers** on the Review page. The keys are shown on the buttons.
- **Take back** appears for a few seconds after every answer. Before this, a person had to find the house page.

Nisha asked for a Christmas look, since the project is sent two days before Christmas. It had to say something true about the data, not only decorate it:

- **Colored bulbs** hang only on houses that are ready.
- **The town tree has 20 bulbs**, one for each twentieth of the houses. Its star lights when every house is ready.
- It runs from December 1 to January 6 and then goes away by itself. One click turns it off.

Reading the repo as a stranger would, we also found that the README linked to an AI history folder that did not exist. It does now.

## 11. A name, and pages that match the home page

Nisha said the other pages still looked like a template next to the home page, and that the app needed a real name.

- **Porchlight.** A porch light that is on means the house is ready for visitors. Here it means the data is ready to use.
- **Review** first showed one question at a time. Nisha tried it and preferred to see the whole list, so now every question is in one list, each beside its house.
- **Problems on the Overview** first became a wall of small windows. Nisha found it hard on the eyes, so it is now four houses, one for each way a problem can end. Choosing one shows what is inside.
- **Houses** is a street of all the houses, with a search that filters while you type.
- **Sources** became buildings to choose from, with the mistakes of each one below.
- **Guide** has a pretend house. Change its price or ZIP and its lights go on or off.
- **Night fades into day** through a row of roofs on every page, in place of a hard line.
