import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { STATUS_LABEL, type Project } from '../../constants';
import { cn } from '../../lib/utils';

export function StatusBadge({ status, className }: { status: Project['status']; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-bg-border bg-bg-surface/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-text-secondary',
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', status === 'live' ? 'bg-[#4f8a3c]' : 'bg-[#c08a2b]')} aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}

export default function ProjectCard({ project, size = 'large' }: { project: Project; size?: 'large' | 'compact' }) {
  const [loaded, setLoaded] = useState(false);
  const large = size === 'large';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      className="editorial-panel group overflow-hidden p-2"
    >
      <Link to={`/work/${project.id}`} className="block rounded-[18px]" aria-label={`${project.name} case study`}>
        <div className={cn('relative overflow-hidden rounded-[18px] bg-bg-raised', large ? 'aspect-[16/10]' : 'aspect-[16/11]')}>
          {!loaded && <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-bg-raised to-bg-surface" />}
          <img
            src={project.image}
            alt=""
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            className={cn(
              'h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.03]',
              loaded ? 'opacity-100' : 'opacity-0',
            )}
          />
          <StatusBadge status={project.status} className="absolute left-3 top-3" />
        </div>

        <div className="flex items-start justify-between gap-5 px-3 pb-3 pt-4 md:px-4 md:pb-4">
          <div className="min-w-0">
            <p className="eyebrow mb-2">
              {project.category}
              {project.client && project.kind === 'client' ? ` · ${project.client}` : ''}
            </p>
            <h3 className={cn('leading-tight', large ? 'text-2xl md:text-3xl' : 'text-2xl')}>{project.name}</h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">{project.oneLiner}</p>
          </div>
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-bg-border bg-bg-raised transition-transform group-hover:-translate-y-1"
            aria-hidden="true"
          >
            ↗
          </span>
        </div>
      </Link>
    </motion.article>
  );
}
