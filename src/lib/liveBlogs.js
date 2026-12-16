/**
 * Current admin-panel (Supabase) articles for the blog pages.
 *
 * The bundled posts are a snapshot from the last deploy, so showing them first
 * and swapping in the current version made edited articles flash their old text
 * and image. The first render now uses, in order: the posts already fetched in
 * this visit, or the ones src/worker.js embedded in the HTML. When there is
 * neither (a click through from another page), the blog pages wait for the
 * fetch instead of showing the old version; see hasCurrentBlogs().
 */
import { supabaseBlogToLocal } from '../utils/remoteBlogRow.js';
import { LIVE_BLOGS_ID } from './liveBlogHtml.js';
import { listPublishedBlogs } from './supabaseBlogAdmin.js';

const REFRESH_MS = 60 * 1000;
// Never keep a visitor waiting longer than this; the bundled posts show then.
const MAX_WAIT_MS = 4000;

let fetched = null;
let fetchedAt = 0;
let pending = null;
let embedded;

function readEmbedded() {
  if (embedded !== undefined) return embedded;
  if (typeof document === 'undefined') return null;
  try {
    embedded = JSON.parse(document.getElementById(LIVE_BLOGS_ID)?.textContent || 'null');
  } catch {
    embedded = null;
  }
  return embedded;
}

/** Published posts from Supabase; [] when it fails or takes too long. */
export function loadLiveBlogs() {
  if (fetched && Date.now() - fetchedAt < REFRESH_MS) return Promise.resolve(fetched);
  pending ||= listPublishedBlogs().then((posts) => {
    if (posts.length) {
      fetched = posts;
      fetchedAt = Date.now();
    }
    return posts;
  }).finally(() => { pending = null; });
  const timeout = new Promise((resolve) => { setTimeout(resolve, MAX_WAIT_MS, fetched || []); });
  return Promise.race([pending, timeout]);
}

/** `bundled` with the current version of every post known so far on top. */
export function withCurrentBlogs(bundled) {
  let current = fetched;
  if (!current) {
    const data = readEmbedded();
    if (!data) return bundled;
    const bySlug = new Map(bundled.map((post) => [post.slug, post]));
    // List rows carry no article body, so the bundled one stands in until the fetch.
    current = data.list.map((row) => supabaseBlogToLocal(
      row.slug === data.current?.slug ? data.current : { ...row, content: bySlug.get(row.slug)?.content },
    ));
    if (data.current && !data.list.some((row) => row.slug === data.current.slug)) {
      current.unshift(supabaseBlogToLocal(data.current));
    }
  }
  const live = new Set(current.map((post) => post.slug));
  return [...current, ...bundled.filter((post) => !live.has(post.slug))];
}

/**
 * Whether the page at `path` can render now without risking an old version:
 * posts were fetched, or this is the page the server sent. Always true while
 * prerendering.
 */
export function hasCurrentBlogs(path) {
  if (typeof document === 'undefined' || fetched) return true;
  const clean = (value) => String(value || '').replace(/^\/+|\/+$/g, '');
  const prerendered = document.getElementById('root')?.dataset.prerenderedPath;
  return (Boolean(prerendered) && clean(prerendered) === clean(path)) || readEmbedded()?.current?.slug === clean(path);
}
