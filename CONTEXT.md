# LycanForge Current Context

Last updated: 2026-12-03. Read `AGENTS.md` first for the durable rules; this file is the handoff for the current, still uncommitted, working tree.

## Latest update (2026-12-03, third round): 3D missing on older laptops

The owner's 2nd-gen Core i5 laptop stopped showing the 3D home page after commit 957577e. Two causes:

1. `lightHomeReason()` kept the light page for `deviceMemory <= 2` or `<= 2` cores. Browsers round memory down, so 4 GB machines often report 2 GB and never got the 3D.
2. The 3D only replaced the light page if the visitor had not scrolled; on a slow CPU the chunk takes seconds, so any early scroll meant no 3D and no explanation.

Fix: `lightHomeReason()` now only covers Data Saver and 2G; `isLowEndDevice()` makes `HomeExperience` render at DPR 1 without MSAA instead. `Home.tsx` offers a "Switch to the interactive version" button when the chunk arrives while the visitor is reading, and switches on its own when they scroll back to the top. Verified in the browser pane with an artificial 4-second chunk delay: button appears, click switches and resets to the top, returning to the top switches. Not yet confirmed on the owner's laptop.

## Earlier update (2026-12-03, second round): stable case-study stage, light-first home, consistency

### Why the "Choose a case study" stage shook (diagnosis)

1. The mobile details panel rendered only the active project, so its height changed with each project's text; the measured band changed, and the card resized mid-scroll.
2. Every card floated continuously and the gallery invalidated every frame, so it never sat still.
3. A long dwell plus heavy scroll damping made the cards lag well behind the finger, then catch up.
4. Crossfading two cards in the same spot produced ghosting.
5. iOS overscroll bounce moved the whole Drei scroller.
6. Each card's texture suspended the whole canvas, including the DOM overlay, so the page blanked while images loaded.

### Fixes

- **Stage**: the details panel grid-stacks every project (inactive ones `invisible` + `inert`), so its height is constant (353px at 375×812 on every project). On mobile the cards slide sideways one at a time with an edge fade; there is no float and they are not clickable (the panel holds the links). Desktop keeps the vertical track and float. Cards invalidate only while their damping is still moving. `DWELL` is 0.08 (was 0.16). Touch devices use damping 0.1, `overscroll-behavior: none` and proximity scroll-snap anchors (added to Drei's `fill`) at each chapter and project step. Each `DreiImage` has its own `Suspense`.
- **Light-first home**: `Home.tsx` renders the DOM page (`StaticOverlay` in `HomeJourney.tsx`) immediately and lazy-loads `HomeExperience.tsx` (Three.js). It switches to 3D only if the visitor has not scrolled. `lightHomeReason()` keeps the light page for Data Saver and 2G-class connections, plus reduced motion and no WebGL (the memory/core gate was removed in the third round). `PerformanceMonitor` drops the DPR to 1 on decline; MSAA is off on DPR ≥ 2 screens.
- **File split**: `HomeJourney.tsx` (content, no three imports), `HtmlOverlay.tsx` (scroll-only wrapper), `HomeExperience.tsx` (lazy canvas chunk).
- **Images**: `scripts/make-image-variants.py` writes `-640.jpg` and `-960.jpg` copies of `public/projects/**` screenshots; `imageVariant()` / `imageSrcSet()` in `constants.ts` serve them (and swap the `w_` value for Cloudinary URLs). The 3D cards use 640 on mobile and 960 on desktop.
- **Header**: the connector lines between the pills are gone; they are independent at the top of the page and merge into one bar on scroll. Off the home page the logo has a "←" chip (and a "Home" label on hover at large widths) as a back-to-home hint.
- **Work page**: on touch screens only the title and the "Case study →" button open a project; the whole card is a link from `md` up.
- **Consistency**: `.cta-pill` / `.ghost-pill` share one size and shape, `.pill-sm` for compact spots; `Wordmark` component ("Lycan" + lighter "Forge") in NavBar, mobile menu and Footer; `→` internal, `↗` external links.
- **Copy**: the CAC tile was removed from the home proof section; stats are "24h first reply" and "48h proposal after our call", and the process copy, CTA and contact page say the proposal follows within 48 hours of the call.

### Verified

- `npm run lint` and `npm run build` pass. Chunks: `Home` 19 KB, `HomeExperience` 927 KB (254 KB gzip, lazy), `index` 440 KB. Sitemap 15 URLs.
- Browser pane at 375×812 and 1280×800: light page paints first then switches to 3D, snap settles to the nearest step, panel height constant, stage settles cleanly on each project, header pills separate then merged, `/work` image taps do nothing on mobile. No console errors.
- Not verified: real phones (touch momentum, iOS bounce), throttled networks on a deployed build.

## Earlier update (2026-12-03): correct portfolio, About rewrite, SEO, home-page redesign

### Content: what LycanForge actually built

`src/constants.ts` was rewritten around a `SITE` object (legal name, CAC 9364181, founded February 2026, Yola, founder, socials, WhatsApp number) and a new `Project` model with `kind: 'client' | 'product'` and `status: 'live' | 'in-development'`.

- **Client work** (`CLIENT_PROJECTS`, in this order): Atiku Support Groups Portal, ABKHD Store, PhiloPay, Jalolink, Arewa AgroVet (in development, preview build).
- **Products LycanForge owns** (`PRODUCTS`): Trova IMS, HandlePay, StudyWise AI, ResumeForge, CoSync (in development).
- Kugal Jobs was removed (not LycanForge work). Jalolink stays as client work at the owner's request (its repo is private, so there is no repo link). Sources: the owner's messages, msbello.pages.dev and github.com/Lycan-Xx.
- Screenshots for the client projects and CoSync live in `public/projects/<id>/`; the other products still use Cloudinary.
- `constants.ts` must stay free of browser-only code, because `scripts/prerender.ts` imports it under Node (`tsx`).

### Home page (`/`)

The scroll journey is now: intro, how we work, services, proof, pinned client-work stage, products, contact. `createScrollLayout()` adds `productsStart` and `ctaStart` after the pinned stage, and `CHAPTERS` lists each chapter's page for the rail and jump buttons. The gallery is driven by `CLIENT_PROJECTS` only; products are a DOM grid (desktop) / list (mobile).

- **3D "forge" sculpture** (`ForgeSculpture` in `Scene.tsx`): six rounded slabs with simple document/chart/grid faces. `createForgePoses()` defines a pose per chapter (hero stack, principles cards, services grid, proof frame, exit, closing stack on desktop); `resolveForgeKeyframes()` blends between them with `dwellEase`. It idles (gentle bob) only in the hero and only while visible, and parks/hides itself in the gallery.
- **Gallery card sizing on mobile**: `ScrollProjectSpace` measures the free band between the heading and the details panel into `src/utils/galleryBand.ts` (a plain module object, because the overlay and the canvas are separate React roots). `updateTrackLayout()` sizes the card to fit that band.
- **DOM reveals**: `ScrollOverlay` fades and drifts each chapter by its distance from the current page in `useFrame`. Desktop has a pinned `ChapterRail` (numbered dots, labels on hover/focus, `aria-current="step"`).
- **Focus safety (new, important)**: Drei's `<Scroll html>` sits in an `overflow: hidden` wrapper (`scroll.fixed`). Keyboard focus on an off-screen element made the browser scroll that wrapper, sliding the DOM layer away from the canvas. `ScrollOverlay` now resets the wrapper's scroll and jumps the real scroll position to a resting point: the nearest chapter, or the nearest project step for anything inside `#work`. Chrome may scroll the wrapper *before* `focusin` fires, so the handler measures with that shift compensated, and starts the smooth jump on the next frame.
- **Light page** (shown first; permanent for reduced motion / no WebGL / low-end): the intro is vertically centred (there is no sculpture above it), and the "Motion reduced…" note is in normal flow at the end of the page instead of fixed over buttons.
- **Navigation**: `NavBar` now shows on the home page too (logo, links, "Start a project", accessible mobile menu). Footer and floating WhatsApp button still hide on `/`; the floating button also hides on `/contact`.

### Other pages

- `/work`: filter (All / Client work / Our products) with two sections; `ProjectCard` exports `StatusBadge`.
- `/work/:id`: status badge, type/status/stack panel, visit/repo links, "Build something similar" (`/contact?ref=<id>`), highlights, screens gallery, prefilled WhatsApp, next project of the same kind. Unknown ids redirect to `/work`.
- `/about`: rewritten with verified facts (founding, CAC, founder timeline 2019 to now, hackathon/open-source recognition, what has shipped, tools). The founder card shows `SITE.founder.photo` when set, otherwise an "MB" monogram.
- `/services`: single-open accordion that works by tap (was hover-only), "Start this project" links to `/contact?service=<web|wa|sms|maint>`, process section.
- `/contact`: reads `?ref` and `?service`, sends a `context` line to `api/contact.ts` (which includes it in the email), Back button, WhatsApp quick link, proper `name`/`autoComplete`/labels.
- Routes other than Home are `React.lazy` chunks.

### SEO

- `src/seo/meta.ts` holds `PAGE_META` and `projectMeta()`; `src/components/seo/Seo.tsx` updates the existing head tags at runtime (no duplicates).
- `index.html` has a `<!-- seo:start --> … <!-- seo:end -->` block, JSON-LD (`ProfessionalService`, `WebSite`) and the DM Sans stylesheet link (the CSS `@import` was removed).
- `npm run build` now runs `vite build && tsx scripts/prerender.ts`, which writes `dist/<route>.html` and `dist/work/<id>.html` with the right head and crawlable body text, plus `dist/sitemap.xml`. `vercel.json` has `cleanUrls: true` so those files are served for clean URLs. Adding a page means adding it to `PAGE_META` and the route list in the prerender script.
- The owner's next steps are in `docs/SEO-AND-LEAD-GEN-PLAN.md`.

### Verified on 2026-12-03

- `npm run lint` and `npm run build` pass. Prerender writes 14 routes and the sitemap. Chunks: shared `index` 438 KB (143 KB gzip), `Home` 943 KB (258 KB gzip, Three.js), other routes 2–11 KB.
- Dev server in the browser pane at 1440×900 and 375×812: every chapter of the home journey, numbered project buttons, keyboard-focus jumps in both directions, reduced-motion fallback, `/work`, `/about`, `/work/abkhd`, `/contact?ref=abkhd`, `/contact?service=web`. No console errors.
- Not verified: real phones and touch momentum, a deployed build on Vercel (check `cleanUrls` serves the prerendered files), a live Resend send.

### Testing notes for the next agent

- `.claude/launch.json` starts Vite on port 3010 (`lycanforge-dev`); port 3000 was taken by another process on this machine.
- In the browser pane, find Drei's scroll container as the `div` with `overflow-y: auto` whose `scrollHeight` is several viewports, and jump with `page / (pages - 1) * (scrollHeight - clientHeight)`.
- The pane usually lacks OS focus: `element.focus()` then does not fire `focus`/`focusin`, and Motion fades advance only when a screenshot forces a frame. Dispatch a `FocusEvent('focusin', { bubbles: true })` to test focus handling, and re-screenshot before judging a faded page.
- An instant programmatic scroll followed quickly by a smooth one is unreliable in the pane; wait for scroll to settle between steps.

## Open follow-ups

- Owner to supply: the founder photo URL (`SITE.founder.photo`), any other products to add, client quotes and shareable outcome numbers.
- From the plan: privacy page (NDPA 2023), analytics events, auto-reply email, UTM capture, service landing pages, bundled icons (`@iconify/react` currently fetches icons from Iconify's API at runtime), Cloudinary delivery for `public/projects` images. (Deferring the Three.js load is done.)
- `package.json` name is still `react-example`; `README.md` still describes the AI Studio starter.
- No automated tests or visual regression yet.

## Earlier history (summary)

- 2026-10-13: pinned split-scroll "Selected work" stage, derived `SCROLL_LAYOUT`, shared `getGalleryState()`, real contact form via `api/contact.ts` and Resend, removal of the unused Gemini dependency.
- 2026-09-22: the light editorial rebuild replaced the dark particle-heavy landing page, fixed the React Router crash inside `<Scroll html>` (use `<a href>` there), and moved the canvas to `frameloop="demand"` with a 1.5 DPR cap.
