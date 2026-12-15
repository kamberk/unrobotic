# Test it yourself

All of this is your work. The owner gets a finished page and pictures, not a list of things to try. Never ask them to open a phone, connect a device, resize a window or send a screenshot.

## 1. Run the site

Start it the way the project does, or serve the built folder on a local port. Test the built version, because that is what visitors get. Stop only what you started.

## 2. Text and numbers

```bash
node <skill>/scripts/check.mjs <built folder or url>
```

- **NEVER:** fix all of them. A literal use is possible ("unlock the door"). Keep it if it is meant literally, and mention it in the report.
- **CLAIM:** for each number, add the source to `UNROBOTIC.md` or delete the number. The script finds prices, percentages, counts, deadlines and "since 2011". Numbers written as words are yours to find. Do not write a source you have not seen to make the line go away.
- **ORDER:** headings, title, description.
- **ASK:** a reason, or the replacement from `look.md`.

## 3. The emulated phone

```bash
node <skill>/scripts/look.mjs <url> [--beside <old url>] [--out <temp folder>] [--playwright <folder>]
```

It opens the page as a phone with touch, scrolls through it, taps the menu and follows a link, sends the form empty and then filled, looks for sideways scroll from 320 to 1440px, and measures the load on a slowed phone. Form data is stopped in the browser and never reaches the server. If a field refuses the test value, such as a postcode, give it a real-looking one with `--fill postcode="LS6 1AB"`. Pictures go to the output folder. Keep that folder out of the repository.

**No browser (exit code 3)?** Install `playwright-core@1.61.1` in a temporary folder, not in the project, and pass that folder with `--playwright`. It uses the Chrome or Edge on the machine. If nothing works, say in the report that the page was not looked at. Do not hand the job to the owner.

**Not covered by the script:** filters, tabs, galleries, cart, language switch, video, anything special on this page. Try these with a few lines of Playwright: tap it, check that something changed, take a picture. Photograph the longest and the last state too: the highest price, the longest name, the open panel. That is where a number breaks in two.

## 4. Open every picture

Numbers do not see ugly. Open each picture and answer, phone first:

1. **First screen, three seconds.** What is it, for whom, what can I do? If you have to search for it, so does the visitor.
2. **Is it theirs?** Cover the logo. Could this be any company in the trade?
3. **Is it alive?** Depth, real pictures, one thing that is clearly bigger. Or a tidy row of grey boxes? Dry and correct is a fail.
4. **Broken things.** Cut words, text touching an edge, a single word on a last line, uneven gaps, a picture cropped through a face, an empty area that looks like a mistake.
5. **Rhythm.** Do three sections in a row look the same?
6. **The menu and the form pictures.** Readable, complete, errors next to the fields.
7. **In a redesign, next to the old page** (`beside-phone.png`, `beside-desktop.png`). Is the new one really better? What did the old one have that is now missing? Compare with the "Keep" list line by line.

Fix the three worst things and look again. Two or three rounds are normal. If the answer to 2 or 3 is still no, go back to the idea in `look.md`. More polishing will not help.

## 5. Speed

`look.mjs` prints when the largest content appears and how much the layout shifts. If Lighthouse is available, run it too, for a phone, and fix what is under 90, starting with the largest item. Publish a score only with its date, and only after measuring the live page.

## 6. Report

Short, in the owner's language, in this order:

1. The page or a link, with pictures. In a redesign, before and after.
2. What changed and why, in a few lines a non-programmer understands.
3. In a redesign, what stayed from the old site.
4. Signs that were kept, with the reason.
5. What you tested and the result: menu, form, widths, speed.
6. What is missing: facts from the owner, pictures, numbers without a source, anything you could not test.
7. One clear question: does this direction stay, and may the other pages follow?

Then wait.
