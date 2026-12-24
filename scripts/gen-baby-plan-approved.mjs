import { readFileSync, writeFileSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';

const root = fileURLToPath(new URL('../', import.meta.url));
try { loadEnvFile(join(root, '.env')); } catch (error) { if (error.code !== 'ENOENT') throw error; }
const source = join(root, 'your-2027-baby-plan.html (FINAL v2, anonymous answers, 24 Dec 2026)');
const html = readFileSync(source, 'utf8');
const head = html.match(/<head>([\s\S]*?)<\/head>/i)?.[1];
if (!head || !html.includes('AGENCY_SIGNUP_ENDPOINT') || !html.includes('AGENCY_ANON_ENDPOINT')) {
  throw new Error('Approved Baby Plan HTML is missing its head or endpoint placeholders');
}
const approvedHead = head
  .replace(/<style>[\s\S]*?<\/style>/i, '')
  .replace(/<meta charset=[^>]+>/i, '')
  .replace(/<meta name="viewport"[^>]+>/i, '')
  .trim();
writeFileSync(join(root, 'src/data/babyPlanApprovedHead.cjs'), `module.exports = ${JSON.stringify(approvedHead)};\n`);
const originalCss = head.match(/<style>([\s\S]*?)<\/style>/i)?.[1];
const body = html.match(/<main>([\s\S]*?)<\/main>\s*(<footer>[\s\S]*?<\/footer>)/i);
const script = html.match(/<script>\s*([\s\S]*?)<\/script>\s*<\/body>/i)?.[1];
if (!originalCss || !body || !script) throw new Error('Approved Baby Plan body, CSS, or script is missing');
const css = postcss.parse(originalCss);
css.walkRules((rule) => {
  const selectors = rule.selector.split(/,(?![^()]*\))/);
  rule.selector = selectors.map((selector) => {
    const s = selector.trim();
    if (s === ':root' || s === 'body') return '.baby-plan-2027';
    if (s.startsWith('body.')) return s.replace(/^body(\.[^ ]+)/, 'body$1 .baby-plan-2027');
    return `.baby-plan-2027 ${s}`;
  }).join(',');
});
const title = head.match(/<title>([^<]+)<\/title>/i)?.[1];
// The source remains untouched. Only the two approved endpoint placeholders
// may be substituted in the generated interaction script.
const signup = process.env.BABY_PLAN_SIGNUP_URL || 'AGENCY_SIGNUP_ENDPOINT';
const anon = process.env.BABY_PLAN_ANON_URL || 'AGENCY_ANON_ENDPOINT';
if (signup !== 'AGENCY_SIGNUP_ENDPOINT' && !/^https:\/\/(?:script\.google\.com\/macros\/s\/|hook\.us2\.make\.com\/)/.test(signup)) throw new Error('Invalid sign-up web-app URL');
if (anon !== 'AGENCY_ANON_ENDPOINT' && !/^https:\/\/(?:script\.google\.com\/macros\/s\/|hook\.us2\.make\.com\/)/.test(anon)) throw new Error('Invalid anonymous web-app URL');
const configuredScript = script.replace('AGENCY_SIGNUP_ENDPOINT', signup).replace('AGENCY_ANON_ENDPOINT', anon);
writeFileSync(join(root, 'src/data/babyPlanApproved.js'), `export default ${JSON.stringify({ title, css: css.toString(), body: body[1] + body[2], script: configuredScript })};\n`);
