// Holt die Angebots-Seiten der Städte und pflegt daten/angebote.json. Läuft jede Woche auf GitHub.
// 1. Seiten lesen (HTML und PDF)  2. neue Angebote erkennen  3. verschwundene ausblenden  4. Adressen genau bestimmen
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import crypto from 'node:crypto'; import os from 'node:os'; import path from 'node:path';
const TEST = process.argv.includes('--test'), NUR_ORTE = process.argv.includes('--orte'), D = new URL('../daten/', import.meta.url), AGENT = 'SozialAktiv-Sammler/1.0 (+https://github.com/QuoterBackflip/sozial-aktiv)', warte = ms => new Promise(r => setTimeout(r, ms));
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß', euro: '€', ndash: '–', mdash: '–', shy: '' };
export const klar = s => s.replace(/<[^>]+>/g, ' ').replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENT[e] ?? m).replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();
const einfach = s => s.toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[^a-z0-9]/g, '');
const RABATT = /(\d{1,3})\s?(?:%|Prozent)|(\d{1,3}(?:,\d{2})?)\s?(?:€|Euro|EUR)\b|(\d{1,3}(?:,\d{2})?)\s?€|(freie[rn]?\s+Eintritt|Eintritt(?:\s+ist)?\s+frei|kostenlos|kostenfrei|unentgeltlich)|(ermäßigt|Ermäßigung|Rabatt|vergünstigt)/i;
export function schildVon(t) { const m = t.match(RABATT); if (!m) return null; if (m[1]) return Number(m[1]) <= 100 ? m[1] + ' %' : null; if (m[2] || m[3]) return (m[2] || m[3]).replace(/,00$/, '') + ' €'; return m[4] ? 'frei' : 'günstiger'; }
const ADR = /((?:[A-ZÄÖÜ][\wäöüß-]+ ){0,3}[A-ZÄÖÜ][\wäöüß-]*(?:[Ss]traße|[Ss]tr\.|[Pp]latz|[Aa]llee|[Ww]eg|[Rr]ing|[Uu]fer|[Dd]amm|[Gg]asse|[Mm]arkt|[Hh]of|[Cc]haussee|[Gg]raben) ?\d{1,4} ?[a-z]?\b)(?:[^0-9]{1,30}(\d{5}))?/;
/** Ein Angebot auf einer Seite ist eine Überschrift oder Tabellenzeile und der Text danach, in dem ein Preis oder Rabatt steht. */
export function finde(html, basis) {
  const s = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|nav|header|footer|noscript|svg|form)\b[\s\S]*?<\/\1>/gi, ' '), aus = [], nimm = (name, rest) => {
    name = klar(name).replace(/^[\d.\s]+/, '').replace(/[:\s]+$/, ''); const text = klar(rest), schild = schildVon(text); if (!schild || name.length < 4 || name.length > 80 || text.length > 1200 || /\?$|^(Kontakt|Hinweis|Downloads?|Weitere|Öffnungszeiten|Links?|Service|Antrag|Voraussetzung|Vergünstigung|Ermäßigung|Fragen|Wer |Wie |Was )/i.test(name)) return;
    const link = [...(name + rest).matchAll(/href="([^"]+)"/g)].map(m => { try { return new URL(m[1].replace(/&amp;/g, '&'), basis); } catch { return null; } }).find(u => u && /^https?:$/.test(u.protocol) && u.hostname !== new URL(basis).hostname), a = text.match(ADR);
    aus.push({ name, schild, preis: text.length > 260 ? text.slice(0, 257).replace(/\s\S*$/, '') + ' …' : text, strasse: a ? a[1].trim() : '', plz: a && a[2] || '', web: link ? link.href : '' });
  };
  for (const r of s.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) { const z = [...r[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(m => m[1]); if (z.length > 1) nimm(z[0], z.slice(1).join(' ')); }
  const k = s.replace(/<table\b[\s\S]*?<\/table>/gi, ' ').split(/<(h[2-5]|dt|summary)\b[^>]*>/i); for (let i = 2; i < k.length; i += 2) { const e = k[i].search(new RegExp(`</${k[i - 1]}>`, 'i')); if (e > 0) nimm(k[i].slice(0, e), k[i].slice(e)); }
  return aus.filter((o, i) => aus.findIndex(x => einfach(x.name) === einfach(o.name)) === i);
}
/** Kommt ein Angebot auf der Seite noch vor? Das längste besondere Wort seines Namens genügt. */
export const stehtDrin = (name, seite) => { const w = name.split(/[\s,/]+/).map(einfach).filter(x => x.length > 3).sort((a, b) => b.length - a.length); return w.length ? w.slice(0, 2).some(x => seite.includes(x)) : seite.includes(einfach(name)); };
async function hol(u) {
  const r = await fetch(u, { headers: { 'user-agent': AGENT }, signal: AbortSignal.timeout(40000) }); if (!r.ok) throw new Error('Antwort ' + r.status); const b = Buffer.from(await r.arrayBuffer());
  if (b.subarray(0, 4).toString() !== '%PDF') { const c = /charset=["']?([\w-]+)/i.exec((r.headers.get('content-type') || '') + b.subarray(0, 2000).toString('latin1')); return { html: new TextDecoder(c ? c[1] : 'utf-8').decode(b) }; }
  const f = path.join(os.tmpdir(), 'liste.pdf'); fs.writeFileSync(f, b); return { text: execFileSync('pdftotext', ['-layout', f, '-'], { maxBuffer: 5e7 }).toString() };
}
let letzte = 0; async function nominatim(q) { await warte(Math.max(0, 1200 - (Date.now() - letzte))); letzte = Date.now(); const r = await fetch('https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ format: 'jsonv2', limit: '1', countrycodes: 'de', addressdetails: '1', ...q }), { headers: { 'user-agent': AGENT }, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error('Nominatim ' + r.status); return (await r.json())[0]; }
const km = (a, b) => Math.hypot((b.lon - a.lon) * Math.cos(a.lat * Math.PI / 180), b.lat - a.lat) * 111.2;
/** Liegt ein Treffer am richtigen Ort? Die vorhandene Stelle ist oft nur die Stadtmitte, darum zählt zuerst die Postleitzahl und erst dann der Abstand. */
export const passt = (o, p, z, r) => { const s = { lat: +r.lat, lon: +r.lon }; return km(p, s) < 80 && (!!z && r.address?.postcode === z || !(o.lat && km(o, s) > 8)); };
/** Führt eine gelesene Seite mit den vorhandenen Angeboten zusammen. Getrennt vom Netz, damit es sich prüfen lässt. */
export function abgleich(daten, pass, quelle, seite, heute) {
  const alt = daten.angebote.filter(o => o.pass === pass.id), hier = alt.filter(o => o.quelle === quelle), ganz = einfach(seite.html ? klar(seite.html) : seite.text), fehlt = hier.filter(o => !stehtDrin(o.name, ganz)), log = [];
  // Fehlen auf einmal sehr viele, ist die Seite umgebaut oder kaputt. Dann nichts ausblenden.
  if (hier.length && (fehlt.length === hier.length || fehlt.length > Math.max(2, hier.length * .4))) { log.push(`${pass.stadt}: ${fehlt.length} von ${hier.length} nicht gefunden, bitte Seite ansehen: ${quelle}`); return log; }
  for (const o of hier) { if (fehlt.includes(o)) { o.fehlt = (o.fehlt || 0) + 1; if (o.fehlt >= 3) { o.weg = true; log.push(`${pass.stadt}: „${o.name}“ steht nicht mehr auf der Seite, entfernt`); } } else { delete o.fehlt; if (!o.unklar) o.stand = heute.slice(0, 7); } } // Unklares behält seinen alten Stand, denn auch eine alte Liste nennt den Namen noch.
  daten.angebote = daten.angebote.filter(o => !o.weg);
  if (seite.html) { const neu = finde(seite.html, quelle).filter(n => !alt.some(o => { const a = einfach(o.name), b = einfach(n.name); return a.includes(b) || b.includes(a) || o.web && n.web && new URL(o.web).hostname.replace(/^www\./, '') === new URL(n.web).hostname.replace(/^www\./, ''); }));
    if (neu.length > 40) log.push(`${pass.stadt}: ${neu.length} neue Funde sind zu viele auf einmal, bitte Seite ansehen: ${quelle}`);
    else for (const n of neu) { const { strasse, plz, ...r } = n; daten.angebote.push({ id: `${pass.id}-${crypto.createHash('sha1').update(pass.id + n.name).digest('hex').slice(0, 8)}`, ...r, preis_en: n.preis, quelle, stand: heute.slice(0, 7), auto: true, pass: pass.id, ...(strasse ? { adresse: `${strasse}, ${plz ? plz + ' ' : ''}${pass.stadt}` } : {}) }); log.push(`${pass.stadt}: neu „${n.name}“ (${n.schild})`); } }
  return log;
}
async function los() {
  const f = new URL('angebote.json', D), daten = JSON.parse(fs.readFileSync(f)), vorher = JSON.stringify(daten), grenzen = JSON.parse(fs.readFileSync(new URL('grenzen.json', D))), heute = new Date().toISOString(), log = [];
  if (!NUR_ORTE) for (const p of daten.paesse) for (const q of p.quellen) { try { log.push(...abgleich(daten, p, q, await hol(q), heute)); } catch (e) { log.push(`${p.stadt}: Seite nicht lesbar (${e.message}): ${q}`); } await warte(1500); }
  for (const o of daten.angebote) if (o.adresse && !o.genau && (o.versuche || 0) < 3) { const p = daten.paesse.find(x => x.id === o.pass); try { const [, s, z, ort] = o.adresse.match(/^(.*), (?:(\d{5}) )?(.*)$/), haus = x => x && x.place_rank >= 28; let r = await nominatim({ street: s.replace(/^(.*?) (\d+\S*)$/, '$2 $1'), city: ort, ...(z ? { postalcode: z } : {}) }); if (!haus(r)) { const r2 = await nominatim({ q: `${s}, ${z || ''} ${ort}` }); if (haus(r2) || !r) r = r2; } if (r && passt(o, p, z, r)) { o.lat = +(+r.lat).toFixed(6); o.lon = +(+r.lon).toFixed(6); if (haus(r)) { o.genau = true; delete o.versuche; } else { o.versuche = 3; log.push(`Nur die Straße gefunden: ${o.name}, ${o.adresse}`); } } else { o.versuche = (o.versuche || 0) + 1; log.push(`Adresse nicht gefunden: ${o.name}, ${o.adresse}`); } } catch (e) { log.push(`Adressdienst: ${e.message}`); if (/429|403/.test(e.message)) break; } }
  for (const p of daten.paesse) if (!grenzen[p.id] || !grenzen[p.id].genau) try { const r = await nominatim({ city: p.stadt, polygon_geojson: '1', polygon_threshold: '0.0008' }); if (r && /Polygon/.test(r.geojson.type)) { grenzen[p.id] = { genau: true, geo: r.geojson }; fs.writeFileSync(new URL('grenzen.json', D), JSON.stringify(grenzen)); } } catch { }
  if (JSON.stringify(daten) !== vorher) { daten.erzeugt = heute; fs.writeFileSync(f, JSON.stringify(daten, null, 1)); }
  const t = `# Sammeln vom ${heute.slice(0, 10)}\n\n${daten.angebote.length} Angebote, ${daten.angebote.filter(o => o.genau).length} mit genauer Stelle\n\n${log.map(x => '- ' + x).join('\n') || 'Alles unverändert.'}\n`; fs.writeFileSync(new URL('bericht.md', D), t); console.log(t);
}
function pruefen() {
  let f = 0; const soll = (n, b) => { if (!b) { f++; console.log('FEHLER', n); } };
  soll('Prozent', schildVon('Es gibt 25 Prozent Rabatt') === '25 %'); soll('Euro', schildVon('Eintritt: 6,50 Euro') === '6,50 €'); soll('glatt', schildVon('nur 3,00 €') === '3 €'); soll('frei', schildVon('Der Eintritt ist frei') === 'frei'); soll('nichts', schildVon('Montag bis Freitag') === null);
  const html = '<nav><h2>Menü</h2>10 %</nav><h3>Neues Museum</h3><p>Freier Eintritt. Museumsweg 4, 50667 K&ouml;ln <a href="https://neu.de/x">Seite</a></p><h3>Kontakt</h3><p>Hilfe kostenlos</p><h3>Kölner Zoo</h3><p>50 Prozent</p><table><tr><th>Angebot</th><th>Preis</th></tr><tr><td>Kino Test</td><td>4,00 Euro</td></tr></table>', a = finde(html, 'https://www.stadt-koeln.de/a');
  soll('Funde', a.map(x => x.name).sort().join('|') === 'Kino Test|Kölner Zoo|Neues Museum'); const m = a.find(x => x.name === 'Neues Museum'); soll('Museum', m.schild === 'frei' && m.strasse === 'Museumsweg 4' && m.plz === '50667' && m.web === 'https://neu.de/x');
  const P = { id: 'koeln', stadt: 'Köln' }, Q = 'https://www.stadt-koeln.de/a', d = { angebote: ['Kölner Zoo', 'Altes Theater', 'Kino Test'].map((n, i) => ({ id: 'k' + i, pass: 'koeln', name: n, quelle: Q })) };
  abgleich(d, P, Q, { html }, '2027-01-04'); soll('eins neu', d.angebote.length === 4 && d.angebote[3].auto && d.angebote[3].adresse === 'Museumsweg 4, 50667 Köln'); soll('noch da', d.angebote.some(o => o.fehlt === 1)); abgleich(d, P, Q, { html }, '2027-01-11'); abgleich(d, P, Q, { html }, '2027-01-18'); soll('nach drei Wochen weg', d.angebote.length === 3 && !d.angebote.some(o => o.name === 'Altes Theater'));
  const U = { angebote: [{ id: 'u', pass: 'koeln', name: 'Kölner Zoo', quelle: Q, stand: '2024-04', unklar: true }, { id: 'v', pass: 'koeln', name: 'Kino Test', quelle: 'https://kino.de/preise', stand: '2027-01', schild: '5 €' }] }; abgleich(U, P, Q, { html }, '2027-02-01'); soll('Unklares behält den Stand', U.angebote[0].stand === '2024-04'); soll('Geprüftes bleibt', U.angebote[1].schild === '5 €' && U.angebote.filter(o => o.name === 'Kino Test').length === 1);
  const n = d.angebote.length; abgleich(d, P, Q, { html: '<h1>Wartung</h1>' }, '2027-01-25'); soll('kaputte Seite löscht nichts', d.angebote.length === n && !d.angebote.some(o => o.fehlt));
  const dd = { lat: 51.2167, lon: 6.7667 }, bad = { lat: '51.302128', lon: '6.744003', address: { postcode: '40489' } }; soll('Stadtrand mit gleicher Postleitzahl', passt(dd, dd, '40489', bad)); soll('weit weg, andere Postleitzahl', !passt(dd, dd, '40213', bad)); soll('weit weg, ohne Postleitzahl', !passt(dd, dd, undefined, bad)); soll('nah, andere Postleitzahl', passt(dd, dd, '40213', { lat: '51.2273', lon: '6.7711', address: { postcode: '40212' } })); soll('falsche Stadt', !passt({}, dd, '40489', { lat: '48.1', lon: '11.5', address: { postcode: '40489' } }));
  console.log(f ? f + ' Fehler' : 'Sammler in Ordnung'); process.exitCode = f ? 1 : 0;
}
TEST ? pruefen() : await los();
