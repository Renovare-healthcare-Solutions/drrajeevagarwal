/**
 * schema.org JSON-LD graph, shared by every renderer.
 *
 * Emitted as .cjs so the same code loads identically under Node ESM
 * (scripts/prerender.mjs), Node CJS (server/render-server.cjs) and esbuild
 * (wrangler bundling src/worker.js) — the same reason src/data/blogSlugs.cjs
 * is a .cjs file.
 *
 * scripts/prerender.mjs bakes the output into every prerendered page at build
 * time. That is what actually ships on Cloudflare, where static assets are
 * served without invoking the Worker.
 */

const { SITE_ORIGIN, DEFAULT_META, DEFAULT_OG_IMAGE, getMetaForPath } = require('./seoMeta.cjs');
const menopauseSeo = require('../data/menopauseSeo.cjs');

const ORG_ID = `${SITE_ORIGIN}/#clinic`;
const PHYSICIAN_ID = `${SITE_ORIGIN}/#physician`;
const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
const LOGO_URL = `${SITE_ORIGIN}/assets/2025/03/cropped-Favicon-192x192.webp`;
// A real portrait for the Physician node and a real clinic photo for the
// clinic node (ChatGPT/IVF audit, 23 Nov 2026, RC-6). The favicon is only the
// logo. The portrait is a 900x900 square crop of the homepage hero photo.
const DOCTOR_PHOTO = `${SITE_ORIGIN}/assets/dr-rajeev-agarwal-ivf-specialist-kolkata.webp`;
const CLINIC_PHOTO = `${SITE_ORIGIN}/assets/2025/02/DSC9265.webp`;

// One job title for Dr. Agarwal everywhere: Physician node, article author,
// public/llms.txt and the /ivf-specialist-kolkata page (audit RC-4).
// tests/ivf-specialist.test.mjs fails if any of them drifts.
const DOCTOR_JOB_TITLE = 'IVF Specialist & Fertility Surgeon';
const IVF_PAGE_PATH = '/ivf-specialist-kolkata';
const ivfSpecialistPage = require('../data/ivfSpecialistPage.json');
const preconceptionVideos = require('../data/preconceptionVideos.json');
const preconceptionFaqs = require('../data/preconceptionFaqs.json');
const homeFaqs = require('../data/homeFaqs.json');
const aboutFaqs = require('../data/aboutFaqs.json');
const allServicesFaqs = require('../data/allServicesFaqs.json');
const serviceFaqs = require('../data/serviceFaqs.json');
const workshopFaqs = require('../data/preconceptionWorkshopFaqs.json');
const menopauseVideos = require('../data/menopauseVideos.json');

// Dr. Agarwal's qualifications and registration (SEO brief 18 Oct 2026,
// tasks 14, 16, 18, 19). One source for the Physician node and every
// article's author.
const DOCTOR_QUALIFICATIONS = 'MBBS, MD (Obstetrics & Gynaecology)';
const DOCTOR_REGISTRATION = 'WBMC52540';
const DOCTOR_CREDENTIALS = [
  { '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: 'MBBS' },
  { '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: 'MD (Obstetrics & Gynaecology)' },
];
const DOCTOR_REGISTRATION_ID = {
  '@type': 'PropertyValue',
  propertyID: 'West Bengal Medical Council Registration No.',
  value: DOCTOR_REGISTRATION,
};

// NAP — kept identical to CLINIC_INFO in src/components/WebMcpTools.jsx and the
// contact block in src/components/Footer.jsx. Name/address/phone consistency
// across a site and its directory listings is the strongest local ranking
// signal there is, so these three must never disagree.
const CLINIC_NAME = 'Renew Healthcare — Dr. Rajeev Agarwal';
const CLINIC_PHONE = '+91-62923-12076';
const CLINIC_EMAIL = 'fertilitywithoutborders@gmail.com';
const CLINIC_ADDRESS = {
  '@type': 'PostalAddress',
  // Part 4 table of the Google Business Profile brief (18 Oct 2026).
  streetAddress: '1st floor, 18 C, Mandeville Gardens, Ekdalia, Ballygunge',
  addressLocality: 'Kolkata',
  addressRegion: 'West Bengal',
  postalCode: '700019',
  addressCountry: 'IN',
};

// Profiles Google uses to reconcile this practice with the same entity
// elsewhere. Mirrors the social links in src/components/Footer.jsx.
const SAME_AS = [
  'https://www.facebook.com/profile.php?id=100064167933706',
  'https://www.instagram.com/docrajeevagarwal/',
  'https://www.youtube.com/@DrRajeevAgarwal',
  'https://www.linkedin.com/in/drrajeevagarwal/',
];

// Extra profiles that identify the doctor himself (not the clinic). Add the
// Practo / Lybrate / eka.care / renewhealthcare.in doctor-page URLs here once
// those listings have been claimed and corrected (audit 5B-1) — never before,
// or the schema points AI systems at the conflicting data.
const DOCTOR_SAME_AS = [
  ...SAME_AS,
  // Dr. Agarwal's own Google Business Profile (client, 29 Oct 2026; also
  // DOCTOR_GOOGLE_PROFILE in src/pages/About.jsx).
  'https://share.google/fWwU4fanBPE0E3ItN',
];

// Branches other than the main Mandeville Gardens address. Same addresses as
// CONSULTING_CLINICS in src/pages/About.jsx.
const BRANCHES = [
  {
    '@type': 'MedicalClinic',
    '@id': `${SITE_ORIGIN}/#clinic-salt-lake`,
    name: 'Renew Healthcare, Salt Lake',
    url: 'https://renewhealthcare.in/locations/saltlake',
    telephone: CLINIC_PHONE,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'CB 69, CB Block, Sector 1, Bidhannagar',
      addressLocality: 'Kolkata',
      addressRegion: 'West Bengal',
      postalCode: '700064',
      addressCountry: 'IN',
    },
  },
  {
    '@type': 'MedicalClinic',
    '@id': `${SITE_ORIGIN}/#clinic-jamshedpur`,
    name: 'Renew Healthcare, Jamshedpur',
    url: 'https://renewhealthcare.in/locations/jamshedpur',
    telephone: CLINIC_PHONE,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '1st Floor, Michael John Tower, 6 K Road, Bistupur',
      addressLocality: 'Jamshedpur',
      addressRegion: 'Jharkhand',
      postalCode: '831001',
      addressCountry: 'IN',
    },
  },
];

const OPENING_HOURS = [
  {
    '@type': 'OpeningHoursSpecification',
    // Matches the visible hours (Footer, Contact, About, llms.txt):
    // Mandeville Gardens hours supplied by the client.
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '09:00',
    closes: '18:00',
  },
  {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Saturday'],
    opens: '09:00',
    closes: '16:00',
  },
];

const BREADCRUMB_LABELS = {
  'about-me': 'About',
  'all-services': 'Services',
  'book-an-appointment': 'Book an Appointment',
  'ivf-specialist-kolkata': 'IVF Specialist in Kolkata',
  blog: 'Blog',
};

function humanizeSegment(seg) {
  return seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function buildBreadcrumb(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  const items = [{ name: 'Home', url: `${SITE_ORIGIN}/` }];
  const meta = getMetaForPath(pathname);

  if (meta.type === 'article') {
    // Articles live at /<slug>/ but belong to the blog in the site's own
    // structure, so the trail reads Home → Blog → Article. The last crumb is
    // the canonical URL, which carries the trailing slash the path may lack.
    items.push({ name: BREADCRUMB_LABELS.blog, url: `${SITE_ORIGIN}/blog` });
    items.push({ name: meta.headline || meta.title, url: meta.canonicalUrl });
  } else if (clean !== '/') {
    let acc = '';
    for (const seg of clean.split('/').filter(Boolean)) {
      acc += `/${seg}`;
      // Menopause sub-pages carry their own crumb label because title-casing
      // their slugs produces "Hrt Hormone Therapy".
      const name = BREADCRUMB_LABELS[seg]
        || menopauseSeo[acc]?.breadcrumb
        || humanizeSegment(seg);
      items.push({ name, url: SITE_ORIGIN + acc });
    }
  }

  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

/**
 * BlogPosting for an article at /<slug>/, built from the same metadata that
 * produces the page's <title> and og:image, so url, @id and mainEntityOfPage
 * all carry the canonical trailing-slash URL. Returns null for any other route.
 */
function buildArticle(pathname) {
  const meta = getMetaForPath(pathname);
  if (meta.type !== 'article') return null;

  const article = {
    '@type': 'BlogPosting',
    '@id': `${meta.canonicalUrl}#article`,
    headline: meta.headline || meta.title,
    description: meta.description,
    url: meta.canonicalUrl,
    mainEntityOfPage: { '@type': 'WebPage', '@id': meta.canonicalUrl },
    image: (meta.image || DEFAULT_OG_IMAGE).startsWith('http')
      ? meta.image
      : SITE_ORIGIN + (meta.image || DEFAULT_OG_IMAGE),
    publisher: { '@id': ORG_ID },
    inLanguage: 'en-IN',
    isAccessibleForFree: true,
  };

  if (meta.doctorMentioned) {
    article.author = {
      '@type': 'Person',
      name: 'Dr. Rajeev Agarwal',
      honorificSuffix: DOCTOR_QUALIFICATIONS,
      hasCredential: DOCTOR_CREDENTIALS,
      jobTitle: DOCTOR_JOB_TITLE,
      url: `${SITE_ORIGIN}/about-me`,
      image: DOCTOR_PHOTO,
    };
  }

  if (meta.datePublished) {
    article.datePublished = meta.datePublished;
    // No separate edit timestamp is tracked, so modified === published rather
    // than a fabricated "updated today".
    article.dateModified = meta.datePublished;
  }
  if (meta.articleSection) article.articleSection = meta.articleSection;

  return article;
}

/**
 * MedicalWebPage + FAQPage for /menopause-care/*.
 *
 * The FAQ entries are the same ones MenopauseFaq.jsx renders into the page —
 * both read src/data/menopauseCare.js — so the rich result can never advertise
 * an answer the page does not visibly contain, which is what Google's FAQ
 * guidelines require.
 */
function buildMenopauseNodes(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  const page = menopauseSeo[clean];
  if (!page) return [];

  const url = SITE_ORIGIN + clean;
  const nodes = [
    {
      '@type': 'MedicalWebPage',
      '@id': `${url}#webpage`,
      url,
      name: page.title,
      headline: page.heading,
      description: page.description,
      inLanguage: 'en-IN',
      isPartOf: { '@id': WEBSITE_ID },
      about: {
        '@type': 'MedicalCondition',
        name: 'Perimenopause and menopause',
        alternateName: ['Perimenopause', 'Menopause', 'Menopausal transition'],
      },
      audience: { '@type': 'MedicalAudience', audienceType: 'Patient' },
      reviewedBy: { '@id': PHYSICIAN_ID },
      publisher: { '@id': ORG_ID },
      isAccessibleForFree: true,
    },
  ];

  if (Array.isArray(page.faqs) && page.faqs.length > 0) {
    nodes.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      url,
      mainEntity: page.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a },
      })),
    });
  }

  return nodes;
}

/**
 * MedicalWebPage + FAQPage for /ivf-specialist-kolkata. The FAQ text comes from
 * src/data/ivfSpecialistPage.json, the same file the page renders, so the
 * schema can never claim an answer the page does not show.
 */
function buildIvfSpecialistNodes(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  if (clean !== IVF_PAGE_PATH) return [];
  const url = SITE_ORIGIN + IVF_PAGE_PATH;
  const meta = getMetaForPath(IVF_PAGE_PATH);
  return [
    {
      '@type': 'MedicalWebPage',
      '@id': `${url}#webpage`,
      url,
      name: meta.title,
      headline: ivfSpecialistPage.heading,
      description: meta.description,
      inLanguage: 'en-IN',
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': PHYSICIAN_ID },
      mainEntity: { '@id': PHYSICIAN_ID },
      primaryImageOfPage: DOCTOR_PHOTO,
      audience: { '@type': 'MedicalAudience', audienceType: 'Patient' },
      reviewedBy: { '@id': PHYSICIAN_ID },
      publisher: { '@id': ORG_ID },
      isAccessibleForFree: true,
    },
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      url,
      mainEntity: ivfSpecialistPage.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a },
      })),
    },
  ];
}

/** Structured data for the visible /preconception FAQs and video library. */
function buildPreconceptionNodes(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  if (clean !== '/preconception') return [];
  const url = `${SITE_ORIGIN}/preconception`;
  const meta = getMetaForPath('/preconception');
  return [
    {
      '@type': 'MedicalWebPage',
      '@id': `${url}#webpage`,
      url,
      name: meta.title,
      description: meta.description,
      inLanguage: 'en-IN',
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': PHYSICIAN_ID },
      reviewedBy: { '@id': PHYSICIAN_ID },
      publisher: { '@id': ORG_ID },
      isAccessibleForFree: true,
    },
    ...preconceptionVideos.map((video) => ({
      '@type': 'VideoObject',
      '@id': `${url}#video-${video.id}`,
      name: video.title,
      description: video.schemaDescription || video.text,
      embedUrl: `https://www.youtube.com/embed/${video.id}`,
      contentUrl: `https://www.youtube.com/watch?v=${video.id}`,
      thumbnailUrl: video.thumbnail || `https://img.youtube.com/vi/${video.id}/maxresdefault.jpg`,
      uploadDate: video.uploadDate,
      ...(video.duration ? { duration: video.duration } : {}),
    })),
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      url,
      mainEntity: preconceptionFaqs.map((item) => ({
        '@type': 'Question',
        name: item.title,
        acceptedAnswer: { '@type': 'Answer', text: item.text },
      })),
    },
  ];
}

const SERVICE_PATHS = new Set([
  '/advanced-fertility-treatments', '/fertility-support-services', '/fibroids-solutions',
  '/healthy-aging', '/hysteroscopic-procedure', '/infertility-help', '/laparoscopic-surgery',
  '/menopause-wellness', '/pcos-care', '/period-pain-relief', '/sexual-pain-relief',
  '/urinary-incontinence', '/urinary-laser-therapy', '/vaginismus-therapy',
  '/virtual-consults', '/womens-health-check',
]);

function faqNode(url, items, questionKey, answerKey) {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    url,
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: questionKey === null ? item[0] : item[questionKey],
      acceptedAnswer: { '@type': 'Answer', text: questionKey === null ? item[1] : item[answerKey] },
    })),
  };
}

function videoNode(url, id, name, description, thumbnailUrl, contentUrl) {
  return {
    '@type': 'VideoObject',
    '@id': `${url}#video-${id}`,
    name,
    description,
    embedUrl: `https://www.youtube.com/embed/${id}`,
    contentUrl: contentUrl || `https://www.youtube.com/watch?v=${id}`,
    thumbnailUrl: thumbnailUrl || `https://img.youtube.com/vi/${id}/maxresdefault.jpg`,
  };
}

/** Schema matched to the FAQs and videos already rendered in the page body. */
function buildOtherPageNodes(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  const url = SITE_ORIGIN + (clean === '/' ? '/' : clean);
  const nodes = [];
  if (SERVICE_PATHS.has(clean) || clean === '/all-services' || clean === '/preconception-workshop') {
    const meta = getMetaForPath(clean);
    nodes.push({
      '@type': 'MedicalWebPage',
      '@id': `${url}#webpage`,
      url,
      name: meta.title,
      description: meta.description,
      inLanguage: 'en-IN',
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': PHYSICIAN_ID },
      reviewedBy: { '@id': PHYSICIAN_ID },
      publisher: { '@id': ORG_ID },
      isAccessibleForFree: true,
    });
  }
  if (clean === '/') {
    nodes.push(faqNode(url, homeFaqs, null, null));
    nodes.push(videoNode(url, 'ca-x_8r9_FY', 'Dr. Rajeev Agarwal introduction video',
      'Dr. Rajeev Agarwal introduces his approach to fertility and gynaecological care.',
      undefined));
  } else if (clean === '/about-me') {
    nodes.push(faqNode(url, aboutFaqs, 'q', 'a'));
    nodes.push(videoNode(url, 'gyxPUYWlsko', 'Dr. Rajeev Agarwal – Care Experience',
      'Dr. Rajeev Agarwal discusses his approach to patient care.'));
  } else if (clean === '/all-services') {
    nodes.push(faqNode(url, allServicesFaqs, 'question', 'answer'));
  } else if (SERVICE_PATHS.has(clean)) {
    nodes.push(faqNode(url, serviceFaqs, 'q', 'a'));
  } else if (clean === '/preconception-workshop') {
    nodes.push(faqNode(url, workshopFaqs, 'title', 'text'));
    nodes.push({
      '@type': 'VideoObject',
      '@id': `${url}#video-introduction`,
      name: 'Preconception planning workshop introduction',
      description: 'An introduction to the preconception planning workshop with Dr. Rajeev Agarwal.',
      contentUrl: `${SITE_ORIGIN}/assets/2026/02/sir-video-new-com.mp4`,
      thumbnailUrl: `${SITE_ORIGIN}/assets/preconception-workshop/hero-video-cover.jpg`,
    });
  }
  if (clean === '/menopause-care' || clean === '/menopause-care/articles-and-videos') {
    nodes.push(...menopauseVideos.map((video) => videoNode(url, video.id, video.title, video.blurb)));
  } else if (clean === '/menopause-care/hrt-hormone-therapy') {
    nodes.push(...menopauseVideos.filter((video) => ['l_3Qv8OUNqQ', 'fHpiDpnxtbE'].includes(video.id))
      .map((video) => videoNode(url, video.id, video.title, video.blurb)));
  }
  return nodes;
}

function buildJsonLdGraph(pathname) {
  const graph = [
    {
      '@type': ['MedicalClinic', 'MedicalBusiness'],
      '@id': ORG_ID,
      name: CLINIC_NAME,
      url: `${SITE_ORIGIN}/`,
      description: DEFAULT_META.description,
      image: CLINIC_PHOTO,
      logo: LOGO_URL,
      telephone: CLINIC_PHONE,
      email: CLINIC_EMAIL,
      address: CLINIC_ADDRESS,
      openingHoursSpecification: OPENING_HOURS,
      // Fertility first (audit RC-6). "Reproductive medicine" is not in the
      // schema.org MedicalSpecialty enumeration, so it is given as text, the
      // same way the Physician node already does.
      medicalSpecialty: ['Reproductive medicine', 'Gynecologic', 'Obstetric', 'Endocrine'],
      areaServed: [
        { '@type': 'City', name: 'Kolkata' },
        { '@type': 'City', name: 'Jamshedpur' },
      ],
      department: BRANCHES,
      founder: { '@id': PHYSICIAN_ID },
      sameAs: SAME_AS,
    },
    {
      '@type': 'Physician',
      '@id': PHYSICIAN_ID,
      name: 'Dr. Rajeev Agarwal',
      url: `${SITE_ORIGIN}/about-me`,
      jobTitle: DOCTOR_JOB_TITLE,
      description: ivfSpecialistPage.summary,
      // The IVF fact sheet is the page that answers "who is he as an IVF
      // specialist"; /about-me stays the biography.
      mainEntityOfPage: `${SITE_ORIGIN}${IVF_PAGE_PATH}`,
      // Brief task 19: qualifications, specialties and registration number.
      honorificSuffix: DOCTOR_QUALIFICATIONS,
      hasCredential: DOCTOR_CREDENTIALS,
      identifier: DOCTOR_REGISTRATION_ID,
      medicalSpecialty: ['Reproductive medicine', 'Obstetrics and Gynaecology'],
      knowsAbout: [
        'In Vitro Fertilisation (IVF)',
        'Intracytoplasmic Sperm Injection (ICSI)',
        'Blastocyst culture and transfer',
        'Frozen Embryo Transfer (FET)',
        'Egg and embryo freezing',
        'Repeated IVF failure',
        'Intrauterine Insemination (IUI)',
        'Polycystic Ovary Syndrome (PCOS)',
        'Endometriosis',
        'Preconception Counselling',
        'Laparoscopic and Hysteroscopic Surgery',
        'Menopause Management',
        'Male Infertility',
      ],
      worksFor: { '@id': ORG_ID },
      address: CLINIC_ADDRESS,
      telephone: CLINIC_PHONE,
      image: DOCTOR_PHOTO,
      sameAs: DOCTOR_SAME_AS,
    },
    {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      name: 'Dr. Rajeev Agarwal',
      url: `${SITE_ORIGIN}/`,
      inLanguage: 'en-IN',
      publisher: { '@id': ORG_ID },
    },
    buildBreadcrumb(pathname),
  ];

  const article = buildArticle(pathname);
  if (article) graph.push(article);

  graph.push(...buildMenopauseNodes(pathname));
  graph.push(...buildIvfSpecialistNodes(pathname));
  graph.push(...buildPreconceptionNodes(pathname));
  graph.push(...buildOtherPageNodes(pathname));

  return graph;
}

/**
 * @param {string} pathname Route the page is being rendered for.
 * @returns {string} A complete <script type="application/ld+json"> element.
 */
function buildJsonLd(pathname) {
  const json = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': buildJsonLdGraph(pathname),
  })
    // Escape "<" so a stray "</script>" in any value cannot break out of the tag.
    .replace(/</g, '\\u003c');

  return `<script type="application/ld+json">${json}</script>`;
}

module.exports = { buildJsonLd, buildJsonLdGraph, DOCTOR_JOB_TITLE, DOCTOR_PHOTO, IVF_PAGE_PATH };
