# LycanForge: SEO and lead-generation plan

Prepared 3 December 2026 for lycanforge.com.ng. Items marked **(you)** need your accounts or your clients; everything else can be done in code.

## 1. What is already done (in the current working tree)

**Search foundations**

- Every route has its own title, description, canonical URL, Open Graph and Twitter tags (`src/seo/meta.ts`, `src/components/seo/Seo.tsx`).
- The build now prerenders real HTML for `/`, `/work`, `/services`, `/about`, `/contact` and all nine `/work/<id>` pages (`scripts/prerender.ts`). Crawlers and link previews (WhatsApp, LinkedIn, X) see the right title, description, image and readable page text without running JavaScript. Before this, every URL served the same empty shell.
- `sitemap.xml` (14 URLs) is generated at build time; `robots.txt` points to it and keeps `/api/` out.
- `index.html` carries `ProfessionalService` + `WebSite` structured data: legal name, CAC number, founder, Yola address region, phone, email and social profiles.
- `vercel.json` has `cleanUrls: true`, so `/work/abkhd` serves the prerendered `work/abkhd.html` instead of the generic shell.
- Pages other than Home are code-split, so `/contact` or `/about` no longer downloads Three.js.
- New share image (`public/og-image.jpg`) and favicon.

**Lead capture**

- A "Start a project" button is visible on every page, including the 3D home page (it was hidden there before).
- Case studies end with "Build something similar", which opens the form with `?ref=<project>`. The enquiry email then says which case study the visitor came from.
- Each service has "Start this project", which opens the form already on step 2 with the service chosen.
- WhatsApp links carry a prefilled message (naming the project when there is one).
- The home page ends with a proof section (client builds, products, 48-hour written proposal, CAC registered) and a closing call to action with form, WhatsApp and email.

## 2. Goals and how to measure them

| What | Target signal | Where to read it |
| --- | --- | --- |
| Qualified enquiries | Form sends (HTTP 200 from `/api/contact`), WhatsApp clicks, email clicks | Analytics events (Phase 1) |
| Where leads come from | `context` line in each enquiry email, plus UTM/referrer (Phase 2) | Resend email / your inbox |
| Search visibility | Impressions and clicks for the target queries below | Google Search Console |
| Local trust | Google Business Profile views, calls, website clicks, reviews | Business Profile dashboard |
| Speed on phones | LCP under 2.5 s, INP under 200 ms, CLS under 0.1 | Search Console Core Web Vitals, PageSpeed Insights |

Review these once a month. Keep a simple sheet of every enquiry: date, source, service, budget, stage (new, proposal sent, signed, lost).

## 3. Phase 1: this week (about two hours, mostly yours)

1. **Deploy, then check the prerendered pages.** After deploying, open `view-source:https://lycanforge.com.ng/work/abkhd` and confirm the title reads "ABKHD Store: e-commerce case study | LycanForge". Paste a case-study link into WhatsApp and check the preview card.
2. **Google Search Console (you).** Add a Domain property and verify with the TXT record in Cloudflare DNS. Submit `https://lycanforge.com.ng/sitemap.xml`. Use URL Inspection to request indexing for `/`, `/work`, `/services` and `/about`.
3. **Bing Webmaster Tools (you).** Import the site from Search Console. It takes two minutes, and Bing's index also feeds DuckDuckGo and several AI search tools.
4. **Google Business Profile (you).** This is the single biggest local lever. Create "LycanForge" as a service-area business covering Yola, Jimeta and Adamawa State (no public street address needed). Use the same name, phone and email as the website. Primary category "Software company", secondary "Website designer". Add the logo, a real photo of you, and screenshots of the client projects. Use the WhatsApp number as the business phone so calls and chats reach the same place.
5. **Reviews (you).** Ask each client (Atiku Support Groups team, ABKHD, PhiloPay, Jalolink, Arewa AgroVet once delivered) for a Google review and a one-sentence quote you may publish on the site.
6. **Credit links (you).** Ask each client to add "Built and maintained by LycanForge" in their site footer, linking to lycanforge.com.ng. These are the most relevant backlinks you can get, and they send referral traffic from people already looking at your work.
7. **Analytics (you choose, I can wire it up).** Vercel Web Analytics (already on your host) or Cloudflare Web Analytics (already on your DNS). Both are cookieless, so you avoid a consent banner. Once chosen, add events for `contact_submit_success`, `whatsapp_click`, `email_click` and `case_study_cta`.

## 4. Phase 2: next 30 days (code and content)

**Trust and compliance**

- **Privacy policy page.** The form collects name, email and phone, so the Nigeria Data Protection Act 2023 expects a privacy notice. Add `/privacy` (what is collected, why, how long, who processes it: Vercel, Resend, Cloudflare) and link it from the footer and under the form. I removed the old dead Privacy/Terms links rather than leave broken ones.
- **Real founder photo** on About: set `SITE.founder.photo` in `src/constants.ts` to the image URL and it replaces the "MB" monogram.
- **Testimonials.** One real quote per client on its case study and two on the home proof section. Do not publish anything a client has not approved.
- **Outcomes on case studies.** Add one or two numbers each client agrees to share (registrations processed, orders per week, time saved) and the delivery timeline. Numbers convert far better than feature lists.

**Lead handling**

- **Auto-reply email.** Have `api/contact.ts` send the visitor a short Resend confirmation ("We have your brief. Expect a reply within 24 hours; here is what happens next"). It reassures them and puts your email in their inbox.
- **UTM and referrer capture.** Extend the existing `context` field so enquiries record `utm_source`/`utm_campaign` and the first landing page. Use UTM links in every LinkedIn, X and WhatsApp status post.
- **WhatsApp Business setup (you).** Greeting message, away message, quick replies for pricing and process questions, and labels for lead stages.

**Pages that can rank**

People search for the thing they need, not for an agency name. Add focused service pages, each with a clear price-range or "from" guide, process, related case study, FAQs written for people, and a form link with `?service=`:

| Page | Example queries it targets |
| --- | --- |
| `/services/web-applications` | web developer in Yola, custom web app developer Nigeria |
| `/services/ecommerce` | e-commerce website Nigeria, online store with Paystack |
| `/services/whatsapp-automation` | WhatsApp business automation Nigeria, WhatsApp chatbot for business |
| `/services/payments` | Paystack integration developer, bill payment website (PhiloPay) |

Also give each product (Trova IMS, HandlePay, StudyWise AI, ResumeForge, CoSync) `SoftwareApplication` structured data, and add `BreadcrumbList` to case studies. The prerender script already writes per-route HTML, so new pages only need an entry in `PAGE_META` and the route list.

**Speed (helps rankings and conversion on mobile data)**

- **Bundle the icons.** `@iconify/react` fetches each icon from Iconify's public API at runtime: extra third-party requests and icons that pop in late. Switch to bundled icon data (offline icon sets or `unplugin-icons`).
- **Home page weight.** The Home chunk is 943 KB (258 KB gzip) because of Three.js. Consider painting the DOM hero first and loading the canvas after the first interaction or idle callback, so the headline and "Start a project" are usable sooner on 3G/4G.
- **Images.** Serve `public/projects/*.jpg` through Cloudinary (`f_auto,q_auto,w_…`) like the product images, so phones get WebP/AVIF at the right width.

## 5. Phase 3: 60 to 90 days (compounding)

- **Answer buyers' questions in writing.** One or two articles a month, each linking to a service page and the form. Strong starting topics: "How much does a website cost in Nigeria in 2027?", "Online store or WhatsApp catalogue: which does a small business need?", "Paystack vs Flutterwave for a small business", "What to put in a software project agreement".
- **Turn each case study into posts (you).** A LinkedIn post and an X thread per project (problem, what was built, one screenshot, link with UTM). Your hackathon and open-source work (HandlePay at BCH BLAZE, Conversact merged into CALL-E's list, ChemSafe) is credible proof: link each back to the site.
- **Directory listings (you).** Free profiles on Clutch, GoodFirms and Nigerian business directories, using exactly the same name, phone and email as the website and Business Profile. Mention the CAC registration.
- **GitHub as a channel.** Add "Built by LycanForge" and a site link to the READMEs of the public product repos (ResumeForge, CoSync, Trova IMS releases).
- **Referrals (you).** Offer past clients something simple, such as a month of maintenance, for an introduction that signs.

## 6. Not done, and why

- Accounts (Search Console, Business Profile, analytics, directories) need your login, so they are listed as your actions.
- No testimonials, client metrics or reviews were invented. Placeholders were avoided on purpose.
- Analytics events, the auto-reply email, UTM capture, the privacy page and the service pages are ready to build once you confirm the analytics provider and give the privacy details (data retention period, contact for data requests).
