import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StaticOverlay } from '../components/home3D/HomeJourney';
import Seo from '../components/seo/Seo';
import { CLIENT_PROJECTS } from '../constants';
import { PAGE_META } from '../seo/meta';
import { useStore } from '../store/useStore';
import { canvasSupported, lightHomeReason, useReducedMotion } from '../utils/motionPreferences';

const loadExperience = () => import('../components/home3D/HomeExperience');
const HomeExperience = lazy(loadExperience);

/**
 * Home page.
 *
 * Everyone first gets the light page (plain DOM, no Three.js), which paints immediately even
 * on a slow connection. The 3D journey then loads in the background and replaces it at once
 * if the visitor is still at the top. If they are already reading, we never yank the page away:
 * a "Switch to the interactive version" button appears, and the switch also happens on its own
 * when they scroll back to the top. Reduced motion, no WebGL, Data Saver and 2G-class
 * connections keep the light page and never download the 3D bundle. Older machines still get
 * the 3D, at a lower resolution (HomeExperience).
 */
export default function Home() {
  const navigate = useNavigate();
  const setIsHome = useStore((state) => state.setIsHome);
  const prefersReduced = useReducedMotion();
  const [deviceReason] = useState(() => (canvasSupported() ? lightHomeReason() : 'Interactive canvas unavailable'));
  const lightReason = prefersReduced ? 'Motion reduced by your browser preference' : deviceReason;
  const [show3D, setShow3D] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState(CLIENT_PROJECTS[0].id);
  const activateProject = useCallback((projectId: string) => setActiveProjectId(projectId), []);
  const openProject = useCallback((projectId: string) => navigate(`/work/${projectId}`), [navigate]);

  useEffect(() => {
    setIsHome(true);
    return () => setIsHome(false);
  }, [setIsHome]);

  // The 3D chunk loaded while the visitor was already reading: offer the switch instead.
  const [offer3D, setOffer3D] = useState(false);

  useEffect(() => {
    if (lightReason) {
      setShow3D(false);
      return;
    }
    let cancelled = false;
    let ready = false;
    const atTop = () => window.scrollY <= 4;
    // Back at the top with the chunk ready: nothing to lose by switching now.
    const onScroll = () => {
      if (ready && atTop()) setShow3D(true);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    loadExperience()
      .then(() => {
        if (cancelled) return;
        ready = true;
        if (atTop()) setShow3D(true);
        else setOffer3D(true);
      })
      .catch(() => undefined); // offline or chunk error: the light page is complete on its own
    return () => {
      cancelled = true;
      window.removeEventListener('scroll', onScroll);
    };
  }, [lightReason]);

  const switchTo3D = () => {
    window.scrollTo(0, 0);
    setShow3D(true);
  };

  const lightPage = (
    <div className="min-h-svh bg-gradient-to-b from-sky via-bg-surface to-bg-base">
      {/* While the 3D page may still replace this one, keep the sculpture's space so nothing jumps. */}
      <StaticOverlay activeProjectId={activeProjectId} onProjectActivate={activateProject} sculptureSpace={!lightReason} />
      {lightReason && <p className="px-5 pb-8 text-center text-xs text-text-muted md:px-10">{lightReason}</p>}
      {offer3D && !show3D && (
        <button
          type="button"
          onClick={switchTo3D}
          className="ghost-pill pill-sm fixed bottom-5 left-1/2 z-40 -translate-x-1/2 bg-bg-surface/95 shadow-sm"
        >
          Switch to the interactive version
        </button>
      )}
    </div>
  );

  return (
    <>
      <Seo {...PAGE_META.home} />
      {show3D ? (
        <Suspense fallback={lightPage}>
          <HomeExperience activeProjectId={activeProjectId} onProjectActivate={activateProject} onProjectOpen={openProject} />
        </Suspense>
      ) : (
        lightPage
      )}
    </>
  );
}
