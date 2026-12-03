/**
 * Centralized animation configuration
 * Eliminates magic numbers and makes adjustments easier
 */
import { CLIENT_PROJECTS } from '../constants';

/**
 * Scroll geometry, measured in "pages" (1 page = one viewport height of scrolling).
 *
 *   0 .. 4            hero, how we work, services, proof (1 page each)
 *   galleryStart ..   the pinned client-work stage: one page of scroll per project step,
 *                     plus a short dwell on the last project before it releases
 *   productsStart     "We build our own, too." (LycanForge products) arrives as the stage leaves
 *   ctaStart          "Ready to build?" closes the journey
 *
 * Everything below is derived from the client-project count, so adding or removing a
 * project automatically lengthens or shortens the pinned stage and keeps the 3D scene synced.
 */
export function createScrollLayout(projectCount: number) {
  const count = Math.max(projectCount, 1);
  const leadPages = 4;
  const travel = count - 1; // pages of scroll between the first and last project
  const endDwell = 0.4; // extra pages the last project stays pinned
  const pin = travel + endDwell; // total pages the stage stays pinned
  const galleryStart = leadPages;
  const pinEnd = galleryStart + pin;
  const productsStart = pinEnd + 1; // the released stage needs one page to scroll out
  const ctaStart = productsStart + 1;
  return {
    count,
    travel,
    pin,
    galleryStart,
    pinEnd,
    productsStart,
    ctaStart,
    sectionPages: 1 + pin, // height of the gallery section in pages
    pages: ctaStart + 1, // value for <ScrollControls pages>
  };
}

export const SCROLL_LAYOUT = createScrollLayout(CLIENT_PROJECTS.length);

/** Chapters of the landing journey, used by the chapter rail and the hero shortcuts. */
export const CHAPTERS = [
  { id: 'intro', label: 'Intro', page: 0 },
  { id: 'how-we-work', label: 'How we work', page: 1 },
  { id: 'services', label: 'Services', page: 2 },
  { id: 'proof', label: 'Proof', page: 3 },
  { id: 'work', label: 'Client work', page: SCROLL_LAYOUT.galleryStart },
  { id: 'products', label: 'Products', page: SCROLL_LAYOUT.productsStart },
  { id: 'contact', label: 'Start a project', page: SCROLL_LAYOUT.ctaStart },
] as const;

export type ChapterId = (typeof CHAPTERS)[number]['id'];

/** Convert a scroll position in pages to ScrollControls' 0..1 offset. */
const at = (page: number) => page / (SCROLL_LAYOUT.pages - 1);

export const ANIMATION_CONFIG = {
  scroll: {
    pages: SCROLL_LAYOUT.pages,
    damping: 0.25,
    distance: 1,
  },

  canvas: {
    camera: {
      position: [0, 0, 10] as [number, number, number],
      fov: 45,
    },
  },

  sections: {
    /** Camera parallax is disabled while the project stage is on screen. */
    gallery: {
      start: at(3.3),
      end: at(SCROLL_LAYOUT.pinEnd + 1),
    },
  },
};

/**
 * Get optimal device pixel ratio
 */
export function getOptimalDPR() {
  if (typeof window === 'undefined') return 1;

  const dpr = window.devicePixelRatio;
  if (dpr >= 3) return 2; // cap 3x+ at 2x for performance
  if (dpr >= 2) return Math.min(dpr, 2);
  return 1;
}

/**
 * Helper to get progress within a section
 */
export function getSectionProgress(scrollOffset: number, start: number, end: number): number {
  return Math.max(0, Math.min((scrollOffset - start) / (end - start), 1));
}
