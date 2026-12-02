# Stance Health website — Claude context bible

**Audience:** Claude / Cursor agents only. Private repo. Length is intentional.  
**Repo folder:** `stance-health/`  
**Package name:** `stance-landing`  
**Live:** https://www.stance.health  
**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · GSAP · Swiper · Firebase Analytics · AWS S3 assets

`CLAUDE.md` → `@AGENTS.md` (short rules). **This README is the full map.** Read it before changing the site.

---

## 0. Operating rules for Claude

### Brand / voice
- Stance is a physiotherapy + performance clinic brand (Bangalore).
- Plain language. No hype. No medical promises. No invented statistics.
- If a number is not in code, content JSON, or a connected tool, say you do not have it.

### How this site works (mental model)
1. **Routes** live in `src/app/**` (Next.js App Router).
2. **UI sections** live in `src/components/sections/**` (and `lp/`, `composed/`, `published/`).
3. **Copy** for CMS-published pages lives in `content/pages/<slug>.json` as `blocks: [{ type, props, id? }]`.
4. Section components read published props (and preview drafts). If published props are empty/placeholder, they fall back to hardcoded defaults in `src/lib/constants.ts` or inline defaults.
5. Directory content (blogs, conditions, services, locations, resources) lives in `public/data/*.json`, then may be **merged** with published overlays via `src/lib/content-catalog.ts`.
6. Images/videos are under `public/assets/` locally and usually served from S3/CDN via `NEXT_PUBLIC_ASSET_BASE_URL` (`src/lib/constants.ts` → `ASSETS`, `normalizeAssetUrl`).

### Decision tree: what to edit

| Goal | Prefer touching | Avoid |
|------|-----------------|-------|
| Change headline / body copy on a CMS page | `content/pages/<slug>.json` (or tell human to publish from CMS) | Duplicating the same string into a third place |
| Change layout / animation / structure | Matching file under `src/components/sections/**` or the page under `src/app/**/page.tsx` | Rewriting the whole page architecture |
| Change nav / footer links | `content/pages/navbar.json` / `footer.json` first; fallbacks in `src/lib/constants.ts` (`NAV_LINKS`, `FOOTER_LINKS`) | Hardcoding one-off links inside random sections |
| Add/edit blog / condition / service / location / resource entry | `public/data/<catalog>.json` and/or publish `content/pages/...` | Inventing routes without data |
| Change SEO title/description | `seo` in page JSON, or `generateMetadata` / `src/lib/page-metadata.ts`, or `content/site.json` | Only editing visible H1 and ignoring metadata |
| Change tracking IDs | env vars (`NEXT_PUBLIC_GTM_ID`, etc.) / `constants.ts` | Committing secrets |
| New marketing page | new `src/app/<slug>/page.tsx` + section(s) + `content/pages/<slug>.json` + `HARDCODED_SLUGS` in `site-routes.ts` + sitemap if indexable | Only adding JSON with no route (unless catch-all is enough) |
| One-off custom CMS block | `src/lib/custom-sections.ts` + `src/components/sections/custom/**` + SectionRegistry | Stuffing custom UI into unrelated sections |

### DO TOUCH
- `src/app/**/page.tsx`, legal `layout.tsx`
- `src/components/sections/**`, `src/components/lp/**`, shared chrome components
- `src/lib/**` helpers when behavior must change
- `content/pages/**`, `content/site.json` (know CMS publish can overwrite)
- `public/data/*.json`
- `src/app/globals.css`
- `scripts/*.test.ts(x)` when changing helpers those tests cover
- `next.config.ts` only when adding image host patterns

### DO NOT TOUCH (or only with explicit human ask)
- `node_modules/`, `.next/`, `.git/`
- `package-lock.json`, `bun.lock` (use package manager)
- `next-env.d.ts` (auto-generated)
- Secrets / `.env*` — never commit
- Bulk binary media churn under `public/assets/**` (use upload scripts; don’t rewrite huge mp4/mov in git casually)
- Inventing medical claims or fake clinic stats
- Overwriting `content/pages/*.json` blindly when CMS is source of truth for that page
- Empty dirs `docs/`, `.cursor/rules/` (placeholders)

### Commands
```bash
cd stance-health
npm install
npm run dev          # scripts/dev-safe.mjs → next dev --webpack -p 3002
npm run build
npm start            # next start -p 3002
npm run lint
npm run upload-assets
npm run replace-image
```

Run relevant `scripts/*.test.ts` (via the project’s usual test runner / bun) after content-helper changes.

---

## 1. Content flow (CMS → UI)

```
CMS / admin publish
  → content/site.json                         site-wide SEO defaults
  → content/pages/<slug>.json                 page blocks
  → content/pages/navbar.json | footer.json   chrome (not public URLs)
        ↓
  src/lib/published-page.ts                   loadPublishedPage / listPublishedPages
  src/lib/site-content.ts                     loadPublishedSite
  src/lib/published-fields.ts                 placeholder detection, block maps, asset cleanup
  src/lib/content-catalog.ts                  merge public/data + published overlays
        ↓
  A) Hardcoded route: src/app/<slug>/page.tsx
       wraps <PublishedPage slug="…"> → PublishedBlocksProvider
       imports section components that read published/preview props
  B) Catch-all: src/app/[...slug]/page.tsx
       → ComposedSitePage → SectionForType (SectionRegistry.tsx)
        ↓
  src/components/sections/* | lp/* | composed/CmsBlocks | custom/*
```

**Preview path:** admin iframe / draft messages → `AdminPreviewBridge` / `preview-draft.ts` / `usePreviewDraft` → same section components with draft props.

**Custom sections on hardcoded pages:** root `layout.tsx` mounts `PublishedCustomSections`, which uses middleware `x-pathname` + `site-routes.ts` to inject custom blocks (e.g. `CustomAssessmentEnrollment` on Academies).

---

## 2. Top-level tree

```
stance-health/
├── AGENTS.md                 Short agent rules (Claude loads via CLAUDE.md)
├── CLAUDE.md                 @AGENTS.md
├── README.md                 THIS FILE — full Claude context
├── package.json              Scripts + deps (name: stance-landing)
├── package-lock.json         npm lock — do not hand-edit
├── bun.lock                  bun lock — do not hand-edit
├── next.config.ts            Image/CDN remotePatterns, SVG allow, localPatterns
├── next-env.d.ts             Auto-generated — do not edit
├── tsconfig.json             Strict TS; paths @/* → src/*
├── eslint.config.mjs         next/core-web-vitals + typescript
├── postcss.config.mjs        Tailwind v4 PostCSS plugin
├── .gitignore                node_modules, .next, .env*, etc.
├── content/                  Published CMS JSON
├── public/                   Static files + data catalogs + assets
├── scripts/                  Dev runner, S3 upload, regression tests
├── docs/                     EMPTY
├── .cursor/rules/            EMPTY
└── src/
    ├── middleware.ts
    ├── app/                  Routes
    ├── components/           UI
    ├── hooks/
    ├── lib/                  Domain logic
    └── types/
```

---

## 3. Root config files

| File | What it does |
|------|----------------|
| `package.json` | Scripts: `dev`, `build`, `start`, `lint`, `upload-assets`, `replace-image`. Deps: next 16.2.6, react 19, framer-motion, gsap, swiper, firebase, @aws-sdk/client-s3, sharp, qrcode. Dev: tailwind 4, eslint, typescript. |
| `next.config.ts` | `images.unoptimized: true`; allows SVG; `remotePatterns` for `cdn.stance.health`, S3 buckets, `www.stance.health/assets`, Unsplash; `localPatterns` for `?_v=` cache bust. |
| `tsconfig.json` | TypeScript project; `@/` alias to `src/`. |
| `eslint.config.mjs` | ESLint flat config for Next. |
| `postcss.config.mjs` | Enables `@tailwindcss/postcss`. |
| `.gitignore` | Ignores build artifacts and env files. |
| `AGENTS.md` | Short “where to look” + Next 16 caveat. |
| `CLAUDE.md` | Imports AGENTS.md. |

---

## 4. `content/` — published JSON

### Shape
```json
{
  "slug": "about",
  "title": "We are Stance",
  "seo": { "title": "...", "description": "...", "canonical": "...", "ogImage": "...", "noIndex": false },
  "blocks": [
    { "id": "...", "type": "AboutHero", "props": { "...": "..." } }
  ]
}
```
- Nested slug → nested path: `lp/assessment` → `content/pages/lp/assessment.json`.
- Loader: `src/lib/published-page.ts` (`publishedPagePath`, `loadPublishedPage`, `parsePublishedPage`).
- Path traversal is blocked (`.`, `..`, null bytes).

### Files

| File | Slug / role | Block types (current) |
|------|-------------|------------------------|
| `content/site.json` | Site defaults | `siteName`, `title`, `description` (not blocks) |
| `content/pages/home.json` | `home` | Hero, Framework, Technology, Testimonials, Team, Centers |
| `content/pages/about.json` | `about` | AboutHero, AboutMission, AboutValues, AboutTeam, AboutCta |
| `content/pages/academies.json` | `academies` | AssessmentHero, AcademiesStats, AcademiesPartners, CustomAssessmentEnrollment, AcademiesWays, AcademiesReport, Testimonials, Team, Centers, FAQList, AboutCta |
| `content/pages/assessment.json` | `assessment` | AssessmentHero, AssessmentToolNavigation, AssessmentToolDetails, AssessmentPerformanceData |
| `content/pages/blog.json` | `blog` | PageHero, PageSection |
| `content/pages/careers.json` | `careers` | CareersHero, CareersImpact, CareerStatistics, CareerTracks, CareerOpenRoles, CareerCenters, CareerTeamStories, CareerValues, CareerFAQ, CareersCTA |
| `content/pages/conditions.json` | `conditions` | PageHero, PageSection×2 |
| `content/pages/contact.json` | `contact` | PageHero, PageSection |
| `content/pages/faq.json` | `faq` | FAQHero, FAQList |
| `content/pages/locations.json` | `locations` | LocationsHero, LocationCenters, LocationNeighbourhoods, LocationsCTA |
| `content/pages/partners.json` | `partners` | PartnersHero, PartnerTypes, PartnerContactForm |
| `content/pages/philosophy.json` | `philosophy` | PhilosophyHero, PhilosophyHowWeDoIt, PhilosophyDifferentiators, PhilosophyCTA |
| `content/pages/resources.json` | `resources` | PageHero, PageSection |
| `content/pages/services.json` | `services` | PageHero, PageSection×2 |
| `content/pages/team.json` | `team` | TeamHero, TeamDirectory |
| `content/pages/qr.json` | `qr` | PageHero, PageSection |
| `content/pages/lp/assessment.json` | `lp/assessment` | PageHero + PageSection×5 |
| `content/pages/privacy-policy.json` | legal | PageHero + PageSection×3 |
| `content/pages/terms-and-conditions.json` | legal | PageHero + PageSection×3 |
| `content/pages/patient-consent-waiver.json` | legal | PageHero + PageSection×3 |
| `content/pages/doctor-disclaimer.json` | legal | PageHero + PageSection×3 |
| `content/pages/package-validity-policy.json` | legal | PageHero + PageSection×3 |
| `content/pages/delete-account.json` | legal | PageHero + PageSection×3 |
| `content/pages/navbar.json` | chrome only | NavbarContent — **not a public page** |
| `content/pages/footer.json` | chrome only | FooterContent — **not a public page** |
| `content/pages/article-template-dummy-page.json` | dummy/test | BlogArticle, BlogBody, AboutCta |

**Claude note:** Prefer CMS publish for copy. Local JSON edits are fine for drafts in this private repo, but warn that production CMS publish can overwrite them.

---

## 5. `public/`

### `public/data/` — catalogs

| File | Purpose | Consumed by |
|------|---------|-------------|
| `blogs.json` | Blog posts catalog | `src/lib/blogs.ts` → blog hub/detail + sitemap |
| `conditions.json` | Conditions SEO pages | `src/lib/seo-pages.ts` → conditions routes |
| `locations.json` | Centres / neighbourhoods | `seo-pages.ts` → locations routes |
| `resources.json` | Resource articles | `seo-pages.ts` → resources routes |
| `services.json` | Services catalog | `seo-pages.ts` → services routes |

Overlays: published pages under matching prefixes merge via `content-catalog.ts`.

### Other public files

| Path | Purpose |
|------|---------|
| `favicon.ico`, `file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg` | Favicon / leftover create-next-app assets |
| `icons/icon-192.png`, `icons/icon-512.png` | PWA icons (`manifest.ts`) |
| `placeholders/image.svg`, `placeholders/video.mp4` | CMS/editor placeholders |

### `public/assets/` — media (summarize; do not list every binary)

| Path | Purpose |
|------|---------|
| `public/assets/fonts/` | Gilroy TTF: Black, Bold, Heavy, Medium, Regular, SemiBold |
| `public/assets/home_video_mglaq1.mp4` | Home hero video (also referenced via S3) |
| `public/assets/academies-hero.mp4`, `academies-hero-mobile.mp4` | Academies heroes |
| `public/assets/images/` | ~294 image/SVG/media files for UI |
| `public/assets/images/academies/` | Academies stills |
| `public/assets/images/assessment/` | Assessment tool imagery |
| `public/assets/images/careers/` | Careers hero videos + logos + PhysioVideos + S&CVideos |
| `public/assets/images/data.json` | Large Lottie JSON — treat as asset, not source code |

Upload pipeline: `npm run upload-assets` → `scripts/upload-to-s3.js` → keys under `stance-health/…` on the configured bucket. Code uses `ASSETS` / `normalizeAssetUrl` / `cb()` for `?_v=` busting.

---

## 6. `src/middleware.ts`

Sets request headers `x-pathname` and `x-search` for every non-static request. Used so server components (e.g. `PublishedCustomSections`) know the current path. Matcher skips `_next/static`, `_next/image`, favicon, and files with extensions.

---

## 7. `src/app/` — every route

### Global / meta

| File | URL / role |
|------|------------|
| `layout.tsx` | Root HTML: Montserrat + Unbounded fonts, default Metadata, GTM/GA/FB scripts, TrackingInit, LinkTracker, AnalyticsProvider, ScrollToTop, LibraryDraftPreview, PublishedChromeProvider (navbar/footer JSON), PublishedCustomSections |
| `globals.css` | Tailwind import, CSS variables, typography/button utilities, brand look |
| `page.tsx` | `/` home — Hero, Framework, Technology, Testimonials, Team, Programs, Centers + WebSite/FAQ JSON-LD |
| `favicon.ico` | App favicon |
| `robots.ts` | `/robots.txt` — allow public; disallow `/api/`, admin/preview patterns; respect noIndex pages |
| `sitemap.ts` | `/sitemap.xml` — static routes + catalogs + published pages |
| `manifest.ts` | PWA web manifest |

### Marketing pages (hardcoded)

| File | URL | Renders |
|------|-----|---------|
| `about/page.tsx` | `/about` | AboutSections stack |
| `academies/page.tsx` | `/academies` | Academies + assessment enrollment |
| `assessment/page.tsx` | `/assessment` | Assessment hero + tool sections |
| `philosophy/page.tsx` | `/philosophy` | Philosophy + pillars + differentiators |
| `contact/page.tsx` | `/contact` | ContactIntro |
| `faq/page.tsx` | `/faq` | FaqSections |
| `team/page.tsx` | `/team` | TeamPageSections |
| `partners/page.tsx` + `partners/layout.tsx` | `/partners` | Partner types + form; layout = metadata + PublishedPage |
| `qr/page.tsx` | `/qr` | App download QR (typically noindex) |
| `lp/assessment/page.tsx` | `/lp/assessment` | Paid-ads LP using `components/lp/*` (typically noindex) |

### Program pages (shared layout)

All use `ProgramPageLayout.tsx`:

| File | URL |
|------|-----|
| `running/page.tsx` | `/running` |
| `back-to-sports/page.tsx` | `/back-to-sports` |
| `surgical-rehab/page.tsx` | `/surgical-rehab` |
| `injury-management/page.tsx` | `/injury-management` |
| `performance-training/page.tsx` | `/performance-training` |

### Directory hubs + detail

| File | URL |
|------|-----|
| `blog/page.tsx` | `/blog` hub |
| `blog/[slug]/page.tsx` | `/blog/:slug` article |
| `careers/page.tsx` | `/careers` |
| `careers/[slug]/page.tsx` | `/careers/:slug` role detail (from constants open roles) |
| `conditions/page.tsx` | `/conditions` |
| `conditions/[slug]/page.tsx` | `/conditions/:slug` |
| `conditions/[slug]/[location]/page.tsx` | `/conditions/:slug/:location` geo SEO |
| `locations/page.tsx` | `/locations` |
| `locations/[slug]/page.tsx` | `/locations/:slug` |
| `resources/page.tsx` | `/resources` |
| `resources/[slug]/page.tsx` | `/resources/:slug` |
| `services/page.tsx` | `/services` |
| `services/[slug]/page.tsx` | `/services/:slug` |

### Legal / policy (client pages + layout wrappers)

Pattern: `layout.tsx` handles metadata + `<PublishedPage>`; `page.tsx` is client UI with `LegalHero` / prose.

| Folder | URL |
|--------|-----|
| `privacy-policy/` | `/privacy-policy` |
| `terms-and-conditions/` | `/terms-and-conditions` |
| `patient-consent-waiver/` | `/patient-consent-waiver` |
| `doctor-disclaimer/` | `/doctor-disclaimer` |
| `package-validity-policy/` | `/package-validity-policy` |
| `delete-account/` | `/delete-account` |

### Special routes / handlers

| File | URL | Role |
|------|-----|------|
| `[...slug]/page.tsx` | any unpublished hardcoded path with JSON | ComposedSitePage from published blocks |
| `a/[code]/route.ts` | `/a/:code` | Short-link → resolve via Stance API; PDF proxy for iOS Safari |
| `download/route.ts` | `/download` | UA → App Store / Play Store / QR |
| `api/academies/lead/route.ts` | `POST /api/academies/lead` | Validate academies lead → Google Sheet via `academy-sheet.ts` (needs Google SA env) |

### Hardcoded slugs registry

`src/lib/site-routes.ts` `HARDCODED_SLUGS` must include dedicated page slugs (home, about, academies, …). Prefixes `blog/`, `careers/`, `conditions/`, `locations/`, `resources/`, `services/` also count as hardcoded. If you add a new dedicated `page.tsx`, **update this set**.

---

## 8. `src/components/` — every file

### Shared chrome / infra

| File | What it does | Touch when… |
|------|--------------|-------------|
| `Navbar.tsx` | Site header; published chrome or `NAV_LINKS` | Nav UX/structure |
| `Footer.tsx` | Footer columns/socials | Footer UX/structure |
| `BookingCta.tsx` | Booking CTA + tracked URL + motion | CTA button behavior |
| `PhilosophyPillars.tsx` | Philosophy “how we do it” pillars (`PhilosophyHowWeDoIt`) | Philosophy pillars UI |
| `ProgramPageLayout.tsx` | Shared layout for 5 program pages | Program page template |
| `PublishedContent.tsx` | `PublishedBlocksProvider` + helpers | Published block context changes |
| `AdminPreviewBridge.tsx` | Admin iframe → draft store | Preview protocol |
| `LibraryDraftPreview.tsx` | Library draft preview shell in layout | Preview shell |
| `PreviewDraft.ts` | Older `stance-admin/set-draft` preview hook | Legacy preview only |
| `AnalyticsProvider.tsx` | Client analytics bootstrap | Analytics provider wiring |
| `MarketingScripts.tsx` | GTM / GA4 / FB Pixel script tags + noscript | Script injection |
| `TrackingInit.tsx` | Capture UTMs / click IDs on load | First-touch capture |
| `LinkTracker.tsx` | Rewrite links with attribution params | Link attribution |
| `ScrollToTop.tsx` | Scroll to top on route change | Scroll UX |
| `SafeDomCleanup.tsx` | Defensive DOM cleanup vs third-party scripts | Script side-effect bugs |

### `published/`

| File | What it does |
|------|----------------|
| `PublishedPage.tsx` | Server: `loadPublishedPage(slug)` → provider for children |
| `PublishedChrome.tsx` | Context/hook for navbar/footer published props |
| `PublishedCustomSections.tsx` | Inject custom sections onto hardcoded pages using pathname |

### `composed/`

| File | What it does |
|------|----------------|
| `ComposedSitePage.tsx` | Navbar + map blocks via SectionRegistry + Footer |
| `SectionRegistry.tsx` | **Master switch:** CMS `block.type` → React section. **Update this when adding a new block type.** |
| `CmsBlocks.tsx` | Generic blocks: prose, lists, forms, legal sections, link grids, detail CTAs |

### `preview/`

| File | What it does |
|------|----------------|
| `usePreviewDraft.ts` | Primary preview props hooks/context used by sections |
| `PreviewCta.tsx` | Preview-aware CTA |
| `PreviewExtraSections.tsx` | Extra draft-only sections in preview |

### `lp/` — paid landing `/lp/assessment`

| File | What it does |
|------|----------------|
| `AdHero.tsx` | Ad LP hero |
| `PainPoints.tsx` | Pain points |
| `HowItWorks.tsx` | Steps |
| `TechCredibility.tsx` | Tech proof |
| `SocialProof.tsx` | Social proof |
| `FaqCta.tsx` | FAQ + CTA |
| `StickyMobileCta.tsx` | Sticky mobile booking CTA |

### `sections/` — page sections

| File | Primary pages | What it does |
|------|---------------|--------------|
| `Hero.tsx` | Home | Home hero video/copy/CTA |
| `Framework.tsx` | Home | Care framework steps |
| `Technology.tsx` | Home | Technology strip |
| `Testimonials.tsx` | Home, Academies | Testimonials carousel |
| `Team.tsx` | Home, Academies | Team carousel |
| `Programs.tsx` | Home | Programs strip |
| `Centers.tsx` | Home, Careers (`CareerCenters`), Academies | Centres carousel/grid |
| `AboutSections.tsx` | About (+ CTA reuse) | AboutHero/Mission/Values/Cta exports |
| `AboutTeam.tsx` | About | About team strip |
| `AcademiesSections.tsx` | Academies | Stats, partners, ways, report |
| `AssessmentHero.tsx` | Assessment, Academies | Hero with media |
| `AssessmentSections.tsx` | Assessment | Tool details + performance data |
| `BlogSections.tsx` | Blog hub | Hero + post grid |
| `BlogArticle.tsx` | Blog detail / composed | Article header/body/CTA blocks |
| `CareersSections.tsx` | Careers | Full careers section set |
| `ConditionsSections.tsx` | Conditions hub | Hero, directory, CTA |
| `ConditionDetail.tsx` | Condition detail | Detail block renderer |
| `ContactIntro.tsx` | Contact | Intro + CTA |
| `FaqSections.tsx` | FAQ + many heroes | `GradientHero`, `FaqListSection` |
| `LegalHero.tsx` | Legal pages | Shared legal hero |
| `LocationsSections.tsx` | Locations hub | Centres + neighbourhoods |
| `LocationDetail.tsx` | Location detail | Detail sections |
| `PartnerTypesSection.tsx` | Partners | Partner type cards |
| `PhilosophyDifferentiators.tsx` | Philosophy | Hero/differentiators/CTA |
| `ResourcesSections.tsx` | Resources hub | Hub sections |
| `ResourceArticle.tsx` | Resource detail | Article sections |
| `ServicesSections.tsx` | Services hub | Hub sections |
| `ServiceDetail.tsx` | Service detail | Detail sections |
| `TeamPageSections.tsx` | Team page | Hero + directory |

### `sections/custom/`

| File | What it does |
|------|----------------|
| `CustomAssessmentEnrollment.tsx` | Academies player/academy lead form → `POST /api/academies/lead` |
| `registry.tsx` | Maps custom types + DOM placement mount |

When adding a custom section: update `src/lib/custom-sections.ts`, implement component, register in `registry.tsx`, and ensure SectionRegistry handles the type if composed pages need it.

---

## 9. `src/lib/` — every module

| File | What it does | Dependents |
|------|--------------|------------|
| `published-page.ts` | Load/parse/list `content/pages/**.json`; path safety; redirect/index helpers | Pages, sitemap, robots, catalogs, PublishedPage |
| `site-content.ts` | Load `content/site.json` | Home metadata |
| `published-fields.ts` | Distinguish real published copy vs editor placeholders; block maps; asset field cleanup | Sections, metadata, catalogs |
| `content-catalog.ts` | Merge `public/data` catalogs with published page overlays | `blogs.ts`, `seo-pages.ts` |
| `seo-pages.ts` | Typed loaders/caches for conditions, locations, services, resources | Directory/detail routes, sitemap |
| `blogs.ts` | Blog model + `getAllBlogs` / `getBlogBySlug` | Blog routes |
| `blog-links.ts` | Blog card href/tags/date helpers | BlogSections, tests |
| `page-metadata.ts` | Build Next `Metadata` from published SEO + fallbacks | Most marketing pages |
| `site-routes.ts` | `HARDCODED_SLUGS`, pathname→slug, `isHardcodedSiteSlug` | Custom sections, preview, catch-all logic |
| `site-chrome.ts` | Parse navbar/footer published props into link models | Navbar, Footer |
| `constants.ts` | `BASE_URL`, asset CDN helpers, GTM/GA/FB/Firebase IDs, booking/app URLs, `NAV_LINKS`, `FOOTER_LINKS`, TEAM/FAQ/CENTERS/ROLES fallbacks | Entire app |
| `urls.ts` | Stance API origin for short links | `/a/[code]` |
| `tracking.ts` | localStorage UTM/click-ID store; `buildTrackedUrl` | TrackingInit, LinkTracker, useCta, BookingCta |
| `tracking.test.ts` | Unit tests for tracking | CI/local |
| `analytics.ts` | `track(event, params)` → GA4 + Firebase | Forms, CTAs |
| `preview-draft.ts` | In-memory draft blocks + preview string/list/asset helpers | Preview hooks, sections |
| `preview-sync.ts` | Split content vs chrome blocks; preview labels | Composed pages, custom sections |
| `custom-sections.ts` | Custom section type list + placement algorithm | Custom registry, Academies |
| `button-destination.ts` | Resolve CTA href or keep fallback | Chrome/CTAs |
| `asset-label.ts` | Alt/decorative asset meta merge | Image-heavy sections |
| `condition-directory.ts` | Region groups + condition card hrefs | ConditionsSections |
| `service-links.ts` | Service card href helper | ServicesSections |
| `location-links.ts` | Location card href helper | LocationsSections |
| `resource-links.ts` | Resource href/date/format labels | ResourcesSections |
| `partner-points.ts` | Normalize partner bullet arrays | PartnerTypesSection |
| `academy-sheet.ts` | Write academy/player leads to Google Sheet (server) | `/api/academies/lead` |

---

## 10. `src/hooks/` + `src/types/`

| File | What it does |
|------|----------------|
| `hooks/useCta.ts` | After hydration, returns booking/app-store URLs with tracked params |
| `types/framer-motion.d.ts` | TS module augmentation so `motion.*` accepts HTML attrs |

---

## 11. `scripts/`

| File | What it does |
|------|----------------|
| `dev-safe.mjs` | Memory-guarded `next dev --webpack -p 3002` (`npm run dev`) |
| `upload-to-s3.js` | Upload `public/assets` → S3 under `stance-health/…` |
| `s3-lib.js` | Shared S3 client + asset version bump helpers |
| `replace-image.js` | Replace one asset/portrait on S3 + bump `NEXT_PUBLIC_ASSET_VERSION` |
| `upload-to-cloudinary.ts` | Deprecated shim → calls upload-to-s3 |
| `blog-links.test.ts` | Blog href/tags/date tests |
| `button-destination.test.ts` | CTA destination tests |
| `condition-directory.test.ts` | Condition grouping/href tests |
| `content-catalog.test.ts` | Catalog merge tests |
| `custom-sections.test.tsx` | CustomAssessmentEnrollment + slug helpers |
| `partner-types.test.ts` | Partner bullet parsing |
| `philosophy-cards.test.ts` | Differentiator numbering |
| `preview-draft.test.ts` | Empty vs placeholder draft fallback |
| `preview-sync.test.ts` | Preview sync helpers |
| `published-home.test.ts` | Home published content assumptions |
| `published-page.test.ts` | Parse/path security of published pages |
| `published-pages.test.ts` | Published props/metadata across pages |
| `resource-location-links.test.ts` | Resource/location link helpers |
| `service-links.test.ts` | Service card hrefs |
| `site-chrome.test.ts` | Navbar/footer chrome parsing vs JSON |

---

## 12. How to make changes with Claude (playbooks)

### A. Edit copy on an existing marketing page
1. Identify slug (e.g. `about`).
2. Open `content/pages/about.json` and edit `blocks[].props` strings **or** instruct human to publish from CMS.
3. If layout must change, open the matching section in `src/components/sections/AboutSections.tsx` (or page `src/app/about/page.tsx`).
4. Do not invent stats. Keep voice clinical/plain.
5. Check `generateMetadata` / `seo` object if titles change.

### B. Change home page section order / composition
1. `src/app/page.tsx` controls hardcoded order.
2. `content/pages/home.json` blocks should stay aligned for preview/CMS.
3. SectionRegistry must know each `type` if composed preview is used.

### C. Add a new marketing page
1. Create `src/app/<slug>/page.tsx` (Navbar + sections + Footer; wrap `<PublishedPage slug="<slug}">` when CMS-driven).
2. Create section component(s) under `src/components/sections/`.
3. Add `content/pages/<slug>.json` with matching block types.
4. Add slug to `HARDCODED_SLUGS` in `src/lib/site-routes.ts`.
5. Map new block types in `SectionRegistry.tsx`.
6. Add to `sitemap.ts` if indexable; update nav via `navbar.json` or `NAV_LINKS`.
7. Run lint/build.

### D. Add a section to an existing page
1. Build/export section component.
2. Import into the page’s `page.tsx` in the right place.
3. Add block to `content/pages/<slug>.json`.
4. Add `case` in `SectionRegistry.tsx`.
5. Add/adjust tests if helpers change.

### E. Add a custom one-off CMS section
1. Add type in `src/lib/custom-sections.ts`.
2. Implement under `src/components/sections/custom/`.
3. Register in `custom/registry.tsx`.
4. Ensure SectionRegistry / PublishedCustomSections can render it.
5. Publish block onto the target page JSON.

### F. Blog / condition / service / location / resource content
1. Edit the right `public/data/*.json` entry **and/or** publish detail JSON under `content/pages/<prefix>/<slug>.json`.
2. Detail UI: corresponding `*Detail.tsx` / `*Article.tsx` / `[slug]/page.tsx`.
3. Hub cards: `*Sections.tsx` + link helpers (`*-links.ts`, `condition-directory.ts`).
4. Confirm sitemap picks it up via catalog loaders.

### G. Nav / footer
1. Prefer `content/pages/navbar.json` / `footer.json` (`NavbarContent` / `FooterContent`).
2. Fallback: `NAV_LINKS` / `FOOTER_LINKS` in `constants.ts`.
3. Parsing: `site-chrome.ts`. Render: `Navbar.tsx` / `Footer.tsx`.

### H. SEO
1. Site-wide defaults: `content/site.json` + root `layout.tsx` metadata.
2. Per page: `seo` in page JSON → `page-metadata.ts`.
3. Program pages: static `metadata` in their `page.tsx`.
4. Crawl: `robots.ts`, `sitemap.ts`.
5. JSON-LD: some pages embed schema inline (e.g. home `page.tsx`, condition detail).

### I. Tracking / analytics
1. IDs via env → `constants.ts` (`GTM_ID`, `GA4_ID`, `FB_PIXEL_ID`, `FIREBASE_CONFIG`).
2. Scripts: `MarketingScripts.tsx`.
3. Attribution store: `tracking.ts` + `TrackingInit` + `LinkTracker` + `useCta` + `BookingCta`.
4. Product events: `analytics.ts` `track()`.
5. Never commit secret keys. Pixel/GTM IDs are public identifiers but still prefer env.

### J. Assets
1. Place files under `public/assets/` keeping folder conventions (`images/`, `fonts/`, root videos).
2. `npm run upload-assets` (needs AWS env).
3. After replace: bump `NEXT_PUBLIC_ASSET_VERSION` (upload/replace scripts do this).
4. In code use `ASSETS`, `cb()`, `normalizeAssetUrl()` — don’t hardcode stale Cloudinary URLs for owned assets.
5. If new remote host: add `remotePatterns` in `next.config.ts`.

### K. Academies lead form / API
1. UI: `CustomAssessmentEnrollment.tsx`.
2. API: `src/app/api/academies/lead/route.ts`.
3. Sheet write: `academy-sheet.ts` (Google service account env — **server only**).
4. Do not log credentials. Keep validation strict.

### L. Catch-all only page (no dedicated page.tsx)
1. Publish `content/pages/<slug>.json` with block types SectionRegistry understands.
2. Ensure slug is **not** required as hardcoded (or leave off HARDCODED_SLUGS so `[...slug]` serves it).
3. Prefer dedicated page.tsx for important marketing URLs.

---

## 13. Environment variables (names only — never commit values)

Common public:
- `NEXT_PUBLIC_ASSET_BASE_URL`
- `NEXT_PUBLIC_ASSET_VERSION`
- `NEXT_PUBLIC_GTM_ID`
- `NEXT_PUBLIC_GA4_ID`
- `NEXT_PUBLIC_FB_PIXEL_ID`
- `NEXT_PUBLIC_GSC_VERIFICATION`
- `NEXT_PUBLIC_FIREBASE_*` (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId, measurementId)

Server / scripts:
- AWS keys for S3 upload scripts
- Google service account fields for academies sheet
- API origin used by short-link resolver (`urls.ts` / related env)

---

## 14. Key constants Claude should know

From `src/lib/constants.ts` (and related):
- `BASE_URL` = `https://www.stance.health`
- Booking base = `https://book.stance.health/stance-health`
- App Store / Play Store URLs for app CTAs
- Asset objects live under `{ASSET_BASE}/stance-health/...`
- Default asset base falls back to `stance-development-upload` S3 if env unset
- Dev/prod start port **3002**

Workspace marketing identifiers (from Stance assistant context; site code prefers env):
- Meta pixel often `848153394558557`
- GTM often `GTM-NZH8NDC8`
Still prefer reading env / `constants.ts` over hardcoding in new code.

---

## 15. SectionRegistry block types (keep in sync)

`SectionRegistry.tsx` maps CMS `type` strings to components. When you invent a new `blocks[].type`, you **must** add a case (or it falls through to generic CmsBlocks / nothing useful).

Known families include:
- Home: `Hero`, `Framework`, `Technology`, `Testimonials`, `Team`, `Centers`, `Programs`
- About: `AboutHero`, `AboutMission`, `AboutValues`, `AboutTeam`, `AboutCta`, `PartnersHero`
- Philosophy: `PhilosophyHero`, `PhilosophyHowWeDoIt`, `PhilosophyDifferentiators`, `PhilosophyCTA`
- Academies/Assessment: `AssessmentHero`, `AcademiesStats`, `AcademiesPartners`, `AcademiesWays`, `AcademiesReport`, `AssessmentToolDetails`, `AssessmentPerformanceData`, custom enrollment
- Careers: `CareersHero`, `CareersImpact`, `CareerStatistics`, `CareerTracks`, `CareerOpenRoles`, `CareerCenters`, `CareerTeamStories`, `CareerValues`, `CareerFAQ`, `CareersCTA`
- Directories: services/conditions/locations/resources/blog/team heroes + lists + detail blocks
- Legal/generic: `FAQHero`, `FAQList`, `PageHero`, `PageSection`, `GradientHero` variants, CmsBlocks prose/forms
- LP: `AdHero`, `PainPoints`, `HowItWorks`, `TechCredibility`, `SocialProof`, `FaqCta`, …
- Chrome: `NavbarContent`, `FooterContent` (handled as chrome, not page sections)

Read `SectionRegistry.tsx` for the authoritative switch — it is the source of truth.

---

## 16. Testing expectations

After changing loaders, chrome, catalogs, or preview helpers:
- Update or run the matching file under `scripts/*.test.ts(x)`.
- Especially: `published-page`, `published-pages`, `content-catalog`, `site-chrome`, `preview-*`, link helpers.

After UI-only section tweaks: lint + visual check via `npm run dev` is usually enough.

After route/SEO changes: verify `sitemap.ts` / `robots.ts` still make sense; run `npm run build`.

---

## 17. Anti-patterns (do not do these)

1. Adding a new page framework when an existing section + JSON block works.
2. Copy-pasting a whole page to make a small variant — extract a section or use ProgramPageLayout / CmsBlocks.
3. Hardcoding Cloudinary URLs for assets that now live on S3.
4. Editing lockfiles or `next-env.d.ts` by hand.
5. Committing `.env` or service account JSON.
6. Writing medical guarantee language (“cures”, “guaranteed recovery”, fake %).
7. Changing tracking to fire PII to ad pixels.
8. Serving a new image host without updating `next.config.ts` remotePatterns.
9. Forgetting `HARDCODED_SLUGS` / SectionRegistry when adding types/routes.
10. Treating `navbar.json` / `footer.json` as public pages.

---

## 18. Quick “where is X?” index

| Looking for… | Go to… |
|--------------|--------|
| Home composition | `src/app/page.tsx` + `sections/Hero|Framework|Technology|…` |
| About | `src/app/about/page.tsx` + `sections/AboutSections.tsx` |
| Academies + lead form | `src/app/academies/page.tsx` + `sections/AcademiesSections.tsx` + `custom/CustomAssessmentEnrollment.tsx` |
| Assessment | `src/app/assessment/page.tsx` + `AssessmentHero` + `AssessmentSections` |
| Careers | `src/app/careers/**` + `CareersSections.tsx` + roles in `constants.ts` |
| Blog | `public/data/blogs.json` + `src/app/blog/**` + `BlogSections` / `BlogArticle` |
| Conditions | `public/data/conditions.json` + `src/app/conditions/**` |
| Services | `public/data/services.json` + `src/app/services/**` |
| Locations | `public/data/locations.json` + `src/app/locations/**` |
| Resources | `public/data/resources.json` + `src/app/resources/**` |
| Partners | `src/app/partners/**` + `PartnerTypesSection.tsx` |
| Philosophy | `src/app/philosophy/page.tsx` + `PhilosophyPillars` + `PhilosophyDifferentiators` |
| Programs | `ProgramPageLayout` + five program routes |
| LP ads page | `src/app/lp/assessment/page.tsx` + `components/lp/*` |
| Nav/footer | `content/pages/navbar.json`, `footer.json`, `Navbar.tsx`, `Footer.tsx`, `constants.ts` |
| CMS load | `src/lib/published-page.ts` |
| Block type map | `src/components/composed/SectionRegistry.tsx` |
| Catch-all CMS pages | `src/app/[...slug]/page.tsx` + `ComposedSitePage.tsx` |
| Tracking | `tracking.ts`, `analytics.ts`, `MarketingScripts.tsx` |
| Assets/CDN | `constants.ts`, `next.config.ts`, `scripts/upload-to-s3.js` |
| Styles/tokens | `src/app/globals.css` |
| Short links / download | `src/app/a/[code]/route.ts`, `src/app/download/route.ts` |

---

## 19. Languages / file type map

| Extension / kind | Role in this repo |
|------------------|-------------------|
| `.tsx` | React components + App Router pages |
| `.ts` | Lib helpers, route handlers, config, middleware, tests |
| `.css` | Global styles (`globals.css`) |
| `.json` | Published pages, site SEO, public catalogs, Lottie |
| `.mjs` / `.js` | Dev runner + S3 tooling |
| `.md` | Agent docs (this file, AGENTS, CLAUDE) |
| `.ttf` | Brand fonts (Gilroy) |
| `.png` `.svg` `.jpg` `.jpeg` `.webp` `.gif` | Images |
| `.mp4` `.mov` `.MP4` | Video heroes / careers media |

Primary language: **TypeScript**. Content language: **JSON**. Styling: **CSS + Tailwind v4**.

---

## 20. Final checklist before Claude finishes a change

- [ ] Edited the smallest correct layer (JSON vs section vs route vs lib)
- [ ] SectionRegistry / HARDCODED_SLUGS / sitemap updated if needed
- [ ] No secrets committed
- [ ] No fake medical claims or invented stats
- [ ] Asset URLs go through normalize/`ASSETS` when owned
- [ ] Tests updated for helper changes
- [ ] `npm run lint` / `npm run build` considered for route or config changes
- [ ] Told the human if CMS publish is required for production copy

---

*End of Claude context bible for `stance-health`.*
