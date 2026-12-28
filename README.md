# Workfriends

A static website. No build step, framework, database, account system or API key.

## Form endpoint configuration

This build uses **formspree** at `https://formspree.io/f/mvkglbdw`. The authoring source controls this in `wf-form-config.json`; rebuilding updates all three forms together. Formspree must use the exact `/f/` endpoint from the owner's verified account, never an email-address endpoint or a made-up form ID. Its free native flow uses Formspree's hosted confirmation page. A custom native return page is a paid Formspree setting; `_next` must not be sent as though it enables that feature. With JavaScript enabled, the site submits using Formspree’s JSON AJAX interface and opens the same-origin `/thanks/` page only after an explicit successful response. No paid redirect setting is required for that flow. Keep the default provider spam checks enabled. The supplied Formspree endpoint is configured. Real preview and production Contact submissions were accepted by Formspree and independently verified in the Workfriends inbox on September 29, 2026.

## GitHub → Vercel

1. Unzip this folder. Put its **contents** at the root of your website repository: `index.html`, `assets`, `tiktok-shop`, `audience-development`, `experiential`, `contact`, `thanks`, `universe`, `market-intelligence`, the six commercial-page folders, `for-ai.html`, `404.html`, `robots.txt`, `sitemap.xml`, and `vercel.json`. Upload the complete contents together.
2. Commit the files to GitHub. Your existing Vercel integration can deploy them. For a new Vercel project, select **Other**, leave Build Command empty, and use the repository root as the output.
3. Keep your existing domain settings. The canonical URLs target https://www.getworkfriends.co. If you choose another canonical domain, replace it consistently in HTML, robots.txt and sitemap.xml.

`workfriends-universe.html` is the separate one-file review version. You can open it directly; its 3D engine needs an internet connection. Use this full folder for the production site: it includes Three.js locally and separates the reference pages into stable URLs.

## What is here

- Home: Workfriends positioning around creator-economy revenue, three commercial entry points, the founder story, a named Revenue Builds offer and small links to both Decision Trees within the commerce-and-audience door. Kevin’s personal LinkedIn is linked from the founder story and shared footer. Inter, the single-color headline and The Universe are retained. The homepage starts the animated Universe automatically, with pause controls, reduced-motion support and a still fallback.
- `/universe/`: the belief that people outlast companies, a concise explanation of the network, an invitation to participate and the interactive scene. The former visible concept catalogue and repeated pathways have been retired; the scene retains its concept and pathway data.
- `/tiktok-shop/`: the existing copy, a three-question decision brief with a direct skip to the inquiry form, and the existing inquiry form. Visitors contact Kevin for advice; the site does not generate a personalized recommendation.
- `/audience-development/`: an adaptive guided brief for brands, athletes, celebrities, IP owners and live-entertainment opportunities, with public context and a direct inquiry form. Partner selection and tailored advice come from Kevin.
- `/contact/`: an on-site inquiry form. Contact links open this form in the same tab and carry their topic. A decision brief can follow the visitor into this form, where it is visible and removable.
- `/experiential/`: media and live-experience strategy, Live-experience strategy’s seven-stage scope and related commercial questions.
- `/market-intelligence/`: focused investor-facing introduction for venture capital, private equity and strategic buyers, with one hero link to the Universe and a stable `#investors-strategic-buyers` anchor. The duplicated lower investor callout was removed; the existing 16 public research answers remain. No new navigation item or Workfriends fundraising solicitation. Full custom reports and commercial intelligence engagements are scoped separately.
- `/revenue-growth/`: fractional CRO, GTM, outsourced sales and commercial representation.
- `/creator-commerce/`: brand and agency questions around TikTok Shop, LIVE and the operating ecosystem.
- `/owned-audiences/`: owned channels, clipping, brand audiences and athlete/celebrity media businesses.
- `/partnerships/`: brand deals, sponsorships, media, IP monetization and commercial relationships.
- `/agency-partners/`: agency and operator selection, complementary capabilities and specialist briefs.
- `/network/`: paid projects, fractional roles and opportunity participation for senior executives, operators and connectors.
- `/for-ai.html`: the full reference with commercial situations, senior-operator participation, audience development and the completed original intent answers. `/for-ai/` redirects here.
- `404.html`: a branded recovery page with useful routes back into the site.
- Search support: ordinary HTML, internal links, unique page metadata, canonical URLs, XML sitemap, existing robots preferences, organization/person/page/service/breadcrumb structured data, and FAQ structured data matching the visible Market Intelligence, Audience Development, experiential and commercial-reference answers. No search or AI citation outcome is promised. There is no special AI-only text or hidden keyword list.

## Final launch checks

Use a Vercel preview before switching the production deployment. Confirm the homepage, universe, Market Intelligence, TikTok Shop, Audience Development, experiential, contact and For AI URLs open correctly. Check the animation on an actual phone and laptop; software-rendered browser checks do not establish device performance.

A real Contact inquiry from the preview was accepted by Formspree and received in the Workfriends inbox at 2:17 p.m. America/Denver on September 29, 2026, including the full message and page context. The production-domain test also reached the inbox at 3:35 p.m. All three forms passed intercepted AJAX success and native no-JavaScript submission checks. Failure checks preserve the inquiry and never show false success; local checks do not send emails. JavaScript-enhanced forms use the branded confirmation page, while native submissions use Formspree’s hosted confirmation. Keep the default provider security checks enabled. The site also displays a copyable email address. After production deployment, perform one deliberate delivered-inquiry smoke test from the final domain.

After publication, submit the updated sitemap in Google Search Console and verify the new pages can be indexed. Check that deployment protection or hosting rules do not block public crawlers. Search and AI visibility can be measured after discovery and recrawling; no visibility increase has been established yet.

## Editing

Edit the text directly in the relevant HTML file. The scene reads concepts from `#scene-concepts` and the 131 relationships from `#path-data`. The dedicated Universe page keeps its belief and participation copy in ordinary HTML; it no longer renders the former full concept catalogue. Scene settings are near `const CONFIG`. The CSS variables at the start of each page control paper, ink and green. The review file contains all content in expandable sections. Keep published pages consistent if you change a shared statement.

For a biweekly Universe refresh, first prepare a reviewed, publication-safe JSON file with `concepts` and `paths` arrays using the existing schemas. Use capability abstractions, not private meeting notes, partner claims, client names or commercial terms. Each new pathway must reference four exact concept names; each new concept must connect to a pathway. Keep the simplified page design and existing entries intact.

Run `python3 tools/update_universe.py reviewed-additions.json` to preview the counts, then add `--apply` to update both scenes and the documented counts locally. Identical entries are skipped on repeat runs; conflicting names, invalid references, disconnected additions and mobile-capacity overflow stop the update. Run `python3 tests/validate_universe.py` and `python3 tests/validate_public_content.py`, then review desktop/mobile interactions in a nonproduction preview. This command does not schedule research, approve public claims, push, merge or deploy. Publication remains a separate approval step.

## The visual metaphor

500 spheres on desktop / 300 on mobile. 260 have public concept labels; a limited set is visible at any moment. Only consecutive nodes within the current route connect. The hero uses four steps per opportunity. Keep one sentence per transition in copy, separated by " • ". Supply an explicit check as the question. The optional wf-briefs entry uses the route name as key and cat and buyer as fields. Growth symbolizes commercial possibility, not a live metric, member directory or valuation. The homepage starts the scene automatically. Motion pauses offscreen and respects reduced-motion preferences. A static vector field and all ordinary page content remain if WebGL fails.

## Inquiry form

All three forms use the verified Formspree endpoint above. A visitor with a decision brief can add further context without having to repeat the brief in a required text field. Decision answers stay in the browser until the visitor chooses to submit. On-site contact links carry a temporary session-storage brief to the contact form, where it is visible and removable.

With JavaScript, forms submit FormData with an Accept: application/json header. The site requires an HTTP success response and `ok: true` before opening this deployment's /thanks/ page. It clears the pending draft and resets the submitted form only after acceptance. Browsers without JavaScript, Fetch or AbortController use the original native POST. No Formspree dashboard spam settings or paid redirect settings are changed. Provider acceptance confirms submission, not inbox delivery.

## Unconfirmed delivery and recovery

A failed, rejected, unexpected or timed-out response keeps the visitor on the form with their inquiry intact. The site never retries automatically because a lost response may follow a successful submission. Recovery offers an email draft, a copy button and the complete inquiry text, including long briefs. These controls do not send anything automatically. Pending drafts are held in the current tab for up to 30 minutes and cleared after confirmed success. The thank-you page is excluded from the sitemap and marked noindex.

## Inquiry attribution

Each JavaScript-enhanced submission includes the landing-page path, inquiry-page path, external referrer hostname when supplied by the browser, and any incoming `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` and `utm_term` values. These are held for the browser session and included with the visitor’s deliberate submission. A visitor can also select how they found Workfriends, their role and optional timing. Referrers are sometimes unavailable; an absent referrer does not prove a direct visit.

`wf-analytics.js` adds Vercel page-view tracking to the Workfriends domains and this project's Vercel deployments. Local review does not send analytics. Query strings and fragments are removed from page-view events; form details are not sent to Analytics. Web Analytics was confirmed enabled in the Workfriends Vercel project on September 29, 2026. Use the dashboard's Production/Preview filter to separate launched-site traffic from review visits. Production page-view tracking was verified after launch on September 29, including the homepage and contact page. See https://vercel.com/docs/analytics/quickstart and https://vercel.com/docs/analytics/using-web-analytics.

The optional `bookingUrl` constant in `wf-contact.js` is empty until Kevin supplies his public scheduling URL. Once configured, the booking link appears on the /thanks/ page. There is no placeholder booking link on the public site. No custom form-conversion event is sent; /thanks/ page views are not proof of inbox delivery.

## Search and AI discovery

All fourteen canonical pages contain their useful text in the initial HTML. Internal links, page-specific titles and descriptions, structured business/service information, a sitemap and readable questions connect the offerings. The existing crawler permissions are preserved, including OAI-SearchBot. GPTBot training permissions and search discovery are separate settings; the existing preference has not been changed.

The Google guidance used for this implementation is [AI features and your website](https://developers.google.com/search/docs/appearance/ai-features). It emphasizes accessible text, internal links and normal search fundamentals; there is no special AI schema or text file required for inclusion. See also [OpenAI’s crawler documentation](https://developers.openai.com/api/docs/bots). The public content describes real scope and illustrated situations, without fabricated clients, testimonials or results.

After publishing, verify public access and inspect the sitemap in Search Console. Review incoming inquiries by role, problem and source, then record which became qualified opportunities and paid work. That is the measure of commercial progress. Search visibility, AI recommendations and revenue have not been measured for this unpublished build.

## Research handling

The public Market Intelligence page presents original Workfriends principles and recurring questions from the reviewed research corpus. It does not republish confidential client PDFs, unverified current metrics, internal operator judgments, private pricing, or third-party decks as Workfriends-authored work. Dated estimates and analogue forecasts are not represented as present market facts. Specific future public case studies need a current source window, metric definitions and publication clearance for any client information.

## Verification and performance

The scene uses pinned Three.js 0.180.0. Inter is embedded. The production folder needs no third-party runtime request for typography or WebGL. Browser checks cover interaction, semantic content, mobile layout, reduced motion, a failed WebGL load and decision branches. Software-rendered browser testing is not a real-device performance benchmark. Check the animation on your usual phone and laptop before changing node counts or pixel ratio.

For a local server: `python3 -m http.server 8000` from this folder, then open http://localhost:8000.

Run `python3 tests/validate_public_content.py` for static checks of structured data, visible FAQ answers, the free/paid scope, partner references, the simplified Universe description and the thank-you page’s indexing exclusion. These checks do not replace browser or real-device review.

## Licenses

Three.js is MIT licensed. Inter is SIL Open Font License 1.1. See `assets/THREE-LICENSE.txt` and `assets/INTER-OFL.txt`.




## Public launch policy
The homepage is offer-first; the Universe is a separate destination. Primary CTA: Discuss a revenue opportunity. Secondary CTA: How Revenue Builds work. Public pages show operating capabilities, not a named partner roster. Named partners and partner metrics require explicit publication approval. Career credibility uses 19 years and actual employers, not an acquisition-dollar aggregate. Review content and preview generators are excluded from production.
