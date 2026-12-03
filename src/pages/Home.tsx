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
 * on a slow connection. Capable devices then load the 3D journey in the background and switch
 * to it, but only if the visitor has not started scrolling: we never yank the page away from
 * someone who is already reading. Reduced motion, no WebGL, Data Saver, 2G-class connections
 * and very low-end devices keep the light page and never download the 3D bundle.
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

  useEffect(() => {
    if (lightReason) {
      setShow3D(false);
      return;
    }
    let cancelled = false;
    let reading = window.scrollY > 4;
    const onScroll = () => {
      if (window.scrollY > 4) reading = true;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    loadExperience()
      .then(() => {
        if (!cancelled && !reading) setShow3D(true);
      })
      .catch(() => undefined); // offline or chunk error: the light page is complete on its own
    return () => {
      cancelled = true;
      window.removeEventListener('scroll', onScroll);
    };
  }, [lightReason]);

  const lightPage = (
    <div className="min-h-svh bg-gradient-to-b from-sky via-bg-surface to-bg-base">
      {/* While the 3D page may still replace this one, keep the sculpture's space so nothing jumps. */}
      <StaticOverlay activeProjectId={activeProjectId} onProjectActivate={activateProject} sculptureSpace={!lightReason} />
      {lightReason && <p className="px-5 pb-8 text-center text-xs text-text-muted md:px-10">{lightReason}</p>}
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
