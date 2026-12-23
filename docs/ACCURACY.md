# Accuracy test

Run with `npm run accuracy`. It puts known mistakes into the 30 clean sample listings and counts what the rules do.
These are made-up mistakes, so this is not a claim about real-world accuracy.

| Mistake | Tried | Corrected | Sent to a person | Missed | Caught |
| --- | ---: | ---: | ---: | ---: | ---: |
| City in the wrong letter case | 83 | 83 | 0 | 0 | 100% |
| City with extra spaces | 75 | 75 | 0 | 0 | 100% |
| City with two letters swapped | 72 | 0 | 72 | 0 | 100% |
| ZIP with a digit missing | 75 | 0 | 75 | 0 | 100% |
| ZIP from another state | 73 | 0 | 73 | 0 | 100% |
| Blank value | 80 | 0 | 80 | 0 | 100% |
| Price written as text | 70 | 70 | 0 | 0 | 100% |
| Price with zeros missing | 78 | 0 | 78 | 0 | 100% |
| Price with an extra zero | 72 | 0 | 72 | 0 | 100% |
| Size with an extra digit | 67 | 0 | 65 | 2 | 97% |
| Price with two digits swapped * | 73 | 0 | 41 | 32 | 56.1% |
| Wrong but believable bed count * | 75 | 0 | 0 | 75 | 0% |
| Wrong ZIP in the same city * | 68 | 0 | 0 | 68 | 0% |

\* The wrong value looks normal, so one record alone cannot show the mistake. A second source can.

- Mistakes the rules are built for: **743 of 745 caught (99.7%)**
- Believable wrong values: **41 of 216 caught (18.9%)**
- False alarms on untouched rows: **0 of 987**
- Repeat records joined: **30 of 30**
- Different houses joined by mistake: **0 of 3975 pairs**
