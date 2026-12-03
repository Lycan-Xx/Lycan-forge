import { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { Icon } from '@iconify/react';
import { SITE, whatsappLink } from '../../constants';
import { useStore } from '../../store/useStore';

const navLinks = [
  { name: 'Work', path: '/work' },
  { name: 'Services', path: '/services' },
  { name: 'About', path: '/about' },
  { name: 'Contact', path: '/contact' },
];

export default function NavBar() {
  const isHome = useStore((state) => state.isHome);
  const [scrolledPage, setScrolledPage] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  // The home journey scrolls inside the canvas, not the window, so the compact capsule
  // is always on there; elsewhere it appears once the page scrolls.
  const scrolled = isHome || scrolledPage;

  useEffect(() => {
    const handleScroll = () => setScrolledPage(window.scrollY >= 40);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => setMobileMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  return (
    <header
      className={cn(
        // The header spans the full width over the home canvas, so only its controls take pointer events.
        'pointer-events-none fixed left-0 top-0 z-50 w-full transition-all duration-300',
        scrolled ? 'py-4' : 'py-8',
      )}
    >
      <div className="mx-auto flex max-w-[1180px] items-center justify-between px-5 lg:px-10">
        <Link
          to="/"
          className={cn(
            'pointer-events-auto group rounded-full font-display text-xl font-medium tracking-tight text-text-primary',
            isHome && 'bg-bg-surface/70 px-3 py-1.5 backdrop-blur-md md:bg-transparent md:px-0 md:py-0 md:backdrop-blur-none',
          )}
        >
          Lycan<span className="text-accent transition-opacity group-hover:opacity-60">Forge</span>
        </Link>

        {/* Desktop navigation */}
        <nav className="pointer-events-auto relative hidden items-center md:flex" aria-label="Main">
          <motion.div
            initial={false}
            animate={{ opacity: scrolled ? 1 : 0, scale: scrolled ? 1 : 0.95 }}
            className="absolute inset-x-[-12px] inset-y-[-8px] -z-10 rounded-full border border-bg-border bg-bg-surface/85 shadow-[0_12px_36px_rgba(34,42,28,0.08)] backdrop-blur-xl"
          />
          <ul className="flex items-center">
            {navLinks.map((link, idx) => (
              <li key={link.path} className="flex items-center">
                <NavLink
                  to={link.path}
                  className={({ isActive }) =>
                    cn('nav-pill relative z-10', isActive && 'active', scrolled && !isActive && 'border-transparent bg-transparent hover:bg-bg-raised/50')
                  }
                >
                  {link.name}
                </NavLink>
                {idx < navLinks.length - 1 && (
                  <motion.div animate={{ opacity: scrolled ? 0 : 1 }} className="h-[1px] w-6 shrink-0 bg-bg-border" />
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="pointer-events-auto hidden md:block">
          <Link to="/contact" className="cta-pill text-sm">
            Start a project →
          </Link>
        </div>

        {/* Mobile: a direct call to action plus the menu */}
        <div className="pointer-events-auto flex items-center gap-2 md:hidden">
          <Link to="/contact" className="cta-pill flex items-center px-4 py-2.5 text-sm">
            Start a project
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-bg-border bg-bg-surface/80 text-text-primary backdrop-blur-md"
            aria-label="Open menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
          >
            <Icon icon="material-symbols:menu-rounded" className="h-6 w-6" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto fixed inset-0 z-50 flex flex-col bg-bg-base p-6"
          >
            <div className="mb-12 flex items-center justify-between">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="font-display text-xl font-medium text-text-primary">
                LycanForge
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-bg-border text-text-secondary"
                aria-label="Close menu"
              >
                <Icon icon="material-symbols:close-rounded" className="h-7 w-7" />
              </button>
            </div>

            <nav className="flex flex-col gap-6" aria-label="Mobile">
              {[{ name: 'Home', path: '/' }, ...navLinks].map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    cn('font-display text-4xl font-medium text-text-secondary transition-colors hover:text-text-primary', isActive && 'text-accent')
                  }
                >
                  {link.name}
                </NavLink>
              ))}
            </nav>

            <div className="mt-auto space-y-4 border-t border-bg-border pt-8">
              <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="cta-pill flex items-center justify-between">
                Start a project <span aria-hidden="true">↗</span>
              </Link>
              <div className="flex flex-col gap-3 text-sm">
                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-accent-dim">
                  Chat on WhatsApp →
                </a>
                <a href={`mailto:${SITE.email}`} className="text-text-secondary hover:text-text-primary">
                  {SITE.email}
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
