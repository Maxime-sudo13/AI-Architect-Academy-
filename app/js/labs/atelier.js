/* Labo du Monde 2 : l'atelier Python. On regarde un programme s'exécuter pas à pas :
   les variables sont des casiers étiquetés, une liste défile sur un tapis roulant, chaque tour de boucle est compté,
   et chaque appel de fonction pose un cadre sur la pile d'appels.

   Chaque station est une suite de prédictions (valeur d'une variable après N lignes, sortie affichée, nombre de tours) :
   l'apprenant répond, puis l'exécution est rejouée, dans le panneau et dans la scène 3D si elle est là.
   Les programmes sont prédéfinis ; leur trace est calculée par pytrace.js. Les bonnes réponses sont vérifiées
   contre ces traces par les tests unitaires (tests/unit/labs.test.mjs). La scène 3D est dans atelier3d.js. */
import { $, esc } from '../core/util.js';
import { scenario } from './scenario.js';
import { run, afterLine, atCall, endOfTurn, loopDone, theEnd, valueOf, anywhere, output, turns, stackOf, errorOr, condCount } from './pytrace.js';

/* ---------- Couleurs des types : les mêmes dans le panneau et dans la 3D ---------- */
export const TYPE_COLOR = { int: '#22d3ee', float: '#818cf8', str: '#f59e0b', bool: '#22c55e', NoneType: '#94a3b8', list: '#a855f7', range: '#a855f7', function: '#ec4899' };
export const TYPE_NAME = { int: 'entier', float: 'décimal', str: 'texte', bool: 'booléen', NoneType: 'rien', list: 'liste', range: 'range', function: 'fonction' };
export const typeColor = (d) => (d && d.t === 'bool' && d.r === 'False' ? '#f87171' : TYPE_COLOR[d && d.t] || '#94a3b8');

/* ---------- Les programmes ---------- */
const tri = (v) => [
  `vibration = ${v}`,
  'if vibration > 6:',
  '    etat = "arrêt"',
  'elif vibration > 4:',
  '    etat = "maintenance"',
  'else:',
  '    etat = "normal"',
  'print(etat)',
].join('\n');
export const PROGRAMS = {
  temp: ['temperature = 68', 'seuil = 75', 'temperature = temperature + 9', 'alerte = temperature > seuil', 'temperature = temperature - 5'].join('\n'),
  texte: ['mesure = "72"', 'correction = 5', 'total = mesure + correction'].join('\n'),
  texteOk: ['mesure = "72"', 'correction = 5', 'total = int(mesure) + correction'].join('\n'),
  tri42: tri('4.2'), tri75: tri('7.5'), tri4: tri('4'),
  tapis: ['mesures = [72, 81, 79, 90, 68]', 'alertes = 0', 'for m in mesures:', '    if m > 80:', '        alertes += 1', 'print(alertes)'].join('\n'),
  cuve: ['niveau = 100', 'tours = 0', 'while niveau > 40:', '    niveau -= 25', '    tours += 1', 'print(tours, niveau)'].join('\n'),
  pile: ['def ecart(mesure, cible):', '    return mesure - cible', '', 'def verifier(mesure):', '    e = ecart(mesure, 75)', '    if e > 5:', '        return "alerte"', '    return "ok"', '', 'r1 = verifier(78)', 'r2 = verifier(83)', 'print(r1, r2)'].join('\n'),
};
const RUNS = {};
/** Trace d'un programme (calculée une fois, à la demande). */
export const traceOf = (id) => RUNS[id] || (RUNS[id] = run(PROGRAMS[id]));
/** Remplace une ligne d'un programme (questions « quelle ligne corrige le programme ? »). */
export const withLine = (src, n, code) => src.split('\n').map((l, i) => (i === n - 1 ? code : l)).join('\n');

/* ---------- Les stations ----------
   Une étape : prog (programme rejoué), q (question), until(trace) (fin du rejeu), probe(trace, i) (ce qu'on observe),
   choices [[id, libellé]], answer. Pour une question à valeur, l'id d'un choix est la valeur qu'il annonce,
   sous la forme que renvoie probe : le test vérifie que seule la bonne réponse correspond à la trace.
   restart : rejouer depuis le début. fix : question « quelle ligne corrige ? », vérifiée en exécutant chaque choix. */
export const STATIONS = [
  { id: 'p-variables', skill: 'py-variables', title: 'Les casiers de la mémoire', short: 'Variables',
    goal: 'Une variable est un casier étiqueté qui garde une valeur. Prédis ce que contiennent les casiers, ligne après ligne, puis regarde le programme s’exécuter.',
    steps: [
      { prog: 'temp', until: afterLine(3), probe: valueOf('temperature'),
        q: 'Après la ligne 3, que contient le casier temperature ?',
        choices: [['77', '77'], ['68', '68'], ['9', '9'], ['erreur', 'Une erreur : temperature est des deux côtés du =']], answer: '77',
        ok: 'Exact. Python calcule d’abord la droite avec la valeur actuelle (68 + 9), puis range le résultat dans le casier de gauche. L’ancienne valeur est remplacée.',
        why: { 68: 'La ligne 3 change le casier : on y range 68 + 9. L’ancienne valeur est remplacée.', 9: 'temperature + 9 ajoute 9 à la valeur actuelle : on ne garde pas seulement 9.', erreur: 'C’est permis. Le = n’est pas une égalité mais une affectation (assignment) : Python calcule la droite, puis range le résultat à gauche.' },
        hint: 'Le signe = range une valeur : Python calcule d’abord la partie droite, puis la place dans le casier de gauche.' },
      { prog: 'temp', until: afterLine(5), probe: valueOf('alerte'),
        q: 'La ligne 5 refait baisser temperature à 72, sous le seuil. Après la ligne 5, que contient alerte ?',
        choices: [['True', 'True'], ['False', 'False'], ['72', '72'], ['absente', 'Rien : alerte a été effacée']], answer: 'True',
        ok: 'Oui, True. alerte a été calculée à la ligne 4 (77 > 75), et rien ne l’a changée depuis. Une variable ne se met pas à jour toute seule, contrairement à une cellule de tableur.',
        why: { False: 'alerte ne se recalcule pas toute seule : elle garde la valeur rangée à la ligne 4. Pour la mettre à jour, il faudrait refaire la comparaison.', 72: 'alerte reçoit le résultat d’une comparaison, un booléen (bool) : True ou False, jamais une température.', absente: 'Une variable existe jusqu’à la fin du programme. Changer temperature ne touche pas aux autres casiers.' },
        hint: 'Une ligne a-t-elle rangé une nouvelle valeur dans alerte depuis la ligne 4 ?' },
      { prog: 'texte', until: theEnd, probe: errorOr('total'),
        q: 'Nouveau programme. Le capteur envoie sa mesure sous forme de texte. Que se passe-t-il à la ligne 3 ?',
        choices: [['TypeError', 'Une erreur (TypeError) : Python refuse d’additionner un texte et un nombre'], ['77', 'total vaut 77'], ["'725'", 'total vaut \'725\', un texte'], ["'77'", 'total vaut \'77\', un texte']], answer: 'TypeError',
        ok: 'Exact. "72" entre guillemets est un texte (str), 5 est un entier (int). Python refuse de les additionner sans conversion : c’est une erreur de type (TypeError).',
        why: { 77: 'Python ne convertit pas un texte en nombre tout seul. Les guillemets font de "72" un texte (str).', "'725'": 'C’est ce que ferait JavaScript ! Python, lui, ne colle pas un nombre à un texte sans qu’on le lui demande.', "'77'": 'Pour obtenir un texte, il faudrait additionner deux nombres puis convertir le résultat avec str().' },
        hint: 'Regarde les guillemets : quel est le type de mesure ? Et celui de correction ?' },
      { prog: 'texteOk', fix: { base: 'texte', line: 3, name: 'total', want: '77' }, code: true, until: theEnd, probe: valueOf('total'),
        q: 'Quelle ligne 3 range 77 dans total ?',
        choices: [['a', 'total = int(mesure) + correction'], ['b', 'total = mesure + str(correction)'], ['c', 'total = int(mesure + correction)'], ['d', 'total = "mesure" + correction']], answer: 'a',
        ok: 'Oui. int() convertit le texte "72" en entier : 72 + 5 = 77. Les capteurs envoient souvent du texte : convertir avant de calculer est un bon réflexe.',
        why: { b: 'str(correction) donne le texte "5" : Python colle les deux textes et total vaut \'725\'.', c: 'Python calcule d’abord l’intérieur des parenthèses, mesure + correction : l’erreur arrive avant int().', d: '"mesure" entre guillemets est le mot mesure, pas la variable : on retombe sur un texte plus un nombre.' } },
    ] },
  { id: 'p-conditions', skill: 'py-conditions', title: 'L’aiguillage des alertes', short: 'Conditions',
    goal: 'Le même programme trie les vibrations d’une machine. Prédis quelle branche s’exécute : if, elif ou else.',
    steps: [
      { prog: 'tri42', until: theEnd, probe: output,
        q: 'Le capteur mesure 4.2. Qu’affiche le programme ?',
        choices: [['maintenance', 'maintenance'], ['normal', 'normal'], ['arrêt', 'arrêt'], ['maintenance\nnormal', 'maintenance, puis normal']], answer: 'maintenance',
        ok: 'Exact. 4.2 > 6 est faux, Python passe au elif : 4.2 > 4 est vrai. Il range "maintenance" dans etat et saute le else.',
        why: { normal: '4.2 > 4 est vrai : Python entre dans la branche elif et ne va pas jusqu’au else.', arrêt: '4.2 > 6 est faux : la branche if est sautée.', 'maintenance\nnormal': 'Une seule branche s’exécute dans un bloc if / elif / else : dès qu’une condition est vraie, Python saute les suivantes.' },
        hint: 'Teste les conditions dans l’ordre, de haut en bas : la première vraie gagne.' },
      { prog: 'tri75', until: theEnd, probe: output,
        q: 'La vibration monte à 7.5. Qu’affiche le programme ?',
        choices: [['arrêt', 'arrêt'], ['maintenance', 'maintenance'], ['arrêt\nmaintenance', 'arrêt, puis maintenance'], ['normal', 'normal']], answer: 'arrêt',
        ok: 'Oui. 7.5 > 6 est vrai : Python exécute la branche if et ignore le reste, même si 7.5 > 4 est vrai aussi.',
        why: { maintenance: '7.5 > 4 est vrai, mais Python s’arrête à la première condition vraie : le elif n’est même pas testé.', 'arrêt\nmaintenance': 'Une seule branche s’exécute : après la branche if, Python saute elif et else.', normal: 'else ne s’exécute que si toutes les conditions au-dessus sont fausses.' } },
      { prog: 'tri4', until: theEnd, probe: output,
        q: 'Le capteur affiche exactement 4. Qu’affiche le programme ?',
        choices: [['normal', 'normal'], ['maintenance', 'maintenance'], ['arrêt', 'arrêt'], ['', 'Rien : aucune condition n’est vraie']], answer: 'normal',
        ok: 'Exact. 4 > 4 est faux : > veut dire « strictement plus grand ». Aucune condition n’est vraie, c’est donc le else. Pour inclure 4, il faudrait écrire vibration >= 4.',
        why: { maintenance: '4 > 4 est faux : > veut dire strictement plus grand. Pour inclure 4, il faudrait >=.', arrêt: '4 > 6 est faux.', '': 'Quand aucune condition n’est vraie, c’est la branche else qui s’exécute : elle attrape tous les autres cas.' },
        hint: '4 est-il strictement plus grand que 4 ?' },
      { prog: 'tri4', restart: true, until: theEnd, probe: condCount,
        q: 'Toujours avec 4 : combien de conditions Python a-t-il testées ?',
        choices: [['1', '1'], ['2', '2'], ['3', '3'], ['0', '0']], answer: '2',
        ok: 'Deux : vibration > 6 (faux), puis vibration > 4 (faux). else n’a pas de condition : c’est le cas par défaut.',
        why: { 1: 'Après un premier test faux, Python passe au elif et le teste aussi.', 3: 'else n’a rien à tester : il s’exécute quand tout ce qui précède est faux.', 0: 'Chaque if et chaque elif demande un test : Python en a fait plusieurs ici.' } },
    ] },
  { id: 'p-boucles', skill: 'py-boucles', title: 'Le tapis des mesures', short: 'Boucles',
    goal: 'Les mesures défilent sur le tapis : la boucle for les prend une par une. Prédis la valeur de m, le compteur d’alertes et le nombre de tours.',
    steps: [
      { prog: 'tapis', until: afterLine(3, 2), probe: valueOf('m'),
        q: 'Au 2e tour de boucle, quelle valeur prend m ?',
        choices: [['81', '81'], ['72', '72'], ['79', '79'], ['2', '2']], answer: '81',
        ok: 'Exact. for prend les éléments de la liste dans l’ordre : 72 au 1er tour, 81 au 2e.',
        why: { 72: '72, c’est le 1er tour. Au 2e, m passe à l’élément suivant.', 79: '79 est l’élément d’index 2, mais le 2e tour prend l’élément d’index 1 : les index commencent à 0.', 2: 'm reçoit la valeur de l’élément, pas le numéro du tour.' },
        hint: 'm prend successivement chaque élément de la liste, de gauche à droite.' },
      { prog: 'tapis', until: endOfTurn(3, 3), probe: valueOf('alertes'),
        q: 'À la fin du 3e tour, que vaut alertes ?',
        choices: [['1', '1'], ['2', '2'], ['3', '3'], ['0', '0']], answer: '1',
        ok: 'Oui, 1. Sur 72, 81 et 79, seul 81 dépasse 80 : alertes += 1 ne s’exécute que si la condition est vraie.',
        why: { 2: '79 ne dépasse pas 80 : seul 81 a déclenché une alerte pour l’instant.', 3: 'alertes n’augmente pas à chaque tour, seulement quand m > 80.', 0: '81 > 80 est vrai : au 2e tour, alertes est passée à 1.' } },
      { prog: 'tapis', until: loopDone(3), probe: turns(3),
        q: 'Combien de tours fait la boucle en tout ?',
        choices: [['5', '5'], ['2', '2'], ['4', '4'], ['6', '6']], answer: '5',
        ok: 'Exact : un tour par élément, donc 5 tours. Le if décide seulement si on compte une alerte.',
        why: { 2: 'Le if ne change pas le nombre de tours : la boucle passe sur les 5 mesures, même celles qui ne déclenchent rien.', 4: 'Compte les éléments : 72, 81, 79, 90 et 68. Cela fait 5 tours.', 6: 'La boucle s’arrête après le dernier élément, 68 : il n’y a pas de 6e tour.' } },
      { prog: 'tapis', until: theEnd, probe: output,
        q: 'Qu’affiche le programme ?',
        choices: [['2', '2'], ['5', '5'], ['1\n2', '1, puis 2'], ['0', '0']], answer: '2',
        ok: 'Oui. print n’est pas décalé sous le for : il s’exécute une seule fois, après la boucle. alertes a compté 81 et 90.',
        why: { 5: '5, c’est le nombre de tours. alertes ne compte que les mesures au-dessus de 80 : 81 et 90.', '1\n2': 'print est aligné avec for, pas dans son bloc : il ne s’exécute qu’une fois, à la fin. C’est l’indentation qui décide.', 0: '81 et 90 dépassent 80 : alertes vaut 2 à la fin.' },
        hint: 'Regarde le décalage de print : fait-il partie de la boucle ?' },
      { prog: 'cuve', until: theEnd, probe: output,
        q: 'Autre boucle : while répète tant que sa condition est vraie. Qu’affiche ce programme ?',
        choices: [['3 25', '3 25'], ['4 0', '4 0'], ['2 50', '2 50'], ['sans fin', 'Rien : la boucle ne s’arrête jamais']], answer: '3 25',
        ok: 'Exact. 100, puis 75, 50 et 25 : après 3 tours, 25 > 40 est faux et la boucle s’arrête. print affiche les deux valeurs, séparées par une espace.',
        why: { '4 0': 'Après 3 tours, niveau vaut 25 : 25 > 40 est faux, il n’y a pas de 4e tour.', '2 50': 'Au début du 3e tour, niveau vaut 50, et 50 > 40 est vrai : le 3e tour a bien lieu.', 'sans fin': 'niveau baisse de 25 à chaque tour : la condition finit par devenir fausse.' },
        hint: 'Note niveau au début de chaque tour, et teste la condition à chaque fois.' },
    ] },
  { id: 'p-fonctions', skill: 'py-fonctions', title: 'La pile d’appels', short: 'Fonctions',
    goal: 'Chaque appel de fonction pose un cadre sur la pile d’appels (call stack), avec ses propres variables. return renvoie une valeur et retire le cadre.',
    steps: [
      { prog: 'pile', until: atCall('ecart'), probe: stackOf,
        q: 'Premier appel : pendant qu’ecart calcule (ligne 2), quelles fonctions sont sur la pile d’appels ?',
        choices: [['verifier > ecart', 'verifier, avec ecart posée par-dessus'], ['ecart', 'ecart seule'], ['ecart > verifier', 'ecart, avec verifier posée par-dessus'], ['vide', 'Aucune : def a déjà exécuté les fonctions']], answer: 'verifier > ecart',
        ok: 'Exact. verifier a appelé ecart à la ligne 5 et attend son résultat : son cadre reste sur la pile, celui d’ecart est posé dessus.',
        why: { ecart: 'verifier n’est pas terminée : elle attend le résultat d’ecart à la ligne 5, son cadre reste sur la pile.', 'ecart > verifier': 'Le cadre le plus récent est en haut : c’est verifier qui a appelé ecart.', vide: 'def définit une fonction sans l’exécuter. Son code ne tourne qu’au moment de l’appel.' },
        hint: 'Qui a appelé ecart ? Cette fonction a-t-elle fini son travail ?' },
      { prog: 'pile', until: afterLine(5), probe: valueOf('e'),
        q: 'De retour dans verifier, que vaut e après la ligne 5 ?',
        choices: [['3', '3'], ['78', '78'], ['-3', '-3'], ['None', 'None']], answer: '3',
        ok: 'Oui : ecart(78, 75) renvoie 78 − 75 = 3. La valeur renvoyée par return remplace l’appel, puis elle est rangée dans e.',
        why: { 78: 'e reçoit le résultat d’ecart, pas la mesure : 78 − 75.', '-3': 'ecart calcule mesure − cible, dans cet ordre : 78 − 75 = 3.', None: 'ecart contient un return : elle renvoie bien une valeur. Sans return, elle renverrait None.' } },
      { prog: 'pile', until: afterLine(10), probe: anywhere('e'),
        q: 'La ligne 10 est terminée : r1 vaut \'ok\'. La variable e existe-t-elle encore ?',
        choices: [['absente', 'Non : elle a disparu avec le cadre de verifier'], ['3', 'Oui, elle vaut 3'], ["'ok'", 'Oui, elle vaut \'ok\''], ['8', 'Oui, elle vaut 8']], answer: 'absente',
        ok: 'Exact. e est une variable locale (local variable) : elle n’existe que dans le cadre de verifier. Quand verifier renvoie sa valeur, son cadre est retiré de la pile, avec ses variables.',
        why: { 3: 'e était locale à verifier : quand la fonction s’est terminée, son cadre et ses variables ont disparu.', "'ok'": '\'ok\' est la valeur renvoyée, rangée dans r1. e, elle, était locale à verifier.', 8: '8 arrivera au 2e appel, avec un nouveau cadre et une nouvelle variable e.' },
        hint: 'Dans quel cadre e a-t-elle été créée ? Ce cadre est-il encore sur la pile ?' },
      { prog: 'pile', until: theEnd, probe: output,
        q: 'Qu’affiche le programme ?',
        choices: [['ok alerte', 'ok alerte'], ['ok ok', 'ok ok'], ['alerte ok', 'alerte ok'], ["'ok' 'alerte'", '\'ok\' \'alerte\', avec les guillemets']], answer: 'ok alerte',
        ok: 'Oui. Au 2e appel, e vaut 83 − 75 = 8, et 8 > 5 : verifier renvoie \'alerte\'. print sépare ses valeurs par une espace et affiche les textes sans guillemets.',
        why: { 'ok ok': 'Au 2e appel, e vaut 83 − 75 = 8, et 8 > 5 est vrai : verifier renvoie \'alerte\'.', 'alerte ok': 'r1 vient du 1er appel (78, écart de 3 : \'ok\'), r2 du 2e (83, écart de 8 : \'alerte\').', "'ok' 'alerte'": 'print affiche le contenu des textes, sans guillemets. Les guillemets n’existent que dans le code.' } },
    ] },
];

/** Partie de la trace rejouée par l'étape i, et ce qu'on montre avant la réponse. */
export function stepRange(station, i) {
  const st = station.steps[i], prev = station.steps[i - 1], T = traceOf(st.prog).trace;
  const same = !!prev && prev.prog === st.prog && !prev.fix;
  const from = same && !st.restart ? prev.until(T) + 1 : 0;
  if (st.fix) return { prog: st.prog, from, to: st.until(T), showProg: st.fix.base, showAt: traceOf(st.fix.base).trace.length - 1 };
  return { prog: st.prog, from, to: st.until(T), showProg: st.prog, showAt: same ? prev.until(T) : -1 };
}

/* ---------- Le panneau : programme, mémoire, sortie, et rejeu pas à pas ---------- */
const wait = (ms, hold) => new Promise((r) => { const t = setTimeout(r, ms); hold.wake = () => { clearTimeout(t); r(); }; });
const timeout = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
const reducedMotion = () => !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/** Dernier événement de boucle à l'instant k : tour en cours ou boucle terminée. */
export function loopAt(T, k) {
  for (let i = k; i >= 0; i--) {
    const e = T[i];
    if (e.kind === 'for') return { line: e.line, kw: 'for', text: `for ${e.var} in ${e.src} : tour ${e.iter} / ${e.total}`, iter: e.iter, total: e.total, src: e.src, done: false };
    if (e.kind === 'endfor') return { line: e.line, kw: 'for', text: `for ${e.var} in ${e.src} : terminée après ${e.total} tour${e.total > 1 ? 's' : ''}`, iter: e.total, total: e.total, src: e.src, done: true };
    if (e.kind === 'cond' && e.kw === 'while') return { line: e.line, kw: 'while', text: e.value ? `while ${e.src} : tour ${e.iter}` : `while ${e.src} : terminée après ${e.iter} tour${e.iter > 1 ? 's' : ''}`, iter: e.iter, done: !e.value };
  }
  return null;
}
const frameTitle = (f, i) => (i === 0 ? 'Programme principal' : `${f.fn}(${(f.args || []).map(([p, v]) => `${p}=${v.r}`).join(', ')})`);

function tracer(root, v3, qEl) {
  const codeEl = $('.pyl-code', root), barEl = $('.pyl-where', root), memEl = $('.pyl-mem', root), outEl = $('.pyl-out', root), metaEl = $('.pyl-meta', root);
  const skipBtn = $('[data-skip]', root), againBtn = $('[data-again]', root);
  let cur = null, token = 0, skip = false, last = null;
  const hold = { wake: null };
  const fast = reducedMotion();

  const paintCode = (lines, prev) => {
    codeEl.innerHTML = lines.map((l, i) => `<span class="pyl-ln${prev && prev[i] !== l ? ' new' : ''}" data-l="${i + 1}"><i aria-hidden="true">${i + 1}</i>${esc(l) || ' '}</span>`).join('');
  };
  const load = (id) => {
    if (cur && cur.id === id) return;
    const r = traceOf(id), prev = cur ? cur.lines : null;
    cur = { id, lines: r.lines, T: r.trace };
    paintCode(cur.lines, prev && prev.length === cur.lines.length ? prev : null);
    if (v3) v3.load({ lines: cur.lines, trace: cur.T });
  };
  const markLine = (k) => {
    const e = k >= 0 ? cur.T[k] : null;
    for (const el of codeEl.children) {
      const on = !!e && Number(el.dataset.l) === e.line;
      el.classList.toggle('on', on && e.kind !== 'error');
      el.classList.toggle('err', on && e.kind === 'error');
      if (on) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
    }
    barEl.textContent = !e ? 'pas encore exécuté' : e.kind === 'error' ? `ligne ${e.line} : erreur` : k === cur.T.length - 1 ? `ligne ${e.line} : fin du programme` : `ligne ${e.line}`;
  };
  const chip = (name, d, hot, curItem) => {
    const val = d.t === 'list' ? `<span class="pyl-list">${d.items.length ? d.items.map((it, j) => `<span class="${j === curItem ? 'cur' : ''}">${esc(it.r)}</span>`).join('') : '<span>vide</span>'}</span>`
      : d.t === 'function' ? `<b>${esc(name)}(${esc((d.params || []).join(', '))})</b>` : `<b>${esc(d.r)}</b>`;
    return `<span class="pyl-v${hot ? ' chg' : ''}" style="--t:${typeColor(d)}"><small>${esc(name)}<em>${esc(TYPE_NAME[d.t] || d.t)}</em></small>${val}</span>`;
  };
  const paintState = (k, live) => {
    const e = k >= 0 ? cur.T[k] : null;
    const frames = e ? e.state.frames : [{ fn: '<module>', args: null, ret: null, vars: {} }];
    const hot = live && e ? (e.kind === 'assign' || e.kind === 'def' ? e.name : e.kind === 'for' ? e.var : e.kind === 'append' ? e.name : null) : null;
    const L = e ? loopAt(cur.T, k) : null, top = frames.length - 1;
    memEl.innerHTML = frames.map((f, i) => [f, i]).reverse().map(([f, i]) => {
      const vars = Object.entries(f.vars);
      return `<div class="pyl-fr${i ? ' fn' : ''}"><span class="pyl-fn">${i ? 'Cadre de ' : ''}${esc(frameTitle(f, i))}${f.ret ? ` <b>renvoie ${esc(f.ret.r)}</b>` : ''}</span>
        <div class="pyl-vars">${vars.length ? vars.map(([n, d]) => chip(n, d, i === top && n === hot, L && !L.done && L.kw === 'for' && n === L.src ? L.iter - 1 : -1)).join('') : '<span class="pyl-empty">aucune variable</span>'}</div></div>`;
    }).join('');
    outEl.textContent = e ? e.state.out.join('\n') : '';
    const chips = [];
    if (L) chips.push(`<span class="pyl-chip loop">${esc(L.text)}</span>`);
    if (e && e.kind === 'cond') chips.push(`<span class="pyl-chip ${e.value ? 'ok' : 'ko'}">${esc(e.kw)} ${esc(e.src)} → ${e.value ? 'True' : 'False'}</span>`);
    if (e && e.kind === 'else') chips.push('<span class="pyl-chip">else : aucune condition n’était vraie</span>');
    if (e && e.kind === 'call') chips.push(`<span class="pyl-chip fn">appel de ${esc(e.fn)} : un cadre est posé sur la pile</span>`);
    if (e && e.kind === 'return') chips.push(`<span class="pyl-chip fn">${esc(e.fn)} renvoie ${esc(e.value.r)}, son cadre va être retiré</span>`);
    if (e && e.kind === 'error') chips.push(`<span class="pyl-chip ko">${esc(e.error)}: ${esc(e.msg)}</span>`);
    metaEl.innerHTML = chips.join('');
  };
  const at = (k, live) => { markLine(k); paintState(k, live); };
  const controls = (playing) => { skipBtn.hidden = !playing; againBtn.hidden = playing || !last; };

  const api = {
    /** Affiche le programme id, à l'état qui suit l'événement k (-1 : rien n'est encore exécuté). */
    show(id, k) {
      token++; skip = false; if (hold.wake) hold.wake();
      load(id);
      at(k, false);
      if (v3) v3.snap(k);
      last = null; controls(false);
    },
    /** Rejoue les événements from..to du programme id. Se résout à la fin (ou dès qu'on passe l'animation). */
    async play(id, from, to) {
      const my = ++token;
      skip = false;
      load(id);
      at(from - 1, false); // on repart de l'état qui précède le rejeu (mémoire vide pour un rejeu depuis le début)
      if (v3) v3.snap(from - 1);
      last = { id, from, to };
      controls(true);
      // Une fois la bonne réponse donnée, l'indice ne sert plus : on le retire pour ne pas le compter par erreur.
      const hb = qEl && $('[data-hint]', qEl); if (hb) hb.remove();
      for (let k = from; k <= to; k++) {
        if (skip || my !== token) break;
        markLine(k);
        // Délai de garde : une animation 3D ne bloque jamais le rejeu (rendu suspendu, erreur inattendue).
        if (v3) await timeout(v3.step(k).catch((err) => console.warn(err)), 3000);
        else await wait(fast ? 160 : 330, hold);
        if (my !== token) return;
        paintState(k, true);
        if (!v3 && !skip) await wait(fast ? 200 : 420, hold);
      }
      if (my !== token) return;
      at(to, false);
      if (v3) v3.snap(to);
      controls(false);
    },
    reset() { token++; skip = true; if (hold.wake) hold.wake(); if (v3) v3.reset(); },
  };
  skipBtn.addEventListener('click', () => { skip = true; if (hold.wake) hold.wake(); if (v3) v3.flush(); });
  againBtn.addEventListener('click', () => { if (last) api.play(last.id, last.from, last.to); });
  return api;
}

/* Styles du labo, injectés une fois (ils restent avec le labo, sans toucher à la feuille commune). */
export function ensureStyle() {
  if (typeof document === 'undefined' || document.getElementById('pyl-style')) return;
  const s = document.createElement('style');
  s.id = 'pyl-style';
  s.textContent = `
.pyl{display:grid;gap:10px}
.pyl-prog{border:1px solid var(--line);border-radius:12px;background:#040716;overflow:hidden}
.pyl-bar{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:5px 10px;border-bottom:1px solid var(--line);font:600 12px var(--display);color:var(--soft)}
.pyl-where{color:var(--c)}
.pyl-code{margin:0;padding:6px 0;font:13.5px/1.6 var(--mono);color:#dbe4ff;overflow-x:auto;white-space:pre;scrollbar-width:thin}
.pyl-ln{display:block;padding-right:12px;border-left:3px solid transparent}
.pyl-ln i{display:inline-block;width:2.1em;margin-right:.75em;text-align:right;font-style:normal;color:var(--dim);user-select:none}
.pyl-ln.new{border-left-color:rgba(250,204,21,.7)}
.pyl-ln.on{background:color-mix(in srgb,var(--c) 26%,transparent);border-left-color:var(--c)}
.pyl-ln.on i{color:var(--ink)}
.pyl-ln.err{background:rgba(248,113,113,.2);border-left-color:var(--red)}
.pyl-state{display:grid;gap:8px}
.pyl-mem{display:grid;gap:6px}
.pyl-fr{padding:6px 8px 8px;border-radius:10px;border:1px solid var(--line);background:rgba(255,255,255,.03)}
.pyl-fr.fn{border-color:rgba(236,72,153,.5);background:rgba(236,72,153,.07)}
.pyl-fn{display:block;margin-bottom:5px;font:600 12px var(--display);color:var(--soft)}
.pyl-fn b{color:#f9a8d4;font-weight:600}
.pyl-vars{display:flex;flex-wrap:wrap;gap:6px}
.pyl-empty{font-size:13px;color:var(--dim)}
.pyl-v{display:grid;gap:1px;min-width:66px;padding:4px 9px 5px;border-radius:9px;border:1.5px solid color-mix(in srgb,var(--t) 65%,transparent);background:color-mix(in srgb,var(--t) 10%,transparent)}
.pyl-v small{display:flex;gap:8px;justify-content:space-between;font:500 11.5px var(--mono);color:var(--soft)}
.pyl-v small em{font:600 10.5px var(--display);font-style:normal;color:var(--t)}
.pyl-v>b{font:700 15px var(--mono);color:var(--ink);white-space:nowrap}
.pyl-v.chg{border-color:var(--t);box-shadow:0 0 14px color-mix(in srgb,var(--t) 45%,transparent);animation:pyl-pop .45s ease-out}
.pyl-list{display:flex;flex-wrap:wrap;gap:3px;margin-top:2px}
.pyl-list span{padding:0 6px;border-radius:6px;border:1px solid var(--line);font:600 13px/1.6 var(--mono)}
.pyl-list span.cur{border-color:var(--t);background:color-mix(in srgb,var(--t) 28%,transparent)}
.pyl-io{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px;align-items:start}
.pyl-k{padding-top:6px;font:600 12px var(--display);color:var(--soft)}
.pyl-out{margin:0;min-height:31px;padding:5px 10px;border-radius:9px;border:1px solid var(--line);background:#040716;font:13.5px/1.5 var(--mono);color:#c7d2fe;white-space:pre-wrap}
.pyl-out:empty::before{content:"rien pour l’instant";color:var(--dim);font:13px Inter,sans-serif}
.pyl-meta{display:flex;flex-wrap:wrap;gap:6px}
.pyl-meta:empty{display:none}
.pyl-chip{display:inline-flex;align-items:center;padding:3px 9px;border-radius:9px;border:1px solid var(--line);font:600 12.5px var(--mono);color:var(--soft)}
.pyl-chip.ok{border-color:rgba(34,197,94,.6);color:#86efac}
.pyl-chip.ko{border-color:rgba(248,113,113,.6);color:#fca5a5}
.pyl-chip.loop{border-color:rgba(34,211,238,.55);color:#a5f3fc}
.pyl-chip.fn{border-color:rgba(236,72,153,.55);color:#f9a8d4}
.pyl-ctl{display:flex;gap:8px;flex-wrap:wrap}
.pyl-ctl:not(:has(button:not([hidden]))){display:none}
.pyl-q.code .opt span{font:600 14px/1.5 var(--mono);word-break:break-word}
@keyframes pyl-pop{from{transform:scale(1.1)}to{transform:none}}
@media (max-width:1079px){.lab.is3d .pyl-mem,.lab.is3d .pyl-meta{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}}
@media (max-width:600px){.pyl-code{font-size:12.5px}}
.pyl3{display:grid;justify-items:center;gap:0;min-width:44px;padding:3px 8px;text-align:center;background:rgba(6,10,32,.86)}
.pyl3 b{font:700 14px var(--mono);color:var(--ink);white-space:nowrap}
.pyl3.fn b{font-size:13px;color:#fbcfe8}
.pyl3.wait b{color:var(--dim)}
.pyl3-ins{display:inline-flex;gap:8px;align-items:baseline;font:600 13px var(--mono);white-space:pre}
.pyl3-ins b{font:700 12px var(--display);color:var(--c)}
.pyl3-ins .ok{color:#86efac}.pyl3-ins .ko{color:#fca5a5}
.pyl3-out{display:block;min-width:130px;max-width:200px;padding:6px 8px;border-radius:8px;background:rgba(2,6,23,.75);font:500 12.5px/1.45 var(--mono);color:#c7d2fe;white-space:pre;overflow:hidden;text-align:left}
.pyl3-tok{font:700 12px var(--mono);padding:2px 7px}
.pyl3-frame{display:inline-block;transform:translateX(50%)}
@media (max-width:600px){.pyl3{padding:2px 6px}.pyl3 b{font-size:12.5px}.pyl3 small{font-size:10px}.pyl3-ins{font-size:12px}.pyl3-out{font-size:11.5px;min-width:96px}.pyl3-frame{padding:2px 7px;font-size:11px}.pyl3-sm-hide{display:none}}
`;
  document.head.appendChild(s);
}

function mountStation(def) {
  return (box, env) => {
    ensureStyle();
    box.innerHTML = `<div class="pyl">
      <div class="pyl-prog"><div class="pyl-bar"><span>programme.py</span><span class="pyl-where" aria-live="off"></span></div><pre class="pyl-code" aria-label="Programme Python, une ligne par rangée"></pre></div>
      <div class="pyl-state" aria-live="off">
        <div class="pyl-mem" aria-label="Mémoire : les cadres et leurs variables"></div>
        <div class="pyl-io"><span class="pyl-k">Sortie</span><pre class="pyl-out" aria-label="Ce que print a affiché"></pre></div>
        <div class="pyl-meta"></div>
      </div>
      <div class="pyl-ctl"><button class="btn sm ghost" type="button" data-skip hidden>Passer l’animation</button><button class="btn sm ghost" type="button" data-again hidden>Revoir l’exécution</button></div>
      <div class="pyl-q"></div>
    </div>`;
    const qEl = $('.pyl-q', box);
    const tr = tracer($('.pyl', box), env.view, qEl);
    const steps = def.steps.map((st, i) => {
      const r = stepRange(def, i);
      return {
        q: st.q, choices: st.choices, answer: st.answer, ok: st.ok, why: st.why, hint: st.hint,
        show: () => { qEl.classList.toggle('code', !!st.code); tr.show(r.showProg, r.showAt); },
        play: () => tr.play(r.prog, r.from, r.to),
      };
    });
    // Le traceur sert de « vue » au scénario : il existe toujours, avec ou sans 3D (env.view vaut alors null).
    return scenario(qEl, { view: tr, finish: env.finish }, steps);
  };
}

export default {
  id: 'atelier', world: 2, name: 'L’atelier Python', where: 'dans l’atelier Python',
  desc: 'Regarde un programme Python s’exécuter pas à pas : les variables sont des casiers, une liste défile sur un tapis, chaque tour de boucle est compté et chaque appel de fonction pose un cadre sur la pile. Prédis, puis vérifie.',
  stations: STATIONS.map((s) => ({ id: s.id, skill: s.skill, title: s.title, short: s.short, goal: s.goal, steps: s.steps, mount: mountStation(s) })),
  load3D: () => import('./atelier3d.js'),
};
