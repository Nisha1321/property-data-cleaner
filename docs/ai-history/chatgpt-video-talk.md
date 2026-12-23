# ChatGPT, video talk

December 23, 2026. Copied from the chat "Product Walkthrough Script". Claude typed the prompt for me. I used the reply as a reference and spoke in my own words.

## Prompt, written by Claude

Help me with a 4-minute spoken product walkthrough (hard limit 5 minutes, about 480 to 560 spoken words). I record my screen and talk. My last draft was correct but sounded like a memorized script. I want it to feel like I am sitting next to a smart friend who knows nothing about data, and showing them something I made. Keep the everyday comparisons, ask the viewer a real question now and then, react to what is on screen, use contractions and short sentences. English is my second language, so use simple words that are easy to say. No hype, no jokes that could fall flat, no made-up facts, no marketing words. Give me (A) the natural talk, split into 8 short moments, each with what I click, and (B) a tiny cue card with only 3 to 6 trigger words per moment, so I can talk freely instead of reading.

The rest of the prompt listed the facts it could use: the problem, the pages, the numbers, the decision I am proud of, what I cut, where AI was wrong, and what is next.

## ChatGPT's reply

**1. The problem.** Hi, I'm Nisha. This is Track 3, Messy Property Data. Imagine we're sitting in a meeting at a property company. You open your spreadsheet. I open mine. Same house, two different prices. Which one do we use? That's the problem here. The company gets information from five different places. The details don't match, so every team keeps its own spreadsheet. And we end up arguing about whose numbers are right.

**2. Watch the neighborhood.** So, let me show you something. See this little neighborhood? Every house you see here actually comes from the file. If the lights are on, the data's ready to use. If it's dark, somebody needs to take a look. This is how the file came in. Just five houses out of a hundred and twenty were ready. Now watch the lights. We're up to seventy-two, just from the rules. And if I click Now, we're at seventy-six. Those extra four came from someone answering a few questions.

**3. Where did the duplicates go?** Let's look at just one house. See all these entries? It's a bit like having the same friend saved in your phone under different names. And when I click here… there we go. One house. But I still keep everything that originally came in. Those rows never change. I built this with Next.js and TypeScript, and I'm using Amazon Aurora, a Postgres database.

**4. When the app needs help.** Okay, so what happens when the app isn't sure? It asks me. I can answer the question here, and it saves my answer along with my name. And let's say I come back tomorrow and realize I made a mistake. I can just click Take back.

**5. A house worth looking at.** Let me show you why that matters. Look at this house. Three sources say a hundred and thirty-four thousand dollars. And look at this one. That's one dollar short of ten million. Which price would you put in your spreadsheet? Here, I can see what each source sent, what changed, and who made the decision. And when I export, I only get the houses that are ready.

**6. A decision I'm proud of.** Actually, these three matching prices remind me of a decision I'm pretty proud of. Originally, I thought, okay, I'll only trust a house if three sources agree. Sounds reasonable, right? Then I went back to the file. Most houses only had one source. I'd have thrown away a lot of good data that way. So now, when there's a question, I show the evidence and let a person decide. I also wanted to catch fake listings. I cut that because we had no known fakes in the file. I couldn't prove it worked.

**7. Where AI got it wrong.** Now, there's a little story behind this number. Claude wrote the code. ChatGPT reviewed my plan. I made the decisions and tested the app. When Claude counted the houses, it first got a hundred and twenty-four. Then a hundred and twenty-one. So I started checking the addresses myself. You know how sometimes we write out Lane, and sometimes we just write L-N? Same word. That was the problem. The actual count is a hundred and twenty. And there's a test for that now.

**8. What's next.** Next, I'd add logins for each team. I'd also check the addresses against county records. Because, think about it. What if all five sources give us the same wrong address? We'd all agree in that meeting, and we'd still be wrong. That's what I'd work on next.

It also gave a cue card with a few words for each part, and suggested reading the talk twice and then recording from the card.

Note: part 7 says I checked the addresses myself. That was not right, so it was changed to "we checked the addresses" before I used it.
