# Claude history: the important parts

One long chat on claude.ai, December 22 and 23, 2026.

**This is a selection, not the full export.** The full chat also holds private details and other job applications, so it is not shared. Claude prepared this file from the chat. My messages are quoted from it. I spoke them by voice, so some words are odd, and [...] marks where they were shortened. Claude's replies are summed up in one or two lines. The code it wrote is in this repo.

## How we split the work

> It's a teamwork. [...] So I'll check it, verify it, and everything else, and you will write my code and everything else. [...] I will make suggestions to you. I will ask you for several options, and I will make a decision based on the criteria and everything else.

## Before the 24 hours: choosing and planning

**Choosing the track**
> I should go by track 3. [...] It's not about getting early in time and just submitting it. It's about getting them know that it's good work, detailed work.

Claude had recommended Track 1 as the safest one to finish. I chose Track 3.

**My first rule, and why it was dropped**
> Is it like it should be appear more than thrice? Then only we will accept [...] It should get from multiple resources. From one resources will not accept that

Claude tested this on the file. Most houses have only one source, so the rule would have thrown away most of the data.

> we'll get very few data, and it's not what we want. We want the correct one, not the few one. [...] So we should figure out the criteria, not just take a easy way and go ahead with it.

**Blanks are never filled in silently**
> if it is blank, so we shouldn't do the filling out thing. We rather than we should ask [...] is it worthy data or not? For that we need to ask a person

**Never claim that something is true or fake**
> we just can categorize that this can be trusted more, this can be trusted less [...] but we can't completely say that this is not at all trusted and this is trusted.

This became the evidence labels in the app, such as "4 sources agree" and "1 source only".

**Research before building**
> Can you search into the research papers of the trustworthy things [...] tell me the techniques and we can use in this project to make it more better?

What we read, used and dropped is in the [project journal](../PROJECT_JOURNAL.md).

**A second opinion**
> I need you to verify with ChatGPT first what it says. I need to more than one agent's review. Then only I will go ahead.

ChatGPT said [no-go](chatgpt-review-1.md) to the first plan and [conditional go](chatgpt-review-2.md) to the smaller one.

## The 24 hours: building

**The database**
> Already I have used neon database for one project. I don't want to use the same. [...] What is the best database for this project? [...] Task 3 I chose because of the data thing that I never have worked with data before.

Claude compared the options, and I chose Amazon Aurora. Claude set it up in my browser. I approved each account step and typed the sign-in codes myself.

**The design**
> This is more general template [...] use your creativity.

This led to the 3D neighborhood.

> The top one is good, but still down the numbers and it's a size.

This led to the three steps, the city buttons and "One house, start to finish".

> It still, I think, look like a template for review house and sources and guide thing. Can you make it more interactive and more visualized

This led to the name Porchlight and the new Review, Houses, Sources and Guide pages.

**What I sent back**
- The keyboard hint confused me, so it was rewritten.
- The buttons under the neighborhood were not in line, and one covered a city name.
- I tried Review with one question at a time and asked for the whole list instead.
- A wall of yellow windows was hard to look at, so it became four houses.

## Where Claude was wrong

| What happened | How it was found |
|---|---|
| Said dates like `02-04-2026` could not be read safely | The file itself shows that dashes put the day first |
| Counted 124 houses, then 121. The real count is 120 | Checking the addresses showed "Lane" and "Ln" counted as different streets |
| Said "3 sources agree" on a house where they did not | Looking at the screens |
| Showed tidied numbers under "As it arrived" | Comparing the page with the file |
| Did not use a newer status from a second file | I asked for a check of every line of the brief against the code |
| The houses sometimes loaded too far away to see | Checking the live site after publishing |

All of these are fixed.

## How I checked it

I followed a list of test steps on the live site and on my phone, answered questions and took answers back, and typed a wrong size to see it refused. I also compared the four original rows of 1238 Ash Dr with the exported file. Claude compared all 76 exported houses with the original file, and every value came from a real row.

## The video

I practiced the talk in my own words and Claude checked my version against the facts. I used a [ChatGPT version](chatgpt-video-talk.md) as a reference.
