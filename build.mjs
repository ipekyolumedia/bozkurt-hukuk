// Siteyi dist/ klasörüne kurar. Bağımlılık yoktur: node build.mjs
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const A = JSON.parse(fs.readFileSync('ayar.json', 'utf8'));
const BASE = process.env.SITE_BASE || A.base, ORIGIN = A.origin;
const site = JSON.parse(fs.readFileSync('icerik/site.json', 'utf8'));
const rd = f => fs.readFileSync('kaynak/' + f, 'utf8');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = (u, fb = '#') => { const s = String(u || '').trim(); return /^(https?:\/\/|tel:\+?[0-9 ]+$)/i.test(s) ? s : fb; };
const img = (u, fb) => { const s = String(u || '').trim() || fb; return /^https?:\/\//i.test(s) ? s : BASE + (/^\/(?!\/)/.test(s) ? s : fb).slice(1); };

const out = (f, s) => { fs.mkdirSync('dist/' + f.split('/').slice(0, -1).join('/'), { recursive: true }); fs.writeFileSync('dist/' + f, s); };
fs.rmSync('dist', { recursive: true, force: true });
fs.cpSync('public', 'dist', { recursive: true });

// Kod ve stil dosyaları: içerik özeti adrese eklenir, güncelleme önbelleğe takılmaz.
const V = createHash('sha256').update(fs.readdirSync('kaynak').map(rd).join('') + JSON.stringify(A)).digest('hex').slice(0, 10);
for (const f of ['site.js', 'yonetim.js', 'depo.js', 'kasa.js'])
  out('assets/' + f, rd(f).replace(/from '\.\/(\w+)\.js'/g, `from './$1.js?v=${V}'`).replaceAll('{{repo}}', A.repo).replaceAll('{{branch}}', A.branch));
out('assets/site.css', rd('temel.css') + rd('site.css'));
out('assets/yonetim.css', rd('temel.css') + rd('yonetim.css'));

const c = site.contact || {}, ig = safeUrl(c.instagram), handle = (ig.match(/instagram\.com\/([^/?#]+)/i) || [])[1];
const map = {
  logo: img(site.brand?.logo, '/assets/logo.png'), hero: img(site.brand?.hero, '/assets/hero-adalet.jpg'), p2bg: img(site.brand?.p2bg, '/assets/dosima.jpg'),
  quote_by: String(site.quote?.by ?? '').trim(), tel: safeUrl('tel:' + String(c.phone || '').replace(/[^+0-9]/g, '')), tel_disp: c.phoneDisplay,
  ig, ig_handle: handle ? '@' + handle : 'Instagram', maps: safeUrl(c.maps), addr: c.address,
};
for (const l of ['tr', 'en', 'de']) {
  const qt = String(site.quote?.text?.[l] ?? site.quote?.text?.tr ?? '').trim();
  map['qt_' + l] = qt ? (l === 'de' ? '„' + qt + '“' : '“' + qt + '”') : '';
  map['qd_' + l] = String(site.quote?.desc?.[l] ?? '').trim();
  map['s1_' + l] = site.slogan?.l1?.[l] ?? site.slogan?.l1?.tr;
  map['s2_' + l] = site.slogan?.l2?.[l] ?? site.slogan?.l2?.tr;
  map['hours_' + l] = c.hours?.[l] ?? c.hours?.tr;
  map['note_' + l] = site.randevu?.note?.[l] ?? site.randevu?.note?.tr;
}
const body = rd('govde.html').replace(/\{\{(\w+)\}\}/g, (_, k) => esc(map[k]));

const TITLE = 'Bozkurt Hukuk Danışmanlık & Arabuluculuk';
const DESC = 'Av. Arb. Duygu Bozkurt — Yenimahalle, Ankara. Hukuki danışmanlık, dava takibi ve arabuluculuk. Türkçe / English / Deutsch.';
const csp = connect => `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data: blob:; connect-src ${connect}; object-src 'none'; base-uri 'none'; form-action 'none'`;
const page = ({ title, css, head = '', body, robots, connect = "'none'" }) => `<!DOCTYPE html>
<html lang="tr" style="color-scheme:light">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp(connect)}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${robots ? `<meta name="robots" content="${robots}">\n` : ''}<link rel="icon" href="${BASE}assets/favicon.svg">
<link rel="stylesheet" href="${BASE}assets/${css}?v=${V}">
${head}</head>
<body>
${body}
</body>
</html>
`;
const font = f => `<link rel="preload" href="${BASE}assets/${f}" as="font" type="font/woff2" crossorigin>\n`;
const kapali = A.aramayaKapali ? 'noindex, nofollow' : '';
out('index.html', page({
  title: TITLE, css: 'site.css', robots: kapali,
  head: `<meta name="description" content="${esc(DESC)}">
<meta property="og:title" content="${esc(TITLE)}">
<meta property="og:description" content="${esc(DESC)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${ORIGIN + BASE}">
<meta property="og:image" content="${ORIGIN + BASE}assets/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${esc(map.hero)}" as="image">
${font('cinzel-latin-wght-normal.woff2')}${font('cormorant-garamond-latin-wght-italic.woff2')}`,
  body: `<div class="bz">${body}</div>
<script type="application/json" id="icerik">${JSON.stringify(site).replace(/</g, '\\u003c')}</script>
<script type="module" src="${BASE}assets/site.js?v=${V}"></script>`,
}));
out('yonetim/index.html', page({
  title: 'Yönetici Paneli | Bozkurt Hukuk', css: 'yonetim.css', robots: 'noindex, nofollow', connect: "'self' https://api.github.com",
  body: `<div class="ad">${rd('yonetim-govde.html').replaceAll('{{base}}', BASE)}</div>
<script type="module" src="${BASE}assets/yonetim.js?v=${V}"></script>`,
}));
out('404.html', page({
  title: 'Sayfa bulunamadı | Bozkurt Hukuk', css: 'site.css', robots: 'noindex',
  body: `<div class="bz" style="min-height:100vh;display:grid;place-items:center;text-align:center;padding:24px"><div>
<img src="${esc(map.logo)}" alt="Bozkurt Hukuk &amp; Danışmanlık" style="height:110px;width:auto;margin:0 auto 22px">
<h2 style="font-family:Cinzel,serif;font-size:26px;letter-spacing:.06em">Sayfa bulunamadı</h2>
<p style="margin:14px 0 26px">Page not found · Seite nicht gefunden</p>
<a class="gbtn" style="display:inline-flex" href="${BASE}">ANA SAYFA · HOME · STARTSEITE</a>
</div></div>`,
}));
out('robots.txt', A.aramayaKapali ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nDisallow: ${BASE}yonetim/\n\nSitemap: ${ORIGIN + BASE}sitemap.xml\n`);
if (!A.aramayaKapali) out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${ORIGIN + BASE}</loc></url><url><loc>${ORIGIN + BASE}?lang=en</loc></url><url><loc>${ORIGIN + BASE}?lang=de</loc></url></urlset>\n`);
out('.nojekyll', '');
console.log('dist hazır', V);
