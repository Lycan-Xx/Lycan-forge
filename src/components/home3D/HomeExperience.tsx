import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor, Scroll, ScrollControls } from '@react-three/drei';
import { motion } from 'motion/react';
import Scene from '../canvas/Scene';
import HtmlOverlay from './HtmlOverlay';
import { ANIMATION_CONFIG, getOptimalDPR } from '../../config/animationConfig';
import { isCoarsePointer, isLowEndDevice } from '../../utils/motionPreferences';

/**
 * The 3D home journey: canvas, scene and the scroll-linked DOM layer. Loaded as its own
 * chunk (Three.js lives here), so the light home page never downloads it.
 */
export default function HomeExperience({
  activeProjectId,
  onProjectActivate,
  onProjectOpen,
}: {
  activeProjectId: string;
  onProjectActivate: (projectId: string) => void;
  onProjectOpen: (projectId: string) => void;
}) {
  // Capped at 1.5 for phones; 1 on low-end devices, and drops to 1 if the device cannot keep up.
  const [lowEnd] = useState(isLowEndDevice);
  const [dpr, setDpr] = useState(() => (lowEnd ? 1 : Math.min(getOptimalDPR(), 1.5)));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 w-full overflow-hidden bg-gradient-to-b from-sky via-[#e8eedb] to-bg-base"
    >
      <Canvas
        camera={{ position: ANIMATION_CONFIG.canvas.camera.position, fov: ANIMATION_CONFIG.canvas.camera.fov }}
        dpr={dpr}
        frameloop="demand"
        // Dense screens hide jagged edges anyway; skipping MSAA there saves a lot of GPU time.
        gl={{ antialias: !lowEnd && window.devicePixelRatio < 2, alpha: true, powerPreference: 'high-performance' }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <ScrollControls
          pages={ANIMATION_CONFIG.scroll.pages}
          // Touch scrolling already has momentum; extra smoothing on top makes it feel laggy.
          damping={isCoarsePointer() ? 0.1 : ANIMATION_CONFIG.scroll.damping}
          distance={ANIMATION_CONFIG.scroll.distance}
          style={{ overscrollBehavior: 'none' }}
        >
          <Scene activeProjectId={activeProjectId} onProjectOpen={onProjectOpen} />
          <Scroll html style={{ width: '100%', height: '100%' }}>
            <HtmlOverlay activeProjectId={activeProjectId} onProjectActivate={onProjectActivate} />
          </Scroll>
        </ScrollControls>
      </Canvas>
    </motion.div>
  );
}
