import { useCallback, useEffect, Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ScrollControls, Scroll } from '@react-three/drei';
import Scene from '../components/canvas/Scene';
import HtmlOverlay from '../components/home3D/HtmlOverlay';
import { useStore } from '../store/useStore';
import { motion } from 'motion/react';
import { canvasSupported, useReducedMotion } from '../utils/motionPreferences';
import { ANIMATION_CONFIG, getOptimalDPR } from '../config/animationConfig';
import { CLIENT_PROJECTS } from '../constants';
import { PAGE_META } from '../seo/meta';
import Seo from '../components/seo/Seo';
import { useNavigate } from 'react-router-dom';

/**
 * Accessible Loader Component
 */
function Loader() {
  return (
    <div 
      className="absolute inset-0 flex flex-col items-center justify-center bg-bg-surface z-50 text-text-primary"
      role="status"
      aria-live="polite"
      aria-label="Page loading - immersive experience preparing"
    >
      <span className="mb-6 font-mono text-4xl font-medium text-accent" aria-hidden="true">{'{ }'}</span>
      <div className="w-48 h-1 bg-bg-border rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 2, ease: "easeInOut" }}
          className="h-full bg-accent"
          aria-hidden="true"
        />
      </div>
      <p className="mt-4 text-text-secondary text-sm">Loading immersive experience...</p>
    </div>
  );
}

/**
 * Fallback for unsupported browsers
 */
function StaticLanding({
  activeProjectId,
  onProjectActivate,
  message,
}: {
  activeProjectId: string;
  onProjectActivate: (projectId: string) => void;
  message: string;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky via-bg-surface to-bg-base">
      <HtmlOverlay variant="static" activeProjectId={activeProjectId} onProjectActivate={onProjectActivate} />
      {/* In flow at the end, not fixed: a fixed note would cover buttons on a phone. */}
      <p className="px-5 pb-8 text-center text-xs text-text-muted md:px-10">{message}</p>
    </div>
  );
}

/**
 * Home Page Component
 */
export default function Home() {
  const navigate = useNavigate();
  const setIsHome = useStore((state) => state.setIsHome);
  const [hasWebGL, setHasWebGL] = useState<boolean | null>(null);
  const [height, setHeight] = useState<string>('100vh');
  const prefersReduced = useReducedMotion();
  const [activeProjectId, setActiveProjectId] = useState(CLIENT_PROJECTS[0].id);
  const activateProject = useCallback((projectId: string) => setActiveProjectId(projectId), []);
  const openProject = useCallback((projectId: string) => navigate(`/work/${projectId}`), [navigate]);

  useEffect(() => {
    setIsHome(true);
    return () => setIsHome(false);
  }, [setIsHome]);

  // Check WebGL support
  useEffect(() => {
    setHasWebGL(canvasSupported());
  }, []);

  // Handle mobile keyboard viewport changes
  useEffect(() => {
    const handleResize = () => {
      if (window.visualViewport) {
        setHeight(`${window.visualViewport.height}px`);
      }
    };
    
    window.visualViewport?.addEventListener('resize', handleResize);
    handleResize(); // Set initial height
    
    return () => window.visualViewport?.removeEventListener('resize', handleResize);
  }, []);

  const seo = <Seo {...PAGE_META.home} />;

  if (hasWebGL === null) {
    return <div className="fixed inset-0 bg-bg-surface">{seo}<Loader /></div>;
  }

  if (!hasWebGL || prefersReduced) {
    return (
      <>
      {seo}
      <StaticLanding
        activeProjectId={activeProjectId}
        onProjectActivate={activateProject}
        message={prefersReduced ? 'Motion reduced by your browser preference' : 'Interactive canvas unavailable'}
      />
      </>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 w-full overflow-hidden bg-gradient-to-b from-sky via-[#e8eedb] to-bg-base"
      style={{ height }}
    >
      {seo}
      <Suspense fallback={<Loader />}>
        <Canvas
          camera={{ 
            position: ANIMATION_CONFIG.canvas.camera.position, 
            fov: ANIMATION_CONFIG.canvas.camera.fov 
          }}
          dpr={[1, Math.min(getOptimalDPR(), 1.5)]}
          frameloop="demand"
          gl={{ 
            antialias: true, 
            alpha: true,
            powerPreference: 'high-performance'
          }}
          performance={{ min: 0.5 }}
        >
          <ScrollControls 
            pages={ANIMATION_CONFIG.scroll.pages} 
            damping={ANIMATION_CONFIG.scroll.damping}
            distance={ANIMATION_CONFIG.scroll.distance}
          >
            <Scene activeProjectId={activeProjectId} onProjectOpen={openProject} />
            <Scroll html style={{ width: '100%', height: '100%' }}>
              <HtmlOverlay variant="scroll" activeProjectId={activeProjectId} onProjectActivate={activateProject} />
            </Scroll>
          </ScrollControls>
        </Canvas>
      </Suspense>
    </motion.div>
  );
}
