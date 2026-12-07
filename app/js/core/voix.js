/* Lecture à voix haute des cours, avec la synthèse vocale du navigateur (Web Speech), en français.
   Le texte est découpé en phrases : certains navigateurs coupent une lecture trop longue au bout de 15 secondes.
   Réglage de vitesse gardé sur l'appareil. Sans synthèse vocale, voixOK() renvoie false et le bouton disparaît. */

const KEY = 'aaa-voix';
const synth = () => window.speechSynthesis;
export const voixOK = () => typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

let chunks = [], idx = 0, state = 'idle', listener = null, voice = null, partStarts = [];
export const voixState = () => state;
export function onVoix(fn) { listener = fn; }
const set = (s, part) => { state = s; if (listener) listener(s, part); };

export function vitesse() { try { return Number(JSON.parse(localStorage.getItem(KEY) || '{}').vitesse) || 1; } catch (e) { return 1; } }
export function setVitesse(v) { try { localStorage.setItem(KEY, JSON.stringify({ vitesse: v })); } catch (e) { /* stockage indisponible */ } }

/** La meilleure voix française disponible (les voix « naturelles » d'Edge et de Chrome d'abord). */
function choisirVoix() {
  const vs = synth().getVoices().filter((v) => /^fr(-|_|$)/i.test(v.lang));
  const score = (v) => (/natural|neural|online/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 2 : 0) + (/fr-FR/i.test(v.lang) ? 1 : 0);
  return vs.sort((a, b) => score(b) - score(a))[0] || null;
}
if (voixOK()) { try { synth().addEventListener('voiceschanged', () => { voice = choisirVoix(); }); } catch (e) { /* navigateur ancien */ } }

function decouper(texte) {
  const phrases = String(texte).replace(/\s+/g, ' ').match(/[^.!?…:;]+[.!?…:;]*|.+$/g) || [];
  const out = [];
  let cur = '';
  for (const p of phrases) {
    if ((cur + ' ' + p).length > 220 && cur) { out.push(cur.trim()); cur = p; } else cur += ' ' + p;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** Lit une suite de parties (par exemple les sections d'un cours). onPart(i) signale la partie en cours. */
export function lire(parties, { onPart = null } = {}) {
  if (!voixOK()) return false;
  stop();
  voice = voice || choisirVoix();
  chunks = []; partStarts = [];
  [].concat(parties).forEach((t, i) => { partStarts.push(chunks.length); decouper(t).forEach((c) => chunks.push({ c, part: i })); });
  idx = 0;
  const next = () => {
    if (state === 'idle') return;
    if (idx >= chunks.length) { set('idle'); return; }
    const { c, part } = chunks[idx];
    const u = new SpeechSynthesisUtterance(c);
    u.lang = voice ? voice.lang : 'fr-FR';
    if (voice) u.voice = voice;
    u.rate = vitesse();
    u.onend = () => { idx++; next(); };
    u.onerror = (e) => { if (e.error !== 'interrupted' && e.error !== 'canceled') { idx++; next(); } };
    if (onPart) onPart(part);
    set('playing', part);
    synth().speak(u);
  };
  state = 'playing';
  next();
  return true;
}
export function pause() { if (state === 'playing') { synth().pause(); set('paused'); } }
export function reprendre() { if (state === 'paused') { synth().resume(); set('playing'); } }
export function stop() { if (!voixOK()) return; state = 'idle'; synth().cancel(); set('idle'); }
