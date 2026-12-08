// Tests unitaires du moteur pédagogique (node --test tests/unit/).
// Ils fixent l'horloge, fournissent un petit programme factice et vérifient les règles décrites dans PROJECT_HANDOFF.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setClock, addDays } from '../../app/js/core/util.js';
import { on } from '../../app/js/core/bus.js';
import * as E from '../../app/js/core/engine.js';

const C = {
  worlds: [
    { n: 1, name: 'Un', skills: ['a', 'b'] },
    { n: 2, name: 'Deux', skills: ['c'] },
  ],
  skills: [
    { id: 'a', w: 1, t: 'Notion A', pre: [] },
    { id: 'b', w: 1, t: 'Notion B', pre: ['a'] },
    { id: 'c', w: 2, t: 'Notion C', pre: [] },
  ],
  badges: [{ id: 'first', t: 'Premier pas' }, { id: 'lab3', t: 'Laborantin' }, { id: 'world1', t: 'Monde 1' }],
};
const SK = Object.fromEntries(C.skills.map((s) => [s.id, s]));
const WORLD = Object.fromEntries(C.worlds.map((w) => [w.n, w]));
let day = '2026-12-07'; // un lundi
setClock(() => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d, 12); });
const ctx = { S: null, R: null, C, SK, WORLD };
E.bind(ctx);
const reset = (d = '2026-12-07') => { day = d; ctx.S = E.fresh(); ctx.R = null; return ctx.S; };
const toasts = [];
on('toast', (t) => toasts.push(t));

test('nouvel état : version 2, laboratoires vides', () => {
  const S = reset();
  assert.equal(S.v, 2);
  assert.deepEqual(S.labs, {});
  assert.equal(S.profile.start, '2026-12-07');
});

test('migration v1 → v2 sans perte', () => {
  const v1 = { v: 1, updatedAt: 5, profile: { name: 'Max', start: '2026-11-01', minutes: 25, level0: 'debutant' }, xp: 320, skills: { a: { st: 'vert', score: 1 } },
    worlds: {}, boss: { 1: { passed: true, score: 90 } }, projects: {}, badges: { first: '2026-11-01' }, stats: { sessions: 4, minutes: 200, reviews: 1, reviewsOk: 1, runs: 0, codeOk: 0, teachOk: 0, challengesOk: 0, quiz: {} },
    streak: { count: 2, best: 3, last: '2026-12-06', joker: null }, log: [{ date: '2026-12-06' }], run: null };
  const s = E.migrate(JSON.parse(JSON.stringify(v1)));
  assert.equal(s.v, 2);
  assert.deepEqual(s.labs, {});
  assert.equal(s.xp, 320);
  assert.equal(s.profile.name, 'Max');
  assert.deepEqual(s.skills, v1.skills);
  assert.deepEqual(s.boss, v1.boss);
  assert.equal(s.stats.sessions, 4);
  assert.equal(s.log.length, 1);
  // Une sauvegarde d'une version future n'est jamais rétrogradée.
  assert.equal(E.migrate({ v: 7, profile: {} }).v, 7);
  // Données corrompues : on repart d'un état propre.
  assert.equal(E.migrate(null).v, 2);
  assert.deepEqual(E.migrate({ v: 1, labs: [1, 2] }).labs, {});
});

test('isSave reconnaît une sauvegarde v1 ou v2', () => {
  assert.ok(E.isSave({ v: 1, profile: {} }));
  assert.ok(E.isSave({ v: 2, profile: {} }));
  assert.ok(!E.isSave({ v: 2 }));
  assert.ok(!E.isSave('texte'));
});

test('intervalles de révision : 1, 3, 7, 14, 30, 60 jours puis × 1,6', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(E.ivl), [1, 3, 7, 14, 30, 60]);
  assert.equal(E.ivl(6), 96);
});

test('états : gris, bleu, vert, orange en retard de révision', () => {
  const S = reset();
  assert.equal(E.stateOf('a'), 'gris');
  E.learn('a');
  assert.equal(E.stateOf('a'), 'bleu');
  S.skills.a.st = 'vert'; S.skills.a.step = 0; S.skills.a.due = '2026-12-01';
  assert.equal(E.stateOf('a'), 'orange'); // 6 jours de retard > max(2, 1/2)
  S.skills.a.due = '2026-12-06';
  assert.equal(E.stateOf('a'), 'vert');
});

test('révision : « À revoir » revient à J+1, « Bien » allonge, « Facile » saute', () => {
  const S = reset();
  E.learn('a');
  E.review('a', 2); assert.equal(S.skills.a.step, 1); assert.equal(S.skills.a.due, addDays(day, 3));
  E.review('a', 3); assert.equal(S.skills.a.step, 3); assert.equal(S.skills.a.due, addDays(day, 14));
  E.review('a', 1); assert.equal(S.skills.a.step, 3);
  E.review('a', 0); assert.equal(S.skills.a.step, 0); assert.equal(S.skills.a.due, addDays(day, 1)); assert.equal(S.skills.a.lapses, 1);
});

test('la réussite d’une révision 3 jours après l’apprentissage allume la 4e preuve', () => {
  const S = reset('2026-12-01');
  E.learn('a');
  day = '2026-12-02'; E.review('a', 2); assert.equal(S.skills.a.transfer, false);
  day = '2026-12-04'; E.review('a', 2); assert.equal(S.skills.a.transfer, true);
});

test('validation à 80 % et maîtrise avec les 4 preuves', () => {
  const S = reset();
  E.recordEx('a', 0, 'qcm', true, false, 5);
  E.recordEx('a', 1, 'vf', true, false, 5);
  E.recordEx('a', 2, 'trou', true, true, 5);
  assert.ok(!E.validated('a'));
  E.recordEx('a', 3, 'ordre', true, false, 5);
  assert.ok(E.validated('a'));
  assert.deepEqual(E.evidence('a'), [true, false, false, false]);
  S.skills.a.solo = true; S.skills.a.teach = true;
  const xp = S.xp;
  E.checkMastery('a');
  assert.equal(S.skills.a.st, 'bleu'); // il manque la réutilisation
  S.skills.a.transfer = true; E.checkMastery('a');
  assert.equal(S.skills.a.st, 'vert');
  assert.equal(S.xp, xp + 40);
});

test('déblocages : prérequis, Boss, monde suivant, monde ouvert d’avance', () => {
  const S = reset();
  assert.ok(E.available('a'));
  assert.ok(!E.available('b'));
  assert.ok(!E.worldOpen(2));
  assert.equal(E.nextSkill(), 'a');
  for (let i = 0; i < 5; i++) E.recordEx('a', i, 'qcm', true, false, 5);
  assert.ok(E.available('b'));
  assert.equal(E.nextSkill(), 'b');
  assert.ok(!E.bossReady(1));
  for (let i = 0; i < 5; i++) E.recordEx('b', i, 'qcm', true, false, 5);
  assert.ok(E.bossReady(1));
  S.boss[1] = { passed: true, score: 90 };
  assert.ok(E.worldOpen(2));
  assert.equal(E.currentWorld(), 2);
  reset(); ctx.S.worlds[2] = { open: true };
  assert.ok(E.worldOpen(2));
});

test('un seul chemin : une notion déjà commencée reste ouverte, même si la précédente n’est pas validée', () => {
  reset();
  assert.ok(!E.available('b'));
  E.learn('b');                       // progression enregistrée avant le chemin linéaire
  assert.ok(E.available('b'));
  assert.equal(E.nextSkill(), 'b');   // on reprend d'abord ce qui est commencé
  assert.ok(!E.available('c'));       // le monde 2 reste fermé tant que le Boss du monde 1 n'est pas vaincu
});

test('niveaux : le niveau n est atteint à 50 × (n − 1) × n XP', () => {
  assert.equal(E.levelOf(0), 1);
  assert.equal(E.levelOf(99), 1);
  assert.equal(E.levelOf(100), 2);
  assert.equal(E.levelOf(299), 2);
  assert.equal(E.levelOf(300), 3);
});

test('série : le dimanche ne compte pas, un joker par semaine, puis retour à 1', () => {
  const S = reset('2026-12-05'); // samedi
  E.dayDone(30); assert.equal(S.streak.count, 1);
  day = '2026-12-07'; E.dayDone(30); assert.equal(S.streak.count, 2, 'le dimanche 6 ne casse pas la série');
  day = '2026-12-09'; E.dayDone(30); assert.equal(S.streak.count, 3, 'le mardi manqué est couvert par le joker');
  assert.equal(S.streak.joker, '2026-12-07');
  day = '2026-12-11'; E.dayDone(30); assert.equal(S.streak.count, 1, 'second jour manqué la même semaine');
  assert.equal(S.streak.best, 3);
  day = '2026-12-11'; assert.equal(E.streakNow(), 1);
});

test('badges : premier pas, une seule fois, +25 XP', () => {
  const S = reset();
  E.dayDone(20);
  assert.ok(S.badges.first);
  const xp = S.xp; E.checkBadges(); assert.equal(S.xp, xp);
});

test('laboratoire : réussite sans indice avec au plus une erreur', () => {
  assert.ok(E.stationSuccess({ errors: 0 }));
  assert.ok(E.stationSuccess({ errors: 1 }));
  assert.ok(!E.stationSuccess({ errors: 2 }));
  assert.ok(!E.stationSuccess({ errors: 0, hinted: true }));
});

test('laboratoire : la 4e preuve n’est allumée que pour une notion étudiée, XP à la première réussite', () => {
  const S = reset();
  let r = E.recordLab('st1', 'a', { errors: 0 });
  assert.deepEqual(r, { success: true, first: true, transfer: false, needLearn: true });
  assert.equal(S.xp, E.LAB_XP);
  assert.ok(E.labOk('st1'));
  E.learn('a');
  r = E.recordLab('st1', 'a', { errors: 1 });
  assert.equal(r.first, false); assert.equal(r.transfer, true);
  assert.equal(S.skills.a.transfer, true);
  assert.equal(S.xp, E.LAB_XP, 'pas de nouveaux XP pour une station déjà réussie');
  r = E.recordLab('st2', 'b', { errors: 3 });
  assert.equal(r.success, false); assert.ok(!E.labOk('st2')); assert.equal(S.labs.st2.tries, 1);
});

test('laboratoire : badge Laborantin après 3 stations réussies', () => {
  const S = reset();
  E.recordLab('s1', null, { errors: 0 });
  E.recordLab('s2', null, { errors: 0 });
  assert.ok(!S.badges.lab3);
  E.recordLab('s3', null, { errors: 0 });
  assert.ok(S.badges.lab3);
  assert.equal(E.labsDone(), 3);
});

test('les messages passent par le bus', () => {
  reset();
  toasts.length = 0;
  E.dayDone(10);
  assert.ok(toasts.some((t) => t.includes('Premier pas')));
});

test('programme réel : un seul chemin, et un projet pas à pas par monde', async () => {
  const { readFileSync } = await import('node:fs');
  const real = JSON.parse(readFileSync(new URL('../../app/data/curriculum.json', import.meta.url), 'utf8'));
  const byId = Object.fromEntries(real.skills.map((s) => [s.id, s]));
  assert.equal(real.worlds.length, 9);
  for (const w of real.worlds) {
    w.skills.forEach((id, i) => assert.deepEqual(byId[id].pre, i ? [w.skills[i - 1]] : [], `${id} suit la notion précédente`));
    assert.ok(w.project.steps.length >= 5, `le projet du monde ${w.n} est guidé pas à pas`);
    assert.ok(w.project.deliverables.length >= 3, `le projet du monde ${w.n} a ses livrables`);
  }
});
