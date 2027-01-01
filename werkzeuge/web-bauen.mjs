// Baut die fertige Web-App für das öffentliche Repository. Aufruf: node werkzeuge/web-bauen.mjs <Zielordner>
// Kopiert nur Oberfläche und Daten. Code der Werkzeuge, Android-Teil und Verlauf bleiben hier.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const W = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), ziel = process.argv[2];
if (!ziel) { console.error('Zielordner fehlt'); process.exit(1); }
const lies = f => fs.readFileSync(path.join(W, f), 'utf8'), schreib = (f, s) => fs.writeFileSync(path.join(ziel, f), s);
fs.cpSync(path.join(W, 'app/src/main/assets'), ziel, { recursive: true });
fs.mkdirSync(path.join(ziel, 'daten'), { recursive: true });
for (const f of ['angebote', 'grenzen', 'plz']) fs.copyFileSync(path.join(W, `daten/${f}.json`), path.join(ziel, `daten/${f}.json`));

// Daten und Datenschutz liegen in der App selbst, weil dieses Repository privat ist
const tausche = (s, feld, wert) => { const neu = s.replace(new RegExp(`(\\b${feld}: )'[^']*'`), `$1'${wert}'`); if (neu === s) throw new Error(feld + ' nicht gefunden'); return neu; };
schreib('einstellungen.js', tausche(tausche(lies('app/src/main/assets/einstellungen.js'), 'daten', 'daten/'), 'datenschutz', 'datenschutz.html'));

const sicher = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const zeile = s => sicher(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '<a href="mailto:$&">$&</a>');
const html = lies('DATENSCHUTZ.md').trim().split(/\n\s*\n/).flatMap(b => b.startsWith('#') && b.includes('\n') ? [b.slice(0, b.indexOf('\n')), b.slice(b.indexOf('\n') + 1)] : [b]).map(b => {
  const t = b.match(/^(#{1,3}) (.*)$/); if (t) return `<h${t[1].length}>${zeile(t[2])}</h${t[1].length}>`;
  if (b === '---') return '</section><hr><section lang="en">';
  if (b.startsWith('- ')) return `<ul>${b.split('\n').map(z => `<li>${zeile(z.replace(/^- /, ''))}</li>`).join('')}</ul>`;
  return `<p>${b.split('\n').map(z => zeile(z.trimEnd()) + (/ {2}$/.test(z) || /^\*\*.*\*\*$/.test(z) ? '<br>' : '')).join('\n')}</p>`;
}).join('\n');
schreib('datenschutz.html', `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self'; style-src 'unsafe-inline'">
<title>Datenschutz – Sozial aktiv</title><meta name="robots" content="noindex"><link rel="icon" href="bilder/icon-192.png">
<style>:root{color-scheme:light dark}body{font:17px/1.55 system-ui,sans-serif;max-width:42rem;margin:0 auto;padding:24px 20px 60px;overflow-wrap:anywhere}h1{line-height:1.2}h2{margin-top:2em}hr{margin:3em 0}</style></head>
<body><p><a href="./">Zur Karte / Back to the map</a></p><section>
${html}
</section></body></html>
`);
schreib('.nojekyll', '');
schreib('README.md', `# Sozial aktiv\n\nFertige Web-App: eine Karte, die zeigt, was man mit einem Sozialpass günstiger bekommt. Dieser Ordner wird automatisch erzeugt.\n\n${lies('README.md').split('## Quellen')[1] ? '## Quellen' + lies('README.md').split('## Quellen')[1] : ''}`);
