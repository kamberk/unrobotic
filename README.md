# unrobotic

**One Claude skill for websites that don't look or read like AI made them.**

![A website for an appliance repair shop. The first screen is a washing machine, and turning its dial changes the price in the door from £45 to £145.](assets/dial.gif)

Claude made this page with unrobotic, from a short text brief for a made-up repair shop. No photos, no template. The owner charges by the half hour, so the machine has a dial that turns in half hours and the door shows the price.

```bash
npx skills add kamberk/unrobotic
```

Then ask Claude Code in plain words: *"Make a website for my father's upholstery workshop in Leeds."*

## What it changes

| The usual AI website | With unrobotic |
| --- | --- |
| Purple gradient, glass cards, Inter, Lucide icons | Colours, type and shapes from the client's own trade |
| A badge with a green dot above the headline | A headline that says what this is, for whom and where |
| Three identical cards in a row | A layout that shows what matters most |
| "Elevate your business with seamless solutions" | Sentences a person would say to a customer |
| "35% faster", "10,000+ happy customers" | Only numbers with a source. No source, no number |
| Emoji as icons, a long dash in every sentence | Neither |
| Text written straight away | Google results and competitors read first |
| "Please check it on your phone" | Claude opens an emulated phone and checks it |

You can still have a purple gradient. Ask for it, or have a purple brand, and it gets built properly. Only the things nobody chose have to go.

## How it works

1. **Learns the business.** Reads what is there and asks at most five questions.
2. **Writes down what you like** about the old site, so a redesign doesn't lose it.
3. **Researches, then writes.** What ranks, what competitors say, what people ask. Search volumes are never guessed.
4. **Picks a look** from the client's world, in five lines you can read and change.
5. **Builds one page,** phone first.
6. **Tests it** on an emulated phone, looks at the pictures and fixes what it finds.
7. **Shows you** and waits. The other pages follow after your yes.

For a small fix or a text it takes only the steps it needs.

## It checks its own work

`check.mjs` reads the page. Part of its output for a bad one:

```text
NEVER  phrase           index.html title
       Acme | Seamless solutions
       "Seamless": say what the buyer gets instead
CLAIM  2.4x             index.html:14
       35% faster and 2.4x more visibility for 10,000+ happy
       write "- 2.4x: where it comes from" under "## Claims", or delete it
ORDER  heading-skip     index.html:17
       h2 then h4: Skipped
       make it h3
```

`look.mjs` uses the page like a visitor. It scrolls, taps the menu and follows a link, sends the form empty and then filled, tries six widths from 320 to 1440px and measures the load on a slowed phone. Then Claude opens pictures like this one and judges them:

![Four phone screens of the same page next to each other](assets/phone.png)

Form data is stopped in the browser and never reaches your server.

A clean check means that nothing on the list was found. It doesn't mean the page is good, and the skill tells Claude exactly that.

## Install

**For the project you are in:**

```bash
npx skills add kamberk/unrobotic
```

**For all your projects:** add `-g`.

**As a Claude Code plugin,** typed inside Claude Code:

```text
/plugin install unrobotic --marketplace kamberk/unrobotic
```

**Without npm:** copy the folder `skills/unrobotic` into `.claude/skills/` in your project, or into `~/.claude/skills/`.

Claude picks the skill up by itself when you ask for a website, a redesign, website copy or a review. You can also call it with `/unrobotic`, or `/unrobotic:unrobotic` if you installed the plugin.

Try one of these:

- "This page looks AI-made. Fix it, but keep the dark look."
- "Write the text for our pricing page."
- "Check my site before I send it to the client."

The scripts need Node 18. `look.mjs` also needs Playwright and uses the Chrome or Edge you already have. If something is missing, it says what to do, and Claude sets it up in a temporary folder.

## What is inside

| File | For |
| --- | --- |
| [SKILL.md](skills/unrobotic/SKILL.md) | The steps and the rules. Claude reads this first |
| [look.md](skills/unrobotic/references/look.md) | Finding a look, the signs to avoid and what to do instead |
| [copy.md](skills/unrobotic/references/copy.md) | Research, structure, numbers, sentences |
| [search.md](skills/unrobotic/references/search.md) | Titles, headings, structured data, Google and AI assistants |
| [build.md](skills/unrobotic/references/build.md) | Phone first, menus, forms, accessibility, speed |
| [review.md](skills/unrobotic/references/review.md) | How Claude tests the page and what it reports |
| [check.mjs](skills/unrobotic/scripts/check.mjs), [look.mjs](skills/unrobotic/scripts/look.mjs) | The two checks. They also work without Claude |

```bash
node skills/unrobotic/scripts/check.mjs https://example.com
node skills/unrobotic/scripts/look.mjs https://example.com
```

## What it runs on your computer

- `check.mjs` reads the file or the address you give it and prints what it found.
- `look.mjs` opens that address in a browser and saves pictures in the folder `unrobotic-shots`, or another one you name. Every form it fills in is stopped before it is sent.
- If Playwright is missing, Claude installs `playwright-core` in a temporary folder, outside your project.
- Claude searches the web for your trade and reads competitors' pages.

The skill has no account, no key and no tracking, and it changes no Claude settings.

## Good to know

- It is for websites. Dashboards and apps have other needs.
- It can't promise a place on Google or a mention by an AI assistant. Nobody can.
- It has been tested with Claude Code. Other tools that read skills may work, but that hasn't been tried.
- Empty phrases are listed in English and Serbian so far.

## Help make it better

Seen a new sign that a page came from a generator? [Open an issue](https://github.com/kamberk/unrobotic/issues/new/choose) with a picture. Want your language in the list? Add it to [phrases.json](skills/unrobotic/scripts/phrases.json) and send a pull request.

## Credits

unrobotic joins the best ideas from five packages in a single skill, written from scratch: [frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) by Anthropic, [impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus, [skills](https://github.com/molveau/skills) by Stanislas Molveau, and [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) and [agent-skills](https://github.com/vercel-labs/agent-skills) by Vercel. What came from whom, and where we disagree, is in [CREDITS.md](CREDITS.md). None of them took part in this or endorses it.

## Licence

[MIT](LICENSE). Use it, change it, sell the websites you make with it.
