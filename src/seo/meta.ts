import { PROJECTS, SITE, type Project } from '../constants';

/**
 * Page titles and descriptions in one place. Pages pass these to <Seo>, and
 * `scripts/prerender.ts` writes the same values into each route's static HTML head, so
 * crawlers and link previews (WhatsApp, LinkedIn, X) see them without running JavaScript.
 */
export interface PageMeta {
  path: string;
  title: string;
  description: string;
  /** Absolute URL or site-relative path; defaults to the site share image. */
  image?: string;
  type?: 'website' | 'article';
}

export const DEFAULT_IMAGE = '/og-image.jpg';

export const PAGE_META = {
  home: {
    path: '/',
    title: `${SITE.name} | Software agency in Yola, Nigeria`,
    description: SITE.description,
  },
  work: {
    path: '/work',
    title: `Work: client projects and products | ${SITE.name}`,
    description:
      'Client work and products by LycanForge: a national registration portal, online stores, a bill-payment service, inventory software, AI study tools and more.',
  },
  services: {
    path: '/services',
    title: `Services: web apps, automation and support | ${SITE.name}`,
    description:
      'Custom web applications, WhatsApp and AI automation, SMS campaigns and maintenance retainers, scoped in writing and delivered in milestones.',
  },
  about: {
    path: '/about',
    title: `About: a registered software agency in Yola | ${SITE.name}`,
    description:
      'LycanForge is a CAC-registered software agency in Yola, Adamawa State, founded by Mohammad (Sani) Bello. How we work, who we are and what we have shipped.',
  },
  contact: {
    path: '/contact',
    title: `Start a project | ${SITE.name}`,
    description:
      'Tell us what you want to build. We reply within 24 hours to book a short call and send a written proposal within 48 hours of it. Use the project form, WhatsApp or email.',
  },
} satisfies Record<string, PageMeta>;

export function absoluteUrl(pathOrUrl: string) {
  return new URL(pathOrUrl, SITE.url).toString();
}

export function projectMeta(project: Project): PageMeta {
  const owner = project.kind === 'client' ? 'Client work' : 'A product';
  return {
    path: `/work/${project.id}`,
    title: `${project.name}: ${project.category.toLowerCase()} case study | ${SITE.name}`,
    description: `${project.oneLiner} ${owner} by LycanForge.`,
    image: project.image,
    type: 'article',
  };
}

export const PROJECT_META = PROJECTS.map(projectMeta);
