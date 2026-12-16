/**
 * Supabase `blogs` row → the post shape every blog page renders.
 * Shared by the browser (src/lib/supabaseBlogAdmin.js) and the Worker
 * (src/lib/liveBlogHtml.js) so both render the same thing from the same row.
 */

// Calendar date in IST. The admin form saves the chosen day as local (IST)
// midnight, i.e. 18:30Z the day before, so slicing the UTC string showed every
// admin post one day early and each re-save moved it back another day.
// Mirrors istDate() in scripts/sync-remote-blogs.mjs.
function dateOnly(value) {
  if (!value) return '';
  const t = Date.parse(value);
  if (Number.isNaN(t) || !/T/.test(String(value))) return String(value).slice(0, 10);
  return new Date(t + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function supabaseBlogToLocal(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    date: dateOnly(row.published_at || row.created_at),
    updatedDate: row.updated_at ? dateOnly(row.updated_at) : null,
    content: row.content || '',
    excerpt: row.excerpt || '',
    category: row.category || 'Fertility Care',
    image: row.cover_image || '',
    readMins: row.read_mins || 2,
    tags: row.tags || [],
    published: row.published,
    isFeatured: Boolean(row.is_featured),
    _remote: true,
  };
}
