# Build

Use the stack the project already has. For a new simple site, plain HTML and CSS or a static generator is enough. Do not add a framework, a UI kit or an animation library that the page does not need.

## Phone first

- The base CSS is the phone. Wider screens are added with `min-width` queries. Not the other way round.
- Nothing scrolls sideways from 320px up. Usual causes: a fixed width, `100vw`, a long word, a grid column without `minmax(0, 1fr)`, a flex child without `min-width: 0`.
- Things people tap are 44px high, with space between them. 24px is the absolute floor.
- Text 16px or more, small print not under 12px, form fields 16px or an iPhone zooms in.
- Tables become cards or rows with the column name next to the value. A table that scrolls sideways inside its own box is the second choice.
- The order on the phone is a decision too: what is it, price, proof, action. Not the desktop columns stacked by accident.
- `env(safe-area-inset-*)` for bars at the edge of the screen. No `user-scalable=no`.

## Menu

- A real `button` with `aria-expanded`, a name, and links that are in the HTML.
- It closes with the button, with Escape and after a link is tapped. The page behind does not scroll.
- **Known trap:** a header with `pointer-events: none` passes it on to the menu inside. The menu opens, looks perfect in a screenshot, and no link reacts. That is why the menu gets tapped and not only photographed.

## Forms

- As few fields as you need to reply. Name, contact, what they want.
- A visible `label` for every field. A placeholder is an example, not a label.
- The right `type`, `name`, `autocomplete` and `inputmode`, so the phone shows the right keyboard and fills in the rest.
- The button stays active until the form is being sent, then shows that it is working and cannot be pressed twice.
- Errors sit next to the field, say how to fix it, and are connected with `aria-describedby`. The focus goes to the first one. What was typed is never lost.
- After sending: what happens next and when. Not just "Thank you".
- The form works without JavaScript if the server allows it. Spam traps must be invisible to people and to screen readers.
- **No server yet?** The form writes a finished email and opens the visitor's email app. It says that the visitor still has to press send, shows the text with a copy button in case nothing opens, and has one marked place for the server address later. Never build a form that only pretends to send. From the day a server stores data, the page needs a privacy note.

## For everyone

- `button` for actions, `a` for places. No clickable `div`.
- Everything works with the keyboard, and the focus is visible. Never remove the outline without putting a better one in.
- `lang` on the page. One `main`. A skip link.
- Colour is never the only signal: an error also has text.
- Hidden menus and panels are really hidden (`hidden`, `inert` or `display: none`), not just moved off the screen.

## Speed

Aim for the "good" values on a phone: largest content in 2.5 s, reaction in 200 ms, layout shift under 0.1. ([web.dev](https://web.dev/articles/vitals))

1. **Send less JavaScript.** Most company sites need a menu and a form. If a framework is there, keep components on the server and load heavy parts only where they are used.
2. **Pictures at the size they are shown.** `srcset` and `sizes`, WebP or AVIF, `width` and `height` always. The main picture of the first screen is not lazy and gets `fetchpriority="high"`. Everything below is `loading="lazy"`.
3. **Fonts.** One or two, self-hosted, cut down to the letters in use, `font-display: swap`, the main one preloaded.
4. **Other people's scripts last.** Analytics, chat, maps and video after the content, or after a tap. A video or map starts as a picture.
5. **Requests in parallel.** Do not wait for one before starting the next when they do not depend on each other.
6. **Very long pages only.** `content-visibility: auto` with `contain-intrinsic-size` on sections below the first screen makes the phone draw the top sooner.
   **Known trap:** jumps to an anchor or a form then land in the wrong place, because the heights are guesses. Switch it off with a class on `html` just before the jump. Full-page screenshots show empty sections for the same reason, so scroll while taking them.
7. Animate `transform` and `opacity`. Never `transition: all`.

## Small things people feel

- `color-scheme` and `theme-color` match the page.
- `scroll-margin-top` on anchors, so a fixed header does not cover the heading.
- `text-wrap: balance` on headings. A non-breaking space between a number and its unit.
- Long words, long names and missing pictures do not break the layout.
- A 404 page that helps. A share picture that shows the business.
