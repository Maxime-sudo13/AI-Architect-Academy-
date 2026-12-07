/* Scène 3D de l'atelier Python : la mémoire d'un programme, rendue visible.
   - Chaque variable est un casier posé sur une étagère ; sa couleur dit son type (entier, texte, booléen…).
   - L'étagère du bas est le programme principal. Chaque appel de fonction pose une étagère au-dessus, avec ses
     variables locales : c'est la pile d'appels. return la retire.
   - Une liste défile sur un tapis roulant ; le portique de lecture compte les tours de la boucle for.
   - L'étiquette du haut montre la ligne en cours (et le résultat d'une condition) ; l'écran, ce que print affiche.
   La station pilote la vue avec load({ lines, trace }), snap(k) (état exact après l'événement k), step(k) (animation
   de l'événement k, renvoie une promesse), flush() (termine les animations en cours) et reset(). */
import { THREE, neon, setNeon, metal, glow, noPick, labRoom, archi, damp, Polyline } from '../world/kit.js';
import { esc } from '../core/util.js';
import { typeColor, ensureStyle, loopAt } from './atelier.js';

const BLUE = '#3b82f6', CYAN = '#22d3ee', PINK = '#ec4899', RED = '#f87171', GREEN = '#22c55e', VIOLET = '#a855f7';
const W = 7.8, USE = 7.2, Y0 = 0.95, DY = 1.5, ZS = -0.35, BOX = 0.8; // étagères : largeur, largeur utile, hauteur, écart, profondeur
const BELT = { y: 0.38, z: 2.3, len: 10.8, pitch: 1.0 };
const SCREEN = { x: 5.45, z: -0.15 };
// Cadrage de chaque station : point visé, demi-hauteur et demi-largeur à montrer (hwSm sur téléphone, où la largeur
// limite le cadrage : on y resserre sur l'essentiel), inclinaison de la caméra.
const FRAME = {
  'p-variables': { tx: 0, ty: 1.45, tz: 0.2, hv: 1.55, hw: 4.4, hwSm: 3.9, elev: 0.34 },
  'p-conditions': { tx: 0.95, ty: 1.5, tz: 0.2, hv: 1.7, hw: 5.5, hwSm: 4.6, elev: 0.34 },
  'p-boucles': { tx: 0.35, ty: 1.25, tz: 0.9, hv: 2.0, hw: 6.0, hwSm: 4.6, elev: 0.42 },
  'p-fonctions': { tx: 0.8, ty: 2.9, tz: 0.1, hv: 2.75, hw: 5.6, hwSm: 4.6, elev: 0.3 },
};
const EMPTY = { frames: [{ fn: '<module>', args: null, ret: null, vars: {} }], out: [], loops: {} };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (u) => u * u * (3 - 2 * u);
const short = (s, n = 14) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const disposeMats = (root) => root.traverse((o) => { if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.dispose(); });

export function build(stage) {
  ensureStyle();
  const { scene, floor, env } = labRoom(stage, BLUE, { strip: CYAN });
  const ctl = { scene, labels: [], picks: [], views: {}, fx: [] };
  const lamp = new THREE.PointLight('#bfdbfe', 30, 26, 2); lamp.position.set(0, 7.5, 5); scene.add(lamp);
  const SPEED = stage.reduced ? 0.7 : 1; // mouvement réduit : les animations porteuses de sens restent, en plus court

  // Géométries partagées, libérées dans dispose()
  const GEO = {
    box: new THREE.BoxGeometry(BOX, BOX, BOX), token: new THREE.BoxGeometry(0.26, 0.26, 0.26), crate: new THREE.BoxGeometry(0.56, 0.56, 0.56),
    shelf: new THREE.BoxGeometry(W, 0.14, 1.5), strip: new THREE.BoxGeometry(W, 0.06, 0.06), ring: new THREE.RingGeometry(0.34, 0.46, 48),
  };
  GEO.edge = new THREE.EdgesGeometry(GEO.box);
  const dropLabel = (L) => { const i = ctl.labels.indexOf(L); if (i >= 0) ctl.labels.splice(i, 1); L.el.remove(); };

  /* ---------- Animations pilotées par le temps écoulé ----------
     Elles avancent au temps réel (et non au pas d'image plafonné du moteur) : sur un appareil lent, un jeton met
     le même temps à voler, avec moins d'images. stepId numérote l'étape en cours ; lastTick date la dernière image. */
  let anims = [], stepId = 0, lastTick = 0, lastNow = 0;
  const anim = (dur, tick, end) => new Promise((res) => { anims.push({ t: 0, dur: Math.max(0.01, dur * SPEED), tick, end, res }); });
  const wait = (s) => anim(s, () => {}, null);
  function flush() {
    const list = anims; anims = [];
    for (const a of list) { try { a.tick(1); if (a.end) a.end(); } catch (e) { console.warn(e); } a.res(); }
  }

  /* ---------- Estrade et étagère de la pile ---------- */
  const dais = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.3, 7.4), metal('#0b1433', { roughness: 0.45 }));
  dais.position.set(0.3, 0.15, 0.85); noPick(dais); scene.add(dais);
  for (const [w, d, x, z] of [[13.6, 0.06, 0.3, 4.55], [0.06, 7.4, -6.5, 0.85], [0.06, 7.4, 7.1, 0.85]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), neon(BLUE, 1.3)); m.position.set(x, 0.31, z); noPick(m); scene.add(m);
  }
  const postMat = metal('#334155', { roughness: 0.3 });
  for (const x of [-W / 2 - 0.12, W / 2 + 0.12]) for (const dz of [-0.68, 0.68]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.4, 10), postMat); p.position.set(x, 2.5, ZS + dz); noPick(p); scene.add(p);
  }

  /* ---------- Étagères (cadres) et casiers (variables) ---------- */
  const shelves = [];
  function addShelf(k, instant) {
    const g = new THREE.Group(), y = Y0 + k * DY;
    g.position.set(0, instant ? y : y + 1.1, ZS); g.scale.setScalar(instant ? 1 : 0.01);
    const slab = new THREE.Mesh(GEO.shelf, metal('#13204d', { roughness: 0.35 }));
    const strip = new THREE.Mesh(GEO.strip, neon(k ? PINK : BLUE, 1.7)); strip.position.set(0, 0, 0.76);
    noPick(slab); noPick(strip); g.add(slab, strip); scene.add(g);
    // Nom du cadre sous le bord avant, aligné à gauche depuis le bout de l'étagère (classe pyl3-frame) :
    // il reste dans l'écran sur téléphone et laisse le centre libre pour le compteur de la boucle.
    const label = stage.label(ctl, g, '', { offset: [-W / 2 + 0.15, -0.27, 0.8], far: 90, anchor: 'center' });
    return { g, y, k, strip, label, boxes: new Map(), title: null };
  }
  function dropShelf(sh, instant) {
    dropLabel(sh.label);
    for (const b of sh.boxes.values()) dropLabel(b.label);
    sh.boxes.clear();
    const done = () => { scene.remove(sh.g); disposeMats(sh.g); };
    if (instant) { done(); return; }
    const y0 = sh.g.position.y;
    anim(0.32, (u) => { sh.g.position.y = y0 + u * 0.9; sh.g.scale.setScalar(Math.max(0.01, 1 - u)); }, done);
  }
  function addBox(sh, name, instant) {
    const g = new THREE.Group();
    const mesh = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ color: '#0c1640', emissive: '#94a3b8', emissiveIntensity: 0.45, metalness: 0.25, roughness: 0.3, transparent: true, opacity: 0.9 }));
    const edges = new THREE.LineSegments(GEO.edge, new THREE.LineBasicMaterial({ color: '#94a3b8' }));
    noPick(mesh); noPick(edges); g.add(mesh, edges);
    g.position.set(0, 0.07 + BOX / 2, 0); g.scale.setScalar(instant ? 1 : 0.01);
    sh.g.add(g);
    const label = stage.label(ctl, g, '', { offset: [0, 0, BOX / 2 + 0.02], far: 90, anchor: 'center' });
    const b = { g, mesh, edges, label, name, tx: 0, flash: 0, r: null, t: null };
    sh.boxes.set(name, b);
    return b;
  }
  function dropBox(sh, b) { sh.g.remove(b.g); disposeMats(b.g); dropLabel(b.label); sh.boxes.delete(b.name); }
  function paintBox(b, d) {
    if (!d) { b.r = null; b.t = null; b.label.el.innerHTML = `<span class="w3d-tag3 pyl3 wait"><small>${esc(b.name)}</small><b>…</b></span>`; return; }
    if (b.r === d.r && b.t === d.t) return;
    b.r = d.r; b.t = d.t;
    const c = typeColor(d);
    b.mesh.material.emissive.set(c); b.edges.material.color.set(c).multiplyScalar(1.6);
    b.label.el.innerHTML = d.t === 'function'
      ? `<span class="w3d-tag3 pyl3 fn" style="--c:${c}"><small>fonction</small><b>${esc(b.name)}</b></span>`
      : `<span class="w3d-tag3 pyl3" style="--c:${c}"><small>${esc(b.name)}</small><b>${esc(short(d.r))}</b></span>`;
  }

  /* ---------- Le tapis roulant d'une liste, et son portique de lecture ---------- */
  const belt = (() => {
    const g = new THREE.Group(); g.position.set(0, BELT.y, BELT.z); g.visible = false; scene.add(g);
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 32;
    const c2 = cv.getContext('2d'); c2.fillStyle = '#18214f'; c2.fillRect(0, 0, 128, 32); c2.fillStyle = '#2b3a86';
    for (let x = -32; x < 160; x += 16) { c2.beginPath(); c2.moveTo(x, 32); c2.lineTo(x + 7, 32); c2.lineTo(x + 23, 0); c2.lineTo(x + 16, 0); c2.closePath(); c2.fill(); }
    const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(BELT.len, 1); tex.colorSpace = THREE.SRGBColorSpace;
    const base = new THREE.Mesh(new THREE.BoxGeometry(BELT.len, 0.1, 0.95), new THREE.MeshStandardMaterial({ color: '#ffffff', map: tex, metalness: 0.15, roughness: 0.75 }));
    noPick(base); g.add(base);
    for (const z of [-0.52, 0.52]) { const r = new THREE.Mesh(new THREE.BoxGeometry(BELT.len, 0.07, 0.06), neon(VIOLET, 1.4)); r.position.set(0, 0.04, z); noPick(r); g.add(r); }
    const rollMat = metal('#475569', { roughness: 0.3 });
    for (const x of [-BELT.len / 2, BELT.len / 2]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.02, 16), rollMat); r.rotation.x = Math.PI / 2; r.position.set(x, 0, 0); noPick(r); g.add(r); }
    const scanMat = neon(CYAN, 1.7);
    for (const z of [-0.64, 0.64]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 0.08), scanMat); p.position.set(0, 0.55, z); noPick(p); g.add(p); }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.36), scanMat); bar.position.set(0, 1.08, 0); noPick(bar); g.add(bar);
    const halo = glow(CYAN, 1.7, 0.25); halo.position.set(0, 1.08, 0); g.add(halo);
    const counter = stage.label(ctl, g, '', { offset: [0, 1.3, 0], far: 90 });
    const nameL = stage.label(ctl, g, '', { offset: [0, -0.12, 0.62], far: 90, anchor: 'top' });
    return { g, tex, halo, counter, nameL, items: [], key: null, pos: -1, posG: -1, flash: 0, active: false };
  })();
  function clearItems() { for (const it of belt.items) { belt.g.remove(it.g); disposeMats(it.g); dropLabel(it.label); } belt.items = []; belt.key = null; }
  function syncBelt(f, k, instant) {
    const name = Object.keys(f.vars).find((n) => f.vars[n].t === 'list') || null;
    if (!name) { if (belt.g.visible) { clearItems(); belt.g.visible = false; } belt.active = false; return null; }
    const d = f.vars[name], key = `${name}=${d.r}`;
    belt.g.visible = true;
    if (belt.key !== key) {
      clearItems(); belt.key = key;
      belt.items = d.items.map((it) => {
        const g = new THREE.Group(), c = typeColor(it);
        const mesh = new THREE.Mesh(GEO.crate, new THREE.MeshStandardMaterial({ color: '#10204a', emissive: c, emissiveIntensity: 0.5, metalness: 0.3, roughness: 0.35 }));
        mesh.position.y = 0.33; noPick(mesh); g.add(mesh); belt.g.add(g);
        const label = stage.label(ctl, g, `<span class="w3d-tag3 pyl3-tok" style="--c:${c}">${esc(short(it.r, 10))}</span>`, { offset: [0, 0.33, 0.3], far: 90, anchor: 'center' });
        return { g, mesh, label };
      });
      belt.nameL.el.innerHTML = `<span class="w3d-tag3" style="--c:${VIOLET}">${esc(name)} · liste de ${d.items.length}</span>`;
    }
    const L = k >= 0 ? loopAt(trace, k) : null, mine = !!L && L.kw === 'for' && L.src === name;
    belt.posG = mine ? (L.done ? L.total : L.iter - 1) : -1;
    belt.active = mine && !L.done;
    if (instant) belt.pos = belt.posG;
    belt.counter.hidden = !mine;
    if (mine) belt.counter.el.innerHTML = `<span class="w3d-tag3" style="--c:${CYAN}">${L.done ? `boucle finie : ${L.total} tours` : `tour ${L.iter} / ${L.total}`}</span>`;
    return name;
  }

  /* ---------- L'écran de sortie (print) ---------- */
  const screen = new THREE.Group(); screen.position.set(SCREEN.x, 0.3, SCREEN.z); screen.rotation.y = -0.32; scene.add(screen);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.08, 20), metal('#334155')); foot.position.y = 0.04;
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.0, 10), metal('#334155')); stand.position.y = 0.55;
  const monitor = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.25, 0.1), metal('#0b1229'));  monitor.position.y = 1.65;
  const faceMat = new THREE.MeshBasicMaterial({ color: '#0a1a3f' });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 1.1), faceMat); face.position.set(0, 1.65, 0.052);
  [foot, stand, monitor, face].forEach(noPick); screen.add(foot, stand, monitor, face);
  const outL = stage.label(ctl, screen, '', { offset: [0, 1.65, 0.08], far: 90, anchor: 'center' });
  stage.label(ctl, screen, '<span class="w3d-tag3 pyl3-sm-hide">Sortie · print</span>', { offset: [0, 2.42, 0], far: 90 });
  let outKey = null, screenFlash = 0;
  const setOut = (out) => { const txt = out.slice(-4).join('\n'); if (txt === outKey) return; outKey = txt; outL.el.innerHTML = `<span class="pyl3-out">${txt ? esc(txt) : '…'}</span>`; };

  /* ---------- La ligne en cours ---------- */
  const ins = new THREE.Object3D(); ins.position.set(0, Y0 + 1.25, ZS + 0.4); scene.add(ins);
  let insY = Y0 + 1.25;
  const insL = stage.label(ctl, ins, '', { far: 90 });
  let lines = [], trace = [];
  function setIns(k) {
    if (k < 0) { insL.el.innerHTML = `<span class="w3d-tag3 pyl3-ins" style="--c:${BLUE}"><b>prêt</b>rien n’est encore exécuté</span>`; return; }
    const e = trace[k], code = esc((lines[e.line - 1] || '').trim());
    if (e.kind === 'error') { insL.el.innerHTML = `<span class="w3d-tag3 pyl3-ins" style="--c:${RED}"><b>ligne ${e.line}</b>${code}<span class="ko">${esc(e.error)}</span></span>`; return; }
    let tail = '', c = BLUE;
    if (e.kind === 'cond') { tail = `<span class="${e.value ? 'ok' : 'ko'}">→ ${e.value ? 'True' : 'False'}${e.kw === 'while' && e.value ? ` · tour ${e.iter}` : ''}</span>`; c = e.value ? GREEN : RED; }
    else if (e.kind === 'else') tail = '<span>→ aucune condition vraie</span>';
    else if (e.kind === 'for') tail = `<span>→ tour ${e.iter} / ${e.total}</span>`;
    else if (e.kind === 'endfor') tail = '<span>→ boucle finie</span>';
    else if (e.kind === 'call') { tail = `<span>→ appel de ${esc(e.fn)}</span>`; c = PINK; }
    else if (e.kind === 'return') { tail = `<span>→ renvoie ${esc(short(e.value.r))}</span>`; c = PINK; }
    insL.el.innerHTML = `<span class="w3d-tag3 pyl3-ins" style="--c:${c}"><b>ligne ${e.line}</b>${code}${tail}</span>`;
  }

  /* ---------- Synchronisation : la scène montre exactement l'état d'un instant de la trace ---------- */
  function sync(st, k, o = {}) {
    const frames = st.frames, inst = !!o.instant;
    while (shelves.length > frames.length) dropShelf(shelves.pop(), inst);
    let list = null;
    frames.forEach((f, i) => {
      if (!shelves[i]) shelves[i] = addShelf(i, inst);
      const sh = shelves[i];
      if (i === 0) list = syncBelt(f, k, inst);
      const title = i === 0 ? 'programme principal' : `cadre · ${f.fn}(${(f.args || []).map(([p, v]) => `${p}=${short(v.r, 10)}`).join(', ')})`;
      if (sh.title !== title) { sh.title = title; sh.label.el.innerHTML = `<span class="w3d-tag3 pyl3-frame" style="--c:${i ? PINK : BLUE}">${esc(title)}</span>`; setNeon(sh.strip.material, i ? PINK : BLUE, 1.7); }
      const names = Object.keys(f.vars).filter((n) => !(i === 0 && n === list));
      for (const b of [...sh.boxes.values()]) if (!names.includes(b.name)) dropBox(sh, b);
      names.forEach((n, j) => {
        let b = sh.boxes.get(n);
        const fresh = !b;
        if (fresh) b = addBox(sh, n, inst);
        b.tx = -USE / 2 + ((j + 0.5) * USE) / names.length;
        if (fresh || inst) b.g.position.x = b.tx;
        const held = o.hold && o.hold.frame === i && (o.hold.name === '*' || o.hold.name === n);
        if (!held) paintBox(b, f.vars[n]);
        else if (fresh) paintBox(b, null);
      });
    });
    insY = Y0 + (frames.length - 1) * DY + 1.25;
    if (inst) ins.position.y = insY;
    if (!o.holdOut) setOut(st.out);
  }
  const at = () => ins.getWorldPosition(new THREE.Vector3());
  const boxPos = (b) => b.g.getWorldPosition(new THREE.Vector3());
  const shelfTop = (i) => (shelves[i] ? shelves[i].g.localToWorld(V(0, 0.95, 0)) : at());
  const screenPos = () => screen.localToWorld(V(0, 1.65, 0.1));
  const scanPos = () => belt.g.localToWorld(V(0, 0.62, 0));

  /* Un jeton de valeur qui vole d'un point à un autre (sa couleur dit le type). */
  function fly(d, from, to, dur = 0.6) {
    const c = typeColor(d);
    const g = new THREE.Group(), m = new THREE.Mesh(GEO.token, neon(c, 2.6)), halo = glow(c, 0.95, 0.75);
    noPick(m); g.add(m, halo); g.position.copy(from); scene.add(g);
    const L = stage.label(ctl, g, `<span class="w3d-tag3 pyl3-tok" style="--c:${c}">${esc(short(d.r, 16))}</span>`, { offset: [0, 0.3, 0], far: 90 });
    const mid = from.clone().lerp(to, 0.5); mid.y += 0.45 + from.distanceTo(to) * 0.08;
    const path = new Polyline([from, mid, to]);
    return anim(dur, (u) => { path.at(ease(u), g.position); m.rotation.set(u * 3, u * 5, 0); }, () => { scene.remove(g); m.material.dispose(); halo.material.dispose(); dropLabel(L); });
  }
  /* Un anneau qui s'étend : condition vraie (vert), fausse (rouge), erreur, ou réussite (au sol). */
  function burst(pos, c, flat = false) {
    const m = new THREE.Mesh(GEO.ring, neon(c, 2.4, { transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    m.position.copy(pos);
    if (flat) m.rotation.x = -Math.PI / 2; else m.quaternion.copy(stage.camera.quaternion);
    noPick(m); scene.add(m); m.material.opacity = 0.85;
    ctl.fx.push({ o: m, t: 0, dur: 0.7 });
  }

  /* ---------- La vue pilotée par les stations ---------- */
  const view = {
    load(r) { lines = r.lines; trace = r.trace; },
    snap(k) {
      stepId++;
      flush();
      sync(k >= 0 && trace[k] ? trace[k].state : EMPTY, k, { instant: true });
      setIns(k);
    },
    /* Anime l'événement k. Une étape remplacée (snap, reset ou étape suivante lancée par le délai de garde du panneau)
       s'arrête à son prochain await sans plus toucher à la scène. Si la scène n'est pas affichée (volet masqué,
       onglet en arrière-plan : aucune image depuis un moment), l'état est posé directement, sans animation. */
    async step(k) {
      flush();
      const my = ++stepId, e = trace[k];
      if (!e) return;
      const gone = () => my !== stepId;
      setIns(k);
      if (performance.now() - lastTick > 500) { sync(e.state, k); return; }
      const before = k > 0 ? trace[k - 1].state : EMPTY, top = e.state.frames.length - 1;
      const popFrom = before.frames.length > e.state.frames.length ? shelfTop(shelves.length - 1) : null;
      const box = (name) => (shelves[top] ? shelves[top].boxes.get(name) : null);
      switch (e.kind) {
        case 'assign': case 'def': {
          sync(e.state, k, { hold: { frame: top, name: e.name } }); // le casier attend son jeton
          if (popFrom) { await wait(0.25); if (gone()) return; }
          const b = box(e.name);
          if (b) { await fly(e.value, popFrom || at(), boxPos(b)); if (gone()) return; b.flash = 1; }
          break;
        }
        case 'for': {
          sync(e.state, k, { hold: { frame: top, name: e.var } });
          belt.flash = 1;
          await wait(0.45); // le tapis avance d'un cran
          if (gone()) return;
          const b = box(e.var);
          if (b) { await fly(e.value, belt.active ? scanPos() : at(), boxPos(b)); if (gone()) return; b.flash = 1; }
          break;
        }
        case 'endfor': sync(e.state, k); await wait(0.5); break;
        case 'cond': case 'else':
          sync(e.state, k);
          burst(at().add(V(0, 0.3, 0)), e.kind === 'else' ? BLUE : e.value ? GREEN : RED);
          await wait(0.6);
          break;
        case 'call': {
          sync(e.state, k, { hold: { frame: top, name: '*' } }); // le nouveau cadre descend sur la pile, encore vide
          await wait(0.35);
          if (gone()) return;
          await Promise.all(e.args.map(([p, d], j) => {
            const b = box(p);
            return b ? wait(j * 0.12).then(() => (gone() ? null : fly(d, shelfTop(top - 1), boxPos(b), 0.5))).then(() => { if (!gone()) { b.flash = 1; paintBox(b, d); } }) : null;
          }));
          break;
        }
        case 'return': sync(e.state, k); await fly(e.value, shelfTop(top), at(), 0.5); break; // la valeur quitte le cadre
        case 'print': sync(e.state, k, { holdOut: true }); await fly({ t: 'str', r: e.text }, at(), screenPos()); if (!gone()) screenFlash = 1; break;
        case 'error': sync(e.state, k); burst(at().add(V(0, 0.3, 0)), RED); shake = 1; await wait(0.9); break;
        default: sync(e.state, k); await wait(0.35);
      }
      if (!gone()) sync(e.state, k);
    },
    flush,
    reset() { stepId++; flush(); },
  };
  for (const id of Object.keys(FRAME)) ctl.views[id] = view;

  const bot = archi(BLUE); bot.scale.setScalar(0.8); scene.add(bot);
  let spin = 0, shake = 0, botRed = false;
  ctl.cheer = () => { burst(V(0, 0.34, 1.4), GREEN, true); spin = 1.2; };

  /* ---------- Caméra ---------- */
  const rig = { yaw: 0, yawG: 0, elev: 0.34, elevG: 0.34, zoom: 1, zoomG: 1, d: 16, dG: 16, tx: 0, txG: 0, ty: 1.45, tyG: 1.45, tz: 0.2, tzG: 0.2, id: 'p-variables' };
  const clamp = THREE.MathUtils.clamp;
  const fit = () => { const F = FRAME[rig.id]; rig.dG = clamp(stage.fitDistance(F.hv, stage.size.w < 600 ? F.hwSm : F.hw), 7, 36); };
  ctl.focus = (id) => {
    rig.id = FRAME[id] ? id : 'p-variables';
    const F = FRAME[rig.id];
    Object.assign(rig, { txG: F.tx, tyG: F.ty, tzG: F.tz, elevG: F.elev, yawG: 0, zoomG: 1 });
    fit();
  };
  ctl.onResize = fit;
  ctl.onDrag = (dx, dy) => { rig.yawG = clamp(rig.yawG - dx * 0.005, -1, 1); rig.elevG = clamp(rig.elevG + dy * 0.004, 0.05, 1.1); };
  ctl.onWheel = (dy) => { rig.zoomG = clamp(rig.zoomG + dy * 0.0012, 0.55, 1.6); };
  ctl.onPinch = (s) => { rig.zoomG = clamp(rig.zoomG / s, 0.55, 1.6); };
  const tgt = new THREE.Vector3();

  ctl.update = (dt, tReal) => {
    const kc = stage.reduced ? 1000 : 1, d1 = dt || 1, t = stage.reduced ? 12 : tReal; // caméra instantanée et ambiance figée en mouvement réduit
    for (const key of ['yaw', 'elev', 'zoom', 'tx', 'ty', 'tz', 'd']) rig[key] = damp(rig[key], rig[key + 'G'], 4.5 * kc, d1);
    const dist = rig.d * rig.zoom, cam = stage.camera;
    tgt.set(rig.tx, rig.ty, rig.tz);
    cam.position.set(rig.tx + Math.sin(rig.yaw) * dist, rig.ty + dist * rig.elev, rig.tz + Math.cos(rig.yaw) * dist);
    cam.lookAt(tgt);
    floor.material.uniforms.uTime.value = t;
    // Animations des jetons et des cadres : elles avancent avec le temps réel écoulé, jamais à l'image près.
    const now = performance.now(), real = lastNow ? Math.min(0.25, Math.max(0, (now - lastNow) / 1000)) : 0;
    lastNow = now;
    if (dt) lastTick = now;
    if (dt) for (const a of anims.slice()) {
      a.t += real / a.dur;
      a.tick(Math.min(1, a.t));
      if (a.t >= 1) { const i = anims.indexOf(a); if (i >= 0) anims.splice(i, 1); if (a.end) a.end(); a.res(); }
    }
    for (const sh of shelves) {
      sh.g.position.y = damp(sh.g.position.y, sh.y, 9, d1);
      sh.g.scale.setScalar(damp(sh.g.scale.x, 1, 9, d1));
      for (const b of sh.boxes.values()) {
        b.g.position.x = damp(b.g.position.x, b.tx, 8, d1);
        b.g.scale.setScalar(damp(b.g.scale.x, 1, 10, d1));
        if (b.flash > 0) b.flash = Math.max(0, b.flash - (dt || 0) * 1.6);
        b.mesh.material.emissiveIntensity = 0.45 + b.flash * 1.6;
      }
    }
    ins.position.y = damp(ins.position.y, insY, 8, d1);
    // Le tapis avance d'un cran par tour ; l'élément sous le portique s'allume.
    belt.pos = damp(belt.pos, belt.posG, 7, d1);
    belt.tex.offset.x = belt.pos * BELT.pitch;
    belt.items.forEach((it, i) => {
      const x = (i - belt.pos) * BELT.pitch;
      it.g.position.x = x;
      it.g.visible = Math.abs(x) < BELT.len / 2 - 0.25;
      it.mesh.material.emissiveIntensity = belt.active && Math.abs(x) < 0.35 ? 1.6 : 0.5;
    });
    belt.flash = Math.max(0, belt.flash - (dt || 0) * 1.5);
    belt.halo.material.opacity = 0.25 + belt.flash * 0.7;
    screenFlash = Math.max(0, screenFlash - (dt || 0) * 1.5);
    faceMat.color.setRGB(0.04 + screenFlash * 0.08, 0.1 + screenFlash * 0.15, 0.25 + screenFlash * 0.3);
    // Archi, à gauche de l'étagère
    shake = Math.max(0, shake - (dt || 0) * 1.4);
    const jig = stage.reduced ? 0 : Math.sin(t * 40) * 0.12 * shake;
    bot.position.set(-4.75 + jig, 2.35 + Math.sin(t * 1.4) * 0.1 + (spin > 0 ? Math.sin(spin * 8) * 0.22 : 0), 1.3);
    bot.lookAt(cam.position.x, bot.position.y, cam.position.z);
    if (spin > 0) { spin -= dt; bot.rotation.y += (1.2 - spin) * Math.PI * 2; }
    const alarm = shake > 0.05;
    if (alarm !== botRed) { botRed = alarm; bot.userData.setColor(alarm ? RED : BLUE); }
    bot.userData.update(t);
    for (let i = ctl.fx.length - 1; i >= 0; i--) {
      const f = ctl.fx[i]; f.t += (dt || 0) / f.dur;
      f.o.scale.setScalar(1 + f.t * 3.5); f.o.material.opacity = 0.85 * Math.max(0, 1 - f.t);
      if (f.t >= 1) { scene.remove(f.o); f.o.material.dispose(); ctl.fx.splice(i, 1); }
    }
  };
  ctl.dispose = () => {
    flush();
    for (const f of ctl.fx) { scene.remove(f.o); f.o.material.dispose(); }
    ctl.fx = [];
    env.dispose();
    for (const g of Object.values(GEO)) g.dispose();
  };
  sync(EMPTY, -1, { instant: true });
  setIns(-1);
  return ctl;
}
