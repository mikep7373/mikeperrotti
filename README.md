# Mike Perrotti: mikeperrotti.com

Hand-coded static site built from the Deliberate Media brand blueprint (July 2026).
No framework, no build step, no dependencies.

**To view it:** double-click `index.html`. Every page works this way, with one
exception noted below. An internet connection is needed for the Google Fonts.

**To serve it properly** (recommended, and required if you want `404.html` to
render correctly):

```
cd mikeperrotti
python3 -m http.server 4321
```

Then open <http://localhost:4321>.

`404.html` deliberately uses root-relative paths (`/css/style.css`), because a
404 is served from any URL depth in production and relative paths would break.
The side effect is that it looks unstyled when opened straight off the disk.

**To deploy:** upload the folder contents to any static host (Netlify, Vercel,
Cloudflare Pages, S3, or ordinary shared hosting). There is nothing to build.

## Structure

```
index.html          Home. The 8-section guided argument from the blueprint
about.html          About Mike. Origin story, beliefs, credentials
speaking.html       Keynotes. 3 signature talks, reel slot, event-planner block
workshops.html      Workshops & PD. Formats, sample outline, logistics FAQ
consulting.html     Consulting. Who it's for, engagement shapes, Listen/Plan/Build/Sustain
results.html        Results. 3 program case stories, testimonial slots
resources.html      Resources. Lead magnet, article index
book.html           Book Mike. 6-field form + FAQ accordion (FAQPage schema)
privacy.html        Privacy
404.html            Not found
articles/           Blog template + first published post
assets/             favicon, one-pager (HTML source + rendered PDF)
css/style.css       Full design system, one file, sectioned and commented
js/main.js          Nav, reveal, sticky CTA, form validation, analytics events
robots.txt          + sitemap.xml
```

## Design tokens

Defined once at the top of `css/style.css`:

| Token | Hex | Use |
|---|---|---|
| `--sky` | `#7EB8DA` | Identity only. **Never text on white** (2.15:1) |
| `--sky-light` | `#B8D8EB` | Small text on Slate grounds (4.66:1) |
| `--slate` | `#2E5E7E` | Headlines, dark bands, nav |
| `--yellow` | `#FFC93C` | Actions only, the "one yellow rule" |
| `--ice` | `#EFF6FB` | Alternating section bands |
| `--ink` | `#1F2A33` | Body text |

Type is Fraunces (headlines) + Inter (body/UI), both Google Fonts, fluid via `clamp()`.

Every text pair used on the site clears WCAG AA (verified: body 14.6:1, muted 6.2:1,
headings 7.0:1, ink-on-yellow 9.5:1, white-on-slate 7.0:1). Sky Blue is deliberately
excluded from text roles on light grounds.

## Before launch: the wiring checklist

1. **Form endpoint.** `#booking-form` in `book.html` has no `action`. Add one
   (Formspree / Netlify Forms / CRM webhook) and the script stops intercepting and
   lets the browser submit normally. A honeypot field (`company_website`) is
   already in place. Same pattern for `#newsletter-form` and `#lead-magnet-form`.
2. **Scheduler.** `book.html` has a commented `data-cal-link` slot for the Cal.com /
   Calendly inline widget beside the "Rather just talk?" card.
3. **Analytics.** Drop in Plausible or GA4; `js/main.js` already fires
   `form_start`, `form_submit`, `newsletter_signup`, `pdf_download`, `email_click`,
   and `cta_book_*` events via whichever library is present.
4. **Social links.** LinkedIn currently points at `linkedin.com`. Swap for Mike's
   real profile, and delete the icon rather than link a dead account.
5. **Domain.** Canonical tags, OG URLs, and `sitemap.xml` all assume
   `https://mikeperrotti.com`. 301 the Google Sites URL and `teachwiththekey.com`.
6. **OG image.** `assets/og-image.jpg` (1200×630) is referenced but not yet created.

## Photography

Every image slot renders an art-direction note instead of grey stock, so nothing
looks broken pre-shoot and the shot list travels with the markup. Each has a
commented `<img>` tag directly above it. Drop the file in `assets/`, uncomment, then
delete the `.media__placeholder` div. Alt text patterns are in the comments.

## Speaker one-pager

`assets/onepager.html` is the source; the PDF is rendered from it. After editing:

```
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless \
  --no-pdf-header-footer \
  --print-to-pdf=assets/mike-perrotti-speaker-onepager.pdf \
  http://localhost:4321/assets/onepager.html
```

It is tuned to fill exactly one Letter page (content height == 1056px). If you add
content, re-check the page count. Two pages defeats the purpose.

## Content that still needs Mike

Marked with `TO CONFIRM` comments in the source:

- **Testimonials.** Six `.quote--pending` slots (home, speaking, workshops, results ×3).
  Remove the `--pending` modifier when a real quote lands; the component is already
  built for the multi-quote layout so growth is a content edit, not a redesign.
- **Program specifics** in `results.html`: club size, years running, any outcome
  Mike can speak to firsthand. The stories are written from the blueprint's facts
  and are deliberately unquantified; **do not add a number he can't source.**
- **Articles 2–5** on `resources.html` are listed as "Coming soon" with no dead links.
  `articles/first-five-minutes.html` is the working template.

Per the blueprint's positioning rule, the site never fakes seniority. No invented
logos, no "trusted by districts nationwide." The `consulting.html` "Straight answer"
card owns the newness on purpose.

## Copy standard

Keep new copy consistent with the pass already applied:

- **Em-dashes** appear only where they enclose a parenthetical that itself contains
  commas, so a comma would be ambiguous. Six remain site-wide, in three pairs:
  the "locked door in education" list on `speaking.html` and the one-pager, and the
  "specific thing" list in the article. Everywhere else, use a comma, colon, period,
  or restructure the sentence.
- **En-dashes** are correct and intended for ranges (`6–8 weeks`, `0:00–0:25`) and
  compound relationships (`student–teacher`). Don't convert these.
- **Middots** are for chips, spec rows, and metadata labels (`Behavior · Coming soon`).
  Inside a sentence or paragraph, use commas.
- **Avoid** the blueprint's banned words (synergy, solutions, leverage, stakeholders,
  best-in-class, 21st-century learners, utilize) and the `X isn't Y. It's Z.`
  inversion. The one deliberate exception is Mike's belief statement on the About
  page, which is the blueprint's own line and is meant to repeat verbatim.

`.dev/copyedit.py` is the one-off script that applied this pass. It's kept as a
record of exactly what changed and is safe to delete.

## Implementation notes worth knowing

- **`.js` guard.** An inline script in every `<head>` adds `.js` to `<html>`; the
  reveal-on-scroll rules are scoped to it. If `main.js` is ever blocked or 404s, the
  page renders fully visible rather than blank.
- **Reveal fallback.** If IntersectionObserver delivers nothing within 2s, the effect
  is abandoned and everything is shown. Same reasoning as above.
- **Mobile nav visibility is not transitioned.** It must flip on the same tick the
  panel opens or the first link isn't focusable yet; a transitioning `visibility`
  can also leave a closed menu covering the page. Opening fades in, closing is immediate.
- **Sticky mobile CTA** appears past 50% scroll and hides while the footer CTA band is
  on screen, so the same ask never stacks on itself.
- `prefers-reduced-motion` is respected throughout, including the reveal rules.
