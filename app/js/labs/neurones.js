/* Labo du Monde 6 : le labo neuronal. On règle un neurone à la main, on observe la descente de gradient,
   puis on découvre pourquoi il faut des couches cachées. Le réseau (mlp.js) tourne dans la page ; la scène 3D
   (neurones3d.js) montre la surface de décision, les pièces et le réseau. Sans 3D, une carte 2D suffit. */
import { $, $$ } from '../core/util.js';
import { MLP, dataset } from './mlp.js';
import { scenario } from './scenario.js';

export const TRAIN = { lrs: [0.01, 0.1, 1, 10, 30, 100], epochs: 150, target: 0.35 };
export const DEEP = { epochs: 400, lr: 1, target: 0.95 };
/** La descente de gradient a-t-elle convergé ? Perte finale sous la cible ET stable sur les 20 dernières époques. */
export function converged(hist, target = TRAIN.target) {
  if (hist.length < 20) return false;
  const last = hist.slice(-20);
  return hist[hist.length - 1] < target && Math.max(...last) - Math.min(...last) < 0.02;
}

const PINK = '#ec4899', CYAN = '#22d3ee';
const raf = () => new Promise((r) => requestAnimationFrame(r));
/** Entraîne `total` époques en `ms` millisecondes environ, quelle que soit la vitesse de l'appareil :
    plus d'époques par image sur un appareil lent, et l'affichage suit. step() renvoie false pour arrêter. */
async function animate(total, ms, step, paint, alive) {
  const t0 = performance.now();
  let ep = 0;
  while (ep < total) {
    const goal = Math.max(ep + 1, Math.min(total, Math.ceil(((performance.now() - t0) / ms) * total)));
    while (ep < goal) { ep++; step(ep); }
    paint(ep);
    if (ep < total) { await raf(); if (!alive()) return false; }
  }
  return true;
}

/* Carte 2D : probabilité de défaut en fond (cyan → rose), pièces en points, frontière à 50 %. */
function drawMap(cv, model, data) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, N = 48, img = g.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = -1 + (2 * (i + 0.5)) / N, y = 1 - (2 * (j + 0.5)) / N, p = model.forward([x, y]);
    const k = (j * N + i) * 4;
    img.data[k] = 34 + (236 - 34) * p; img.data[k + 1] = 211 + (72 - 211) * p; img.data[k + 2] = 238 + (153 - 238) * p; img.data[k + 3] = 70 + Math.abs(p - 0.5) * 120;
  }
  const off = document.createElement('canvas'); off.width = off.height = N; off.getContext('2d').putImageData(img, 0, 0);
  g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.drawImage(off, 0, 0, W, H);
  for (const p of data) {
    const px = ((p.x[0] + 1) / 2) * W, py = ((1 - p.x[1]) / 2) * H, ok = (model.forward(p.x) >= 0.5) === (p.y === 1);
    g.beginPath(); g.arc(px, py, ok ? 3.2 : 4.6, 0, Math.PI * 2);
    g.fillStyle = p.y ? PINK : CYAN; g.fill();
    g.lineWidth = ok ? 1 : 2; g.strokeStyle = ok ? 'rgba(5,8,22,.9)' : '#ffffff'; g.stroke();
  }
  g.fillStyle = 'rgba(238,242,255,.75)'; g.font = '600 11px Inter, sans-serif';
  g.fillText('température →', W - 92, H - 6); g.save(); g.translate(11, 92); g.rotate(-Math.PI / 2); g.fillText('vibration →', 0, 0); g.restore();
}
function drawCurve(cv, hist, target) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, max = Math.max(1, ...hist.filter(Number.isFinite).slice(0, 400));
  g.clearRect(0, 0, W, H);
  g.strokeStyle = 'rgba(132,152,255,.25)'; g.beginPath(); const ty = H - (target / max) * (H - 14) - 4; g.moveTo(0, ty); g.lineTo(W, ty); g.stroke();
  g.fillStyle = 'rgba(164,175,220,.9)'; g.font = '600 11px Inter, sans-serif'; g.fillText(`objectif ${String(target).replace('.', ',')}`, 6, ty - 4);
  g.strokeStyle = PINK; g.lineWidth = 2; g.beginPath();
  hist.forEach((L, i) => { const x = (i / Math.max(1, TRAIN.epochs - 1)) * W, y = H - (Math.min(L, max) / max) * (H - 14) - 4; if (i) g.lineTo(x, y); else g.moveTo(x, y); });
  g.stroke();
}
const pct = (v) => `${Math.round(v * 100)} %`;
const fmt = (v) => (Number.isFinite(v) ? v.toFixed(3).replace('.', ',') : '∞');
function metrics(box, model, data, epoch) {
  const m = $('.nn-metrics', box);
  if (m) m.innerHTML = `<span class="chip" style="color:#86efac">Précision ${pct(model.accuracy(data))}</span><span class="chip" style="color:#f9a8d4">Perte ${fmt(model.loss(data))}</span>${epoch !== undefined ? `<span class="chip">Époque ${epoch}</span>` : ''}`;
}
function show(env, model, data, net = true) {
  if (!env.view) return;
  env.view.setModel(model, data);
  if (net) env.view.setNet(model);
}

/* ---------- Station 1 : le neurone à la main (dl-neurone) ---------- */
function mountNeurone(box, env) {
  const data = dataset('ligne'), model = new MLP(0);
  model.w = [-2, 1]; model.b = 1;
  let errors = 0, hinted = false, over = false;
  box.innerHTML = `<div class="row small muted" style="justify-content:space-between"><span>Neurone : p = sigmoïde(w₁ × température + w₂ × vibration + b)</span><span class="errs">0 erreur</span></div>
    <div class="sliders">${[['w0', 'Poids w₁ (temp.)', model.w[0]], ['w1', 'Poids w₂ (vibr.)', model.w[1]], ['b', 'Biais b', model.b]].map(([k, l, v]) => `<label>${l}<input type="range" min="-6" max="6" step="0.1" value="${v}" data-k="${k}"><output>${v.toFixed(1)}</output></label>`).join('')}</div>
    <div class="nn-row"><canvas width="240" height="240" aria-label="Carte de décision : fond rose quand le neurone prédit « défectueuse », cyan sinon"></canvas><div><div class="nn-metrics row" style="gap:6px"></div><p class="small muted" style="margin:10px 0 0">Points roses : pièces défectueuses. Points cyan : conformes. Une pièce mal classée est cerclée de blanc sur la carte, ambrée dans la scène 3D.</p></div></div>
    <div class="row" style="margin-top:12px"><button class="btn sm solid" type="button" data-ok>Valider mon réglage</button><button class="btn sm ghost" type="button" data-hint>Indice</button></div>
    <div class="sc-fb"></div><div class="q2"></div>`;
  const cv = $('canvas', box);
  const paint = () => { drawMap(cv, model, data); metrics(box, model, data); show(env, model, data); };
  $$('[data-k]', box).forEach((inp) => inp.addEventListener('input', () => {
    const v = Number(inp.value); inp.nextElementSibling.textContent = v.toFixed(1);
    if (inp.dataset.k === 'b') model.b = v; else model.w[inp.dataset.k === 'w0' ? 0 : 1] = v;
    paint();
  }));
  $('[data-hint]', box).addEventListener('click', (e) => { hinted = true; e.currentTarget.remove(); $('.sc-fb', box).innerHTML = '<div class="fb">Indice : les poids font tourner la frontière, le biais la déplace. Les pièces chaudes ET qui vibrent sont défectueuses : donne des poids positifs aux deux capteurs, puis ajuste le biais.</div>'; });
  $('[data-ok]', box).addEventListener('click', (e) => {
    if (over) return;
    const acc = model.accuracy(data);
    if (acc < 0.95) { errors++; $('.errs', box).textContent = `${errors} erreur${errors > 1 ? 's' : ''}`; $('.sc-fb', box).innerHTML = `<div class="fb ko">${pct(acc)} de bonnes réponses : il en faut au moins 95 %. Observe les points cerclés de blanc et fais tourner ou glisser la frontière.</div>`; return; }
    e.currentTarget.disabled = true; $$('[data-k]', box).forEach((i) => { i.disabled = true; });
    if (env.view) env.view.cheer();
    $('.sc-fb', box).innerHTML = `<div class="fb ok">${pct(acc)} : ton neurone sépare les pièces. C’est exactement ce que fait l’entraînement, mais automatiquement.</div>`;
    scenario($('.q2', box), { view: null, finish: (r) => { over = true; env.finish({ errors: errors + r.errors, hinted: hinted || r.hinted }); } }, [
      { q: 'D’après ce que tu viens de voir, que fait le biais b ?', choices: [['move', 'Il fait glisser la frontière sans la faire tourner'], ['turn', 'Il fait tourner la frontière'], ['color', 'Il change la couleur des pièces'], ['speed', 'Il accélère l’apprentissage']], answer: 'move',
        ok: 'Exact. Les poids règlent l’orientation de la frontière, le biais sa position.', why: { turn: 'Ce sont les poids qui la font tourner.', color: 'Les couleurs des pièces sont leurs vraies étiquettes, le neurone n’y touche pas.', speed: 'C’est le pas d’apprentissage qui joue sur la vitesse, pas le biais.' } },
    ]);
  });
  paint();
  return () => { over = true; };
}

/* ---------- Station 2 : l'entraînement (dl-entrainement) ---------- */
function mountTrain(box, env) {
  const data = dataset('bruit');
  let model = new MLP(0, 'tanh', 3), lr = 1, hist = [], running = false, errors = 0, over = false, reachedLr = null;
  const tried = new Set();
  box.innerHTML = `<p class="small muted" style="margin:0 0 8px">Capteurs bruités : certaines pièces se chevauchent, la perte ne peut pas descendre à zéro (le minimum est vers 0,31).</p>
    <div class="small" style="font-weight:600;margin-bottom:6px">Pas d’apprentissage (learning rate)</div>
    <div class="seg" role="group" aria-label="Pas d’apprentissage">${TRAIN.lrs.map((v) => `<button type="button" data-lr="${v}" class="${v === lr ? 'on' : ''}">${String(v).replace('.', ',')}</button>`).join('')}</div>
    <div class="row" style="margin-top:10px"><button class="btn sm solid" type="button" data-run>Entraîner ${TRAIN.epochs} époques</button><span class="small muted">Chaque époque = un pas de descente de gradient sur toutes les pièces.</span></div>
    <div class="nn-row" style="margin-top:10px"><canvas class="map" width="240" height="240" aria-label="Carte de décision"></canvas><div><canvas class="curve" width="240" height="150" aria-label="Courbe de la perte"></canvas><div class="nn-metrics row" style="gap:6px;margin-top:8px"></div></div></div>
    <div class="sc-fb"></div><div class="q2"></div>`;
  const map = $('.map', box), curve = $('.curve', box);
  const paint = (ep) => { drawMap(map, model, data); drawCurve(curve, hist, TRAIN.target); metrics(box, model, data, ep); show(env, model, data); };
  $$('[data-lr]', box).forEach((b) => b.addEventListener('click', () => { if (running) return; lr = Number(b.dataset.lr); $$('[data-lr]', box).forEach((x) => x.classList.toggle('on', x === b)); }));
  $('[data-run]', box).addEventListener('click', async (e) => {
    if (running || over) return;
    const btn = e.currentTarget; // currentTarget redevient null après un await : on garde le bouton
    running = true; btn.disabled = true; tried.add(lr);
    model = new MLP(0, 'tanh', 3); hist = [];
    const finished = await animate(TRAIN.epochs, 2400, () => { model.step(data, lr); hist.push(model.loss(data)); }, paint, () => !over);
    if (!finished) return;
    running = false; btn.disabled = false;
    const ok = converged(hist), last = hist[hist.length - 1];
    const slow = !ok && last >= TRAIN.target && Math.max(...hist.slice(-20)) - Math.min(...hist.slice(-20)) < 0.02;
    $('.sc-fb', box).innerHTML = ok
      ? `<div class="fb ok">Convergé : perte finale ${fmt(last)}, stable. Le pas ${String(lr).replace('.', ',')} est bien dosé.</div>`
      : `<div class="fb ko">${slow ? `Trop lent : après ${TRAIN.epochs} époques, la perte n’est qu’à ${fmt(last)}. Les pas sont trop petits.` : 'Instable : la perte saute d’une valeur à l’autre au lieu de se poser. Les pas sont trop grands.'} Essaie un autre pas.</div>`;
    if (ok && !reachedLr) { reachedLr = lr; ask(); }
  });
  const ask = () => {
    if (env.view) env.view.cheer();
    scenario($('.q2', box), { view: null, finish: (r) => { over = true; env.finish({ errors: errors + r.errors, hinted: r.hinted }); } }, [
      { q: 'Pourquoi un pas d’apprentissage trop grand empêche-t-il de converger ?', choices: [['jump', 'Chaque pas saute par-dessus le minimum : la perte oscille'], ['neurons', 'Le réseau n’a pas assez de neurones'], ['data', 'Il y a trop de pièces dans les données'], ['bias', 'Le biais reste bloqué à zéro']], answer: 'jump',
        ok: `Exact. ${tried.size > 1 ? 'Tu l’as vu en essayant plusieurs pas : ' : ''}trop petit, on avance à peine ; trop grand, on dépasse le creux de la perte à chaque pas.`,
        why: { neurons: 'Un seul neurone suffit ici : avec un pas de 1, il converge.', data: 'La quantité de données ne change pas la taille des pas.', bias: 'Le biais est appris comme les poids, il n’est pas bloqué.' },
        hint: 'Essaie le pas 30 ou 100 et observe la courbe.' },
    ]);
  };
  paint(0);
  return () => { over = true; };
}

/* ---------- Station 3 : au-delà de la ligne droite (dl-neurone) ---------- */
function mountDeep(box, env) {
  const data = dataset('cercle');
  let hidden = 0, act = 'tanh', model = new MLP(0, act, 3), running = false, errors = 0, over = false, seed = 3, done = false;
  box.innerHTML = `<p class="small muted" style="margin:0 0 8px">Ici, les pièces conformes sont au centre, les défectueuses tout autour. Une seule droite ne peut pas les séparer.</p>
    <div class="small" style="font-weight:600;margin-bottom:6px">Neurones dans la couche cachée</div>
    <div class="seg" role="group" aria-label="Nombre de neurones cachés">${[0, 1, 2, 3, 4, 6, 8].map((v) => `<button type="button" data-h="${v}" class="${v === hidden ? 'on' : ''}">${v}</button>`).join('')}</div>
    <div class="small" style="font-weight:600;margin:10px 0 6px">Fonction d’activation</div>
    <div class="seg" role="group" aria-label="Fonction d’activation">${[['tanh', 'tanh'], ['relu', 'ReLU'], ['sigmoid', 'sigmoïde']].map(([k, l]) => `<button type="button" data-a="${k}" class="${k === act ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="row" style="margin-top:10px"><button class="btn sm solid" type="button" data-run>Entraîner ${DEEP.epochs} époques</button><button class="btn sm ghost" type="button" data-reinit>Nouveaux poids de départ</button></div>
    <div class="nn-row" style="margin-top:10px"><canvas width="240" height="240" aria-label="Carte de décision"></canvas><div><div class="nn-metrics row" style="gap:6px"></div><p class="small muted" style="margin:10px 0 0">Objectif : au moins 95 % de bonnes réponses.</p></div></div>
    <div class="sc-fb"></div><div class="q2"></div>`;
  const cv = $('canvas', box);
  const rebuild = () => { model = new MLP(hidden, act, seed); paint(0); };
  const paint = (ep) => { drawMap(cv, model, data); metrics(box, model, data, ep); show(env, model, data); };
  $$('[data-h]', box).forEach((b) => b.addEventListener('click', () => { if (running) return; hidden = Number(b.dataset.h); $$('[data-h]', box).forEach((x) => x.classList.toggle('on', x === b)); rebuild(); }));
  $$('[data-a]', box).forEach((b) => b.addEventListener('click', () => { if (running) return; act = b.dataset.a; $$('[data-a]', box).forEach((x) => x.classList.toggle('on', x === b)); rebuild(); }));
  $('[data-reinit]', box).addEventListener('click', () => { if (running) return; seed = (seed * 7 + 3) % 97 || 5; rebuild(); });
  $('[data-run]', box).addEventListener('click', async (e) => {
    if (running || over) return;
    const btn = e.currentTarget;
    running = true; btn.disabled = true;
    model = new MLP(hidden, act, seed);
    const finished = await animate(DEEP.epochs, 2600, () => model.step(data, DEEP.lr), paint, () => !over);
    if (!finished) return;
    running = false; btn.disabled = false;
    const acc = model.accuracy(data);
    if (acc >= DEEP.target) {
      $('.sc-fb', box).innerHTML = `<div class="fb ok">${pct(acc)} avec ${hidden} neurone${hidden > 1 ? 's' : ''} caché${hidden > 1 ? 's' : ''} (${act === 'relu' ? 'ReLU' : act}) : la frontière se courbe autour des pièces conformes.</div>`;
      if (!done) { done = true; if (env.view) env.view.cheer(); ask(); }
    } else $('.sc-fb', box).innerHTML = `<div class="fb ko">${pct(acc)} seulement. ${hidden === 0 ? 'Sans couche cachée, la frontière reste une droite.' : hidden < 4 ? 'La frontière se plie un peu, mais pas assez : ajoute des neurones.' : 'Presque : change d’activation ou de poids de départ, puis relance.'}</div>`;
  });
  const ask = () => scenario($('.q2', box), { view: null, finish: (r) => { over = true; env.finish({ errors: errors + r.errors, hinted: r.hinted }); } }, [
    { q: 'Pourquoi un neurone seul ne pouvait-il pas réussir ici ?', choices: [['line', 'Sa frontière de décision est forcément une droite'], ['epochs', 'Il n’avait pas assez d’époques'], ['lr', 'Son pas d’apprentissage était trop petit'], ['labels', 'Les pièces étaient mal étiquetées']], answer: 'line',
      ok: 'Exact. Un neurone trace une droite. En combinant plusieurs neurones et une activation non linéaire, la couche cachée plie la frontière : c’est le perceptron multicouche.',
      why: { epochs: 'Même entraîné très longtemps, un neurone seul plafonne à 70 % ici.', lr: 'Le pas était le même pour toutes les architectures, et les réseaux avec couche cachée ont réussi.', labels: 'Les étiquettes sont correctes : c’est la forme de la frontière qui ne convient pas.' } },
  ]);
  paint(0);
  return () => { over = true; };
}

export default {
  id: 'neurones', world: 6, name: 'Le labo neuronal', where: 'dans le labo neuronal',
  desc: 'Un réseau de neurones qui tourne sous tes yeux : règle un neurone, entraîne-le, puis ajoute des couches pour classer les pièces de l’usine Atlas.',
  stations: [
    { id: 'n-neurone', skill: 'dl-neurone', title: 'Le neurone à la main', short: 'Neurone', goal: 'Règle les deux poids et le biais d’un neurone pour séparer les pièces conformes des défectueuses : au moins 95 % de bonnes réponses.', mount: mountNeurone },
    { id: 'n-train', skill: 'dl-entrainement', title: 'La descente de gradient', short: 'Entraînement', goal: 'Trouve un pas d’apprentissage qui fait converger la perte sous 0,35, de façon stable, en 150 époques.', mount: mountTrain },
    { id: 'n-deep', skill: 'dl-neurone', title: 'Au-delà de la ligne droite', short: 'Couches cachées', goal: 'Ajoute une couche cachée et choisis l’activation pour classer des pièces qu’une droite ne peut pas séparer.', mount: mountDeep },
  ],
  load3D: () => import('./neurones3d.js'),
};
