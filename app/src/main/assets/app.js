'use strict';
const $ = i => document.getElementById(i), G = window.Geraet || null; // Geraet: Brücke zum Handy, im Browser nicht da
const lies = (k, v) => { try { const x = JSON.parse(localStorage.getItem(k)); return x === null ? v : x; } catch (e) { return v; } }, merk = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
const meldbar = !!(G && G.neues); // im Browser gibt es noch keine Benachrichtigungen, also auch nichts versprechen
let en = lies('sprache', (navigator.language || 'de').slice(0, 2) === 'de' ? 'de' : 'en') === 'en';
const t = (s, x) => { const r = en ? (EN[s] || s) : s; return x === undefined ? r : r.replace('{}', x); };
function h(tag, a, ...k) { const e = document.createElement(tag); for (const [n, v] of Object.entries(a || {})) { if (v === null || v === undefined || v === false) continue; if (n === 'k') e.className = v; else if (n.startsWith('on')) e[n] = v; else e.setAttribute(n, v === true ? '' : v); } e.append(...k.flat().filter(x => x !== null && x !== undefined && x !== false)); return e; }
const PFAD = { karte: 'M9 4 3 6.500v13.500l6-2.500 6 2.500 6-2.500V4l-6 2.500zM9 4v13.500M15 6.500V20', liste: 'M8 6h13M8 12h13M8 18h13M3.500 6h.01M3.500 12h.01M3.500 18h.01', pass: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2.500a2.500 2.500 0 0 0 0 5V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2.500a2.500 2.500 0 0 0 0-5zM14 5v3M14 11v2M14 16v3', mehr: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', zu: 'M6 6l12 12M18 6 6 18', ort: 'M12 3v3M12 18v3M3 12h3M18 12h3M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10', haken: 'M5 12.500l4.500 4.500L19 7.500' };
function svg(d, k = 'z') { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', k); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; }

/* ---------- Pass-Bilder: eigene Zeichnungen, absichtlich nicht dem echten Pass nachgemacht ---------- */
const MOTIV = {
  blatt: 'M0 60C10 10 60-10 110 0 115 55 90 105 40 105 20 105 5 90 0 60ZM8 118 74 34', tuerme: 'M10 120V45L30 15 50 45V120ZM62 120V45L82 15 102 45V120Z', bruecke: 'M-10 90H130M0 90C20 20 45 20 60 90 75 20 100 20 120 90M0 90V120M60 90V120M120 90V120',
  welle: 'M-10 30C10 5 30 5 50 30S90 55 130 25M-10 62C10 37 30 37 50 62S90 87 130 57M-10 94C10 69 30 69 50 94S90 119 130 89', turm: 'M40 120 55 20 60-10 65 20 80 120ZM30 60H90', rad: 'M60 5A55 55 0 1 0 60 115 55 55 0 1 0 60 5ZM60 5V115M5 60H115M21 21 99 99M99 21 21 99', haeuser: 'M0 120V60L25 35 50 60V120ZM50 120V40L78 12 106 40V120Z',
  sterne: 'M35 5 44 28 68 30 49 46 55 70 35 57 15 70 21 46 2 30 26 28ZM90 60 96 75 112 77 100 87 104 103 90 95 76 103 80 87 68 77 84 75Z', bogen: 'M0 120V60A60 60 0 0 1 120 60V120M25 120V62A35 35 0 0 1 95 62V120M48 120V65A12 12 0 0 1 72 65V120', faecher: 'M60 115 5 40A70 70 0 0 1 115 40ZM60 115 30 20M60 115V8M60 115 90 20', burg: 'M5 120V40H22V55H40V40H58V55H76V40H94V55H112V120ZM45 120V92A14 14 0 0 1 73 92V120'
};
const BILD = { hannover: ['blatt', 0], muenchen: ['tuerme', 1], koeln: ['bruecke', 2], duesseldorf: ['welle', 3], muenster: ['rad', 4], ulm: ['turm', 1], frankfurt: ['haeuser', 0], leipzig: ['bogen', 3], nuernberg: ['burg', 4], dresden: ['bogen', 2], berlin: ['sterne', 1], heidelberg: ['bruecke', 0], magdeburg: ['welle', 4], bielefeld: ['burg', 2], karlsruhe: ['faecher', 1], bremen: ['haeuser', 3], stuttgart: ['blatt', 4], bonn: ['sterne', 2], mannheim: ['rad', 0] };
const FARBE = [['#d0142c', '#ffb3bb'], ['#5a0a1e', '#f0384e'], ['#ffccd2', '#d0142c'], ['#a90d21', '#ffe5e8'], ['#ff7a80', '#5a0a1e']];
function passBild(p) {
  const [m, f] = BILD[p.id] || ['sterne', 0], [a, b] = FARBE[f], hell = f === 2 || f === 4, N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg');
  s.setAttribute('viewBox', '0 0 317 200'); s.setAttribute('aria-hidden', 'true');
  const el = (n, o, txt) => { const e = document.createElementNS(N, n); for (const k in o) e.setAttribute(k, o[k]); if (txt) e.textContent = txt; s.append(e); };
  el('rect', { width: 317, height: 200, fill: a }); el('path', { d: MOTIV[m], transform: 'translate(190 78) scale(1)', fill: 'none', stroke: b, 'stroke-width': 9, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  const name = p.name.replace(/ \(.*/, ''), w = name.split(/ /), z = [], c = hell ? '#5a0a1e' : '#fff';
  for (const x of w) { if (z.length && (z[z.length - 1] + ' ' + x).length < 13) z[z.length - 1] += ' ' + x; else z.push(x); }
  const gr = Math.min(32, 480 / Math.max(...z.map(x => x.length)));
  z.forEach((x, i) => el('text', { x: 20, y: 46 + i * (gr + 2), fill: c, 'font-family': 'Bricolage,sans-serif', 'font-weight': 800, 'font-size': gr }, x));
  el('text', { x: 20, y: 180, fill: c, 'font-family': 'Bricolage,sans-serif', 'font-weight': 600, 'font-size': 19 }, p.stadt.replace(' am Main', ''));
  return h('span', { k: 'pass' }, s);
}

/* ---------- Daten ---------- */
let D = { paesse: [], angebote: [] }, GRENZEN = {}, PLZ = null, meine = lies('paesse', []), eigene = [], gesperrt = [], ort = null;
const ORTE = lies('orte', {}); // genaue Stellen, die das Handy selbst zu einer Adresse gefunden hat
const hol = async (u, ms = 12000) => { const c = new AbortController(), x = setTimeout(() => c.abort(), ms); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(x); } };
const passVon = id => D.paesse.find(p => p.id === id), jetzt = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const zahl = n => Number.isFinite(n), stelle = o => ORTE[o.adresse] ? { lat: ORTE[o.adresse][0], lon: ORTE[o.adresse][1], genau: true } : zahl(o.lat) && zahl(o.lon) ? o : null;
const alle = () => [...D.angebote, ...eigene].filter(o => meine.includes(o.pass) && !gesperrt.includes(o.id) && !(o.bis && o.bis < jetzt()));
const frei = o => /^(frei|kostenlos|free)/i.test(o.schild), schild = o => !en ? o.schild : ({ frei: 'free', günstiger: 'reduced', Zuschuss: 'subsidy', 'ein Drittel': 'one third' })[o.schild] || o.schild.replace(/^bis /, 'up to ').replace(/^ab /, 'from ').replace(/ weniger$/, ' off').replace(/ %/, '%').replace(/([\d,]+) €/, (_, n) => '€' + n.replace(',', '.'));
const preis = o => (en && o.preis_en || o.preis).replace(/(\d) (€|%)/g, '$1\u00a0$2');
const url = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; } };
function ausNetz(o) { return { ...o, id: o.id, selbst: true, adresse: o.strasse ? `${o.strasse}, ${o.plz} ${o.ort}` : '', lat: Number(o.lat), lon: Number(o.lon), genau: true, web: url(o.web) }; }
const brauchbar = d => d && Array.isArray(d.paesse) && d.paesse.length && Array.isArray(d.angebote) && d.angebote.every(o => o && typeof o.id === 'string' && typeof o.name === 'string' && typeof o.schild === 'string' && typeof o.preis === 'string');
async function laden() {
  const fest = await hol('daten/angebote.json'), alt = lies('daten', null);
  D = brauchbar(alt) && alt.erzeugt > fest.erzeugt ? alt : fest; GRENZEN = await hol('daten/grenzen.json').catch(() => ({}));
  meine = meine.filter(passVon);
}
async function auffrischen() {
  let neu = false;
  try { const d = await hol(EINSTELLUNGEN.daten + 'angebote.json'); if (brauchbar(d) && d.erzeugt > D.erzeugt) { D = d; merk('daten', d); neu = true; } } catch (e) { }
  try { GRENZEN = { ...GRENZEN, ...await hol(EINSTELLUNGEN.daten + 'grenzen.json') }; } catch (e) { }
  if (Konto.da) try { const [g, ...a] = await Promise.all([Konto.gesperrt(), ...meine.map(p => Konto.angebote(p))]); gesperrt = g; eigene = a.flat().map(ausNetz); neu = true; } catch (e) { }
  if (neu) zeichnen(); melder(); genauer();
}
/* Ungefähre Stellen lässt die App das Handy selbst genau nachschlagen, jede Adresse nur einmal */
function genauer() { if (!G || !G.stelle) return; const l = [...new Set(alle().filter(o => o.adresse && !o.genau && !ORTE[o.adresse]).map(o => o.adresse))].slice(0, 80); if (l.length) G.stelle(JSON.stringify(l)); }
window.stellen = l => { let n = 0; for (const [a, lat, lon] of l) { const o = D.angebote.find(x => x.adresse === a); if (o && km(o, { lat, lon }) < 8) { ORTE[a] = [lat, lon]; n++; } } if (n) { merk('orte', ORTE); nadeln(); } };
function km(a, b) { const r = Math.PI / 180, x = (b.lon - a.lon) * r * Math.cos((a.lat + b.lat) / 2 * r), y = (b.lat - a.lat) * r; return Math.hypot(x, y) * 6371; }
const weit = k => k < 1 ? Math.max(50, Math.round(k * 20) * 50) + ' m' : (k < 10 ? k.toFixed(1) : Math.round(k)).toString().replace('.', en ? '.' : ',') + ' km';
function melder() { if (G && G.neues) G.neues(JSON.stringify({ an: lies('melden', false), paesse: meine, url: EINSTELLUNGEN.daten + 'angebote.json', projekt: Konto.da ? EINSTELLUNGEN.firebase.projekt : '', en, bekannt: [...D.angebote, ...eigene].filter(o => meine.includes(o.pass)).map(o => o.id) })); }

/* ---------- Karte ---------- */
let karte, gruppe, flaeche, ich;
function karteBauen() {
  karte = L.map('karte', { zoomControl: false, maxBounds: [[46, 4], [56, 17]], minZoom: 6, maxZoom: 19, zoomSnap: .5 }).setView([51.2, 10.2], 6); karte.attributionControl.setPrefix(false);
  const k = L.tileLayer(D.kartenserver || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap | Grenzen © GeoBasis-DE / BKG' }).addTo(karte);
  let ok = 0, weg = 0; k.on('tileload', () => { ok++; $('ohne').hidden = true; }); k.on('tileerror', () => { if (++weg > 3 && !ok) { $('ohne').textContent = t('Die Karte lädt ohne Internet nicht.'); $('ohne').hidden = false; } });
  gruppe = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: z => z < 11 ? 52 : z < 14 ? 36 : z < 16 ? 30 : 22, /* je näher, desto weniger wird gebündelt */ spiderfyDistanceMultiplier: 2.2, iconCreateFunction: c => L.divIcon({ className: 'haufen', html: `<b>${c.getChildCount()}</b>`, iconSize: [46, 46] }) }).addTo(karte);
}
function nadeln() {
  gruppe.clearLayers();
  gruppe.addLayers(alle().map(o => { const s = stelle(o); if (!s) return null; const b = h('b', {}, schild(o)), m = L.marker([s.lat, s.lon], { icon: L.divIcon({ className: 'nadel' + (frei(o) ? ' frei' : ''), html: b.outerHTML, iconSize: [0, 0] }), title: o.name, alt: `${o.name}, ${schild(o)}`, keyboard: true }); return m.on('click', () => angebot(o)); }).filter(Boolean));
}
function gebiet(hin) {
  if (flaeche) flaeche.remove(); const l = meine.map(p => GRENZEN[p]).filter(Boolean);
  flaeche = L.geoJSON(l.map(g => ({ type: 'Feature', properties: { genau: g.genau }, geometry: g.geo })), { interactive: false, style: f => ({ color: '#d0142c', weight: 3, fillColor: '#d0142c', fillOpacity: .06, dashArray: f.properties.genau ? null : '7 9' }) }).addTo(karte);
  // Beim Öffnen auf die Angebote in der Stadt zoomen, nicht auf das ganze Gebiet. Einzelne Ausreißer zählen nicht mit.
  const nah = hin === true ? alle().map(o => [stelle(o), passVon(o.pass)]).filter(([s, p]) => s && km(s, p) < 9).map(([s]) => [s.lat, s.lon]) : [];
  if (nah.length > 2) karte.fitBounds(nah, { paddingTopLeft: [24, 92], paddingBottomRight: [24, 16], maxZoom: 15 });
  else if (hin && l.length) karte.fitBounds(hin === true ? flaeche.getBounds() : L.geoJSON(GRENZEN[hin].geo).getBounds(), { paddingTopLeft: [16, 92], paddingBottomRight: [16, 24] });
}
window.standort = (lat, lon) => { if (lat === undefined) return meldung(t('Dein Standort ist gerade nicht verfügbar.')); ort = { lat, lon }; if (ich) ich.remove(); ich = L.marker([lat, lon], { icon: L.divIcon({ className: '', html: '<div class="ichbin"></div>', iconSize: [20, 20] }), interactive: false, keyboard: false }).addTo(karte); karte.setView([lat, lon], 14); liste(); };
function wo() { if (G && G.standort) return G.standort(); if (!navigator.geolocation) return standort(); navigator.geolocation.getCurrentPosition(p => standort(p.coords.latitude, p.coords.longitude), () => standort(), { timeout: 12000, maximumAge: 60000 }); }

/* ---------- Oberfläche ---------- */
const TABS = [['karte', 'Karte', 'karte'], ['liste', 'Liste', 'liste'], ['paesse', 'Pässe', 'pass'], ['mehr', 'Mehr', 'mehr']]; let tab = 'karte', mTimer;
function meldung(s) { const m = $('meldung'); m.textContent = s; m.hidden = false; clearTimeout(mTimer); mTimer = setTimeout(() => m.hidden = true, 5000); }
function zeig(x) { tab = x; for (const [i] of TABS) $('s-' + i).hidden = i !== x; navi(); if (x === 'karte') karte.invalidateSize(); if (x === 'mehr') mehr(); if (x === 'liste') liste(); if (x === 'paesse') paesse(); }
function navi() { $('nav').replaceChildren(...TABS.map(([i, n, z]) => h('button', { type: 'button', 'aria-current': tab === i ? 'page' : null, onclick: () => zeig(i) }, svg(PFAD[z]), t(n)))); }
let zurueckZu = null;
function blatt(...k) { if ($('blatt').hidden) zurueckZu = document.activeElement; const i = $('blatt').querySelector('.inhalt'); i.replaceChildren(...k.filter(Boolean)); $('blatt').hidden = false; i.scrollTop = 0; i.focus({ preventScroll: true }); }
function blattZu() { if ($('blatt').hidden) return false; $('blatt').hidden = true; $('blatt').querySelector('.inhalt').replaceChildren(); if (zurueckZu && zurueckZu.isConnected) zurueckZu.focus({ preventScroll: true }); return true; }
const titel = s => h('div', { k: 'titel' }, h('h1', {}, s), h('button', { k: 'zu', type: 'button', 'aria-label': t('Schließen'), onclick: blattZu }, svg(PFAD.zu)));
const knopf = (s, f, haupt) => h('button', { k: 'knopf' + (haupt ? ' haupt' : ''), type: 'button', onclick: f }, t(s));
const raus = (s, u, k = 'link') => h('a', { k, href: u, target: '_blank', rel: 'noopener' }, t(s));
const anzahl = n => n === 1 ? t('1 Angebot') : t('{} Angebote', n);
function kopf() { const p = meine.map(passVon); $('gebiet').replaceChildren(...(p.length ? [passBild(p[0]), h('div', {}, h('b', {}, p.map(x => x.stadt).join(', ')), h('span', {}, anzahl(alle().length)))] : [])); $('gebiet').hidden = !p.length; $('gebiet').onclick = () => gebiet(true); $('gebiet').setAttribute('aria-label', `${t('Gebiet zeigen')}: ${p.map(x => x.stadt).join(', ')}`); $('wo').replaceChildren(svg(PFAD.ort)); $('wo').setAttribute('aria-label', t('Mein Standort')); $('wo').onclick = wo; }
function zeile(o) { const s = stelle(o), w = ort && s && weit(km(ort, s)); return h('button', { k: 'eintrag', type: 'button', onclick: () => angebot(o) }, h('div', {}, h('h3', {}, o.name), h('p', {}, w ? t('{} entfernt', (s.genau ? '' : en ? 'about ' : 'etwa ') + w) + '. ' + preis(o) : preis(o))), h('span', { k: 'schild' + (frei(o) ? ' frei' : '') }, schild(o))); }
function liste() {
  const w = $('suche').value.trim().toLowerCase(), a = alle().filter(o => !w || [o.name, o.preis, o.preis_en, o.adresse, o.veranstalter].join(' ').toLowerCase().includes(w)), mit = a.filter(stelle), ohne = a.filter(o => !stelle(o));
  mit.sort((x, y) => ort ? km(ort, stelle(x)) - km(ort, stelle(y)) : x.name.localeCompare(y.name, 'de')); $('s-liste').querySelector('h1').textContent = anzahl(a.length); $('suche').placeholder = t('Angebot oder Ort suchen'); $('suche').setAttribute('aria-label', t('Angebot oder Ort suchen'));
  const leer = meine.filter(p => !D.angebote.concat(eigene).some(o => o.pass === p)).map(passVon);
  $('liste').replaceChildren(...(!a.length && w ? [h('p', {}, t('Nichts gefunden. Versuch ein anderes Wort.'))] : []), ...(w ? [] : leer.map(p => h('div', {}, h('h2', {}, p.stadt), h('p', {}, t('Für diesen Pass sind noch keine Angebote eingetragen.') + ' ' + t('Die Stadt hat eine eigene Übersicht.')), raus('Zur Seite der Stadt', p.link)))), ...mit.map(zeile), ...(ohne.length ? [h('h2', {}, t('Ohne festen Ort')), ...ohne.map(zeile)] : []));
}
function angebot(o) {
  const p = passVon(o.pass), s = stelle(o), q = url(o.quelle), stadt = q && /stadt|hannover\.de|muenchen|duesseldorf|heidelberg|magdeburg|bielefeld|karlsruhe|bremen|ulm|nuernberg|berlin\.de|l\.de|stuttgart\.de|bonn\.de|mannheim\.de/.test(new URL(q).hostname), feld = (n, v) => v ? [h('dt', {}, t(n)), h('dd', {}, v)] : [];
  blatt(titel(o.name), h('div', { k: 'preis' + (frei(o) ? ' frei' : '') }, h('strong', {}, schild(o)), h('p', {}, preis(o))),
    h('dl', {}, feld('Veranstalter', o.veranstalter || o.name), feld('Adresse', o.adresse), feld('Gültig mit', p.name), feld('Kontakt', o.kontakt), feld('Gültig bis', o.bis && o.bis.split('-').reverse().join('.'))),
    o.unklar && h('p', {}, t('Noch nicht neu bestätigt. Die Angabe stammt aus einer älteren Liste, frag bitte vorher nach.')),
    s && !s.genau && h('p', { k: 'leise' }, t('Die Stelle auf der Karte ist ungefähr. Die Route führt zur richtigen Adresse.')),
    h('div', { k: 'reihe' }, o.adresse && h('a', { k: 'knopf haupt', href: 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(`${o.adresse}`), target: '_blank', rel: 'noopener' }, t('Route')), url(o.web) && raus('Webseite', url(o.web), 'knopf' + (o.adresse ? '' : ' haupt'))),
    h('p', { k: 'leise', style: 'margin-top:18px' }, t(o.selbst ? 'Vom Veranstalter eingetragen' : o.auto ? 'Automatisch gefunden' : o.anbieter ? 'Von der Webseite des Anbieters' : stadt ? 'Aus der Übersicht der Stadt' : 'Aus einer anderen Quelle') + (o.stand ? ', ' + t('Stand {}', o.stand.split('-').reverse().join('/')) : '') + '. ' + t('Preise können sich ändern. Frag im Zweifel vorher nach und nimm Pass und Ausweis mit.')),
    h('div', { k: 'reihe', style: 'margin-top:4px' }, q && raus('Quelle', q), h('button', { k: 'link', type: 'button', onclick: () => teilen(o) }, t('Teilen')), h('button', { k: 'link', type: 'button', onclick: () => melden(o) }, t('Melden'))));
}
function teilen(o) { const s = [o.name, preis(o), o.adresse, url(o.web)].filter(Boolean).join('\n'); if (G && G.teilen) G.teilen(s); else if (navigator.share) navigator.share({ text: s }).catch(() => { }); else if (navigator.clipboard) navigator.clipboard.writeText(s).then(() => meldung(t('Kopiert.'))); }
const mail = (betreff, text) => { location.href = `mailto:${EINSTELLUNGEN.mail}?subject=${encodeURIComponent('Sozial aktiv: ' + betreff)}&body=${encodeURIComponent(text)}`; };
function melden(o) {
  const ab = async g => { if (!Konto.da) { mail('Meldung', `${o.name} (${o.id})\n${g}\n`); return blattZu(); } try { await Konto.melden(o.id, g); meldung(t('Danke, deine Meldung ist angekommen.')); blattZu(); } catch (e) { meldung(t(e.status === 409 ? 'Du hast dieses Angebot schon gemeldet.' : 'Das hat nicht geklappt. Prüf deine Internetverbindung und versuch es noch mal.')); } };
  blatt(titel(t('Was stimmt nicht?')), h('p', {}, o.name), ...['Das Angebot gibt es nicht', 'Preis oder Angaben sind falsch', 'Betrug oder anstößig', 'Etwas anderes'].map(g => { const b = knopf(g, () => ab(g)); b.style.marginTop = '10px'; return b; }), Konto.da && h('p', { k: 'leise' }, t('Nach drei Meldungen von verschiedenen Leuten verschwindet ein Angebot aus der App.')));
}

/* ---------- Pässe ---------- */
function paesse() {
  $('s-paesse').replaceChildren(h('h1', {}, t('Deine Pässe')), ...meine.map(passVon).map(p => h('div', { style: 'margin-top:22px' }, h('div', { style: 'max-width:340px' }, passBild(p)), h('h2', { style: 'margin-top:14px' }, p.name), h('p', {}, p.stadt + ', ' + anzahl(alle().filter(o => o.pass === p.id).length)), p.hinweis && h('p', {}, en ? p.hinweis_en : p.hinweis), h('h3', { style: 'margin-top:14px' }, t('Wer bekommt den Pass?')), h('p', { style: 'margin-top:4px' }, en ? p.wer_en : p.wer), h('div', { k: 'reihe' }, knopf('Gebiet zeigen', () => { zeig('karte'); gebiet(p.id); gebiet(false); }), raus('Zur Seite der Stadt', p.link, 'knopf')))), (() => { const b = knopf('Pässe ändern', () => start(1), true); b.style.marginTop = '28px'; return b; })(), h('p', { k: 'leise' }, t('Deine Auswahl bleibt nur auf diesem Handy.') + ' ' + t('Die Bilder zeigen, um welchen Pass es geht. Echte Pässe sehen anders aus.')));
}
function start(schritt) {
  const s = $('start'), wahl = new Set(meine), sprache = () => h('div', { k: 'sprache' }, h('button', { k: 'link', type: 'button', onclick: () => { spracheSetzen(!en); start(schritt); } }, en ? 'Deutsch' : 'English'));
  const fertig = () => { s.hidden = true; merk('fertig', true); zeichnen(); zeig('karte'); gebiet(true); auffrischen(); };
  s.hidden = false;
  if (schritt === 1) {
    const such = h('input', { type: 'search', placeholder: t('Stadt oder Pass suchen'), 'aria-label': t('Stadt oder Pass suchen'), autocomplete: 'off', style: 'margin-top:18px' }), gitter = h('div', { k: 'auswahl' }), weiter = knopf('Weiter', () => { meine = [...wahl]; merk('paesse', meine); lies('fertig', false) || !meldbar ? fertig() : start(2); }, true), kein = h('p', { hidden: true }), wer = h('div');
    const stand = () => { weiter.disabled = !wahl.size; weiter.textContent = wahl.size ? t('Weiter') : t('Wähle mindestens einen Pass.'); };
    const mal = () => { const w = such.value.trim().toLowerCase(), l = D.paesse.filter(p => (p.stadt + ' ' + p.name + ' ' + p.land).toLowerCase().includes(w)).sort((a, b) => a.stadt.localeCompare(b.stadt, 'de')); gitter.replaceChildren(...l.map(p => { const b = h('button', { type: 'button', 'aria-pressed': String(wahl.has(p.id)), onclick: () => { wahl.has(p.id) ? wahl.delete(p.id) : wahl.add(p.id); b.setAttribute('aria-pressed', String(wahl.has(p.id))); stand(); } }, passBild(p), h('i', { k: 'haken' }, svg(PFAD.haken)), h('b', {}, p.stadt), h('span', {}, p.name)); return b; })); kein.hidden = !!l.length; kein.replaceChildren(t('Kein Pass gefunden. Fehlt deine Stadt?') + ' ', h('button', { k: 'link', type: 'button', onclick: () => mail('Stadt', such.value) }, t('Stadt vorschlagen')));
      wer.replaceChildren(...(w && l.length === 1 ? [h('h3', { style: 'margin-top:20px' }, t('Wer bekommt den Pass?')), h('p', { style: 'margin-top:4px' }, en ? l[0].wer_en : l[0].wer), raus('Zur Seite der Stadt', l[0].link)] : [])); };
    such.oninput = mal; mal(); stand();
    s.replaceChildren(h('div', { k: 'oben' }, sprache(), h('h1', {}, t('Welchen Pass hast du?')), h('p', {}, t('Dann siehst du auf der Karte, wo er gilt und was du damit günstiger bekommst. Du kannst mehrere wählen.')), such, gitter, kein, wer, h('h3', { style: 'margin-top:28px' }, t('Ich habe noch keinen Pass')), h('p', { style: 'margin-top:4px' }, t('Such deine Stadt. Dort steht, wer den Pass bekommt und wo es ihn gibt.')), h('p', { k: 'leise', style: 'margin-top:20px' }, t('Deine Auswahl bleibt nur auf diesem Handy.') + ' ' + t('Die Bilder zeigen, um welchen Pass es geht. Echte Pässe sehen anders aus.'))), h('div', { k: 'unten' }, weiter));
  } else {
    const ex = [...meine, ...D.paesse.map(p => p.id).filter(x => !meine.includes(x))].slice(0, 3).reverse();
    s.replaceChildren(h('div', { k: 'oben' }, sprache(), h('div', { k: 'faecher', 'aria-hidden': 'true' }, ex.map(x => passBild(passVon(x)))), h('h1', {}, t('Neue Angebote sofort erfahren?')), h('p', {}, t('Die App schaut einmal am Tag nach und meldet sich, wenn es für deinen Pass etwas Neues gibt.'))), h('div', { k: 'unten' }, knopf('Ja, benachrichtigen', () => { merk('melden', true); if (G && G.fragen) G.fragen(); fertig(); }, true), h('div', { style: 'height:8px' }), knopf('Jetzt nicht', () => { merk('melden', false); fertig(); })));
  }
  s.querySelector('.oben').scrollTop = 0;
}

/* ---------- Mehr: Veranstalter und Einstellungen ---------- */
let stufen = []; window.betraege = l => { stufen = l; if (tab === 'mehr') mehr(); }; window.dank = ok => meldung(t(ok ? 'Danke! Das hilft der App sehr.' : 'Der Kauf hat nicht geklappt.'));
function mehr() {
  const m = h('button', { type: 'button', role: 'switch', id: 'schalter', 'aria-checked': String(lies('melden', false)), 'aria-labelledby': 'schaltertext', onclick: () => { const an = !lies('melden', false); merk('melden', an); if (an && G && G.fragen) G.fragen(); melder(); m.setAttribute('aria-checked', String(an)); } });
  $('s-mehr').replaceChildren(...[h('h1', {}, t('Für Veranstalter')), h('p', {}, t('Du hast ein Angebot für Menschen mit Sozialpass? Trag es kostenlos ein.')), ...veranstalter(),
    h('h2', {}, t('Einstellungen')), meldbar && h('div', { k: 'schalter' }, h('span', { id: 'schaltertext' }, t('Neue Angebote melden')), m), h('h3', { style: 'margin-top:14px' }, t('Sprache')), h('div', { k: 'wahl' }, ['Deutsch', 'English'].map((n, i) => h('button', { type: 'button', 'aria-pressed': String(en === !!i), onclick: () => { spracheSetzen(!!i); mehr(); } }, n))),
    ...(stufen.length ? [h('h2', {}, t('App unterstützen')), h('p', {}, t('Die App ist kostenlos und ohne Werbung. Wenn du magst, hilf mit einem kleinen Betrag. Du bekommst dafür nichts extra.')), h('div', { k: 'wahl' }, stufen.map(b => h('button', { type: 'button', onclick: () => G.kaufen(b.id) }, b.preis)))] : []),
    h('div', { style: 'margin-top:28px;display:grid' }, h('button', { k: 'link', type: 'button', onclick: () => mail('Rückmeldung', '') }, t('Fehler oder Idee melden')), raus('Datenschutz', EINSTELLUNGEN.datenschutz)), h('p', { k: 'leise' }, t('Sozial aktiv ist ein privates Projekt und gehört zu keiner Stadt und keinem Amt.') + (G && G.version ? ` ${t('Version')} ${G.version()}` : ''))].filter(Boolean));
}
function veranstalter() {
  if (!Konto.da) return [h('p', {}, t('Das Anmelden wird gerade eingerichtet. Schick uns dein Angebot solange per E-Mail.')), Object.assign(knopf('Per E-Mail schicken', () => mail('Neues Angebot', en ? 'Name of the offer:\nPrice with pass:\nWhich pass, which city:\nAddress:\nWebsite:\nOrganiser:\n' : 'Name des Angebots:\nPreis mit Pass:\nWelcher Pass, welche Stadt:\nAdresse:\nWebseite:\nVeranstalter:\n'), true), { style: 'margin-top:14px' })];
  if (!Konto.an) return [h('div', { k: 'reihe' }, knopf('Konto erstellen', () => anmelden(true), true), knopf('Anmelden', () => anmelden(false)))];
  const l = h('div'); Konto.eigene().then(a => l.replaceChildren(...(a.length ? a.map(o => h('button', { k: 'eintrag', type: 'button', onclick: () => formular(o) }, h('div', {}, h('h3', {}, o.name), h('p', {}, t('Bearbeiten'))), h('span', { k: 'schild' + (frei(o) ? ' frei' : '') }, schild(o)))) : [h('p', {}, t('Du hast noch kein Angebot eingetragen.'))]))).catch(e => { if (e.message === 'ANMELDEN') mehr(); else l.replaceChildren(h('p', {}, t('Das hat nicht geklappt. Prüf deine Internetverbindung und versuch es noch mal.'))); });
  return [Object.assign(knopf('Angebot eintragen', eintragen, true), { style: 'margin-top:14px' }), h('h2', {}, t('Deine Angebote')), l, h('div', { k: 'reihe' }, h('button', { k: 'link', type: 'button', onclick: () => { Konto.abmelden(); mehr(); } }, t('Abmelden')), h('button', { k: 'link', type: 'button', onclick: kontoWeg }, t('Konto löschen')))];
}
const FEHLER = { EMAIL_EXISTS: 'Diese E-Mail hat schon ein Konto. Melde dich an.', INVALID_LOGIN_CREDENTIALS: 'E-Mail oder Passwort stimmt nicht.', EMAIL_NOT_FOUND: 'E-Mail oder Passwort stimmt nicht.', INVALID_PASSWORD: 'E-Mail oder Passwort stimmt nicht.', INVALID_EMAIL: 'Gib eine gültige E-Mail-Adresse ein.', WEAK_PASSWORD: 'Das Passwort ist zu kurz.', CREDENTIAL_TOO_OLD_LOGIN_AGAIN: 'Melde dich zum Löschen bitte noch mal neu an.', ANMELDEN: 'Melde dich zum Löschen bitte noch mal neu an.' };
const fehler = e => meldung(t(FEHLER[e.message] || 'Das hat nicht geklappt. Prüf deine Internetverbindung und versuch es noch mal.'));
async function tu(b, f) { b.disabled = true; try { await f(); } catch (e) { fehler(e); } finally { b.disabled = false; } }
function anmelden(neu) {
  const m = h('input', { type: 'email', autocomplete: 'email', required: true }), p = h('input', { type: 'password', autocomplete: neu ? 'new-password' : 'current-password', required: true }), b = h('button', { k: 'knopf haupt', type: 'submit', style: 'margin-top:20px' }, t(neu ? 'Konto erstellen' : 'Anmelden'));
  blatt(titel(t(neu ? 'Konto erstellen' : 'Anmelden')), h('form', { novalidate: true, onsubmit: e => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(m.value.trim())) return meldung(t('Gib eine gültige E-Mail-Adresse ein.')); if (neu && p.value.length < 8) return meldung(t('Das Passwort ist zu kurz.')); tu(b, async () => { await Konto.anmelden(m.value.trim(), p.value, neu); blattZu(); mehr(); if (neu) bestaetigen(); }); } }, h('label', {}, t('E-Mail-Adresse'), m), h('label', {}, t('Passwort'), p), neu && h('p', { k: 'leise' }, t('Mindestens 8 Zeichen')), b), !neu && h('button', { k: 'link', type: 'button', onclick: e => { if (!/^\S+@\S+\.\S+$/.test(m.value.trim())) return meldung(t('Gib eine gültige E-Mail-Adresse ein.')); tu(e.currentTarget, async () => { await Konto.vergessen(m.value.trim()).catch(x => { if (x.message !== 'EMAIL_NOT_FOUND') throw x; }); meldung(t('Wir haben dir eine E-Mail geschickt.')); }); } }, t('Passwort vergessen')));
}
function bestaetigen() { blatt(titel(t('E-Mail-Adresse')), h('p', {}, t('Bestätige zuerst deine E-Mail-Adresse. Wir haben dir einen Link geschickt.')), h('div', { style: 'margin-top:18px;display:grid;gap:10px' }, knopf('Ich habe bestätigt', e => tu(e.currentTarget, async () => { if (await Konto.bestaetigt()) formular(); else meldung(t('Bestätige zuerst deine E-Mail-Adresse. Wir haben dir einen Link geschickt.')); }), true), knopf('Link noch mal schicken', e => tu(e.currentTarget, async () => { await Konto.link(); meldung(t('Wir haben dir eine E-Mail geschickt.')); })))); }
async function eintragen(e) { tu(e.currentTarget, async () => { if (await Konto.bestaetigt()) formular(); else bestaetigen(); }); }
async function formular(o) {
  if (!PLZ) PLZ = await hol('daten/plz.json'); const f = {}, feld = (k, n, a = {}, tag = 'input') => { f[k] = h(tag, { maxlength: 120, ...a }); if (o) f[k].value = o[k] || ''; f[k].addEventListener('input', () => { const d = f[k].closest('label').querySelector('.falsch'); d.hidden = true; f[k].removeAttribute('aria-invalid'); }); return h('label', {}, t(n), f[k], h('div', { k: 'falsch', hidden: true })); };
  const wahl = h('select', {}, D.paesse.map(p => h('option', { value: p.id }, `${p.stadt}: ${p.name}`))); wahl.value = o ? o.pass : meine[0] || D.paesse[0].id;
  const kbox = h('div', { id: 'wahlkarte' }), b = h('button', { k: 'knopf haupt', type: 'submit', style: 'margin-top:22px' }, t(o ? 'Änderungen speichern' : 'Veröffentlichen'));
  const falsch = (k, s) => { const d = f[k].closest('label').querySelector('.falsch'); d.textContent = s ? t(s) : ''; d.hidden = !s; f[k].setAttribute('aria-invalid', String(!!s)); if (s) f[k].focus(); return !!s; };
  let wk;
  const form = h('form', { novalidate: true, onsubmit: e => {
    e.preventDefault(); const v = Object.fromEntries(Object.entries(f).map(([k, x]) => [k, x.value.trim()])); let schlecht = false;
    for (const k of ['plz', 'strasse', 'veranstalter', 'preis', 'schild', 'name']) schlecht = falsch(k, v[k] ? '' : 'Füll bitte dieses Feld aus.') || schlecht;
    if (v.plz && !PLZ[v.plz]) schlecht = falsch('plz', 'Diese Postleitzahl gibt es nicht.'); if (falsch('web', v.web && !/^https:\/\/\S+\.\S+/.test(v.web) ? 'Die Webseite muss mit https:// beginnen.' : '')) schlecht = true; if (schlecht) return;
    const c = wk.getCenter(); tu(b, async () => { await Konto.speichern({ ...v, pass: wahl.value, ort: PLZ[v.plz][0], lat: +c.lat.toFixed(6), lon: +c.lng.toFixed(6) }, o && o.id); blattZu(); mehr(); meldung(t(o ? 'Gespeichert.' : 'Veröffentlicht. Dein Angebot ist jetzt auf der Karte.')); auffrischen(); });
  } }, feld('name', 'Name des Angebots', { placeholder: t('zum Beispiel Schwimmkurs für Kinder'), maxlength: 80 }), h('label', {}, t('Pass'), wahl), feld('schild', 'Preis mit Pass, kurz', { placeholder: t('zum Beispiel 3 € oder frei'), maxlength: 14 }), feld('preis', 'Beschreibung und Preise', { maxlength: 600 }, 'textarea'), feld('veranstalter', 'Veranstalter', { maxlength: 80 }), feld('strasse', 'Straße und Hausnummer', { autocomplete: 'street-address' }), feld('plz', 'Postleitzahl', { inputmode: 'numeric', maxlength: 5 }), h('p', { style: 'margin-top:16px' }, t('Schieb die Karte, bis die Nadel auf dem Eingang steht.')), kbox, feld('web', 'Webseite (freiwillig)', { type: 'url', placeholder: 'https://', maxlength: 300 }), feld('kontakt', 'Kontakt für Fragen (freiwillig)', { maxlength: 120 }), feld('bis', 'Gültig bis (freiwillig)', { type: 'date' }), h('p', { k: 'leise' }, t('Alles hier ist sofort öffentlich sichtbar.')), b);
  blatt(titel(t(o ? 'Bearbeiten' : 'Angebot eintragen')), form, o && Object.assign(knopf('Löschen', () => sicher(o.name, async () => { await Konto.loeschen(o.id); blattZu(); mehr(); meldung(t('Gelöscht.')); auffrischen(); })), { style: 'margin-top:10px' }));
  const p = passVon(wahl.value); wk = L.map(kbox, { zoomControl: true, attributionControl: false }).setView(o ? [o.lat, o.lon] : [p.lat, p.lon], o ? 17 : 12); L.tileLayer(D.kartenserver, { maxZoom: 19 }).addTo(wk); kbox.append(h('div', { k: 'mitte' }, svg('M12 23C7 16 4 13 4 9a8 8 0 0 1 16 0c0 4-3 7-8 14z')));
  const suchen = () => { const z = PLZ[f.plz.value.trim()]; if (!z) return; wk.setView([z[1], z[2]], 15); if (G && G.suche && f.strasse.value.trim()) G.suche(`${f.strasse.value.trim()}, ${f.plz.value.trim()} ${z[0]}`); };
  f.plz.oninput = suchen; f.strasse.onchange = suchen; window.gefunden = (lat, lon) => { if (kbox.isConnected) wk.setView([lat, lon], 18); };
}
const sicher = (s, f) => blatt(titel(t('Wirklich löschen?')), h('p', {}, s), h('div', { k: 'reihe' }, knopf('Abbrechen', blattZu), knopf('Ja, löschen', e => tu(e.currentTarget, f), true)));
const kontoWeg = () => sicher(t('Dein Konto und alle deine Angebote werden gelöscht.'), async () => { await Konto.kontoWeg(); blattZu(); mehr(); meldung(t('Gelöscht.')); auffrischen(); });

function spracheSetzen(x) { en = x; merk('sprache', en ? 'en' : 'de'); document.documentElement.lang = en ? 'en' : 'de'; zeichnen(); melder(); }
function zeichnen() { navi(); kopf(); nadeln(); gebiet(false); liste(); if (tab === 'paesse') paesse(); }
window.zurueck = () => { if (blattZu()) return true; if (!$('start').hidden) { if (lies('fertig', false)) { $('start').hidden = true; return true; } return false; } if (tab !== 'karte') { zeig('karte'); return true; } return false; };
window.nochmal = () => auffrischen(); // das Handy ruft das bei jeder Rückkehr in die App
addEventListener('keydown', e => { if (e.key === 'Escape') blattZu(); });
$('blatt').querySelector('.vorhang').onclick = blattZu; $('suche').oninput = liste;
(async () => { document.documentElement.lang = en ? 'en' : 'de'; await laden(); karteBauen(); zeichnen(); if (!meine.length || !lies('fertig', false)) start(1); else { gebiet(true); auffrischen(); } if (G && G.bereit) G.bereit(); })();
if (!G && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
