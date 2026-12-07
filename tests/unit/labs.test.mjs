// Tests unitaires des laboratoires : logique des stations et faisabilité des missions (node --test tests/unit/).
import test from 'node:test';
import assert from 'node:assert/strict';
import machines, { LEVELS, GATES, evalCircuit, serve } from '../../app/js/labs/machines.js';
import neurones, { TRAIN, DEEP, converged } from '../../app/js/labs/neurones.js';
import atelier, { PROGRAMS, traceOf, stepRange, withLine, loopAt } from '../../app/js/labs/atelier.js';
import { run, repr, valueOf } from '../../app/js/labs/pytrace.js';
import { MLP, dataset, rng } from '../../app/js/labs/mlp.js';

const ROWS = [[false, false], [false, true], [true, false], [true, true]];
const truth = (L, choice) => ROWS.every(([a, b]) => evalCircuit(L, choice, a, b).out === L.want(a, b));
const combos = (L) => L.socks.reduce((acc, opts) => acc.flatMap((c) => opts.map((o) => [...c, o])), [[]]);

test('chaque station vise une compétence et un identifiant uniques', () => {
  const all = [];
  for (const lab of [machines, atelier, neurones]) {
    assert.ok(lab.world >= 1 && lab.world <= 9);
    const ids = lab.stations.map((s) => s.id);
    assert.equal(new Set(ids).size, ids.length);
    all.push(...ids);
    for (const s of lab.stations) { assert.ok(s.skill && s.title && s.goal); assert.equal(typeof s.mount, 'function'); }
  }
  assert.equal(new Set(all).size, all.length, 'S.labs est indexé par station : un identifiant ne doit servir qu’une fois');
  assert.deepEqual(atelier.stations.map((s) => s.skill), ['py-variables', 'py-conditions', 'py-boucles', 'py-fonctions']);
});

/* ---------- Atelier Python (Monde 2) : l'interpréteur de traces ---------- */
const outOf = (src) => { const T = run(src).trace; return T[T.length - 1].state.out.join('\n'); };
const last = (src) => { const T = run(src).trace; return T[T.length - 1]; };

test('pytrace : les calculs et l’affichage suivent Python (comparés à CPython 3)', () => {
  // Résultats relevés avec le vrai Python, pour le même programme.
  const src = ['x = 7 / 2', 'y = 7 // 2', 'z = -7 % 3', 'w = 2 ** 10', 'v = 0.1 + 0.2', 'u = 19 / 1', 's = f"moy {u:.1f} {x!r} {\'a\' * 3}"',
    'L = [1, 2.5, "t", True, None]', 'L.append([3])',
    'print(x, y, z, w, v, u, s, L, len(L), range(3), str(3.0), int(" 42 "), round(2.5), round(3.5), max(3, 9, 2), sum([1, 2.0]))',
    'print(1 < 2 < 3, 3 in [1, 2, 3], "ab" in "cab", not 0, 0 or "x", 5 and 0)', 'for i in range(2, 9, 3):', '    print(i)'].join('\n');
  assert.equal(outOf(src), "3.5 3 2 1024 0.30000000000000004 19.0 moy 19.0 3.5 aaa [1, 2.5, 't', True, None, [3]] 6 range(0, 3) 3.0 42 2 4 9 3.0\nTrue True True True x 0\n2\n5\n8");
  assert.equal(repr("l'usine"), '"l\'usine"');
  assert.equal(repr('arrêt'), "'arrêt'");
});

test('pytrace : les erreurs Python arrêtent la trace avec le bon type', () => {
  const cases = [
    ['mesure = "72"\ntotal = mesure + 5', 'TypeError', 'can only concatenate str (not "int") to str'],
    ['print(seuil)', 'NameError', "name 'seuil' is not defined"],
    ['x = 3 / 0', 'ZeroDivisionError', 'division by zero'],
    ['L = [1, 2]\nprint(L[2])', 'IndexError', 'list index out of range'],
    ['x = int("7.5")', 'ValueError', "invalid literal for int() with base 10: '7.5'"],
    ['if x > 1\n    y = 2', 'SyntaxError', null],
  ];
  for (const [src, type, msg] of cases) {
    const e = last(src);
    assert.equal(e.kind, 'error', src);
    assert.equal(e.error, type, src);
    if (msg) assert.equal(e.msg, msg, src);
  }
  // Une boucle sans fin est coupée proprement au lieu de bloquer la page.
  assert.equal(last('n = 0\nwhile True:\n    n += 1').error, 'RuntimeError');
});

test('pytrace : pile d’appels, variables locales, boucles et break', () => {
  const T = run(PROGRAMS.pile).trace;
  const deepest = Math.max(...T.map((e) => e.state.frames.length));
  assert.equal(deepest, 3, 'programme principal, verifier, ecart');
  const ret = T.find((e) => e.kind === 'return' && e.fn === 'ecart');
  assert.equal(ret.value.r, '3');
  assert.equal(ret.state.frames.length, 3, 'au return, le cadre est encore sur la pile');
  assert.equal(T[T.indexOf(ret) + 1].state.frames.length, 2, 'puis il est retiré');
  assert.deepEqual(Object.keys(T[T.length - 1].state.frames[0].vars), ['ecart', 'verifier', 'r1', 'r2']);
  const B = run('for i in range(10):\n    if i == 3:\n        break\nprint(i)').trace;
  assert.equal(B[B.length - 1].state.out[0], '3');
  const C = run(PROGRAMS.cuve).trace;
  assert.deepEqual(C.filter((e) => e.kind === 'cond').map((e) => e.value), [true, true, true, false]);
  assert.deepEqual(loopAt(C, C.length - 1), { line: 3, kw: 'while', text: 'while niveau > 40 : terminée après 3 tours', iter: 3, done: true });
});

test('atelier : les programmes donnent les mêmes résultats que Python', () => {
  // Sorties relevées avec CPython pour chaque programme du labo.
  const expected = { tri42: 'maintenance', tri75: 'arrêt', tri4: 'normal', tapis: '2', cuve: '3 25', pile: 'ok alerte' };
  for (const [id, out] of Object.entries(expected)) assert.equal(outOf(PROGRAMS[id]), out, id);
  const temp = traceOf('temp').trace;
  assert.deepEqual(temp.map((e) => `${e.name}=${e.value.r}`), ['temperature=68', 'seuil=75', 'temperature=77', 'alerte=True', 'temperature=72']);
  assert.equal(last(PROGRAMS.texte).error, 'TypeError');
  assert.equal(valueOf('total')(traceOf('texteOk').trace, traceOf('texteOk').trace.length - 1), '77');
  const tapis = traceOf('tapis').trace;
  assert.deepEqual(tapis.filter((e) => e.kind === 'for').map((e) => e.value.r), ['72', '81', '79', '90', '68']);
  assert.equal(tapis.filter((e) => e.kind === 'assign' && e.name === 'alertes').length, 3, 'alertes = 0, puis +1 pour 81 et pour 90');
});

test('atelier : chaque bonne réponse est celle de la trace, et aucune autre', () => {
  for (const st of atelier.stations) {
    assert.ok(st.steps.length >= 3 && st.steps.length <= 6, st.id);
    st.steps.forEach((step, i) => {
      const where = `${st.id}, étape ${i + 1}`;
      const ids = step.choices.map(([id]) => id);
      assert.equal(new Set(ids).size, ids.length, where);
      assert.ok(ids.includes(step.answer), where);
      for (const id of ids) if (id !== step.answer) assert.ok(step.why && step.why[id], `${where} : explication manquante pour « ${id} »`);
      const r = stepRange(st, i), T = traceOf(r.prog).trace;
      assert.ok(r.from >= 0 && r.from <= r.to && r.to < T.length, `${where} : rejeu ${r.from}..${r.to}`);
      if (step.fix) return; // vérifiée à part : chaque choix est une ligne de code
      assert.equal(step.probe(T, r.to), step.answer, `${where} : la trace donne « ${step.probe(T, r.to)} »`);
    });
  }
});

test('atelier : la ligne qui corrige le programme est la seule qui marche', () => {
  const fixes = atelier.stations.flatMap((s) => s.steps.filter((x) => x.fix));
  assert.ok(fixes.length >= 1);
  for (const step of fixes) {
    const { base, line, name, want } = step.fix;
    const got = Object.fromEntries(step.choices.map(([id, code]) => {
      const T = run(withLine(PROGRAMS[base], line, code)).trace, e = T[T.length - 1];
      return [id, e.kind === 'error' ? e.error : valueOf(name)(T, T.length - 1)];
    }));
    assert.deepEqual(Object.keys(got).filter((id) => got[id] === want), [step.answer], JSON.stringify(got));
    assert.equal(withLine(PROGRAMS[base], line, step.choices.find(([id]) => id === step.answer)[1]), PROGRAMS[step.prog], 'le programme rejoué est bien le programme corrigé');
  }
});

test('atelier : les rejeux d’une station s’enchaînent sans trou ni doublon', () => {
  for (const st of atelier.stations) {
    st.steps.forEach((step, i) => {
      const r = stepRange(st, i), prev = st.steps[i - 1];
      if (prev && prev.prog === step.prog && !step.restart && !prev.fix) assert.equal(r.from, stepRange(st, i - 1).to + 1, `${st.id}, étape ${i + 1}`);
      else assert.equal(r.from, 0, `${st.id}, étape ${i + 1}`);
    });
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
