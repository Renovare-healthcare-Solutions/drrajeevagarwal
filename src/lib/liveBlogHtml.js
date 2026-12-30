/**
 * Puts the current admin-panel (Supabase) content into a prerendered page.
 *
 * Pages are prerendered at deploy time. When an article was edited afterwards,
 * visitors saw the old text and image until the browser had fetched the new
 * version and swapped it in. src/worker.js runs these functions on /blog and
 * on article pages, so the HTML it sends is already the current version, and
 * adds the same data as JSON (LIVE_BLOGS_ID) for src/lib/liveBlogs.js, so the
 * browser starts from it too.
 *
 * The markup mirrors src/pages/BlogPost.jsx and src/pages/BlogList.jsx. A part
 * that cannot be found is left as it was prerendered. Replacements are always
 * passed as functions: article text may contain "$&"-style sequences.
 */
import { buildBlogPresentation, cleanBlogHtml, injectLastReviewedLine } from '../utils/blogPresentation.js';

export const LIVE_BLOGS_ID = 'live-blogs';

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' };
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ESCAPES[char]);

// Mirrors src/components/BlogImage.jsx.
function imageTag({ src, alt, lazy, fit }) {
  const background = `linear-gradient(rgba(238, 242, 248, 0.32), rgba(238, 242, 248, 0.32)), url(${JSON.stringify(src)})`;
  return `<img alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ''} src="${esc(src)}" data-fit="${esc(fit)}" ` +
    `style="background-image:${esc(background)};background-size:cover;background-position:center">`;
}

// Mirrors the author box in src/pages/BlogPost.jsx, shown when the article
// mentions Dr. Agarwal — which an edit can change.
const AUTHOR_BOX = '<aside class="article-author-box" aria-label="About the author">' +
  '<img src="/assets/dr-rajeev-author.webp" alt="Dr. Rajeev Agarwal" width="96" height="96" loading="lazy" decoding="async">' +
  '<div><p class="article-author-text">By <a class="article-author-name" href="/about-me" data-discover="true">Dr. Rajeev Agarwal</a>, ' +
  'MBBS, MD (Obstetrics &amp; Gynaecology), Fertility Specialist and Laparoscopic Surgeon, Kolkata | WBMC Reg. No. WBMC52540</p></div></aside>';

function replaceBetween(html, open, close, inner) {
  const start = html.indexOf(open);
  if (start < 0) return html;
  const from = start + open.length;
  const end = html.indexOf(close, from);
  return end < 0 ? html : html.slice(0, from) + inner + html.slice(end);
}

/** The article itself: image, date, title, summary and body. */
export function patchArticle(html, post) {
  const start = html.indexOf('<main class="blog-article-shell">');
  const end = html.indexOf('<aside class="blog-post-sidebar"', start);
  if (start < 0 || end < 0) return html;

  const blog = buildBlogPresentation(post);
  let main = html.slice(start, end);

  // Body first, located from the end: article HTML may itself contain
  // </article>, so the closing tag is the last one before what follows it.
  const bodyOpen = '<article class="wordpress-blog-content">';
  const bodyStart = main.indexOf(bodyOpen);
  const authorBox = main.lastIndexOf('<aside class="article-author-box"');
  const cardEnd = main.lastIndexOf('</article>');
  const bodyEnd = main.lastIndexOf('</article>', (authorBox > bodyStart ? authorBox : cardEnd) - 1);
  if (bodyStart < 0 || bodyEnd < bodyStart) return html;
  main = main.slice(0, bodyStart + bodyOpen.length) +
    injectLastReviewedLine(
      cleanBlogHtml(post.content, { removeFirstImage: true, removeFirstParagraph: false }),
      blog.slug,
    ) +
    '</article>' + (blog.doctorMentioned ? AUTHOR_BOX : '') + '</div></article></main>';

  main = replaceBetween(main, '<div class="blog-article-hero">', '</div>', imageTag({ src: blog.image, alt: blog.title, fit: blog.imageFit }));
  main = main.replace(/(<div class="article-meta"><span><svg[\s\S]*?<\/svg> (?:<!-- -->)?)[^<]*(<\/span><span><svg[\s\S]*?<\/svg> (?:<!-- -->)?)[^<]*/,
    (_, before, between) => `${before}${esc(blog.displayDate)}${between}${esc(blog.readingTime)}`);
  main = replaceBetween(main, '<span class="blog-article-topic">', '</span>', esc(blog.category));
  main = replaceBetween(main, '<h1 class="article-title">', '</h1>', esc(blog.title));
  main = replaceBetween(main, '<p class="article-reviewed">', '</p>',
    `${esc(blog.articleDateLabel)}<!-- -->: <time datetime="${esc(blog.articleDate)}">${esc(blog.displayDate)}</time>`);
  main = replaceBetween(main, '<p class="blog-article-lede">', '</p>', esc(blog.excerpt));

  return html.slice(0, start) + main + html.slice(end);
}

/** "Latest Articles" in the article sidebar: the five newest other posts. */
export function patchLatest(html, posts, currentSlug) {
  const latest = posts.filter((post) => post.slug !== currentSlug).slice(0, 5);
  if (latest.length < 5) return html;
  const items = latest.map((post, index) => {
    const blog = buildBlogPresentation(post, index);
    return `<a class="blog-latest-item" href="/${esc(blog.slug)}/" data-discover="true">` +
      `${imageTag({ src: blog.image, alt: '', lazy: true, fit: blog.imageFit })}<span><small>${esc(blog.displayDate)}</small>${esc(blog.title)}</span></a>`;
  });
  return replaceBetween(html, '<div class="blog-latest-list">', '</div>', items.join(''));
}

/** /blog: current cards first, then the prerendered cards of all other posts. */
export function patchBlogList(html, posts) {
  const cards = html.match(/<article class="blog-list-card">[\s\S]*?<\/article>/g);
  if (!cards || !posts.length) return html;

  // The two icons come from a prerendered card, so they always match the build.
  const icons = cards[0].match(/<svg[\s\S]*?<\/svg>/g) || [];
  const live = new Set(posts.map((post) => post.slug));
  const fresh = posts.map((post, index) => {
    const blog = buildBlogPresentation(post, index);
    const href = `href="/${esc(blog.slug)}/" data-discover="true"`;
    return '<article class="blog-list-card">' +
      `<a class="blog-list-image" aria-label="${esc(blog.title)}" ${href}>${imageTag({ src: blog.image, alt: blog.title, lazy: true, fit: blog.imageFit })}</a>` +
      `<div class="blog-list-body"><span class="blog-list-badge">${esc(blog.category)}</span>` +
      `<a class="blog-list-title" ${href}>${esc(blog.title)}</a><p>${esc(blog.excerpt)}</p>` +
      `<div class="blog-list-meta"><span>${icons[0] || ''} <!-- -->${esc(blog.displayDate)}</span><span>${esc(blog.readingTime)}<!-- --> min read</span></div>` +
      `<div class="blog-list-footer"><a class="blog-read-link" ${href}>Read More ${icons[1] || ''}</a></div></div></article>`;
  });
  const rest = cards.filter((card) => !live.has(card.match(/href="\/([^"/]+)\/?"/)?.[1]));

  const start = html.indexOf(cards[0]);
  const last = cards[cards.length - 1];
  const end = html.lastIndexOf(last) + last.length;
  return (html.slice(0, start) + [...fresh, ...rest].join('') + html.slice(end))
    .replace(/(<div class="blog-feed-topline"><span>)\d+/, (_, open) => `${open}${fresh.length + rest.length}`);
}

/** The same data as JSON, for the browser's first render. */
export function embedLiveBlogs(html, { current = null, list = [] }) {
  const json = JSON.stringify({ current, list }).replace(/</g, '\\u003c');
  return html.replace('<div id="root"', () => `<script type="application/json" id="${LIVE_BLOGS_ID}">${json}</script><div id="root"`);
}
