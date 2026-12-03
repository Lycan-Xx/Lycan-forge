import { useCallback, useEffect, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { useFrame } from '@react-three/fiber';
import { useScroll } from '@react-three/drei';
import { CLIENT_PROJECTS } from '../../constants';
import { CHAPTERS, SCROLL_LAYOUT, type ChapterId } from '../../config/animationConfig';
import { getGalleryState } from '../../utils/gallerySequence';
import { galleryBand } from '../../utils/galleryBand';
import { isCoarsePointer } from '../../utils/motionPreferences';
import { Journey, ProjectDetails, ProjectHeading, smoothstep, type OverlayProps, type RevealRef } from './HomeJourney';

/*
 * The 3D journey's DOM layer, rendered inside Drei's <Scroll html>. That layer is moved with
 * a transform every frame, so CSS sticky cannot work: pinned pieces are counter-translated.
 * Shared content lives in HomeJourney.tsx; links stay plain <a href> (no router context here).
 */

function ScrollProjectSpace({
  activeProjectId,
  onProjectActivate,
  onSelect,
}: OverlayProps & { onSelect: (index: number) => void }) {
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
      // Whole pixels only: sub-pixel noise would make the card twitch.
      galleryBand.top = Math.round(heading.getBoundingClientRect().bottom - top);
      galleryBand.bottom = Math.round(panel.getBoundingClientRect().top - top);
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

export default function HtmlOverlay({ activeProjectId, onProjectActivate }: OverlayProps) {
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

  // Touch screens: resting points (each chapter and each project) become scroll-snap points,
  // so a flick always settles on a whole project instead of stopping half-way between two.
  // `proximity` only snaps when the scroll ends near a point, so long sections scroll freely.
  useEffect(() => {
    if (!isCoarsePointer()) return;
    const { el, fill } = scroll;
    const pages = [
      ...CHAPTERS.map((item) => item.page),
      ...CLIENT_PROJECTS.map((_, index) => SCROLL_LAYOUT.galleryStart + index),
    ].filter((page, index, all) => all.indexOf(page) === index);
    const anchors = pages.map(() => {
      const anchor = document.createElement('div');
      anchor.setAttribute('aria-hidden', 'true');
      anchor.style.cssText = 'position:absolute;left:0;width:1px;height:1px;pointer-events:none;scroll-snap-align:start;';
      fill.appendChild(anchor);
      return anchor;
    });
    const place = () => {
      // Drei maps scrollTop onto the offset over (scrollHeight - clientHeight); the fill
      // starts below Drei's sticky wrapper, hence the offsetTop correction.
      const range = el.scrollHeight - el.clientHeight;
      anchors.forEach((anchor, i) => {
        anchor.style.top = `${(pages[i] / (scroll.pages - 1)) * range - fill.offsetTop}px`;
      });
    };
    fill.style.position = 'relative';
    el.style.scrollSnapType = 'y proximity';
    place();
    const observer = new ResizeObserver(place);
    observer.observe(el);
    return () => {
      observer.disconnect();
      anchors.forEach((anchor) => anchor.remove());
      el.style.scrollSnapType = '';
    };
  }, [scroll]);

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
