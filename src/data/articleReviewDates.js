/**
 * Per-article "Last reviewed" dates rendered directly below the top author line
 * of selected articles.
 *
 * Leave an entry as `null` (or empty string) to show nothing.
 * Never falls back to `updatedDate` or `date` — only dates explicitly entered
 * here are rendered.
 *
 * Accepted values:
 * - ISO calendar date string, e.g. '2026-12-30' (formatted as "December 30, 2026"
 *   inside a semantic <time datetime="2026-12-30"> element)
 * - Plain display string, e.g. '30 Dec 2026' (rendered verbatim, HTML-escaped)
 */
export const ARTICLE_REVIEW_DATES = {
  'pcos-and-pregnancy-preconception-india': null,
  'smoking-shisha-hookah-and-fertility-before-pregnancy': null,
  'vaccination-before-pregnancy-rubella-varicella-india': null,
  'amh-ovarian-reserve-what-your-number-means': null,
  'alcohol-before-pregnancy-evidence-for-both-partners': null,
  'weight-bmi-and-fertility-evidence-for-both-partners': null,
  'folic-acid-before-pregnancy-which-form-when-to-start': null,
};
