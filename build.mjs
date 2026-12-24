// Builds the site. `node build.mjs` writes public/ (live site) and preview.html (one-file preview).
// Business details, and prices live in site.json; colours are at the top of src/site.css. Pages live in src/pages.
import fs from 'node:fs';
const root = new URL('./', import.meta.url), rd = p => fs.readFileSync(new URL(p, root), 'utf8');
const wr = (p, t) => { const u = new URL(p, root); fs.mkdirSync(new URL('./', u), { recursive: true }); fs.writeFileSync(u, t); };
const S = JSON.parse(rd('site.json')), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const DOM = S.domain ? 'https://' + S.domain.replace(/^https?:\/\/|\/$/g, '') : '';

const PAGES = {
  home: ['/', 'SNF Stories Never Fade | Media production in London', 'Film, photography, video editing, websites and camera hire from one London studio. One brief, one quote and one team that owns the result.'],
  services: ['/services/', 'Media services in London | SNF', 'Media production, filming, photography, video editing, websites and camera hire in London. Book one service or combine them.'],
  production: ['/media-production/', 'Media production company in London | SNF', 'Adverts, brand films and social content, planned and produced in London. Concept, script, crew, schedule and editing handled for you.', 'Media production'],
  hire: ['/kit-hire/', 'Camera hire with operator in London | SNF', 'Camera, lens, lighting and sound hire in London. Every hire includes an SNF operator who delivers, sets up and stays on site.', 'Camera and equipment hire'],
  filming: ['/filming-and-photography/', 'Filming and photography in London | SNF', 'Video and photography for events, interviews, products, food, portraits and property across London. Film and stills on the same day.', 'Filming and photography'],
  editing: ['/video-editing/', 'Video editing in London | SNF', 'Video editing, colour grading, sound, captions and graphics. Send us your footage and get a version made for every screen.', 'Video editing'],
  websites: ['/websites/', 'Website design and upgrades in London | SNF', 'New business websites and upgrades to existing ones, with photography and film made to match. Based in London.', 'Website design'],
  work: ['/example-projects/', 'Example projects | SNF', 'Four example projects showing how filming, photography, editing and websites can work together.'],
  process: ['/how-it-works/', 'How it works | SNF', 'Five steps from first call to finished file, plus answers to common questions about shoots, editing, kit hire and websites.'],
  contact: ['/contact/', 'Start a project | SNF London', 'Tell us what you’re making, when you need it and where it will be used. We cover anywhere in London.'],
  privacy: ['/privacy/', 'Privacy notice | SNF', 'How SNF - Stories Never Fade collects, uses and protects personal information.'],
  terms: ['/hire-terms/', 'Equipment hire terms | SNF', 'The terms that apply when you hire cameras and equipment from SNF - Stories Never Fade.'],
  thanks: ['/thanks/', 'Enquiry sent | SNF', ''], notfound: ['/404.html', 'Page not found | SNF', ''],
};
const HIDE = ['thanks', 'notfound'], NOCTA = ['contact', 'privacy', 'terms', 'thanks', 'notfound'];

// ---- details still missing ----
// Nothing missing shows on the site. These must be filled in before "draft" can be turned off and Google can list it.
const LABEL = { email: 'email address', domain: 'web address', legalUpdated: 'date', 'business.ownerName': 'registered company name', 'business.address': 'registered office address', 'business.companyNumber': 'company number',
  'retention.enquiries': 'how long enquiries are kept', 'retention.records': 'how long records are kept', 'retention.id': 'how long ID copies are kept', 'retention.footage': 'how long footage is kept',
  'hire.deposit': 'deposit', 'hire.depositReturn': 'when it is returned', 'hire.id': 'which documents', 'hire.insurance': 'who insures what', 'hire.late': 'late charge', 'hire.cancel': 'cancellation', 'hire.cap': 'amount' };
if (S.business.type !== 'limited company') delete LABEL['business.companyNumber'];
const get = k => k.split('.').reduce((o, p) => o?.[p], S), missing = Object.keys(LABEL).filter(k => !get(k));
if (!S.emailConfirmed) missing.push('emailConfirmed (the enquiry email is a placeholder)');
if (process.argv[2] === 'check' || !S.draft) {
  if (missing.length) { console.error('Not ready to launch. Fill these in site.json:\n - ' + missing.join('\n - ')); process.exit(1); }
  console.log('All details are filled in.');
  if (process.argv[2] === 'check') process.exit(0);
}
const val = k => { if (!get(k)) throw new Error(`site.json is missing "${k}", and a page needs it`); return esc(get(k)); };
const PRICED = S.kit.every(k => k[3] > 0), IDENT = !Object.keys(LABEL).some(k => k.startsWith('business.') && !get(k));

// ---- shared pieces ----
const cats = [...new Set(S.kit.map(k => k[2]))], gbp = v => '£' + v.toLocaleString('en-GB');
const STEPS = [['Talk', 'You tell us the idea, the deadline and the budget.', 'From you: a rough brief'], ['Plan', 'We agree the scope, dates and price in writing.', 'From you: a yes to the plan'], ['Make', 'We shoot, build or get your kit ready.', 'From you: access and people'], ['Refine', 'You see a draft and tell us what to change.', 'From you: one set of notes'], ['Deliver', 'You get final files, or your site goes live.', 'From you: nothing left to do']];
const wedge = i => i === 4 ? '<circle cx="75" cy="75" r="72" fill="var(--a)"/>' : `<path d="M75 75V3A72 72 0 ${i > 1 ? 1 : 0} 1 ${(75 + 72 * Math.sin((i + 1) * Math.PI * .4)).toFixed(1)} ${(75 - 72 * Math.cos((i + 1) * Math.PI * .4)).toFixed(1)}Z" fill="var(--a)"/>`;
const c = S.business, LTD = c.type === 'limited company';
const BITS = {
  STEPS: STEPS.map(([a, b, d], i) => `<li><svg viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="72" fill="var(--p)"/>${wedge(i)}<path d="M75 3V147M3 75H147" stroke="var(--d)" stroke-width="1.5"/><circle cx="75" cy="75" r="71" fill="none" stroke="var(--d)" stroke-width="4"/><circle cx="75" cy="75" r="58" fill="none" stroke="var(--d)" stroke-width="3"/><text x="75" y="105" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="84" fill="var(--d)">${5 - i}</text></svg><div><h3>${a}</h3><p>${b}</p><small>${d}</small></div></li>`).join(''),
  RATES: cats.map(k => { const xs = S.kit.filter(x => x[2] === k); return `<li><b>${esc(k)}</b><span>${PRICED ? 'from ' + gbp(Math.min(...xs.map(x => x[3]))) + ' a day' : esc(xs.map((x, i) => i ? x[0].replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()) : x[0]).join(', '))}</span></li>`; }).join(''),
  KITROWS: S.kit.map(k => `<div class="k"><svg viewBox="0 0 52 52" aria-hidden="true"><use href="#i-${k[2]}"/></svg><div><b>${esc(k[0])}</b><small>${esc(k[1])}</small></div>${PRICED ? `<span class="p">${gbp(k[3])} a day</span>` : ''}</div>`).join(''),
  TOTAL: PRICED ? '<div class="tot"><span>Estimate</span><output id="tot"></output></div>' : '',
  RATENOTE: PRICED && S.operatorDayRate ? `Operator: ${gbp(S.operatorDayRate)} a day. ` : '',
  ESTIMATENOTE: PRICED ? 'The website estimate is a guide.' : 'A kit list sent through this website isn’t a quote.',
  OPERATORFEE: S.operatorDayRate ? `a separate fee of ${gbp(S.operatorDayRate)} a day` : 'a separate daily fee stated in your quote',
  PARTIES: IDENT ? `between you and ${val('business.ownerName')}, trading as ${esc(S.tradingName)} (“we”).` : `between you and ${esc(S.tradingName)} (“we”). Your written confirmation gives our full business name and address.`,
  WHO: `${esc(S.tradingName)} (“SNF”, “we”) is ${IDENT ? `run by ${val('business.ownerName')}, ${val('business.address')}. We are` : 'a media production studio in London. We are'} responsible for the personal information described here. Contact us at ${val('email')}${S.phone ? ' or on ' + esc(S.phone) : ''}.`,
  CRMLINE: S.crmLive ? '<li>Supabase, which stores our enquiry, client and booking records</li>' : '',
  EMAILLINK: S.email ? `<a href="mailto:${esc(S.email)}">${esc(S.email)}</a>` : val('email'),
  PHONELINE: S.phone ? `, or call <a href="tel:${esc(S.phone.replace(/[^\d+]/g, ''))}">${esc(S.phone)}</a>` : '',
  PHONELINK: S.phone ? `<a href="tel:${esc(S.phone.replace(/[^\d+]/g, ''))}">${esc(S.phone)}</a>` : '',
  COMPANY: IDENT ? `${esc(S.tradingName)} is the trading name of ${val('business.ownerName')}. ${LTD ? `Registered in ${esc(c.registeredIn)}, company number ${val('business.companyNumber')}. Registered office` : 'Business address'}: ${val('business.address')}.${c.vatNumber ? ` VAT number ${esc(c.vatNumber)}.` : ''}` : `${esc(S.tradingName)}, London.`,
};
const fill = t => t.replace(/\{\{([\w.]+)\}\}/g, (_, k) => k in BITS ? BITS[k] : val(k));
const src = n => fill(rd(`src/pages/${n}.html`));
const header = rd('src/header.html'), footer = fill(rd('src/footer.html')), cta = rd('src/cta.html'), sprite = rd('src/sprite.html');
const conf = JSON.stringify({ priced: PRICED, kit: S.kit, operator: S.operatorDayRate, email: S.email }), FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&amp;family=Barlow+Condensed:wght@500;600;700&amp;display=swap">';
const js = (pre, extra) => `{\nconst SITE=${conf.replace(/</g, '\\u003c')},PREVIEW=${pre};\n${rd('src/site.js').replace('/*PREVIEW*/', () => extra)}}\n`;

// ---- live site ----
fs.rmSync(new URL('public/', root), { recursive: true, force: true });
const NEED = { production: 'Media production', hire: 'Camera and equipment hire', filming: 'Filming and photography', editing: 'Video editing', websites: 'A new website' };
const symbols = [...sprite.matchAll(/<symbol id="([\w-]+)"[\s\S]*?<\/symbol>/g)];
const link = (h, page) => h.replace(/href="#(\w+)"/g, (m, k) => !PAGES[k] ? m : `href="${PAGES[k][0]}${k === 'contact' && NEED[page] ? '?for=' + encodeURIComponent(NEED[page]) : ''}"`);
const SUB = ['production', 'filming', 'editing', 'websites'];
for (const [n, [url, title, desc, service]] of Object.entries(PAGES)) {
  let body = link(`${header}\n<main>\n${src(n)}\n${NOCTA.includes(n) ? '' : cta}</main>\n${footer}`, n);
  // links to in-page symbols keep their # address, so only the ones used are included
  const used = symbols.filter(x => body.includes(`href="#${x[1]}"`)).map(x => x[0]).join('\n');
  const cur = SUB.includes(n) ? PAGES.services[0] : url;
  body = body.replace(/(<nav id="nav"[\s\S]*?<\/nav>)/, t => t.replace(new RegExp(`(<div class="has"><a|</div></div><a|</a><a) href="${cur}"`), `$1 aria-current="page" href="${cur}"`));
  const org = { '@type': 'ProfessionalService', name: S.tradingName, areaServed: { '@type': 'City', name: 'London' }, ...(DOM && { url: DOM + '/', image: DOM + '/og.png' }), ...(S.email && { email: S.email }), ...(S.phone && { telephone: S.phone }) };
  const ld = n === 'home' ? org : service ? { '@type': 'Service', name: service, description: desc, areaServed: { '@type': 'City', name: 'London' }, provider: org } : null;
  const noindex = S.draft || HIDE.includes(n);
  wr('public' + (url.endsWith('/') ? url + 'index.html' : url), `<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
${desc ? `<meta name="description" content="${esc(desc)}">\n` : ''}${noindex ? '<meta name="robots" content="noindex">\n' : ''}${DOM && !HIDE.includes(n) ? `<link rel="canonical" href="${DOM}${url}">\n<meta property="og:url" content="${DOM}${url}">\n<meta property="og:image" content="${DOM}/og.png">\n<meta name="twitter:card" content="summary_large_image">\n` : ''}<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(S.tradingName)}"><meta property="og:title" content="${esc(title)}">${desc ? `<meta property="og:description" content="${esc(desc)}">` : ''}
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
${FONTS}
<link rel="stylesheet" href="/site.css">
${ld ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...ld }).replace(/</g, '\\u003c')}</script>\n` : ''}</head><body>
${used ? `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${used}</svg>\n` : ''}${body}
<script src="/site.js" defer></script>
</body></html>
`);
}
wr('public/site.css', rd('src/site.css')); wr('public/site.js', js(false, ''));
const css = rd('src/site.css'), pal = css.match(/:root\{([^}]*)/)[1], col = k => pal.match(new RegExp(`--${k}:([^;]+)`))[1];
wr('public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${col('deep')}"/><path d="M12 10h9v44h-9zM43 10h9v44h-9z" fill="${col('p')}"/><path d="M12 10h11l29 44H41z" fill="${col('a')}"/></svg>\n`);
for (const f of fs.existsSync(new URL('static/', root)) ? fs.readdirSync(new URL('static/', root)) : []) fs.copyFileSync(new URL('static/' + f, root), new URL('public/' + f, root));
const urls = Object.entries(PAGES).filter(([n]) => !HIDE.includes(n)).map(([, p]) => p[0]);
wr('public/robots.txt', `User-agent: *\nDisallow: /api/\n${DOM ? `\nSitemap: ${DOM}/sitemap.xml\n` : ''}`);
if (DOM) wr('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${DOM}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
wr('public/_headers', `/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; media-src 'self'; frame-src https://www.youtube-nocookie.com https://player.vimeo.com; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'\n`);

// ---- one-file preview ----
const inPrev = Object.keys(PAGES).filter(n => !HIDE.includes(n));
wr('preview.html', `<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8">
<title>${esc(S.tradingName)}</title>
<meta name="claude:search" content="Preview of the multi-page company website for SNF - Stories Never Fade, a London media production studio. Pages cover media production, kit hire with an estimate, filming and photography, video editing, websites, example projects, how it works, contact, a draft privacy notice and draft hire terms. Illustrated film-set style in white, black and orange.">
<meta name="viewport" content="width=device-width,initial-scale=1">
${FONTS}
<style>
${css}
</style></head><body>
${header}
<main>
${inPrev.map(n => `<div class="pg" id="p-${n}"${n === 'home' ? '' : ' hidden'}>\n${src(n)}\n</div>`).join('\n')}
${cta}</main>
${footer}
${sprite}
<script>${js(true, rd('src/preview.js'))}</script>
</body></html>
`);
console.log(`Built ${urls.length} pages.` + (missing.length ? ` ${missing.length} details still to fill in site.json (run: npm run check).` : ''));
