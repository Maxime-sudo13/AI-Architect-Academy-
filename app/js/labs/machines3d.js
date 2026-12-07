/* Scène 3D de la salle des machines : une salle ronde et quatre maquettes (carte mère, registre binaire,
   banc de portes logiques, réseau de l'usine). Chaque maquette expose une « vue » que la station pilote :
   allumer un composant, faire circuler un paquet, afficher un état, et remonter les clics de l'apprenant. */
import { THREE, neon, setNeon, metal, glow, noPick, pickProxy, circuitTexture, cable, Polyline, archi, damp, iconTexture, labRoom } from '../world/kit.js';

const R = 9.5;
const COLOR = '#22d3ee';
const ANGLES = { chemin: 90, binaire: 0, portes: -90, reseau: 180 };
const SPOT = { 'm-chemin': 'chemin', 'm-binaire': 'binaire', 'm-portes': 'portes', 'm-reseau': 'reseau', 'm-http': 'reseau' };
// Cadrage de chaque maquette : hauteur visée, demi-hauteur et demi-largeur à montrer, inclinaison de la caméra.
const FRAME = { chemin: { ty: 1.3, hv: 2.7, hw: 4.3, elev: 0.5 }, binaire: { ty: 1.75, hv: 2.4, hw: 4.0, elev: 0.3 }, portes: { ty: 0.9, hv: 2.3, hw: 4.1, elev: 0.85 }, reseau: { ty: 2.0, hv: 3.0, hw: 4.3, elev: 0.36 } };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);

export function build(stage, def) {
  const { scene, floor, env } = labRoom(stage, COLOR);
  const ctl = { scene, labels: [], picks: [], views: {}, packets: [], fx: [] };

  /* ---------- Les maquettes, sur des socles hexagonaux disposés en cercle ---------- */
  const spots = {};
  for (const [name, deg] of Object.entries(ANGLES)) {
    const a = THREE.MathUtils.degToRad(deg), g = new THREE.Group();
    g.position.set(Math.cos(a) * R, 0, Math.sin(a) * R);
    g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); // face au centre de la salle
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.9, 0.42, 6), metal('#0d1636', { roughness: 0.4 }));
    plinth.position.y = 0.21; plinth.rotation.y = Math.PI / 6; noPick(plinth);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(4.62, 0.035, 6, 6), neon(COLOR, 1.4));
    rim.rotation.x = Math.PI / 2; rim.rotation.z = Math.PI / 6; rim.position.y = 0.43; noPick(rim);
    g.add(plinth, rim);
    const light = new THREE.PointLight('#bfe8ff', 16, 16, 2); light.position.set(0, 7, 4); g.add(light);
    scene.add(g);
    g.updateMatrixWorld(true);
    spots[name] = { g, a };
  }
  ctl.views['m-chemin'] = chemin(ctl, stage, spots.chemin.g);
  ctl.views['m-binaire'] = binaire(ctl, stage, spots.binaire.g);
  ctl.views['m-portes'] = portes(ctl, stage, spots.portes.g);
  ctl.views['m-reseau'] = ctl.views['m-http'] = reseau(ctl, stage, spots.reseau.g);
  const titles = { chemin: 'Carte mère', binaire: 'Registre binaire', portes: 'Banc logique', reseau: 'Réseau de l’usine' };
  // Titre de chaque maquette, visible de loin ; masqué sur la maquette active (le panneau l'affiche déjà).
  const titleLabels = {};
  for (const [name, s] of Object.entries(spots)) titleLabels[name] = stage.label(ctl, s.g, `<span class="w3d-tag3">${titles[name]}</span>`, { offset: [0, 4.6, -1.6], far: 26, facing: [0, 0, 1] });

  const bot = archi(COLOR); bot.scale.setScalar(0.85); scene.add(bot);
  const botPos = new THREE.Vector3();

  /* ---------- Paquets de données ---------- */
  ctl.sendPacket = (points, { color = COLOR, dur = 0.9, label = '' } = {}) => new Promise((resolve) => {
    const line = new Polyline(points);
    const g = new THREE.Group();
    g.add(box(0.2, 0.2, 0.2, neon(color, 3)), glow(color, 1.1, 0.9));
    noPick(g.children[0]);
    scene.add(g);
    g.position.copy(line.at(0));
    const L = label ? stage.label(ctl, g, `<span class="w3d-tag3" style="--c:${color}">${label}</span>`, { offset: [0, 0.35, 0], far: 40 }) : null;
    // Animation essentielle (elle montre le trajet des données) : conservée même en « mouvement réduit », juste plus courte.
    ctl.packets.push({ g, line, t: 0, dur: dur * Math.max(0.6, line.total / 4) * (stage.reduced ? 0.7 : 1), resolve, L });
  });
  ctl.dropLabel = (L) => { const i = ctl.labels.indexOf(L); if (i >= 0) ctl.labels.splice(i, 1); L.el.remove(); };
  ctl.burst = (pos, color = COLOR) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.32, 40), neon(color, 2.5, { transparent: true, side: THREE.DoubleSide }));
    ring.position.copy(pos); ring.rotation.x = -Math.PI / 2; noPick(ring); scene.add(ring);
    ring.material.opacity = 0.8;
    ctl.fx.push({ o: ring, t: 0, dur: 0.8, grow: 6 });
  };

  /* ---------- Caméra : d'une maquette à l'autre en tournant autour de la salle ---------- */
  const rig = { ang: Math.PI / 2, angG: Math.PI / 2, yaw: 0, yawG: 0, elev: 0.5, elevG: 0.5, zoom: 1, zoomG: 1, d: 10, dG: 10, ty: 1.3, tyG: 1.3, spot: 'chemin' };
  const fit = () => { const F = FRAME[rig.spot]; rig.dG = THREE.MathUtils.clamp(stage.fitDistance(F.hv, F.hw), 6, 26); };
  let spinT = 0;
  ctl.focus = (stationId) => {
    const name = SPOT[stationId] || 'chemin', a = spots[name].a;
    let goal = a; while (goal - rig.ang > Math.PI) goal -= Math.PI * 2; while (goal - rig.ang < -Math.PI) goal += Math.PI * 2;
    rig.angG = goal; rig.yawG = 0; rig.zoomG = 1; rig.spot = name; rig.elevG = FRAME[name].elev; rig.tyG = FRAME[name].ty; fit();
  };
  ctl.cheer = () => { spinT = 1.2; ctl.burst(spots[rig.spot].g.position.clone().setY(0.5), '#22c55e'); };
  ctl.onResize = fit;
  ctl.onDrag = (dx, dy) => { rig.yawG = THREE.MathUtils.clamp(rig.yawG - dx * 0.005, -0.95, 0.95); rig.elevG = THREE.MathUtils.clamp(rig.elevG + dy * 0.004, 0.12, 1.1); };
  ctl.onWheel = (dy) => { rig.zoomG = THREE.MathUtils.clamp(rig.zoomG + dy * 0.0012, 0.6, 1.6); };
  ctl.onPinch = (s) => { rig.zoomG = THREE.MathUtils.clamp(rig.zoomG / s, 0.6, 1.6); };
  ctl.onQuality = () => {};
  const tmp = new THREE.Vector3(), tgt = new THREE.Vector3();
  ctl.update = (dt, tReal) => {
    const k = stage.reduced ? 1000 : 1, d1 = dt || 1, t = stage.reduced ? 12 : tReal; // ambiance figée en mouvement réduit (les paquets, eux, avancent avec dt)
    rig.ang = damp(rig.ang, rig.angG, 3.2 * k, d1);
    rig.yaw = damp(rig.yaw, rig.yawG, 6 * k, d1);
    rig.elev = damp(rig.elev, rig.elevG, 6 * k, d1);
    rig.zoom = damp(rig.zoom, rig.zoomG, 6 * k, d1);
    rig.d = damp(rig.d, rig.dG, 4 * k, d1);
    rig.ty = damp(rig.ty, rig.tyG, 4 * k, d1);
    const P = V(Math.cos(rig.ang) * R, 0, Math.sin(rig.ang) * R);
    const inward = V(-Math.cos(rig.ang), 0, -Math.sin(rig.ang));
    const dist = rig.d * rig.zoom;
    tmp.copy(inward).applyAxisAngle(V(0, 1, 0), rig.yaw).multiplyScalar(dist);
    tmp.y = rig.ty + dist * rig.elev;
    tgt.copy(P).setY(rig.ty);
    stage.camera.position.copy(P).add(tmp);
    stage.camera.lookAt(tgt);
    floor.material.uniforms.uTime.value = t;
    for (const [name, L] of Object.entries(titleLabels)) L.hidden = name === rig.spot;
    // Archi flotte à gauche de la maquette active
    const s = spots[rig.spot].g;
    const goal = V(-4.4, 2.1 + Math.sin(t * 1.5) * 0.12 + (spinT > 0 ? Math.sin(spinT * 8) * 0.25 : 0), 1.6).applyMatrix4(s.matrixWorld);
    if (!dt) botPos.copy(goal); else botPos.set(damp(botPos.x, goal.x, 2.5, dt), damp(botPos.y, goal.y, 4, dt), damp(botPos.z, goal.z, 2.5, dt));
    bot.position.copy(botPos);
    bot.lookAt(stage.camera.position.x, bot.position.y, stage.camera.position.z);
    if (spinT > 0) { spinT -= dt; bot.rotation.y += (1.2 - spinT) * Math.PI * 2; }
    bot.userData.update(t);
    // paquets
    for (let i = ctl.packets.length - 1; i >= 0; i--) {
      const p = ctl.packets[i];
      p.t += dt / p.dur;
      p.line.at(Math.min(1, p.t), p.g.position);
      p.g.children[0].rotation.y += dt * 3;
      if (p.t >= 1) { scene.remove(p.g); p.g.traverse((o) => { if (o.material) o.material.dispose(); if (o.geometry && !o.isSprite) o.geometry.dispose(); }); if (p.L) ctl.dropLabel(p.L); ctl.packets.splice(i, 1); p.resolve(); }
    }
    for (let i = ctl.fx.length - 1; i >= 0; i--) {
      const f = ctl.fx[i]; f.t += dt / f.dur;
      f.o.scale.setScalar(1 + f.t * (f.grow || 10)); f.o.material.opacity = 0.8 * Math.max(0, 1 - f.t);
      if (f.t >= 1) { scene.remove(f.o); f.o.geometry.dispose(); f.o.material.dispose(); ctl.fx.splice(i, 1); }
    }
    for (const v of Object.values(ctl.views)) if (v.tick) v.tick(dt, t);
  };
  ctl.dispose = () => { env.dispose(); for (const p of ctl.packets) p.resolve(); ctl.packets = []; };
  return ctl;
}

/* Rend un objet cliquable et renvoie son identifiant à la vue. */
function clickable(ctl, stage, obj, id, view) {
  pickProxy(obj, 0.22);
  stage.pick(ctl, obj, { onClick: () => { if (view.cb) view.cb(id); }, onHover: (on) => { obj.userData.hot = on; } });
}

/* ---------- Maquette 1 : la carte mère ---------- */
function chemin(ctl, stage, g) {
  const view = { cb: null };
  const pcbTex = circuitTexture(COLOR, 512, 11);
  pcbTex.wrapS = pcbTex.wrapT = THREE.RepeatWrapping;
  const pcb = box(6.8, 0.2, 3.9, new THREE.MeshStandardMaterial({ color: '#071233', metalness: 0.35, roughness: 0.55, emissive: new THREE.Color(COLOR), emissiveMap: pcbTex, emissiveIntensity: 0.6 }));
  pcb.position.y = 0.55; noPick(pcb); g.add(pcb);
  const parts = {};
  const ssd = new THREE.Group(); ssd.position.set(-2.4, 0.66, 0.8);
  ssd.add(box(1.4, 0.24, 0.9, metal('#1c2a63', { roughness: 0.3 })));
  const ssdLed = box(1.0, 0.03, 0.12, neon(COLOR, 1)); ssdLed.position.set(0, 0.13, 0.25); ssd.add(ssdLed);
  const ram = new THREE.Group(); ram.position.set(-0.6, 0.66, -0.15);
  const ramLeds = [];
  for (const x of [-0.18, 0.18]) {
    const stick = box(0.1, 0.95, 2.3, metal('#123173', { roughness: 0.35 })); stick.position.set(x, 0.48, 0); ram.add(stick);
    for (let k = 0; k < 4; k++) { const chip = box(0.03, 0.32, 0.42, metal('#0a0f24', { roughness: 0.6 })); chip.position.set(x + (x < 0 ? -0.06 : 0.06), 0.45, -0.8 + k * 0.53); ram.add(chip); }
    const led = box(0.11, 0.05, 2.2, neon('#a855f7', 1.6)); led.position.set(x, 0.98, 0); ram.add(led); ramLeds.push(led);
  }
  const cpu = new THREE.Group(); cpu.position.set(1.05, 0.66, 0.1);
  cpu.add(box(1.4, 0.18, 1.4, metal('#0e1940')));
  const spreader = box(1.02, 0.1, 1.02, metal('#5b6b9a', { metalness: 0.8, roughness: 0.42, env: 0.6 })); spreader.position.y = 0.14; cpu.add(spreader);
  const core = glow('#f472b6', 1.6, 0.0); core.position.y = 0.35; cpu.add(core);
  const ecran = new THREE.Group(); ecran.position.set(2.7, 0.66, -1.1);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.75, 10), metal('#334155')); stand.position.y = 0.38; ecran.add(stand);
  const monitor = box(1.9, 1.15, 0.08, metal('#0b1229')); monitor.position.y = 1.2; ecran.add(monitor);
  const faceMat = new THREE.MeshBasicMaterial({ color: '#0b1640' });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.0), faceMat); face.position.set(0, 1.2, 0.045); ecran.add(face);
  const okIcon = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTexture('i-check', '#ffffff'), color: new THREE.Color('#22c55e').multiplyScalar(2), transparent: true, opacity: 0, depthWrite: false }));
  okIcon.scale.set(0.7, 0.7, 1); okIcon.position.set(0, 1.2, 0.1); ecran.add(okIcon);
  g.add(ssd, ram, cpu, ecran);
  Object.assign(parts, { ssd, ram, cpu, ecran });
  const names = { ssd: 'SSD · stockage', ram: 'RAM · mémoire vive', cpu: 'CPU · processeur', ecran: 'Écran' };
  const tops = { ssd: 0.55, ram: 1.35, cpu: 0.6, ecran: 2.0 };
  for (const [id, o] of Object.entries(parts)) { clickable(ctl, stage, o, id, view); stage.label(ctl, o, `<span class="w3d-tag3">${names[id]}</span>`, { offset: [0, tops[id], 0], far: 20 }); }
  const N = { ssd: V(-2.4, 0.95, 0.8), ram: V(-0.6, 1.7, -0.15), cpu: V(1.05, 1.0, 0.1), ecran: V(2.7, 1.9, -1.0) };
  const ROUTES = {
    'ssd>ram': [N.ssd, V(-2.4, 0.72, 0.8), V(-1.5, 0.72, 0.8), V(-1.5, 0.72, -0.15), V(-0.6, 0.72, -0.15), N.ram],
    'ram>cpu': [N.ram, V(-0.6, 0.72, -0.15), V(0.2, 0.72, -0.15), V(0.2, 0.72, 0.1), N.cpu],
    'cpu>ecran': [N.cpu, V(1.05, 0.72, 0.1), V(1.05, 0.72, -1.1), V(2.7, 0.72, -1.1), N.ecran],
  };
  for (const pts of Object.values(ROUTES)) g.add(cable(pts.slice(1, -1).map((p) => p.clone().setY(0.69)), COLOR, 0.035, 0.7));
  const world = (pts) => pts.map((p) => p.clone().applyMatrix4(g.matrixWorld));
  const route = (a, b) => ROUTES[`${a}>${b}`] || (ROUTES[`${b}>${a}`] ? [...ROUTES[`${b}>${a}`]].reverse() : [N[a], N[b]]);
  // Jauge de RAM : capacité (cadre) et besoin des applications (blocs empilés)
  const gauge = new THREE.Group(); gauge.position.set(-0.6, 0.66, -1.55); gauge.visible = false; g.add(gauge);
  const frameMat = new THREE.LineBasicMaterial({ color: '#e2e8f0' });
  const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.95, 1, 0.55)), frameMat); gauge.add(frame);
  const APPS = [[3, '#22d3ee'], [2, '#a855f7'], [2.5, '#f472b6'], [3, '#facc15']];
  const UNIT = 0.15;
  let y = 0;
  const appBlocks = APPS.map(([gb, c]) => { const b = box(0.8, gb * UNIT - 0.03, 0.42, neon(c, 0.9, { transparent: true, opacity: 0.85 })); b.position.y = y + (gb * UNIT) / 2; y += gb * UNIT; gauge.add(b); b.userData = { c }; return b; });
  const gaugeLabel = stage.label(ctl, gauge, '', { offset: [0, 1.9, 0], far: 22 });
  gaugeLabel.hidden = true;
  let swap = 0, swapTimer = 0;
  view.onPick = (cb) => { view.cb = cb; };
  view.highlight = (id) => { if (parts[id]) ctl.burst(parts[id].getWorldPosition(new THREE.Vector3()).setY(0.75)); return new Promise((r) => setTimeout(r, 450)); };
  view.send = async (a, b) => {
    await ctl.sendPacket(world(route(a, b)), { color: a === 'cpu' ? '#f472b6' : COLOR, label: { 'ssd>ram': 'programme', 'ram>cpu': 'instructions', 'cpu>ecran': 'résultat' }[`${a}>${b}`] || '' });
    if (b === 'cpu') core.material.opacity = 0.9;
    if (b === 'ecran') { faceMat.color.set('#0f3d2a'); okIcon.material.opacity = 1; }
  };
  view.blackout = () => new Promise((resolve) => {
    ramLeds.forEach((l) => setNeon(l.material, '#a855f7', 0.05)); faceMat.color.set('#02030a'); okIcon.material.opacity = 0; core.material.opacity = 0;
    ctl.burst(parts.ram.getWorldPosition(new THREE.Vector3()).setY(0.75), '#f87171');
    setTimeout(() => { ramLeds.forEach((l) => setNeon(l.material, '#a855f7', 1.6)); resolve(); }, 1200);
  });
  view.setRam = (gb) => {
    gauge.visible = true; gaugeLabel.hidden = false;
    const cap = gb * UNIT;
    frame.scale.y = cap; frame.position.y = cap / 2;
    let acc = 0;
    appBlocks.forEach((b, i) => { const top = acc + APPS[i][0] * UNIT; setNeon(b.material, top > cap + 1e-6 ? '#f87171' : b.userData.c, top > cap + 1e-6 ? 1.4 : 0.9); acc = top; });
    swap = 10.5 > gb ? 1 : 0;
    frameMat.color.set(swap ? '#f87171' : '#86efac');
    gaugeLabel.el.innerHTML = `<span class="w3d-tag3" style="--c:${swap ? '#f87171' : '#22c55e'}">RAM ${gb} Go · besoin 10,5 Go${swap ? ' · swap !' : ' · fluide'}</span>`;
  };
  view.reset = () => { gauge.visible = false; gaugeLabel.hidden = true; swap = 0; faceMat.color.set('#0b1640'); okIcon.material.opacity = 0; core.material.opacity = 0; ramLeds.forEach((l) => setNeon(l.material, '#a855f7', 1.6)); };
  view.tick = (dt, t) => {
    core.material.opacity *= 0.985;
    if (swap && !stage.reduced) { swapTimer -= dt; if (swapTimer <= 0) { swapTimer = 0.55; const up = Math.random() < 0.5; ctl.sendPacket(world(up ? route('ram', 'ssd') : route('ssd', 'ram')), { color: '#f87171', dur: 0.7 }); } }
    ssdLed.material.color.copy(new THREE.Color(COLOR).multiplyScalar(swap ? 1 + Math.sin(t * 20) * 0.8 : 1));
  };
  return view;
}

/* ---------- Maquette 2 : le registre binaire ---------- */
function binaire(ctl, stage, g) {
  const view = { cb: null };
  const base = box(7.0, 0.32, 2.1, metal('#0d1638', { roughness: 0.35 })); base.position.y = 0.58; noPick(base); g.add(base);
  const W = [128, 64, 32, 16, 8, 4, 2, 1];
  const offMat = () => new THREE.MeshStandardMaterial({ color: '#0f1a45', metalness: 0.4, roughness: 0.2, emissive: '#1e3a8a', emissiveIntensity: 0.35, transparent: true, opacity: 0.92 });
  const pillars = W.map((w, i) => {
    const grp = new THREE.Group(); grp.position.set(-2.8 + i * 0.8, 0.74, 0);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 2.1, 24), offMat()); p.position.y = 1.05;
    const cap = glow(COLOR, 1.4, 0); cap.position.y = 2.25;
    grp.add(p, cap); g.add(grp);
    grp.userData = { p, cap, on: 0, lvl: 0 };
    pickProxy(grp, 0.12);
    stage.pick(ctl, grp, { onClick: () => { if (view.cb) view.cb(i); }, onHover: (on) => { grp.userData.hot = on; } });
    stage.label(ctl, grp, `<span class="w3d-tag3">${w}</span>`, { offset: [0, -0.05, 0.75], far: 18, anchor: 'center' });
    return grp;
  });
  const disp = stage.label(ctl, g, '', { offset: [0, 3.75, 0], far: 22 });
  const onCol = new THREE.Color(COLOR);
  view.onToggle = (cb) => { view.cb = cb; };
  view.set = (bits) => {
    pillars.forEach((pl, i) => { pl.userData.on = bits[i] ? 1 : 0; });
    const v = bits.reduce((s, b, i) => s + b * W[i], 0);
    disp.el.innerHTML = `<span class="w3d-big" style="--c:${COLOR}">${bits.slice(0, 4).join('')} ${bits.slice(4).join('')} = ${v}${v >= 33 && v < 127 ? ` · « ${String.fromCharCode(v)} »` : ''}</span>`;
  };
  view.cheer = () => { pillars.forEach((pl) => { pl.userData.flash = 1; }); ctl.burst(g.position.clone().setY(0.8), '#22c55e'); };
  view.tick = (dt, t) => {
    for (const pl of pillars) {
      const u = pl.userData;
      u.lvl = damp(u.lvl, u.on, 10, dt || 1);
      if (u.flash) u.flash = Math.max(0, u.flash - dt * 1.4);
      const m = u.p.material;
      m.emissive.copy(onCol).multiplyScalar(0.12 + u.lvl * 2.2 + (u.flash || 0) * 1.5 + (u.hot ? 0.25 : 0));
      m.color.set(u.lvl > 0.5 ? '#0f4a5c' : '#0f1a45');
      u.cap.material.opacity = u.lvl * (0.75 + Math.sin(t * 3) * 0.1);
    }
  };
  view.set([0, 0, 0, 0, 0, 0, 0, 0]);
  return view;
}

/* ---------- Maquette 3 : le banc de portes logiques ---------- */
function portes(ctl, stage, g) {
  const view = { cbIn: null, cbSock: null };
  const tex = circuitTexture('#a855f7', 512, 5);
  const board = box(7.0, 0.24, 3.6, new THREE.MeshStandardMaterial({ color: '#0b0f2e', metalness: 0.4, roughness: 0.5, emissive: new THREE.Color('#a855f7'), emissiveMap: tex, emissiveIntensity: 0.35 }));
  board.position.y = 0.54; noPick(board); g.add(board);
  let circuit = null, parts = null;
  const ON = '#22c55e', OFF = '#64748b';
  const wire = (pts) => { const m = cable(pts, OFF, 0.05, 1); circuit.add(m); return m; };
  view.build = (L) => {
    if (circuit) { g.remove(circuit); circuit.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); for (const lab of parts.labels) ctl.dropLabel(lab); ctl.picks = ctl.picks.filter((o) => !parts.picks.includes(o)); }
    circuit = new THREE.Group(); g.add(circuit);
    parts = { labels: [], picks: [], ins: [], socks: [], wires: {} };
    const inZ = [1.05, -1.05];
    L.ins.forEach((name, i) => {
      const grp = new THREE.Group(); grp.position.set(-2.7, 0.66, inZ[i]);
      const b = box(0.75, 0.26, 0.62, metal('#1e293b')); b.position.y = 0.13;
      const pivot = new THREE.Group(); pivot.position.y = 0.26;
      const lever = box(0.09, 0.62, 0.09, metal('#cbd5e1', { metalness: 0.9, roughness: 0.2 })); lever.position.y = 0.3; pivot.add(lever);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), neon('#f87171', 1.4)); knob.position.y = 0.62; pivot.add(knob);
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), neon(OFF, 1)); led.position.set(0.5, 0.2, 0);
      grp.add(b, pivot, led); circuit.add(grp);
      pickProxy(grp, 0.2); stage.pick(ctl, grp, { onClick: () => { if (view.cbIn) view.cbIn(i); } }); parts.picks.push(grp);
      parts.labels.push(stage.label(ctl, grp, `<span class="w3d-tag3">${name}</span>`, { offset: [0, 1.35, 0], far: 18 }));
      parts.ins.push({ pivot, led, knob });
    });
    const sockPos = L.layout === 1 ? [V(0.1, 0.66, 0)] : [V(-1.1, 0.66, 0.95), V(0.6, 0.66, 0)];
    sockPos.forEach((p, k) => {
      const grp = new THREE.Group(); grp.position.copy(p);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.18, 6), metal('#312e81', { roughness: 0.3 })); pad.position.y = 0.09;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.03, 6, 6), neon('#a855f7', 1.5)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.19; noPick(ring);
      grp.add(pad, ring); circuit.add(grp);
      pickProxy(grp, 0.2); stage.pick(ctl, grp, { onClick: () => { if (view.cbSock) view.cbSock(k); } }); parts.picks.push(grp);
      const lab = stage.label(ctl, grp, '', { offset: [0, 0.75, 0], far: 18 });
      parts.labels.push(lab);
      parts.socks.push({ ring, lab });
    });
    const outG = new THREE.Group(); outG.position.set(2.75, 0.66, 0);
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 0.3, 20), metal('#1e293b')); lampBase.position.y = 0.15;
    const lampMat = neon(OFF, 1);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 16), lampMat); lamp.position.y = 0.62;
    const lampGlow = glow(L.layout === 2 ? ON : L.out === 'Alarme' ? '#f87171' : '#facc15', 2.4, 0); lampGlow.position.y = 0.62;
    outG.add(lampBase, lamp, lampGlow); circuit.add(outG);
    parts.labels.push(stage.label(ctl, outG, `<span class="w3d-tag3">${L.out}</span>`, { offset: [0, 1.35, 0], far: 18 }));
    parts.lamp = { lampMat, lampGlow, color: L.layout === 2 ? ON : L.out === 'Alarme' ? '#f87171' : '#facc15' };
    const y = 0.7, I0 = V(-2.2, y, inZ[0]), I1 = V(-2.2, y, inZ[1]), O = V(2.4, y, 0);
    if (L.layout === 1) {
      const S = V(0.1, y, 0);
      parts.wires = { in0: [wire([I0, V(-0.9, y, inZ[0]), V(-0.45, y, 0.25), S])], in1: [wire([I1, V(-0.9, y, inZ[1]), V(-0.45, y, -0.25), S])], out: [wire([S, V(1.2, y, 0), O])] };
    } else {
      const S0 = V(-1.1, y, inZ[0]), S1 = V(0.6, y, 0);
      parts.wires = { in0: [wire([I0, V(-1.6, y, inZ[0]), S0])], mid0: [wire([S0, V(-0.4, y, inZ[0]), V(0.1, y, 0.25), S1])], in1: [wire([I1, V(-0.4, y, inZ[1]), V(0.1, y, -0.25), S1])], out: [wire([S1, V(1.5, y, 0), O])] };
    }
  };
  const paintWire = (arr, v) => arr && arr.forEach((m) => setNeon(m.material, v ? ON : OFF, v ? 2.2 : 0.75));
  view.setState = ({ ins, mid, out, choice }) => {
    if (!parts) return;
    parts.ins.forEach((p, i) => { p.pivot.rotation.z = ins[i] ? -0.55 : 0.55; setNeon(p.led.material, ins[i] ? ON : OFF, ins[i] ? 2.4 : 1); setNeon(p.knob.material, ins[i] ? ON : '#f87171', 1.4); });
    paintWire(parts.wires.in0, ins[0]); paintWire(parts.wires.in1, ins[1]);
    if (parts.wires.mid0) paintWire(parts.wires.mid0, !!mid[0]);
    paintWire(parts.wires.out, !!out);
    parts.socks.forEach((s, k) => { const c = choice[k]; s.lab.el.innerHTML = `<span class="w3d-tag3" style="--c:#a855f7">${c || '?'}</span>`; });
    setNeon(parts.lamp.lampMat, out ? parts.lamp.color : OFF, out ? 2.6 : 1);
    parts.lamp.lampGlow.material.opacity = out ? 0.85 : 0;
  };
  view.onToggle = (cb) => { view.cbIn = cb; };
  view.onSocket = (cb) => { view.cbSock = cb; };
  view.cheer = () => ctl.burst(g.position.clone().setY(0.8), '#22c55e');
  return view;
}

/* ---------- Maquette 4 : le réseau de l'usine (et l'API HTTP) ---------- */
function reseau(ctl, stage, g) {
  const view = { cb: null };
  const dev = {};
  const add = (id, obj, label, top) => { g.add(obj); dev[id] = obj; clickable(ctl, stage, obj, id, view); stage.label(ctl, obj, `<span class="w3d-tag3">${label}</span>`, { offset: [0, top, 0], far: 22 }); };
  // Box / routeur
  const routeur = new THREE.Group(); routeur.position.set(0, 0.66, 0.3);
  routeur.add(box(1.3, 0.34, 0.8, metal('#1e293b', { roughness: 0.3 })));
  const leds = box(1.0, 0.05, 0.04, neon('#a3e635', 1.8)); leds.position.set(0, 0.05, 0.41); routeur.add(leds);
  for (const x of [-0.45, 0.45]) { const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8), metal('#64748b')); ant.position.set(x, 0.5, -0.3); routeur.add(ant); }
  add('routeur', routeur, 'Box · passerelle 192.168.1.1', 1.15);
  // Caméra
  const camera = new THREE.Group(); camera.position.set(-2.75, 0.66, 1.35);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 8), metal('#475569')); pole.position.y = 0.45; camera.add(pole);
  const body = box(0.65, 0.38, 0.4, metal('#e2e8f0', { metalness: 0.3, roughness: 0.4 })); body.position.y = 1.05; camera.add(body);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.2, 16), metal('#0f172a')); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.05, 0.28); camera.add(lens);
  const rec = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), neon('#f87171', 2)); rec.position.set(0.22, 1.18, 0.21); camera.add(rec);
  add('camera', camera, 'Caméra · 192.168.1.20', 1.65);
  // Robot
  const robot = new THREE.Group(); robot.position.set(-2.75, 0.66, -1.25);
  const rb = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.46, 0.3, 20), metal('#f59e0b', { metalness: 0.5, roughness: 0.4 })); rb.position.y = 0.15; robot.add(rb);
  const arm1 = box(0.2, 0.9, 0.2, metal('#f59e0b', { metalness: 0.5, roughness: 0.4 })); arm1.position.set(0, 0.7, 0); arm1.rotation.z = 0.35; robot.add(arm1);
  const arm2 = box(0.16, 0.7, 0.16, metal('#fbbf24', { metalness: 0.5, roughness: 0.4 })); arm2.position.set(0.42, 1.15, 0); arm2.rotation.z = -0.9; robot.add(arm2);
  add('robot', robot, 'Robot · 192.168.1.30', 1.75);
  // Serveur
  const serveur = new THREE.Group(); serveur.position.set(2.75, 0.66, -1.25);
  const rack = box(0.95, 1.7, 0.8, metal('#111827', { roughness: 0.35 })); rack.position.y = 0.85; serveur.add(rack);
  for (let k = 0; k < 4; k++) { const s = box(0.75, 0.04, 0.02, neon(k % 2 ? '#22d3ee' : '#a3e635', 1.6)); s.position.set(0, 0.35 + k * 0.38, 0.41); serveur.add(s); }
  add('serveur', serveur, 'Serveur · 192.168.1.10 · ports 8000 et 5432', 2.05);
  // Poste opérateur
  const poste = new THREE.Group(); poste.position.set(2.75, 0.66, 1.35);
  const desk = box(1.1, 0.07, 0.62, metal('#334155')); desk.position.y = 0.75; poste.add(desk);
  for (const [x, z] of [[-0.48, -0.24], [0.48, -0.24], [-0.48, 0.24], [0.48, 0.24]]) { const leg = box(0.05, 0.75, 0.05, metal('#475569')); leg.position.set(x, 0.37, z); poste.add(leg); }
  const scr = box(0.95, 0.56, 0.05, metal('#0f172a')); scr.position.set(0, 1.12, -0.15); poste.add(scr);
  const scrFace = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.47), new THREE.MeshBasicMaterial({ color: '#1e3a8a' })); scrFace.position.set(0, 1.12, -0.12); poste.add(scrFace);
  add('poste', poste, 'Poste opérateur · 192.168.1.40', 1.75);
  // Internet : nuage, DNS et serveur distant
  const cloudG = new THREE.Group(); cloudG.position.set(0, 3.35, -2.2);
  const cm = new THREE.MeshStandardMaterial({ color: '#1e3a8a', metalness: 0.1, roughness: 0.2, emissive: '#2563eb', emissiveIntensity: 0.55, transparent: true, opacity: 0.55, depthWrite: false });
  for (const [x, y2, r] of [[-0.7, 0, 0.55], [0, 0.25, 0.75], [0.75, 0.05, 0.55], [0.35, -0.2, 0.5], [-0.3, -0.2, 0.5]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), cm); s.position.set(x, y2, 0); noPick(s); cloudG.add(s); }
  g.add(cloudG);
  stage.label(ctl, cloudG, '<span class="w3d-tag3">Internet</span>', { offset: [0, 1.15, 0], far: 26 });
  const dns = new THREE.Group(); dns.position.set(-1.9, 3.05, -2.2);
  dns.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.32), neon('#a3e635', 1.5)));
  add('dns', dns, 'DNS · 1.1.1.1', 0.75);
  const atlas = new THREE.Group(); atlas.position.set(1.9, 3.05, -2.2);
  atlas.add(box(0.5, 0.5, 0.5, neon('#facc15', 1.3)));
  add('cloud', atlas, 'atlas-cloud.fr · 203.0.113.7', 0.75);
  const N = { routeur: V(0, 1.15, 0.3), camera: V(-2.75, 1.7, 1.35), robot: V(-2.75, 1.4, -1.25), serveur: V(2.75, 1.8, -1.25), poste: V(2.75, 1.5, 1.35), dns: V(-1.9, 3.05, -2.2), cloud: V(1.9, 3.05, -2.2), net: V(0, 3.35, -2.2) };
  const LINKS = { camera: [N.camera, V(-2.75, 0.75, 1.35), V(-0.7, 0.75, 0.6), N.routeur], robot: [N.robot, V(-2.75, 0.75, -1.25), V(-0.7, 0.75, 0.0), N.routeur], serveur: [N.serveur, V(2.75, 0.75, -1.25), V(0.7, 0.75, 0.0), N.routeur], poste: [N.poste, V(2.75, 0.75, 1.35), V(0.7, 0.75, 0.6), N.routeur], net: [N.routeur, V(0, 2.2, -1.0), N.net], dns: [N.net, N.dns], cloud: [N.net, N.cloud] };
  for (const [id, pts] of Object.entries(LINKS)) if (id !== 'dns' && id !== 'cloud' && id !== 'net') g.add(cable(pts.slice(1, -1).concat([N.routeur.clone().setY(0.75)]), '#38bdf8', 0.03, 0.8));
  g.add(cable(LINKS.net, '#38bdf8', 0.035, 0.9), cable(LINKS.dns, '#a3e635', 0.03, 0.8), cable(LINKS.cloud, '#facc15', 0.03, 0.8));
  // Chemin complet entre deux machines, en passant par la box et par Internet si besoin
  const hop = (a) => (a === 'dns' || a === 'cloud' ? [...LINKS[a]].reverse().concat([...LINKS.net].reverse()) : LINKS[a]);
  const path = (ids) => {
    const pts = [];
    for (let i = 0; i < ids.length - 1; i++) {
      const a = ids[i], b = ids[i + 1];
      let seg;
      if (a === 'routeur') seg = [...hop(b)].reverse();
      else if (b === 'routeur') seg = hop(a);
      else seg = [N[a], N[b]];
      pts.push(...(pts.length ? seg.slice(1) : seg));
    }
    return pts.map((p) => p.clone().applyMatrix4(g.matrixWorld));
  };
  view.onPick = (cb) => { view.cb = cb; };
  view.send = (ids, label = '', color = '#38bdf8') => ctl.sendPacket(path(ids), { color, label: esc3(label), dur: 1.1 });
  view.request = async (m, p, code) => {
    await view.send(['poste', 'routeur', 'serveur'], `${m} ${p}`, '#38bdf8');
    await view.send(['serveur', 'routeur', 'poste'], String(code), code < 300 ? '#22c55e' : code < 500 ? '#f59e0b' : '#f87171');
  };
  view.reset = () => {};
  view.tick = (dt, t) => { rec.material.color.set('#f87171').multiplyScalar(1 + Math.sin(t * 6) * 0.8); atlas.rotation.y = t * 0.6; dns.rotation.y = -t * 0.8; };
  return view;
}
function esc3(s) { return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
