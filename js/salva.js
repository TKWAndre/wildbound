'use strict';
// Porta il salvataggio con te: un codice da copiare e incollare su un altro dispositivo (o da tenere come copia di sicurezza).
// Formato: WB1 . z|p . controllo . dati  (z = compresso, p = semplice). Tutto resta sul dispositivo: nessun server.
const SAVE_PREV = SAVE_KEY + '-prima', CODE_MAX = 400000, JSON_MAX = 2000000;
const codeSum = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); };
const toB64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const fromB64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function readAll(stream, max) {
  const r = stream.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > max) { r.cancel().catch(() => {}); throw new Error('troppo grande'); } parts.push(value); }
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
}
async function saveToCode() {
  const raw = localStorage.getItem(SAVE_KEY); if (!raw) return null;
  let u8 = new TextEncoder().encode(raw), k = 'p';
  if (typeof CompressionStream === 'function') { try { u8 = await readAll(new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate')), JSON_MAX); k = 'z'; } catch (_) {} }
  const d = toB64(u8); return `WB1.${k}.${codeSum(d)}.${d}`;
}
// Restituisce il testo del salvataggio, o lancia un errore con un messaggio per chi gioca
async function codeToSave(code) {
  const c = String(code).replace(/\s+/g, '');
  if (!c) throw new Error('Incolla prima il codice.');
  const m = c.length <= CODE_MAX && /^WB1\.([zp])\.([0-9a-z]{1,8})\.([\w-]+)$/.exec(c);
  if (!m) throw new Error('Questo non è un codice di Wildbound.');
  if (codeSum(m[3]) !== m[2]) throw new Error('Il codice è incompleto: copialo di nuovo per intero.');
  if (m[1] === 'z' && typeof DecompressionStream !== 'function') throw new Error('Aggiorna il dispositivo per usare questo codice.');
  try {
    let u8 = fromB64(m[3]);
    if (m[1] === 'z') u8 = await readAll(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate')), JSON_MAX);
    const raw = new TextDecoder().decode(u8), s = JSON.parse(raw);
    if (!s || typeof s !== 'object' || !Array.isArray(s.party)) throw 0;
    return raw;
  } catch (_) { throw new Error('Il codice è rovinato: copialo di nuovo.'); }
}
// Prova il salvataggio con gli stessi controlli del caricamento; se non va, rimette quello di prima
function adoptSave(raw) {
  const old = localStorage.getItem(SAVE_KEY), was = G;
  const back = () => { if (old === null) localStorage.removeItem(SAVE_KEY); else localStorage.setItem(SAVE_KEY, old); G = was; };
  try {
    localStorage.setItem(SAVE_KEY, raw);
    if (!loadSave() || !G.party.length) { back(); return false; }
    if (old !== null && old !== raw) { try { localStorage.setItem(SAVE_PREV, old); } catch (_) {} }
    localStorage.setItem(SAVE_KEY, JSON.stringify(G)); return true; // si tiene la versione ripulita
  } catch (_) { try { back(); } catch (_) {} return false; }
}
function saveCodePanel() {
  return new Promise(done => {
    const el = (t, a = {}, ...k) => { const e = document.createElement(t); Object.assign(e, a); e.append(...k); return e; };
    const area = el('textarea', { spellcheck: false, autocomplete: 'off', rows: 3, placeholder: 'Incolla qui un codice…' });
    area.setAttribute('autocapitalize', 'off'); area.setAttribute('autocorrect', 'off'); area.setAttribute('aria-label', 'Codice del salvataggio');
    const note = el('p', { className: 'note', textContent: hasSave() ? 'Copia il codice della tua partita, oppure incollane uno per caricarlo qui.' : 'Incolla il codice copiato sull\'altro dispositivo.' });
    note.setAttribute('role', 'status');
    const tell = (s, bad) => { note.textContent = s; note.classList.toggle('bad', !!bad); };
    const copy = el('button', { type: 'button', textContent: 'Copia la mia partita', disabled: !hasSave() });
    const load = el('button', { type: 'button', textContent: 'Carica il codice' });
    const shut = el('button', { type: 'button', textContent: 'Chiudi', className: 'plain' });
    const box = el('div', { id: 'savecode' }, el('div', { className: 'card' }, el('h2', { textContent: 'Porta il salvataggio' }), note, area, el('div', { className: 'row' }, shut, copy, load)));
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Porta il salvataggio');
    for (const ev of ['keydown', 'keyup']) box.addEventListener(ev, e => { e.stopPropagation(); if (ev === 'keydown' && e.key === 'Escape') close(); }); // i tasti scrivono, non muovono il gioco
    const close = v => { box.remove(); done(!!v); };
    let sure = false; area.oninput = () => { sure = false; load.textContent = 'Carica il codice'; };
    shut.onclick = () => close();
    copy.onclick = async () => {
      const code = await saveToCode().catch(() => null); if (!code) return tell('Non riesco a leggere la partita salvata.', true);
      area.value = code; sure = false; load.textContent = 'Carica il codice';
      try { await navigator.clipboard.writeText(code); tell('Codice copiato! Tienilo in Note o incollalo sull\'altro dispositivo.'); Sound.sfx('select'); }
      catch (_) { area.focus(); area.select(); tell('Il codice è qui sotto: selezionalo tutto e copialo.'); }
    };
    load.onclick = async () => {
      let raw; try { raw = await codeToSave(area.value); } catch (e) { sure = false; load.textContent = 'Carica il codice'; return tell(e.message, true); }
      if (hasSave() && !sure) { sure = true; load.textContent = 'Sì, sostituisci'; return tell('Prenderà il posto della partita salvata qui. Confermi?', true); }
      if (!adoptSave(raw)) { sure = false; load.textContent = 'Carica il codice'; return tell('Il codice non contiene una partita valida. La tua è rimasta com\'era.', true); }
      close(true);
    };
    document.body.append(box); shut.focus();
  });
}
