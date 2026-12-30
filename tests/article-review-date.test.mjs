import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ARTICLE_REVIEW_DATES } from '../src/data/articleReviewDates.js';
import { remoteBlogs } from '../src/data/generated/remoteBlogs.js';
import { patchArticle } from '../src/lib/liveBlogHtml.js';
import { cleanBlogHtml, injectLastReviewedLine } from '../src/utils/blogPresentation.js';

const TARGET_SLUGS = [
  'pcos-and-pregnancy-preconception-india',
  'smoking-shisha-hookah-and-fertility-before-pregnancy',
  'vaccination-before-pregnancy-rubella-varicella-india',
  'amh-ovarian-reserve-what-your-number-means',
  'alcohol-before-pregnancy-evidence-for-both-partners',
  'weight-bmi-and-fertility-evidence-for-both-partners',
  'folic-acid-before-pregnancy-which-form-when-to-start',
];

test('ARTICLE_REVIEW_DATES contains exactly the 7 requested slugs, all unset (null)', () => {
  assert.deepEqual(Object.keys(ARTICLE_REVIEW_DATES).sort(), [...TARGET_SLUGS].sort());
  for (const slug of TARGET_SLUGS) {
    assert.equal(ARTICLE_REVIEW_DATES[slug], null, `${slug} must start null`);
  }
});

test('shows nothing until a review date is explicitly configured (never uses updatedDate)', () => {
  for (const slug of TARGET_SLUGS) {
    const blog = remoteBlogs.find((entry) => entry.slug === slug);
    assert.ok(blog, `expected ${slug} in remoteBlogs snapshot`);
    assert.ok(blog.updatedDate, `expected ${slug} to have updatedDate`);

    const cleaned = cleanBlogHtml(blog.content, { removeFirstImage: true, removeFirstParagraph: false });
    const rendered = injectLastReviewedLine(cleaned, slug);
    assert.equal(rendered, cleaned, `${slug} must be unchanged while review date is null`);
    assert.doesNotMatch(rendered, /article-last-reviewed|Last reviewed:/);
  }
});

test('inserts "Last reviewed: [date]" directly below top author line for all 7 articles when configured', () => {
  const configured = Object.fromEntries(TARGET_SLUGS.map((slug) => [slug, '2026-12-30']));
  const expectedLine = '<p class="article-last-reviewed">Last reviewed: <time datetime="2026-12-30">December 30, 2026</time></p>';

  for (const slug of TARGET_SLUGS) {
    const blog = remoteBlogs.find((entry) => entry.slug === slug);
    assert.ok(blog, `expected ${slug} in remoteBlogs snapshot`);

    const cleaned = cleanBlogHtml(blog.content, { removeFirstImage: true, removeFirstParagraph: false });
    const rendered = injectLastReviewedLine(cleaned, slug, configured);

    const tag = slug === 'weight-bmi-and-fertility-evidence-for-both-partners' ? 'h1' : 'p';
    const closingAuthor = `Renew Healthcare, Kolkata</strong></${tag}>`;
    assert.ok(
      rendered.includes(`${closingAuthor}${expectedLine}<p>`),
      `${slug} must render Last reviewed line immediately after closing </${tag}> author line`,
    );

    // Idempotent if called again on already-processed HTML.
    assert.equal(injectLastReviewedLine(rendered, slug, configured), rendered);
  }
});

test('supports plain text review dates with HTML escaping and ignores unconfigured slugs', () => {
  const html = '<p><strong>By Dr. Rajeev Agarwal | Gynaecologist &amp; Fertility Specialist | Renew Healthcare, Kolkata</strong></p><p>Body.</p>';

  assert.equal(
    injectLastReviewedLine(html, 'pcos-and-pregnancy-preconception-india', {
      'pcos-and-pregnancy-preconception-india': '30 Dec 2026 <test>',
    }),
    '<p><strong>By Dr. Rajeev Agarwal | Gynaecologist &amp; Fertility Specialist | Renew Healthcare, Kolkata</strong></p>' +
      '<p class="article-last-reviewed">Last reviewed: 30 Dec 2026 &lt;test&gt;</p><p>Body.</p>',
  );

  // Blank string shows nothing.
  assert.equal(
    injectLastReviewedLine(html, 'pcos-and-pregnancy-preconception-india', {
      'pcos-and-pregnancy-preconception-india': '   ',
    }),
    html,
  );

  // Unlisted slug shows nothing.
  assert.equal(
    injectLastReviewedLine(html, 'low-sperm-count-simple-diet-lifestyle-changes', {
      'pcos-and-pregnancy-preconception-india': '2026-12-30',
    }),
    html,
  );
});

test('patchArticle leaves live Supabase article body free of Last reviewed while dates are null', () => {
  const articleHtml = '<main class="blog-article-shell"><article class="blog-article-card">' +
    '<div class="blog-article-hero"><img src="/old.webp"></div><div class="blog-article-body">' +
    '<div class="article-meta"><span><svg></svg> <!-- -->Old date</span><span><svg></svg> <!-- -->3<!-- --> min read</span></div>' +
    '<span class="blog-article-topic">Old</span><h1 class="article-title">Old title</h1>' +
    '<p class="article-reviewed">Published<!-- -->: <time datetime="2026-01-01">Old date</time></p><p class="blog-article-lede">Old summary</p>' +
    '<article class="wordpress-blog-content"><p>Old body</p></article>' +
    '<aside class="article-author-box">Author</aside></div></article></main>' +
    '<aside class="blog-post-sidebar"></aside>';

  const blog = remoteBlogs.find((entry) => entry.slug === 'pcos-and-pregnancy-preconception-india');
  const patched = patchArticle(articleHtml, blog);
  assert.ok(patched.includes('By Dr. Rajeev Agarwal | Gynaecologist &amp; Fertility Specialist | Renew Healthcare, Kolkata'));
  assert.doesNotMatch(patched, /article-last-reviewed|Last reviewed:/);
});
