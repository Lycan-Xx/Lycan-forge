import { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import ServiceRow from '../components/home/ServiceRow';
import Seo from '../components/seo/Seo';
import { PROCESS_STEPS, SERVICES } from '../constants';
import { PAGE_META } from '../seo/meta';

export default function Services() {
  // One row open at a time; the first is open so the page never looks empty on a phone.
  const [open, setOpen] = useState<string | null>(SERVICES[0]?.number ?? null);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="bg-bg-base pb-32 pt-36 md:pt-40">
      <Seo {...PAGE_META.services} />
      <div className="mx-auto max-w-[1180px] px-6 lg:px-10">
        <header className="mb-16 space-y-6 md:mb-20">
          <p className="eyebrow">Services</p>
          <h1 className="text-5xl leading-[0.92] text-text-primary md:text-7xl">
            We build specific things.
            <br />
            We do them well.
          </h1>
          <p className="max-w-md text-text-secondary">
            Not a “we do everything” shop. A focused agency with deep capability in a defined set of services, each scoped
            in writing before work begins.
          </p>
        </header>
      </div>

      <div className="border-t border-bg-border">
        {SERVICES.map((service) => (
          <ServiceRow
            key={service.number}
            service={service}
            expanded={open === service.number}
            onToggle={() => setOpen((current) => (current === service.number ? null : service.number))}
          />
        ))}
      </div>

      <section className="mx-auto mt-24 max-w-[1180px] px-6 lg:px-10" aria-labelledby="process-title">
        <p className="eyebrow mb-4">How a project runs</p>
        <h2 id="process-title" className="mb-10 text-4xl leading-[0.95] md:text-5xl">Four steps, no surprises.</h2>
        <ol className="grid gap-4 md:grid-cols-4">
          {PROCESS_STEPS.map((step) => (
            <li key={step.number} className="editorial-panel p-6">
              <p className="text-xs tabular-nums text-text-muted">{step.number}</p>
              <p className="mt-3 text-xl">{step.name}</p>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="mx-auto mt-24 max-w-[1180px] space-y-8 px-6 text-center">
        <p className="mx-auto max-w-md text-lg text-text-secondary">
          Not sure which service fits? Tell us what you are trying to solve. We will tell you honestly what makes sense,
          and what does not.
        </p>
        <Link to="/contact" className="cta-pill">
          Start a conversation <span aria-hidden="true">→</span>
        </Link>
      </div>
    </motion.div>
  );
}
