const approvedHead = require('../data/babyPlanApprovedHead.cjs');

function withBabyPlanHead(html) {
  if (html.includes('<title>Your 2027 Baby Plan: Preconception Plan') && html.includes('"@type": "FAQPage"')) return html;
  return html.replace(/<title>[^<]*<\/title>/, '')
    .replace(/[ \t]*<meta[^>]*\sname=["']description["'][^>]*>\s*/gi, '')
    .replace(/[ \t]*<link[^>]*\srel=["']canonical["'][^>]*>\s*/gi, '')
    .replace(/[ \t]*<meta[^>]*\sproperty=["']og:[^"']*["'][^>]*>\s*/gi, '')
    .replace(/[ \t]*<meta[^>]*\sname=["']twitter:[^"']*["'][^>]*>\s*/gi, '')
    .replace(/[ \t]*<script[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>\s*/gi, '')
    .replace('</head>', `${approvedHead}\n</head>`);
}

module.exports = { withBabyPlanHead };
