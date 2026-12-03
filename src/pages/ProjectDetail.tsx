import { Link, Navigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { KIND_LABEL, PROJECTS, imageSrcSet, whatsappLink } from '../constants';
import Seo from '../components/seo/Seo';
import { StatusBadge } from '../components/work/ProjectCard';
import { projectMeta } from '../seo/meta';

export default function ProjectDetail() {
  const { id } = useParams();
  const index = PROJECTS.findIndex((item) => item.id === id);

  // Unknown or retired ids go back to the index rather than showing an empty page.
  if (index === -1) return <Navigate to="/work" replace />;

  const project = PROJECTS[index];
  // "Next" stays within the same group: client work leads to client work, products to products.
  const siblings = PROJECTS.filter((item) => item.kind === project.kind);
  const next = siblings[(siblings.indexOf(project) + 1) % siblings.length];
  const contactHref = `/contact?ref=${encodeURIComponent(project.id)}`;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-screen bg-bg-base pb-24 pt-28 md:pb-32 md:pt-32">
      <Seo {...projectMeta(project)} />
      <div className="mx-auto max-w-[1280px] px-4 md:px-8">
        <div className="mb-5 flex items-center justify-between gap-4 text-sm">
          <Link to="/work" className="inline-flex min-h-11 items-center rounded-full border border-text-primary/25 px-4 py-2 transition-colors hover:bg-bg-surface">
            ← All work
          </Link>
          <p className="eyebrow hidden sm:block">{KIND_LABEL[project.kind]} · {project.name}</p>
        </div>

        <figure className="relative overflow-hidden rounded-[24px] border border-bg-border bg-bg-raised">
          <img
            src={project.image}
            srcSet={imageSrcSet(project.image)}
            sizes="(min-width: 1280px) 1250px, 96vw"
            alt={`${project.name}: main screen`}
            className="aspect-[16/10] max-h-[72vh] w-full object-cover object-top"
            fetchPriority="high"
          />
          <StatusBadge status={project.status} className="absolute left-4 top-4" />
        </figure>

        <section className="grid gap-8 py-10 md:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)] md:gap-14 md:py-16">
          <div>
            <p className="eyebrow mb-5">
              {project.category} · {project.year}
              {project.client && project.kind === 'client' ? ` · ${project.client}` : ''}
            </p>
            <h1 className="max-w-4xl text-5xl leading-[0.9] md:text-8xl">{project.name}</h1>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-text-secondary md:text-xl">{project.oneLiner}</p>
            <p className="mt-5 max-w-2xl leading-relaxed text-text-secondary">{project.description}</p>
          </div>

          <aside className="editorial-panel self-start p-5 md:p-6">
            <dl className="grid grid-cols-2 gap-4 border-b border-bg-border pb-5 text-sm">
              <div>
                <dt className="eyebrow mb-1">Type</dt>
                <dd>{KIND_LABEL[project.kind]}</dd>
              </div>
              <div>
                <dt className="eyebrow mb-1">Status</dt>
                <dd>{project.status === 'live' ? 'Live' : 'In development'}</dd>
              </div>
            </dl>
            <p className="eyebrow mb-3 mt-5">Stack</p>
            <ul className="flex flex-wrap gap-2">
              {project.stack.map((technology) => (
                <li key={technology} className="rounded-full border border-bg-border bg-bg-raised px-3 py-1.5 text-xs text-text-secondary">
                  {technology}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-2">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ghost-pill flex items-center justify-between"
                >
                  {project.status === 'live' ? 'Visit' : 'Open'} {project.liveLabel ?? 'live site'} <span aria-hidden="true">↗</span>
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ghost-pill flex items-center justify-between"
                >
                  {project.repoLabel ?? 'Source on GitHub'} <span aria-hidden="true">↗</span>
                </a>
              )}
              <Link to={contactHref} className="cta-pill w-full justify-between">
                Build something similar <span aria-hidden="true">→</span>
              </Link>
            </div>
          </aside>
        </section>

        <section className="grid gap-4 border-t border-bg-border pt-8 md:grid-cols-2 md:gap-6 md:pt-12">
          <article className="rounded-[24px] bg-bg-surface/75 p-6 md:p-9">
            <p className="eyebrow mb-5">The problem</p>
            <h2 className="mb-5 text-3xl">What needed to change.</h2>
            <p className="leading-relaxed text-text-secondary">{project.problem}</p>
          </article>
          <article className="rounded-[24px] bg-bg-raised p-6 md:p-9">
            <p className="eyebrow mb-5">The response</p>
            <h2 className="mb-5 text-3xl">{project.kind === 'client' ? 'What we built.' : 'How it works.'}</h2>
            <p className="leading-relaxed text-text-secondary">{project.solution}</p>
          </article>
        </section>

        <section className="mt-4 rounded-[24px] border border-bg-border bg-bg-surface/60 p-6 md:mt-6 md:p-9" aria-labelledby="highlights-title">
          <h2 id="highlights-title" className="eyebrow mb-6">Highlights</h2>
          <ul className="grid gap-x-10 gap-y-4 md:grid-cols-2">
            {project.highlights.map((item, i) => (
              <li key={item} className="flex gap-4 border-t border-bg-border pt-4 text-text-secondary">
                <span className="text-xs tabular-nums text-text-muted">{String(i + 1).padStart(2, '0')}</span>
                {item}
              </li>
            ))}
          </ul>
        </section>

        {project.gallery.length > 0 && (
          <section className="mt-12 md:mt-16" aria-labelledby="screens-title">
            <h2 id="screens-title" className="eyebrow mb-5">Screens</h2>
            <div className="grid gap-4 md:grid-cols-2 md:gap-6">
              {project.gallery.map((src, i) => (
                <figure
                  key={src}
                  className={`overflow-hidden rounded-[20px] border border-bg-border bg-bg-raised ${
                    project.gallery.length % 2 === 1 && i === 0 ? 'md:col-span-2' : ''
                  }`}
                >
                  <img
                    src={src}
                    srcSet={imageSrcSet(src)}
                    sizes="(min-width: 768px) 46vw, 96vw"
                    alt={`${project.name}: screen ${i + 2}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full object-cover"
                  />
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className="mt-16 grid gap-4 md:mt-24 md:grid-cols-[1.2fr_1fr] md:gap-6">
          <div className="editorial-panel flex flex-col justify-between gap-8 p-7 md:p-10">
            <div>
              <p className="eyebrow mb-4">Have something similar in mind?</p>
              <h2 className="text-4xl leading-[0.95] md:text-5xl">Let’s scope it properly.</h2>
              <p className="mt-4 max-w-md text-text-secondary">
                Send a short brief. We reply within 24 hours to book a call, and send a written proposal within 48 hours of it.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link to={contactHref} className="cta-pill">
                Start a project <span aria-hidden="true">→</span>
              </Link>
              <a
                href={whatsappLink(`Hi LycanForge, I saw ${project.name} on your site and I'd like something similar.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="ghost-pill"
              >
                Chat on WhatsApp <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          {next && next.id !== project.id && (
            <Link to={`/work/${next.id}`} className="group overflow-hidden rounded-[24px] border border-bg-border bg-bg-raised">
              <div className="aspect-[16/9] overflow-hidden">
                <img src={next.image} srcSet={imageSrcSet(next.image)} sizes="(min-width: 768px) 40vw, 96vw" alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.03]" />
              </div>
              <div className="flex items-center justify-between gap-4 p-5 md:p-6">
                <div>
                  <p className="eyebrow mb-1">Next {project.kind === 'client' ? 'case study' : 'product'}</p>
                  <p className="text-2xl">{next.name}</p>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-bg-border bg-bg-surface transition-transform group-hover:translate-x-1" aria-hidden="true">
                  →
                </span>
              </div>
            </Link>
          )}
        </section>
      </div>
    </motion.div>
  );
}
