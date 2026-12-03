# LycanForge Agent Guide

This file is the durable working contract for AI coding agents in this repository. Read `CONTEXT.md` immediately after this file for the current implementation handoff and unfinished work.

## Product direction

LycanForge is a portfolio and agency site whose home page is an immersive, scroll-driven Three.js journey. The experience must introduce the studio and its principles before revealing the project gallery. The visual language is deliberately minimal and editorial: pale sky, muted sage, warm cream, dark ink, and dark-plum controls.

The project has one overriding interface priority: **mobile first**. Desktop effects are enhancements. A phone user must still be able to read every section, select every project, open every case study, and navigate without relying on hover or precise pointer input.

## Stack

- React 19 and TypeScript
- Vite 6
- Tailwind CSS 4 through `@tailwindcss/vite`
- React Router 7
- React Three Fiber and Drei
- Three.js
- `maath/easing` for damped 3D motion
- Motion for DOM transitions
- Zustand for the small global layout state

Use the installed packages before adding another dependency. Do not replace React Three Fiber with imperative Three.js unless there is a measured reason.

## Commands

```sh
npm install
npm run dev
npm run lint
npm run build
```

`npm run lint` currently runs `tsc --noEmit`. `npm run build` runs `vite build` and then `tsx scripts/prerender.ts`, which writes per-route HTML (head tags plus crawlable text) and `dist/sitemap.xml`. There is no unit or browser-test suite yet. After a UI change, run both `npm run lint` and `npm run build`; manually test the home page at phone and desktop widths when browser access is available.

## Architecture map

- `src/App.tsx`: router and shared non-home chrome.
- `src/pages/Home.tsx`: owns `activeProjectId`, the light-first loading decision (`lightHomeReason()`, reduced motion, WebGL) and route navigation from the canvas. It renders the light DOM page first and lazy-loads the 3D chunk.
- `src/components/home3D/HomeExperience.tsx`: the lazy 3D chunk (Canvas, `PerformanceMonitor`, `ScrollControls`, Scene, overlay). Everything that imports Three.js must stay behind this chunk.
- `src/components/canvas/Scene.tsx`: all R3F scene objects and per-frame behavior: the chapter-posed "forge" slab sculpture (`createForgePoses`, `resolveForgeKeyframes`) and the client-work card track (`updateTrackLayout`).
- `src/components/home3D/HomeJourney.tsx`: the chapter content (`Journey`), project heading/details and the light page (`StaticOverlay`). Must not import three, R3F or Drei.
- `src/components/home3D/HtmlOverlay.tsx`: the scroll-only wrapper around `Journey` inside `<Scroll html>` (pinned stage, chapter rail, focus guard, touch scroll-snap anchors).
- `src/config/animationConfig.ts`: derived scroll layout (`SCROLL_LAYOUT`), scroll ranges and shared animation configuration.
- `src/utils/gallerySequence.ts`: pure scroll-to-project sequence math shared by the scene and overlay.
- `src/utils/galleryBand.ts`: the free band (between stage heading and details panel) measured by the overlay and read by the scene to size the mobile card. A plain module object, because the overlay and canvas are separate React roots.
- `src/seo/meta.ts` and `src/components/seo/Seo.tsx`: per-route title/description/canonical/OG data and the runtime head updater.
- `scripts/prerender.ts`: build-time prerender of every route in `PAGE_META` and every project, plus the sitemap.
- `api/contact.ts`: Vercel serverless function that emails contact-form enquiries via Resend (see Contact form below).
- `src/constants.ts`: `SITE` facts, canonical project and service content. Project IDs are route IDs. It is imported by the Node prerender script, so keep it free of browser-only code.
- `src/index.css`: design tokens, global styling, and shared component classes.
- `src/pages/Work.tsx` and `src/components/work/ProjectCard.tsx`: conventional project index.
- `src/pages/ProjectDetail.tsx`: case-study route at `/work/:id`.
- `src/utils/motionPreferences.ts`: WebGL, reduced-motion, and mobile helpers.
- `src/store/useStore.ts`: `isHome` flag. The NavBar shows on every route; the footer and floating WhatsApp button hide on the home route.

## Home-page interaction contract

The home page is one `ScrollControls` journey. Its length is **derived**, not hard-coded: `createScrollLayout()` in `src/config/animationConfig.ts` builds `SCROLL_LAYOUT` from `CLIENT_PROJECTS.length`. Measured in pages (1 page = one viewport height):

1. Intro/hero: page `0`
2. How we work (principles): `1`
3. Services: `2`
4. Proof ("Proof, not promises."): `3`
5. Pinned client-work stage ("Choose a case study."): starts at `galleryStart` (4) and stays pinned for `pin` pages (one page per project step plus a short end dwell), ending at `pinEnd`
6. Products ("We build our own, too."): `productsStart` (`pinEnd + 1`)
7. Contact CTA: `ctaStart` (`productsStart + 1`), the last page

`CHAPTERS` lists each chapter's page for the desktop chapter rail and jump buttons. Only client work (`kind: 'client'`) rides the 3D gallery; products are a DOM section. Adding or removing a client project lengthens or shortens the pinned stage automatically; `ANIMATION_CONFIG.sections.*` ranges are converted from page positions with `at()`.

`Home` owns `activeProjectId`. Both `Scene` and `HtmlOverlay` consume it. Scroll position is the source of truth for which project is focused:

- `getGalleryState(scrollPages)` in `src/utils/gallerySequence.ts` is the single scroll-to-sequence function. Both the 3D scene and the DOM overlay call it with the same damped offset (`scroll.offset * (scroll.pages - 1)`), so they cannot disagree.
- Cards "hold, glide, hold" (`dwellEase`): scrolling is never hijacked, but each project settles before the next one arrives.
- Desktop: DOM column pinned on the left (title, details, numbered buttons); 3D cards ride a vertical track on the right and slide up one at a time. Pointer tilt applies to the focused card only; hover does **not** change the selection; click opens `/work/:id`.
- Mobile: title pinned at top, details panel at the bottom, the card crossfades with a short slide in the band between them. No essential action depends on hover.
- Numbered buttons scroll to that project (they do not just highlight it). They are real buttons with `aria-pressed`; the focused project always has a normal link.
- Mobile cards slide sideways one at a time and are not clickable (the details panel holds the links); they do not float. Coarse pointers get proximity scroll-snap anchors at each chapter and project step.
- The details panel stacks every project in one grid cell (inactive ones `invisible` + `inert`), so its height never changes between projects. Do not go back to rendering only the active project: the height change resized the card and caused the shaking.
- Light page (`StaticOverlay`): shown first to everyone, and permanently only for reduced motion, no WebGL, Data Saver and 2G-class connections. Native `position: sticky`, plain images, same selection logic, no canvas. When the 3D chunk is ready it replaces the light page at once if the visitor is at the top; otherwise a "Switch to the interactive version" button appears and the switch also happens when they scroll back to the top. Do not gate the 3D on `deviceMemory`/cores: older laptops report 2 GB and lost the 3D entirely. Low-end devices get it at DPR 1 without MSAA (`isLowEndDevice()`).

## Important rendering rules

- Keep `Canvas` on `frameloop="demand"`. Any animation that must continue must call `state.invalidate()` only while it is visible or moving.
- Keep device pixel ratio capped for mobile performance. The current effective cap is 1.5 in `HomeExperience.tsx`, dropping to 1 when `PerformanceMonitor` reports a decline.
- Avoid full-screen postprocessing, dense particles, shadows, and continuous decorative animation unless profiling proves the cost acceptable on mobile.
- Use delta-time damping (`maath/easing` or `THREE.MathUtils.damp`) instead of frame-dependent interpolation.
- Dispose or unmount new geometries, materials, textures, listeners, and timers correctly.
- Use `imageVariant()` / `imageSrcSet()` from `constants.ts` for project images (Cloudinary `w_` swap, or the local `-640.jpg` / `-960.jpg` files). After adding a screenshot to `public/projects`, run `python scripts/make-image-variants.py`.
- Treat console errors, infinite `useFrame` invalidation, and idle GPU work as regressions.

## Scroll layer warning: CSS `sticky` does not work inside `<Scroll html>`

Drei renders `<Scroll html>` into an `overflow: hidden` container and moves the whole layer with `translate3d(0, -offset * (pages - 1) * height)` every frame. Nothing in it scrolls natively, so `position: sticky` has no effect. The project stage is pinned by counter-translating it by the pinned distance (`ScrollProjectSpace` in `HtmlOverlay.tsx`). Related rules:

- Inside the scroll variant a page must be `h-full` (= the canvas height Drei scrolls by), never `h-screen`, or mobile browser toolbars make DOM and 3D drift apart. The light page uses `svh` units because it lives in normal document flow.
- Native `scrollTop` maps onto the 0..1 offset over `scrollHeight - clientHeight`, which is one page longer than `pages - 1`. To jump to a position, convert through the offset (see `scrollToProject`), never `page * clientHeight`.
- `useFrame`, `useThree` and `useScroll` work inside `<Scroll html>` because Drei forwards R3F's context into that root.
- The layer lives in Drei's `overflow: hidden` wrapper (`scroll.fixed`). Focusing an off-screen element makes the browser scroll that wrapper and misalign DOM and canvas. `ScrollOverlay` resets it and jumps the real scroll to a resting point instead; keep that guard if you restructure the overlay, and never call `scrollIntoView` on elements inside the layer.

## Router boundary warning

Drei's `<Scroll html>` content can be rendered through a separate React root. In this project, React Router's `<Link>` inside `HtmlOverlay` previously crashed because router context was `null`. Therefore:

- Keep normal `<a href="...">` elements inside `HtmlOverlay`, or prove router context is available before changing them.
- Canvas project clicks must call the `navigate` callback created in `Home.tsx` and passed into `Scene` as `onProjectOpen`.
- React Router `<Link>` remains appropriate in ordinary application pages such as `Work`.

## Design system

The current palette lives in `src/index.css`:

- Base sage: `#c7ddb0`
- Surface cream: `#f3f1dd`
- Raised neutral: `#e8e9d1`
- Pale sky: `#dceaf4`
- Primary ink: `#11140f`
- Accent plum: `#22112e`

The intended qualities are clean, calm, practical, image-led, and lightly tactile. Favor large editorial type, rounded cream panels, thin quiet borders, compact eyebrow labels, generous spacing, and restrained motion. Avoid neon sci-fi styling, glass-heavy interfaces, star fields, excessive gradients, and visual noise.

Reuse `.editorial-panel`, `.eyebrow`, `.cta-pill`, `.ghost-pill` (add `.pill-sm` for compact contexts) and the `Wordmark` component before introducing new equivalents. Arrow convention: `→` for internal links, `↗` for external ones. Maintain at least 44px touch targets on mobile. On `/work`, only the title and the "Case study" button open a project on touch screens (the whole card is a link on desktop only), so a scroll gesture never opens one by accident.

## Data and routing invariants

- `PROJECTS` in `src/constants.ts` is the single source of truth for the 3D gallery (`CLIENT_PROJECTS`), the products section (`PRODUCTS`), work listing, detail pages, prerendered pages and sitemap.
- Only list work LycanForge actually built (`kind: 'client'`) or owns (`kind: 'product'`), with an honest `status`. Do not invent testimonials, metrics or clients.
- Every project must have a unique stable `id`; its detail URL is `/work/<id>`.
- Projects can be added, removed or reordered freely: card positions and the pinned scroll length are derived from the index and `CLIENT_PROJECTS.length` (`updateTrackLayout`, `createScrollLayout`).
- Unknown project IDs redirect to `/work` from `ProjectDetail`; preserve or improve that behavior deliberately.
- New routes need an entry in `PAGE_META` (`src/seo/meta.ts`) and in the prerender route list, or they ship without their own title and description.

## Accessibility and resilience

- Preserve semantic headings and `aria-labelledby` relationships in each full-screen section.
- All functionality must be available without WebGL, hover, or animation.
- Respect `prefers-reduced-motion`.
- Keep focus-visible treatments and adequate color contrast.
- Do not hide meaningful project text inside the canvas; DOM content is the accessible source.
- Verify page navigation resets scroll and that global navigation is restored after leaving `/`.

## Change discipline

- The working tree may contain uncommitted user work. Inspect `git status` and relevant diffs before editing; never discard unrelated changes.
- Keep animation numbers centralized in `animationConfig.ts` where practical.
- Prefer focused components and derive UI from `PROJECTS`/`SERVICES` rather than duplicating content.
- Do not mass-format the repository or change line endings as part of an unrelated task.
- Update `CONTEXT.md` after material architectural, visual, performance, or interaction changes so the next agent receives an accurate handoff.

## Contact form

`src/pages/Contact.tsx` POSTs JSON to `/api/contact` (`api/contact.ts`), which sends through Resend to `client@lycanforge.com.ng`; Cloudflare Email Routing forwards that address to the owner's inbox. `Reply-To` is the visitor.

- Server-only env vars (Vercel dashboard): `RESEND_API_KEY` (required), optional `CONTACT_TO`, `CONTACT_FROM`. Never prefix with `VITE_`.
- The sending domain must be verified in Resend (DNS records added in Cloudflare, "DNS only"). Keep the Cloudflare Email Routing MX/SPF records intact.
- `vite dev` does not serve `/api`; test the form with `vercel dev`, or accept the error state locally.
- The form shows success only on an HTTP 200 from the endpoint and shows an error with WhatsApp/email fallbacks otherwise. A hidden `website` honeypot field is silently rejected server-side.
