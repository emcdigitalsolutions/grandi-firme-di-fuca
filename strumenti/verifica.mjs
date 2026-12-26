// Controlli prima della pubblicazione: se qualcosa non va, il sito online resta quello di prima.
import fs from 'node:fs'; import path from 'node:path';
const D = path.resolve(process.argv[2] || 'public'); const errori = [], avvisi = [];
const tutti = []; (function giu(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? giu(p) : tutti.push(p); } })(D);
const rel = p => path.relative(D, p).replaceAll('\\', '/');
const nomi = new Set(tutti.map(rel));
for (const f of ['index.html', 'gift-card.html', 'fidelity.html', 'privacy-policy.html', 'cookie-policy.html', 'terms-of-service.html', 'changelog.html', 'sitemap.xml', 'llms.txt', 'llms-full.txt', 'robots.txt', 'CNAME', 'site.webmanifest', 'css/style.css', 'js/main.js', 'js/cookie-consent.js', 'admin/index.html', 'admin/config.yml'])
  if (!nomi.has(f)) errori.push(`manca ${f}`);
for (const f of nomi) if (/\.(xlsx?|docx?|csv|zip|env|key|pem)$/i.test(f)) errori.push(`documento da non pubblicare: ${f}`);
const testo = Object.fromEntries(tutti.filter(p => p.endsWith('.html')).map(p => [rel(p), fs.readFileSync(p, 'utf8')]));
const ids = Object.fromEntries(Object.entries(testo).map(([f, t]) => [f, [...t.replace(/<script[\s\S]*?<\/script>/g, '').matchAll(/\sid="([^"]+)"/g)].map(m => m[1])]));
const SITO = 'https://www.grandifirmedifuca.it/'; let link = 0;
for (const [f, t] of Object.entries(testo)) {
  if (f.startsWith('admin/')) continue;
  if (/ZgotmplZ|%!\w?\(|&lt;no value|<no value/.test(t)) errori.push(`${f}: testo non composto correttamente`);
  const doppi = ids[f].filter((x, i, a) => a.indexOf(x) !== i); if (doppi.length) avvisi.push(`${f}: riferimenti doppi ${[...new Set(doppi)].join(', ')}`);
  for (const m of t.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) try { JSON.parse(m[1]); } catch (e) { errori.push(`${f}: dati per Google non validi (${e.message})`); }
  const rif = [...t.matchAll(/\s(?:href|src|data-poster|data-img|content)="([^"]+)"/g)].map(m => m[1]).concat([...t.matchAll(/url\('([^']+)'\)/g)].map(m => m[1]));
  for (let u of rif) {
    u = u.replaceAll('&amp;', '&'); if (u.startsWith(SITO)) u = '/' + u.slice(SITO.length); else if (/^[a-z][\w+.-]*:|^\/\/|^data:/i.test(u) || !/^[./]|^#(?![0-9a-f]{6}$)|^[\w-]+(\/|\.html|\.svg|\.ico|\.webmanifest)/.test(u) || /\s/.test(u)) continue;
    link++; const [p, anc] = u.split('#'); const q = decodeURIComponent(p.split('?')[0]);
    let dest = q === '' ? f : path.posix.normalize(q.startsWith('/') ? q.slice(1) || 'index.html' : path.posix.join(path.posix.dirname(f), q)); if (dest === '.' || dest === './') dest = 'index.html';
    if (!nomi.has(dest)) { errori.push(`${f}: collegamento a un file che non c'è: ${u}`); continue; }
    if (anc && ids[dest] && !ids[dest].includes(anc)) avvisi.push(`${f}: «${u}» porta alla pagina ma non al punto esatto`);
  }
}
const peso = tutti.reduce((s, p) => s + fs.statSync(p).size, 0) / 1048576; if (peso > 900) errori.push(`il sito pesa ${peso.toFixed(0)} MB (limite 1000)`); else if (peso > 700) avvisi.push(`il sito pesa ${peso.toFixed(0)} MB su 1000`);
avvisi.forEach(a => console.log(`${process.env.GITHUB_ACTIONS ? '::warning::' : 'avviso: '}${a}`));
errori.forEach(a => console.log(`${process.env.GITHUB_ACTIONS ? '::error::' : 'ERRORE: '}${a}`));
console.log(`${Object.keys(testo).length} pagine, ${link} collegamenti, ${peso.toFixed(1)} MB: ${errori.length} errori, ${avvisi.length} avvisi`);
process.exit(errori.length ? 1 : 0);
