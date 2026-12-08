/* Lecture à voix haute des cours, avec la synthèse vocale du navigateur (Web Speech), en français.
   Le texte est découpé en phrases : certains navigateurs coupent une lecture trop longue au bout de 15 secondes.
   Réglage de vitesse gardé sur l'appareil. Sans synthèse vocale, voixOK() renvoie false et le bouton disparaît.

   Sur téléphone, plusieurs pièges, contournés ici :
   - la première lecture doit partir directement du clic (iPhone) : on parle sans attendre quand rien ne joue ;
   - parler juste après cancel() est souvent ignoré (Android, iPhone) : on ne coupe que ce qui joue, puis on attend un peu ;
   - pause() n'existe pas vraiment sur Android : la pause arrête la phrase, la reprise la relit ;
   - une voix « en ligne » peut échouer : on repasse sur la voix française par défaut ;
   - le moteur peut rester figé en pause : resume() après chaque phrase lancée ;
   - si rien ne démarre, on le dit (état 'error') au lieu de rester muet. */

const KEY = 'aaa-voix';
const synth = () => window.speechSynthesis;
export const voixOK = () => typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

let chunks = [], idx = 0, state = 'idle', listener = null, voice = null, run = 0, watchdog = null, started = false, lastCut = 0;
export const voixState = () => state;
export function onVoix(fn) { listener = fn; }
const set = (s, part) => { state = s; if (listener) listener(s, part); };

export function vitesse() { try { return Number(JSON.parse(localStorage.getItem(KEY) || '{}').vitesse) || 1; } catch (e) { return 1; } }
export function setVitesse(v) { try { localStorage.setItem(KEY, JSON.stringify({ vitesse: v })); } catch (e) { /* stockage indisponible */ } }

/** La meilleure voix française disponible : installée sur l'appareil d'abord (plus sûre sur téléphone), naturelle ensuite. */
function choisirVoix() {
  const vs = synth().getVoices().filter((v) => /^fr(-|_|$)/i.test(v.lang));
  const score = (v) => (v.localService ? 8 : 0) + (/natural|neural|online/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 2 : 0) + (/fr-FR/i.test(v.lang) ? 1 : 0);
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

const busy = () => { const s = synth(); return s.speaking || s.pending; };
/** Coupe ce qui joue. Renvoie vrai s'il a fallu couper (il faut alors attendre avant de reparler). */
function couper() {
  run++; clearTimeout(watchdog);
  if (!voixOK() || !busy()) return false;
  synth().cancel(); lastCut = Date.now(); return true;
}

/** Dit le morceau idx ; tout événement d'une lecture plus ancienne (run différent) est ignoré. */
function dire(retry = false) {
  if (state !== 'playing') return;
  if (idx >= chunks.length) { set('idle'); return; }
  const id = run, { c, part } = chunks[idx];
  const u = new SpeechSynthesisUtterance(c);
  u.lang = voice ? voice.lang : 'fr-FR';
  if (voice) u.voice = voice;
  u.rate = vitesse();
  u.onstart = () => { if (id === run) { started = true; clearTimeout(watchdog); } };
  u.onend = () => { if (id !== run || state !== 'playing') return; clearTimeout(watchdog); idx++; dire(); };
  u.onerror = (e) => {
    if (id !== run || e.error === 'interrupted' || e.error === 'canceled') return;
    clearTimeout(watchdog);
    if (voice && !retry) { voice = null; dire(true); return; }   // voix indisponible : la voix par défaut
    idx++; dire();
  };
  set('playing', part);
  synth().speak(u);
  try { synth().resume(); } catch (e) { /* sans importance */ }
  // Rien n'a démarré au bout de 4 s : un dernier essai sans voix choisie, puis on prévient.
  clearTimeout(watchdog);
  watchdog = setTimeout(() => {
    if (id !== run || state !== 'playing' || started) return;
    if (voice) { voice = null; couper(); setTimeout(() => dire(true), 150); return; }
    couper(); set('error');
  }, 4000);
}

/** Lit une suite de parties (par exemple les sections d'un cours) ; l'interface suit la partie lue. */
export function lire(parties) {
  if (!voixOK()) return false;
  const attendre = couper() || Date.now() - lastCut < 200;
  voice = voice || choisirVoix();
  chunks = [];
  [].concat(parties).forEach((t, i) => decouper(t).forEach((c) => chunks.push({ c, part: i })));
  idx = 0; started = false; state = 'playing';
  if (attendre) setTimeout(dire, 150); else dire();   // sans attente : la lecture part bien du clic (iPhone)
  return true;
}
export function pause() { if (state !== 'playing') return; couper(); set('paused'); }
export function reprendre() { if (state !== 'paused') return; state = 'playing'; started = false; dire(); }
export function stop() { if (!voixOK()) return; couper(); state = 'idle'; set('idle'); }
