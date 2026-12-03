import { Link } from 'react-router-dom';
import { CLIENT_PROJECTS, PRODUCTS, SITE, whatsappLink } from '../../constants';

export default function Footer() {
  return (
    <footer className="border-t border-bg-border bg-bg-surface pb-10 pt-20">
      <div className="mx-auto max-w-[1180px] px-6 lg:px-10">
        <div className="mb-16 grid grid-cols-1 gap-12 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
          <div className="space-y-4">
            <Link to="/" className="font-display text-2xl font-medium text-text-primary">
              Lycan<span className="text-accent">Forge</span>
            </Link>
            <p className="max-w-[260px] text-sm leading-relaxed text-text-secondary">
              A software agency in {SITE.city}, {SITE.region}. Web apps, online stores, payments and automation, built to a
              signed scope.
            </p>
            <div className="flex flex-col gap-1 pt-2 text-sm">
              <a href={`mailto:${SITE.email}`} className="text-text-secondary transition-colors hover:text-accent">
                {SITE.email}
              </a>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="text-accent transition-colors hover:text-accent-dim">
                Chat on WhatsApp →
              </a>
            </div>
          </div>

          <nav aria-label="Footer" className="flex flex-col gap-3 text-sm">
            <p className="eyebrow mb-1">Studio</p>
            <Link to="/work" className="text-text-secondary transition-colors hover:text-accent">Work</Link>
            <Link to="/services" className="text-text-secondary transition-colors hover:text-accent">Services</Link>
            <Link to="/about" className="text-text-secondary transition-colors hover:text-accent">About</Link>
            <Link to="/contact" className="text-text-secondary transition-colors hover:text-accent">Start a project</Link>
          </nav>

          <div className="flex flex-col gap-3 text-sm">
            <p className="eyebrow mb-1">Client work</p>
            {CLIENT_PROJECTS.map((project) => (
              <Link key={project.id} to={`/work/${project.id}`} className="text-text-secondary transition-colors hover:text-accent">
                {project.name}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-3 text-sm">
            <p className="eyebrow mb-1">Our products</p>
            {PRODUCTS.map((project) => (
              <Link key={project.id} to={`/work/${project.id}`} className="text-text-secondary transition-colors hover:text-accent">
                {project.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-bg-border/50 pt-8 text-xs text-text-muted md:flex-row">
          <p>
            © {new Date().getFullYear()} LycanForge, a trading name of {SITE.legalName} · CAC {SITE.cac}
          </p>
          <div className="flex items-center gap-6">
            <a href={SITE.socials.x} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-text-primary">X (Twitter)</a>
            <a href={SITE.socials.linkedin} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-text-primary">LinkedIn</a>
            <a href={SITE.socials.github} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-text-primary">GitHub</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
