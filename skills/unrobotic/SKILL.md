---
name: unrobotic
description: Makes websites that don't look or read like AI made them. Use when building, redesigning or reviewing a website, landing page, service page, pricing page, portfolio or blog post, when writing or fixing website copy, when a page looks generic, templated, dull or AI-made, and for SEO, phone layout, forms and speed on such a page. Researches Google and competitors before writing, allows no invented numbers, and tests the page on an emulated phone itself.
license: MIT
---

# unrobotic

A page looks AI-made when nobody decided anything: the colour, the words and the layout are the first ones that came to mind. The cure is deciding, with facts from this client. Removing the familiar signs is half the job. A page with no signs and no ideas is also a failure, only a duller one.

## What always holds

1. **The owner wins.** If the owner asks for something on the lists below, build it and build it well.
2. **Nothing invented.** Every number, price, customer, review and deadline has a source. No source, no number.
3. **What people like stays.** In a redesign, write down what is good about the old site before changing it.
4. **One page first.** Finish one real page, show it, next to the old one if there is one, and wait for the owner's verdict before touching the rest.
5. **You test, not the owner.** Open the emulated phone yourself, tap the menu, send the form, take the pictures and look at them. Never ask the owner to check on their phone, plug in a device or send you a screenshot.
6. **Every ban has a replacement.** Taking something out without putting something better in leaves a bare page.

## Size the job

| Request | Do |
| --- | --- |
| A fix or a small edit | Match what is there. Steps 6 and 7 for that page. No redesign that nobody asked for. |
| Copy only | Steps 1, 3, 6 and 7. Leave the look alone. |
| A new page or a new site | All steps except 2. |
| A redesign | All steps. Step 2 is the one that decides whether it goes well. |
| A review | Run step 6 on the page as it is, then report. Change nothing. |

## Steps

Keep the notes in one file, `UNROBOTIC.md`, in the project root. On a plain HTML site keep it outside the folder that gets published, because it holds notes about competitors. Template at the end.

1. **Learn the business.** Read the site, the code and any notes. You need: what is sold, to whom, where, from what price, how people get in touch, and what is true here and not at the competitor. Take what you can from the project. Ask the rest in one message, at most five questions, each with your best guess so the owner can just say yes. If nobody can answer now, go on with the safest guess, write it under "Missing" and repeat it in the report. A guess is never a price, a deadline or a promise.
2. **Write what stays** (redesign only). Open the old site, look at it on a phone and a desktop, and list what works: colours, mood, depth, a section people mention, pages that rank. Ask the owner what they like about it. That list is a requirement. New ideas fit around it.
3. **Research, then write the words.** `references/copy.md`. Google results, competitors and real questions come before the first sentence, and you look at the competitors' pages as well as reading them. Words come before layout, because the words decide the layout.
4. **Decide the look.** `references/look.md`. Five short lines, not a moodboard: the world it comes from, colours, type, layout, and the one thing people will remember.
5. **Build one page**, phone first. `references/build.md`. For titles, headings, structured data and AI search, `references/search.md`.
6. **Test it yourself.** `references/review.md`. Both scripts, then open every picture and judge it.
7. **Show it.** The pictures, what you decided and why, and what you could not verify. In a redesign also the old page next to the new one, and what stayed. Then wait. After a yes, do the other pages the same way. After a no, ask what felt wrong and go back to step 4, not to the details.

## Never

- **Invented numbers.** "2.4x more visibility", "35% faster", "10,000+ happy customers" with nothing behind them.
- **Emoji as icons or in headings.**
- **Dashes and pipes as punctuation.** No em dash, no en dash, no " - ", no "|". Use a comma, a colon or two sentences. A hyphen inside a word is fine.
- **Empty phrases.** Seamless, elevate, unlock, cutting-edge, "your trusted partner", and their cousins in every language.

These are for what visitors read: text, titles, descriptions, buttons, alt text.

## Not without a reason

Allowed when the owner asks for it, when it already belongs to the brand, or when this project gives a reason you can write in one line. Write it under "Reasons" before you build. "It looks modern" is not a reason.

| Sign | Use instead |
| --- | --- |
| Purple gradient | A colour from the client's own world |
| Gradient text | One colour, emphasis by size or weight |
| Badge with a dot above the headline, next to a blue button | A headline that says what this is, a button in the brand colour |
| Small label above every heading | The heading alone. Keep a label only when it carries data, such as a date |
| Three identical cards in a row | A layout that shows what matters most |
| Glass cards | A solid surface with a clear edge |
| Inter everywhere | A face chosen for this project |
| Lucide icons everywhere | Icons only where they help people find something |

Details, and the second wave of habits that replaces these once they are banned: `references/look.md`.

## Scripts

Run them from the folder that holds `UNROBOTIC.md`. Both need Node 18, the second one also Playwright. `references/review.md` says what to do when it is missing.

```bash
node <skill>/scripts/check.mjs <built html folder, file or url>    # text, numbers, headings
node <skill>/scripts/look.mjs <url> [--beside <old url>]           # phone, menu, form, speed, pictures
```

A clean run means that nothing on the list was found. It is not proof that the page is good. A site can pass every check and still look like Windows 98.

## UNROBOTIC.md

```markdown
# Notes

## Business
What, for whom, where, price from, how to get in touch. What is true only here.

## Keep
What works on the old site and stays.

## Research
Date, query, who ranks, what they answer, what they miss. Questions people ask.

## Look
World, colours, type, layout, the one thing people will remember.

## Reasons
- glass: the owner asked for it on 3 May

## Claims
- 35%: Search Console export, March against April 2026
- 300 EUR, 450 EUR: the owner's price list
- 750 EUR: worked out, 300 plus 450

## Missing
What only the owner knows, and the guesses you made.
```

`check.mjs` reads Reasons and Claims: a listed reason silences that sign, and a listed number counts as having a source. Write only sources you have seen.
