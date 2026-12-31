/* Konto und gemeinsame Daten über die offenen Schnittstellen von Firebase, ohne zusätzliche Bibliothek. */
const Konto = (() => {
  const F = EINSTELLUNGEN.firebase, da = !!(F.projekt && F.schluessel);
  const ID = 'https://identitytoolkit.googleapis.com/v1/accounts:', DOK = `projects/${F.projekt}/databases/(default)/documents`, DB = `https://firestore.googleapis.com/v1/${DOK}`;
  const lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, merk = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch (e) { } };
  let ich = lies('konto'), gast = lies('gast');
  async function ruf(url, body, token, method = 'POST') {
    const r = await fetch(url, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: body && JSON.stringify(body) });
    const j = await r.json().catch(() => ({})), f = (Array.isArray(j) ? j[0] : j) || {};
    if (!r.ok || f.error) { const e = new Error(String(f.error && f.error.message || r.status).split(' ')[0]); e.status = r.status; e.art = f.error && f.error.status; throw e; }
    return j;
  }
  const id = (was, body) => ruf(`${ID}${was}?key=${F.schluessel}`, body);
  const nimm = j => ({ uid: j.localId || j.user_id, token: j.idToken || j.id_token, neu: j.refreshToken || j.refresh_token, bis: Date.now() + 1000 * (Number(j.expiresIn || j.expires_in) - 120) });
  async function frisch(k, zwang) {
    if (!k) return null; if (!zwang && k.bis > Date.now()) return k;
    const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${F.schluessel}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(k.neu) });
    if (!r.ok) { if (r.status === 400) { if (k === ich) { ich = null; merk('konto', null); } else { gast = null; merk('gast', null); } } throw new Error('ANMELDEN'); }
    return Object.assign(k, nimm(await r.json()));
  }
  const meins = async zwang => { const k = await frisch(ich, zwang); if (!k) throw new Error('ANMELDEN'); merk('konto', k); return k; };
  const wer = async () => { if (ich) return meins(); try { gast = await frisch(gast); } catch (e) { gast = null; } if (!gast) gast = nimm(await id('signUp', { returnSecureToken: true })); merk('gast', gast); return gast; };
  const rein = v => typeof v === 'number' ? { doubleValue: v } : { stringValue: String(v) };
  const raus = v => 'stringValue' in v ? v.stringValue : 'doubleValue' in v ? v.doubleValue : 'integerValue' in v ? Number(v.integerValue) : 'timestampValue' in v ? v.timestampValue : null;
  const doc = d => Object.fromEntries([['id', d.name.split('/').pop()], ...Object.entries(d.fields || {}).map(([k, v]) => [k, raus(v)])]);
  const frage = async (sammlung, feld, op, wert, token, limit = 400) => (await ruf(DB + ':runQuery', { structuredQuery: { from: [{ collectionId: sammlung }], where: { fieldFilter: { field: { fieldPath: feld }, op, value: typeof wert === 'number' ? { integerValue: wert } : { stringValue: wert } } }, limit } }, token)).filter(x => x.document).map(x => doc(x.document));
  const FELDER = ['pass', 'name', 'schild', 'preis', 'veranstalter', 'strasse', 'plz', 'ort', 'lat', 'lon', 'web', 'kontakt', 'bis'];
  return {
    da, get an() { return !!ich; }, get mail() { return ich && ich.mail; },
    async anmelden(mail, pw, neu) { ich = { ...nimm(await id(neu ? 'signUp' : 'signInWithPassword', { email: mail, password: pw, returnSecureToken: true })), mail }; merk('konto', ich); if (neu) await this.link(); },
    abmelden() { ich = null; merk('konto', null); },
    async link() { await id('sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: (await meins()).token }); },
    async vergessen(mail) { await id('sendOobCode', { requestType: 'PASSWORD_RESET', email: mail }); },
    async bestaetigt() { const j = await id('lookup', { idToken: (await meins()).token }); if (!(j.users && j.users[0].emailVerified)) return false; await meins(true); return true; },
    angebote: pass => frage('angebote', 'pass', 'EQUAL', pass),
    async eigene() { const k = await meins(); return frage('angebote', 'besitzer', 'EQUAL', k.uid, k.token); },
    gesperrt: async () => (await frage('sperren', 'n', 'GREATER_THAN_OR_EQUAL', 3, null, 1000)).map(x => x.id),
    async speichern(o, docId) {
      const k = await meins(), name = `${DOK}/angebote/${docId || [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(36).padStart(2, '0')).join('')}`;
      const fields = Object.fromEntries(FELDER.map(f => [f, rein(o[f] === undefined ? '' : o[f])])); fields.besitzer = rein(k.uid);
      await ruf(DB + ':commit', { writes: [{ update: { name, fields }, updateTransforms: [{ fieldPath: 'geaendert', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: !!docId } }] }, k.token);
    },
    async loeschen(docId) { await ruf(`${DB}/angebote/${docId}`, null, (await meins()).token, 'DELETE'); },
    async kontoWeg() { for (const o of await this.eigene()) await this.loeschen(o.id); await id('delete', { idToken: (await meins()).token }); this.abmelden(); },
    async melden(angebot, grund) {
      const k = await wer();
      await ruf(DB + ':commit', { writes: [
        { update: { name: `${DOK}/meldungen/${angebot}_${k.uid}`, fields: { angebot: rein(angebot), grund: rein(grund) } }, updateTransforms: [{ fieldPath: 'zeit', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } },
        { transform: { document: `${DOK}/sperren/${angebot}`, fieldTransforms: [{ fieldPath: 'n', increment: { integerValue: 1 } }] } }] }, k.token);
    }
  };
})();
