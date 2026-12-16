import { test } from 'node:test';
import assert from 'node:assert/strict';

import blogSlugs from '../src/data/blogSlugs.cjs';
import { embedLiveBlogs, patchArticle, patchBlogList, patchLatest } from '../src/lib/liveBlogHtml.js';
import worker from '../src/worker.js';

const post = (slug, extra = {}) => ({
  slug, title: `New ${slug}`, excerpt: 'New summary', content: '<p>First</p><article>Nested</article><p>Costs $& and $1</p>',
  category: 'Fertility', image: `/assets/${slug}-new.webp`, date: '2026-12-15', updatedDate: '2026-12-16', readMins: 9, tags: ['IVF'], _remote: true, ...extra,
});

const articleHtml = '<html><head><title>Old</title></head><body><div id="root" data-prerendered-path="/a/"><main class="blog-article-shell"><article class="blog-article-card">' +
  '<div class="blog-article-hero"><img src="/old.webp"></div><div class="blog-article-body">' +
  '<div class="article-meta"><span><svg></svg> <!-- -->Old date</span><span><svg></svg> <!-- -->3<!-- --> min read</span></div>' +
  '<span class="blog-article-topic">Old</span><h1 class="article-title">Old title</h1>' +
  '<p class="article-reviewed">Published<!-- -->: <time datetime="2026-01-01">Old date</time></p><p class="blog-article-lede">Old summary</p>' +
  '<article class="wordpress-blog-content"><p>Old body</p><article>Old nested</article></article>' +
  '<aside class="article-author-box">Author</aside></div></article></main>' +
  '<aside class="blog-post-sidebar"><div class="blog-latest-list"><a>Old latest</a></div></aside></div></body></html>';

test('patchArticle: no old text or image is left, text with "$&" survives', () => {
  const html = patchArticle(articleHtml, post('a'));
  const main = html.slice(0, html.indexOf('blog-post-sidebar'));
  assert.doesNotMatch(main.slice(main.indexOf('<main')), /Old|old\.webp/);
  assert.ok(main.includes('<p>First</p><article>Nested</article><p>Costs $& and $1</p></article></div></article></main>'));
  assert.ok(patchArticle(articleHtml, post('a', { content: '<p>By Dr. Rajeev Agarwal</p>' })).includes('</article><aside class="article-author-box"'));
  assert.ok(main.includes('src="/assets/a-new.webp"'));
  assert.ok(main.includes('Last updated<!-- -->: <time datetime="2026-12-16">December 16, 2026</time>'));
});

test('patchArticle: a page without the article markup is returned unchanged', () => {
  assert.equal(patchArticle('<html>404</html>', post('a')), '<html>404</html>');
});

test('patchLatest: five newest posts, without the current one', () => {
  const html = patchLatest(articleHtml, ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((slug) => post(slug)), 'a');
  assert.deepEqual([...html.matchAll(/blog-latest-item" href="\/(\w)\/"/g)].map((m) => m[1]), ['b', 'c', 'd', 'e', 'f']);
});

test('patchBlogList: current posts replace their old cards and come first', () => {
  const card = (slug) => `<article class="blog-list-card"><a href="/${slug}/">Old ${slug}</a><svg>1</svg><svg>2</svg></article>`;
  const html = patchBlogList(`<main><div class="blog-feed-topline"><span>2<!-- --> articles</span></div>${card('x')}${card('a')}</main>`, [post('a'), post('b')]);
  assert.equal(html.match(/<article/g).length, 3);
  assert.ok(html.includes('<span>3<!-- --> articles'));
  assert.ok(!html.includes('Old a') && html.indexOf('New b') < html.indexOf('Old x'));
});

test('embedLiveBlogs: article HTML cannot close the script tag', () => {
  const html = embedLiveBlogs('<div id="root"></div>', { current: { content: '</script><b>$&' }, list: [] });
  assert.equal(html.match(/<\/script>/g).length, 1);
});

test('worker: an edited article is served in its current version; Supabase down serves the prerendered page', async (t) => {
  const slug = blogSlugs[0];
  const row = { id: 1, slug, title: 'Edited title', excerpt: 'Edited summary', content: '<p>Edited body</p>', cover_image: '/assets/edited.webp', published_at: '2026-12-14T18:30:00+00:00', updated_at: '2026-12-16T03:00:00+00:00' };
  const env = { ASSETS: { fetch: async () => new Response(articleHtml, { headers: { ETag: '"x"' } }) } };
  const get = async () => {
    const response = await worker.fetch(new Request(`https://drrajeevagarwal.co.in/${slug}/`), env, {});
    assert.equal(response.status, 200);
    return { response, html: await response.text() };
  };

  t.mock.method(globalThis, 'fetch', async () => { throw new Error('down'); });
  assert.ok((await get()).html.includes('Old body'));

  t.mock.method(globalThis, 'fetch', async () => Response.json([row]));
  const { response, html } = await get();
  assert.ok(html.includes('<p>Edited body</p>') && !html.includes('Old body'));
  assert.ok(html.includes('<title>Edited title | Dr. Rajeev Agarwal</title>'));
  assert.ok(html.includes('id="live-blogs"'));
  assert.equal(response.headers.get('etag'), null);
});
