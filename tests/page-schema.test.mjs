import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { buildJsonLdGraph } = require('../src/utils/jsonLd.cjs');
const preconceptionFaqs = require('../src/data/preconceptionFaqs.json');
const preconceptionVideos = require('../src/data/preconceptionVideos.json');
const menopauseVideos = require('../src/data/menopauseVideos.json');

const nodes = (path, type) => buildJsonLdGraph(path).filter((n) => n['@type'] === type);

test('preconception initial schema contains its visible FAQ, videos and medical page', () => {
  const url = 'https://drrajeevagarwal.co.in/preconception';
  assert.equal(nodes('/preconception', 'MedicalWebPage')[0].url, url);
  assert.deepEqual(nodes('/preconception', 'FAQPage')[0].mainEntity.map((q) => q.name),
    preconceptionFaqs.map((faq) => faq.title));
  assert.deepEqual(nodes('/preconception', 'VideoObject').map((v) => v.embedUrl),
    preconceptionVideos.map((video) => `https://www.youtube.com/embed/${video.id}`));
});

test('visible FAQ and video collections have matching route schema', () => {
  for (const path of ['/', '/about-me', '/all-services', '/preconception-workshop',
    '/advanced-fertility-treatments', '/pcos-care']) {
    assert.equal(nodes(path, 'FAQPage').length, 1, path);
    assert.ok(nodes(path, 'FAQPage')[0].mainEntity.length > 0, path);
  }
  for (const path of ['/preconception-workshop', '/all-services', '/advanced-fertility-treatments']) {
    assert.equal(nodes(path, 'MedicalWebPage').length, 1, path);
  }
  assert.equal(nodes('/menopause-care', 'VideoObject').length, menopauseVideos.length);
  assert.equal(nodes('/menopause-care/hrt-hormone-therapy', 'VideoObject').length, 2);
  assert.equal(nodes('/menopause-care/articles-and-videos', 'VideoObject').length, menopauseVideos.length);
  assert.equal(nodes('/contact-us', 'FAQPage').length, 0);
});
