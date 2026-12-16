// Static site generator for SSG Roher, C.A.
// Usage: node scripts/build.mjs   (reads assets-src/, writes docs/)
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { siWhatsapp } from 'simple-icons';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.env.ASSETS_SRC || path.join(ROOT, 'assets-src');
const OUT = path.join(ROOT, 'docs');
const SITE = 'https://roher.qiuagency.com';
const WIDTHS = [320, 480, 800, 1200, 1600, 2200];

/* ---------------- images ---------------- */
const imgMeta = {};
async function processImages() {
  await fs.mkdir(path.join(OUT, 'assets/img'), { recursive: true });
  const files = (await fs.readdir(SRC)).filter((f) => /\.(webp|png|jpe?g)$/i.test(f));
  for (const f of files) {
    const name = f.replace(/\.[^.]+$/, '');
    const input = sharp(path.join(SRC, f));
    const { width, height } = await input.metadata();
    const widths = WIDTHS.filter((w) => w < width);
    if (!widths.length || width <= 2200) widths.push(width);
    const uniq = [...new Set(widths)].sort((a, b) => a - b);
    for (const w of uniq) {
      await sharp(path.join(SRC, f)).resize({ width: w, withoutEnlargement: true })
        .webp({ quality: name.includes('logo') ? 88 : 74, effort: 5 })
        .toFile(path.join(OUT, `assets/img/${name}-${w}.webp`));
    }
    imgMeta[name] = { width, height, widths: uniq };
  }
}

function img(name, alt, { sizes = '100vw', eager = false, priority = false, cls = '' } = {}) {
  const m = imgMeta[name];
  if (!m) throw new Error(`Missing image ${name}`);
  const srcset = m.widths.map((w) => `/assets/img/${name}-${w}.webp ${w}w`).join(', ');
  const fallback = m.widths.find((w) => w >= 1200) || m.widths[m.widths.length - 1];
  return `<img src="/assets/img/${name}-${fallback}.webp" srcset="${srcset}" sizes="${sizes}" width="${m.width}" height="${m.height}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''} ${priority ? 'fetchpriority="high"' : eager ? 'loading="eager"' : 'loading="lazy"'} decoding="async">`;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------------- icons ---------------- */
const ic = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="M22 4 12 14l-3-3"/></svg>',
  file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M12 18v-6M9 15l3 3 3-3"/></svg>',
  pipe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9h20M2 15h20M6 6v12M18 6v12"/></svg>',
  valve: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="3"/><path d="M12 8v6M3 14l6 3-6 3zM21 14l-6 3 6 3zM9 17h6"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
  flask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3M7 15h10"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h13v10H1zM14 10h4l3 3v3h-7"/><circle cx="5" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/></svg>',
  warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
  wa: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${siWhatsapp.path}"/></svg>`,
};

/* ---------------- data ---------------- */
const C = {
  name: 'SSG Roher, C.A.',
  legal: 'Servicios y Suministros Generales Roher, C.A.',
  rif: 'J-40761237-9',
  phone1: '+584166819181', phone1Label: '(+58) 416 681 9181',
  phone2: '+584129012685', phone2Label: '(+58) 412 901 2685',
  email: 'direccion@ssgroher.com', email2: 'ssgroher@gmail.com',
  wa: 'https://wa.me/584166819181?text=' + encodeURIComponent('Hola, quisiera solicitar una cotización a SSG Roher.'),
  fiscal: 'Av. José Antonio Anzoátegui, CC Anaco Center, pasillo Saime. Anaco, Anzoátegui.',
  lecheria: 'Edificio Y2K, Oficina 4-2, Av. Principal de Lechería. Lechería, Anzoátegui.',
  patio: 'Vía Lechozal, a 100 m del distribuidor Miranda. Anaco, Anzoátegui.',
  catalog: '/assets/catalogo-ssg-roher-2026.pdf',
};
const CLIENTS = ['PDVSA Gas', 'PDVSA Petrolero', 'Petrolera Sinovensa', 'Petromiranda', 'Refinería Puerto la Cruz'];

const NAV = [
  ['/', 'Inicio'], ['/nosotros/', 'Nosotros'], ['/servicios/', 'Servicios'],
  ['/procura/', 'Procura'], ['/proyectos/', 'Proyectos'], ['/contacto/', 'Contacto'],
];
const LEGAL = [
  ['/politica-hse-calidad/', 'Política HSE y Calidad'], ['/etica-y-cumplimiento/', 'Ética y cumplimiento'],
  ['/sostenibilidad/', 'Sostenibilidad'], ['/privacidad/', 'Privacidad'],
  ['/terminos/', 'Términos y condiciones'], ['/preguntas-frecuentes/', 'Preguntas frecuentes'],
];

/* ---------------- layout ---------------- */
function h1Lines(lines) {
  let i = 0;
  return lines.map((l) => `<span class="line"><span style="--i:${i++}">${l}</span></span>`).join(' ');
}

function layout({ url, title, description, body, ogImage = 'og-image' }) {
  const canonical = SITE + url;
  const navHtml = NAV.map(([href, label]) => `<a href="${href}"${href === url ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const ld = {
    '@context': 'https://schema.org', '@type': 'Organization', name: C.name, legalName: C.legal,
    url: SITE, logo: `${SITE}/assets/img/roher-logo-transparent-${imgMeta['roher-logo-transparent'].widths.at(-1)}.webp`,
    email: [C.email, C.email2], telephone: [C.phone1, C.phone2],
    address: { '@type': 'PostalAddress', streetAddress: 'Av. José Antonio Anzoátegui, CC Anaco Center', addressLocality: 'Anaco', addressRegion: 'Anzoátegui', addressCountry: 'VE' },
    areaServed: 'VE',
  };
  return `<!doctype html>
<html lang="es" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta name="theme-color" content="#0a1a2f">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_VE">
<meta property="og:site_name" content="SSG Roher, C.A.">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}/assets/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="preload" href="/assets/fonts/archivo-wdth.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/styles.css?v=${BUILD}">
<script>document.documentElement.classList.replace('no-js','js')</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${url !== '/' && !url.endsWith('.html') ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: title.split(' — ')[0], item: canonical }] })}</script>` : ''}
</head>
<body${url === '/' ? ' class="is-home"' : ''}>
<a class="skip" href="#main">Saltar al contenido</a>
<div class="utility"><div class="wrap">
  <div class="utility__contact">
    <a href="tel:${C.phone1}">${ic.phone}${C.phone1Label}</a>
    <a href="mailto:${C.email}">${ic.mail}${C.email}</a>
  </div>
  <span>Anaco, Anzoátegui · Venezuela</span>
</div></div>
<header class="header"><div class="wrap">
  <a class="brand" href="/" aria-label="SSG Roher, C.A. — Inicio">${img('roher-logo-transparent', 'SSG Roher', { sizes: '200px', eager: true })}</a>
  <nav class="nav" id="nav" aria-label="Principal">${navHtml}<a class="btn" href="/contacto/">Solicitar cotización ${ic.arrow}</a></nav>
  <div class="header__cta">
    <a class="btn" href="/contacto/">Solicitar cotización ${ic.arrow}</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav" aria-label="Abrir menú"><span></span></button>
  </div>
</div></header>
<main id="main">
${body}
</main>
<footer class="footer">
  <div class="wrap footer__top">
    <div class="footer__brand">
      ${img('roher-logo-transparent', 'SSG Roher', { sizes: '220px' })}
      <p>Servicios industriales, mantenimiento e ingeniería para la industria de petróleo y gas. Por más de una década forjando el futuro energético de Venezuela.</p>
    </div>
    <div><h2>Empresa</h2><ul>${NAV.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}</ul></div>
    <div><h2>Cumplimiento</h2><ul>${LEGAL.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}</ul></div>
    <div><h2>Contacto</h2><ul>
      <li><a href="tel:${C.phone1}">${C.phone1Label}</a></li>
      <li><a href="tel:${C.phone2}">${C.phone2Label}</a></li>
      <li><a href="mailto:${C.email}">${C.email}</a></li>
      <li><address>${C.fiscal}</address></li>
    </ul></div>
  </div>
  <div class="wrap footer__mark" aria-hidden="true">SSG ROHER</div>
  <div class="wrap footer__bottom">
    <span>© ${new Date().getFullYear()} ${C.legal} · RIF ${C.rif}</span>
    <span><a href="/privacidad/">Privacidad y Aviso Legal</a> · <a href="/terminos/">Términos</a></span>
    <span>Sitio desarrollado por <a href="https://qiuagency.com">Qiu Agency</a> de Qiu Capital Group, C.A. · RIF J-50880192-0</span>
  </div>
</footer>
<a class="wa" href="${C.wa}" target="_blank" rel="noopener" aria-label="Escribir por WhatsApp">${ic.wa}</a>
<script src="/assets/main.js?v=${BUILD}" defer></script>
</body>
</html>`;
}

/* ---------------- shared blocks ---------------- */
function pageHero({ image, alt, lines, lead, actions = true, primary = ['/contacto/', 'Solicitar cotización'], crumb = '' }) {
  return `<section class="hero page-hero">
  <div class="hero__media">${img(image, alt, { priority: true })}</div>
  <div class="hazard" aria-hidden="true"></div>
  <div class="wrap hero__inner">
    ${crumb ? `<nav class="crumbs" aria-label="Ruta" data-rise style="--d:0"><a href="/">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">${crumb}</span></nav>` : ''}
    <h1 class="display">${h1Lines(lines)}</h1>
    <p class="lead" data-rise style="--d:0">${lead}</p>
    ${actions ? `<div class="hero__actions" data-rise style="--d:1"><a class="btn" href="${primary[0]}">${primary[1]} ${ic.arrow}</a><a class="btn btn--ghost" href="${C.wa}" target="_blank" rel="noopener">${ic.wa} Escribir por WhatsApp</a></div>` : ''}
  </div>
</section>`;
}

function cta({ title = 'Hablemos de su operación', lead = 'Cuéntenos qué necesita y nuestro equipo le responderá con una propuesta técnica a la medida.', image = 'cta-band' } = {}) {
  return `<section class="cta">
  <div class="hazard" aria-hidden="true"></div>
  <div class="cta__media">${img(image, '', { sizes: '100vw' })}</div>
  <div class="wrap">
    <div><h2 class="h2">${title}</h2><p class="lead">${lead}</p>
      <div class="cta__actions"><a class="btn" href="/contacto/">Solicitar cotización ${ic.arrow}</a><a class="btn btn--ghost" href="${C.wa}" target="_blank" rel="noopener">${ic.wa} WhatsApp</a></div>
    </div>
    <div class="cta__call"><p>Atención directa 24/7</p><a href="tel:${C.phone1}">${C.phone1Label}</a><a href="tel:${C.phone2}">${C.phone2Label}</a></div>
  </div>
</section>`;
}

function steps({ items, navy = false, title, lead }) {
  return `<section class="section${navy ? ' section--navy' : ' section--white'}">
  <div class="wrap">
    <div class="section-head"><h2 class="h2">${title}</h2><p class="lead">${lead}</p></div>
    <div class="steps" data-steps>
      <div class="steps__media" aria-hidden="true">${items.map((s, i) => img(s.img, '', { sizes: '(max-width: 860px) 100vw, 45vw', cls: i === 0 ? 'is-on' : '' })).join('')}<span class="steps__count">01 / ${String(items.length).padStart(2, '0')}</span></div>
      <ol class="steps__list">${items.map((s, i) => `<li${i === 0 ? ' class="is-on"' : ''}><div class="step-img">${img(s.img, s.alt, { sizes: '100vw' })}</div><span class="step-n">${String(i + 1).padStart(2, '0')}</span><h3>${s.t}</h3><p>${s.d}</p></li>`).join('')}</ol>
    </div>
  </div>
</section>`;
}

const statement = (text, by = '', paper = false, photo = '') => `<section class="${paper ? 'section--white statement statement--paper' : 'section--navy statement'}${photo ? ' statement--photo' : ''}">${photo ? `<div class="statement__bg" aria-hidden="true">${img(photo, '', { sizes: '100vw' })}</div>` : ''}<div class="wrap"><p data-light>${text}</p>${by ? `<p class="by">${by}</p>` : ''}</div></section>`;

const marquee = () => {
  const items = CLIENTS.map((c) => `<li>${c}</li>`).join('');
  return `<section class="marquee" aria-label="Clientes"><div class="wrap marquee__head"><p>Trabajos ejecutados para los principales actores del sector energético</p><button class="marquee__toggle" type="button" aria-pressed="false">Pausar</button></div><div class="marquee__track"><ul>${items}</ul><ul aria-hidden="true">${items}</ul></div></section>`;
};
const statsBand = (items) => `<section class="stats" aria-label="Cifras"><div class="wrap stats__grid">${items.map(([n, pre, suf, txt, shown]) => `<div><strong data-count="${n}"${pre ? ` data-prefix="${pre}"` : ''}${suf ? ` data-suffix="${suf}"` : ''}>${shown}</strong><span>${txt}</span></div>`).join('')}</div></section>`;
const clientsBand = () => `<section class="clients" aria-label="Clientes"><div class="wrap"><p>Trabajos ejecutados para los principales actores del sector energético</p><ul>${CLIENTS.map((c) => `<li>${c}</li>`).join('')}</ul></div></section>`;

const catalogBlock = (h = 'Consulte nuestro catálogo de productos 2026') => `<div class="catalog">
  <div>
    <h2 class="h2">${h}</h2>
    <p class="lead" style="margin-top:20px">Modelos, medidas y códigos de referencia de herrajes, elementos de anclaje, postes y torres metálicas. Incluya el código, la cantidad y el punto de entrega en su solicitud.</p>
    <ul class="catalog__families">
      <li><strong>Herrajes y estructura</strong><span>Perchas, brazos, pletinas, abrazaderas y crucetas.</span></li>
      <li><strong>Anclaje y puesta a tierra</strong><span>Anclas de expansión, barras de anclaje y barras Copperweld.</span></li>
      <li><strong>Postes y torres metálicas</strong><span>Postes tubulares telescópicos, hexagonales y estructuras metálicas.</span></li>
    </ul>
    <div class="catalog__actions"><a class="btn btn--dark" href="${C.catalog}" target="_blank" rel="noopener">${ic.file} Abrir catálogo PDF</a><a class="btn btn--line" href="/contacto/">Solicitar cotización ${ic.arrow}</a></div>
    <p class="catalog__note">PDF · 9 páginas · 13 MB</p>
  </div>
  <a class="catalog__cover reveal" href="${C.catalog}" target="_blank" rel="noopener" aria-label="Abrir el catálogo de productos 2026 en PDF">${img('catalogo-ssg-roher-2026', 'Portada del catálogo de productos 2026 de SSG Roher', { sizes: '(max-width: 860px) 90vw, 440px' })}</a>
</div>`;

function docPage({ url, title, description, h, lead, updated, sections, extra = '' }) {
  const body = `<section class="doc-hero"><div class="wrap">
    <h1 class="h2">${h}</h1>
    <p class="lead">${lead}</p>
    <div class="doc-meta"><div>Última actualización<strong>${updated}</strong></div><div>Aprobada por<strong>Dirección General, SSG Roher, C.A.</strong></div></div>
  </div></section>
  <section class="section section--tight"><div class="wrap doc">
    <nav class="doc__toc" aria-label="En esta página"><p>En esta página</p>${sections.map(([t], i) => `<a href="#s${i + 1}">${t}</a>`).join('')}</nav>
    <div class="doc__body">${sections.map(([t, p], i) => `<section id="s${i + 1}"><h2>${t}</h2><p>${p}</p></section>`).join('')}${extra}</div>
  </div></section>`;
  return { url, title, description, body };
}

/* ---------------- pages ---------------- */
function pages() {
  const P = [];

  /* HOME */
  P.push({
    url: '/',
    title: 'SSG Roher, C.A. — Servicios Industriales de Petróleo y Gas',
    description: 'Soluciones industriales y mantenimiento crítico en hidrocarburos. Disponibilidad operativa y respuesta 24/7 en campo. Solicite su cotización.',
    body: `
<section class="hero hero--home">
  <div class="hero__media">
    ${img('hero', 'Personal técnico trabajando sobre un gasoducto en campo', { priority: true, cls: 'hero__poster' })}
    <video class="hero__video" muted loop playsinline preload="none" aria-hidden="true" data-src="/assets/roher-campo.mp4"></video>
  </div>
  <button class="hero__pause" type="button" aria-pressed="false" hidden><span class="hero__pause-ic" aria-hidden="true"></span><span class="hero__pause-txt">Pausar video</span></button>
  <div class="wrap hero__inner">
    <p class="hero__place" data-rise style="--d:0">${ic.pin} Anaco · Lechería — Anzoátegui, Venezuela</p>
    <h1 class="display display--xl">${h1Lines(['Servicios industriales y', 'mantenimiento <em>crítico</em>', 'para petróleo y gas'])}</h1>
    <div class="hero__grid">
      <div>
        <p class="lead" data-rise style="--d:1">Protegemos la disponibilidad de sus activos con ejecución técnica, cumplimiento riguroso y capacidad de respuesta 24/7 en campo.</p>
        <div class="hero__actions" data-rise style="--d:2"><a class="btn" href="/contacto/">Solicitar cotización ${ic.arrow}</a><a class="btn btn--ghost" href="/servicios/">Ver servicios</a></div>
      </div>
      <aside class="sos" data-rise style="--d:3" aria-label="Atención de emergencias">
        <p class="sos__label"><span class="sos__dot" aria-hidden="true"></span>Respuesta en campo 24/7</p>
        <p class="sos__title">¿Una falla o emergencia en su instalación?</p>
        <a class="sos__phone" href="tel:${C.phone1}">${ic.phone}<span>${C.phone1Label}</span></a>
        <a class="btn btn--wa" href="${C.wa}" target="_blank" rel="noopener">${ic.wa} Escribir por WhatsApp</a>
      </aside>
    </div>
  </div>
  <div class="hazard" aria-hidden="true"></div>
</section>
${marquee()}
<section class="stats" aria-label="SSG Roher en cifras">
  <div class="wrap stats__grid">
    <div><strong data-count="10" data-prefix="+">+10</strong><span>años de trayectoria en el sector energético</span></div>
    <div><strong data-count="24" data-suffix="/7">24/7</strong><span>respuesta en campo para mantenimiento crítico</span></div>
    <div><strong data-count="5" data-prefix="+">+5</strong><span>clientes líderes de la industria de hidrocarburos</span></div>
    <div><strong data-count="4">4</strong><span>líneas de negocio integradas, de la ingeniería al campo</span></div>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="section-head"><h2 class="h2">Su operación no puede detenerse</h2><p class="lead">Respondemos a los desafíos de infraestructura crítica con planificación, precisión técnica y equipos preparados para actuar cuando cada hora de producción cuenta.</p></div>
    <div class="pillars">
      <article class="pillar"><div class="pillar__img">${img('proyecto-12', 'Trabajo de reemplazo de tuberías', { sizes: '(max-width: 560px) 100vw, (max-width: 1024px) 50vw, 25vw' })}</div><h3 class="h3">Calidad garantizada</h3><p>Cada intervención se ejecuta bajo normativa internacional y controles de calidad estrictos.</p></article>
      <article class="pillar"><div class="pillar__img">${img('proyecto-13', 'Personal ejecutando una prueba hidrostática', { sizes: '(max-width: 560px) 100vw, (max-width: 1024px) 50vw, 25vw' })}</div><h3 class="h3">Personal calificado</h3><p>Equipo élite altamente capacitado que acompaña cada proyecto de principio a fin.</p></article>
      <article class="pillar"><div class="pillar__img">${img('proyecto-14', 'Personal realizando mantenimiento de transformadores', { sizes: '(max-width: 560px) 100vw, (max-width: 1024px) 50vw, 25vw' })}</div><h3 class="h3">Respuesta 24/7</h3><p>Optimizamos el rendimiento de sus activos reduciendo al mínimo los tiempos de parada.</p></article>
      <article class="pillar"><div class="pillar__img">${img('proyecto-15', 'Cuadrilla atendiendo una reparación de fuga en campo', { sizes: '(max-width: 560px) 100vw, (max-width: 1024px) 50vw, 25vw' })}</div><h3 class="h3">Seguridad operacional</h3><p>Resultados técnicos superiores respaldados por más de una década de trayectoria.</p></article>
    </div>
  </div>
</section>
<section class="section section--navy risks-sec">
  <div class="wrap">
    <div class="section-head section-head--center"><h2 class="h2">Riesgos que evitamos en su operación</h2><p class="lead">Cada hora de parada cuesta producción. Atacamos el problema antes de que detenga sus activos.</p></div>
    <div class="risks">
      <article class="risk"><span class="risk__ic">${ic.clock}</span><h3>Paradas no planificadas</h3><p>Paradas de planta programadas y preventivas para reducir al mínimo los tiempos de inactividad.</p></article>
      <article class="risk"><span class="risk__ic">${ic.drop}</span><h3>Fugas y fallas en líneas</h3><p>Atención de fallas y explosiones en poliductos y gasoductos, con respuesta 24/7 en campo.</p></article>
      <article class="risk"><span class="risk__ic">${ic.gear}</span><h3>Equipos fuera de servicio</h3><p>Mantenimiento de equipos rotativos, estáticos e instrumentación para sostener la disponibilidad.</p></article>
      <article class="risk"><span class="risk__ic">${ic.warn}</span><h3>Riesgos HSE en campo</h3><p>Identificación de peligros y análisis de riesgo antes de cada tarea, con permisos de trabajo vigentes.</p></article>
    </div>
  </div>
</section>
<section class="section section--navy">
  <div class="wrap">
    <div class="section-head"><h2 class="h2">Cuatro líneas de servicio para activos críticos</h2><p class="lead">Cubrimos el ciclo completo de sus activos: desde la ingeniería hasta la ejecución en campo y el suministro de materiales.</p></div>
    <div class="svc-cards">
      ${[
        ['gerencia', 'proyecto-13', 'Prueba hidrostática en campo', 'Gerencia de proyectos', 'Dirección, planificación y control de todas las fases, con procura oportuna de materiales y equipos.'],
        ['ingenieria', 'cta-band', 'Válvulas e instalaciones de una planta de hidrocarburos', 'Ingeniería y consultoría', 'Diseño y cálculo estructural, supervisión de obras civiles y montajes mecánicos, inspección técnica.'],
        ['campo', 'proyecto-12', 'Reemplazo de tuberías en un gasoducto', 'Servicios de campo', 'Reparación crítica de poliductos y gasoductos, paradas de planta, ensayos no destructivos y electricidad.'],
        ['mantenimiento', 'proyecto-17', 'Mantenimiento de enfriadores', 'Mantenimiento industrial', 'Equipos rotativos y estáticos, instrumentación y control para maximizar la disponibilidad operativa.'],
      ].map(([id, im, alt, t, d], i) => `<a class="svc-card" href="/servicios/#${id}">${img(im, alt, { sizes: '(max-width: 760px) 100vw, 50vw' })}<div class="svc-card__body"><span class="svc-card__n">0${i + 1}</span><h3>${t}</h3><p>${d}</p><span class="svc-card__more">Ver servicio ${ic.arrow}</span></div></a>`).join('')}
    </div>
  </div>
</section>
${steps({
  title: 'Cómo trabajamos en cada intervención',
  lead: 'Un método de cuatro etapas que llevamos a campo en cada servicio, del diagnóstico a la entrega del informe técnico.',
  items: [
    { t: 'Evaluación técnica', d: 'Levantamiento en sitio y diagnóstico del activo para definir el alcance real del trabajo.', img: 'proyecto-19', alt: 'Limpieza de recipientes y reparación de compresores' },
    { t: 'Planificación y HSE', d: 'Alcance, cronograma, análisis de riesgos y permisos de trabajo antes de mover una sola herramienta.', img: 'about', alt: 'Cuadrilla instalando tubería en campo' },
    { t: 'Ejecución en campo', d: 'Personal calificado y supervisión técnica permanente durante toda la intervención.', img: 'proyecto-12', alt: 'Reemplazo de tuberías en campo' },
    { t: 'Entrega y soporte', d: 'Pruebas, informe técnico y acompañamiento posterior para asegurar la continuidad operativa.', img: 'proyecto-13', alt: 'Prueba hidrostática' },
  ],
})}
<section class="section">
  <div class="wrap">${catalogBlock('Suministros para su próximo proyecto')}</div>
</section>
<section class="seq" data-seq aria-label="Principios de SSG Roher">
  <div class="seq__stage">
    <p class="seq__line">Su operación no puede detenerse.</p>
    <p class="seq__line">Ninguna tarea es tan urgente como para hacerla de forma insegura.</p>
    <p class="seq__line">Más de una década forjando el futuro energético de Venezuela.</p>
    <div class="seq__bar" aria-hidden="true"><span></span></div>
  </div>
</section>
<section class="section section--white">
  <div class="wrap hse">
    <div class="hse__img reveal">${img('about', 'Cuadrilla instalando tubería en campo', { sizes: '(max-width: 860px) 100vw, 50vw' })}</div>
    <div>
      <h2 class="h2">Seguridad, calidad y continuidad en cada frente de trabajo</h2>
      <ul class="ticks">
        <li>${ic.check}<div><strong>Cultura de prevención</strong>La identificación temprana de riesgos es el pilar de nuestra gestión.</div></li>
        <li>${ic.check}<div><strong>Excelencia técnica</strong>Servicios bajo los más altos estándares de precisión y normativa internacional.</div></li>
        <li>${ic.check}<div><strong>Sostenibilidad ambiental</strong>Manejo responsable de recursos y desechos para mitigar el impacto ecológico.</div></li>
        <li>${ic.check}<div><strong>Continuidad operativa</strong>Compromiso total con reducir los tiempos de parada de nuestros clientes.</div></li>
      </ul>
      <div style="margin-top:32px"><a class="link" href="/politica-hse-calidad/">Leer la política HSE y de calidad ${ic.arrow}</a></div>
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="section-head"><h2 class="h2">Trabajos que respaldan nuestra capacidad</h2><p class="lead">Experiencia real en infraestructura, mantenimiento y respuesta crítica para actores líderes del sector energético.</p></div>
    <div class="mosaic">
      ${[
        ['proyecto-11', 'Desmantelamiento de tuberías', '(max-width: 760px) 100vw, 66vw'],
        ['proyecto-18', 'Reparación de un tanque de almacenamiento', '(max-width: 760px) 50vw, 33vw'],
        ['proyecto-20', 'Mantenimiento de actuadores e intercambiadores', '(max-width: 760px) 50vw, 33vw'],
        ['proyecto-21', 'Obras civiles industriales', '(max-width: 760px) 50vw, 33vw'],
        ['proyecto-lineas', 'Conexión de líneas de producción', '(max-width: 760px) 50vw, 33vw'],
        ['proyecto-15', 'Reparación de fuga en campo', '(max-width: 760px) 50vw, 33vw'],
      ].map(([im, alt, sz]) => `<a href="/proyectos/" aria-label="Ver proyectos: ${alt.toLowerCase()}">${img(im, alt, { sizes: sz })}<span class="mosaic__go" aria-hidden="true">Ver proyectos ${ic.arrow}</span></a>`).join('')}
    </div>
    <div class="after-grid"><p class="muted">Proyectos para PDVSA Gas, PDVSA Petrolero, Petrolera Sinovensa, Petromiranda y la Refinería Puerto la Cruz.</p><a class="btn btn--line" href="/proyectos/">Ver proyectos ${ic.arrow}</a></div>
  </div>
</section>
${cta({ title: 'Una respuesta técnica comienza aquí' })}`,
  });

  /* NOSOTROS */
  P.push({
    url: '/nosotros/',
    title: 'Nosotros — SSG Roher, C.A.',
    description: 'Conozca la misión, visión y valores de SSG Roher, C.A., aliado en infraestructura crítica de hidrocarburos en Venezuela.',
    body: `${pageHero({ crumb: 'Nosotros', image: 'about', alt: 'Cuadrilla instalando tubería en campo', lines: ['El aliado más confiable', 'en infraestructura crítica'], lead: 'Empresa venezolana especializada en servicios industriales, mantenimiento de infraestructura crítica, ingeniería y gerencia de proyectos para los sectores de petróleo y gas.' })}
<section class="section section--white">
  <div class="wrap split">
    <div class="split__media reveal">${img('proyecto-19', 'Limpieza de recipientes y reparación de compresores', { sizes: '(max-width: 860px) 100vw, 50vw' })}</div>
    <div>
      <h2 class="h2">Más de una década respondiendo en campo</h2>
      <div class="prose muted"><p>SSG Roher, C.A. es una empresa venezolana especializada en servicios industriales, mantenimiento de infraestructura crítica, ingeniería y gerencia de proyectos para los sectores de petróleo y gas.</p><p>Por más de una década, nuestro equipo ha respondido a desafíos operacionales en campo con precisión técnica, capacidad de respuesta y un compromiso permanente con la seguridad, la calidad y la continuidad de las operaciones.</p></div>
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap mv mv--dark">
    <article><h2 class="h3" style="font-size:clamp(1.5rem,2.2vw,2rem)">Misión</h2><p>Proveer soluciones inmediatas y definitivas ante emergencias en la infraestructura de hidrocarburos, garantizando la continuidad operativa y la integridad de la infraestructura energética mediante servicios de alta precisión y de un equipo élite altamente capacitado, optimizando el rendimiento de los activos y minimizando los tiempos de inactividad crítica. Nuestra misión es garantizar el control de crisis y la continuidad operativa, priorizando siempre la seguridad técnica y la eficiencia bajo presión.</p></article>
    <article><h2 class="h3" style="font-size:clamp(1.5rem,2.2vw,2rem)">Visión</h2><p>Consolidarnos como el aliado más confiable en mantenimiento de infraestructura crítica, garantizando la máxima disponibilidad operativa mediante soluciones técnicas de alta precisión. Buscamos transformar la gestión de activos en los sectores de petróleo y gas a través de la excelencia en la ejecución.</p></article>
  </div>
</section>
${statement('Por más de una década forjando el futuro energético de Venezuela.', 'SSG Roher, C.A.', false, 'hero')}
<section class="section">
  <div class="wrap">
    <div class="section-head"><h2 class="h2">Los valores que nos definen</h2><p class="lead">Seis principios que guían cada intervención, desde la planificación hasta la entrega en campo.</p></div>
    <div class="values">
      ${[
        ['proyecto-12', 'Reemplazo de tuberías', 'Excelencia técnica', 'Ejecución de servicios bajo los más altos estándares de precisión y normativa internacional.'],
        ['proyecto-13', 'Prueba hidrostática', 'Cultura de prevención', 'La identificación temprana de riesgos es el pilar de nuestra gestión, asegurando entornos de trabajo protegidos y eficientes.'],
        ['proyecto-14', 'Mantenimiento de transformadores', 'Sostenibilidad ambiental', 'Mitigación del impacto ecológico mediante prácticas responsables en el manejo de recursos y desechos.'],
        ['proyecto-15', 'Reparación de fuga en campo', 'Compromiso con la calidad', 'Nos regimos por los más altos estándares internacionales para entregar resultados técnicos superiores en cada intervención mecánica o civil.'],
        ['proyecto-16', 'Reparación de tuberías', 'Continuidad operativa', 'Compromiso total con la reducción de tiempos de parada y la eficiencia en los procesos de nuestros clientes.'],
        ['proyecto-17', 'Mantenimiento de enfriadores', 'Capacidad de respuesta', 'Agilidad y disposición inmediata para resolver desafíos críticos en campo.'],
      ].map(([im, alt, t, d]) => `<article class="value"><div class="value__img">${img(im, alt, { sizes: '(max-width: 560px) 100vw, (max-width: 960px) 50vw, 33vw' })}</div><h3 class="h3">${t}</h3><p>${d}</p></article>`).join('')}
    </div>
  </div>
</section>
<section class="section section--white">
  <div class="wrap">
    <div class="section-head"><h2 class="h2">Dónde operamos</h2><p class="lead">Desde el estado Anzoátegui atendemos operaciones en campo según los requerimientos de cada cliente.</p></div>
    <div class="places">
      <article class="place"><span class="place__ic">${ic.pin}</span><h3 class="h3">Dirección fiscal</h3><p>${C.fiscal}</p></article>
      <article class="place"><span class="place__ic">${ic.pin}</span><h3 class="h3">Oficina Lechería</h3><p>${C.lecheria}</p></article>
      <article class="place"><span class="place__ic">${ic.pin}</span><h3 class="h3">Patio operacional</h3><p>${C.patio}</p></article>
    </div>
  </div>
</section>
${marquee()}
<section class="section">
  <div class="wrap">
    <div class="section-head"><h2 class="h2">Políticas corporativas</h2><p class="lead">Las políticas que rigen nuestra conducta, nuestra gestión de seguridad, salud, ambiente y calidad, y nuestro compromiso con las personas y las comunidades.</p></div>
    <nav class="policy-links" aria-label="Políticas">
      <a href="/politica-hse-calidad/">Política HSE y Calidad ${ic.arrow}</a>
      <a href="/etica-y-cumplimiento/">Código de Ética y Conducta ${ic.arrow}</a>
      <a href="/sostenibilidad/">Sostenibilidad y Derechos Humanos ${ic.arrow}</a>
      <a href="/privacidad/">Privacidad y Aviso Legal ${ic.arrow}</a>
    </nav>
  </div>
</section>
${cta()}`,
  });

  /* SERVICIOS */
  const lob = (n, id, image, alt, title, intro, items, theme) => `<section class="lob-sec lob-sec--${theme}" id="${id}">
    <div class="wrap lob">
      <div class="lob__media"><div class="lob__frame reveal">${img(image, alt, { sizes: '(max-width: 860px) 100vw, 50vw' })}</div><span class="lob__n" aria-hidden="true">0${n}</span></div>
      <div><h2 class="h2">${title}</h2><p class="lead">${intro}</p>
        <ul class="lob__items">${items.map(([a, b]) => `<li>${ic.check}<div><strong>${a}</strong><span>${b}</span></div></li>`).join('')}</ul>
        <a class="btn ${theme === 'navy' ? '' : 'btn--dark'}" href="/contacto/" style="margin-top:32px">Cotizar ${title.toLowerCase()} ${ic.arrow}</a>
      </div>
    </div>
  </section>`;
  P.push({
    url: '/servicios/',
    title: 'Servicios — SSG Roher, C.A.',
    description: 'Gerencia de proyectos, ingeniería y consultoría, servicios de campo y mantenimiento industrial para el sector petrolero y de gas. Solicite su cotización.',
    body: `${pageHero({ crumb: 'Servicios', image: 'cta-band', alt: 'Válvulas e instalaciones de una planta de hidrocarburos', lines: ['Servicios para el ciclo', 'completo de sus activos'], lead: 'Cuatro líneas de negocio integradas para cubrir el ciclo completo de sus activos: desde la ingeniería hasta la ejecución en campo.' })}
<nav class="subnav" aria-label="Líneas de servicio"><div class="wrap">
  <a href="#gerencia"><span>01</span>Gerencia de proyectos</a><a href="#ingenieria"><span>02</span>Ingeniería y consultoría</a><a href="#campo"><span>03</span>Servicios de campo</a><a href="#mantenimiento"><span>04</span>Mantenimiento industrial</a>
</div></nav>
${lob(1, 'gerencia', 'proyecto-13', 'Personal ejecutando una prueba hidrostática', 'Gerencia de proyectos', 'Dirigimos, planificamos y administramos todas las fases del proyecto, asegurando que cada una cumpla con los estándares de calidad y seguridad requeridos.', [
  ['Seguimiento de hitos', 'Metodologías de control para cada fase, del arranque al cierre.'],
  ['Procura coordinada', 'Adquisición de materiales y equipos especializados con disponibilidad oportuna en sitio.'],
  ['Calidad y seguridad', 'Cada fase verificada contra los estándares exigidos por el cliente.'],
], 'white')}
${lob(2, 'ingenieria', 'proyecto-21', 'Cuadrilla ejecutando obras civiles industriales', 'Ingeniería y consultoría', 'Diseño y cálculo de proyectos estructurales, gestión y supervisión técnica de obras civiles y montajes mecánicos industriales, e inspección técnica de sistemas.', [
  ['Diseño y cálculo', 'Proyectos estructurales, memorias de cálculo para fundaciones y cómputos métricos de materiales.'],
  ['Gestión de proyectos', 'Supervisión técnica de obras civiles y montajes mecánicos industriales.'],
  ['Inspección técnica', 'Evaluación de sistemas de análisis de procesos y monitoreo.'],
], 'paper')}
${lob(3, 'campo', 'proyecto-15', 'Cuadrilla atendiendo una reparación de fuga en campo', 'Servicios de campo', 'Atención especializada en campo para emergencias y operaciones continuas.', [
  ['Reparación crítica', 'Atención de fallas y explosiones en poliductos y gasoductos.'],
  ['Mantenimiento industrial', 'Ejecución de paradas de planta programadas y preventivas.'],
  ['Ensayos no destructivos', 'Suministro y pruebas de tintes, líquidos penetrantes, phase array y partículas magnéticas.'],
  ['Electricidad', 'Tendidos de alta y baja tensión, transformadores, interruptores, variadores de frecuencia y power house.'],
], 'navy')}
${lob(4, 'mantenimiento', 'proyecto-17', 'Mantenimiento de enfriadores', 'Mantenimiento industrial', 'Mantenimiento integral de activos para maximizar la disponibilidad operativa.', [
  ['Equipos rotativos', 'Turbinas, motores eléctricos, bombas centrífugas y reciprocantes, compresores.'],
  ['Equipos estáticos', 'Tanques, válvulas, actuadores, intercambiadores de calor, torres de procesos, separadores, serpentines.'],
  ['Instrumentación', 'Calibración de instrumentos, diagnóstico de PLCs, pruebas de lazos, revisión de válvulas y actuadores.'],
], 'white')}
${marquee()}
${statement('Proyectos críticos ejecutados con éxito para PDVSA Gas, PDVSA Petrolero, Petrolera Sinovensa, Petromiranda y la Refinería Puerto la Cruz.', '<a class="link" href="/proyectos/" style="color:#fff">Ver proyectos ' + ic.arrow + '</a>', false, 'proyecto-11')}
${cta({ image: 'hero' })}`,
  });

  /* PROCURA */
  P.push({
    url: '/procura/',
    title: 'Procura y Suministro de Materiales — SSG Roher, C.A.',
    description: 'Procura y suministro de materiales, repuestos y equipos especializados para operaciones de petróleo y gas: tubulares y accesorios, válvulas y actuadores, repuestos de equipos, materiales eléctricos, consumibles de END y logística de entrega en sitio.',
    body: `${pageHero({ crumb: 'Procura', image: 'proyecto-lineas', alt: 'Técnico ejecutando conexión de líneas de producción', lines: ['Procura y suministro', 'de materiales'], lead: 'Coordinamos la adquisición, verificación y entrega de materiales, repuestos y equipos especializados que su operación requiere, con seguimiento técnico desde el requerimiento hasta la entrega en sitio.' })}
<section class="section section--white"><div class="wrap">${catalogBlock()}</div></section>
<section class="section">
  <div class="wrap">
    <div class="section-head"><h2 class="h2">Familias de suministro</h2><p class="lead">Abastecemos las partidas que sostienen el mantenimiento y la construcción de infraestructura crítica, trabajando sobre la especificación técnica que usted defina.</p></div>
    <div class="fam-grid">
      ${[
        ['Tubulares y accesorios', 'Tuberías, conexiones, bridas, pernos y juntas para líneas de producción, poliductos y gasoductos, conforme a la especificación técnica de cada proyecto.'],
        ['Válvulas y actuadores', 'Válvulas y actuadores para líneas de proceso y servicios de instrumentación, con verificación dimensional y documental previa a la entrega.'],
        ['Repuestos de equipos estáticos y rotativos', 'Componentes para tanques, intercambiadores de calor, serpentines, separadores, bombas, compresores, turbinas y motores eléctricos.'],
        ['Materiales eléctricos y de instrumentación', 'Materiales para tendidos de alta y baja tensión, transformadores, interruptores, variadores de frecuencia, instrumentos y sistemas de control.'],
        ['Consumibles para ensayos no destructivos', 'Suministro de tintes, líquidos penetrantes y consumibles para pruebas de phase array y partículas magnéticas.'],
        ['Apoyo logístico y transporte', 'Volquetas, camiones vacuum y equipos de carga mayor y menor para el traslado de materiales y el apoyo de operaciones en campo.'],
      ].map(([t, d], i) => `<article class="fam"><span class="fam__ic">${[ic.pipe, ic.valve, ic.gear, ic.bolt, ic.flask, ic.truck][i]}</span><h3 class="h3">${t}</h3><p>${d}</p></article>`).join('')}
    </div>
  </div>
</section>
${steps({
  navy: true,
  title: 'Un solo interlocutor, del requerimiento a la entrega',
  lead: 'Seis etapas con seguimiento técnico para que los materiales lleguen completos, verificados y a tiempo al frente de trabajo.',
  items: [
    { t: 'Requerimiento y especificación', d: 'Levantamos el requerimiento junto a su equipo técnico y confirmamos especificación, cantidades, condiciones de servicio y punto de entrega.', img: 'proyecto-lineas', alt: 'Conexión de líneas de producción' },
    { t: 'Búsqueda y evaluación de proveedores', d: 'Identificamos proveedores, solicitamos ofertas y evaluamos cumplimiento técnico, plazos de despacho y condiciones comerciales.', img: 'proyecto-16', alt: 'Reparación de tuberías' },
    { t: 'Cotización comparativa y aprobación', d: 'Presentamos la comparación técnica y comercial para su aprobación antes de emitir la orden de compra.', img: 'proyecto-20', alt: 'Actuadores e intercambiadores' },
    { t: 'Seguimiento del pedido', d: 'Realizamos el seguimiento de la fabricación y del despacho, anticipando desviaciones que puedan afectar su cronograma.', img: 'proyecto-18', alt: 'Reparación de tanque' },
    { t: 'Verificación y documentación', d: 'Verificamos los materiales y la documentación asociada según lo exigido en la orden de compra y en la especificación aplicable.', img: 'proyecto-14', alt: 'Mantenimiento de transformadores' },
    { t: 'Entrega en sitio', d: 'Coordinamos el despacho y la entrega en el punto acordado: patio operacional, instalación o frente de trabajo.', img: 'about', alt: 'Cuadrilla instalando tubería en campo' },
  ],
})}
<section class="section section--white">
  <div class="wrap">
    <div class="section-head"><h2 class="h2">Cómo acompañamos cada requerimiento</h2><p class="lead">Tres modalidades de abastecimiento según el momento de su operación.</p></div>
    <div class="grid3">
      <article><h3 class="h3">Paradas de planta</h3><p>Materiales y repuestos concentrados en la ventana de ejecución, con prioridad en los ítems que condicionan la ruta crítica.</p></article>
      <article><h3 class="h3">Atención de emergencias</h3><p>Respuesta inmediata para repuestos y consumibles que permiten restituir la operación en el menor tiempo posible.</p></article>
      <article><h3 class="h3">Proyectos y ampliaciones</h3><p>Abastecimiento planificado por partidas, alineado con el cronograma de ingeniería, suministro y construcción.</p></article>
    </div>
  </div>
</section>
${cta({ title: 'Envíenos su lista de materiales', lead: 'Indíquenos especificación, cantidades y punto de entrega, y nuestro equipo le responderá con una propuesta de procura a la medida de su operación.' })}`,
  });

  /* PROYECTOS */
  const PROJ = [
    ['proyecto-13', 'Prueba hidrostática', 'Evaluación de pozos con compromisos volumétricos asociados al mantenimiento y crecimiento de la producción del Distrito Gas Anaco.', '2016'],
    ['proyecto-lineas', 'Conexión de líneas de producción', 'Evaluación de nuevas estrategias de explotación en campos La Ceiba, Cerro Pelado, Quiamare y La Vieja.', ''],
    ['proyecto-12', 'Reemplazo de tuberías', 'Reemplazo de tuberías de 24 metros en el gasoducto de 26 pulgadas, progresivas 72+140 y 73+350.', ''],
    ['proyecto-15', 'Reparación de fuga en campo', 'Suministro del servicio de equipos de carga mayor y carga menor como apoyo a las operaciones de PDVSA Gas Anaco.', ''],
    ['proyecto-16', 'Reparación de tuberías', 'Mantenimiento y reparación de motores eléctricos de los enfriadores del Tren B de la Planta de Extracción San Joaquín.', ''],
    ['proyecto-18', 'Reparación de tanque de almacenamiento', 'Restitución de la condición normal de operación del sistema Jusepín–criogénico San Joaquín tras evento de fuga, incendio y explosión, en trampas de envío y recibo de los lazos de 36" y 26" de la estación de válvulas Aguasay 5A.', ''],
    ['proyecto-14', 'Mantenimiento de transformadores', 'Corrección del gasoducto de 12" sector Barbacoa, progresiva 000-075, área operacional Puerto La Cruz.', ''],
    ['proyecto-11', 'Desmantelamiento de tuberías', 'Reparación en el poliducto de 16" San Joaquín – Jose mediante instalación de camisas de acero de refuerzo y aplicación de revestimiento.', ''],
    ['proyecto-19', 'Limpieza de recipientes y reparación de compresores', 'Mantenimiento del intercambiador criogénico de tope de la desetanizadora y rectificadora de la Planta de Extracción Jusepín.', ''],
  ];
  const WORK = [
    ['proyecto-11', 'Desmantelamiento de tuberías'],
    ['proyecto-13', 'Prueba hidrostática'],
    ['proyecto-15', 'Reparación de fugas'],
    ['proyecto-16', 'Reparación de tuberías'],
    ['proyecto-17', 'Mantenimiento de enfriadores'],
    ['proyecto-18', 'Reparación y mantenimiento de tanques de crudo'],
    ['proyecto-19', 'Limpieza de recipientes a presión y reparación de compresores'],
    ['proyecto-20', 'Mantenimiento de actuadores e intercambiadores de calor'],
    ['proyecto-14', 'Mantenimiento de transformadores'],
    ['proyecto-21', 'Obras civiles'],
  ];
  P.push({
    url: '/proyectos/',
    title: 'Proyectos — SSG Roher, C.A.',
    description: 'Trabajos ejecutados para PDVSA Gas, PDVSA Petrolero, Petrolera Sinovensa, Petromiranda y la Refinería Puerto la Cruz. Galería de proyectos de SSG Roher, C.A.',
    body: `${pageHero({ crumb: 'Proyectos', image: 'proyecto-12', alt: 'Reemplazo de tuberías en un gasoducto durante la noche', lines: ['Proyectos ejecutados', 'para la industria energética'], lead: 'Experiencia que respalda nuestro nombre: proyectos críticos ejecutados con éxito para los principales actores de la industria de hidrocarburos en Venezuela.' })}
${marquee()}
${statsBand([[9, '', '', 'contratos destacados para PDVSA Gas en el oriente del país', '9'], [5, '+', '', 'clientes líderes de la industria de hidrocarburos', '+5'], [10, '+', '', 'años de trayectoria en el sector energético', '+10'], [24, '', '/7', 'respuesta en campo para mantenimiento crítico', '24/7']])}
<section class="section">
  <div class="wrap">
    <div class="section-head"><h2 class="h2">Trabajos para PDVSA Gas en el oriente del país</h2><p class="lead">Una selección de contratos ejecutados en gasoductos, poliductos, plantas de extracción y estaciones de válvulas.</p></div>
    <div class="pcards">
      ${PROJ.map(([im, alt, t, y], i) => `<article class="pcard"><div class="pcard__img">${img(im, alt, { sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw' })}<span class="pcard__n">${String(i + 1).padStart(2, '0')}</span></div><div class="pcard__body"><p class="pcard__client">PDVSA Gas, S.A.${y ? ` · ${y}` : ''}</p><h3>${t}</h3></div></article>`).join('')}
    </div>
  </div>
</section>
<section class="section section--navy">
  <div class="wrap">
    <div class="section-head"><h2 class="h2">Galería de trabajos en campo</h2><p class="lead">Seleccione un tipo de trabajo para ver la evidencia en campo.</p></div>
    <div class="worktypes" data-worktypes>
      <div class="worktypes__list" role="group" aria-label="Tipos de trabajo">${WORK.map(([, t], i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${t}${ic.arrow}</button>`).join('')}</div>
      <div class="worktypes__stage">${WORK.map(([im, t], i) => img(im, t, { sizes: '(max-width: 860px) 100vw, 60vw', cls: i === 0 ? 'is-on' : '' })).join('')}</div>
    </div>
  </div>
</section>
${cta()}`,
  });

  /* CONTACTO */
  P.push({
    url: '/contacto/',
    title: 'Contacto y Cotizaciones — SSG Roher, C.A.',
    description: 'Solicite una cotización para servicios de campo, mantenimiento industrial, ingeniería y gerencia de proyectos. Respuesta ágil del equipo de SSG Roher, C.A.',
    body: `${pageHero({ crumb: 'Contacto', image: 'proyecto-13', alt: 'Personal ejecutando una prueba hidrostática', lines: ['Solicite su cotización'], primary: ['#quote', 'Completar el formulario'], lead: 'Complete el formulario y nuestro equipo comercial le responderá con una propuesta técnica a la medida. ¿Prefiere una respuesta inmediata? Escríbanos por WhatsApp.' })}
<section class="section">
  <div class="wrap contact">
    <form class="form" id="quote" novalidate>
      <h2 class="h2">Datos de su solicitud</h2>
      <p class="muted" style="margin-top:10px">Los campos marcados con <span aria-hidden="true">*</span><span class="sr-only">asterisco</span> son obligatorios. Cuanto más detalle técnico incluya, más precisa será la propuesta.</p>
      <div class="form__grid">
        <div class="field"><label for="f-nombre">Nombre <span class="req" aria-hidden="true">*</span></label><input id="f-nombre" name="nombre" autocomplete="name" required maxlength="80" aria-describedby="e-nombre"><span class="err" id="e-nombre">Indique su nombre.</span></div>
        <div class="field"><label for="f-empresa">Empresa</label><input id="f-empresa" name="empresa" autocomplete="organization" maxlength="120"></div>
        <div class="field"><label for="f-correo">Correo <span class="req" aria-hidden="true">*</span></label><input id="f-correo" name="correo" type="email" autocomplete="email" required maxlength="120" aria-describedby="e-correo"><span class="err" id="e-correo">Indique un correo válido.</span></div>
        <div class="field"><label for="f-telefono">Teléfono <span class="req" aria-hidden="true">*</span></label><input id="f-telefono" name="telefono" type="tel" autocomplete="tel" required maxlength="30" aria-describedby="e-telefono"><span class="err" id="e-telefono">Indique un teléfono de contacto.</span></div>
        <div class="field field--full"><label for="f-servicio">Servicio o producto de interés</label><select id="f-servicio" name="servicio"><option value="">Seleccione una opción</option><option>Gerencia de proyectos</option><option>Ingeniería y consultoría</option><option>Servicios de campo</option><option>Mantenimiento industrial</option><option>Procura y suministro de materiales</option><option>Catálogo de productos 2026</option><option>Otro</option></select></div>
        <div class="field field--full"><label for="f-mensaje">Descripción del trabajo <span class="req" aria-hidden="true">*</span></label><textarea id="f-mensaje" name="mensaje" required maxlength="2000" aria-describedby="e-mensaje" placeholder="Alcance, ubicación, plazos, códigos y cantidades si aplica"></textarea><span class="err" id="e-mensaje">Describa brevemente el trabajo.</span></div>
        <div class="field field--full"><label class="consent"><input type="checkbox" name="consent" required aria-describedby="e-consent"> <span>Acepto el tratamiento de mis datos según la <a href="/privacidad/">Política de Privacidad</a>. <span class="req" aria-hidden="true">*</span></span></label><span class="err" id="e-consent">Debe aceptar la política para enviar su solicitud.</span></div>
      </div>
      <div class="hp" aria-hidden="true"><label for="f-web">Sitio web</label><input id="f-web" name="web" tabindex="-1" autocomplete="off"></div>
      <div class="form__actions">
        <button class="btn" type="submit" value="whatsapp">${ic.wa} Enviar por WhatsApp</button>
        <button class="btn btn--line" type="submit" value="correo">${ic.mail} Enviar por correo</button>
      </div>
      <p class="form__note">Al enviar se abre WhatsApp o su programa de correo con la solicitud ya redactada para nuestro equipo.</p>
      <p class="form__status" role="status" aria-live="polite"></p>
    </form>
    <aside class="cinfo" aria-label="Datos de contacto">
      <div class="cinfo__block">
        <h2>SSG Roher, C.A.</h2>
        <div class="cinfo__people">
          <p><strong>Robert Alfonzo · Presidente</strong><a href="tel:${C.phone1}">${C.phone1Label}</a></p>
          <p><strong>Hernán Huailla · Vicepresidente</strong><a href="tel:${C.phone2}">${C.phone2Label}</a></p>
        </div>
      </div>
      <div class="cinfo__block"><p class="cinfo__label">Correo</p><a href="mailto:${C.email}">${C.email}</a><br><a href="mailto:${C.email2}">${C.email2}</a></div>
      <div class="cinfo__block"><p class="cinfo__label">Atención directa</p><a class="btn" href="${C.wa}" target="_blank" rel="noopener" style="margin-top:6px">${ic.wa} Contactar por WhatsApp</a></div>
      <div class="cinfo__block"><p class="cinfo__label">Dirección fiscal</p><p>${C.fiscal}</p></div>
      <div class="cinfo__block"><p class="cinfo__label">Oficina Lechería</p><p>${C.lecheria}</p></div>
      <div class="cinfo__block" style="border-bottom:0"><p class="cinfo__label">Patio operacional</p><p>${C.patio}</p></div>
    </aside>
  </div>
</section>`,
  });

  /* FAQ */
  const FAQ = [
    ['¿Qué servicios ofrece SSG Roher, C.A.?', 'Gerencia de proyectos, ingeniería y consultoría, servicios de campo y mantenimiento industrial para el sector petrolero, gasífero e industrial: tuberías, pruebas hidrostáticas, tanques, transformadores, compresores, intercambiadores y obras civiles.'],
    ['¿Realizan procura y suministro de materiales?', 'Sí. Coordinamos la adquisición, verificación y entrega de materiales, repuestos y equipos especializados: tubulares y accesorios, válvulas y actuadores, repuestos de equipos estáticos y rotativos, materiales eléctricos y de instrumentación, consumibles para ensayos no destructivos y apoyo logístico. Conozca el detalle en la sección <a href="/procura/">Procura</a>.'],
    ['¿En qué zona operan?', 'Operamos desde el estado Anzoátegui, con dirección fiscal y patio operacional en Anaco y oficina en Lechería, atendiendo operaciones en campo según los requerimientos de cada cliente.'],
    ['¿Cuál es su tiempo de respuesta?', 'Mantenemos disponibilidad operativa con respuesta 24/7 para requerimientos de mantenimiento crítico.'],
    ['¿Cómo solicito una cotización?', `Complete el formulario de la página de <a href="/contacto/">Contacto</a> o escríbanos por <a href="${C.wa}" target="_blank" rel="noopener">WhatsApp al +58 416 681 9181</a>. Nuestro equipo le responderá con una propuesta técnica a la medida.`],
    ['¿Cuánta experiencia tienen?', 'Más de una década ejecutando servicios para la industria energética en Venezuela.'],
    ['¿Cómo gestionan la seguridad en campo?', 'La prevención guía cada decisión: trabajamos con cultura de seguridad, uso de equipos de protección personal y una <a href="/politica-hse-calidad/">política HSE y de calidad</a> publicada en este sitio.'],
    ['¿Qué datos debo enviar para recibir una propuesta?', 'Nombre, empresa, correo, teléfono, el servicio de interés y una descripción del trabajo. Cuanto más detalle técnico incluya, más precisa será la propuesta.'],
  ];
  P.push({
    url: '/preguntas-frecuentes/',
    title: 'Preguntas Frecuentes — SSG Roher, C.A.',
    description: 'Respuestas sobre los servicios de SSG Roher, C.A.: mantenimiento industrial, servicios de campo, cobertura, tiempos de respuesta y cómo solicitar una cotización.',
    body: `<section class="doc-hero"><div class="wrap"><h1 class="h2">Preguntas frecuentes</h1><p class="lead">Lo que nuestros clientes suelen consultar antes de solicitar una cotización.</p></div></section>
<section class="section section--tight"><div class="wrap"><div class="faq">${FAQ.map(([q, a]) => `<article><h2>${q}</h2><p>${a}</p></article>`).join('')}</div></div></section>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) })}</script>
${cta({ title: '¿No encuentra su respuesta?', lead: 'Escríbanos y un asesor le atenderá con la información técnica que necesita.' })}`,
  });

  /* LEGAL */
  P.push(docPage({
    url: '/politica-hse-calidad/',
    title: 'Política Integrada HSE y Calidad — SSG Roher, C.A.',
    description: 'Política Integrada de Seguridad, Salud, Ambiente y Calidad de SSG Roher, C.A.: cero daños, gestión de riesgos, permisos de trabajo y mejora continua.',
    h: 'Política Integrada de Seguridad, Salud, Ambiente y Calidad',
    lead: 'Principios que rigen la forma en que SSG Roher, C.A. planifica, ejecuta y controla cada servicio, protegiendo a las personas, el ambiente y los activos de nuestros clientes.',
    updated: '8 de octubre de 2026',
    sections: [
      ['Compromiso de la Dirección', 'La Dirección General de SSG Roher, C.A. asume el liderazgo visible de la seguridad, la salud, la protección ambiental y la calidad, y asigna los recursos necesarios para cumplir esta política en todas las operaciones, instalaciones y frentes de trabajo.'],
      ['Objetivo cero daños', 'Ninguna tarea es tan urgente ni tan importante como para realizarla de forma insegura. Nuestro objetivo es cero lesiones, cero enfermedades ocupacionales, cero daños a la propiedad y cero impactos ambientales.'],
      ['Derecho a detener trabajos inseguros', 'Todo trabajador, subcontratista o visitante tiene el derecho y la obligación de detener cualquier actividad que considere insegura, sin temor a represalias, hasta que el riesgo haya sido controlado.'],
      ['Identificación de peligros y análisis de riesgo', 'Antes de cada tarea se identifican los peligros y se realiza el análisis de riesgo correspondiente, definiendo controles adecuados y comunicándolos a todo el personal involucrado.'],
      ['Permisos de trabajo y equipos de protección personal', 'Las actividades de alto riesgo se ejecutan únicamente bajo permiso de trabajo vigente y autorizado. El uso del equipo de protección personal requerido es obligatorio en todo momento.'],
      ['Competencia y formación del personal', 'Garantizamos que cada persona cuente con la formación, la experiencia y la aptitud necesarias para su labor, mediante programas de inducción, capacitación y evaluación continua.'],
      ['Reporte e investigación de incidentes', 'Todos los incidentes, casi accidentes y condiciones inseguras se reportan de inmediato y se investigan para identificar sus causas raíz e implementar acciones correctivas y preventivas.'],
      ['Preparación y respuesta ante emergencias', 'Mantenemos planes de respuesta ante emergencias acordes a cada operación, con roles definidos, recursos disponibles y simulacros periódicos.'],
      ['Cumplimiento legal y de requisitos del cliente', 'Cumplimos la legislación venezolana aplicable en materia de seguridad, salud, ambiente y calidad, así como los requisitos contractuales y las normas internas de nuestros clientes.'],
      ['Mejora continua', 'Establecemos objetivos medibles, revisamos periódicamente nuestro desempeño y mejoramos de manera continua nuestros procesos.'],
    ],
  }));
  P.push(docPage({
    url: '/etica-y-cumplimiento/',
    title: 'Código de Ética y Conducta — SSG Roher, C.A.',
    description: 'Código de Ética y Conducta de SSG Roher, C.A.: tolerancia cero al soborno y la corrupción, conflictos de interés, debida diligencia y canal de denuncias.',
    h: 'Código de Ética y Conducta',
    lead: 'Normas de integridad que guían la conducta de directivos, empleados, subcontratistas y socios de SSG Roher, C.A. en todas sus relaciones comerciales.',
    updated: '8 de octubre de 2026',
    sections: [
      ['Tolerancia cero al soborno y la corrupción', 'SSG Roher, C.A. prohíbe ofrecer, prometer, entregar, solicitar o aceptar, directa o indirectamente, cualquier pago, beneficio o ventaja indebida a funcionarios públicos, clientes, proveedores o cualquier tercero.'],
      ['Prohibición de pagos de facilitación', 'No se realizan pagos de facilitación destinados a agilizar trámites o servicios rutinarios, independientemente de su monto o de la práctica local.'],
      ['Regalos y atenciones', 'Solo se permiten regalos y atenciones de valor simbólico, ocasionales, transparentes y que no comprometan la objetividad de las decisiones. Cualquier excepción requiere autorización previa de la Dirección General.'],
      ['Conflictos de interés', 'El personal debe evitar situaciones en las que sus intereses personales interfieran con los de la empresa o sus clientes, y declarar oportunamente cualquier conflicto real o potencial.'],
      ['Competencia leal', 'Competimos de forma honesta, sin acuerdos de precios, reparto de mercados ni prácticas que restrinjan la libre competencia.'],
      ['Debida diligencia de terceros y subcontratistas', 'Evaluamos la integridad, capacidad y cumplimiento de proveedores, subcontratistas y socios antes de contratarlos, y exigimos su adhesión a los principios de este Código.'],
      ['Sanciones y controles comerciales', 'Cumplimos las sanciones económicas y los controles comerciales y de exportación que resulten aplicables a nuestras operaciones y a las de nuestros clientes.'],
      ['Registros contables veraces', 'Todas las transacciones se registran de forma completa, exacta y oportuna, con la documentación de respaldo correspondiente.'],
      ['Confidencialidad y protección de la información', 'Protegemos la información confidencial de la empresa, de nuestros clientes y de terceros, y la utilizamos únicamente para los fines autorizados.'],
      ['Canal de denuncias', `Cualquier persona puede reportar, de buena fe, posibles incumplimientos de este Código a través del correo <a href="mailto:${C.email}">${C.email}</a>. Las denuncias se tratan de forma confidencial y está prohibida cualquier represalia contra quien reporte de buena fe.`],
    ],
  }));
  P.push(docPage({
    url: '/sostenibilidad/',
    title: 'Sostenibilidad y Derechos Humanos — SSG Roher, C.A.',
    description: 'Compromisos de SSG Roher, C.A. en gestión ambiental, prevención de derrames, derechos humanos, condiciones laborales justas y contenido local.',
    h: 'Sostenibilidad y Derechos Humanos',
    lead: 'Compromisos de SSG Roher, C.A. con el ambiente, las personas y las comunidades donde desarrolla sus operaciones.',
    updated: '8 de octubre de 2026',
    sections: [
      ['Gestión ambiental', 'Identificamos y controlamos los aspectos ambientales de nuestras actividades, promoviendo el uso eficiente de recursos y la minimización del impacto en el entorno.'],
      ['Prevención de derrames y manejo de residuos', 'Aplicamos medidas de contención y respuesta para prevenir derrames de hidrocarburos y sustancias peligrosas, y gestionamos los residuos conforme a la normativa vigente, priorizando su reducción, segregación y disposición adecuada.'],
      ['Respeto a los derechos humanos', 'Respetamos los derechos humanos internacionalmente reconocidos y esperamos el mismo compromiso de nuestros subcontratistas y proveedores.'],
      ['Rechazo al trabajo infantil y forzoso', 'No empleamos ni toleramos el trabajo infantil, forzoso u obligatorio en ninguna de nuestras operaciones ni en nuestra cadena de suministro.'],
      ['No discriminación', 'Promovemos un entorno de trabajo basado en el respeto, sin discriminación por origen, género, religión, edad, discapacidad, opinión política o cualquier otra condición.'],
      ['Condiciones laborales justas', 'Garantizamos remuneraciones, jornadas y condiciones de trabajo conformes a la legislación laboral aplicable, así como ambientes de trabajo seguros y saludables.'],
      ['Relación con las comunidades', 'Mantenemos una relación respetuosa y transparente con las comunidades cercanas a nuestras operaciones, atendiendo sus inquietudes de manera oportuna.'],
      ['Contenido local', 'Priorizamos la contratación de talento y proveedores locales, contribuyendo al desarrollo económico de las regiones donde operamos.'],
    ],
  }));
  P.push(docPage({
    url: '/privacidad/',
    title: 'Política de Privacidad y Aviso Legal — SSG Roher, C.A.',
    description: 'Cómo SSG Roher, C.A. trata los datos enviados por el formulario de cotización, derechos del titular, términos de uso del sitio y propiedad intelectual.',
    h: 'Política de Privacidad y Aviso Legal',
    lead: 'Información sobre el tratamiento de los datos personales enviados a través de este sitio y las condiciones de uso aplicables.',
    updated: '8 de octubre de 2026',
    sections: [
      ['Responsable del tratamiento', `${C.legal} (SSG Roher, C.A.), con domicilio fiscal en Av. José Antonio Anzoátegui, CC Anaco Center, pasillo Saime, Anaco, estado Anzoátegui, Venezuela. Contacto: <a href="mailto:${C.email}">${C.email}</a>.`],
      ['Datos recogidos', 'A través del formulario de cotización recogemos: nombre, empresa, correo electrónico, teléfono, producto o servicio de interés y el mensaje que usted nos envíe.'],
      ['Finalidad', 'Utilizamos estos datos exclusivamente para atender su solicitud, preparar propuestas técnicas y comerciales y mantener la comunicación relacionada con ella. No los cedemos ni vendemos a terceros.'],
      ['Base de legitimación', 'El tratamiento se basa en el consentimiento expreso que usted otorga al marcar la casilla correspondiente antes de enviar el formulario.'],
      ['Conservación', 'Conservamos los datos durante el tiempo necesario para atender su solicitud y la relación comercial derivada, y posteriormente durante los plazos exigidos por la legislación aplicable.'],
      ['Derechos del titular', `Usted puede solicitar el acceso, la rectificación, la actualización o la eliminación de sus datos, así como retirar su consentimiento, escribiendo a <a href="mailto:${C.email}">${C.email}</a>.`],
      ['Términos de uso del sitio', 'El acceso a este sitio implica la aceptación de estas condiciones. La información publicada tiene carácter informativo y no constituye una oferta vinculante; las condiciones de cada servicio se establecen en la propuesta y el contrato correspondientes.'],
      ['Propiedad intelectual', 'Los textos, fotografías, logotipos y demás contenidos de este sitio son propiedad de SSG Roher, C.A. o se utilizan con autorización. Queda prohibida su reproducción total o parcial sin autorización escrita.'],
    ],
  }));
  P.push(docPage({
    url: '/terminos/',
    title: 'Términos y Condiciones de Uso — SSG Roher, C.A.',
    description: 'Condiciones que regulan el uso del sitio web de SSG Roher, C.A.: alcance de la información, cotizaciones, propiedad intelectual, responsabilidad y ley aplicable.',
    h: 'Términos y Condiciones de Uso',
    lead: 'Condiciones que regulan el acceso y uso de este sitio web.',
    updated: '12 de octubre de 2026',
    sections: [
      ['Objeto', `Estos términos regulan el acceso y uso del sitio web de ${C.legal} (SSG Roher, C.A.). Al navegar por el sitio, usted acepta estas condiciones.`],
      ['Carácter informativo', 'La información sobre servicios, proyectos y capacidades tiene carácter informativo y no constituye una oferta vinculante. El alcance, plazos y precios de cada trabajo se establecen únicamente en la propuesta técnica-comercial y el contrato correspondientes.'],
      ['Solicitudes de cotización', 'El envío del formulario de cotización no genera obligación contractual para ninguna de las partes. SSG Roher, C.A. evaluará cada solicitud y responderá por los canales de contacto indicados.'],
      ['Uso adecuado', 'El usuario se compromete a no utilizar el sitio con fines ilícitos, a no introducir información falsa en los formularios y a no intentar acceder a áreas o sistemas no autorizados.'],
      ['Propiedad intelectual', 'Los textos, fotografías de campo, logotipos y demás contenidos son propiedad de SSG Roher, C.A. o se utilizan con autorización. Queda prohibida su reproducción total o parcial sin autorización escrita.'],
      ['Responsabilidad', 'SSG Roher, C.A. procura que la información publicada sea exacta y actual, pero no garantiza la ausencia de errores ni la disponibilidad ininterrumpida del sitio, y no responde por daños derivados de su uso.'],
      ['Privacidad y cookies', 'El tratamiento de los datos personales se rige por nuestra <a href="/privacidad/">Política de Privacidad</a>. Este sitio solo utiliza el almacenamiento técnico imprescindible para funcionar y no emplea cookies de seguimiento.'],
      ['Ley aplicable', `Estos términos se rigen por la legislación de la República Bolivariana de Venezuela. Para consultas, escriba a <a href="mailto:${C.email}">${C.email}</a>.`],
    ],
  }));

  return P;
}

/* ---------------- build ---------------- */
const BUILD = Date.now().toString(36);

async function main() {
  // Clean generated output but keep the catalog PDF, which lives only in docs/assets.
  const KEEP = new Set(['assets/catalogo-ssg-roher-2026.pdf', 'assets/roher-campo.mp4', 'assets/roher-campo.jpg']);
  async function clean(dir, rel = '') {
    let entries = [];
    try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (KEEP.has(r)) continue;
      if (e.isDirectory() && [...KEEP].some((k) => k.startsWith(r + '/'))) await clean(path.join(dir, e.name), r);
      else await fs.rm(path.join(dir, e.name), { recursive: true, force: true });
    }
  }
  await clean(OUT);
  await fs.mkdir(path.join(OUT, 'assets/fonts'), { recursive: true });
  await processImages();
  await fs.copyFile(path.join(ROOT, 'src/archivo-roher.woff2'), path.join(OUT, 'assets/fonts/archivo-wdth.woff2')); // subset: Latin, wdth 75-112, wght 400-850
  const esbuild = await import('esbuild');
  await esbuild.build({ entryPoints: [path.join(ROOT, 'src/styles.css')], outfile: path.join(OUT, 'assets/styles.css'), minify: true, logLevel: 'error' });
  await esbuild.build({ entryPoints: [path.join(ROOT, 'src/main.js')], outfile: path.join(OUT, 'assets/main.js'), minify: true, target: 'es2019', logLevel: 'error' });
  try { await fs.access(path.join(OUT, 'assets/catalogo-ssg-roher-2026.pdf')); } catch { console.warn('WARNING: docs/assets/catalogo-ssg-roher-2026.pdf is missing'); }
  // favicon + og image
  const logo = path.join(SRC, 'roher-logo-transparent.png');
  try { await fs.copyFile(path.join(SRC, 'favicon.png'), path.join(OUT, 'favicon.png')); }
  catch { await sharp(logo).resize(64, 64, { fit: 'contain', background: '#0a1a2f' }).png().toFile(path.join(OUT, 'favicon.png')); }
  try { await sharp(path.join(SRC, 'og-image.jpg')).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82 }).toFile(path.join(OUT, 'assets/og-image.jpg')); }
  catch { await sharp(path.join(SRC, 'hero.webp')).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82 }).toFile(path.join(OUT, 'assets/og-image.jpg')); }

  const all = pages();
  for (const p of all) {
    const dir = path.join(OUT, p.url);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, 'index.html'), layout(p));
  }
  await fs.writeFile(path.join(OUT, '404.html'), layout({
    url: '/404.html', title: 'Página no encontrada — SSG Roher, C.A.', description: 'La página que busca no existe.',
    body: `<section class="notfound"><div class="wrap"><h1 class="display">Esta página no existe</h1><p class="lead">Es posible que la dirección haya cambiado. Vuelva al inicio o escríbanos directamente.</p><div class="hero__actions" style="margin-top:32px"><a class="btn" href="/">Volver al inicio ${ic.arrow}</a><a class="btn btn--ghost" href="/contacto/">Contacto</a></div></div></section>`,
  }).replace('<link rel="canonical" href="https://roher.qiuagency.com/404.html">', '<meta name="robots" content="noindex">'));
  await fs.writeFile(path.join(OUT, 'CNAME'), 'roher.qiuagency.com\n');
  await fs.writeFile(path.join(OUT, '.nojekyll'), '');
  await fs.writeFile(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
  const today = new Date().toISOString().slice(0, 10);
  await fs.writeFile(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map((p) => `  <url><loc>${SITE}${p.url}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  console.log(`Built ${all.length} pages, ${Object.keys(imgMeta).length} images`);
}

main().catch((e) => { console.error(e); process.exit(1); });
