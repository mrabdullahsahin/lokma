// Bağımlılıksız statik derleyici: node tools/build.mjs  →  dist/
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { inline } from './inline.mjs';

const SITE = (process.env.SITE_URL ?? 'https://abdullahsahin.org/lokma').replace(/\/$/, '');
const BASE = new URL(SITE).pathname.replace(/\/$/, '');
const REPO = 'https://github.com/mrabdullahsahin/lokma';
const LIMIT = 13 * 1024;
const LANGS = ['tr', 'en', 'de', 'es', 'fr', 'ar']; // ilk dil kök adreste durur
const ROOT = LANGS[0];
const read = f => fs.readFileSync(f, 'utf8');
const json = f => JSON.parse(read(f));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => k in v ? v[k] : m);
const copyFile = (a, b) => fs.writeFileSync(b, fs.readFileSync(a));
const ld = o => JSON.stringify(o).replace(/</g, '\\u003c');

const T = Object.fromEntries(LANGS.map(l => [l, json(`site/i18n/${l}.json`)]));
const games = json('games/games.json').map(g => ({ ...g, size: fs.statSync(`games/${g.slug}/${g.zip}`).size }));
for (const g of games) if (g.size > LIMIT) throw new Error(`${g.slug} 13 KB sınırını aşıyor: ${g.size}`);
// ana yemekler: 13 KB sınırı dışında. Boyut, tarayıcının gerçekten indirdiği (gzip) bayt
const mains = json('games/mains.json').map(g => { const d = `games/${g.slug}/build`; return { ...g, main: true, dir: d, size: fs.readdirSync(d).reduce((n, f) => n + (f.endsWith('.woff2') ? fs.statSync(`${d}/${f}`).size : gzipSync(fs.readFileSync(`${d}/${f}`)).length), 0) }; });
const dish = mains[0], all = [...games, ...mains];
const hat = games[0];
const today = (process.env.BUILD_DATE ? new Date(process.env.BUILD_DATE) : new Date()).toISOString().slice(0, 10);
const ver = Date.now().toString(36);

const nf = (l, o) => new Intl.NumberFormat(l === 'ar' ? 'ar-EG-u-nu-latn' : l, o);
const kb = (l, b, d = 1) => nf(l, { maximumFractionDigits: d }).format(b / 1024);
const int = (l, n) => nf(l).format(n);
const unit = { fr: 'Ko', ar: 'كيلوبايت' };
const pathOf = l => l === ROOT ? '/' : `/${l}/`;
const urlOf = l => SITE + pathOf(l);
const gname = (g, l) => g.names[l] ?? g.names.default;
const ogImg = l => `og/${l}.jpg`;

fs.rmSync('dist', { recursive: true, force: true });
const copyDir = (from, to) => {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true }))
    e.isDirectory() ? copyDir(`${from}/${e.name}`, `${to}/${e.name}`) : fs.writeFileSync(`${to}/${e.name}`, fs.readFileSync(`${from}/${e.name}`));
};
copyDir('site/public', 'dist');
for (const d of ['fonts', 'img', 'og']) copyDir(`site/${d}`, `dist/${d}`);
const minCss = read('site/styles.css').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/ ?([{};,]) ?/g, '$1');
fs.writeFileSync('dist/styles.css', minCss);
copyFile('site/main.js', 'dist/main.js');

// ---------- parçalar ----------
const biteBall = `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><clipPath id="lk"><path d="M15 1A15 15 0 1 0 31 17H23V13H19V9H15z"/></clipPath><g clip-path="url(#lk)"><path fill="#c4630f" d="M0 0h32v32H0z"/><circle cx="14.500" cy="13.500" r="14.500" fill="#f0a323"/><path fill="none" stroke="#ffe3a3" stroke-width="4" d="M15 1v8h4v4h4v4h8"/><path fill="none" stroke="#ffe7a8" stroke-width="2.400" stroke-linecap="round" d="M5.500 11.500C6.300 9 8 7 10.300 5.800"/></g></svg>`;
const icon = {
  globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.500 9.500h17M3.500 14.500h17M12 3c-5 5.500-5 12.500 0 18 5-5.500 5-12.500 0-18z"/></svg>',
  bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l1 13H4L5 8zM9 11V7a3 3 0 0 1 6 0v4"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
};
// 13 lokma: dışta 9, üstte 4
const KINDS = ['cikolata', 'fistik', 'susam', 'visne', 'serbet', 'fistik', 'serbet', 'cikolata', 'susam', 'visne', 'serbet', 'cikolata', 'fistik'];
const SPOTS = [...Array(9)].map((_, i) => [i / 9 * 360 + 8, 33 + (i % 2) * 1.2]).concat([...Array(4)].map((_, i) => [i * 90 + 40, 14.600]))
  .map(([a, r], i) => ({ x: 50 + Math.cos(a * Math.PI / 180) * r, y: 50 + Math.sin(a * Math.PI / 180) * r, rot: (i * 47) % 50 - 25 }));

const hreflang = LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${urlOf(l)}">`).join('\n')
  + `\n<link rel="alternate" hreflang="x-default" href="${urlOf('en')}">`;

function gameLd(g, l) {
  const t = T[l];
  return {
    '@type': 'VideoGame', '@id': `${SITE}/${g.slug}/#game`, name: gname(g, l), alternateName: g.names.default === gname(g, l) ? g.names.tr : g.names.default,
    url: `${SITE}/${g.slug}/`, description: t.games[g.slug], image: `${SITE}/og/${g.slug}.jpg`, genre: g.genre, inLanguage: g.languages.map(x => x.toLowerCase()),
    gamePlatform: 'Web browser', operatingSystem: 'Any', applicationCategory: 'GameApplication', playMode: 'SinglePlayer', datePublished: g.published,
    fileSize: `${(g.size / 1024).toFixed(1)} KB`, isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', availability: 'https://schema.org/InStock' },
    publisher: { '@id': `${SITE}/#org` },
  };
}

function page(l) {
  const t = T[l], up = l === ROOT ? '' : '../', U = unit[l] ?? 'KB';
  const og = fs.statSync(`site/${ogImg(l)}`).size;
  const play = `${up}${hat.slug}/?lang=${l}`;
  const faqHtml = s => esc(s).replace('GitHub Pages', '\0').replace('js13kGames', '<a href="https://js13kgames.com/">js13kGames</a>')
    .replace(/GitHub(?=\.|'dan)/, m => s.includes('GitHub Pages') ? m : `<a href="${REPO}">GitHub</a>`).replace('\0', 'GitHub Pages');
  const graph = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Lokma', url: `${SITE}/`, logo: `${SITE}/icon-512.png`, sameAs: [REPO] },
      { '@type': 'WebSite', '@id': `${SITE}/#site`, name: 'Lokma', alternateName: ['Lokma Games', 'لقمة'], url: `${SITE}/`, inLanguage: LANGS, publisher: { '@id': `${SITE}/#org` } },
      { '@type': 'CollectionPage', '@id': `${urlOf(l)}#page`, url: urlOf(l), name: t.title, description: t.desc, inLanguage: l, isPartOf: { '@id': `${SITE}/#site` }, primaryImageOfPage: `${SITE}/${ogImg(l)}`,
        mainEntity: { '@type': 'ItemList', numberOfItems: all.length, itemListElement: all.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/${g.slug}/`, name: gname(g, l) })) } },
      ...all.map(g => gameLd(g, l)),
      { '@type': 'FAQPage', '@id': `${urlOf(l)}#faq`, inLanguage: l, mainEntity: t.faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ],
  };
  const fonts = l === 'ar' ? ['baloo-bhaijaan-2-arabic-wght-normal'] : ['bagel-fat-one-latin-400-normal', 'gabarito-latin-wght-normal'];
  const js = { left: t.plate.left, hint: t.plate.hint, read: t.bytes.read, biteHint: t.bytes.hint, zip: `${up}${hat.slug}/${hat.zip}`, img: `${up}img/`, loc: l === 'ar' ? 'ar-EG-u-nu-latn' : l,
    suggest: Object.fromEntries(LANGS.filter(x => x !== l).map(x => [x, [up + (x === ROOT ? '' : x + '/') || './', T[x].suggest]])) };
  const row = (k, v) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`;

  return `<!DOCTYPE html>
<html lang="${l}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${urlOf(l)}">
${hreflang}
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#bcd46a">
<meta name="color-scheme" content="light">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Lokma">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:url" content="${urlOf(l)}">
<meta property="og:image" content="${SITE}/${ogImg(l)}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.h1.join(' ').replace('- ', '') + '. ' + t.plate.label)}">
<meta property="og:locale" content="${t.og}">
${LANGS.filter(x => x !== l).map(x => `<meta property="og:locale:alternate" content="${T[x].og}">`).join('\n')}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(t.title)}">
<meta name="twitter:description" content="${esc(t.desc)}">
<meta name="twitter:image" content="${SITE}/${ogImg(l)}">
<link rel="icon" href="${up}favicon.ico" sizes="32x32">
<link rel="icon" href="${up}icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${up}apple-touch-icon.png">
<link rel="manifest" href="${up}site.webmanifest">
<link rel="alternate" type="text/plain" href="${up}llms.txt" title="llms.txt">
${fonts.map(f => `<link rel="preload" href="${up}fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${up}styles.css?${ver}">
<script type="application/ld+json">${ld(graph)}</script>
</head>
<body>
<a class="skip" href="#main">${esc(t.nav.skip)}</a>
<p class="suggest" id="suggest" hidden><a></a><button type="button" aria-label="×">${icon.plus}</button></p>
<header class="top wrap">
  <a class="logo" href="${up || './'}${l === ROOT ? '' : l + '/'}" translate="no">L<span class="vh">o</span>${biteBall}kma</a>
  <nav aria-label="Lokma">
    <a class="nl" href="#menu">${esc(t.nav.menu)}</a>
    <a class="nl" href="#ana-yemek">${esc(t.nav.main)}</a>
    <a class="nl" href="#bytes">${esc(t.nav.bytes)}</a>
    <a class="nl" href="#faq">${esc(t.nav.faq)}</a>
    <details class="lang"><summary aria-label="${l.toUpperCase()}, ${esc(t.nav.lang)}: ${esc(t.name)}">${icon.globe}<span>${l.toUpperCase()}</span></summary>
      <ul>${LANGS.map(x => `<li><a href="${up}${x === ROOT ? (up ? '' : './') : x + '/'}" lang="${x}" hreflang="${x}"${x === l ? ' aria-current="page"' : ''}>${T[x].name}</a></li>`).join('')}</ul></details>
    <a class="btn small" href="${play}">${esc(t.playShort)}</a>
  </nav>
</header>
<main id="main">
<section class="hero wrap">
  <div class="say">
    <h1>${t.h1.map(x => `<span>${esc(x)}</span>`).join(' ')}</h1>
    <p class="lead">${esc(t.sub)}</p>
    <p class="acts"><a class="btn" href="${play}">${esc(t.play)}</a><a class="lnk" href="#menu">${esc(t.seeMenu)}</a></p>
  </div>
  <div class="table">
    <div class="plate" id="plate" role="group" aria-label="${esc(t.plate.label)}">
      <svg class="syrup" viewBox="0 0 100 100" aria-hidden="true"><path d="M30 40c5-9 17-12 27-9 12 3 20 11 16 22-3 9-10 12-17 17-9 6-22 4-27-5-4-8-3-17 1-25z"/><path d="M22 63c3-2 7 0 6 4s-7 4-8 1c-.5-2 .5-4 2-5zM74 27c3-1 5 2 3 4s-6 1-6-1 1-2 3-3zM70 73c2-1 4 1 3 3s-5 1-5-1 1-2 2-2z"/></svg>
      <div class="done" id="done" hidden><p lang="${l === 'ar' ? 'ar' : 'tr'}">${esc(t.plate.done)}</p><small>${esc(t.plate.doneSub)}</small><button type="button" class="btn small" id="again">${esc(t.plate.again)}</button></div>
      ${SPOTS.map((s, i) => `<button type="button" class="ball" style="left:${s.x.toFixed(1)}%;top:${s.y.toFixed(1)}%;--r:${s.rot}deg;--i:${i}" data-k="${KINDS[i]}" aria-label="${esc(fill(t.plate.ball, { i: i + 1 }))}"><img src="${up}img/${KINDS[i]}.webp" width="440" height="440" alt="" draggable="false"${i ? '' : ' fetchpriority="high"'}></button>`).join('\n      ')}
    </div>
    <p class="count" id="count" role="status">${esc(t.plate.hint)}</p>
  </div>
</section>

<section class="special" id="hat-13">
  <div class="wrap duo">
    <div>
      <h2>${esc(t.special.h)}</h2>
      <p class="lead">${esc(t.special.p)}</p>
      <p class="acts"><a class="btn" href="${play}">${esc(t.play)}</a><a class="lnk" href="${up}${hat.slug}/${hat.zip}" download>${icon.bag}${esc(fill(t.special.zip, { kb: kb(l, hat.size) }))}</a></p>
    </div>
    <div class="facts">
      <h3>${esc(t.label.h)}</h3>
      <p>${esc(t.label.serving)}</p>
      <dl><div class="big"><dt>${esc(t.label.size)}</dt><dd>${kb(l, hat.size)} ${U}</dd></div>
      ${row(t.label.limit, `13 ${U}`)}${row(t.label.ads, t.label.none)}${row(t.label.cookies, t.label.none)}${row(t.label.signup, t.label.none)}${row(t.label.maps, hat.maps)}${row(t.label.lang, hat.languages.join(', '))}</dl>
      <p class="ing">${esc(t.label.ing)}</p>
    </div>
  </div>
  <div class="live">
    <img src="${up}img/hat-13.webp" width="1600" height="800" alt="${esc(t.special.demo)}" loading="lazy" decoding="async">
    <iframe data-src="${up}${hat.slug}/?lang=${l === 'tr' ? 'tr' : 'en'}#demo" title="${esc(t.special.demo)}" tabindex="-1" aria-hidden="true"></iframe>
    <a href="${play}" aria-label="${esc(t.play)}"></a>
  </div>
</section>

<section class="menu" id="menu">
  <div class="wrap">
    <h2>${esc(t.menu.h)}</h2>
    <ul>
      ${games.map(g => `<li><a href="${up}${g.slug}/?lang=${l}"><img src="${up}img/games/${g.slug}.webp" width="480" height="300" alt="" loading="lazy" decoding="async"><strong>${esc(gname(g, l))}</strong><i></i><b>${kb(l, g.size)} ${U}</b><span>${esc(t.games[g.slug])}</span></a></li>`).join('\n      ')}
      <li class="soon"><div><strong>${esc(t.menu.next)}</strong><i></i><b>? ${U}</b><span>${esc(t.menu.nextSub)}</span></div></li>
    </ul>
    <p class="note">${esc(t.menu.free)}</p>
  </div>
</section>

<section class="main" id="ana-yemek">
  <div class="wrap duo">
    <div>
      <h2>${esc(t.main.h).replace(/: | : /, m => m.trimEnd() + '<br>')}</h2>
      <p class="lead">${esc(t.main.p)}</p>
      <a class="btn" href="${up}${dish.slug}/?lang=${l}">${esc(t.main.play)}</a>
    </div>
    <ul>${t.main.facts.map(x => `<li>${esc(fill(x, { kb: kb(l, dish.size, 0) }))}</li>`).join('')}</ul>
  </div>
  <a class="pic" href="${up}${dish.slug}/?lang=${l}" tabindex="-1" aria-hidden="true"><picture><source media="(max-width:700px)" srcset="${up}img/kaf-m.webp" width="900" height="1000"><img src="${up}img/kaf.webp" width="1920" height="900" alt="${esc(t.main.alt)}" loading="lazy" decoding="async"></picture></a>
</section>

<section class="bytes" id="bytes">
  <div class="wrap duo">
    <h2>${esc(t.bytes.h)}</h2>
    <div><p class="lead">${esc(fill(t.bytes.p, { size: int(l, hat.size), free: int(l, LIMIT - hat.size) }))}</p></div>
  </div>
  <canvas id="dots" role="img" aria-label="${esc(t.bytes.h)}"></canvas>
  <div class="wrap duo under"><p id="read">${esc(t.bytes.hint)}</p><p>${esc(fill(t.bytes.cmp, { og: kb(l, og, 0), x: nf(l, { maximumFractionDigits: 1 }).format(og / hat.size) }))}</p></div>
</section>

<section class="faq wrap duo" id="faq">
  <h2>${esc(t.faq.h)}</h2>
  <div>${t.faq.items.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${esc(q)}${icon.plus}</summary><p>${faqHtml(a)}</p></details>`).join('\n  ')}</div>
</section>
</main>

<footer>
  <div class="wrap close">
    <h2>${esc(t.close.h)}</h2>
    <p class="lead">${esc(t.close.p)}</p>
    <a class="btn" href="${play}">${esc(t.play)}</a>
    <img src="${up}img/fistik.webp" width="440" height="440" alt="" loading="lazy">
  </div>
  <div class="wrap low">
    <ul>${LANGS.map(x => `<li><a href="${up}${x === ROOT ? (up ? '' : './') : x + '/'}" lang="${x}" hreflang="${x}">${T[x].name}</a></li>`).join('')}</ul>
    <ul><li><a href="${REPO}">${esc(t.foot.src)}</a></li><li><a href="https://js13kgames.com/">${esc(t.foot.js13k)}</a></li></ul>
    <p>${esc(t.foot.credit)}</p>
  </div>
</footer>
<script type="application/json" id="cfg">${ld(js)}</script>
<script type="module" src="${up}main.js?${ver}"></script>
</body>
</html>
`;
}
for (const l of LANGS) {
  const d = l === ROOT ? 'dist' : `dist/${l}`;
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(`${d}/index.html`, page(l));
}

// ---------- oyun sayfaları: kaynak oyun + SEO başlığı + siteye dönüş + vitrin kipi ----------
for (const g of all) {
  const d = `dist/${g.slug}`, url = `${SITE}/${g.slug}/`;
  fs.mkdirSync(d, { recursive: true });
  if (g.main) copyDir(g.dir, d); else copyFile(`games/${g.slug}/${g.zip}`, `${d}/${g.zip}`);
  const desc = `${T.tr.games[g.slug]} ${T.en.games[g.slug]} ${g.main ? '' : (g.size / 1024).toFixed(1) + ' KB.'}`.trim();
  const title = `${g.names.tr} / ${g.names.default} | Lokma`;
  const head = `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="${g.color}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Lokma">
<meta property="og:title" content="${esc(g.names.tr + ' / ' + g.names.default)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/og/${g.slug}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../apple-touch-icon.png">
<script type="application/ld+json">${ld({ '@context': 'https://schema.org', '@graph': [{ '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Lokma', url: `${SITE}/` }, gameLd(g, 'en'), { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Lokma', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: `${g.names.tr} / ${g.names.default}`, item: url }] }] })}</script>
${g.main ? '' : `<script>{const l=new URLSearchParams(location.search).get('lang');const o=${JSON.stringify(LANGS)}.includes(l);if(o)try{localStorage.h13l=localStorage['lokma.lang']=l=='tr'?l:'en'}catch(e){}
LOKMA='<a href="../'+(o&&l!='tr'?l+'/':'')+'">Lokma</a>';
if(location.hash=='#demo')document.write('<meta name="robots" content="noindex"><style>#pn,#leg,#msg{display:none!important}canvas{pointer-events:none}</style>')}</script>`}`;
  const src = (g.main ? read(`${g.dir}/index.html`).replace('src="kaf.js"', `src="kaf.js?${ver}"`) : inline(`games/${g.slug}/index.html`)).replace(/<title>.*?<\/title>/, () => head)
    .replace('</body>', `<noscript><h1>${esc(g.names.tr + ' / ' + g.names.default)}</h1><p>${esc(desc)}</p><p>JavaScript gerekli / JavaScript required. <a href="../">Lokma</a></p></noscript>\n</body>`);
  fs.writeFileSync(`${d}/index.html`, src);
}

// ---------- 404 ----------
fs.writeFileSync('dist/404.html', `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>404: bu lokmayı yemişler | Lokma</title><meta name="robots" content="noindex"><meta name="theme-color" content="#bcd46a">
<link rel="icon" href="${BASE}/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="${BASE}/styles.css?${ver}"></head>
<body class="lost"><main><img src="${BASE}/img/isirik.webp" width="440" height="440" alt=""><h1>Bu lokmayı yemişler</h1>
<p class="lead">Aradığın sayfa yok. <span lang="en">Someone already ate this one: the page is gone.</span></p>
<p class="acts"><a class="btn" href="${BASE}/">Lokma'ya dön</a><a class="lnk" href="${BASE}/en/" lang="en">Back to Lokma</a></p></main></body></html>
`);

// ---------- arama motorları ve yapay zekâ ----------
const alt = LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${urlOf(l)}"/>`).join('\n') + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${urlOf('en')}"/>`;
fs.writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${LANGS.map(l => `  <url>
    <loc>${urlOf(l)}</loc>
    <lastmod>${today}</lastmod>
${alt}
    <image:image><image:loc>${SITE}/${ogImg(l)}</image:loc></image:image>
  </url>`).join('\n')}
${all.map(g => `  <url>
    <loc>${SITE}/${g.slug}/</loc>
    <lastmod>${today}</lastmod>
    <image:image><image:loc>${SITE}/og/${g.slug}.jpg</image:loc></image:image>
  </url>`).join('\n')}
</urlset>
`);
fs.writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
const E = T.en;
const llms = `# Lokma

> ${E.desc}

Lokma is a small collection of free browser games. Every bite-sized game ships as a zip of 13 KB (13,312 bytes) or less, the limit used by the js13kGames contest. One larger game, the "main course", is not bound by that limit. "Lokma" is Turkish for "bite" and also a syrup-soaked fried dough dessert that is often handed out free on the street. There are no ads, accounts, cookies or analytics.

## Games

${games.map(g => `- [${g.names.default} (Turkish: ${g.names.tr})](${SITE}/${g.slug}/): ${E.games[g.slug]} ${(g.size / 1024).toFixed(1)} KB zipped, playable in ${g.languages.join(' and ')}, with touch, mouse or keyboard.`).join('\n')}

## Main course

${mains.map(g => `- [${g.names.default} (Turkish: ${g.names.tr})](${SITE}/${g.slug}/): ${E.games[g.slug]} A 3D action roguelike in a fairy-tale world drawn from Turkish and Near Eastern tales. ${kb('en', g.size, 0)} KB download, playable in ${g.languages.join(' and ')}, with keyboard and mouse, gamepad or touch.`).join('\n')}

## Pages

${LANGS.map(l => `- [${T[l].name}](${urlOf(l)}): ${T[l].title}`).join('\n')}

## Optional

- [Source code](${REPO}): build scripts, translations and the readable game source
- [Full text for language models](${SITE}/llms-full.txt)
- [Sitemap](${SITE}/sitemap.xml)
`;
fs.writeFileSync('dist/llms.txt', llms);
fs.writeFileSync('dist/llms-full.txt', `${llms}
## How ${hat.names.default} works

- Hold (mouse, finger, arrow keys or WASD) to drive the train; let go to stop. The route you drive is drawn on the map as a metro line.
- Visit every ringed station, in any order, to open the line.
- Each open line gets its own train that runs forever. Hitting one costs a life; you have three. Stations are safe.
- Driving backwards lifts your own track. Trains slow down over water.
- Passing through stations already on the network scores transfer points. Three newly opened lines give back a life.
- The goal is 13 lines.
- Maps: World (cities with metro systems), Istanbul, London, Paris, New York, Tokyo, Singapore and random islands. A map of the day changes daily.

## Questions and answers

${E.faq.items.map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n')}
`);
fs.writeFileSync('dist/site.webmanifest', JSON.stringify({
  name: 'Lokma', short_name: 'Lokma', description: T[ROOT].desc, lang: ROOT, start_url: './', scope: './', display: 'standalone', background_color: '#bcd46a', theme_color: '#bcd46a', categories: ['games'],
  icons: [{ src: 'icon.svg', type: 'image/svg+xml', sizes: 'any' }, { src: 'icon-192.png', type: 'image/png', sizes: '192x192' }, { src: 'icon-512.png', type: 'image/png', sizes: '512x512' }, { src: 'icon-maskable.png', type: 'image/png', sizes: '512x512', purpose: 'maskable' }],
  shortcuts: all.map(g => ({ name: `${g.names.tr} / ${g.names.default}`, url: `./${g.slug}/` })),
}, null, 1));
fs.writeFileSync('dist/.nojekyll', '');
const host = new URL(SITE).hostname;
if (!BASE && !host.endsWith('github.io')) fs.writeFileSync('dist/CNAME', host + '\n');
console.log(`dist hazır: ${LANGS.length} dil, ${games.length} lokma, ${mains.length} ana yemek, ${SITE}`);
