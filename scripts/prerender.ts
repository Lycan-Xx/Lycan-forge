/**
 * Post-build step (`npm run build` runs it after `vite build`).
 *
 * The site is a client-rendered SPA, so crawlers and link-preview bots that do not run
 * JavaScript (WhatsApp, LinkedIn, X, many SEO tools) would only ever see the home page's
 * head. This script writes one HTML file per route with:
 *   - that route's <title>, description, canonical URL and Open Graph / Twitter tags, and
 *   - plain, crawlable content (heading, summary, links) inside #root, which React replaces
 *     as soon as the app mounts. It is the same content the page renders, not a hidden copy.
 * It also writes sitemap.xml. With `cleanUrls` in vercel.json, /work/abkhd serves
 * dist/work/abkhd.html; anything else still falls through to the SPA rewrite.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLIENT_PROJECTS, KIND_LABEL, PRODUCTS, PROJECTS, SERVICES, SITE, STATUS_LABEL, type Project } from '../src/constants';
import { DEFAULT_IMAGE, PAGE_META, absoluteUrl, projectMeta, type PageMeta } from '../src/seo/meta';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function head(meta: PageMeta) {
  const url = absoluteUrl(meta.path);
  const image = absoluteUrl(meta.image ?? DEFAULT_IMAGE);
  const title = escape(meta.title);
  const description = escape(meta.description);
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:site_name" content="${SITE.name}" />`,
    `<meta property="og:type" content="${meta.type ?? 'website'}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${image}" />`,
  ].join('\n    ');
}

const nav = `<nav aria-label="Main"><a href="/">LycanForge</a><a href="/work">Work</a><a href="/services">Services</a><a href="/about">About</a><a href="/contact">Start a project</a></nav>`;

const projectLinks = (projects: Project[]) =>
  `<ul>${projects
    .map((project) => `<li><a href="/work/${project.id}">${escape(project.name)}</a>: ${escape(project.oneLiner)}</li>`)
    .join('')}</ul>`;

function body(inner: string) {
  return `<div class="prerender">${nav}${inner}<p><a href="/contact">Start a project</a> · <a href="mailto:${SITE.email}">${SITE.email}</a> · ${SITE.city}, ${SITE.region}, ${SITE.country}</p></div>`;
}

function render(meta: PageMeta, content: string) {
  const start = template.indexOf('<!-- seo:start');
  const end = template.indexOf('<!-- seo:end -->');
  if (start === -1 || end === -1) throw new Error('index.html is missing the seo:start / seo:end markers');
  const withHead = `${template.slice(0, start)}${head(meta)}\n    ${template.slice(end)}`;
  if (!withHead.includes('<div id="root"></div>')) throw new Error('index.html is missing <div id="root"></div>');
  return withHead.replace('<div id="root"></div>', `<div id="root">${body(content)}</div>`);
}

function write(path: string, html: string) {
  const file = path === '/' ? join(dist, 'index.html') : join(dist, `${path.replace(/^\//, '')}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  return file;
}

const pages: { meta: PageMeta; content: string }[] = [
  {
    meta: PAGE_META.home,
    content: `<h1>Ideas made useful.</h1><p>${escape(SITE.description)}</p><h2>Client work</h2>${projectLinks(CLIENT_PROJECTS)}<h2>Products we own</h2>${projectLinks(PRODUCTS)}<h2>Services</h2><ul>${SERVICES.map((service) => `<li>${escape(service.name)}: ${escape(service.headline)}</li>`).join('')}</ul>`,
  },
  {
    meta: PAGE_META.work,
    content: `<h1>Work</h1><p>${escape(PAGE_META.work.description)}</p><h2>Client work</h2>${projectLinks(CLIENT_PROJECTS)}<h2>Products we own</h2>${projectLinks(PRODUCTS)}`,
  },
  {
    meta: PAGE_META.services,
    content: `<h1>Services</h1><p>${escape(PAGE_META.services.description)}</p>${SERVICES.map((service) => `<h2>${escape(service.name)}</h2><p>${escape(service.description)}</p><ul>${service.included.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>`).join('')}`,
  },
  {
    meta: PAGE_META.about,
    content: `<h1>About LycanForge</h1><p>${escape(PAGE_META.about.description)}</p><p>LycanForge is a trading name of ${escape(SITE.legalName)} (CAC ${SITE.cac}), founded in ${SITE.founded} by ${escape(SITE.founder.name)}, ${escape(SITE.founder.role)}.</p><h2>Client work</h2>${projectLinks(CLIENT_PROJECTS)}<h2>Products we own</h2>${projectLinks(PRODUCTS)}`,
  },
  {
    meta: PAGE_META.contact,
    content: `<h1>Start a project</h1><p>${escape(PAGE_META.contact.description)}</p><p>Email <a href="mailto:${SITE.email}">${SITE.email}</a> or message us on <a href="https://wa.me/${SITE.whatsappNumber}">WhatsApp</a>.</p>`,
  },
  ...PROJECTS.map((project) => ({
    meta: projectMeta(project),
    content: `<p>${KIND_LABEL[project.kind]}${project.client ? ` for ${escape(project.client)}` : ''} · ${escape(project.category)} · ${STATUS_LABEL[project.status]} · ${project.year}</p><h1>${escape(project.name)}</h1><p>${escape(project.description)}</p><h2>The problem</h2><p>${escape(project.problem)}</p><h2>What we built</h2><p>${escape(project.solution)}</p><ul>${project.highlights.map((item) => `<li>${escape(item)}</li>`).join('')}</ul><p>Stack: ${project.stack.map(escape).join(', ')}</p>${project.liveUrl ? `<p><a href="${project.liveUrl}">Visit ${escape(project.liveLabel ?? project.name)}</a></p>` : ''}<p><a href="/work">All work</a></p>`,
  })),
];

for (const page of pages) {
  const file = write(page.meta.path, render(page.meta, page.content));
  console.log(`prerender  ${page.meta.path.padEnd(32)} -> ${file.slice(dist.length + 1)}`);
}

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(({ meta }) => {
    const priority = meta.path === '/' ? '1.0' : meta.path.startsWith('/work/') ? '0.7' : '0.8';
    return `  <url><loc>${absoluteUrl(meta.path)}</loc><lastmod>${today}</lastmod><priority>${priority}</priority></url>`;
  })
  .join('\n')}
</urlset>
`;
writeFileSync(join(dist, 'sitemap.xml'), sitemap);
console.log(`prerender  sitemap.xml with ${pages.length} URLs`);
