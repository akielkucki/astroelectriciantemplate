# Electrician lead site template (Astro + Tailwind)

A fast lead site for an electrical contractor, built from the HVAC template and restyled with [Tailwind CSS](https://tailwindcss.com) v4. The demo is **DMY Electric**, whose van shows backup power as the specialty (Generac, EcoFlow, Anker), so the site leads with generators and home batteries and covers repairs, panels, EV chargers, lighting, and remodel wiring too.

It's built with [Astro](https://astro.build) 7. Pages, the layout, and every section are `.astro` components styled with Tailwind utility classes. The output in `dist/` is static HTML, one CSS file, and one small JS file, with no framework runtime in the browser.

The header has full-width dropdown menus for **Services**, **Areas**, and **Resources**. Each item gets its own page from a dynamic route (`[slug].astro`), so the demo builds 48 pages: 7 main pages, 11 service pages, 22 town pages, and 8 resource guides.

**Every business detail lives in [`site.json`](site.json).** Homeowner guides live in [`resources.json`](resources.json). Change them, rebuild, and you have a new contractor's site.

## What is real and what is a placeholder

| Real (from the van and the client) | Placeholder (confirm before launch) |
| --- | --- |
| Name: DMY Electric | Home town and service area (Doylestown, Bucks and Montgomery County) |
| Phone: (267) 988-3098 | Hours, email, street address |
| Google rating: 5.0 from 18 reviews | License number (`PA HIC #PA000000`) |
| Backup power brands: Generac, EcoFlow, Anker | The three sample projects (`"sample": true`) |
| | All photos (Pexels stock, see below) |

`launchTodo` in `site.json` lists the open questions, and `npm run build` prints them in the launch checklist.

## Quick start

Requires Node 22.23.4 or newer (Astro 7's minimum).

```powershell
npm install
```

```powershell
npm run dev
```

Opens a server at http://localhost:4322 (set in `astro.config.mjs`, so it can run next to the HVAC template on 4321).

```powershell
npm run build
```

Writes the finished site to `dist/`, then prints page counts, raw and gzip sizes, any copy problems, and a **launch checklist** of what is still placeholder. `npm run preview` serves the built `dist/` locally.

## Deploy (Cloudflare)

The demo is live at https://dmy-electric.alex-kielkucki.workers.dev. It runs as a Cloudflare Worker that serves `dist/` as static assets (Cloudflare's current home for what used to be Pages), set up in [`wrangler.jsonc`](wrangler.jsonc).

```powershell
npm run deploy
```

Builds the site, then uploads `dist/` with `wrangler deploy`. Only changed files are uploaded. The first time on a new machine, log in with `npx wrangler login`.

- `site.url` in `site.json` is the live address, so canonical links, the sitemap, and schema point there. Change it when the client's own domain is connected (Cloudflare dashboard: Workers & Pages, dmy-electric, Settings, Domains & Routes).
- While `demo.enabled` is true, every page is `noindex` and robots.txt blocks crawlers, so the demo stays out of search results.
- Folder URLs work with or without the trailing slash (`/services/generators` redirects to `/services/generators/`).

The `dist/` folder also works on any other static host (Netlify, GitHub Pages, S3). Build command: `npm run build`. Output folder: `dist`.

## The hero

The hero does one job: say what the company does, prove it, and offer two next steps. Top to bottom:

1. **Rating eyebrow**: five stars, "5.0 on Google · 18 reviews" (from `reviews.google`). Add `reviews.google.url` and the pill links to the Google listing and the rating goes into schema.
2. **Headline**: two lines, the second in yellow (`seasonal.<season>.hero.h1`).
3. **One support line** (`hero.support`).
4. **Two buttons**: Call (primary, yellow) and a written quote (secondary, jumps to the form with `hero.topic` preselected).
5. **One reassurance line** (`hero.reassure`).
6. **One photo** (`photos.hero`).

There are no cards, quotes, or notes in the hero on purpose: one message, one primary action, social proof next to it. The featured review and second CTA card from the HVAC template are gone.

## Styling with Tailwind

- **Tokens** are in [`src/styles/global.css`](src/styles/global.css) under `@theme`: colors from the van (`ink` navy, `volt` yellow, `sky` blue), fonts, the `nav` breakpoint (1120px, where the menu becomes a drawer), and the marquee animation. Change a color there and it changes everywhere.
- **Two custom utilities** are defined there too: `wrap` (the page container) and `eyebrow` (the small mono label).
- **Shared class strings** live in [`src/lib/ui.ts`](src/lib/ui.ts): `btn(variant, size)` for buttons and `ui.*` for headings, leads, section spacing, row lists, and long-form text. Keep every class written out in full there so Tailwind can find it.
- **Interactive states are data attributes** set by `src/scripts/site.js`, styled with Tailwind variants: `data-open` on the nav drawer, `data-hidden` on the mobile dock, `data-invalid` on form fields, `data-paused` on the marquee. Dropdown panels and FAQ answers use the `hidden` attribute, and the toggles use `aria-expanded` (`group-aria-expanded:` variants).
- There is no scoped `<style>` anywhere.

## Menus

- **Desktop (1120px and wider):** Services, Areas, and Resources open full-width dropdown panels on hover or click. Escape or a click outside closes them.
- **Below 1120px:** the menu button opens a full-screen menu that fills everything under the header. Sections open one at a time (the one you tap scrolls to the top), links sit in two columns on phones and one column under 360px, and groups sit side by side on tablets. Call, Text, and Request stay pinned at the bottom with the hours. While it is open the page behind does not scroll and is `inert`, so keyboard focus and screen readers stay in the menu. Escape, the X, or any link closes it.

## Photos (Pexels examples)

Every photo is a Pexels stock example, referenced by id:

```json
"photo": { "pexels": 37929911, "alt": "Home battery and inverter system on a garage wall", "need": "A finished EcoFlow or Anker install." }
```

`src/lib/prepare.ts` turns the id into a cropped `images.pexels.com` URL at the photo's `width` and `height`, plus a half-size `srcset` entry. Pexels photos are free to use without attribution. Each one is flagged in the launch checklist and in an HTML `CLIENT:` comment.

To swap in a real job photo, put the file in `public/assets/img/`, replace `"pexels": <id>` with `"src": "assets/img/<file>"`, and set `width` and `height` to the file's pixel size.

## Swapping in a real contractor

Work top to bottom through `site.json`, then run `npm run build` and clear every item on the launch checklist.

| Key | What it controls |
| --- | --- |
| `demo.enabled` | Demo bar, `noindex` on every page, and a `Disallow: /` robots.txt. **Set to `false` at launch.** |
| `launchTodo` | Free-form launch questions, printed in the checklist. Empty it when they are answered. |
| `season` | `"auto"` (Nov to Mar is winter, Apr to Oct is summer), `"winter"`, or `"summer"`. Picks the hero headline, sample texts, and closing band from `seasonal`. |
| `site.url`, `site.ogImage` | Canonical links, sitemap, schema, and the link-preview image. |
| `business.*` | Name, legal name, tagline, year founded, license, `insured`, `permits`, and `brands`. The trust strip is built from these and skips anything empty or false. |
| `contact.*` | Phone (E.164) and display, SMS number (empty hides every "Text us" link), email, address, response note. |
| `hours.*` | `display` on the page, `schema` for schema.org, `allDay: true` shows "24/7 dispatch" (only if true). |
| `area.*` | Primary town, region, intro, building types, and the town lists by county. Towns can be objects with `homes` and `note` for local detail. |
| `nav.*`, `areasPage` | Dropdown labels, hubs, and CTA columns; the areas page heading. |
| `seasonal.winter` / `seasonal.summer` | `hero` (`h1` lines, `support`, `cta`, `topic`, `reassure`), `sms` sample and auto-reply, and `closing`. |
| `form.*` | Endpoint, button, chips, placeholder, `showEmail`, `consentCheckbox`, consent text, SMS provider name. |
| `servicesSection`, `servicesPage`, `serviceGroups[]`, `services[]` | Homepage split, services hub, groups, and one page per service. `path: "repair"` puts a service on the navy half of the homepage split; `home: false` leaves it off the homepage. |
| `steps[]` | The four "How it works" steps. |
| `reviews.google` | `rating`, `count`, `url`. Drives the hero eyebrow and the trust strip. Only a Google rating with a `url` and no `sample` flag goes into schema. |
| `reviews.items` | Real reviews (`quote`, `name`, `town`). The reviews section stays hidden while the list is empty. |
| `marquee` | The brand strip under the hero. Items can be names or `{ "name", "logo" }`. |
| `about`, `projectsSection`, `projects[]` | About paragraph and three recent jobs. |
| `plan.*` | The generator maintenance plan. Empty `price` shows `priceFallback`. `topic` picks the form chip. |
| `faq[]` | Homepage questions, also output as `FAQPage` schema. |
| `photos.*` | Hero, steps, and services-hub photos (`pexels` or `src`, `width`, `height`, `alt`, `need`). |
| `legal.*` | Last-updated date and retention sentence for Privacy and Terms. |

Any string can reference another value with `{{double.braces}}`, like `"Call {{contact.phoneDisplay}}"`.

Anything marked `"sample": true` shows only while `demo.enabled` is true, with a "Sample" tag, and is dropped from the build otherwise, so invented jobs or reviews can never ship.

## Homepage order

[`src/pages/index.astro`](src/pages/index.astro) is a list of section components. Move or delete a line to change the page, and renumber the `idx` props.

1. `<Hero />`, `<Marquee />` (brands), `<About />`
2. `<ServicesSplit />` (01): repairs on navy, planned work on light gray
3. `<Projects />` (02), `<TrustStrip />`
4. `<RequestSection />` (03): form beside the SMS demo
5. `<HowItWorks />` (04), `<Reviews />` (when real ones exist), `<ServiceArea />` (05)
6. `<Maintenance />` (06): generator maintenance plan
7. `<Faq />` (07), `<Closing />` (yellow call band)

## The form and texts

The form posts JSON to `form.endpoint` (`name`, `phone`, `email`, `topic`, `issue`, `consent`, `page`, `submittedAt`). The endpoint should text the owner, send the customer the auto-reply, log a Google Sheet row, and return any 2xx status, with CORS allowed from the site's domain.

- **`endpoint` empty** (demo mode): the form waits 1.2 seconds, then shows the success state. Nothing is sent.
- **Preview the error state:** add `?form-error` to the URL.
- **Preselect a chip from a link:** `/contact/?topic=EV%20charger#request`, or `<a href="#request" data-topic="Generator">` on the same page.
- A hidden honeypot field (`website`) catches simple bots.

## Build checks

`npm run build` stops with an error on:

- any em dash in the output, including meta tags, alt text, and schema
- any `{{token}}` left unresolved
- a banned font family (Inter, Geist, Space Grotesk, Roboto, and others) as the first choice in any `font-family` (fallbacks in a system stack, like Tailwind's preflight, are fine)

It warns on banned phrases ("seamless", "elevate", "top-rated", and so on), missing values, and pages over the size budget (HTML 110 KB, CSS 50 KB, JS 15 KB raw). The report also prints gzip sizes, which is what visitors download. The van's tagline, "Elevated Power Solutions", is left off the site because "elevate" is on the banned list.

## Project layout

```
site.json                      all business details (edit this)
resources.json                 homeowner guides (edit this)
astro.config.mjs               site URL, URL format, dev port, Tailwind (Vite plugin), and the build checks
public/                        favicon.svg, assets/img/ (the client's real photos go here)
src/
  styles/global.css            Tailwind import, @theme tokens, wrap and eyebrow utilities, base styles
  lib/ui.ts                    shared Tailwind class strings: btn(), headings, leads, lists, prose
  lib/prepare.ts               turns site.json + resources.json into page data (URLs, Pexels photos, rating, checklist)
  lib/site.ts                  exports `site` plus url(), abs(), requestHref(), comment()
  lib/schema.ts                JSON-LD (Electrician) for each page
  layouts/Base.astro           <head>, meta, schema, skip link, demo bar, header, footer, dock, site script
  pages/                       homepage, services, areas, resources, contact, privacy, terms, sitemap, robots
  components/                  Header, MegaMenu, Footer, Dock, LeadForm, SmsDemo, Steps, RequestBand, Closing,
                               PageHead, CallCtas, Crumbs, FaqList, AreasList, Photo, Stars, Marquee
  components/home/             Hero, About, ServicesSplit, Projects, TrustStrip, RequestSection,
                               HowItWorks, Reviews, ServiceArea, Maintenance, Faq
  components/icons/            IconPhone, IconArrow, IconBolt, IconCheck
  scripts/site.js              dropdown menus, drawer, FAQ, chips, form states, SMS preview, dock
  integrations/site-checks.ts  copy checks, size budget, and launch checklist after each build
```

Astro 7 trims whitespace between tags the way JSX does. When two inline elements on different lines need a space between them, write `{' '}`.

## Fonts

Satoshi loads from Fontshare and JetBrains Mono from Google Fonts. To self-host: put the `.woff2` files in `public/assets/fonts/`, add `@font-face` rules at the top of `src/styles/global.css`, remove the font `<link>`s in `src/layouts/Base.astro`, and update the fonts paragraph in `src/pages/privacy.astro`.

## Before launch

Run `npm run build` and clear the launch checklist. Also have the client read Privacy and Terms (plain-language starting points, not legal advice), search `dist/` for `CLIENT:` comments, and check every FAQ promise against how the shop really works.
