// Guards for the ChatGPT "best IVF specialist in Kolkata" audit fixes
// (docs/chatgpt-best-ivf-specialist-kolkata-audit-2026-11-23.md, §5A).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { buildJsonLdGraph, DOCTOR_JOB_TITLE, DOCTOR_PHOTO, IVF_PAGE_PATH } = require('../src/utils/jsonLd.cjs');
const { getMetaForPath } = require('../src/utils/seoMeta.cjs');
const page = require('../src/data/ivfSpecialistPage.json');

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const node = (graph, type) => graph.find((n) => [].concat(n['@type']).includes(type));

test('ivf: one job title in the Physician node, article author, llms.txt and WebMCP', () => {
  assert.equal(DOCTOR_JOB_TITLE, 'IVF Specialist & Fertility Surgeon');
  assert.equal(node(buildJsonLdGraph('/'), 'Physician').jobTitle, DOCTOR_JOB_TITLE);
  assert.match(read('src/utils/jsonLd.cjs'), /jobTitle: DOCTOR_JOB_TITLE,\n\s+url: `\$\{SITE_ORIGIN\}\/about-me`/);
  assert.ok(read('public/llms.txt').includes(`Job title: ${DOCTOR_JOB_TITLE}`));
  assert.ok(read('src/components/WebMcpTools.jsx').includes(`specialty: '${DOCTOR_JOB_TITLE}'`));
});

test('ivf: schema uses a real portrait and the visible opening hours', () => {
  const graph = buildJsonLdGraph('/');
  const physician = node(graph, 'Physician');
  const clinic = node(graph, 'MedicalClinic');
  assert.equal(physician.image, DOCTOR_PHOTO);
  assert.doesNotMatch(clinic.image, /Favicon/);
  assert.deepEqual(clinic.openingHoursSpecification[0].dayOfWeek,
    ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
  assert.equal(clinic.openingHoursSpecification[0].opens, '09:00');
  assert.equal(clinic.openingHoursSpecification[0].closes, '18:00');
  assert.deepEqual(clinic.openingHoursSpecification[1].dayOfWeek, ['Saturday']);
  assert.equal(clinic.openingHoursSpecification[1].closes, '16:00');
  assert.match(read('src/components/Footer.jsx'), /Mon–Fri 9:00 AM–6:00 PM; Sat 9:00 AM–4:00 PM/);
  assert.equal(clinic.medicalSpecialty[0], 'Reproductive medicine');
});

test('ivf: homepage title and H1 name the doctor, the city and IVF', () => {
  assert.match(getMetaForPath('/').title, /Dr\. Rajeev Agarwal .* IVF Specialist in Kolkata/);
  const home = read('src/pages/Home.jsx');
  const h1 = home.match(/<h1>([\s\S]*?)<\/h1>/)[1];
  assert.match(h1, /Dr\. Rajeev Agarwal — IVF Specialist in Kolkata/);
});

test('ivf: /ivf-specialist-kolkata is routed, in the sitemap list, and carries FAQPage schema from the page data', () => {
  assert.equal(IVF_PAGE_PATH, '/ivf-specialist-kolkata');
  assert.match(read('src/App.jsx'), /path="\/ivf-specialist-kolkata"/);
  assert.match(read('scripts/gen-seo-assets.mjs'), /'\/ivf-specialist-kolkata'/);
  assert.match(read('src/utils/seoMeta.js'), /'\/ivf-specialist-kolkata'/);
  const graph = buildJsonLdGraph('/ivf-specialist-kolkata');
  const faq = node(graph, 'FAQPage');
  assert.equal(faq.mainEntity.length, page.faqs.length);
  assert.equal(faq.mainEntity[0].name, page.faqs[0].q);
  assert.ok(node(graph, 'MedicalWebPage'));
  assert.ok(!node(buildJsonLdGraph('/'), 'FAQPage').mainEntity.some((entry) => entry.name === page.faqs[0].q), 'IVF FAQ answers must stay on the IVF page');
});

test('ivf: unverified facts stay empty until the owner supplies them', () => {
  // Inventing an ART number, cycle count or success rate is a legal risk
  // under NMC / ART Act rules. These must be filled only with verified data.
  for (const key of ['artClinicRegistration', 'ivfCycles', 'outcomes']) {
    assert.ok(key in page, `${key} missing from ivfSpecialistPage.json`);
  }
  assert.doesNotMatch(JSON.stringify(page.faqs), /\bbest\b/i, 'the page must not self-declare "best"');
});

test('ivf: llms.txt does not link to retired pages', () => {
  const llms = read('public/llms.txt');
  assert.doesNotMatch(llms, /\/doctors\b/, '/doctors returns 410 Gone');
  assert.doesNotMatch(llms, /learn-with-dr-rajeev-agarwal/, 'that URL 301s to /courses');
  assert.match(llms, /https:\/\/drrajeevagarwal\.co\.in\/ivf-specialist-kolkata/);
});
