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
  streetAddress: 'Ground Floor, 18 C, Mandeville Gardens, Ballygunge',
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

const OPENING_HOURS = [
  {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '09:00',
    closes: '19:00',
  },
];

const BREADCRUMB_LABELS = {
  'about-me': 'About',
  'all-services': 'Services',
  'book-an-appointment': 'Book an Appointment',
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
      jobTitle: 'Fertility specialist and laparoscopic surgeon',
      url: `${SITE_ORIGIN}/about-me`,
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

function buildJsonLdGraph(pathname) {
  const graph = [
    {
      '@type': ['MedicalClinic', 'MedicalBusiness'],
      '@id': ORG_ID,
      name: CLINIC_NAME,
      url: `${SITE_ORIGIN}/`,
      description: DEFAULT_META.description,
      image: LOGO_URL,
      logo: LOGO_URL,
      telephone: CLINIC_PHONE,
      email: CLINIC_EMAIL,
      address: CLINIC_ADDRESS,
      openingHoursSpecification: OPENING_HOURS,
      medicalSpecialty: ['Gynecologic', 'Obstetric', 'Endocrine'],
      areaServed: [
        { '@type': 'City', name: 'Kolkata' },
        { '@type': 'City', name: 'Jamshedpur' },
      ],
      founder: { '@id': PHYSICIAN_ID },
      sameAs: SAME_AS,
    },
    {
      '@type': 'Physician',
      '@id': PHYSICIAN_ID,
      name: 'Dr. Rajeev Agarwal',
      url: `${SITE_ORIGIN}/about-me`,
      jobTitle: 'Fertility Specialist & Gynaecologist',
      // Brief task 19: qualifications, specialties and registration number.
      honorificSuffix: DOCTOR_QUALIFICATIONS,
      hasCredential: DOCTOR_CREDENTIALS,
      identifier: DOCTOR_REGISTRATION_ID,
      medicalSpecialty: ['Reproductive medicine', 'Obstetrics and Gynaecology'],
      knowsAbout: [
        'In Vitro Fertilisation (IVF)',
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
      image: LOGO_URL,
      sameAs: SAME_AS,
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

module.exports = { buildJsonLd, buildJsonLdGraph };
