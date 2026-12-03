/**
 * Canonical site content. Every page, the 3D gallery, the prerendered HTML heads and the
 * sitemap read from here (`scripts/prerender.ts` imports this file at build time, so keep
 * it free of React, browser globals and side effects).
 */

export const SITE = {
  name: 'LycanForge',
  url: 'https://lycanforge.com.ng',
  legalName: 'Lycan Technical and Engineering Services',
  cac: '9364181',
  founded: '2026',
  email: 'client@lycanforge.com.ng',
  whatsappNumber: '2347058392920',
  city: 'Yola',
  region: 'Adamawa State',
  country: 'Nigeria',
  tagline: 'Ideas made useful.',
  description:
    'LycanForge is a software agency in Yola, Nigeria. We design and build web applications, online stores, payment flows and automation for businesses and organisations, from a signed scope to a dependable launch.',
  founder: {
    name: 'Mohammad (Sani) Bello',
    role: 'Founder & Lead Developer',
    portfolio: 'https://msbello.pages.dev',
    /** Square photo URL for the About page. Leave empty to show the "MB" monogram. */
    photo: '' as string,
  },
  socials: {
    linkedin: 'https://www.linkedin.com/in/mohammad-bello/',
    github: 'https://github.com/Lycan-Xx',
    x: 'https://x.com/LycanXx0',
  },
} as const;

/** WhatsApp click-to-chat link with an optional prefilled message. */
export function whatsappLink(message = "Hi LycanForge, I'd like to discuss a project.") {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/** Cloudinary delivery URL with automatic format/quality at the given width. */
const cloudinary = (path: string, width = 1000) =>
  `https://res.cloudinary.com/cloudinary-lycan-xx/image/upload/f_auto,q_auto,w_${width}/${path}`;

/** Widths that have pre-built copies of local screenshots (scripts/make-image-variants.py). */
export const IMAGE_WIDTHS = [640, 960] as const;

/**
 * A smaller copy of a project image: Cloudinary resizes on request, local screenshots
 * under /projects/ have -640 and -960 copies. Other URLs are returned unchanged.
 */
export function imageVariant(src: string, width: (typeof IMAGE_WIDTHS)[number]) {
  if (src.includes('res.cloudinary.com')) return src.replace(/w_\d+/, `w_${width}`);
  if (src.startsWith('/projects/') && src.endsWith('.jpg')) return src.replace(/\.jpg$/, `-${width}.jpg`);
  return src;
}

/** `srcset` covering the small copies plus the original, for responsive <img>. */
export function imageSrcSet(src: string) {
  if (imageVariant(src, 640) === src) return undefined;
  // Local screenshots are 1440 px wide; Cloudinary URLs say their width (w_1000, w_1400…).
  const originalWidth = Number(/w_(\d+)/.exec(src)?.[1] ?? 1440);
  return [...IMAGE_WIDTHS.map((width) => `${imageVariant(src, width)} ${width}w`), `${src} ${originalWidth}w`].join(', ');
}

export type ProjectKind = 'client' | 'product';
export type ProjectStatus = 'live' | 'in-development';

export interface Project {
  /** Stable route id: the case study lives at /work/<id>. */
  id: string;
  name: string;
  /** Client work is built for someone else; products are owned by LycanForge. */
  kind: ProjectKind;
  /** Who the work was for (client work only). */
  client?: string;
  status: ProjectStatus;
  year: string;
  category: string;
  /** Short labels for cards and the gallery (keep to about four). */
  tags: string[];
  oneLiner: string;
  description: string;
  problem: string;
  solution: string;
  highlights: string[];
  stack: string[];
  /** Cover image. Must be same-origin or CORS-enabled: the 3D gallery uploads it as a texture. */
  image: string;
  /** Extra screenshots for the case study page (the cover is shown separately). */
  gallery: string[];
  liveUrl?: string;
  liveLabel?: string;
  repoUrl?: string;
  repoLabel?: string;
}

export const PROJECTS: Project[] = [
  /* ------------------------------------------------------------------------ */
  /* Client work                                                              */
  /* ------------------------------------------------------------------------ */
  {
    id: 'atiku-support-groups',
    name: 'Atiku Support Groups Portal',
    kind: 'client',
    client: 'Atiku–Amaechi support-group network',
    status: 'live',
    year: '2026',
    category: 'Registration platform',
    tags: ['Civic tech', 'Supabase', 'Admin workspace', 'Mobile-first'],
    oneLiner: 'A national registration portal for grassroots support groups, with a private workspace for verification.',
    description:
      'Supporters find an approved support group in their state and LGA and join in a few guided steps. Authorised administrators verify groups, decide membership applications and keep one accountable national register.',
    problem:
      'Support groups were organising across Nigeria through loose lists and unverifiable claims. Coordinators needed one register that showed where groups were really active, who led them and which had been verified, and it had to work on low-end phones and slow connections.',
    solution:
      'A guided, mobile-first join flow (phone, details, photo, group, review) that keeps one identity per phone number, and a Supabase-backed admin workspace with search, state and LGA filters, verification decisions, an activity history and CSV export. Profile photos are compressed in the browser and kept in private storage.',
    highlights: [
      'Five-step join flow with Nigerian phone validation',
      'One identity per phone number, across many groups',
      'Verification, applications, activity log and CSV export for admins',
      'Private photo storage served through short-lived signed links',
      'Rules enforced in PostgreSQL and throttled public submissions',
    ],
    stack: ['React 19', 'TypeScript', 'Vite', 'Material UI', 'React Hook Form', 'Zod', 'Supabase', 'PostgreSQL'],
    image: '/projects/atiku-support/01-home.jpg',
    gallery: [],
    liveUrl: 'https://www.atikuamaechi.com.ng/',
    liveLabel: 'atikuamaechi.com.ng',
  },
  {
    id: 'abkhd',
    name: 'ABKHD Store',
    kind: 'client',
    client: 'ABKHD',
    status: 'live',
    year: '2026',
    category: 'E-commerce',
    tags: ['E-commerce', 'Astro', 'Appwrite', 'Squad'],
    oneLiner: 'An online store for tested phones, computers and accessories, with local delivery and WhatsApp ordering.',
    description:
      'A fast storefront for a gadget seller in Yola: product catalogue, cart and checkout with local delivery options, plus a WhatsApp route for customers who prefer to chat before they buy.',
    problem:
      'Most sales happened in person or in WhatsApp chats, so customers could not browse stock or compare prices, and the shop had no dependable record of orders.',
    solution:
      'An Astro storefront on an Appwrite back end with Squad payments, delivery zones for Yola and Jimeta, and a WhatsApp ordering fallback. Pages are static-first, so they load quickly on mobile data.',
    highlights: [
      'Static-first pages that stay fast on mobile data',
      'Squad payment checkout',
      'Delivery zones for Yola and Jimeta',
      'WhatsApp ordering fallback',
    ],
    stack: ['Astro', 'Appwrite', 'Squad Payments', 'Tailwind CSS'],
    image: '/projects/abkhd/01-home.jpg',
    gallery: ['/projects/abkhd/02-shop.jpg', '/projects/abkhd/03-product.jpg', '/projects/abkhd/04-checkout.jpg'],
    liveUrl: 'https://abkhdstores.com.ng/',
    liveLabel: 'abkhdstores.com.ng',
    repoUrl: 'https://github.com/Lycan-Xx/ABKHD-online-store',
  },
  {
    id: 'philopay',
    name: 'PhiloPay',
    kind: 'client',
    client: 'PhiloPay',
    status: 'live',
    year: '2026',
    category: 'Fintech',
    tags: ['Fintech', 'Payments', 'Airtime & data', 'Serverless'],
    oneLiner: 'Airtime, data, electricity and cable payments for Nigeria, through hosted checkout and with minimal sign-up.',
    description:
      'A privacy-minded bill-payment service. Customers sign up with little more than a name, choose a service and pay through a hosted checkout; the server confirms the payment before anything is delivered.',
    problem:
      'Buying airtime or paying for electricity online often means handing over more personal data than the purchase needs, and a browser redirect alone is not proof that a payment succeeded.',
    solution:
      'Every purchase creates an idempotent order on the server and goes through Nomba hosted checkout. Only a signed webhook plus server-side verification can trigger fulfilment, and each payment produces exactly one fulfilment job and a receipt.',
    highlights: [
      'Idempotent orders: one payment, one fulfilment',
      'Signed webhooks with server-side payment verification',
      'Swappable fulfilment providers',
      'Data-protection and live-money test runbooks',
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Clerk', 'Firebase Firestore', 'Vercel Functions', 'Nomba'],
    image: '/projects/philopay/01-home.jpg',
    gallery: ['/projects/philopay/02-features.jpg', '/projects/philopay/03-access-tiers.jpg'],
    liveUrl: 'https://philopay.vercel.app',
    liveLabel: 'philopay.vercel.app',
  },
  {
    id: 'jalolink',
    name: 'Jalolink',
    kind: 'client',
    client: 'Jalolink',
    status: 'live',
    year: '2026',
    category: 'Campus marketplace',
    tags: ['Marketplace', 'Appwrite', 'Paystack', 'Mobile-first'],
    oneLiner: 'A campus marketplace for students at Modibbo Adama University, Yola: order without an account, pay with Paystack, get it delivered to your hostel.',
    description:
      'A mobile-first marketplace built for campus life. Students browse, order and pay in a few taps without creating an account, and orders are delivered to their hostel.',
    problem:
      'Students needed a trusted, low-friction way to buy on campus, without signing up for yet another account or leaving personal data stored indefinitely.',
    solution:
      'A React and TypeScript app on Appwrite with Paystack checkout. Images are compressed on the device before upload, receipts are anti-forgery PNGs, and order data is kept for only 48 hours. The idea later grew into Conversact, a consent-first phone-ordering reference app merged into CALL-E’s awesome-phone-call-agents list.',
    highlights: [
      'Guest checkout: no account needed to order',
      'Paystack payments with hostel delivery',
      'Anti-forgery PNG receipts',
      '48-hour data retention for privacy',
    ],
    stack: ['React', 'TypeScript', 'Appwrite', 'Paystack', 'Tailwind CSS'],
    image: cloudinary('v1776309532/portfolio/s2vyc2qlyignixzwmvvb.png'),
    gallery: [cloudinary('v1776309526/portfolio/ziuymlcx6cvnchybyp9c.png', 1400)],
    liveUrl: 'https://jalolink.com/',
    liveLabel: 'jalolink.com',
  },
  {
    id: 'arewa-agrovet',
    name: 'Arewa AgroVet',
    kind: 'client',
    client: 'Arewa AgroVet, Kano',
    status: 'in-development',
    year: '2026',
    category: 'E-commerce',
    tags: ['E-commerce', 'Next.js', 'Cloudflare', 'Paystack'],
    oneLiner: 'A mobile-first online store and staff admin panel for an agro-vet supplier in Kano.',
    description:
      'Poultry, livestock and pet supplies, vaccines, feeds and farm tools, with delivery by state and pickup from Kano, plus an admin panel for staff. In active development; the preview runs with sample products.',
    problem:
      'Farmers and pet owners across the North buy agro-vet supplies by phone, word of mouth or a trip to the shop. The business needed a catalogue people could browse on a phone, clear delivery options by state, and a simple way for staff to manage products and orders.',
    solution:
      'A Next.js store running on Cloudflare Workers with Neon Postgres, Prisma, R2 image storage and Paystack checkout, organised by category with state-based delivery and Kano pickup. Built to a written spec, with ownership transferring to the client under the service agreement.',
    highlights: [
      'Categories for poultry, livestock, pets, vaccines, feeds and tools',
      'Delivery by state and pickup from Kano',
      'Staff admin panel for products and orders',
      'Runs at the edge on Cloudflare Workers',
    ],
    stack: ['Next.js 16', 'TypeScript', 'Tailwind CSS 4', 'Ark UI', 'Prisma', 'Neon Postgres', 'Cloudflare Workers', 'Cloudflare R2', 'Paystack'],
    image: '/projects/arewa-agrovet/01-home.jpg',
    gallery: ['/projects/arewa-agrovet/02-category.jpg'],
    liveUrl: 'https://arewa-agrovet.msbello514.workers.dev',
    liveLabel: 'Preview build',
  },

  /* ------------------------------------------------------------------------ */
  /* Products owned by LycanForge                                             */
  /* ------------------------------------------------------------------------ */
  {
    id: 'trova-ims',
    name: 'Trova IMS',
    kind: 'product',
    status: 'live',
    year: '2026',
    category: 'Retail software',
    tags: ['Desktop app', 'Offline-first', 'Inventory', 'Point of sale'],
    oneLiner: 'Offline-first inventory and point-of-sale software for retail stores.',
    description:
      'Desktop inventory software that tracks stock by batch, records sales at the point of sale, manages vendors and warns about low or expiring stock. Installers are available for Windows and Linux.',
    problem:
      'Small shops often track stock in notebooks or spreadsheets, so they discover expired goods, missing items or a best-seller running out only when a customer asks for it.',
    solution:
      'Trova covers the whole retail cycle: supplier intake by batch, a product catalogue, point of sale, direct and consignment vendors, low-stock and expiry alerts, and owner analytics. It runs on the shop’s own computer without an internet connection, in the store’s own currency.',
    highlights: [
      'Batch-level stock with expiry tracking',
      'Point-of-sale with owner and staff roles',
      'Low-stock and expiry alerts',
      'Works offline; Windows and Linux installers',
    ],
    stack: ['TypeScript', 'Next.js', 'Tauri', 'PGlite', 'Drizzle ORM', 'Tailwind CSS', 'shadcn/ui'],
    image: '/projects/trova/01-dashboard.jpg',
    gallery: ['/projects/trova/02-alerts.jpg', '/projects/trova/03-products.jpg', '/projects/trova/04-intake.jpg', '/projects/trova/05-analytics.jpg'],
    liveUrl: 'https://trova-ims.vercel.app',
    liveLabel: 'Interactive preview',
    repoUrl: 'https://github.com/Lycan-Xx/trova-ims-releases/releases/latest',
    repoLabel: 'Download installers',
  },
  {
    id: 'handlepay',
    name: 'HandlePay',
    kind: 'product',
    status: 'live',
    year: '2026',
    category: 'Payments',
    tags: ['Bitcoin Cash', 'Nostr', 'Payments', 'Hackathon'],
    oneLiner: 'Pay people, not addresses: Bitcoin Cash sent to a readable name, verified before you pay.',
    description:
      'Send Bitcoin Cash to a name like sani@lycanforge.com.ng instead of a 42-character address. Before you pay, HandlePay checks that the name really controls the address, so a copied or swapped address gets caught. Built for the BCH BLAZE 2026 hackathon.',
    problem:
      'Crypto payments depend on long addresses that are easy to mistype and easy for scammers to swap, and a readable name is only useful if you can prove it belongs to the address.',
    solution:
      'A name is marked Verified only when two proofs point at each other: a Nostr-signed binding from the name to the address, and an on-chain proof transaction spent from that address naming the same key. There are no accounts, and keys stay on the device.',
    highlights: [
      'Two-way proof between a name and a BCH address',
      'Copycat and changed-address warnings before payment',
      'Free hosted names with signed (NIP-98) requests',
      'Resolver published on npm as @handlepay/resolve',
    ],
    stack: ['TypeScript', 'React', 'Bitcoin Cash', 'CashScript', 'Nostr', 'WizardConnect', 'Cloudflare Pages'],
    image: '/projects/handlepay/01-verified-payee.jpg',
    gallery: ['/projects/handlepay/02-impostor-caught.jpg', '/projects/handlepay/03-home.jpg', '/projects/handlepay/04-name-setup.jpg'],
    liveUrl: 'https://handlepay.lycanforge.com.ng',
    liveLabel: 'handlepay.lycanforge.com.ng',
    repoUrl: 'https://github.com/Lycan-Xx/handlepay',
  },
  {
    id: 'studywise',
    name: 'StudyWise AI',
    kind: 'product',
    status: 'live',
    year: '2025',
    category: 'Education',
    tags: ['AI', 'Education', 'Supabase', 'Multi-provider'],
    oneLiner: 'Turns your notes into practice tests, with every question linked back to the source.',
    description:
      'Upload notes as PDF, DOCX, TXT or Markdown and get practice tests with questions linked to the passage they came from. It can fail over between several AI providers, so a single outage does not stop a study session.',
    problem:
      'Students spend more time making practice questions than answering them, and AI-generated questions are hard to trust when you cannot see where they came from.',
    solution:
      'A document parser feeds a multi-provider AI layer with automatic failover. Questions keep a link to their source passage, tests auto-save as you go, and results feed simple learning analytics.',
    highlights: [
      'PDF, DOCX, TXT and Markdown input',
      'Questions linked to their source passage',
      'Automatic failover between AI providers',
      'Auto-saving tests and progress analytics',
    ],
    stack: ['React', 'TypeScript', 'Zustand', 'Express', 'Supabase', 'PDF.js', 'Gemini'],
    image: cloudinary('v1776321894/portfolio/qgt62ajonllg3jmors5k.jpg'),
    gallery: [
      cloudinary('v1776321919/portfolio/xj43drv44jvb2rt0y60b.png', 1400),
      cloudinary('v1776321917/portfolio/ezdosrbvv9amrj5gkypf.png', 1400),
      cloudinary('v1776321913/portfolio/x2qdszswjfbk3g239qo0.png', 1400),
    ],
    liveUrl: 'https://studywiseai.netlify.app',
    liveLabel: 'studywiseai.netlify.app',
    repoUrl: 'https://github.com/Lycan-Xx/studywise-ai',
  },
  {
    id: 'resumeforge',
    name: 'ResumeForge',
    kind: 'product',
    status: 'live',
    year: '2025',
    category: 'Productivity',
    tags: ['Open source', 'Offline-first', 'PDF', 'Firebase'],
    oneLiner: 'An open-source, offline-first resume builder with a live PDF preview and free export.',
    description:
      'Multiple templates, a live PDF preview and unlimited free PDF export. Changes save on the device first and sync to the cloud when you sign in.',
    problem:
      'Most resume builders hide PDF export behind a paywall, and few work reliably when the connection drops halfway through an edit.',
    solution:
      'A queue-based sync layer writes to local storage first and syncs to Firebase after Google sign-in, while @react-pdf/renderer draws the preview in real time. Export is always free.',
    highlights: [
      'Live PDF preview while you type',
      'Local-first saving with cloud sync',
      'Google sign-in',
      'Free, unlimited PDF export',
    ],
    stack: ['React', 'JavaScript', 'Vite', 'Firebase', 'Tailwind CSS', 'shadcn/ui', 'react-pdf'],
    image: cloudinary('v1776306778/portfolio/pooiummhlqfgro6qntnj.png'),
    gallery: [
      cloudinary('v1776306711/portfolio/bkplbp5zbmr72elrbnjn.png', 1400),
      cloudinary('v1776306781/portfolio/ayc9tifuza7ipybttbgw.png', 1400),
      cloudinary('v1776306780/portfolio/mazulm9jhrion5to6eca.png', 1400),
    ],
    liveUrl: 'https://resumeforge.pages.dev/',
    liveLabel: 'resumeforge.pages.dev',
    repoUrl: 'https://github.com/Lycan-Xx/Resume-Builder-PDF-generate',
  },
  {
    id: 'cosync',
    name: 'CoSync',
    kind: 'product',
    status: 'in-development',
    year: '2026',
    category: 'Device sync',
    tags: ['Rust', 'Tauri', 'Android', 'Local network'],
    oneLiner: 'Clipboard, files and notifications synced between Android and PC over your own network.',
    description:
      'Copy on your phone and paste on your PC, or drop a file on the desktop and find it on your phone a second later. Everything travels over an encrypted device-to-device connection on your local network, with no cloud, no account and no relay server.',
    problem:
      'Moving a link, a photo or a code from phone to PC still means emailing yourself or pasting into a chat app, which sends personal data through someone else’s servers.',
    solution:
      'A shared Rust core handles discovery (mDNS), QR pairing and transport (QUIC with TLS 1.3 and pinned certificates). A Tauri desktop app and a React Native Android app sit on top, so syncing feels like part of the operating system rather than another app to open.',
    highlights: [
      'No cloud, no account, no relay server',
      'QR pairing and trusted-device reconnects',
      'Encrypted QUIC transport with pinned certificates',
      'Android and Windows first, Linux next',
    ],
    stack: ['Rust', 'Tauri v2', 'React', 'TypeScript', 'React Native', 'uniffi-rs', 'QUIC (quinn)', 'Protobuf', 'SQLite'],
    image: '/projects/cosync/01-cover.jpg',
    gallery: [],
    repoUrl: 'https://github.com/Lycan-Xx/CoSync',
  },
];

export const CLIENT_PROJECTS = PROJECTS.filter((project) => project.kind === 'client');
export const PRODUCTS = PROJECTS.filter((project) => project.kind === 'product');

export const STATUS_LABEL: Record<ProjectStatus, string> = {
  live: 'Live',
  'in-development': 'In development',
};

export const KIND_LABEL: Record<ProjectKind, string> = {
  client: 'Client work',
  product: 'LycanForge product',
};

export const SERVICES = [
  {
    number: '01',
    name: 'Custom Web Applications',
    tag: 'WEB / PLATFORM',
    headline: 'A production-ready web application — scoped, designed, and delivered on a signed timeline.',
    description: 'We build full-stack web applications from brief to deployment. Marketplace, institutional platform, dashboard, or customer-facing tool — scoped in writing, built in milestones, deployed with docs.',
    included: [
      'Signed scope document before work begins',
      'UI/UX design in your brand language',
      'Frontend: React / Next.js / TypeScript',
      'Backend + DB: Supabase / Firebase / Node.js',
      'Hosting setup and deployment',
      '2 revision rounds',
      'Post-launch support period'
    ],
    rightForYou: 'You have a product idea or operational problem and need a technical partner who takes a brief and delivers software — not just code.'
  },
  {
    number: '02',
    name: 'WhatsApp & AI Automation',
    tag: 'AUTOMATION',
    headline: 'Your business stops manually replying 200 WhatsApp messages a day. An AI handles it.',
    description: 'WhatsApp Business API setup, intelligent automated conversation flows, and AI integration for responses beyond scripted replies. For schools, clinics, logistics companies, and NGOs still running WhatsApp manually.',
    included: [
      'WhatsApp Cloud API setup + verification',
      'Conversation flow design',
      'AI model integration (intelligent fallback responses)',
      'CRM / spreadsheet integration (optional)',
      'Staff training and handover docs',
      'Maintenance retainer available'
    ],
    rightForYou: 'Your team spends hours daily replying to the same WhatsApp questions — admissions, orders, appointments.'
  },
  {
    number: '03',
    name: 'SMS & Omnichannel Campaigns',
    tag: 'MESSAGING',
    headline: 'Your message reaches 10,000 people in four hours. With the right words, to the right segments.',
    description: 'Bulk SMS, WhatsApp broadcast, and email campaigns — managed end-to-end. Copy, segmentation, scheduling, delivery, and reporting. You provide the list and objective.',
    included: [
      'Contact list management and segmentation',
      'Campaign copywriting',
      'Delivery via Termii / Sendchamp',
      'NDPR-compliant data handling',
      'Post-campaign delivery and open rate report'
    ],
    rightForYou: 'You need to reach a large audience — beneficiaries, customers, students, members — done properly, not from someone\'s personal phone.'
  },
  {
    number: '04',
    name: 'Retainer & Maintenance',
    tag: 'SUPPORT',
    headline: 'A technical partner on call, not a vendor who disappears after launch.',
    description: 'Structured monthly retainers for organisations with existing software needing ongoing support, updates, and a reliable technical contact.',
    included: [
      'Defined update requests per month',
      '48-hour maximum response time',
      'Uptime monitoring',
      'Security patches + dependency updates',
      'Monthly activity report'
    ],
    rightForYou: 'You have a live website or application that must stay current and secure, and you want one person accountable for it — not a chase every time something breaks.'
  }
];

export const PROCESS_STEPS = [
  {
    number: '01',
    name: 'Brief & Scope',
    description: 'You explain the need. On a short call we ask the right questions, then send a written proposal within 48 hours of it.'
  },
  {
    number: '02',
    name: 'Agreement & Deposit',
    description: 'Signed contract and 50% deposit before a single line of code is written. Both parties protected.'
  },
  {
    number: '03',
    name: 'Build & Review',
    description: 'Milestone-based development with check-ins at each stage. You review. We refine. No final-day surprises.'
  },
  {
    number: '04',
    name: 'Launch & Handover',
    description: 'Deployment, access credentials, documentation. On final payment. Then we stay available.'
  }
];
