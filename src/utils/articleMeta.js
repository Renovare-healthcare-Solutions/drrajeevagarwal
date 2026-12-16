/**
 * Per-article SEO metadata (the entries of src/data/blogMeta.cjs).
 *
 * Shared by scripts/gen-seo-assets.mjs (every article, at build time) and
 * src/lib/liveBlogHtml.js (an article edited in the admin panel since the
 * deploy, at request time), so both produce the same title and description.
 */
import { ARTICLE_SEO_OVERRIDES } from '../data/articleSeoOverrides.js';
import { decodeHtml, getBlogCategory, getBlogImage, mentionsDrRajeevAgarwal, stripBlogHtml } from './blogPresentation.js';

// Google renders roughly 60 characters of a title. Appending the brand to an
// already-long headline just pushes the headline itself out of the SERP, so
// only short titles get the suffix.
const BRAND_SUFFIX = ' | Dr. Rajeev Agarwal';
const TITLE_SUFFIX_BUDGET = 45;
const DESC_TARGET = 155;

function metaTitle(rawTitle) {
  const title = decodeHtml(rawTitle || '').replace(/\s+/g, ' ').trim();
  return title.length <= TITLE_SUFFIX_BUDGET ? title + BRAND_SUFFIX : title;
}

/**
 * First real prose of the post, trimmed to a whole word near DESC_TARGET.
 * Falls back to the title so a post can never emit an empty description.
 */
function metaDescription(post) {
  const text = stripBlogHtml(post.content || '').replace(/\s+/g, ' ').trim();
  if (!text) return decodeHtml(post.title || '').trim();
  if (text.length <= DESC_TARGET) return text;

  const cut = text.slice(0, DESC_TARGET);
  // Prefer ending on a sentence; otherwise fall back to the last whole word.
  const sentenceEnd = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
  if (sentenceEnd > 80) return cut.slice(0, sentenceEnd + 1);
  return cut.replace(/\s+\S*$/, '') + '…';
}

export function buildArticleMeta(post, index = 0) {
  const override = ARTICLE_SEO_OVERRIDES[post.slug] || {};
  return {
    // SEO brief task 12: a supplied title/description replaces the generated one.
    title: override.title || metaTitle(post.title),
    // Kept separate from `title`: the Article schema wants the bare headline,
    // not the brand-suffixed <title> string.
    headline: decodeHtml(post.title || '').replace(/\s+/g, ' ').trim(),
    description: override.description || metaDescription(post),
    image: getBlogImage(post, index),
    category: getBlogCategory(post),
    date: post.date,
    doctorMentioned: mentionsDrRajeevAgarwal(post.content),
  };
}
