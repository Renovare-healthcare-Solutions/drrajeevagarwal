import { test } from 'node:test';
import assert from 'node:assert/strict';

import blogSlugs from '../src/data/blogSlugs.cjs';
import { SECURITY_HEADERS, STATIC_EXT_FOR_TEST, articleSlashRedirect, mergeSitemap, httpsRedirect, landingPageRedirect, legacyWordPressResponse, retiredParamRedirect, trailingSlashRedirect, withSecurityHeaders, wwwRedirect } from '../src/worker.js';

const url = (href) => new URL(href);

test('wwwRedirect: www host answers 301 to the apex origin, path and query kept', () => {
  const response = wwwRedirect(url('https://www.drrajeevagarwal.co.in/about-me?x=1'));
  assert.ok(response, 'expected a Response');
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), 'https://drrajeevagarwal.co.in/about-me?x=1');
});

test('wwwRedirect: apex host is left alone', () => {
  assert.equal(wwwRedirect(url('https://drrajeevagarwal.co.in/about-me?x=1')), null);
});

test('trailingSlashRedirect: non-article "/x/" answers 301 to "/x"', () => {
  const response = trailingSlashRedirect(url('https://drrajeevagarwal.co.in/all-services/'));
  assert.ok(response, 'expected a Response');
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), 'https://drrajeevagarwal.co.in/all-services');
});

test('trailingSlashRedirect: the homepage is left alone', () => {
  assert.equal(trailingSlashRedirect(url('https://drrajeevagarwal.co.in/')), null);
});

test('trailingSlashRedirect: article URLs keep their trailing slash', () => {
  const slug = blogSlugs[0];
  assert.ok(slug, 'blogSlugs.cjs must list at least one article');
  assert.equal(trailingSlashRedirect(url(`https://drrajeevagarwal.co.in/${slug}/`)), null);
});

test('trailingSlashRedirect: slash-less paths are left alone', () => {
  assert.equal(trailingSlashRedirect(url('https://drrajeevagarwal.co.in/about-me')), null);
});

test('legacyWordPressResponse: the removed /doctors pages answer 410 Gone', () => {
  for (const pathname of ['/doctors', '/doctors/', '/doctors/dr-emily-walker']) {
    const response = legacyWordPressResponse(url(`https://drrajeevagarwal.co.in${pathname}`));
    assert.ok(response, `expected a Response for ${pathname}`);
    assert.equal(response.status, 410, pathname);
  }
});

test('legacyWordPressResponse: a live page is not a legacy path', () => {
  assert.equal(legacyWordPressResponse(url('https://drrajeevagarwal.co.in/about-me')), null);
});

test('httpsRedirect: plain http on the production host answers 301 to https, path and query kept', () => {
  const response = httpsRedirect(url('http://drrajeevagarwal.co.in/about-me?x=1'));
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), 'https://drrajeevagarwal.co.in/about-me?x=1');
});

test('httpsRedirect: https and local hosts are left alone', () => {
  assert.equal(httpsRedirect(url('https://drrajeevagarwal.co.in/about-me')), null);
  assert.equal(httpsRedirect(url('http://localhost:8787/about-me')), null);
});

test('withSecurityHeaders: every header set on https production responses, including redirects', () => {
  const secured = withSecurityHeaders(Response.redirect('https://drrajeevagarwal.co.in/', 301), url('https://drrajeevagarwal.co.in/x'));
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) assert.equal(secured.headers.get(name), value, name);
  assert.equal(secured.status, 301);
});

test('withSecurityHeaders: no HSTS on http or local responses; existing headers are not overwritten', () => {
  const local = withSecurityHeaders(new Response('ok', { headers: { 'X-Frame-Options': 'DENY' } }), url('http://localhost:8787/'));
  assert.equal(local.headers.get('strict-transport-security'), null);
  assert.equal(local.headers.get('x-frame-options'), 'DENY');
  assert.equal(local.headers.get('x-content-type-options'), 'nosniff');
});

test('legacy: /learn-with-dr-rajeev-agarwal (any form) answers 301 to /courses', () => {
  for (const path of ['/learn-with-dr-rajeev-agarwal', '/learn-with-dr-rajeev-agarwal/', '/learn-with-dr-rajeev-agarwal/x']) {
    const response = legacyWordPressResponse(url(`https://drrajeevagarwal.co.in${path}`));
    assert.equal(response.status, 301, path);
    assert.equal(response.headers.get('location'), 'https://drrajeevagarwal.co.in/courses', path);
  }
});

test('SEO brief task 9: retired articles 301 in one hop from every form, including /blog/', async () => {
  const { RETIRED_ARTICLE_REDIRECTS } = await import('../src/data/retiredArticles.js');
  assert.equal(Object.keys(RETIRED_ARTICLE_REDIRECTS).length, 20);
  for (const [slug, to] of Object.entries(RETIRED_ARTICLE_REDIRECTS)) {
    const expected = to.startsWith('http') ? to : `https://drrajeevagarwal.co.in${to}`;
    for (const path of [`/${slug}`, `/${slug}/`, `/blog/${slug}`, `/blog/${slug}/`]) {
      const response = legacyWordPressResponse(url(`https://drrajeevagarwal.co.in${path}`));
      assert.equal(response?.status, 301, path);
      assert.equal(response.headers.get('location'), expected, path);
    }
  }
});

test('SEO brief task 7: deleted pages answer 410 with or without the slash', () => {
  for (const path of ['/elementor-10995', '/elementor-10995/', '/courses-page-copy', '/courses-page-copy/']) {
    assert.equal(legacyWordPressResponse(url(`https://drrajeevagarwal.co.in${path}`))?.status, 410, path);
  }
});

test('SEO brief task 1: /blog/<slug> lands on /<slug>/ and the listing is not redirected', () => {
  const response = legacyWordPressResponse(url('https://drrajeevagarwal.co.in/blog/ovulation-pain-normal-or-problem'));
  assert.equal(response.headers.get('location'), 'https://drrajeevagarwal.co.in/ovulation-pain-normal-or-problem/');
  assert.equal(legacyWordPressResponse(url('https://drrajeevagarwal.co.in/blog')), null);
});

test('SEO brief task 9: retired-article links in post bodies point at their replacement', async () => {
  const { cleanBlogHtml } = await import('../src/utils/blogPresentation.js');
  const html = cleanBlogHtml('<a href="/when-to-seek-medical-advice-for-fertility-a-guide-for-couples-trying-to-conceive/">see</a>');
  assert.equal(html, '<a href="/when-to-see-fertility-specialist-trying-to-conceive/">see</a>');
});

test('29 Oct checklist: the four tube and endometriosis articles are retired to their 18 Oct destinations', async () => {
  const { RETIRED_ARTICLE_REDIRECTS, isRetiredArticle } = await import('../src/data/retiredArticles.js');
  const expected = {
    'trying-to-conceive-check-your-fallopian-tubes-for-blockages': '/blocked-fallopian-tubes-causes-treatment-options/',
    'unveiling-endometriosis-understanding-symptoms-diagnosis-and-treatment': '/faqs-about-endometriosis/',
    'treatment-strategies-for-endometriosis': '/faqs-about-endometriosis/',
    'everything-you-need-to-know-about-endometriosis-and-fertility': '/faqs-about-endometriosis/',
  };
  for (const [slug, to] of Object.entries(expected)) {
    assert.equal(isRetiredArticle(slug), true, slug);
    assert.equal(RETIRED_ARTICLE_REDIRECTS[slug], to, slug);
  }
});

test('articleSlashRedirect: bare article "/<slug>" answers 301 to "/<slug>/", query kept', () => {
  const slug = blogSlugs[0];
  const response = articleSlashRedirect(url(`https://drrajeevagarwal.co.in/${slug}?utm_source=ig`));
  assert.ok(response, 'expected a Response');
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), `https://drrajeevagarwal.co.in/${slug}/?utm_source=ig`);
});

test('articleSlashRedirect: slash form, non-article pages and the homepage are left alone', () => {
  assert.equal(articleSlashRedirect(url(`https://drrajeevagarwal.co.in/${blogSlugs[0]}/`)), null);
  assert.equal(articleSlashRedirect(url('https://drrajeevagarwal.co.in/about-me')), null);
  assert.equal(articleSlashRedirect(url('https://drrajeevagarwal.co.in/')), null);
});

test('retiredParamRedirect: __site_version is stripped with a 301, other parameters kept', () => {
  const response = retiredParamRedirect(url('https://drrajeevagarwal.co.in/preconception?__site_version=1785754572519&utm_source=ig'));
  assert.ok(response, 'expected a Response');
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), 'https://drrajeevagarwal.co.in/preconception?utm_source=ig');
  assert.equal(
    retiredParamRedirect(url('https://drrajeevagarwal.co.in/?__site_version=1')).headers.get('location'),
    'https://drrajeevagarwal.co.in/',
  );
});

test('retiredParamRedirect: URLs without the parameter are left alone', () => {
  assert.equal(retiredParamRedirect(url('https://drrajeevagarwal.co.in/blog?tag=PCOS')), null);
});

test('landingPageRedirect: /new-offer/<id> answers 301 to the renewhealthcare.in homepage, query kept', () => {
  const response = landingPageRedirect(url('https://drrajeevagarwal.co.in/new-offer/9034dfe6-ca86-4838-87f7-baf02f26469a?utm_source=ig&utm_medium=paid'));
  assert.ok(response, 'expected a Response');
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), 'https://renewhealthcare.in/?utm_source=ig&utm_medium=paid');
  assert.equal(landingPageRedirect(url('https://drrajeevagarwal.co.in/new-offer')).headers.get('location'), 'https://renewhealthcare.in/');
  assert.equal(landingPageRedirect(url('https://drrajeevagarwal.co.in/new-offer/')).status, 301);
});

test('landingPageRedirect: other pages are left alone', () => {
  assert.equal(landingPageRedirect(url('https://drrajeevagarwal.co.in/preconception-workshop')), null);
  assert.equal(landingPageRedirect(url('https://drrajeevagarwal.co.in/new-offers-guide/')), null);
  assert.equal(landingPageRedirect(url('https://drrajeevagarwal.co.in/')), null);
});

test('sitemap: admin posts published after the deploy are appended; listed and retired slugs are not', () => {
  const base = '<urlset>\n  <url>\n    <loc>https://drrajeevagarwal.co.in/already-listed/</loc>\n  </url>\n</urlset>\n';
  const xml = mergeSitemap(base, [
    { slug: 'already-listed', published_at: '2026-12-01T18:30:00+00:00' },
    { slug: 'brand-new-post', published_at: '2026-12-13T18:30:00+00:00' },
    { slug: 'pcos-and-pregnancy-preconception', published_at: '2026-07-24T18:30:00+00:00' },
  ]);
  assert.equal(xml.match(/already-listed/g).length, 1);
  assert.match(xml, /<loc>https:\/\/drrajeevagarwal\.co\.in\/brand-new-post\/<\/loc>\n    <lastmod>2026-12-14<\/lastmod>/);
  assert.doesNotMatch(xml, /pcos-and-pregnancy-preconception\//);
  assert.ok(xml.trimEnd().endsWith('</urlset>'));
  assert.equal(mergeSitemap(base, []), base);
});

test('static assets: the preconception guide PDF bypasses the HTML path', () => {
  assert.ok(STATIC_EXT_FOR_TEST.test('/assets/Zero_Trimester_Couples_Guide-BYoTTlXB.pdf'));
});
