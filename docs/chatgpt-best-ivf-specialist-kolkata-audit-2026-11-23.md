# Why drrajeevagarwal.co.in is missing from ChatGPT's "best IVF specialist in Kolkata" answer

**Date:** 23 Nov 2026
**Evidence used:**
- `best_ivf_specialist_chatgpt_recom.pdf`: a ChatGPT screenshot answering "best IVF specialist in Kolkata"
- `best_ivf_center_kolkata_chatgpt_recom.pdf`: a ChatGPT screenshot answering "best IVF centre in Kolkata"
- The live site, fetched on 23 Nov 2026 with OpenAI crawler user-agents
- The repository source (`src/utils/jsonLd.cjs`, `public/llms.txt`, `src/worker.js`, `src/components/Footer.jsx`)
- Two web searches: "best IVF specialist in Kolkata" and "Dr. Rajeev Agarwal IVF Kolkata"

> **Honesty note.** OpenAI does not publish how ChatGPT ranks people, and its answers change between runs and users. Everything below is inferred from what ChatGPT *cited* in the screenshots and from what we can measure on the site and the web. Each finding is labelled **[Verified]** (we checked it directly) or **[Inferred]** (likely, but not provable from outside).

---

## 1. Short answer

**The site is not missing because of broken code.** ChatGPT's crawlers can reach it and read it:

- The pages are prerendered HTML, not an empty JavaScript shell.
- `robots.txt` allows GPTBot, OAI-SearchBot and ChatGPT-User.
- The live site returns 200 to those user-agents.
- `llms.txt` exists.

The site is missing because ChatGPT ranks doctors by **third-party evidence about the doctor**, and on that evidence Dr. Rajeev Agarwal is weaker than all five doctors it picked:

1. **Entity confusion [Verified].** Directories place him at three different clinics: Care IVF, Renovare Clinic and Renew Healthcare. They give 20 to 29+ years of experience and different fees. When sources disagree, an AI model is less confident and leaves the doctor out.
2. **No authoritative third-party profile [Inferred, strongly].** Each of the five chosen doctors has a profile on an institution's website (Apollo Fertility, Nova IVF, GDIFR, Ankur) or a large visible Google rating. Rajeev Agarwal's strongest page is his own website. ChatGPT trusts "the hospital says so" more than "the doctor says so".
3. **The site never says "IVF specialist" where it matters [Verified].**
   - The homepage title, H1, `llms.txt` summary and Physician schema all describe him as a "Fertility Specialist & Gynaecologist".
   - The exact phrase "IVF specialist" appears **0 times** on the homepage.
   - The query is "IVF specialist". ChatGPT reads this site as a gynaecologist who also does IVF.
4. **No hard numbers [Verified].** ChatGPT quoted "6,000+ IVF cycles" and "MD, MRCOG, FRCOG" for competitors, and it tells patients to check **ART registration**. The site shows:
   - no IVF cycle count
   - no ART Act registration number
   - no success or live-birth data
   - only MBBS and MD as credentials
5. **Code-level data hygiene problems [Verified]** make the entity look less trustworthy. These are small but real, and they are fixable in this repository (see §5):
   - The doctor's schema "photo" is a 192 px favicon.
   - The opening hours in the schema contradict the visible hours.
   - Three different job titles are used across the site.
   - `llms.txt` links to a page that returns 410 Gone.

---

## 2. What ChatGPT actually showed (from the PDFs)

### 2a. "best IVF specialist in Kolkata"

| # | Doctor | Clinic / area | Source ChatGPT cited | Why it was chosen (its own words) |
|---|---|---|---|---|
| 1 | Dr. Arindam Rath | Apollo Fertility, Topsia / EM Bypass | Apollo Fertility doctor profile | "official profile reports involvement in more than **6,000 IVF cycles**", previously at Nova IVI and Genome |
| 2 | Dr. Suparna Bhattacharya | Nova IVF, Elgin / Uttam Kumar Sarani | Nova IVF doctor profile | "extensive reproductive medicine experience", "specialized infertility training at the Institute of Reproductive Medicine" |
| 3 | Dr. Sudarshan Ghosh Dastidar | Ghosh Dastidar Institute for Fertility Research, Bhowanipore | GDIFR website | "established name in Kolkata's IVF history", "pioneering IVF laboratory work" |
| 4 | Dr. Indranil Saha | AJC Bose Road, Beniapukur | Map listing; **★ 4.9 (915 reviews)** | Procedure list: IVF, ICSI, fertility preservation, hysteroscopy, laparoscopy |
| 5 | Dr. Suparna Banerjee | Ankur Fertility Clinic, New Alipore | Official doctor profile | "**MD, MRCOG and FRCOG**", "Medical Director of Ankur Fertility Clinic" |

ChatGPT also said:
- "These are not ranked by independently verified IVF success rates…"
- "ask about … its **ART registration**. High Google ratings alone cannot establish IVF success."

### 2b. "best IVF centre in Kolkata"

ChatGPT listed Nova IVF, Birla Fertility, Apollo Fertility, Indira IVF, Femcare, IHR IVF and Abha Surgy Centre. Every one was shown with a **map rating (4.7 to 5.0)**, and it said "Patient ratings are from current business listings". **Renew Healthcare does not appear.** This means the clinic's map or business listing is not reaching ChatGPT strongly enough, or is not categorised as an IVF centre.

### 2c. The pattern that decides inclusion

Every pick has at least **two** of these signals. Dr. Rajeev Agarwal currently has at most a partial version of one.

| Signal | Arindam Rath | Suparna Bhattacharya | Ghosh Dastidar | Indranil Saha | Suparna Banerjee | **Rajeev Agarwal** |
|---|---|---|---|---|---|---|
| Profile on an institution / chain website | ✅ Apollo | ✅ Nova | ✅ own institute | – | ✅ Ankur | ❌ own site only; directories conflict |
| Hard number (cycles, years, ratings count) | ✅ 6,000+ cycles | – | – | ✅ 915 reviews | – | ❌ only "25+ years" (directories say 20 to 29+) |
| Strong credentials stated | ✅ | ✅ IRM training | ✅ history | – | ✅ MRCOG, FRCOG | ⚠️ MBBS, MD only |
| Positioned as "IVF specialist" | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ "Fertility Specialist & Gynaecologist" |
| Visible map rating and review count | ✅ | ✅ | – | ✅ | – | ❌ not surfaced |
| Consistent facts across the web | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ three clinics, three experience figures |

---

## 3. Technical checks: what is fine

| Check | Result | Evidence |
|---|---|---|
| Crawlability | ✅ | Pages are prerendered at build time (`scripts/prerender.mjs`). The homepage returns ~144 KB of real HTML with ~1,400 visible words. |
| `robots.txt` | ✅ | `public/robots.txt` explicitly allows GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot and others. |
| Live response to OpenAI user-agents | ✅ | HTTP 200 for OAI-SearchBot, ChatGPT-User, GPTBot and bingbot (see the caveat below). |
| `llms.txt` | ✅ (one bad link) | `public/llms.txt` exists and is linked by the `Link: rel="describedby"` header. |
| Canonicals and titles | ✅ | Every page has its own title, description and canonical. |
| Physician and MedicalClinic JSON-LD | ✅ (with bugs) | Present on every page, including the WBMC registration number. |

**Caveat.** Our test sent a spoofed user-agent from a normal IP address. Cloudflare's bot management checks real crawler IPs, so a pass here does **not** prove that real OpenAI traffic gets through. To confirm:
- In **Cloudflare dashboard → AI Crawl Control** (or Security → Bots), check that OAI-SearchBot and ChatGPT-User are **Allowed** and not "Blocked" or "Challenged".
- In **Security → Events**, check for challenges against those bots. `robots.txt` itself warns about the "Block AI bots" toggle.

---

## 4. Root causes, ranked by impact

### RC-1: Conflicting identity across the web (HIGH, off-site) [Verified]
A search for "Dr. Rajeev Agarwal IVF Kolkata" returns profiles that disagree:

| Source | What it says |
|---|---|
| ivf-worldwide.com | Now working with **Care IVF**, 88B Sarat Bose Road |
| myupchar, docindia, drlogy, lybrate | **Renovare Clinic**, Ballygunge / Lansdowne; fee ₹1,500 |
| eka.care (two separate profiles) | Duplicate entities |
| Renew Healthcare pages, ovu.com | **Renew Healthcare**, Mandeville Gardens |
| Experience across all platforms | Ranges from ~20 to 29+ years |

An AI model that finds three clinics and three experience figures cannot state facts about him with confidence. It recommends doctors it can describe in one clean sentence. This is the single biggest reason he is left out.

### RC-2: No institution-grade "IVF specialist" profile (HIGH, off-site) [Inferred]
Four of the five picks were cited from an **institution's** profile page. Renew Healthcare's own site (renewhealthcare.in) is a second domain for the same practice. This site 301-redirects the old `/new-offer` pages there, so the authority is split between two domains instead of supporting one entity.

### RC-3: Weak or invisible Google Business Profile signal (HIGH, off-site) [Inferred]
Both ChatGPT answers include a **map with star ratings**. Indranil Saha was picked mainly on **4.9 ★ (915)**, and every centre in the second answer has a rating. ChatGPT builds this layer from local business data. If the Renew Healthcare / Dr. Rajeev Agarwal listing lacks one of the following, it does not compete in the map layer:
- the primary category "Fertility clinic" or "IVF clinic"
- a high review count
- reviews that mention IVF

### RC-4: On-site positioning says "gynaecologist", not "IVF specialist" (MEDIUM, code) [Verified]
| Place | Current text |
|---|---|
| Homepage `<title>` | "Dr. Rajeev Agarwal – Fertility Specialist & Gynaecologist in Kolkata" |
| Homepage H1 | "Your Dream of Parenthood, My Commitment" (no entity, no city, no IVF) |
| `llms.txt` summary | "fertility specialist and gynaecologist" |
| Physician `jobTitle` (`src/utils/jsonLd.cjs:243`) | "Fertility Specialist & Gynaecologist" |
| Article author `jobTitle` (`src/utils/jsonLd.cjs:145`) | "Fertility specialist and laparoscopic surgeon" (a different title) |
| "IVF specialist" count on homepage | **0** |
| "IVF specialist" count on /about-me | 1, buried in an FAQ about cost |
| `/advanced-fertility-treatments` H1 | "Fertility Treatments" (generic) |

There is also **no dedicated page** that answers "who is Dr. Rajeev Agarwal as an IVF specialist in Kolkata". Competitors' chains each have one URL per doctor that does exactly that.

### RC-5: No verifiable IVF facts on the site (MEDIUM, content) [Verified]
On the homepage, about-me, IVF and infertility pages:
- "ICSI" appears 0 or 1 times.
- "live birth" appears 0 times.
- "ART" registration appears 0 times.
- No IVF cycle count is given.
- Credentials stop at MBBS and MD.

ChatGPT explicitly praises cycle counts and higher qualifications, and it tells users to check ART registration. A site without any of these gives the model nothing quotable.

### RC-6: Structured-data bugs (LOW–MEDIUM, code) [Verified]
| Bug | Where | Why it matters |
|---|---|---|
| Physician `image` and Clinic `image` use a **192 px favicon** | `src/utils/jsonLd.cjs:20` `LOGO_URL`, used at lines 224 and 262 | ChatGPT showed a **portrait photo** for every doctor. Our entity has no portrait. |
| Schema hours **Mon–Fri 09:00–19:00**, but the visible site says **Mon–Sat 9:00 AM–6:30 PM** | `src/utils/jsonLd.cjs:63-68` vs `src/components/Footer.jsx:63`, `src/pages/Home.jsx:215`, `src/pages/About.jsx:126`, `llms.txt` | The site contradicts itself. Map data and AI cross-checks lose trust. |
| Three job titles for the same person | `jsonLd.cjs:145`, `jsonLd.cjs:243`, page copy | Weakens entity consolidation. |
| Clinic `medicalSpecialty` lacks reproductive medicine; `areaServed` omits the Salt Lake centre as a location | `jsonLd.cjs:230` | The clinic is typed as gynae/obstetric/endocrine, not fertility. |
| `sameAs` has only 4 social profiles | `jsonLd.cjs:56-60` | No links to the directory or authority profiles that would join up the entity (Practo, Google Business Profile, Renew Healthcare, ISAR/FOGSI membership, Wikidata). |
| `llms.txt` lists `/doctors` ("Our Doctors"), which returns **410 Gone** | `public/llms.txt`; `src/worker.js:317-318` | An AI-facing file points to a dead page. |
| Homepage H1 contains no name, city or service | `src/pages/Home.jsx` | Low on-page relevance for the query. |

---

## 5. How to fix it

### 5A. Code fixes in this repository (about 1 day)

**1. Use a real portrait in the schema.** Add a square headshot of at least 800×800 px (for example `public/assets/dr-rajeev-agarwal-ivf-specialist-kolkata.webp`). Then in `src/utils/jsonLd.cjs`:
```js
const DOCTOR_PHOTO = `${SITE_ORIGIN}/assets/dr-rajeev-agarwal-ivf-specialist-kolkata.webp`;
// Physician node:
image: DOCTOR_PHOTO,
// Clinic node: use a photo of the clinic exterior or reception for image; keep LOGO_URL only for logo
```

**2. Make the schema hours match the real hours.** Use the hours the clinic actually keeps, and make the Google Business Profile say the same:
```js
const OPENING_HOURS = [{
  '@type': 'OpeningHoursSpecification',
  dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
  opens: '09:00',
  closes: '18:30',
}];
```

**3. Use one job title everywhere:** "IVF Specialist & Fertility Surgeon" (or an agreed variant). Put it in one constant and use it in the Physician node, the article author node, `llms.txt` and the About page:
```js
const DOCTOR_JOB_TITLE = 'IVF Specialist & Fertility Surgeon';
```

**4. Enrich the Physician node.** Add only facts that are true and documented:
```js
medicalSpecialty: ['ReproductiveMedicine', 'Gynecologic'],   // fertility first
alumniOf: { '@type': 'CollegeOrUniversity', name: 'Kasturba Medical College' }, // confirm
memberOf: [ /* ISAR, ESHRE, FOGSI — only memberships he really holds */ ],
award: [ /* named awards from the About page */ ],
sameAs: [ ...SAME_AS,
  /* Google Business Profile URL, Practo, Lybrate, eka.care (after cleanup),
     renewhealthcare.in doctor page, Wikidata item if created */ ],
```
Clinic node:
- Add `'ReproductiveMedicine'` to `medicalSpecialty`.
- Add the Salt Lake and Jamshedpur centres as `department` or as separate `MedicalClinic` nodes with their own addresses.

**5. Fix `llms.txt`:**
- Remove the `/doctors` line.
- Change the summary to lead with IVF: *"Dr. Rajeev Agarwal is an IVF specialist and fertility surgeon in Kolkata (MBBS, MD OBG; WBMC 52540), Medical Director of Renew Healthcare…"*
- Add a short "Facts" block: qualifications, registration number, ART clinic registration number, year started IVF practice, IVF cycles, centres and hours.

**6. Change the homepage title and H1** (in `src/utils/seoMeta.cjs` and `src/pages/Home.jsx`):
- Title: `Dr. Rajeev Agarwal – IVF Specialist in Kolkata | Renew Healthcare`
- H1: `Dr. Rajeev Agarwal — IVF Specialist in Kolkata`
- Keep "Your Dream of Parenthood, My Commitment" as the sub-headline.

**7. Create one strong page: `/ivf-specialist-kolkata`.** Prerender it, add it to the sitemap, link it from the navigation and from `llms.txt`. Write it as a fact sheet that ChatGPT can quote:
- **Who:** name, photo, MBBS, MD (OBG), Kasturba Medical College, WBMC 52540, years in IVF (one number, the same everywhere)
- **Where:** Renew Healthcare, 18C Mandeville Gardens, Ballygunge, plus Salt Lake and Jamshedpur, with the same hours as the schema
- **Registration:** ART (Regulation) Act 2021 clinic registration number for the IVF lab used
- **Volume and outcomes:** IVF cycles performed, and age-banded clinical pregnancy or live-birth rate per transfer with the year range and method. Publish only audited numbers. Do not publish invented or unaudited figures; that is a legal and ethical risk under NMC and ART rules.
- **Services:** IVF, ICSI, blastocyst culture, frozen embryo transfer, egg freezing, PGT referral, hysteroscopy and laparoscopy before IVF, repeated IVF failure
- **Cost:** a clear range, as ChatGPT quotes cost ranges (₹1.5–3.5 lakh in the centre answer)
- **FAQ and `FAQPage` schema:** "Who is the best IVF specialist in Kolkata for repeated IVF failure / age 35+ / PCOS / male factor?" Answer factually about his experience. Do not self-declare "best".
- Visible links to his third-party profiles

**8. Put the facts above the fold** on `/about-me` and `/advanced-fertility-treatments`: qualifications, cycle count and ART registration. They are currently buried in FAQs.

**9. Submit to Bing.** ChatGPT search draws on search indexes including Bing, so verify the site in **Bing Webmaster Tools**, submit the sitemap and enable **IndexNow** (Cloudflare can do this automatically with Crawler Hints).

### 5B. Off-site fixes (these move the ranking most; 2–8 weeks)

1. **Clean up the entity.** Claim and correct every directory profile: Practo, Lybrate, myupchar, docindia, drlogy, eka.care (merge the two duplicates), Justdial, ivf-worldwide.com (remove Care IVF), ovu.com (claim the "Renew Health Care" listing).
   - Use **one** clinic name, **one** address set, **one** experience figure, **one** fee, **one** phone number, the same title ("IVF Specialist") and the same photo everywhere.
   - Mark Renovare and Care IVF as former affiliations, or remove them.
2. **Fix the Google Business Profile.**
   - Primary category: **"Fertility clinic"**. Secondary categories: "IVF clinic", "Gynecologist".
   - Hours must match the site.
   - Add photos of the doctor, the lab and the reception.
   - Ask happy patients for reviews regularly, through a QR code at discharge. Reviews that naturally mention "IVF" help.
   - Target: 300+ reviews at 4.8+. The competitor that won on reviews had 915.
   - Create a separate **practitioner listing** for Dr. Rajeev Agarwal at the clinic if Google allows it.
3. **Make renewhealthcare.in confirm the doctor.**
   - Add a full doctor page there: "Dr. Rajeev Agarwal — Medical Director & IVF Specialist", with the same facts, a link to drrajeevagarwal.co.in and `Physician` schema whose `sameAs` points back.
   - Link back from this site.
   - Two domains that agree count as corroboration. Two domains that compete split the signal.
4. **Earn third-party mentions that AI models trust.**
   - Interviews or quotes in Telegraph India, Times of India Kolkata, Anandabazar or ABP Live on IVF topics. The site already has a "Trusted medical voice across media" section, so collect those links and add them to `sameAs` and the About page.
   - Conference talks at ISAR, FOGSI or ESHRE, with speaker pages that name him as an IVF specialist.
   - Publications on PubMed or Google Scholar, linked from the About page.
   - Get listed in third-party "IVF doctors in Kolkata" roundups (for example ClinicSpots and Apollo 24|7 style directory listings).
5. **Optional: Wikidata.** A Wikidata item (if notability rules allow) with the occupation, employer, WBMC ID and official website gives AI systems a clean identity anchor.

---

## 6. Priority checklist

| # | Action | Type | Effort | Impact |
|---|---|---|---|---|
| 1 | Check Cloudflare AI Crawl Control: OAI-SearchBot and ChatGPT-User must be allowed | Dashboard | 10 min | Critical if blocked |
| 2 | Clean up the directory profiles (Care IVF, Renovare, duplicate eka.care, experience figures) | Off-site | 1–2 wks | **Very high** |
| 3 | Google Business Profile: category, hours, photos, review drive | Off-site | ongoing | **Very high** |
| 4 | Build `/ivf-specialist-kolkata` with facts, ART registration and audited numbers | Code + content | 1–2 days | High |
| 5 | Doctor page on renewhealthcare.in that links both ways | Off-site / code | 0.5 day | High |
| 6 | Homepage title and H1; one job title everywhere | Code | 1 hr | Medium |
| 7 | Schema: real portrait, correct hours, ReproductiveMedicine, richer `sameAs`/`memberOf`/`alumniOf` | Code | 2 hr | Medium |
| 8 | `llms.txt`: remove `/doctors`, lead with IVF, add a facts block | Code | 30 min | Medium |
| 9 | Bing Webmaster Tools and IndexNow | Dashboard | 30 min | Medium |
| 10 | Press, conference and publication links | Off-site | ongoing | High (long-term) |

## 7. How to measure progress

- Every two weeks, run these prompts in a **logged-out / temporary** ChatGPT chat:
  - "best IVF specialist in Kolkata"
  - "best IVF centre in Kolkata"
  - "IVF doctor in Ballygunge"
  - "IVF specialist Kolkata for repeated IVF failure"
  - "Dr. Rajeev Agarwal IVF"
- Save screenshots like the two PDFs and log whether he or the clinic appears, and which sources are cited.
- The last prompt ("Dr. Rajeev Agarwal IVF") is the early indicator. When ChatGPT describes him correctly (one clinic, one experience figure, IVF specialist), the entity is fixed, and appearing in the generic lists usually follows.
- Watch Cloudflare logs or AI Crawl Control for OAI-SearchBot and ChatGPT-User hits on `/ivf-specialist-kolkata`.

## Sources
- ChatGPT screenshots: `~/Downloads/best_ivf_specialist_chatgpt_recom.pdf`, `~/Downloads/best_ivf_center_kolkata_chatgpt_recom.pdf`
- Directory and profile sources showing conflicting data: [myupchar](https://myupchar.com/en/doctors/kolkata/lansdowne-market/obstetrics-gynaecology/dr-rajeev-agarwal-32238), [docindia](https://www.docindia.org/doctors/kolkata/dr-rajeev-agarwal-gynecology), [drlogy](https://www.drlogy.com/kolkata/doctor/dr-rajeev-agarwal), [eka.care #1](https://www.eka.care/doctor/rajeev-1745410583), [eka.care #2](https://www.eka.care/doctor/dr-rajeev-agarwal-gynecologist-kolkata), [ivf-worldwide (Care IVF)](https://ivf-worldwide.com/ivf-directory/asia/india/4077-care_ivf.html), [ovu.com Renew Health Care](https://ovu.com/india/west-bengal/kolkata/renew-health-care/fertility-clinic), [lybrate](https://www.lybrate.com/doctor/dr-rajeev-agarwal-gynaecologist), [arva.health](https://www.arva.health/non-judgmental-gynecologists/dr-rajeev-agarwal)
- Competitor authority pages: [Apollo Fertility Kolkata](https://www.apollofertility.com/kolkata), [Nova IVF Kolkata doctors](https://novaivffertility.com/ivf-doctor/kolkata), [Indira IVF Kolkata](https://www.indiraivf.com/best-ivf-doctor-in-kolkata), [Apollo 24|7 infertility specialists](https://apollo247.com/doctors/infertility-specialists-in-kolkata-scity), [ClinicSpots IVF Kolkata](https://www.clinicspots.com/ivf/kolkata)
