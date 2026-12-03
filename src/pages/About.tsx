import { motion } from 'motion/react';
import { Icon } from '@iconify/react';
import { Link } from 'react-router-dom';
import Seo from '../components/seo/Seo';
import { StatusBadge } from '../components/work/ProjectCard';
import { CLIENT_PROJECTS, PRODUCTS, SITE } from '../constants';
import { PAGE_META } from '../seo/meta';

const stats = [
  { value: String(CLIENT_PROJECTS.length), label: 'Client builds' },
  { value: String(PRODUCTS.length), label: 'Products we own' },
  { value: '10+', label: 'Projects shipped' },
  { value: '6+ yrs', label: 'In tech' },
];

const principles = [
  ['Agreements before code.', 'Every project starts with a written scope and a signed agreement. No exceptions.'],
  ['Honest scoping.', 'We tell you what is realistic for your timeline and budget, not what you want to hear.'],
  ['Fewer projects, done properly.', 'We only take on what we can deliver well, so each client gets real attention.'],
  ['Yours to own.', 'Code, access and documentation are handed over at launch, and we stay reachable after it.'],
];

const timeline = [
  { period: '2019 – 2021', title: 'IT Support Technician', place: 'Federal College of Education, Yola', note: 'Networks, repairs and the CBT centre used for national and college exams.' },
  { period: '2022 – 2024', title: 'Phone repair apprenticeship', place: 'Emergency Phone Repair, Yola', note: 'Hardware diagnosis under expert supervision: where the debugging habit started.' },
  { period: '2024 – 2026', title: 'Full Stack Engineer & Tech Lead', place: 'eVault (remote)', note: 'Led frontend and technical direction on a fintech platform and documented its API.' },
  { period: '2025 – now', title: 'Security Officer, then CTO', place: 'Hacksat Tech Ltd, Jimeta', note: 'Responsible for Hacksat Academy and the Hacksat Connect 2026 ticketing platform.' },
  { period: '2025 – now', title: 'Technical Co-Founder', place: 'Kugal Jobs', note: 'Architected a privacy-first job board for Northern Nigeria.' },
  { period: 'Feb 2026', title: 'Founded LycanForge', place: `${SITE.city}, ${SITE.region}`, note: 'Registered as a trading name of Lycan Technical and Engineering Services.' },
];

const recognition = [
  { title: 'HandlePay', detail: 'Built for the BCH BLAZE 2026 hackathon (mainnet track).', href: '/work/handlepay' },
  { title: 'Conversact', detail: 'Phone-ordering reference app merged into CALL-E’s awesome-phone-call-agents (PR #689).', href: 'https://github.com/Lycan-Xx/conversact-calle-reference' },
  { title: 'ChemSafe Water Monitor', detail: 'Honourable mention, GitHub README hackathon on Devpost.', href: 'https://chemsafe-gamma.vercel.app' },
];

const techStack = [
  'React', 'Next.js', 'TypeScript', 'Astro', 'Node.js', 'Supabase', 'PostgreSQL', 'Prisma', 'Drizzle',
  'Appwrite', 'Firebase', 'Tauri', 'Rust', 'React Native', 'Cloudflare Workers', 'Vercel', 'Paystack',
  'Squad', 'Nomba', 'Resend', 'Tailwind CSS', 'Linux',
];

export default function About() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="bg-bg-base pb-32 pt-36 md:pt-40">
      <Seo {...PAGE_META.about} />
      <div className="mx-auto max-w-[1180px] px-6 lg:px-10">
        <header className="mb-16 space-y-6 md:mb-20">
          <p className="eyebrow">About</p>
          <h1 className="max-w-4xl text-5xl leading-[0.95] md:text-7xl">
            Built in the Northeast. For anyone who needs it done right.
          </h1>
        </header>

        <div className="grid grid-cols-1 items-start gap-16 lg:grid-cols-[1fr_340px] lg:gap-24">
          <div className="space-y-16">
            <section className="space-y-6 text-lg leading-relaxed text-text-secondary">
              <p>
                LycanForge is a software agency in {SITE.city}, {SITE.region}, founded in February {SITE.founded} by{' '}
                <span className="text-text-primary">{SITE.founder.name}</span>. It is a registered trading name of{' '}
                {SITE.legalName} (CAC {SITE.cac}). We design and build web applications, online stores, payment flows and
                automation for businesses and organisations across Nigeria, and take on remote work from abroad.
              </p>
              <p>
                We work from a region the technology industry has long underserved, on a simple conviction: the quality of
                software you can get should not depend on where you live.
              </p>
            </section>

            <section className="space-y-6 text-lg leading-relaxed text-text-secondary" aria-labelledby="why-title">
              <h2 id="why-title" className="text-3xl text-text-primary">Why LycanForge exists.</h2>
              <p>
                Before the agency, Sani spent years fixing hardware and shipping software: IT support at a federal college,
                phone repair in Yola, then fintech, security and technical leadership roles. One pattern kept showing up.
                Most clients did not need the cheapest developer. They needed someone who writes the scope down, builds what
                was agreed, and is still around after the invoice.
              </p>
              <p className="text-text-primary">That is the agency we built.</p>
            </section>

            <section aria-labelledby="shipped-title">
              <div className="mb-6 flex items-end justify-between gap-4 border-b border-bg-border pb-4">
                <h2 id="shipped-title" className="text-3xl">What we have shipped.</h2>
                <Link to="/work" className="text-sm text-text-secondary underline-offset-4 hover:text-text-primary hover:underline">
                  All work →
                </Link>
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                {[
                  { title: 'For clients', items: CLIENT_PROJECTS },
                  { title: 'Our own products', items: PRODUCTS },
                ].map((group) => (
                  <div key={group.title}>
                    <p className="eyebrow mb-3">{group.title}</p>
                    <ul className="divide-y divide-bg-border rounded-[20px] border border-bg-border bg-bg-surface/70">
                      {group.items.map((project) => (
                        <li key={project.id}>
                          <Link to={`/work/${project.id}`} className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-bg-raised/70">
                            <span className="min-w-0">
                              <span className="block truncate font-medium text-text-primary">{project.name}</span>
                              <span className="block truncate text-xs text-text-muted">{project.category}</span>
                            </span>
                            <StatusBadge status={project.status} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section aria-labelledby="believe-title">
              <h2 id="believe-title" className="mb-6 text-3xl">What we believe.</h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {principles.map(([title, body]) => (
                  <li key={title} className="rounded-[20px] border border-bg-border bg-bg-surface/70 p-5">
                    <p className="font-medium text-text-primary">{title}</p>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">{body}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="path-title">
              <h2 id="path-title" className="mb-6 text-3xl">The founder’s path.</h2>
              <ol className="relative space-y-6 border-l border-bg-border pl-6">
                {timeline.map((item) => (
                  <li key={`${item.period}-${item.title}`} className="relative">
                    <span className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-bg-base bg-accent" aria-hidden="true" />
                    <p className="text-xs uppercase tracking-[0.14em] text-text-muted">{item.period}</p>
                    <p className="mt-1 font-medium text-text-primary">
                      {item.title} <span className="font-normal text-text-secondary">· {item.place}</span>
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-text-secondary">{item.note}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="recognition-title">
              <h2 id="recognition-title" className="mb-6 text-3xl">Hackathons and open source.</h2>
              <ul className="space-y-3">
                {recognition.map((item) => {
                  const internal = item.href.startsWith('/');
                  const className = 'flex items-start justify-between gap-4 rounded-[20px] border border-bg-border bg-bg-surface/70 p-5 transition-colors hover:border-text-primary/30';
                  const inner = (
                    <>
                      <span>
                        <span className="block font-medium text-text-primary">{item.title}</span>
                        <span className="mt-1 block text-sm text-text-secondary">{item.detail}</span>
                      </span>
                      <span aria-hidden="true">{internal ? '→' : '↗'}</span>
                    </>
                  );
                  return (
                    <li key={item.title}>
                      {internal ? (
                        <Link to={item.href} className={className}>{inner}</Link>
                      ) : (
                        <a href={item.href} target="_blank" rel="noopener noreferrer" className={className}>{inner}</a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <aside className="space-y-10 lg:sticky lg:top-32">
            <div className="editorial-panel space-y-6 p-7">
              <div className="flex items-center gap-4">
                {SITE.founder.photo ? (
                  <img
                    src={SITE.founder.photo}
                    alt={`${SITE.founder.name}, ${SITE.founder.role} of LycanForge`}
                    className="h-16 w-16 shrink-0 rounded-[18px] object-cover"
                    width={64}
                    height={64}
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[18px] bg-accent font-display text-xl text-bg-surface" aria-hidden="true">
                    MB
                  </div>
                )}
                <div className="space-y-0.5">
                  <h2 className="text-lg text-text-primary">{SITE.founder.name}</h2>
                  <p className="text-sm text-text-secondary">{SITE.founder.role}</p>
                </div>
              </div>

              <ul className="space-y-2 border-t border-bg-border pt-5 text-sm text-text-secondary">
                <li>Founder & Lead Developer, LycanForge</li>
                <li>CTO, Hacksat Tech Ltd</li>
                <li>Technical Co-Founder, Kugal Jobs</li>
                <li className="text-text-muted">Previously Full Stack Engineer & Tech Lead, eVault</li>
                <li className="text-text-muted">B.Sc. Chemistry, Modibbo Adama University (in progress)</li>
              </ul>

              <div className="flex flex-wrap gap-2 border-t border-bg-border pt-5">
                {[
                  { href: SITE.founder.portfolio, label: 'Portfolio', icon: 'material-symbols:person-outline-rounded' },
                  { href: SITE.socials.linkedin, label: 'LinkedIn', icon: 'mdi:linkedin' },
                  { href: SITE.socials.github, label: 'GitHub', icon: 'mdi:github' },
                  { href: SITE.socials.x, label: 'X', icon: 'ri:twitter-x-fill' },
                ].map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-bg-border px-3.5 text-xs text-text-secondary transition-colors hover:border-text-primary/30 hover:text-text-primary"
                  >
                    <Icon icon={link.icon} className="h-4 w-4" aria-hidden="true" />
                    {link.label}
                  </a>
                ))}
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse rounded-[18px] border border-bg-border bg-bg-surface/70 p-4">
                  <dt className="mt-2 text-[10px] uppercase tracking-[0.12em] text-text-muted">{stat.label}</dt>
                  <dd className="text-2xl font-medium leading-none tracking-[-0.03em] text-text-primary">{stat.value}</dd>
                </div>
              ))}
            </dl>

            <div className="space-y-4">
              <p className="eyebrow">Tools we use</p>
              <ul className="flex flex-wrap gap-2">
                {techStack.map((tech) => (
                  <li key={tech} className="rounded-full border border-bg-border bg-bg-surface px-3 py-1 text-[11px] text-text-secondary">
                    {tech}
                  </li>
                ))}
              </ul>
            </div>

            <Link to="/contact" className="cta-pill w-full justify-between">
              Start a project <span aria-hidden="true">→</span>
            </Link>
          </aside>
        </div>
      </div>
    </motion.div>
  );
}
