# Search: Google and AI assistants

The words are the main part, and `copy.md` covers them. This file is what goes around the words. Statements about Google, OpenAI, Anthropic and Perplexity were read on their own pages on 15 December 2026. They change, so check the page before you quote it to a client.

## On every page

- **Title:** unique, starts with what people search for, no dash or pipe. Google sets no limit but cuts what does not fit, so put the important part in the first 60 characters. Leave out text that repeats on every page. With a brand name: "Appliance repair in Leeds from £45, Ashby". Without one: "How much does a washing machine repair cost in Leeds?" ([title links](https://developers.google.com/search/docs/appearance/title-link))
- **Description:** one or two sentences for this page, with a fact and a reason to click. Around 150 characters are usually shown.
- **Headings:** one h1, then h2 and h3 in order. Google says the order does not matter for ranking. People who use a screen reader do need it, and so does everyone who scans. ([starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide))
- **Address:** short, readable, in the language of the page. Never change an address that works without a 301 redirect to the new one.
- **Canonical** to itself. Two languages: `hreflang` both ways, each page listing itself too.
- **Links:** every page is reached from another page with a link that names it. "Price of a chair repair", not "read more".
- **Pictures:** `alt` says what is in the picture. Decorative ones get `alt=""`.
- **Sitemap** with real dates, `robots.txt` that does not block what should be found.

No domain yet? Then there is no canonical, no sitemap and no full address for the share picture. Leave them out, list them under "Missing", and do not invent one.

## Structured data

Mark up only what the page shows. Same name, price and hours as in the text. A field you have no fact for, such as a street address that is not public, stays out.

| Page | Type |
| --- | --- |
| Local business | `LocalBusiness` or a closer subtype: name, address, phone, hours, area, price range |
| Service | `Service` with `provider`, and `offers` when a price is shown |
| Product | `Product` with `offers` |
| Article | `Article` with a real author, published and changed dates |
| Any page below the home page | `BreadcrumbList` |

Questions and answers are useful for readers. Google no longer shows FAQ rich results, so do not promise them.

## What not to do

- Many near-identical pages made to rank. Google calls it scaled content abuse. A handful of pages that each say something new do more.
- One page per town with only the name changed. That is doorway abuse. A town page needs something that is true only there.
- Repeating the keyword. It is against the spam policies and reads badly.
- The `keywords` meta tag. Google does not use it.

([spam policies](https://developers.google.com/search/docs/essentials/spam-policies))

## Being found by AI assistants

Nobody can promise that an assistant will recommend a business. What you can do is make it possible:

1. **Let the search crawlers in.** In `robots.txt`, these decide about visibility: `OAI-SearchBot` (ChatGPT search), `Claude-SearchBot`, `PerplexityBot`. `ChatGPT-User`, `Claude-User` and `Perplexity-User` open a page when a person asks for it. `GPTBot` and `ClaudeBot` collect training data, and blocking them is the owner's decision. Also check that a firewall or a bot filter is not blocking them.
2. **Facts as plain text.** What, for whom, where, price, hours, how to order. In sentences on the page, not only in a picture, a PDF or a widget that needs JavaScript.
3. **The same facts everywhere:** site, Google Business Profile, directories, social profiles. Same name, address and phone.
4. **For Google's AI results, do normal SEO.** Google says that no special files or markup are needed. ([AI guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide))
5. **`llms.txt` is optional.** Google does not use it. It costs ten minutes and does no harm. Say that to the owner instead of selling it.

## Local business

- A complete Google Business Profile does more than most changes on the site: category, hours, photos, services, replies to reviews.
- Ask real customers for reviews. Never write or buy them.
- On the phone, one tap to call and one tap for directions.

## Afterwards

- Submit the sitemap in Search Console. Note today's date and the starting numbers in `UNROBOTIC.md`.
- Look again after four to eight weeks: queries, position, clicks. Report what was measured, not what was hoped for.
- Queries between position 5 and 30 are the next work.
