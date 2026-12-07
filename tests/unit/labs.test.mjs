// Tests unitaires des laboratoires : logique des stations et faisabilité des missions (node --test tests/unit/).
import test from 'node:test';
import assert from 'node:assert/strict';
import machines, { LEVELS, GATES, evalCircuit, serve } from '../../app/js/labs/machines.js';
import neurones, { TRAIN, DEEP, converged } from '../../app/js/labs/neurones.js';
import { MLP, dataset, rng } from '../../app/js/labs/mlp.js';

const ROWS = [[false, false], [false, true], [true, false], [true, true]];
const truth = (L, choice) => ROWS.every(([a, b]) => evalCircuit(L, choice, a, b).out === L.want(a, b));
const combos = (L) => L.socks.reduce((acc, opts) => acc.flatMap((c) => opts.map((o) => [...c, o])), [[]]);

test('chaque station vise une compétence et un identifiant uniques', () => {
  for (const lab of [machines, neurones]) {
    assert.ok(lab.world >= 1 && lab.world <= 9);
    const ids = lab.stations.map((s) => s.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const s of lab.stations) { assert.ok(s.skill && s.title && s.goal); assert.equal(typeof s.mount, 'function'); }
  }
});

test('portes logiques : une seule combinaison de portes résout chaque circuit', () => {
  const expected = [['OU'], ['ET'], ['NON', 'ET']];
  LEVELS.forEach((L, i) => {
    const good = combos(L).filter((c) => truth(L, c));
    assert.deepEqual(good, [expected[i]], `niveau ${i + 1}`);
  });
  assert.equal(GATES['OU exclusif'](true, true), false);
});

test('serveur HTTP de l’usine : codes attendus', () => {
  assert.equal(serve('GET', '/pieces/42')[0], 200);
  assert.equal(serve('POST', '/pieces')[0], 201);
  assert.equal(serve('DELETE', '/pieces/42')[0], 204);
  assert.equal(serve('GET', '/pieces/999')[0], 404);
  assert.equal(serve('DELETE', '/pieces')[0], 405);
  assert.equal(serve('POST', '/machines')[0], 405);
  assert.equal(serve('GET', '/pieces')[0], 200);
});

test('générateur pseudo-aléatoire et jeux de données déterministes', () => {
  const a = rng(42), b = rng(42);
  for (let i = 0; i < 5; i++) assert.equal(a(), b());
  assert.deepEqual(dataset('cercle'), dataset('cercle'));
  for (const k of ['ligne', 'bruit', 'cercle']) {
    const d = dataset(k);
    assert.equal(d.length, 160);
    assert.ok(d.every((p) => p.x.every((v) => v >= -1 && v <= 1) && (p.y === 0 || p.y === 1)));
  }
});

test('neurone à la main : le réglage de départ échoue, un bon réglage dépasse 95 %', () => {
  const data = dataset('ligne'), m = new MLP(0);
  m.w = [-2, 1]; m.b = 1;
  assert.ok(m.accuracy(data) < 0.95);
  m.w = [4.5, 3.6]; m.b = -0.7;
  assert.ok(m.accuracy(data) >= 0.95);
});

test('descente de gradient : un pas de 1 ou 10 converge, trop petit ou trop grand échoue', () => {
  const data = dataset('bruit');
  const run = (lr) => { const m = new MLP(0, 'tanh', 3), h = []; for (let e = 0; e < TRAIN.epochs; e++) { m.step(data, lr); h.push(m.loss(data)); } return converged(h); };
  const ok = TRAIN.lrs.filter(run);
  assert.deepEqual(ok, [1, 10]);
});

test('couches cachées : un neurone seul plafonne, 8 neurones réussissent quels que soient les poids de départ', () => {
  const data = dataset('cercle');
  const train = (h, act, seed) => { const m = new MLP(h, act, seed); for (let e = 0; e < DEEP.epochs; e++) m.step(data, DEEP.lr); return m.accuracy(data); };
  assert.ok(train(0, 'tanh', 3) < DEEP.target);
  let seed = 3;
  for (let k = 0; k < 4; k++) {
    for (const act of ['tanh', 'relu']) assert.ok(train(8, act, seed) >= DEEP.target, `8 neurones ${act}, graine ${seed}`);
    seed = (seed * 7 + 3) % 97 || 5; // même suite que le bouton « Nouveaux poids de départ »
  }
});

test('rétropropagation : le gradient analytique correspond au gradient numérique', () => {
  const data = dataset('cercle', 40, 3), m = new MLP(3, 'tanh', 5), eps = 1e-5, lr = 1e-3;
  const before = m.W1[1][0];
  const lossAt = (v) => { const keep = m.W1[1][0]; m.W1[1][0] = v; const L = m.loss(data); m.W1[1][0] = keep; return L; };
  const num = (lossAt(before + eps) - lossAt(before - eps)) / (2 * eps);
  m.step(data, lr);
  const analytic = (before - m.W1[1][0]) / lr;
  assert.ok(Math.abs(num - analytic) < 1e-4, `${num} ≈ ${analytic}`);
});
