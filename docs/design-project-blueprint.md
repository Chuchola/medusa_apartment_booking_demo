# Design project blueprint (agent instructions)

You are reading this to build a static design project for a new website, modelled on the `design/`
folder of the FoodDeliv project (a food delivery marketplace: 39 pages, ~70 Pug components,
~9,000 lines of Pug). The new site has a different product, brand and pages; the **architecture,
conventions and workflow below stay the same**. This file is self-contained: you do not need the
FoodDeliv repository to follow it.

Before writing anything, fill in the brief in section 11 with the user (product, actors, pages,
tokens, demo data). Ask only for what you cannot infer; propose defaults for the rest.

---

## 1. What you are building

- A **clickable prototype made of real HTML pages**, not images. Later a developer ports the markup
  and Tailwind classes into the real frontend (Next.js etc.) almost 1:1, so write production-grade
  markup: semantic elements, accessible labels, responsive classes.
- **Single source of truth is Pug** (`design/pug`). Every `design/<NN_page>/code.html` is generated.
  Never edit generated HTML by hand.
- **One linked site**: every page links to the others; a start page lets the viewer pick an actor
  (role) and opens that actor's first page.
- **No backend**: forms and buttons only demonstrate their design states (validation messages,
  "Changes saved", status switches). No network calls, nothing persists except the chosen actor.
- **Responsive is mandatory**: desktop (1024px+), tablet (768–1023px), mobile (<768px). No horizontal
  scroll at 375px.
- UI copy is in the language the brief names (FoodDeliv: English); code comments in English.

## 2. Folder structure

```text
design/
├── index.html                     # generated: redirect to 00_start_page
├── 00_start_page/code.html        # design-only: actor choice + list of all pages
├── 01_headers/code.html           # showcase: header in every state × 3 breakpoints
├── 02_footers/code.html           # showcase: footer × 3 breakpoints
├── NN_<page_name>/                # one page of the site
│   ├── code.html                  # generated from pug/pages/NN_<page_name>.pug
│   └── images/                    # that page's images (jpg/png); other pages may reference them
├── 99_not_designed_page/          # stub for links to pages that have no design yet
├── pug/
│   ├── build.mjs                  # renders pages/*.pug -> ../<name>/code.html, prettier-formatted
│   ├── layouts/
│   │   ├── page.pug               # real page: head, sticky header, main, footer, "All designs" button
│   │   └── showcase.pug           # component showcase page (neutral grey canvas, breakpoint frames)
│   ├── components/
│   │   ├── routes.pug             # PAGES map, notDesigned(), withRole(), actorScript
│   │   ├── icons.pug              # ICONS map + mixin icon(name, classes, strokeWidth)
│   │   ├── logo.pug               # logo mixin, sizes lg/md/sm
│   │   ├── header.pug             # header(state, size) + per-state data + account menus
│   │   ├── footer.pug             # footer(size)
│   │   ├── site.pug               # siteHeader(state), siteFooter(): responsive wrappers
│   │   ├── section.pug            # CONTAINER, pageSection, sectionTitle, shared image paths
│   │   ├── showcase.pug           # BREAKPOINTS, stateHeading, breakpoint (showcase helpers)
│   │   ├── form.pug               # fields, checkboxes, buttons, form behaviour scripts
│   │   ├── <shared-card>.pug      # cards reused by several pages (product card, pagination…)
│   │   └── <page-group>/*.pug     # sections of one page or page group (home/, checkout/, profile/…)
│   └── pages/NN_<page_name>.pug   # page = extends layout + include sections + call mixins
└── tailwind/
    ├── tailwind.config.js         # design tokens
    ├── input.css                  # @tailwind base; @tailwind components; @tailwind utilities;
    └── styles.css                 # generated; linked by every page as ../tailwind/styles.css
```

`NN_` sets order and is the page's short id shown on the start page. New pages take the next free
number; numbers are never reused. Reserve `00`–`02` for start page and showcases, `99` for the stub.

## 3. Build and preview

Root devDependencies: `pug@3`, `prettier@3`, `tailwindcss@3.4` (same major/minor as the real
frontend, so classes behave identically; build locally, do not use the Play CDN).

```jsonc
// root package.json scripts (<pm> = the repo's package manager)
"design:build": "node design/pug/build.mjs && <pm> run design:css",
"design:css": "tailwindcss -c design/tailwind/tailwind.config.js -i design/tailwind/input.css -o design/tailwind/styles.css"
```

`design/pug/build.mjs`:

```js
// Renders design/pug/pages/<name>.pug to design/<name>/code.html.
import { mkdir, readdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import pug from "pug"
import * as prettier from "prettier"

const pugDir = path.dirname(fileURLToPath(import.meta.url))
const designDir = path.dirname(pugDir)
const pagesDir = path.join(pugDir, "pages")

for (const file of (await readdir(pagesDir)).filter((f) => f.endsWith(".pug"))) {
  const name = path.basename(file, ".pug")
  const html = pug.renderFile(path.join(pagesDir, file), { basedir: pugDir })
  const formatted = await prettier.format(html, { parser: "html", printWidth: 160 })
  await mkdir(path.join(designDir, name), { recursive: true })
  await writeFile(path.join(designDir, name, "code.html"), formatted)
}

const START_PAGE = "00_start_page/code.html"
await writeFile(
  path.join(designDir, "index.html"),
  `<!doctype html>\n<meta charset="UTF-8" />\n<meta http-equiv="refresh" content="0; url=${START_PAGE}" />\n<title><Brand> design</title>\n<a href="${START_PAGE}"><Brand> design</a>\n`
)
```

`tailwind.config.js` → `content: [path.join(__dirname, "..", "**/*.html"), path.join(__dirname, "..", "pug/**/*.pug")]`.

Preview: a tiny Node static server (`.claude/scripts/serve-design.mjs <port>`, default 4173) that
serves only `design/` (reject paths outside it, serve `index.html` for folders, `cache-control:
no-cache`, content types for html/css/js/svg/png/jpg/webp/woff2). Register it in
`.claude/launch.json` as `design` and open pages through it — `file://` breaks the relative CSS path.

## 4. Design tokens

All visual values come from `theme.extend` in `tailwind.config.js`. Arbitrary values (`[#hex]`,
`[13px]`) are rare exceptions. Define these groups for the new brand (FoodDeliv values as reference):

| Group | Define | FoodDeliv reference |
|---|---|---|
| Fonts | `sans` (UI), `mono` (numbers, codes, prices, ids) | Plus Jakarta Sans 400–800, JetBrains Mono 500–700, from Google Fonts in `<head>` |
| Primary | `primary.DEFAULT/50/100/500/600`, `<name>-hover`, `<name>-subtle`, `on-primary` | coral `#F95738`, hover `#E44324`, subtle `#FFF1EE`, on-primary `#FFF` |
| Secondary & status | success (+ soft bg), info/active, rating/warning, error | green `#006E2D`, `success-soft #EBF7EE`, `delivery-active #0284C7`, `amber-rating #F59E0B`, error `#BA1A1A` |
| Text | main, muted | `charcoal-pure #111827`, `charcoal-muted #6B7280` |
| Surfaces | page bg, card, field/subtle, containers, divider | `surface-cream #FDFBF7`, `surface-elevated #FFF`, `surface-subtle #F6F3EE`, `surface-container #EFECF5`, `surface-variant #E4E1EA` |
| Type scale | `display`, `headline-xl/lg/md/sm`, `body-lg/md/sm`, `label-lg/md/sm`, `data-mono`, plus `*-mobile` for the two largest | each token = `[size, { lineHeight, letterSpacing, fontWeight }]`; display 48/56 800, headline-xl 36/44 700, body-md 15/22, label-sm 11/14 |
| Spacing | `space-2xs…3xl`, `gutter`, `gutter-sm`, `gutter-lg` | 0.125, 0.25, 0.5, 1, 1.5, 2, 3, 4.5 rem; gutters 1.5/0.75/2 rem |

Recurring shapes (adapt radii and shadows to the brand mood, then use them everywhere):
- card: `bg-surface-elevated rounded-3xl shadow-sm p-6`; inner tiles `rounded-xl`/`rounded-2xl bg-surface-subtle`;
- primary button: `h-12 px-6 rounded-full bg-primary hover:bg-coral-hover text-on-primary text-label-lg font-bold shadow-md shadow-primary/20 transition-all active:scale-[0.98]`;
- secondary button: `rounded-full bg-surface-subtle hover:bg-surface-container text-charcoal-pure`;
- field: `w-full px-4 py-3 rounded-xl bg-surface-subtle text-body-md focus:bg-surface-elevated focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm`;
- container: `const CONTAINER = "max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8"`;
- account pages: `grid lg:grid-cols-12`, side column `lg:col-span-4 xl:col-span-3 lg:sticky lg:top-28`;
- eyebrow + title: small uppercase `text-label-sm text-primary tracking-widest font-bold` above
  `text-headline-xl-mobile md:text-headline-xl`;
- `:focus-visible` outline in the primary colour, set in the layout `<style>`.

## 5. Layouts

`layouts/page.pug` (real pages):

```pug
include ../components/routes.pug
include ../components/icons.pug
include ../components/logo.pug
include ../components/section.pug
include ../components/header.pug
include ../components/footer.pug
include ../components/site.pug

doctype html
html(lang="en")
  head
    meta(charset="UTF-8")
    meta(name="viewport" content="width=device-width, initial-scale=1.0")
    title
      block title
    //  Generated from design/pug - edit the .pug sources and run `<pm> run design:build`, not this file.
    link(rel="stylesheet" href="../tailwind/styles.css")
    +actorScript()
    link(rel="preconnect" href="https://fonts.googleapis.com")
    link(rel="preconnect" href="https://fonts.gstatic.com" crossorigin="")
    link(href="https://fonts.googleapis.com/css2?family=<Sans>:wght@400;500;600;700;800&family=<Mono>:wght@500;600;700&display=swap" rel="stylesheet")
    style.
      a:focus-visible, button:focus-visible, summary:focus-visible { outline: 2px solid <primary>; outline-offset: 2px; }
      summary::-webkit-details-marker { display: none; }
  body(class="bg-<page-surface> text-<text-main> antialiased")
    block header
      +siteHeader("guest")
    main(class="w-full")
      block content
    block footer
      +siteFooter()
    //- Design preview only: back to the actor choice, not part of the site
    block designNav
      a(href=PAGES.start class="fixed left-3 bottom-3 z-50 px-3 py-1.5 rounded-full border border-dashed ... text-label-sm") All designs
```

A page overrides blocks: `block header` → `+siteHeader("customer")`; empty `block header`,
`block footer`, `block designNav` for pages without them (start page, auth pages if desired).

`layouts/showcase.pug`: same head, `body(class="p-6 md:p-10 min-h-screen flex flex-col items-center gap-12 bg-slate-100")`,
a "← All designs" link, then `block content` inside `max-w-7xl`.

## 6. Component rules

- **A mixin is a component.** Every component file starts with a `//-` comment: purpose and a
  `Usage: +mixinName(args)` line, listing options. Options are one object merged with defaults:
  `- const o = Object.assign({ size: "lg" }, options)`.
- **Demo data lives next to its component** as constants (FoodDeliv: `ACCOUNT`, `DRIVER`,
  `RESTAURANT`, `ORDER`). Every page reads them from there, so names, order numbers, addresses and
  prices match everywhere. One recurring persona per actor (e.g. customer "Elena Koval", order
  "FD-89421"). Pug includes share scope, so a constant defined in an included file is visible to
  the page.
- **Icons** are inline SVG only, no icon fonts:

  ```pug
  -
    const ICONS = {
      pin: ["M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z", "M15 11a3 3 0 11-6 0 3 3 0 016 0z"],
      chevronRight: ["M9 5l7 7-7 7"],
      // 24x24 outline paths (Heroicons-outline style), one entry per icon, camelCase names
    }
  mixin icon(name, cls, strokeWidth)
    svg(class=cls fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true")&attributes(attributes)
      each d in ICONS[name]
        path(stroke-linecap="round" stroke-linejoin="round" stroke-width=(strokeWidth || 2) d=d)
  ```

  Usage `+icon("pin", "w-5 h-5 text-primary")`. Add icons to the map as pages need them.
- **Logo**: `+logo({ size: "lg"|"md"|"sm", tagline, href, label })` — a rounded square mark in the
  primary colour with an SVG glyph + wordmark with one part in the primary colour + optional small
  uppercase tagline (tagline changes per actor, e.g. "Courier", "Restaurant"; hidden at `sm`).
- **Header has states and sizes**: `+header(state, size)`, state = actor, size = `desktop|tablet|mobile`.
  Each state is a data object in `header.pug` (`HEADER_STATES[state]`): tagline, home link, nav items,
  person (name + avatar or initials), cart count, bell, a status pill (e.g. active order), profile
  dropdown items, mobile menu items. Dropdowns and the mobile menu use `<details>/<summary>`, no JS.
- **Responsive wrapper**: `site.pug`

  ```pug
  mixin siteHeader(state)
    div(class="sticky top-0 z-40 pt-2 md:pt-3 pb-2 bg-<page-surface>/80 backdrop-blur-md")
      div(class="max-w-[1440px] mx-auto px-2 md:px-6 lg:px-8")
        if state === "shop"
          div(data-actor-view="guest")
            +responsiveHeader("guest")
          div(data-actor-view="customer")
            +responsiveHeader("customer")
        else
          +responsiveHeader(state)

  mixin responsiveHeader(state)
    div(class="hidden lg:block")
      +header(state, "desktop")
    div(class="hidden md:block lg:hidden")
      +header(state, "tablet")
    div(class="md:hidden")
      +header(state, "mobile")
  ```

  `siteFooter()` does the same with `+footer(size)` inside `CONTAINER`.
- **Pages browsed by two actors** (FoodDeliv: guest and customer on home, catalogue, cart, checkout)
  use `+siteHeader("shop")`; CSS shows the header of the stored actor (see section 7).
- **Account menu in the header and the account side column** list the same items, order, labels and
  icons. Keep them in sync and say so in a comment next to both lists.
- **Account side column is responsive by default**: below `lg` only a horizontal nav strip, from `lg`
  a sticky column with an identity card (avatar, name, small stats) + nav + help card. A `size`
  option `"desktop"` forces the column for the showcase page.
- **Behaviour scripts** are separate mixins called once at the bottom of a page and bound to
  `data-*` attributes; vanilla JS in an IIFE, no libraries. FoodDeliv set:
  - `passwordToggleScript` — `[data-password-toggle=<inputId>]` swaps `eye`/`eyeOff` icons;
  - `dirtyFormScript` — `form[data-dirty-form]`: Save/Cancel disabled until a field changes, Cancel
    restores saved values, Save runs `reportValidity()` and shows `[data-saved]` "Changes saved";
  - locale-specific input masks (e.g. US phone `(718) 555-0123` with `setCustomValidity` messages).
- **Form components** (`form.pug`): `formField(f)` with `{ id, label, type, value, placeholder, icon,
  prefix, hint, link, optional, readonly, mono, autocomplete, … }` (label above, optional leading
  icon/prefix, password toggle, hint id `<id>-hint`), `fieldRow` (2 columns from `sm`), `checkbox`,
  `agreement`, `submitButton(label, icon)`, `formStep(number, title, note)`, `saveRow(label)`.
- **Design state switcher**: a page with several states (delivery status, form success/error, empty
  vs filled) gets a dashed box above the content, marked as not part of the site:

  ```pug
  //- Design preview only: not part of the site UI
  div(class="flex flex-wrap items-center gap-3 px-4 py-2.5 rounded-2xl border border-dashed border-surface-variant text-label-md text-charcoal-muted w-fit")
    label(for="xx-preview") Design preview, <what>:
    select(id="xx-preview" class="px-3 py-1.5 rounded-lg bg-surface-elevated font-mono text-data-mono shadow-sm")
      each s, k in STATES
        option(value=k selected=k === CURRENT)= s.label
  ```

  All states are rendered (or data-driven) in the page; a small script shows the selected one.
- **Accessibility**: `label for` on every field; `aria-label` on icon-only buttons; `aria-current="page"`
  in nav and breadcrumbs; `role="status"`/`role="alert"` for messages; `section`/`aside`/`nav`/`dl`
  used semantically; decorative images `alt=""`; touch targets ≥ 40px.

## 7. Navigation between pages

`components/routes.pug`, included first by both layouts:

```pug
-
  const pagePath = (name) => `../${name}/code.html`
  const PAGES = {
    start: pagePath("00_start_page"),
    home: pagePath("03_home_page"),
    signIn: pagePath("05_sign_in_page"),
    // one key per page; components link only through PAGES
  }
  // A link to a page without a design: the stub shows its name
  const notDesigned = (label) => `${pagePath("99_not_designed_page")}?page=${encodeURIComponent(label)}`
  // Auth pages pick the role tab from the hash
  const withRole = (href, role) => `${href}#${role}`

//- The actor shared pages show in the header; set on the start page, sign-in and sign-out
mixin actorScript()
  script.
    (function () {
      var KEY = "<brand>-design-actor"
      try { document.documentElement.dataset.actor = localStorage.getItem(KEY) || "guest" }
      catch (e) { document.documentElement.dataset.actor = "guest" }
      window.setDesignActor = function (actor) {
        document.documentElement.dataset.actor = actor
        try { localStorage.setItem(KEY, actor) } catch (e) {}
      }
      document.addEventListener("click", function (event) {
        var link = event.target.closest && event.target.closest("[data-set-actor]")
        if (link) window.setDesignActor(link.dataset.setActor)
      })
    })()
  style.
    html:not([data-actor="customer"]) [data-actor-view="customer"],
    html[data-actor="customer"] [data-actor-view="guest"] { display: none; }
```

(Generalise the CSS if more than two actors share pages.)

- **Start page `00_start_page`** (`extends page.pug`, empty header/footer/designNav): logo with
  tagline "Design", title "Choose who you are", one short paragraph saying nothing is saved; a grid
  (`md:grid-cols-2 xl:grid-cols-4`) of actor cards — icon tile, title, one-line persona description,
  primary CTA "Open as …" (`data-set-actor`), then the actor's page list (`NN` in mono, name,
  chevron). Below: "Component showcases" list (01, 02, sidebars). Data is an `ACTORS` array in the page.
- **Stub `99_not_designed_page`**: card with icon, "Page not designed yet" (replaced by `?page=`
  value via script, also updates `document.title`), "Go back" (history.back or home) and "All designs".
- Sign out links set the actor back (`data-set-actor="guest"`) and go to the guest home or the
  role's sign-in tab.
- Adding a page = file in `pages/` + key in `PAGES` + row in the actor list on the start page +
  replace any `notDesigned("…")` links that pointed to it.

## 8. Showcase pages

Built on `layouts/showcase.pug` with helpers from `showcase.pug`:

```pug
-
  const BREAKPOINTS = {
    desktop: { name: "Desktop Version", chip: "bg-primary-50 text-primary-600 border-primary-100", frame: "", width: "w-full / max-w-7xl" },
    tablet: { name: "Tablet Version", chip: "bg-blue-50 text-blue-600 border-blue-100", frame: "max-w-4xl", width: "max-w-4xl (approx. 768px)" },
    mobile: { name: "Mobile Device Version", chip: "bg-emerald-50 text-emerald-600 border-emerald-100", frame: "max-w-[390px]", width: "max-w-[390px]" },
  }
mixin stateHeading(badge, title, badgeClass)   //- "State 1", "LOGGED-IN STATE", "bg-slate-800"
mixin breakpoint(size, note)                    //- labelled frame; the component goes in the block
```

- `01_headers`: for each header state → `stateHeading`, then for each size → `+breakpoint(size, note)` + `+header(state, size)`.
- `02_footers`: footer in three sizes.
- Account sidebars of every actor (`size: "desktop"`).
Add a showcase for any other component that has many variants.

## 9. Page anatomy

A page file stays short; sections live in components:

```pug
extends ../layouts/page.pug

block title
  | <Brand> - Personal Details

block header
  +siteHeader("customer")

block content
  include ../components/form.pug
  include ../components/profile/account.pug
  include ../components/profile/sections.pug

  +accountPage("profile", "Personal details", "Personal details", "Your photo, name, email and phone")
    +profileName(ACCOUNT)
    div(class="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start")
      +profileEmail(ACCOUNT)
      +profilePhone(ACCOUNT)
  +dirtyFormScript()
```

Typical content patterns to reuse: hero with search, category chips, horizontal card rows, card
grids with filters + pagination, breadcrumbs, multi-step progress (`checkoutSteps(n)`), timeline,
two-column page (`lg:col-span-7` main / `lg:col-span-5` aside), sticky summary card, empty states,
status badges (soft bg + strong text), stats tiles with mono numbers.

## 10. Workflow

1. **Inputs**: the brief (section 11). The user may drop a raw export from a generator (Google
   Stitch etc.) as `design/NN_page/code.html`. Treat it as input only: read it, map its colours and
   sizes to tokens, split it into Pug components, then the build overwrites that file.
2. **Foundation first**: Tailwind tokens → `icons.pug`, `logo.pug` → header + footer with their
   showcases → `routes.pug`, start page, stub → layouts → `form.pug`.
3. **Then pages, one at a time**: sections in `components/<group>/`, page composes them. As soon as
   markup repeats on a second page, move it to a shared component.
4. **After every change**: run `<pm> run design:build`, open the page through the design server,
   check desktop width and 375px (`document.documentElement.scrollWidth <= innerWidth`), no console
   errors, every link lands on a real page or the stub, state switcher works.
5. **Repository hygiene**: no backup copies of files; generated HTML is never hand-edited; every
   generated file carries the "Generated from design/pug" comment; keep the project's agent notes
   (AGENTS.md / CLAUDE.md) updated with the design section: commands, conventions, personas.

## 11. Brief for the new project

Fill this in with the user before building:

```yaml
product:
  name: <Brand>                      # logo wordmark (one part in primary colour) and <title> prefix
  tagline: <under-logo label>        # may differ per actor
  domain: <what the site does, 2–3 sentences>
  ui_language: <English>
  locale: <phone mask, currency, address and date formats>

actors:                              # each = a start page card + a header state
  - id: guest
    title: Guest
    persona: null
    first_page: home
  - id: <customer>
    title: <Customer>
    persona: <Full Name, city, avatar image>
    first_page: <PAGES key>
  # staff / partner / admin roles…

pages:                               # [NN, PAGES key, name, actors, layout, preview states]
  - [03, home, "Home", [guest, customer], page, []]
  - [12, tracking, "Order tracking", [guest, customer], page, [placed, preparing, on the way, delivered]]
  # …

shared_components: [<product card>, <pagination>, <filters>, <account sidebar>, …]

tokens:
  font_sans: <Google Font>
  font_mono: <Google Font>
  primary: <#hex>                    # derive hover (darker) and subtle (very light tint)
  secondary: <#hex>
  status: { success: <#hex>, info: <#hex>, warning: <#hex>, error: <#hex> }
  text: { main: <#hex>, muted: <#hex> }
  surfaces: { page: <#hex>, card: <#hex>, subtle: <#hex> }
  radius: { card: rounded-3xl, control: rounded-xl, button: rounded-full }
  mood: <e.g. "warm, appetising, friendly" or "strict, dense B2B">

demo_data:                           # entities repeated across pages, defined once
  - <ORDER: number, items, totals, address, status>
  - <ACCOUNT: name, email, phone, avatar, stats>

images: <source: user-supplied / generated; stored in NN_page/images/>
```

## 12. Definition of done

- [ ] `design:build` runs clean; every `code.html` and `styles.css` regenerated.
- [ ] Start page lists every actor and page; showcases open.
- [ ] Every link goes to a `PAGES` entry or `notDesigned(...)`; no `href="#"` left except deliberate no-ops.
- [ ] Colours, fonts, sizes and spacing come from tokens; icons from `ICONS`.
- [ ] Demo data (names, numbers, totals) is identical on every page.
- [ ] Every page checked at desktop and 375px; multi-state pages switch via Design preview.
- [ ] Header account menu and account sidebar list the same items.
- [ ] Agent notes describe the design folder, commands and conventions.
