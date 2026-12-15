# Copy

Write like a copywriter who met the client: someone who asked questions, looked at the competition and knows what the buyer is afraid of.

## 1. Research before the first sentence

Do it with the tools you have: web search, opening pages, files in the project. Write the result under "Research" in `UNROBOTIC.md`, with the date.

1. **Start from what the site already has.** A Search Console export is the best source there is: queries with many impressions and a position between 5 and 30 are the closest wins.
2. **Search the way a buyer would,** in their language and country. Three to six searches: the service, the service with the place, the price, the problem in their own words.
3. **Open the pages that rank,** at least three. For each: what question does it answer, what does it prove, how long is it, what is missing. Note the kind of pages that rank: shops, guides, directories, price lists. That is what people want for this search.
4. **Collect real questions:** forums, reviews of competitors, the questions their pages answer, emails the owner gets. If you can see the Google results page itself, also the related searches and "People also ask".
5. **Decide:** one main query for this page, a few close ones that mean the same, what the reader wants to settle, and one thing this client can say that none of those pages can.

Rules for research:

- Search volumes come only from a tool that shows them. Without one, write "no volume data" and choose by judgement. Do not estimate.
- Learn the topic from competitors. Never copy or paraphrase their sentences.
- Two pages of the same site must not aim at the same query. Improve the existing page instead.
- If you cannot search, say so in the report and mark the research as missing.

## 2. Ask for what only the owner knows

Good copy is made of facts, and the best ones are not on the internet: a job that went wrong and how it was saved, what customers ask first, what is included, what is not, what a typical order looks like, how long it really takes. Ask. If the answer has not arrived, write the page so that it reads complete without it. Put the gap under "Missing", `[owner: how long does a repair take?]`, and in a comment at that place in the source. Visitors never see a gap. Never fill one with something plausible.

## 3. Build the page in plain text

1. **Headline (the only h1):** what this is, for whom, and where if place matters. The main query fits in naturally.
2. **First two sentences:** the answer. Someone who stops here still knows what you offer, from what price, and what to do next.
3. **Sections (h2):** the questions from research, in the order a buyer asks them. Sub-points are h3. Never skip a level, never pick a level for its size.
4. **Proof next to the claim,** not in a section of its own at the end. A business without reviews, photos or logos still has proof: the terms it commits to. The price, the guarantee and what happens when the job cannot be done.
5. **What it costs.** A starting price and what changes it. If the owner will not show a price, say how it is worked out and how fast an offer arrives.
6. **One action,** repeated with the same words, and what happens after it: "Send the measurements. You get a price by email the same day." Only if it is true.

**Length.** The question decides. Google states that it has no preferred word count. As a guide, a main service page or a guide that has to compete often lands around 1,200 words, a contact or price page far below that. Compare with the pages that rank, cover what they cover plus what they miss, and stop. Padding is the fastest way to sound generic.

## 4. Numbers

Every figure that says something about the business needs a line under "Claims": where it comes from and when. That includes prices, percentages, counts, years, ratings and speed scores.

- Good sources: the owner, an invoice list, a Search Console or analytics export, a measurement you ran, an official page with a link.
- Not sources: "typical for the industry", another website's claim, your own memory.
- No source: describe the work instead. "We rebuilt the booking form so it fits on one screen" is stronger than "40% more bookings" that nobody measured.
- A sum is a number too. "£105 for two hours" gets a line that says how it was worked out.
- Say what a number compares. "1,302 visits from Google in October, 200 a year earlier."
- The same goes for reviews, logos, awards and names. Only real ones, used with permission.

## 5. Sentences

Read every line aloud. If you would not say it to a customer across the counter, change it.

| Sounds generated | Say |
| --- | --- |
| "Elevate your space with our seamless solutions" | "We fit kitchens in flats under 50 square metres" |
| "It's not just a chair, it's an experience" | What the chair does |
| "Fast, reliable and affordable" | The one that is true and can be shown |
| "Whether you're a small business or a large enterprise" | Name the customer you have |
| "In today's fast-paced world" | Start with the next sentence |
| "We are passionate about quality" | "We replace any part that breaks in two years" (if they do) |
| "Contact us today to learn more" | "Send a photo of the damage" |

- **Competitor test:** if the sentence could stand on the competitor's site, rewrite it or cut it.
- Vary the length. Three short parallel sentences in a row is a rhythm machines love.
- Lists of exactly three adjectives, questions you answer yourself, and endings that repeat the page: cut.
- Verbs people use: get, fix, send, pay, book. Second person for the reader. First person for the business: "I" for one person, "we" only if there is a we.
- Buttons say what happens: "Book a table", "Send the photo". Not "Submit", not "Get started".
- No dashes or pipes as punctuation, also in titles and alt text. Ranges are written with a word: "3 to 7 days".
- Words the buyer uses, not words the trade uses. Explain a term once if it cannot be avoided.

## 6. Other languages

- Research again in that language. People search with different words, not translated ones.
- Write it as a native would, then read it without looking at the original. Keep the order of words, the way of addressing people and the quotation marks of that language.
- Numbers, dates and currency in the local format.
- `scripts/phrases.json` holds the empty phrases per language. Add the ones you meet.

## 7. Before it goes on the page

- Every claim has a source line. Every gap is marked.
- The first two sentences answer the main query.
- The main query is in the title, the h1 and one h2, and reads naturally. No repetition for the sake of Google.
- Nothing in the text could be said by the competitor.
- `check.mjs` finds no dashes, emoji or empty phrases. Then read it once more, because the script knows words and not boredom.
