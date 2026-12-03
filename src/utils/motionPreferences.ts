import { useEffect, useState } from 'react';

/**
 * Hook to detect user's motion preferences
 * Returns true if user has prefers-reduced-motion enabled
 */
export const useReducedMotion = () => {
  const [prefersReduced, setPrefersReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    // Set initial value
    setPrefersReduced(mediaQuery.matches);

    // Listen for changes
    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    
    // Use addEventListener (removeEventListener if using addListener)
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    } else {
      // Fallback for older browsers
      mediaQuery.addListener(handler);
      return () => mediaQuery.removeListener(handler);
    }
  }, []);

  return prefersReduced;
};

/**
 * Hook to detect if user is on mobile device
 */
export const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768
  );

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return isMobile;
};

/**
 * Check if WebGL is supported
 */
export const canvasSupported = () => {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch (e) {
    return false;
  }
};

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

/**
 * Why the home page should skip the 3D journey on this visit, or null to use it.
 * Only Data Saver and 2G-class connections qualify: Three.js is a large download there.
 * Older or low-memory machines still get the 3D page, at a lower resolution (see isLowEndDevice).
 */
export function lightHomeReason(): string | null {
  if (typeof navigator === 'undefined') return null;
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  if (connection?.saveData) return 'Lighter page because Data Saver is on';
  if (connection?.effectiveType === 'slow-2g' || connection?.effectiveType === '2g') return 'Lighter page for your connection';
  return null;
}

/**
 * Low-memory or few-core devices (for example older laptops, which often report 2 GB because
 * browsers round memory down). They render the 3D at device pixel ratio 1 without MSAA.
 */
export function isLowEndDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  return (nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency ?? 8) <= 2;
}

/** Touch-first devices: no hover, momentum scrolling, fingers instead of a cursor. */
export const isCoarsePointer = () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
