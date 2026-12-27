/** Check the HTML files that Cloudflare uploads, without executing JavaScript. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const build = fileURLToPath(new URL('../build/', import.meta.url));
const sitemap = readFileSync(join(build, 'sitemap.xml'), 'utf8');
const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((match) => new URL(match[1]).pathname);
const withFaq = new Set([
  '/', '/about-me', '/all-services', '/preconception', '/preconception-workshop',
  '/ivf-specialist-kolkata',
]);
const withVideo = new Map([
  ['/', 1], ['/about-me', 1], ['/preconception', 3], ['/preconception-workshop', 1],
  ['/menopause-care', 3], ['/menopause-care/hrt-hormone-therapy', 2],
  ['/menopause-care/articles-and-videos', 3],
]);
const withMedicalPage = new Set([
  '/all-services', '/preconception', '/preconception/checklist',
  '/preconception-workshop', '/ivf-specialist-kolkata',
]);
const serviceRoutes = [
  '/advanced-fertility-treatments', '/fertility-support-services', '/fibroids-solutions',
  '/healthy-aging', '/hysteroscopic-procedure', '/infertility-help', '/laparoscopic-surgery',
  '/menopause-wellness', '/pcos-care', '/period-pain-relief', '/sexual-pain-relief',
  '/urinary-incontinence', '/urinary-laser-therapy', '/vaginismus-therapy',
  '/virtual-consults', '/womens-health-check',
];
for (const path of serviceRoutes) {
  withFaq.add(path);
  withMedicalPage.add(path);
}
for (const path of routes.filter((route) => route.startsWith('/menopause-care'))) {
  withFaq.add(path);
  withMedicalPage.add(path);
}

for (const route of routes) {
  const filename = join(build, route === '/' ? '' : route.replace(/^\/+|\/+$/g, ''), 'index.html');
  const html = readFileSync(filename, 'utf8');
  const scripts = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  assert.ok(scripts.length > 0, `${route}: initial HTML has no JSON-LD`);
  const nodes = scripts.flatMap(([, source]) => {
    const data = JSON.parse(source);
    return Array.isArray(data['@graph']) ? data['@graph'] : [data];
  });
  const count = (type) => nodes.filter((item) => [item['@type']].flat().includes(type)).length;
  assert.ok(count('BreadcrumbList') > 0, `${route}: missing breadcrumbs`);
  if (withFaq.has(route)) {
    assert.equal(count('FAQPage'), 1, `${route}: expected one FAQPage`);
    assert.ok(nodes.find((item) => item['@type'] === 'FAQPage').mainEntity.length > 0,
      `${route}: empty FAQPage`);
  }
  if (withMedicalPage.has(route)) {
    assert.equal(count('MedicalWebPage'), 1, `${route}: expected one MedicalWebPage`);
  }
  if (withVideo.has(route)) {
    assert.equal(count('VideoObject'), withVideo.get(route), `${route}: video count differs`);
  }
}
console.log(`[schema] checked initial HTML for ${routes.length} sitemap routes.`);
