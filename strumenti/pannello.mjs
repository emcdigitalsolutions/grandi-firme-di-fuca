// Prova del pannello senza credenziali: Sveltia lavora su una copia dei file dentro il browser.
// Uso: import { avvia } from './pannello.mjs'. Serve puppeteer-core (PUPPETEER=percorso) e Chrome.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const R = path.resolve(import.meta.dirname, '..');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.yml': 'text/yaml', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
export function elenco(dirs = ['content', 'data', 'images']) {
  const o = []; const giu = d => { for (const e of fs.readdirSync(path.join(R, d), { withFileTypes: true })) { const p = `${d}/${e.name}`; e.isDirectory() ? giu(p) : o.push(p); } }; dirs.forEach(giu); return o;
}
export async function avvia({ porta = 0, largo = 1440, alto = 900 } = {}) {
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    if (u === '/__elenco') { r.setHeader('content-type', 'application/json'); return r.end(JSON.stringify(elenco())); }
    const f = u.startsWith('/__file/') ? path.join(R, u.slice(8)) : path.join(R, 'public', u.endsWith('/') ? u + 'index.html' : u);
    if (!path.resolve(f).startsWith(R) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
    r.setHeader('content-type', MIME[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r);
  });
  await new Promise(k => srv.listen(porta, '127.0.0.1', k)); const base = `http://localhost:${srv.address().port}`;
  const pt = createRequire(import.meta.url)(process.env.PUPPETEER || 'puppeteer-core');
  const b = await pt.launch({ executablePath: CHROME, headless: 'new', args: ['--lang=it-IT'], env: { ...process.env, LANGUAGE: 'it' } });
  const p = await b.newPage(); await p.setViewport({ width: largo, height: alto, isMobile: largo < 600, hasTouch: largo < 600 });
  const errori = []; p.on('pageerror', e => errori.push('pagina: ' + e.message)); p.on('console', m => m.type() === 'error' && errori.push(m.text()));
  await p.setExtraHTTPHeaders({ 'accept-language': 'it-IT,it' });
  await p.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'language', { get: () => 'it' }); Object.defineProperty(navigator, 'languages', { get: () => ['it'] });
    window.showDirectoryPicker = async () => { const r = await navigator.storage.getDirectory(); return r.getDirectoryHandle('repo'); };
    for (const k of ['queryPermission', 'requestPermission']) FileSystemHandle.prototype[k] = async () => 'granted';
  });
  await p.goto(base + '/changelog.html');
  await p.evaluate(async () => {
    const root = await navigator.storage.getDirectory(); const repo = await root.getDirectoryHandle('repo', { create: true });
    const git = await repo.getDirectoryHandle('.git', { create: true }); for (const [n, t] of [['HEAD', 'ref: refs/heads/main\n'], ['config', '[remote "origin"]\n\turl = https://github.com/emcdigitalsolutions/grandi-firme-di-fuca.git\n']]) { const w = await (await git.getFileHandle(n, { create: true })).createWritable(); await w.write(t); await w.close(); }
    const l = await (await fetch('/__elenco')).json();
    const uno = async f => { const pz = f.split('/'), n = pz.pop(); let d = repo; for (const x of pz) d = await d.getDirectoryHandle(x, { create: true }); const w = await (await d.getFileHandle(n, { create: true })).createWritable(); await w.write(await (await fetch('/__file/' + encodeURI(f))).blob()); await w.close(); };
    for (let i = 0; i < l.length; i += 20) await Promise.all(l.slice(i, i + 20).map(uno));
  });
  const leggi = f => p.evaluate(async f => { let d = await (await navigator.storage.getDirectory()).getDirectoryHandle('repo'); const z = f.split('/'), n = z.pop(); try { for (const x of z) d = await d.getDirectoryHandle(x); return await (await (await d.getFileHandle(n)).getFile()).text(); } catch { return null; } }, f);
  const tutti = () => p.evaluate(async () => { const o = {}; const giu = async (d, pre) => { for await (const [n, h] of d.entries()) { if (h.kind === 'directory') { if (n !== '.git') await giu(h, pre + n + '/'); } else { const f = await h.getFile(); o[pre + n] = [f.size, f.lastModified]; } } }; await giu(await (await navigator.storage.getDirectory()).getDirectoryHandle('repo'), ''); return o; });
  const scarica = async f => Buffer.from(await p.evaluate(async f => { let d = await (await navigator.storage.getDirectory()).getDirectoryHandle('repo'); const z = f.split('/'), n = z.pop(); for (const x of z) d = await d.getDirectoryHandle(x); const a = new Uint8Array(await (await (await d.getFileHandle(n)).getFile()).arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); }, f), 'base64');
  const premi = async (t, sel = 'button,[role=button],a,[role=option],[role=tab],[role=menuitem]') => { const h = await p.waitForFunction((t, sel) => [...document.querySelectorAll(sel)].find(e => e.offsetParent && !e.disabled && (e.innerText.trim() === t || e.getAttribute('aria-label') === t)), { timeout: 15000 }, t, sel); await h.asElement().click(); };
  await p.goto(base + '/admin/index.html'); 
  return { p, b, base, errori, leggi, tutti, scarica, premi, R, chiudi: async () => { await b.close(); srv.close(); } };
}
