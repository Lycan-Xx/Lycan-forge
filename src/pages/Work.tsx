import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ProjectCard from '../components/work/ProjectCard';
import Seo from '../components/seo/Seo';
import { CLIENT_PROJECTS, PRODUCTS } from '../constants';
import { PAGE_META } from '../seo/meta';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'client', label: `Client work (${CLIENT_PROJECTS.length})` },
  { id: 'product', label: `Our products (${PRODUCTS.length})` },
] as const;

type Filter = (typeof FILTERS)[number]['id'];

export default function Work() {
  const [filter, setFilter] = useState<Filter>('all');
  const showClients = filter !== 'product';
  const showProducts = filter !== 'client';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-bg-base pb-24 pt-32 md:pb-32 md:pt-40"
    >
      <Seo {...PAGE_META.work} />
      <div className="mx-auto max-w-[1180px] px-6 lg:px-10">
        <header className="mb-12 max-w-3xl space-y-6 md:mb-16">
          <p className="eyebrow">Our work</p>
          <h1 className="text-5xl leading-[0.92] md:text-7xl">Products made useful.</h1>
          <p className="max-w-xl text-text-secondary">
            Software we have shipped for clients, and products LycanForge builds and runs itself. Each one is labelled
            live or in development, and client references are available on request.
          </p>
        </header>

        <div className="mb-10 flex flex-wrap gap-2 md:mb-14" role="group" aria-label="Filter work">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-pressed={filter === item.id}
              className={`min-h-11 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                filter === item.id
                  ? 'border-accent bg-accent text-bg-surface'
                  : 'border-bg-border bg-bg-surface/60 text-text-secondary hover:border-text-primary/25'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="popLayout">
          {showClients && (
            <motion.section
              key="client"
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mb-16 md:mb-24"
              aria-labelledby="client-work-title"
            >
              <div className="mb-6 flex items-end justify-between gap-6 border-b border-bg-border pb-4">
                <h2 id="client-work-title" className="text-3xl md:text-4xl">Client work</h2>
                <p className="hidden max-w-sm text-right text-sm text-text-secondary md:block">
                  Built for businesses and organisations, from a signed scope to launch.
                </p>
              </div>
              <div className="grid gap-5 md:grid-cols-2 md:gap-8">
                {CLIENT_PROJECTS.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            </motion.section>
          )}

          {showProducts && (
            <motion.section
              key="product"
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              aria-labelledby="products-title"
            >
              <div className="mb-6 flex items-end justify-between gap-6 border-b border-bg-border pb-4">
                <h2 id="products-title" className="text-3xl md:text-4xl">Our products</h2>
                <p className="hidden max-w-sm text-right text-sm text-text-secondary md:block">
                  Designed, shipped and maintained by LycanForge.
                </p>
              </div>
              <div className="grid gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
                {PRODUCTS.map((project) => (
                  <ProjectCard key={project.id} project={project} size="compact" />
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
