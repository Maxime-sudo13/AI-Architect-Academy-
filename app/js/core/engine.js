/* Moteur pédagogique : schéma de la progression et migrations, états des compétences, révisions espacées,
   preuves de maîtrise, déblocages, XP, série, badges et laboratoires 3D.

   Le moteur ne touche jamais au DOM. Il lit l'état par un contexte lié une fois au démarrage (bind),
   ce qui permet à l'interface de remplacer S (restauration, synchronisation) sans le prévenir,
   et aux tests unitaires de lui fournir un état et un programme factices.
   Les effets visibles (messages, XP) passent par le bus d'événements. */
import { today, addDays, daysBetween, parse, mondayOf } from './util.js';
import { emit } from './bus.js';

export const KEY = 'aaa-progress-v1'; // clé localStorage : ne jamais la changer (données des apprenants)
export const VERSION = 2;             // v1 : version 0.1.0 ; v2 : ajout de S.labs (laboratoires 3D)
export const LAB_XP = 30;
export const RANKS = ['Recrue', 'Explorateur numérique', 'Développeur Python', 'Ingénieur logiciel', 'Analyste data', 'Ingénieur ML', 'Ingénieur deep learning', 'Ingénieur IA', 'Architecte IA junior', 'Architecte IA'];
export const ST = { gris: 'Non découvert', bleu: 'En apprentissage', vert: 'Maîtrisé', orange: 'À réviser' };
export const EV = ['Plusieurs exercices réussis', 'Un défi réussi sans aide', 'Expliquée avec tes mots', 'Réutilisée plus tard ou ailleurs'];
export const STEPS = [1, 3, 7, 14, 30, 60];

let X = { S: null, R: null, C: null, SK: {}, WORLD: {} };
/** Lie le moteur à l'application : ctx expose S, R, C, SK et WORLD (de préférence par des accesseurs). */
export function bind(ctx) { X = ctx; }
export const ctx = () => X;

/* ---------- Schéma et migrations ---------- */
export const fresh = () => ({ v: VERSION, updatedAt: 0, profile: { name: '', start: today(), minutes: 60, level0: 'debutant' }, xp: 0, skills: {}, worlds: {}, boss: {}, projects: {}, labs: {},
  badges: {}, stats: { sessions: 0, minutes: 0, reviews: 0, reviewsOk: 0, runs: 0, codeOk: 0, teachOk: 0, challengesOk: 0, quiz: {} }, streak: { count: 0, best: 0, last: null, joker: null }, log: [], run: null });

/** Ramène n'importe quelle sauvegarde (v1 ou v2) au schéma courant, sans rien perdre. */
export function migrate(d) {
  const src = d && typeof d === 'object' ? d : {};
  const s = Object.assign(fresh(), src);
  // v1 → v2 : S.labs, résultats des stations de laboratoire 3D { tries, ok, date }.
  if (!s.labs || typeof s.labs !== 'object' || Array.isArray(s.labs)) s.labs = {};
  // Champs ajoutés plus tard dans des objets imbriqués : on complète sans écraser.
  s.stats = Object.assign(fresh().stats, s.stats || {});
  s.streak = Object.assign(fresh().streak, s.streak || {});
  s.v = Math.max(VERSION, Number(src.v) || 1); // ne jamais rétrograder une sauvegarde venue d'une version plus récente
  return s;
}
/** Une sauvegarde collée par l'apprenant est-elle plausible ? */
export const isSave = (d) => !!d && typeof d === 'object' && Number(d.v) >= 1 && !!d.profile && typeof d.profile === 'object';

/* ---------- États des compétences ---------- */
export const ivl = (step) => step < STEPS.length ? STEPS[step] : Math.round(60 * Math.pow(1.6, step - STEPS.length + 1));
export function stateOf(id) {
  const s = X.S.skills[id]; if (!s) return 'gris';
  if (s.st === 'vert' && s.due && daysBetween(s.due, today()) > Math.max(2, Math.round(ivl(s.step) / 2))) return 'orange';
  return s.st || 'bleu';
}
export const validated = (id) => !!X.S.skills[id] && (X.S.skills[id].score || 0) >= 0.8;
export function evidence(id) { const s = X.S.skills[id] || {}; return [(s.kinds || []).length >= 2 && (s.score || 0) >= 0.8, !!s.solo, !!s.teach, !!s.transfer]; }
export const conquered = (n) => !!(X.S.boss[n] && X.S.boss[n].passed);
export const worldOpen = (n) => n === 1 || conquered(n - 1) || !!(X.S.worlds[n] && X.S.worlds[n].open);
export const prereqOK = (id) => X.SK[id].pre.every(validated);
// Un seul chemin : une compétence s'ouvre quand la précédente est validée. Une compétence déjà commencée reste ouverte
// (progression enregistrée avant que le chemin ne devienne linéaire).
export const available = (id) => worldOpen(X.SK[id].w) && (prereqOK(id) || !!X.S.skills[id]);
export const bossReady = (n) => worldOpen(n) && X.WORLD[n].skills.every(validated);
export function currentWorld() { for (const w of X.C.worlds) if (worldOpen(w.n) && !conquered(w.n)) return w.n; return 9; }
export function nextSkill() {
  const S = X.S;
  for (const w of X.C.worlds) if (worldOpen(w.n)) for (const id of w.skills) if (S.skills[id] && !validated(id) && available(id)) return id;
  for (const w of X.C.worlds) if (worldOpen(w.n)) for (const id of w.skills) if (!S.skills[id] && available(id)) return id;
  return null;
}
export const dueList = () => { const S = X.S, t = today(); return Object.keys(S.skills).filter((id) => X.SK[id] && S.skills[id].due && S.skills[id].due <= t).sort((a, b) => S.skills[a].due.localeCompare(S.skills[b].due)); };
export function worldProgress(n) { const ids = X.WORLD[n].skills; return { v: ids.filter(validated).length, m: ids.filter((id) => stateOf(id) === 'vert').length, t: ids.length }; }

/* ---------- Apprentissage, exercices, révisions ---------- */
export function learn(id) {
  let s = X.S.skills[id];
  if (!s) s = X.S.skills[id] = { st: 'bleu', step: 0, learned: today(), due: addDays(today(), 1), ex: {}, kinds: [], score: 0, solo: false, teach: false, transfer: false, reviews: 0, lapses: 0 };
  return s;
}
export function checkMastery(id) {
  const s = X.S.skills[id];
  if (s && s.st !== 'vert' && evidence(id).every(Boolean)) {
    s.st = 'vert';
    emit('toast', `Compétence maîtrisée : ${X.SK[id].t}`, 'var(--green)');
    emit('mastered', id);
    gainXP(40);
  }
}
export function recordEx(id, idx, kind, ok, hinted, total) {
  const s = learn(id), R = X.R;
  const val = ok ? (hinted ? 1 : 2) : 0;
  if (val > (s.ex[idx] || 0)) s.ex[idx] = val;
  if (ok && !s.kinds.includes(kind)) s.kinds.push(kind);
  s.score = Object.values(s.ex).filter((v) => v > 0).length / Math.max(1, total);
  if (R) { if (ok) R.ok++; else R.fails.push({ id, kind }); }
  checkMastery(id);
}
export function review(id, q) {
  const S = X.S, s = S.skills[id]; if (!s) return;
  const t = today();
  s.reviews++;
  if (q === 0) { s.step = 0; s.lapses++; if (s.st === 'vert') s.st = 'orange'; }
  else if (q === 2) s.step += 1; else if (q === 3) s.step += 2;
  s.due = addDays(t, q === 0 ? 1 : ivl(s.step));
  S.stats.reviews++;
  if (q >= 2) {
    S.stats.reviewsOk++;
    if (s.st === 'orange') s.st = 'vert';
    if (daysBetween(s.learned, t) >= 3) { s.transfer = true; checkMastery(id); }
  }
}

/* ---------- XP, niveaux, série, badges ---------- */
export const levelOf = (xp) => { let n = 1; while (50 * n * (n + 1) <= xp) n++; return n; };
export const rank = () => RANKS[X.C.worlds.filter((w) => conquered(w.n)).length];
export function gainXP(n) { if (!n) return; X.S.xp += n; if (X.R) X.R.xp += n; emit('xp', n); }
export function missed(last, t) { let c = 0; for (let d = addDays(last, 1); d < t; d = addDays(d, 1)) if (parse(d).getDay() !== 0) c++; return c; }
export function dayDone(minutes) {
  const S = X.S, t = today(), st = S.streak;
  S.stats.sessions++; S.stats.minutes += Math.min(120, Math.max(1, minutes || 0));
  if (st.last !== t) {
    if (!st.last) st.count = 1;
    else {
      const m = missed(st.last, t);
      if (m === 0) st.count++;
      else if (m === 1 && st.joker !== mondayOf(t)) { st.count++; st.joker = mondayOf(t); emit('toast', 'Joker utilisé : ta série continue', 'var(--amber)'); }
      else st.count = 1;
    }
    st.last = t; st.best = Math.max(st.best, st.count);
  }
  checkBadges();
}
export function streakNow() { const st = X.S.streak; if (!st.last) return 0; const m = missed(st.last, today()); return m === 0 || (m === 1 && st.joker !== mondayOf(today())) ? st.count : 0; }
export function checkBadges() {
  const S = X.S, st = S.stats, mastered = Object.keys(S.skills).filter((id) => S.skills[id].st === 'vert').length;
  const rules = { first: st.sessions >= 1, streak7: S.streak.best >= 7, streak30: S.streak.best >= 30, review50: st.reviewsOk >= 50, code1: st.runs >= 1, debug10: st.codeOk >= 10,
    teach5: st.teachOk >= 5, challenge5: st.challengesOk >= 5, master10: mastered >= 10, boss1: Object.values(S.boss).some((b) => b.passed),
    project1: Object.values(S.projects).some((p) => p.done), hours50: st.minutes >= 3000, lab3: labsDone() >= 3 };
  for (let n = 1; n <= 9; n++) rules['world' + n] = conquered(n);
  for (const b of X.C.badges) if (rules[b.id] && !S.badges[b.id]) { S.badges[b.id] = today(); emit('toast', `Badge débloqué : ${b.t}`, 'var(--yellow)'); emit('badge', b.id); S.xp += 25; }
}

/* ---------- Laboratoires 3D ----------
   Une station réussie sans indice, avec au plus une erreur, prouve qu'on sait réutiliser la notion dans un
   autre contexte : elle allume la 4e preuve de maîtrise (« transfer ») de la compétence, si celle-ci a déjà
   été étudiée. Les XP ne sont donnés qu'à la première réussite : on récompense la maîtrise, pas la répétition. */
export const labsDone = () => Object.values(X.S.labs || {}).filter((l) => l && l.ok).length;
export const labOk = (stationId) => !!(X.S.labs && X.S.labs[stationId] && X.S.labs[stationId].ok);
export const stationSuccess = (r) => !!r && !r.hinted && (r.errors || 0) <= 1;
export function recordLab(stationId, skillId, result) {
  const S = X.S;
  if (!S.labs) S.labs = {};
  const L = S.labs[stationId] || (S.labs[stationId] = { tries: 0, ok: false, date: null });
  L.tries++;
  const res = { success: stationSuccess(result), first: false, transfer: false, needLearn: false };
  if (!res.success) return res;
  if (!L.ok) { L.ok = true; L.date = today(); res.first = true; gainXP(LAB_XP); }
  const s = skillId ? S.skills[skillId] : null;
  if (s) { if (!s.transfer) { s.transfer = true; res.transfer = true; } checkMastery(skillId); }
  else if (skillId) res.needLearn = true;
  checkBadges();
  return res;
}
