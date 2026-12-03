import { useId } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Icon } from '@iconify/react';
import { cn } from '../../lib/utils';
import { Link } from 'react-router-dom';

interface ServiceRowProps {
  service: {
    number: string;
    name: string;
    tag: string;
    headline: string;
    description: string;
    included: string[];
    rightForYou: string;
  };
  expanded: boolean;
  onToggle: () => void;
}

/** Contact-form option each service pre-selects (see `steps` in pages/Contact.tsx). */
const CONTACT_OPTION: Record<string, string> = { '01': 'web', '02': 'wa', '03': 'sms', '04': 'maint' };

export default function ServiceRow({ service, expanded, onToggle }: ServiceRowProps) {
  const panelId = useId();

  return (
    <div className={cn('border-b border-bg-border transition-colors', expanded ? 'bg-bg-raised' : 'hover:bg-bg-raised/60')}>
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={panelId}
          className="mx-auto flex w-full max-w-[1180px] flex-col gap-4 px-6 py-8 text-left md:flex-row md:items-center md:gap-8 md:py-10"
        >
          <span className="flex items-center gap-6 md:w-1/2 md:gap-8">
            <span className={cn('text-xs text-accent transition-opacity', expanded ? 'opacity-100' : 'opacity-60')}>{service.number}</span>
            <span className="font-display text-xl text-text-primary md:text-2xl">{service.name}</span>
          </span>
          <span className="flex flex-grow items-center justify-between gap-4">
            <span className="mr-8 hidden h-px flex-grow bg-bg-border md:block" />
            <span className="shrink-0 rounded-full bg-bg-border px-3 py-1 text-[11px] uppercase tracking-widest text-text-muted">{service.tag}</span>
            <Icon
              icon="material-symbols:expand-more-rounded"
              className={cn('h-6 w-6 shrink-0 text-text-secondary transition-transform', expanded && 'rotate-180')}
              aria-hidden="true"
            />
          </span>
        </button>
      </h3>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-10 px-6 pb-12 pt-2 md:grid-cols-2 md:gap-12">
              <div className="space-y-6">
                <p className="text-lg leading-snug text-text-primary">{service.headline}</p>
                <p className="leading-relaxed text-text-secondary">{service.description}</p>
                <div className="space-y-3">
                  <p className="eyebrow">What’s included</p>
                  <ul className="grid grid-cols-1 gap-x-4 gap-y-2 text-sm text-text-secondary sm:grid-cols-2">
                    {service.included.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-accent" aria-hidden="true">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-8 md:pl-12">
                <div className="space-y-3">
                  <p className="eyebrow">Right for you if</p>
                  <p className="text-sm italic leading-relaxed text-text-secondary">“{service.rightForYou}”</p>
                </div>
                <Link
                  to={`/contact?service=${CONTACT_OPTION[service.number] ?? 'unknown'}`}
                  className="cta-pill inline-flex items-center justify-between gap-2 self-start text-sm"
                >
                  Start this project <Icon icon="material-symbols:chevron-right-rounded" className="h-5 w-5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
