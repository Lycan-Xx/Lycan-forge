import { motion, AnimatePresence } from 'motion/react';
import { Icon } from '@iconify/react';
import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { whatsappLink } from '../../constants';

export default function FloatingCTA() {
  const [visible, setVisible] = useState(false);
  // The contact page already offers WhatsApp twice, and the button would cover its form.
  const onContact = useLocation().pathname.startsWith('/contact');

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && !onContact && (
        <motion.a
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          href={whatsappLink("Hi LycanForge, I'd like to discuss a project.")}
          aria-label="Message LycanForge on WhatsApp"
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 z-40 bg-accent-muted bg-opacity-90 hover:bg-accent text-white p-4 rounded-full shadow-[0_4px_20px_var(--color-accent-glow)] transition-all hover:scale-105 active:scale-95 group floating-action focus:outline-offset-2 focus:outline-2 focus:outline-accent"
          style={{
            paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
            paddingRight: 'max(1rem, env(safe-area-inset-right))',
          }}
        >
          <Icon icon="mdi:whatsapp" className="w-7 h-7" aria-hidden="true" />
          <span aria-hidden="true" className="absolute right-full mr-4 bg-bg-surface border border-bg-border px-3 py-1.5 rounded-lg text-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            Message on WhatsApp
          </span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
