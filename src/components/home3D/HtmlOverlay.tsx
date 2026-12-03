import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react';
import { useFrame } from '@react-three/fiber';
import { useScroll } from '@react-three/drei';
import {
  CLIENT_PROJECTS,
  PRODUCTS,
  SERVICES,
  SITE,
  STATUS_LABEL,
  whatsappLink,
  type ProjectStatus,
} from '../../constants';
import { CHAPTERS, SCROLL_LAYOUT, type ChapterId } from '../../config/animationConfig';
import { getGalleryState } from '../../utils/gallerySequence';
import { galleryBand } from '../../utils/galleryBand';

/*
 * Links in this file are plain <a href>, never React Router <Link>: in the scroll variant this
 * tree renders inside Drei's <Scroll html>, a separate React root without router context.
 */

interface HtmlOverlayProps {
  /**
   * 'scroll': rendered inside Drei's <Scroll html> (a transformed layer, so CSS sticky
   *           cannot work; pinned pieces are counter-translated every frame).
   * 'static': rendered in normal document flow (no WebGL / reduced motion), where
   *           native `position: sticky` and anchors work.
   */
  variant: 'scroll' | 'static';
  activeProjectId: string;
  onProjectActivate: (projectId: string) => void;
}

/** Registers a chapter's content for the scroll-linked drift and fade (scroll variant only). */
type RevealRef = (page: number) => ((element: HTMLElement | null) => void) | undefined;

const clamp01 = (value: number) => Math.max(0, Math.min(value, 1));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};
const pad = (value: number) => String(value).padStart(2, '0');

const PRINCIPLES = [
  {
    title: 'Agreements before code',
    body: 'Every project starts with a written scope and a signed agreement, so both sides know exactly what is being built.',
  },
  {
    title: 'Honest scoping',
    body: 'We tell you what fits your budget and timeline, not what you want to hear.',
  },
  {
    title: 'Yours to own',
    body: 'Code, access and documentation are handed over at launch, and we stay reachable after it.',
  },
];

const nowBuilding = CLIENT_PROJECTS.find((project) => project.status === 'in-development');
const liveClientCount = CLIENT_PROJECTS.filter((project) => project.status === 'live').length;

/* -------------------------------------------------------------------------- */
/* Shared presentational pieces                                               */
/* -------------------------------------------------------------------------- */

function StatusPill({ status }: { status: ProjectStatus }) {
  const live = status === 'live';
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-bg-border bg-bg-raised px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-text-secondary">
      <span className={`h-1.5 w-1.5 rounded-full ${live ? 'bg-[#4f8a3c]' : 'bg-[#c08a2b]'}`} aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}

function ProjectHeading({ headingRef }: { headingRef?: Ref<HTMLDivElement> }) {
  return (
    <div ref={headingRef} className="pointer-events-none">
      <p className="eyebrow mb-3">04 · Client work</p>
      <h2 id="gallery-title" className="text-4xl leading-none md:text-6xl">Choose a case study.</h2>
    </div>
  );
}

function ProjectDetails({
  activeIndex,
  onSelect,
  panelRef,
}: {
  activeIndex: number;
  onSelect: (index: number) => void;
  panelRef?: Ref<HTMLElement>;
}) {
  const project = CLIENT_PROJECTS[activeIndex];

  return (
    <article ref={panelRef} className="editorial-panel pointer-events-auto w-full max-w-2xl p-5 max-md:bg-bg-surface md:max-w-[500px] md:p-7">
      {/* Keyed so the details re-animate each time the focused project changes. */}
      <div key={project.id} className="detail-swap">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="eyebrow truncate">
            {pad(activeIndex + 1)} / {pad(CLIENT_PROJECTS.length)} · {project.category}
          </p>
          <StatusPill status={project.status} />
        </div>
        <h3 className="text-3xl leading-[0.95] md:text-5xl">{project.name}</h3>
        <p className="mt-3 line-clamp-3 min-h-[4.1rem] text-sm leading-relaxed text-text-secondary md:min-h-0 md:text-base">{project.oneLiner}</p>
        <p className="mt-4 hidden min-h-[5.5rem] text-sm leading-relaxed text-text-secondary md:block">{project.description}</p>
        <ul className="mt-4 hidden flex-wrap gap-2 md:flex" aria-label="Highlights">
          {project.tags.map((tag) => (
            <li key={tag} className="rounded-full border border-bg-border px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-text-muted">
              {tag}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center gap-2 md:mt-5">
          <a
            href={`/work/${project.id}`}
            className="cta-pill inline-flex items-center gap-2 py-2.5 text-sm"
            aria-label={`Open the ${project.name} case study`}
          >
            Case study <span aria-hidden="true">↗</span>
          </a>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ghost-pill inline-flex items-center gap-2 py-2.5 text-sm"
              aria-label={`Visit ${project.name} (opens in a new tab)`}
            >
              {project.status === 'live' ? 'Visit site' : 'Preview'} <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-bg-border pt-4 md:mt-5" role="group" aria-label="Select project">
        {CLIENT_PROJECTS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(index)}
            className={`flex h-11 w-11 items-center justify-center rounded-full border text-xs transition-colors ${
              index === activeIndex
                ? 'border-accent bg-accent text-bg-surface'
                : 'border-bg-border bg-bg-raised text-text-secondary hover:border-text-primary/30'
            }`}
            aria-label={`Show ${item.name}`}
            aria-pressed={index === activeIndex}
          >
            {index + 1}
          </button>
        ))}
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* Chapters                                                                   */
/* -------------------------------------------------------------------------- */

interface JourneyProps {
  variant: HtmlOverlayProps['variant'];
  jumpTo: (chapter: ChapterId) => void;
  reveal: RevealRef;
  projectStage: ReactNode;
}

function Journey({ variant, jumpTo, reveal, projectStage }: JourneyProps) {
  // Inside <Scroll html> a "page" must equal the canvas height Drei scrolls by (not 100vh,
  // which differs from the visual viewport on mobile browsers with collapsing toolbars).
  // In normal flow, sections may grow past one screen on short phones.
  const page = variant === 'scroll' ? 'h-full' : 'min-h-screen';
  const word = (index: number) => ({ '--i': index }) as CSSProperties;

  return (
    <>
      <section id="intro" className={`relative flex ${page} w-full flex-col px-5 pb-8 pt-24 md:px-10 md:pb-10`} aria-labelledby="brand-title">
        {/* The scroll variant leaves the top of the screen to the 3D sculpture; the static one centres. */}
        <div ref={reveal(0)} className={`${variant === 'scroll' ? 'mt-auto' : 'my-auto'} max-w-[820px]`}>
          {nowBuilding && (
            <a
              href={`/work/${nowBuilding.id}`}
              className="reveal-up pointer-events-auto mb-6 inline-flex items-center gap-2 rounded-full border border-bg-border bg-bg-surface/80 py-1.5 pl-2.5 pr-3.5 text-xs text-text-secondary backdrop-blur-sm transition-colors hover:border-text-primary/30 hover:text-text-primary"
              style={word(0)}
            >
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c08a2b] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#c08a2b]" />
              </span>
              Now building: <span className="font-medium text-text-primary">{nowBuilding.name}</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
          <p className="eyebrow reveal-up mb-5" style={word(1)}>Software agency · {SITE.city}, {SITE.country}</p>
          <h1 id="brand-title" className="text-[clamp(3.1rem,9vw,7.8rem)] leading-[0.88]">
            <span className="reveal-word" style={word(1)}>Ideas</span>{' '}
            <span className="reveal-word" style={word(2)}>made</span>{' '}
            <span className="reveal-word" style={word(3)}>useful.</span>
          </h1>
          <p className="reveal-up mt-6 max-w-xl text-base leading-relaxed text-text-secondary md:text-lg" style={word(4)}>
            LycanForge designs and builds web apps, online stores, payment flows and automation for businesses and
            organisations across Nigeria, from a signed scope to a dependable launch.
          </p>
          <div className="reveal-up pointer-events-auto mt-7 flex flex-wrap gap-3" style={word(5)}>
            <a href="/contact" className="cta-pill inline-flex items-center gap-2">
              Start a project <span aria-hidden="true">↗</span>
            </a>
            <button type="button" onClick={() => jumpTo('work')} className="ghost-pill bg-bg-surface/40 backdrop-blur-sm">
              See client work
            </button>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-10 right-5 hidden items-center gap-3 text-[10px] uppercase tracking-[0.16em] text-text-muted md:right-10 md:flex">
          <span>Scroll to explore</span>
          <span className="scroll-cue" aria-hidden="true">↓</span>
        </div>
      </section>

      <section id="how-we-work" className={`flex ${page} w-full items-end px-5 pb-10 pt-24 md:items-center md:px-10 md:pb-0`} aria-labelledby="values-title">
        <article ref={reveal(1)} className="editorial-panel pointer-events-none w-full max-w-xl p-6 md:p-9">
          <p className="eyebrow mb-4">01 · How we work</p>
          <h2 id="values-title" className="text-4xl leading-[0.95] md:text-6xl">Useful long after launch.</h2>
          <ol className="mt-6 space-y-3 md:mt-8 md:space-y-4">
            {PRINCIPLES.map((principle, index) => (
              <li key={principle.title} className="flex gap-4 border-t border-bg-border pt-3 md:pt-4">
                <span className="pt-0.5 text-xs tabular-nums text-text-muted">{pad(index + 1)}</span>
                <div>
                  <p className="font-medium">{principle.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-text-secondary [@media(max-height:700px)]:hidden">{principle.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </article>
      </section>

      <section id="services" className={`flex ${page} w-full items-end justify-end px-5 pb-10 pt-24 md:items-center md:px-10 md:pb-0`} aria-labelledby="services-title">
        <article ref={reveal(2)} className="editorial-panel pointer-events-auto w-full max-w-xl p-6 md:p-9">
          <p className="eyebrow mb-4">02 · Services</p>
          <h2 id="services-title" className="text-4xl leading-[0.95] md:text-6xl">Ambition, made practical.</h2>
          <ul className="mt-6 divide-y divide-bg-border border-y border-bg-border">
            {SERVICES.map((service) => (
              <li key={service.number} className="flex items-baseline justify-between gap-4 py-3">
                <span className="font-medium">{service.name}</span>
                <span className="shrink-0 text-[10px] uppercase tracking-[0.14em] text-text-muted">{service.tag}</span>
              </li>
            ))}
          </ul>
          <a href="/services" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline">
            What each service includes <span aria-hidden="true">→</span>
          </a>
        </article>
      </section>

      <section id="proof" className={`flex ${page} w-full items-center justify-center px-5 pb-6 pt-20`} aria-labelledby="archive-title">
        <div ref={reveal(3)} className="pointer-events-none max-w-3xl text-center">
          <p className="eyebrow mb-5">03 · Proof</p>
          <h2 id="archive-title" className="text-5xl leading-[0.92] md:text-7xl">Proof, not promises.</h2>
          <p className="mx-auto mt-5 max-w-lg leading-relaxed text-text-secondary">
            Software we have shipped for clients, and products we build and run ourselves.
          </p>
          <dl className="mx-auto mt-7 grid max-w-2xl grid-cols-2 gap-2 md:mt-9 md:grid-cols-4 md:gap-3">
            {[
              { value: String(CLIENT_PROJECTS.length), label: `Client builds · ${liveClientCount} live` },
              { value: String(PRODUCTS.length), label: 'Products we own' },
              { value: '48h', label: 'Written proposal' },
              { value: 'CAC', label: `Registered · ${SITE.cac}` },
            ].map((stat) => (
              <div key={stat.label} className="rounded-[18px] border border-bg-border bg-bg-surface/80 px-3 py-3 md:py-4">
                <dt className="sr-only">{stat.label}</dt>
                <dd className="text-3xl font-medium leading-none tracking-[-0.04em] md:text-4xl">{stat.value}</dd>
                <dd className="mt-2 text-[10px] uppercase tracking-[0.12em] text-text-secondary">{stat.label}</dd>
              </div>
            ))}
          </dl>
          <p className="mx-auto mt-6 max-w-xl text-xs leading-relaxed text-text-muted">
            Built for {CLIENT_PROJECTS.map((project) => project.name).join(' · ')}
          </p>
        </div>
      </section>

      {projectStage}

      <section id="products" className={`flex ${page} w-full flex-col justify-center px-5 pb-8 pt-24 md:px-10`} aria-labelledby="products-title">
        <div ref={reveal(SCROLL_LAYOUT.productsStart)} className="mx-auto w-full max-w-[1240px]">
          <div className="mb-5 flex flex-col gap-3 md:mb-10 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow mb-4">05 · Our products</p>
              <h2 id="products-title" className="text-4xl leading-[0.95] md:text-6xl">We build our own, too.</h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-text-secondary md:text-base">
              Software LycanForge designs, ships and maintains in-house, held to the same standard as client work.
            </p>
          </div>
          <ul className="pointer-events-auto grid gap-2 md:grid-cols-3 md:gap-4 lg:grid-cols-5">
            {PRODUCTS.map((product) => (
              <li key={product.id}>
                <a
                  href={`/work/${product.id}`}
                  className="group flex h-full items-center gap-3 rounded-[18px] border border-bg-border bg-bg-surface/90 p-3 transition-colors hover:border-text-primary/30 md:block md:p-2"
                >
                  <div className="hidden aspect-[16/10] overflow-hidden rounded-[13px] bg-bg-raised md:block">
                    <img
                      src={product.image}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="min-w-0 flex-1 md:px-2 md:pb-2 md:pt-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate text-lg leading-tight">{product.name}</h3>
                      <StatusPill status={product.status} />
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-text-secondary md:text-sm">{product.oneLiner}</p>
                  </div>
                  <span className="text-text-muted md:hidden" aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="contact" className={`flex ${page} w-full flex-col items-center justify-center px-5 pb-6 pt-24`} aria-labelledby="cta-title">
        <article ref={reveal(SCROLL_LAYOUT.ctaStart)} className="editorial-panel pointer-events-auto w-full max-w-4xl p-7 text-center md:p-14">
          <p className="eyebrow mb-5">06 · Start something useful</p>
          <h2 id="cta-title" className="text-5xl leading-[0.92] md:text-7xl">Ready to build?</h2>
          <p className="mx-auto mt-6 max-w-lg leading-relaxed text-text-secondary">
            Tell us what needs to work better. You get a written proposal within 48 hours, and an honest answer if we are
            not the right fit.
          </p>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <a href="/contact" className="cta-pill inline-flex items-center justify-center gap-3">
              Start a project <span aria-hidden="true">↗</span>
            </a>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="ghost-pill inline-flex items-center justify-center gap-2"
            >
              Chat on WhatsApp <span aria-hidden="true">↗</span>
            </a>
          </div>
          <a href={`mailto:${SITE.email}`} className="mt-5 inline-flex min-h-11 items-center text-sm text-text-secondary underline-offset-4 hover:underline">
            {SITE.email}
          </a>
        </article>
        <p className="mt-5 max-w-md text-center text-[11px] leading-relaxed text-text-muted">
          LycanForge is a trading name of {SITE.legalName} · CAC {SITE.cac} · {SITE.city}, {SITE.region}
        </p>
      </section>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Scroll variant (inside Drei's <Scroll html>)                               */
/* -------------------------------------------------------------------------- */

function ScrollProjectSpace({
  activeProjectId,
  onProjectActivate,
  onSelect,
}: Pick<HtmlOverlayProps, 'activeProjectId' | 'onProjectActivate'> & { onSelect: (index: number) => void }) {
  const scroll = useScroll();
  const stageRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const lastIndex = useRef(0);
  const activeIndex = Math.max(0, CLIENT_PROJECTS.findIndex((project) => project.id === activeProjectId));

  // Tell the 3D scene how much room the card has between the heading and the details panel.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const heading = headingRef.current;
    const panel = panelRef.current;
    if (!stage || !heading || !panel) return;

    const measure = () => {
      const top = stage.getBoundingClientRect().top;
      galleryBand.top = heading.getBoundingClientRect().bottom - top;
      galleryBand.bottom = panel.getBoundingClientRect().top - top;
      galleryBand.measured = true;
    };
    measure();
    const observer = new ResizeObserver(measure);
    [stage, heading, panel].forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      galleryBand.measured = false;
    };
  }, []);

  useFrame((state) => {
    const stage = stageRef.current;
    if (!stage) return;

    // Same damped offset Drei uses to move this whole layer, converted to pages.
    const scrollPages = scroll.offset * (scroll.pages - 1);
    const gallery = getGalleryState(scrollPages);

    // The layer is translating upward by `scrollPages`; pushing the stage down by the
    // pinned amount cancels that out, so it appears fixed until the pin releases.
    stage.style.transform = `translate3d(0, ${gallery.pinned * state.size.height}px, 0)`;

    // Whichever project is centred drives the shared selection state.
    if (gallery.index !== lastIndex.current) {
      lastIndex.current = gallery.index;
      onProjectActivate(CLIENT_PROJECTS[gallery.index].id);
    }
  });

  return (
    <section
      id="work"
      className="relative w-full"
      style={{ height: `${SCROLL_LAYOUT.sectionPages * 100}%` }}
      aria-labelledby="gallery-title"
    >
      <div
        ref={stageRef}
        className="absolute inset-x-0 top-0 flex flex-col justify-between px-5 pb-6 pt-20 will-change-transform md:px-10 md:pb-10 md:pt-24"
        style={{ height: `${100 / SCROLL_LAYOUT.sectionPages}%` }}
      >
        <ProjectHeading headingRef={headingRef} />
        <div className="flex justify-center md:justify-start">
          <ProjectDetails activeIndex={activeIndex} onSelect={onSelect} panelRef={panelRef} />
        </div>
      </div>
    </section>
  );
}

function ChapterRail({ railRef, active, onJump }: { railRef: Ref<HTMLElement>; active: number; onJump: (page: number) => void }) {
  return (
    <nav
      ref={railRef}
      aria-label="Page chapters"
      className="pointer-events-none absolute right-0 top-0 z-20 hidden h-full items-center pr-4 will-change-transform md:flex lg:pr-6"
    >
      <ol className="pointer-events-auto flex flex-col items-end">
        {CHAPTERS.map((chapter, index) => {
          const current = index === active;
          return (
            <li key={chapter.id}>
              <button
                type="button"
                onClick={() => onJump(chapter.page)}
                aria-current={current ? 'step' : undefined}
                className="group flex h-8 items-center justify-end gap-3 rounded-full pl-3"
              >
                <span
                  className="whitespace-nowrap rounded-full bg-bg-surface/90 px-2.5 py-1 text-[11px] text-text-secondary opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  {chapter.label}
                </span>
                <span
                  className={`block h-[3px] rounded-full transition-all duration-300 ${
                    current ? 'w-8 bg-accent' : 'w-4 bg-text-primary/25 group-hover:w-6 group-hover:bg-text-primary/50'
                  }`}
                  aria-hidden="true"
                />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function ScrollOverlay({ activeProjectId, onProjectActivate }: Omit<HtmlOverlayProps, 'variant'>) {
  const scroll = useScroll();
  const reveals = useRef(new Map<number, HTMLElement>());
  const railRef = useRef<HTMLElement>(null);
  const activeChapter = useRef(0);
  const [chapter, setChapter] = useState(0);

  const jumpToPage = useCallback(
    (page: number) => {
      // Drei maps native scrollTop onto the 0..1 offset over (scrollHeight - clientHeight),
      // so jump targets go through the offset rather than raw page multiples.
      const el = scroll.el;
      const target = page / (scroll.pages - 1);
      el.scrollTo({ top: target * (el.scrollHeight - el.clientHeight), behavior: 'smooth' });
    },
    [scroll],
  );

  const jumpTo = useCallback(
    (id: ChapterId) => {
      const target = CHAPTERS.find((item) => item.id === id);
      if (target) jumpToPage(target.page);
    },
    [jumpToPage],
  );

  const reveal = useCallback<RevealRef>(
    (page) => (element: HTMLElement | null) => {
      if (element) reveals.current.set(page, element);
      else reveals.current.delete(page);
    },
    [],
  );

  // The layer lives in Drei's `overflow: hidden` wrapper (`scroll.fixed`). Focusing an
  // off-screen element (keyboard Tab, scrollIntoView) makes the browser scroll that
  // wrapper, which slides the DOM away from the canvas. Keep it at 0 and move the real
  // scroll position to a resting point that shows the focused element instead.
  useEffect(() => {
    const { el, fixed } = scroll;
    let frame = 0;
    const chapterPages = CHAPTERS.filter((item) => item.id !== 'work').map((item) => item.page);
    const firstStep = SCROLL_LAYOUT.galleryStart;
    const lastStep = SCROLL_LAYOUT.galleryStart + SCROLL_LAYOUT.travel;

    const unscroll = () => {
      if (fixed.scrollTop !== 0) fixed.scrollTop = 0;
      if (fixed.scrollLeft !== 0) fixed.scrollLeft = 0;
    };

    const onFocusIn = (event: FocusEvent) => {
      if (!(event.target instanceof HTMLElement)) return;
      // Chrome may already have scrolled the wrapper by the time this fires: measure
      // where the element sits with the wrapper at 0, then put the wrapper back.
      const shift = fixed.scrollTop;
      const rect = event.target.getBoundingClientRect();
      unscroll();
      const viewport = el.getBoundingClientRect();
      const top = rect.top + shift;
      const bottom = rect.bottom + shift;
      if (top >= viewport.top && bottom <= viewport.bottom) return;

      const current = scroll.offset * (scroll.pages - 1);
      let target: number;
      if (event.target.closest('#work')) {
        // The project stage is pinned (counter-translated), so its layout position says
        // nothing useful: land on the nearest project step instead.
        target = Math.round(Math.min(Math.max(current, firstStep), lastStep));
      } else {
        const wanted = current + ((top + bottom) / 2 - (viewport.top + viewport.height / 2)) / viewport.height;
        target = chapterPages.reduce((best, page) => (Math.abs(page - wanted) < Math.abs(best - wanted) ? page : best));
      }
      // The browser's own scroll-into-view can run right after this event and cancel a
      // smooth scroll started now, so start it on the next frame.
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => jumpToPage(target));
    };

    fixed.addEventListener('scroll', unscroll, { passive: true });
    fixed.addEventListener('focusin', onFocusIn);
    return () => {
      cancelAnimationFrame(frame);
      fixed.removeEventListener('scroll', unscroll);
      fixed.removeEventListener('focusin', onFocusIn);
    };
  }, [scroll, jumpToPage]);

  useFrame((state) => {
    const pages = scroll.offset * (scroll.pages - 1);

    // Each chapter's content drifts a little slower than the page and fades at the edges.
    reveals.current.forEach((element, page) => {
      const distance = pages - page;
      element.style.opacity = (1 - smoothstep(0.32, 0.88, Math.abs(distance))).toFixed(3);
      element.style.transform = `translate3d(0, ${(distance * 70).toFixed(1)}px, 0)`;
    });

    // The rail is pinned by cancelling the layer's translation.
    if (railRef.current) railRef.current.style.transform = `translate3d(0, ${pages * state.size.height}px, 0)`;

    let current = 0;
    CHAPTERS.forEach((item, index) => {
      if (pages + 0.5 >= item.page) current = index;
    });
    if (current !== activeChapter.current) {
      activeChapter.current = current;
      setChapter(current);
    }
  });

  const selectProject = useCallback(
    (index: number) => jumpToPage(SCROLL_LAYOUT.galleryStart + index),
    [jumpToPage],
  );

  return (
    <div className="relative h-full w-full text-text-primary">
      <ChapterRail railRef={railRef} active={chapter} onJump={jumpToPage} />
      <Journey
        variant="scroll"
        jumpTo={jumpTo}
        reveal={reveal}
        projectStage={
          <ScrollProjectSpace activeProjectId={activeProjectId} onProjectActivate={onProjectActivate} onSelect={selectProject} />
        }
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Static variant (normal document flow, native sticky, DOM images)           */
/* -------------------------------------------------------------------------- */

function StaticProjectSpace({ activeProjectId, onProjectActivate }: Pick<HtmlOverlayProps, 'activeProjectId' | 'onProjectActivate'>) {
  const sectionRef = useRef<HTMLElement>(null);
  const lastIndex = useRef(0);
  const activeIndex = Math.max(0, CLIENT_PROJECTS.findIndex((project) => project.id === activeProjectId));
  const project = CLIENT_PROJECTS[activeIndex];

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const travel = Math.max(rect.height - window.innerHeight, 1);
      const index = Math.round(clamp01(-rect.top / travel) * (CLIENT_PROJECTS.length - 1));
      if (index !== lastIndex.current) {
        lastIndex.current = index;
        onProjectActivate(CLIENT_PROJECTS[index].id);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [onProjectActivate]);

  const scrollToProject = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: window.scrollY + section.getBoundingClientRect().top + index * window.innerHeight,
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative w-full"
      style={{ height: `${CLIENT_PROJECTS.length * 100}vh` }}
      aria-labelledby="gallery-title"
    >
      <div className="sticky top-0 flex h-screen flex-col px-5 pb-6 pt-20 md:px-10 md:pb-10 md:pt-24">
        <ProjectHeading />
        <div className="mt-4 flex min-h-0 flex-1 flex-col gap-4 md:grid md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:items-end md:gap-10">
          <a
            href={`/work/${project.id}`}
            className="order-1 block min-h-[140px] flex-1 overflow-hidden rounded-[24px] border border-bg-border bg-bg-raised md:order-2 md:h-full md:max-h-[70vh] md:flex-none"
            aria-label={`Open the ${project.name} case study`}
          >
            <img src={project.image} alt={`${project.name} home page`} className="h-full w-full object-cover object-top" loading="lazy" />
          </a>
          <div className="order-2 flex justify-center md:order-1 md:justify-start">
            <ProjectDetails activeIndex={activeIndex} onSelect={scrollToProject} />
          </div>
        </div>
      </div>
    </section>
  );
}

function StaticOverlay({ activeProjectId, onProjectActivate }: Omit<HtmlOverlayProps, 'variant'>) {
  const jumpTo = useCallback((id: ChapterId) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }, []);
  const reveal = useCallback<RevealRef>(() => undefined, []);

  return (
    <div className="w-full text-text-primary">
      <Journey
        variant="static"
        jumpTo={jumpTo}
        reveal={reveal}
        projectStage={<StaticProjectSpace activeProjectId={activeProjectId} onProjectActivate={onProjectActivate} />}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function HtmlOverlay({ variant, ...props }: HtmlOverlayProps) {
  return variant === 'scroll' ? <ScrollOverlay {...props} /> : <StaticOverlay {...props} />;
}
