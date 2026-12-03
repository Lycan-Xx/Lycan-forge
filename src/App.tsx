/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { Suspense, lazy, useEffect } from 'react';
import NavBar from './components/layout/NavBar';
import Footer from './components/layout/Footer';
import FloatingCTA from './components/layout/FloatingCTA';
import { useStore } from './store/useStore';

// Pages are split so that only the home route downloads Three.js and the 3D scene.
const Home = lazy(() => import('./pages/Home'));
const Work = lazy(() => import('./pages/Work'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const Services = lazy(() => import('./pages/Services'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PageFallback() {
  return <div className="min-h-screen bg-bg-base" aria-busy="true" />;
}

function Layout() {
  const isHome = useStore((state) => state.isHome);

  return (
    <div className="min-h-screen flex flex-col selection:bg-accent selection:text-bg-surface">
      <NavBar />
      <main className="flex-grow">
        <Suspense fallback={<PageFallback />}>
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/work" element={<Work />} />
              <Route path="/work/:id" element={<ProjectDetail />} />
              <Route path="/services" element={<Services />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </main>
      {!isHome && <Footer />}
      {!isHome && <FloatingCTA />}
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Layout />
    </Router>
  );
}
