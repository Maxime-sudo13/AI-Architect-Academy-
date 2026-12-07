/* Labo du Monde 1 : la salle des machines de l'usine Atlas.
   Cinq stations, une par compétence : on suit les données du stockage au réseau en manipulant de vrais mécanismes
   (bits, portes logiques, adresses, requêtes). La logique et les commandes sont ici ; la scène 3D est dans machines3d.js. */
import { $, $$, esc } from '../core/util.js';
import { scenario } from './scenario.js';

/* ---------- Station 1 : le chemin d'un programme (cs-ordi) ---------- */
const PARTS = [['ssd', 'Le SSD (stockage)'], ['ram', 'La RAM (mémoire vive)'], ['cpu', 'Le CPU (processeur)'], ['ecran', 'L’écran']];
function mountChemin(box, env) {
  return scenario(box, env, [
    { q: 'L’ordinateur de contrôle qualité est éteint. Où le programme d’inspection est-il conservé ?', choices: PARTS, answer: 'ssd', pick: true,
      ok: 'Oui. Le stockage (SSD) garde les fichiers et les programmes même sans courant.',
      why: { ram: 'La RAM se vide dès qu’on coupe le courant : elle ne peut pas conserver un programme éteint.', cpu: 'Le processeur exécute, il ne stocke presque rien.', ecran: 'L’écran affiche, il ne mémorise rien.' },
      hint: 'Cherche la mémoire qui ne s’efface pas quand on coupe le courant.', play: (v) => v.highlight('ssd') },
    { q: 'Tu lances le programme. Où le système le copie-t-il pour qu’il s’exécute vite ?', choices: PARTS, answer: 'ram', pick: true,
      ok: 'Exact. Le système charge le programme du SSD vers la RAM, des centaines de fois plus rapide.',
      why: { ssd: 'Il y est déjà, mais le SSD est trop lent pour travailler directement dessus.', cpu: 'Le CPU lit ses instructions dans la RAM : il faut d’abord les y copier.', ecran: 'L’écran n’exécute rien.' },
      hint: 'C’est la mémoire de travail, rapide mais temporaire.', play: (v) => v.send('ssd', 'ram') },
    { q: 'Quel composant lit et exécute les instructions du programme, des milliards de fois par seconde ?', choices: PARTS, answer: 'cpu', pick: true,
      ok: 'Oui. Le CPU va chercher chaque instruction dans la RAM et l’exécute.',
      why: { ssd: 'Le SSD stocke, il n’exécute pas.', ram: 'La RAM contient les instructions, mais c’est un autre composant qui les exécute.', ecran: 'L’écran ne fait qu’afficher.' },
      play: (v) => v.send('ram', 'cpu') },
    { q: 'Le programme a repéré une pièce défectueuse. Où le CPU envoie-t-il le résultat pour que l’opérateur le voie ?', choices: PARTS, answer: 'ecran', pick: true,
      ok: 'Oui. Le résultat est envoyé à l’écran (en passant par la carte graphique).',
      why: { ssd: 'On pourrait l’enregistrer, mais l’opérateur ne le verrait pas tout de suite.', ram: 'Le résultat y est déjà, il doit maintenant être affiché.', cpu: 'Le CPU vient de le calculer : il doit l’envoyer ailleurs.' },
      play: (v) => v.send('cpu', 'ecran') },
    { q: 'Coupure de courant ! Quelle mémoire perd tout son contenu ?', choices: PARTS, answer: 'ram', pick: true,
      ok: 'Exact. La RAM est volatile : sans courant, elle se vide. Le SSD, lui, garde tout.',
      why: { ssd: 'Non : le SSD est non volatile, il garde ses données sans courant.', cpu: 'Le CPU ne garde presque rien en mémoire ; ce n’est pas lui qui contient les données ouvertes.', ecran: 'L’écran s’éteint, mais il ne contenait aucune donnée.' },
      hint: 'Rappelle-toi la question 1.', play: (v) => v.blackout() },
    { q: 'Les 4 applications de l’usine demandent ensemble 10,5 Go de RAM. Quelle est la plus petite RAM qui évite le swap (le débordement vers le SSD, très lent) ?',
      choices: [['r4', '4 Go'], ['r8', '8 Go'], ['r16', '16 Go'], ['r32', '32 Go']], answer: 'r16',
      ok: 'Bien vu. 16 Go couvrent les 10,5 Go demandés, avec une marge pour le système.',
      why: { r4: 'Avec 4 Go, plus de la moitié des applications débordent sur le SSD : tout rame.', r8: 'Avec 8 Go, il manque 2,5 Go : le système déplace sans cesse des données vers le SSD (swap).', r32: 'Ça marche, mais ce n’est pas la plus petite : 16 Go suffisent déjà.' },
      hint: 'Il faut au moins 10,5 Go : prends la première taille au-dessus.', show: (v) => v.setRam(8), onWrong: (v, id) => v.setRam(Number(id.slice(1))), play: (v) => v.setRam(16) },
  ]);
}

/* ---------- Station 2 : le registre binaire (cs-binaire) ---------- */
const WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1];
const TARGETS = [
  { n: 13, q: 'Allume le nombre 13.' },
  { n: 90, q: 'Le four déclenche une alerte à 90 °C. Code la valeur 90.' },
  { n: 67, q: 'Écris la lettre « C » en ASCII. Repère : « A » vaut 65, et les lettres se suivent.' },
  { n: 255, q: 'Allume la plus grande valeur possible sur un octet (8 bits).' },
];
const asciiOf = (v) => (v >= 33 && v < 127 ? `« ${String.fromCharCode(v)} »` : v === 32 ? 'espace' : '—');
function mountBinaire(box, env) {
  const view = env.view, bits = [0, 0, 0, 0, 0, 0, 0, 0];
  let ti = 0, errors = 0, hinted = false, over = false;
  const val = () => bits.reduce((s, b, i) => s + b * WEIGHTS[i], 0);
  const paint = () => {
    $$('[data-b]', box).forEach((b) => { const i = Number(b.dataset.b); b.classList.toggle('on', !!bits[i]); b.setAttribute('aria-pressed', bits[i] ? 'true' : 'false'); b.firstChild.textContent = String(bits[i]); });
    $('.readout', box).innerHTML = `<span>${bits.slice(0, 4).join('')} ${bits.slice(4).join('')}</span><span>= <b>${val()}</b></span><span>ASCII ${asciiOf(val())}</span>`;
    if (view) view.set(bits);
  };
  const render = () => {
    const T = TARGETS[ti];
    box.innerHTML = `<div class="row small muted" style="justify-content:space-between"><span>Cible ${ti + 1} / ${TARGETS.length}</span><span class="errs">${errors} erreur${errors > 1 ? 's' : ''}</span></div>
      <p class="lab-q">${esc(T.q)}</p>
      <div class="bits" role="group" aria-label="Les 8 bits de l’octet, du poids 128 au poids 1">${WEIGHTS.map((w, i) => `<button type="button" data-b="${i}" aria-label="Bit de poids ${w}">0<small>${w}</small></button>`).join('')}</div>
      <div class="readout" aria-live="polite"></div>
      <div class="row" style="margin-top:10px"><button class="btn sm solid" type="button" data-ok>Valider</button><button class="btn sm ghost" type="button" data-clear>Tout éteindre</button>${hinted ? '' : '<button class="btn sm ghost" type="button" data-hint>Indice</button>'}</div>
      <div class="sc-fb"></div>`;
    $$('[data-b]', box).forEach((b) => b.addEventListener('click', () => toggle(Number(b.dataset.b))));
    $('[data-ok]', box).addEventListener('click', check);
    $('[data-clear]', box).addEventListener('click', () => { bits.fill(0); paint(); });
    const hb = $('[data-hint]', box);
    if (hb) hb.addEventListener('click', () => { hinted = true; hb.remove(); const n = TARGETS[ti].n; $('.sc-fb', box).innerHTML = `<div class="fb">Indice : décompose en puissances de 2. ${n} = ${WEIGHTS.filter((w) => n & w).join(' + ')} : allume ces bits.</div>`; });
    paint();
  };
  const toggle = (i) => { if (over) return; bits[i] ^= 1; paint(); };
  const check = () => {
    if (over) return;
    const v = val(), T = TARGETS[ti];
    if (v !== T.n) {
      errors++;
      $('.errs', box).textContent = `${errors} erreur${errors > 1 ? 's' : ''}`;
      $('.sc-fb', box).innerHTML = `<div class="fb ko">Ta valeur fait ${v}${v >= 33 && v < 127 ? ` (${asciiOf(v)} en ASCII)` : ''} : ce n’est pas encore la cible. Chaque bit allumé ajoute son poids.</div>`;
      return;
    }
    if (view) view.cheer();
    const last = ti === TARGETS.length - 1;
    const msg = ['Bravo : 13 = 8 + 4 + 1.', 'Exact : 90 = 64 + 16 + 8 + 2.', 'Oui : 65 + 2 = 67, la lettre « C ».', 'Parfait : 255, les 8 bits allumés. Un octet code 256 valeurs, de 0 à 255.'][ti];
    $('.sc-fb', box).innerHTML = `<div class="fb ok">${esc(msg)}</div>`;
    $('[data-ok]', box).disabled = true;
    if (last) { over = true; env.finish({ errors, hinted }); return; }
    $('.sc-fb', box).insertAdjacentHTML('beforeend', '<button class="btn sm solid" type="button" data-nx style="margin-top:10px">Cible suivante</button>');
    $('[data-nx]', box).addEventListener('click', () => { ti++; bits.fill(0); render(); });
  };
  if (view) view.onToggle(toggle);
  render();
  return () => { over = true; if (view) { view.onToggle(null); view.set([0, 0, 0, 0, 0, 0, 0, 0]); } };
}

/* ---------- Station 3 : les portes logiques (cs-logique) ---------- */
export const GATES = { ET: (a, b) => a && b, OU: (a, b) => a || b, 'OU exclusif': (a, b) => a !== b };
export const LEVELS = [
  { title: 'L’alarme de sécurité', q: 'L’alarme doit sonner si une personne est détectée OU si le four surchauffe.', ins: ['Présence', 'Surchauffe'], out: 'Alarme', layout: 1,
    socks: [['ET', 'OU', 'OU exclusif']], want: (a, b) => a || b, hint: 'Une seule des deux conditions suffit à déclencher l’alarme.' },
  { title: 'Le démarrage du tapis', q: 'Le tapis ne démarre que si le carter est fermé ET que l’opérateur appuie sur Marche.', ins: ['Carter fermé', 'Bouton Marche'], out: 'Tapis', layout: 1,
    socks: [['ET', 'OU', 'OU exclusif']], want: (a, b) => a && b, hint: 'Il faut les deux conditions en même temps.' },
  { title: 'Le robot prudent', q: 'Le robot avance si le mode automatique est actif ET qu’il n’y a PAS d’obstacle.', ins: ['Obstacle', 'Mode auto'], out: 'Robot avance', layout: 2,
    socks: [['Fil direct', 'NON'], ['ET', 'OU', 'OU exclusif']], want: (o, a) => !o && a, hint: 'Commence par inverser le signal « Obstacle » avec une porte NON.' },
];
/** Sortie du circuit et signal intermédiaire, pour un niveau et des choix de portes. */
export function evalCircuit(L, choice, a, b) {
  if (L.layout === 1) { const o = GATES[choice[0]](a, b); return { mid: [o], out: o }; }
  const x = choice[0] === 'NON' ? !a : a;
  const o = GATES[choice[1]](x, b);
  return { mid: [x, o], out: o };
}
const ROWS = [[false, false], [false, true], [true, false], [true, true]];
function mountPortes(box, env) {
  const view = env.view;
  let li = 0, errors = 0, hinted = false, over = false, busy = false, ins = [false, false], choice = [];
  const L = () => LEVELS[li];
  const ready = () => choice.length === L().socks.length && choice.every(Boolean);
  const live = () => {
    const r = ready() ? evalCircuit(L(), choice, ins[0], ins[1]) : null;
    $$('[data-in]', box).forEach((b) => { const i = Number(b.dataset.in); b.classList.toggle('on', ins[i]); b.setAttribute('aria-pressed', ins[i] ? 'true' : 'false'); b.querySelector('b').textContent = ins[i] ? '1' : '0'; });
    $('.outv', box).innerHTML = r ? `${esc(L().out)} : <b style="color:${r.out ? 'var(--green)' : 'var(--soft)'}">${r.out ? '1 (activé)' : '0'}</b>` : `${esc(L().out)} : choisis les portes`;
    if (view) view.setState({ ins, mid: r ? r.mid : [], out: r ? r.out : null, choice });
  };
  const render = () => {
    const lv = L();
    ins = [false, false]; choice = lv.socks.map(() => '');
    box.innerHTML = `<div class="row small muted" style="justify-content:space-between"><span>Circuit ${li + 1} / ${LEVELS.length} · ${esc(lv.title)}</span><span class="errs">${errors} erreur${errors > 1 ? 's' : ''}</span></div>
      <p class="lab-q">${esc(lv.q)}</p>
      <div class="circuit">
        <div class="ins">${lv.ins.map((n, i) => `<button type="button" data-in="${i}" aria-pressed="false">${esc(n)} = <b>0</b></button>`).join('')}</div>
        <div class="socks">${lv.socks.map((opts, k) => `<label class="small">${lv.layout === 2 && k === 0 ? `Sur le fil « ${esc(lv.ins[0])} »` : 'Porte'} <select data-s="${k}"><option value="">Choisir…</option>${opts.map((o) => `<option>${esc(o)}</option>`).join('')}</select></label>`).join('')}</div>
        <p class="small outv" style="margin:0"></p>
      </div>
      <div class="row"><button class="btn sm solid" type="button" data-test>Tester le circuit</button>${hinted ? '' : '<button class="btn sm ghost" type="button" data-hint>Indice</button>'}</div>
      <div class="sc-fb"></div><div class="tt"></div>`;
    $$('[data-in]', box).forEach((b) => b.addEventListener('click', () => { if (!busy) { ins[Number(b.dataset.in)] = !ins[Number(b.dataset.in)]; live(); } }));
    $$('[data-s]', box).forEach((s) => s.addEventListener('change', () => { choice[Number(s.dataset.s)] = s.value; live(); }));
    $('[data-test]', box).addEventListener('click', test);
    const hb = $('[data-hint]', box);
    if (hb) hb.addEventListener('click', () => { hinted = true; hb.remove(); $('.sc-fb', box).innerHTML = `<div class="fb">Indice : ${esc(lv.hint)}</div>`; });
    if (view) view.build(lv);
    live();
  };
  const test = async () => {
    if (over || busy) return;
    if (!ready()) { $('.sc-fb', box).innerHTML = '<div class="fb">Choisis d’abord une option pour chaque emplacement.</div>'; return; }
    busy = true;
    const lv = L();
    const res = ROWS.map(([a, b]) => ({ a, b, got: evalCircuit(lv, choice, a, b).out, want: lv.want(a, b) }));
    $('.tt', box).innerHTML = `<table class="truth"><thead><tr><th>${esc(lv.ins[0])}</th><th>${esc(lv.ins[1])}</th><th>Attendu</th><th>Ton circuit</th></tr></thead><tbody>${res.map((r) => `<tr class="${r.got === r.want ? 'ok' : 'ko'}"><td>${+r.a}</td><td>${+r.b}</td><td>${+r.want}</td><td>${+r.got} ${r.got === r.want ? '✓' : '✗'}</td></tr>`).join('')}</tbody></table>`;
    if (view) for (const r of res) { if (over) break; ins = [r.a, r.b]; live(); await new Promise((ok) => setTimeout(ok, 420)); }
    busy = false;
    if (over) return;
    const good = res.every((r) => r.got === r.want);
    if (!good) {
      errors++;
      $('.errs', box).textContent = `${errors} erreur${errors > 1 ? 's' : ''}`;
      $('.sc-fb', box).innerHTML = '<div class="fb ko">Certaines lignes ne donnent pas le résultat attendu. Compare les colonnes, change une porte et reteste.</div>';
      return;
    }
    if (view) view.cheer();
    const last = li === LEVELS.length - 1;
    $('.sc-fb', box).innerHTML = `<div class="fb ok">Circuit correct sur les 4 cas. ${li === 2 ? 'Une porte NON suivie d’un ET : c’est exactement une condition « if auto and not obstacle » en Python.' : ''}</div>`;
    $('[data-test]', box).disabled = true;
    if (last) { over = true; env.finish({ errors, hinted }); return; }
    $('.sc-fb', box).insertAdjacentHTML('beforeend', '<button class="btn sm solid" type="button" data-nx style="margin-top:10px">Circuit suivant</button>');
    $('[data-nx]', box).addEventListener('click', () => { li++; render(); });
  };
  if (view) {
    view.onToggle((i) => { if (!busy && !over) { ins[i] = !ins[i]; live(); } });
    view.onSocket((k) => {
      if (busy || over) return;
      const opts = L().socks[k], s = $(`[data-s="${k}"]`, box);
      const next = opts[(opts.indexOf(choice[k]) + 1) % opts.length];
      choice[k] = next; if (s) s.value = next; live();
    });
  }
  render();
  return () => { over = true; if (view) { view.onToggle(null); view.onSocket(null); } };
}

/* ---------- Station 4 : le réseau de l'usine (cs-reseau) ---------- */
function mountReseau(box, env) {
  return scenario(box, env, [
    { q: 'La caméra (192.168.1.20) envoie une image au serveur d’analyse. Quelle adresse de destination écrit-elle dans le paquet ?',
      choices: [['ip10', '192.168.1.10 (serveur)'], ['ip30', '192.168.1.30 (robot)'], ['ip1', '192.168.1.1 (box)'], ['ip20', '192.168.1.20 (caméra)']], answer: 'ip10',
      pick: { serveur: 'ip10', robot: 'ip30', routeur: 'ip1', camera: 'ip20' },
      ok: 'Oui. Chaque machine a une adresse IP, comme une adresse postale : le paquet indique celle du destinataire.',
      why: { ip30: 'C’est l’adresse du robot : l’image arriverait au mauvais endroit.', ip1: 'La box relaie le paquet, mais le destinataire final est le serveur.', ip20: 'C’est l’adresse de la caméra elle-même : c’est l’expéditeur.' },
      hint: 'Le destinataire est le serveur d’analyse.', play: (v) => v.send(['camera', 'routeur', 'serveur'], 'image.jpg → 192.168.1.10') },
    { q: 'Le serveur doit joindre atlas-cloud.fr. Qui lui donne l’adresse IP correspondant à ce nom ?',
      choices: [['dns', 'Le serveur DNS'], ['routeur', 'La box (routeur)'], ['robot', 'Le robot'], ['cloud', 'atlas-cloud.fr lui-même']], answer: 'dns', pick: true,
      ok: 'Exact. Le DNS (Domain Name System) est l’annuaire d’Internet : il traduit un nom en adresse IP.',
      why: { routeur: 'La box transmet les paquets, mais ne traduit pas les noms en adresses.', robot: 'Le robot n’a rien à voir avec les noms de domaine.', cloud: 'Pour le joindre, il faut justement connaître son adresse d’abord.' },
      play: (v) => v.send(['serveur', 'routeur', 'dns'], 'atlas-cloud.fr ?').then(() => v.send(['dns', 'routeur', 'serveur'], '203.0.113.7', '#a3e635')) },
    { q: 'Le paquet part vers 203.0.113.7, hors du réseau de l’usine. Par quelle machine doit-il passer ?',
      choices: [['routeur', 'La box, qui sert de passerelle (192.168.1.1)'], ['camera', 'La caméra'], ['poste', 'Le poste opérateur'], ['direct', 'Aucune : il part directement']], answer: 'routeur', pick: true,
      ok: 'Oui. La passerelle (gateway) relie le réseau local à Internet : tout ce qui sort passe par elle.',
      why: { camera: 'La caméra est une machine du réseau local comme une autre, elle ne relie pas à Internet.', poste: 'Le poste opérateur n’est pas relié à Internet pour les autres.', direct: 'Une machine locale ne peut pas joindre Internet sans passer par la passerelle.' },
      play: (v) => v.send(['serveur', 'routeur', 'cloud'], 'rapport → 203.0.113.7') },
    { q: 'Sur le serveur, l’API d’analyse écoute sur le port 8000 et la base de données sur le port 5432. La caméra veut parler à l’API : quel port vise-t-elle ?',
      choices: [['p8000', '8000'], ['p5432', '5432'], ['p80', '80'], ['p22', '22']], answer: 'p8000',
      ok: 'Exact. L’adresse IP désigne la machine, le port désigne le programme qui écoute sur cette machine.',
      why: { p5432: 'C’est le port de la base de données : la caméra parlerait au mauvais programme.', p80: 'Le port 80 est celui du web par défaut, mais ici l’API écoute sur 8000.', p22: 'Le port 22 sert à SSH, l’administration à distance.' },
      play: (v) => v.send(['camera', 'routeur', 'serveur'], '192.168.1.10:8000') },
  ]);
}

/* ---------- Station 5 : client et serveur HTTP (cs-web) ---------- */
const METHODS = ['GET', 'POST', 'PUT', 'DELETE'];
const PATHS = ['/pieces', '/pieces/42', '/pieces/999', '/machines'];
/** Le petit serveur de l'usine : renvoie [code, libellé, corps]. */
export function serve(m, p) {
  const no = [405, 'Method Not Allowed', '{"erreur": "méthode non autorisée ici"}'];
  if (p === '/machines') return m === 'GET' ? [200, 'OK', '[{"id": "presse-01", "etat": "en marche"}, {"id": "four-02", "etat": "à l’arrêt"}]'] : no;
  if (p === '/pieces') return m === 'GET' ? [200, 'OK', '[{"id": 41, "etat": "conforme"}, {"id": 42, "etat": "conforme"}]'] : m === 'POST' ? [201, 'Created', '{"id": 43, "etat": "à inspecter"}'] : no;
  if (p === '/pieces/999') return m === 'POST' ? no : [404, 'Not Found', '{"erreur": "pièce introuvable"}'];
  if (m === 'GET') return [200, 'OK', '{"id": 42, "etat": "conforme", "machine": "presse-01"}'];
  if (m === 'PUT') return [200, 'OK', '{"id": 42, "etat": "mis à jour"}'];
  if (m === 'DELETE') return [204, 'No Content', ''];
  return no;
}
const TASKS = [
  { q: 'Affiche la fiche de la pièce n° 42.', want: ['GET', '/pieces/42'] },
  { q: 'Enregistre une nouvelle pièce qui vient d’être inspectée.', want: ['POST', '/pieces'] },
  { q: 'La pièce n° 42 a été saisie par erreur : supprime-la.', want: ['DELETE', '/pieces/42'] },
];
function mountHttp(box, env) {
  const view = env.view;
  let ti = 0, errors = 0, hinted = false, over = false, busy = false;
  const errs = () => `${errors} erreur${errors > 1 ? 's' : ''}`;
  const finalQuestion = () => {
    box.innerHTML = `<div class="row small muted" style="justify-content:space-between"><span>Dernière question</span><span class="errs">${errs()}</span></div><div class="fq"></div>`;
    const inner = $('.fq', box);
    scenario(inner, { view, finish: (r) => { over = true; env.finish({ errors: errors + r.errors, hinted: hinted || r.hinted }); } }, [
      { q: 'Tu envoies GET /pieces/999 et cette pièce n’existe pas. Quel code le serveur renvoie-t-il ?', choices: [['c200', '200 OK'], ['c201', '201 Created'], ['c404', '404 Not Found'], ['c500', '500 Internal Server Error']], answer: 'c404',
        ok: 'Exact. Les codes 4xx signalent une erreur du client (ici, une ressource qui n’existe pas) ; les 5xx, une panne du serveur.',
        why: { c200: '200 signifie que tout s’est bien passé : impossible, la pièce n’existe pas.', c201: '201 répond à une création réussie (POST).', c500: '500 signale une panne du serveur ; ici, c’est la demande qui vise une ressource inexistante.' },
        play: (v) => v.request('GET', '/pieces/999', 404) },
    ]);
  };
  const render = () => {
    if (ti >= TASKS.length) { finalQuestion(); return; }
    const T = TASKS[ti];
    box.innerHTML = `<div class="row small muted" style="justify-content:space-between"><span>Requête ${ti + 1} / ${TASKS.length}</span><span class="errs">${errs()}</span></div>
      <p class="lab-q">${esc(T.q)}</p>
      <div class="req"><select data-m aria-label="Méthode HTTP">${METHODS.map((m) => `<option>${m}</option>`).join('')}</select><select data-p aria-label="Chemin de la ressource">${PATHS.map((p) => `<option>${p}</option>`).join('')}</select><button class="btn sm solid" type="button" data-send>Envoyer</button></div>
      <p class="small muted" style="margin:8px 0 0">Depuis le poste opérateur vers l’API http://192.168.1.10:8000</p>
      <div class="resp" aria-live="polite"></div>
      <div class="row" style="margin-top:10px">${hinted ? '' : '<button class="btn sm ghost" type="button" data-hint>Indice</button>'}</div>
      <div class="sc-fb"></div>`;
    $('[data-send]', box).addEventListener('click', send);
    const hb = $('[data-hint]', box);
    if (hb) hb.addEventListener('click', () => { hinted = true; hb.remove(); $('.sc-fb', box).innerHTML = '<div class="fb">Indice : GET lit, POST crée, PUT modifie, DELETE supprime. /pieces désigne toute la collection, /pieces/42 une seule pièce.</div>'; });
  };
  const send = async () => {
    if (over || busy) return;
    busy = true;
    const T = TASKS[ti], m = $('[data-m]', box).value, p = $('[data-p]', box).value, [code, label, body] = serve(m, p);
    $('[data-send]', box).disabled = true;
    if (view) await view.request(m, p, code);
    busy = false;
    if (over) return;
    $('[data-send]', box).disabled = false;
    $('.resp', box).innerHTML = `<div class="readout" style="margin-top:10px"><span>${esc(m)} ${esc(p)}</span><span>→ <b style="color:${code < 300 ? 'var(--green)' : code < 500 ? 'var(--amber)' : 'var(--red)'}">${code}</b> ${esc(label)}</span></div>${body ? `<pre class="out" style="border:1px solid var(--line);border-radius:12px;margin-top:8px">${esc(body)}</pre>` : ''}`;
    if (m === T.want[0] && p === T.want[1]) {
      $('.sc-fb', box).innerHTML = `<div class="fb ok">Bonne requête : ${esc(m)} ${esc(p)} → ${code} ${esc(label)}.</div><button class="btn sm solid" type="button" data-nx style="margin-top:10px">${ti + 1 < TASKS.length ? 'Requête suivante' : 'Dernière question'}</button>`;
      $('[data-send]', box).disabled = true;
      $('[data-nx]', box).addEventListener('click', () => { ti++; render(); });
      return;
    }
    errors++;
    $('.errs', box).textContent = errs();
    const why = m !== T.want[0] ? 'La méthode ne correspond pas à l’action : GET lit, POST crée, PUT modifie, DELETE supprime.' : 'Le chemin ne désigne pas la bonne ressource : /pieces est la collection, /pieces/42 une pièce précise.';
    $('.sc-fb', box).innerHTML = `<div class="fb ko">Le serveur a répondu, mais ce n’est pas ce qu’on voulait. ${esc(why)}</div>`;
  };
  render();
  return () => { over = true; };
}

export default {
  id: 'machines', world: 1, name: 'La salle des machines', where: 'dans la salle des machines',
  desc: 'Suis les données de l’usine Atlas, du stockage au réseau : mémoire, binaire, logique, adresses et requêtes. Chaque station réussie prouve que tu sais réutiliser une notion.',
  stations: [
    { id: 'm-chemin', skill: 'cs-ordi', title: 'Le chemin d’un programme', short: 'Chemin des données', goal: 'Fais voyager le programme d’inspection du stockage jusqu’à l’écran, puis dimensionne la RAM de l’usine.', mount: mountChemin },
    { id: 'm-binaire', skill: 'cs-binaire', title: 'Le registre binaire', short: 'Registre binaire', goal: 'Allume les bits pour coder des nombres et une lettre. Chaque bit vaut le double de son voisin de droite.', mount: mountBinaire },
    { id: 'm-portes', skill: 'cs-logique', title: 'Les portes logiques', short: 'Portes logiques', goal: 'Câble les règles de sécurité de l’usine avec des portes ET, OU et NON, puis teste-les sur tous les cas.', mount: mountPortes },
    { id: 'm-reseau', skill: 'cs-reseau', title: 'Le réseau de l’usine', short: 'Réseau', goal: 'Achemine les paquets entre la caméra, le serveur et Internet : adresses IP, DNS, passerelle et ports.', mount: mountReseau },
    { id: 'm-http', skill: 'cs-web', title: 'Client et serveur', short: 'Requêtes HTTP', goal: 'Pilote l’API de l’usine depuis le poste opérateur : choisis la méthode et le chemin, lis la réponse.', mount: mountHttp },
  ],
  load3D: () => import('./machines3d.js'),
};
