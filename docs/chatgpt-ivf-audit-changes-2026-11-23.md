# ChatGPT IVF audit: changes made (23 Nov 2026)

Follows `docs/chatgpt-best-ivf-specialist-kolkata-audit-2026-11-23.md`. This covers the **code fixes (§5A)**. Off-site work (§5B: directories, Google Business Profile, renewhealthcare.in, press) cannot be done in this repository and is listed at the end.

**Status (updated 23 Nov 2026):** Cloudflare crawler access has been checked and is fine (see §2.1). The build passes (`npm run build`, 93 routes prerendered) and the tests pass (`npm test`, 41/41, including 6 new ones). Screenshots were checked on desktop and mobile. **Committed and pushed to `origin/main`; deployment is pending.** Crawler Hints still needs to be enabled in Cloudflare.

---

## 1. What changed in the code

### 1.1 Schema (`src/utils/jsonLd.cjs`)

| Audit item | Before | After |
|---|---|---|
| Doctor photo (RC-6) | 192 px favicon | Real 900×900 portrait: `public/assets/dr-rajeev-agarwal-ivf-specialist-kolkata.webp` (square crop of the homepage hero photo) |
| Clinic `image` | Favicon | Clinic photo `/assets/2025/02/DSC9265.webp`. The favicon is kept only as `logo`. |
| Opening hours (RC-6) | Mon–Fri 09:00–19:00 | **Mon–Sat 09:00–18:30**, the same as the footer, Contact, About and `llms.txt` |
| Job title (RC-4) | Three different titles | One constant, `DOCTOR_JOB_TITLE = 'IVF Specialist & Fertility Surgeon'`, used by the Physician node, the article author, `llms.txt` and WebMCP |
| Clinic `medicalSpecialty` | Gynecologic, Obstetric, Endocrine | **Reproductive medicine** first, then the others |
| Branches | Only the Mandeville Gardens address | Salt Lake and Jamshedpur added as `department` MedicalClinic nodes with their own addresses |
| Physician `knowsAbout` | IVF, IUI, … | Adds ICSI, blastocyst transfer, frozen embryo transfer, egg and embryo freezing, and repeated IVF failure |
| Physician `sameAs` | 4 social profiles | Adds Dr. Agarwal's own Google Business Profile link |
| Physician `description` / `mainEntityOfPage` | none | One-sentence IVF summary, pointing to `/ivf-specialist-kolkata` |
| Article author | No image | Gets the portrait and the single job title |
| New page schema | — | `MedicalWebPage` + `FAQPage` on `/ivf-specialist-kolkata`, built from the same JSON file the page renders |

### 1.2 New page: `/ivf-specialist-kolkata` (fix 5A-7)
- `src/pages/IvfSpecialistKolkata.jsx` with content from `src/data/ivfSpecialistPage.json`. The JSON is the single source for the page and its FAQ schema.
- The page has:
  - a hero with the portrait
  - a fact grid: qualifications, WBMC52540, 25+ years, Medical Director role, centres with consulting days, hours and phone
  - 8 IVF treatments
  - the 2 Kolkata centres
  - 7 FAQs (repeated IVF failure, age 35+ / PCOS / male factor, how to check an IVF clinic, online consults). None of them claim "best"; a test enforces this.
  - links to his other profiles
- Wired in everywhere it needs to be:
  - route in `src/App.jsx` and `src/lazyRoutes.js`
  - sitemap (`scripts/gen-seo-assets.mjs`), which also means it gets prerendered
  - meta in `seoMeta.cjs` and `seoMeta.js`
  - analytics category
  - links from the header Services menu (all pages and the homepage), the footer, the homepage hero, the About hero and `llms.txt`
- **Three fields are deliberately empty (`null`)** and are not shown until you supply verified values:
  - `artClinicRegistration`: the ART (Regulation) Act 2021 registration number of the IVF lab
  - `ivfCycles`: an audited IVF cycle count
  - `outcomes`: audited, age-banded results, with the year range and method

  Fill these in `src/data/ivfSpecialistPage.json` and they will appear on the page automatically. I did not guess them: publishing unverified figures is a risk under NMC and ART rules.

### 1.3 Homepage and titles (fix 5A-6, RC-4)
- Homepage `<title>`: **"Dr. Rajeev Agarwal – IVF Specialist in Kolkata | Renew Healthcare"**. This is set in `seoMeta.cjs`, `seoMeta.js` and `index.html`.
- Homepage meta description now leads with "IVF specialist and fertility surgeon … (MBBS, MD OBG; WBMC52540)".
- Homepage **H1** now starts with **"Dr. Rajeev Agarwal — IVF Specialist in Kolkata"**, styled like the old eyebrow line. "Your Dream of Parenthood, My Commitment" stays as the large headline text.
- Mobile hero eyebrow: "IVF Specialist in Kolkata". The old line was "Kolkata's Leading Fertility Specialist", a self-claim.
- Hero paragraph and intro copy say "IVF specialist and fertility surgeon" and link to the fact sheet.
- The fallback meta descriptions for service pages and blog posts say "IVF specialist and fertility surgeon" instead of "fertility specialist and gynaecologist".
- WebMCP `specialty` (`src/components/WebMcpTools.jsx`) uses the same title.

### 1.4 About page (fix 5A-8)
- A facts line above the fold in the hero: *IVF Specialist & Fertility Surgeon · MBBS, MD (OBG) · WBMC Reg. No. WBMC52540 · 25+ years · Medical Director, Renew Healthcare · IVF fact sheet*.

### 1.5 `public/llms.txt` (fix 5A-5)
- Title and summary now lead with "IVF Specialist & Fertility Surgeon", qualifications and the WBMC number.
- New **`## Facts`** block covering:
  - name, job title, role, qualifications and registration
  - experience and IVF treatments
  - Kolkata centres with consulting days, the Jamshedpur centre, hours and phone
  - a link to the fact sheet
- `/ivf-specialist-kolkata`, `/advanced-fertility-treatments` and `/contact-us` added to Key pages.
- **Removed `/doctors`**, which returns 410 Gone.
- **Removed `/learn-with-dr-rajeev-agarwal`**, which 301-redirects to `/courses` (already listed).
- The address now matches the schema exactly: "Ground Floor, 18 C, Mandeville Gardens, Ballygunge".

### 1.6 Tests
`tests/ivf-specialist.test.mjs` fails the build's tests if any of these drift:
- the job title (in schema, the article author, `llms.txt` or WebMCP)
- the schema hours compared with the footer
- the portrait and the clinic image
- the homepage title and H1
- the new page's route, sitemap entry and FAQ schema
- the unverified-fact fields
- dead links in `llms.txt`

### Files touched
```
M  index.html
M  public/llms.txt
M  public/sitemap.xml                (regenerated)
M  scripts/gen-seo-assets.mjs
M  src/App.jsx
M  src/components/Footer.jsx
M  src/components/Header.jsx
M  src/components/WebMcpTools.jsx
M  src/index.css
M  src/lazyRoutes.js
M  src/lib/analytics.js
M  src/pages/About.jsx
M  src/pages/Home.jsx
M  src/utils/jsonLd.cjs
M  src/utils/seoMeta.cjs
M  src/utils/seoMeta.js
A  public/assets/dr-rajeev-agarwal-ivf-specialist-kolkata.webp
A  src/data/ivfSpecialistPage.json
A  src/pages/IvfSpecialistKolkata.jsx
A  tests/ivf-specialist.test.mjs
A  docs/chatgpt-ivf-audit-changes-2026-11-23.md
```

---

## 2. Cloudflare

### 2.1 Crawler access: checked, OK (23 Nov 2026)

The owner checked **Security → AI Crawl Control** (Free plan). Every major search and AI crawler is reaching the site and getting pages. None is blocked or challenged.

| Crawler | Operator | Type | Data served | Allowed | Unsuccessful |
|---|---|---|---|---|---|
| BingBot | Microsoft | Search engine | 6.71 MB | 455 | 183 |
| **OAI-SearchBot** | OpenAI | AI search | 19.97 MB | 426 | 146 |
| Baidu | Baidu | Search engine | 10.2 MB | 377 | 160 |
| ClaudeBot | Anthropic | AI crawler | 2.9 MB | 283 | 180 |
| PerplexityBot | Perplexity | AI search | 3.55 MB | 236 | 126 |
| PetalBot | Huawei | AI crawler | 4.55 MB | 297 | 49 |
| **GPTBot** | OpenAI | AI crawler | 818.84 kB | 143 | 182 |
| CCBot | Common Crawl | AI crawler | 647.96 kB | 146 | 176 |
| **ChatGPT-User** | OpenAI | AI assistant | 679.36 kB | 133 | 163 |
| Amazonbot | Amazon | AI crawler | 1.94 MB | 170 | 118 |
| DuckAssistBot | DuckDuckGo | AI assistant | 1.06 MB | 138 | — |

What this confirms:
- **The audit's §3 caveat is resolved.** Real OpenAI traffic, not just a spoofed test, gets through. OAI-SearchBot is the busiest crawler on the site at about 20 MB.
- The old checklist items are therefore settled and need no action:
  - the AI Crawl Control allow list
  - "Block AI bots"
  - Bot Fight Mode
  - AI Labyrinth
  - managed robots.txt
  - WAF challenges

  If any of these were blocking, the "Allowed" counts would be zero.
- So ChatGPT leaving the site out is **not** an access problem. It is the entity, positioning and evidence problem described in the audit, which the code changes in §1 and the off-site work in §3 address.

**One thing to look at:** about a third to a half of each crawler's requests are "Unsuccessful". For GPTBot, CCBot and ChatGPT-User the unsuccessful count is higher than the allowed count. Since nothing is blocked, these are most likely non-2xx responses. The likely causes are 404s and 410s for old WordPress URLs and the retired `/doctors` and `/new-offer` pages, plus redirects. To confirm:
- In AI Crawl Control, open a crawler (start with OAI-SearchBot and ChatGPT-User) and look at its **status codes and most-requested paths**.
- If any **live** page (for example an article, a service page or `/llms.txt`) shows up as unsuccessful, report it so the route can be fixed.
- 404s, 410s and 301s for retired URLs are expected and harmless.

### 2.2 Remaining Cloudflare steps after deploying (`npm run deploy:cloudflare`)

1. **Crawler Hints: on** (*Caching → Configuration → Crawler Hints*). This sends IndexNow pings to Bing and Yandex when pages change. ChatGPT search draws on the Bing index.
2. **Purge the cache** (*Caching → Configuration → Purge Cache → Custom purge*):
   - `https://drrajeevagarwal.co.in/`
   - `https://drrajeevagarwal.co.in/llms.txt`
   - `https://drrajeevagarwal.co.in/sitemap.xml`
   - `https://drrajeevagarwal.co.in/about-me`
   - `https://drrajeevagarwal.co.in/ivf-specialist-kolkata`

   If purging individual URLs is awkward, use *Purge Everything*.
3. **Within about two weeks**, check AI Crawl Control again. OAI-SearchBot and ChatGPT-User should show successful hits on `/ivf-specialist-kolkata` and `/llms.txt`.

Outside Cloudflare, but needed for the same goal:
- **Bing Webmaster Tools:** verify the site (it can import from Google Search Console), submit `https://drrajeevagarwal.co.in/sitemap.xml`, and use *URL Submission* for `/ivf-specialist-kolkata` and `/`.
- **Google Search Console:** request indexing for `/ivf-specialist-kolkata` and `/`.
- **Check the deploy** with the Rich Results Test on `/ivf-specialist-kolkata`. You should see FAQ, Breadcrumb and Physician with no errors.

---

## 3. What still needs the owner (not code)

1. **Supply the verified facts** for `src/data/ivfSpecialistPage.json`:
   - ART clinic registration number
   - audited IVF cycle count
   - audited outcome data (optional)
   - memberships (ISAR / FOGSI / ESHRE), if real; these can then go into the schema as `memberOf`
   - medical college, if you want `alumniOf` (the audit's "Kasturba Medical College" was unconfirmed, so I left it out)
2. **Clean up directory profiles** (audit 5B-1): Practo, Lybrate, myupchar, docindia, drlogy, eka.care (merge the duplicates), Justdial, ivf-worldwide (Care IVF) and ovu.com. Use one clinic, one experience figure, one title ("IVF Specialist & Fertility Surgeon") and the same portrait. Once corrected, add their URLs to `DOCTOR_SAME_AS` in `src/utils/jsonLd.cjs`.
3. **Google Business Profile:**
   - primary category "Fertility clinic"
   - hours Mon–Sat 9:00–18:30, the same as the site
   - doctor and lab photos
   - an ongoing review drive
4. **renewhealthcare.in:** add a doctor page for Dr. Rajeev Agarwal (Medical Director & IVF Specialist) that links to `https://drrajeevagarwal.co.in/ivf-specialist-kolkata`. Then add that URL to `PROFILES` in `IvfSpecialistKolkata.jsx` and to `DOCTOR_SAME_AS`.
5. **Existing About-page FAQ:** it still asks "What makes Dr. Rajeev Agarwal one of the best IVF Doctors in Kolkata?" and quotes IVF "under ₹1,00,000". I left it unchanged. Consider rewording the "best" claim and confirming that the price is current.

## 4. How to check it worked
Every two weeks, in a logged-out ChatGPT chat, run:
- "Dr. Rajeev Agarwal IVF"
- "best IVF specialist in Kolkata"
- "IVF specialist Kolkata for repeated IVF failure"

The first prompt should start describing him as an "IVF specialist" at Renew Healthcare with WBMC52540 within a few weeks of the crawl. In Cloudflare AI Crawl Control, look for OAI-SearchBot hits on `/ivf-specialist-kolkata` and `/llms.txt`.
