import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CalendarDays, ArrowLeft, Clock, Tags, PhoneCall } from 'lucide-react';
import { blogsData as initialBlogs } from '../data/blogs_data';
import { liveBlogUpdates } from '../data/live_blog_updates';
import useSeo from '../utils/useSeo';
import { getMetaForPath, getBlogPostMeta } from '../utils/seoMeta';
import { buildBlogPresentation, cleanBlogHtml, injectLastReviewedLine } from '../utils/blogPresentation';
import { hasCurrentBlogs, loadLiveBlogs, withCurrentBlogs } from '../lib/liveBlogs';
import BlogImage from '../components/BlogImage';
import NotFound from './NotFound';
import { articlePath } from '../utils/blogRoutes';

// In public/ rather than imported: src/lib/liveBlogHtml.js writes the same
// author box in the Worker, which cannot know a content-hashed file name.
const authorPhoto = '/assets/dr-rajeev-author.webp';

function uniqueBlogs(list) {
  const seen = new Set();
  return list.filter((blog) => {
    if (seen.has(blog.slug)) return false;
    seen.add(blog.slug);
    return true;
  });
}

function readFallbackBlogs() {
  try {
    const savedBlogs = JSON.parse(localStorage.getItem('blogsList') || '[]');
    return savedBlogs.length > 0 ? savedBlogs : initialBlogs;
  } catch {
    return initialBlogs;
  }
}

// Seed state from the bundled posts so the article is present on the very first
// render. Without this the page renders null until the Supabase fetch resolves,
// which left prerendered blog pages (scripts/prerender.mjs) empty and gave
// crawlers nothing to read. localStorage is deliberately excluded — it differs
// per browser and would desync hydration; the effect below still merges it in.
const STATIC_BLOGS = uniqueBlogs([...liveBlogUpdates, ...initialBlogs]);

export default function BlogPost() {
  const { slug } = useParams();
  const [blogs, setBlogs] = useState(() => withCurrentBlogs(STATIC_BLOGS));
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadBlogs() {
      const fallback = readFallbackBlogs();
      const remoteBlogs = await loadLiveBlogs();

      if (active) {
        // A failed fetch must not put the bundled version back.
        const bundled = uniqueBlogs([...liveBlogUpdates, ...fallback]);
        setBlogs(remoteBlogs.length ? uniqueBlogs([...remoteBlogs, ...bundled]) : withCurrentBlogs(bundled));
        setLoaded(true);
      }
    }

    loadBlogs();

    return () => {
      active = false;
    };
  }, []);

  const blogItems = useMemo(
    () => blogs.map((item, index) => buildBlogPresentation(item, index)),
    [blogs]
  );

  const cleanSlug = slug ? slug.trim().replace(/\/$/, '') : '';
  const blog = blogItems.find((item) => item.slug === cleanSlug);
  const latestArticles = blogItems.filter((item) => item.slug !== cleanSlug).slice(0, 5);
  const popularTags = Array.from(new Set((blogItems.flatMap((item) => item.tags)))).slice(0, 10);
  const blogSeo = blog
    ? getBlogPostMeta(blog.slug, blog.title, blog.excerpt, blog.image)
    : getMetaForPath('/blog');
  useSeo(blogSeo);

  const articleHtml = blog
    ? injectLastReviewedLine(
      cleanBlogHtml(blog.content, { removeFirstImage: true, removeFirstParagraph: !blog._remote }),
      blog.slug,
    )
    : '';

  // Unknown slug. This route is shared with the service pages (RootSlugPage in
  // App.jsx), so a URL that is neither a service nor an article gets the site's
  // normal 404 page rather than an article-specific apology.
  if (loaded && !blog) {
    return <NotFound />;
  }

  // Reached by a click from another page before the current posts have loaded:
  // wait for them rather than flash the version bundled at the last deploy.
  if (!blog || (!loaded && !hasCurrentBlogs(cleanSlug))) {
    return <div className="inner-page blog-post-page" style={{ minHeight: '100vh' }} aria-busy="true" />;
  }

  return (
    <div className="inner-page blog-post-page">
      <div className="ra-container blog-post-layout">
        <main className="blog-article-shell">
          <Link to="/blog" className="article-back"><ArrowLeft size={16} /> Back to Articles</Link>

          <article className="blog-article-card">
            <div className="blog-article-hero">
              <BlogImage src={blog.image} alt={blog.title} fitMode={blog.imageFit} />
            </div>

            <div className="blog-article-body">
              <div className="article-meta">
                <span><CalendarDays size={15} /> {blog.displayDate}</span>
                <span><Clock size={15} /> {blog.readingTime} min read</span>
              </div>
              <span className="blog-article-topic">{blog.category}</span>
              <h1 className="article-title">{blog.title}</h1>
              <p className="article-reviewed">
                {blog.articleDateLabel}: <time dateTime={blog.articleDate}>{blog.displayDate}</time>
              </p>
              <p className="blog-article-lede">{blog.excerpt}</p>
              <div className="article-divider" />
              <article className="wordpress-blog-content" dangerouslySetInnerHTML={{ __html: articleHtml }} />
              {blog.doctorMentioned && <aside className="article-author-box" aria-label="About the author">
                <img src={authorPhoto} alt="Dr. Rajeev Agarwal" width="96" height="96" loading="lazy" decoding="async" />
                <div>
                  <p className="article-author-text">
                    By <Link to="/about-me" className="article-author-name">Dr. Rajeev Agarwal</Link>, MBBS, MD (Obstetrics &amp; Gynaecology), Fertility Specialist and Laparoscopic Surgeon, Kolkata | WBMC Reg. No. WBMC52540
                  </p>
                </div>
              </aside>}
            </div>
          </article>
        </main>

        <aside className="blog-post-sidebar" aria-label="Related blog content">
          <div className="blog-sidebar-card blog-cta-card">
            <h2>Need personal guidance?</h2>
            <p>Book a consultation for fertility, preconception, pregnancy, or women's health concerns.</p>
            <Link to="/book-an-appointment" className="ra-btn ra-btn-primary">
              <PhoneCall size={17} />
              Book Appointment
            </Link>
          </div>

          <div className="blog-sidebar-card">
            <h2>Latest Articles</h2>
            <div className="blog-latest-list">
              {latestArticles.map((item) => (
                <Link to={articlePath(item.slug)} key={item.slug} className="blog-latest-item">
                  <BlogImage src={item.image} alt="" loading="lazy" fitMode={item.imageFit} />
                  <span>
                    <small>{item.displayDate}</small>
                    {item.title}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="blog-sidebar-card">
            <h2><Tags size={19} /> Popular Topics</h2>
            <div className="blog-tag-cloud">
              {popularTags.map((tag) => (
                <Link to={`/blog?tag=${encodeURIComponent(tag)}`} key={tag}>{tag}</Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
