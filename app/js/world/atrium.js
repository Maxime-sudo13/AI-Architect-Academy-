/* L'atrium : la Tour Atlas et son escalier en spirale.
   - 9 portails, un par monde, du Monde 1 au pied de la tour au Monde 9 au sommet : on « monte » en compétence.
   - Chaque portail montre l'état réel du monde : verrouillé (barrière), ouvert (énergie), conquis (éclat doré).
   - Au-dessus de chaque portail, une orbe par compétence, colorée selon son état (gris, bleu, vert, orange).
   - La rampe s'illumine jusqu'au point où tu en es ; la couronne Atlas allume un anneau par Boss vaincu
     (le module correspondant de l'usine est en service).
   - Archi t'accompagne devant le portail sélectionné. */
import { THREE, neon, setNeon, metal, glow, noPick, holoIcon, gridMaterial, portalMaterial, flowMaterial, sky, motes, windowsTexture, archi, damp, smooth, STATE_COLORS, envMap } from './kit.js';
import { ctx, worldOpen, conquered, bossReady, currentWorld, stateOf, worldProgress } from '../core/engine.js';

const N = 9;
const RT = 5.2;                 // rayon de la tour
const RO = 8.9;                 // rayon extérieur de l'escalier
const DA = THREE.MathUtils.degToRad(64); // écart angulaire entre deux portails
const DY = 2.5;                 // écart de hauteur entre deux portails
const Y0 = 0.6;                 // hauteur du premier palier
const LAND = 0.27;              // demi-largeur d'un palier, en « portails »
const S0 = -0.95, S1 = 8.55;    // début et fin de l'escalier
const TOWER_H = 26.6;
const lockText = (n) => n === 1 ? '' : `Bats le Boss du Monde ${n - 1}`;

export const angleOf = (s) => Math.PI / 2 - s * DA; // le monde suivant est à droite, un peu plus haut
function rampY(s) {
  if (s < -LAND) return Math.max(0, Y0 * (s - S0) / (-LAND - S0));
  const k = Math.floor(s), f = s - k;
  if (f <= LAND) return Y0 + k * DY;
  if (f >= 1 - LAND) return Y0 + (k + 1) * DY;
  return Y0 + (k + smooth((f - LAND) / (1 - 2 * LAND))) * DY;
}
function stepY(s) { // version en marches : paliers plats, 8 marches entre deux paliers
  if (s < -LAND) return Math.ceil(rampY(s) / (Y0 / 2)) * (Y0 / 2);
  const k = Math.floor(s), f = s - k;
  if (f <= LAND) return Y0 + k * DY;
  if (f >= 1 - LAND) return Y0 + (k + 1) * DY;
  return Y0 + (k + Math.ceil(((f - LAND) / (1 - 2 * LAND)) * 8) / 8) * DY;
}

/* Un bloc en secteur d'anneau (marche ou palier), ajouté à un tableau de positions. */
function sector(pos, a0, a1, r0, r1, yt, yb, segs) {
  const P = (r, a, y) => [r * Math.cos(a), y, r * Math.sin(a)];
  const quad = (a, b, c, d) => { pos.push(...a, ...b, ...c, ...a, ...c, ...d); };
  for (let i = 0; i < segs; i++) {
    const u0 = a0 + ((a1 - a0) * i) / segs, u1 = a0 + ((a1 - a0) * (i + 1)) / segs;
    quad(P(r0, u0, yt), P(r1, u0, yt), P(r1, u1, yt), P(r0, u1, yt));
    quad(P(r0, u0, yb), P(r0, u1, yb), P(r1, u1, yb), P(r1, u0, yb));
    quad(P(r1, u0, yt), P(r1, u0, yb), P(r1, u1, yb), P(r1, u1, yt));
    quad(P(r0, u0, yt), P(r0, u1, yt), P(r0, u1, yb), P(r0, u0, yb));
  }
  quad(P(r0, a0, yt), P(r0, a0, yb), P(r1, a0, yb), P(r1, a0, yt));
  quad(P(r0, a1, yt), P(r1, a1, yt), P(r1, a1, yb), P(r0, a1, yb));
}

function archShape(w, h, r) { // arche en U ouverte en bas : demi-largeur w, montants de hauteur h, épaisseur r
  const s = new THREE.Shape();
  s.moveTo(-w, 0); s.lineTo(-w, h); s.absarc(0, h, w, Math.PI, 0, true); s.lineTo(w, 0);
  s.lineTo(w - r, 0); s.lineTo(w - r, h); s.absarc(0, h, w - r, 0, Math.PI, false); s.lineTo(-w + r, 0); s.closePath();
  return s;
}
function openingShape(w, h) {
  const s = new THREE.Shape();
  s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h); s.absarc(0, h, w, 0, Math.PI, false); s.closePath();
  return s;
}
function archCurve(w, h, z) {
  const pts = [new THREE.Vector3(-w, 0.02, z), new THREE.Vector3(-w, h, z)];
  for (let i = 1; i < 24; i++) { const a = Math.PI - (Math.PI * i) / 24; pts.push(new THREE.Vector3(Math.cos(a) * w, h + Math.sin(a) * w, z)); }
  pts.push(new THREE.Vector3(w, h, z), new THREE.Vector3(w, 0.02, z));
  return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.02);
}

export class Atrium {
  constructor(stage, opts = {}) {
    this.stage = stage;
    this.opts = opts;
    this.scene = new THREE.Scene();
    this.labels = [];
    this.picks = [];
    this.t = this.tGoal = 0;
    this.z = this.zGoal = 0;
    this.spin = 0;
    this.focused = -1;
    this.dist = 9;
    this.target = new THREE.Vector3();
    this.archiPos = new THREE.Vector3();
    this.celebrate = 0;
    this.wonSeen = null;
    this._build();
  }

  /* ---------- Construction ---------- */
  _build() {
    const sc = this.scene, C = ctx().C;
    sc.background = new THREE.Color('#050816');
    sc.fog = new THREE.FogExp2('#060a1f', 0.0105);
    this.env = envMap(this.stage.renderer);
    sc.environment = this.env.texture;
    sc.environmentIntensity = 0.32;
    sc.add(new THREE.HemisphereLight('#7c8ff0', '#04050d', 0.8));
    const key = new THREE.DirectionalLight('#dbe4ff', 1.3); key.position.set(20, 44, 28); sc.add(key);
    const p1 = new THREE.PointLight('#a855f7', 90, 46, 2); p1.position.set(-12, 7, 9); sc.add(p1);
    const p2 = new THREE.PointLight('#22d3ee', 90, 46, 2); p2.position.set(11, 15, -9); sc.add(p2);

    this.sky = sky(); sc.add(this.sky);
    this.floor = new THREE.Mesh(new THREE.CircleGeometry(95, 96), gridMaterial('#3b82f6', 95));
    this.floor.rotation.x = -Math.PI / 2;
    noPick(this.floor); sc.add(this.floor);
    this._plaza();
    this._skyline();
    this._tower();
    this._stairs();
    this._crown();
    this.portals = C.worlds.map((w) => this._portal(w));
    this._orbs();
    this._marker();
    this.archi = archi(C.worlds[0].color);
    this.archi.scale.setScalar(0.9);
    sc.add(this.archi);
    this.motes = motes(700, { r0: 3, r1: 24, h: 36, c: '#93c5fd', size: 0.13 });
    sc.add(this.motes);
    this.tip = this.stage.label(this, this.archi, '', { className: 'w3d-tip', far: 120, anchor: 'bottom' });
    this.tip.hidden = true;
    this.tipObj = new THREE.Object3D(); sc.add(this.tipObj); this.tip.obj = this.tipObj;
    this.refresh(true);
    const f = currentWorld() - 1;
    this.t = this.tGoal = f;
  }
  _plaza() {
    const sc = this.scene;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(13, 0.07, 8, 160), neon('#22d3ee', 1.1));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.03; noPick(ring); sc.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(31, 0.1, 8, 200), neon('#a855f7', 0.9));
    ring2.rotation.x = Math.PI / 2; ring2.position.y = 0.03; noPick(ring2); sc.add(ring2);
    const n = 12, pyl = new THREE.InstancedMesh(new THREE.BoxGeometry(1.3, 16, 1.3), metal('#0a1130', { roughness: 0.45 }), n);
    const strip = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 13, 0.16), neon('#a5b4fc', 1.4), n);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.13, r = 33;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a);
      m.compose(new THREE.Vector3(Math.cos(a) * r, 8, Math.sin(a) * r), q, one); pyl.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(Math.cos(a) * (r - 0.7), 8, Math.sin(a) * (r - 0.7)), q, one); strip.setMatrixAt(i, m);
    }
    noPick(pyl); noPick(strip);
    sc.add(pyl, strip);
  }
  _skyline() {
    const tex = windowsTexture(5);
    [['#22d3ee', 0.7, 11], ['#a855f7', 0.6, 29]].forEach(([c, inten, seed]) => {
      const mat = new THREE.MeshStandardMaterial({ color: '#05081a', metalness: 0.4, roughness: 0.7, emissive: c, emissiveMap: tex, emissiveIntensity: inten });
      const n = 64, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, n);
      let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion();
      for (let i = 0; i < n; i++) {
        const a = rnd() * Math.PI * 2, r = 78 + rnd() * 70, h = 8 + rnd() * rnd() * 58, w = 4 + rnd() * 7;
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * Math.PI);
        m.compose(new THREE.Vector3(Math.cos(a) * r, h / 2, Math.sin(a) * r), q, new THREE.Vector3(w, h, w));
        im.setMatrixAt(i, m);
      }
      noPick(im);
      this.scene.add(im);
    });
  }
  _tower() {
    const sc = this.scene, g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(RT, RT * 1.02, TOWER_H, 72, 1, true), metal('#0b1232', { metalness: 0.75, roughness: 0.3 }));
    body.position.y = TOWER_H / 2;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(RT * 0.92, RT, 0.6, 72), metal('#0d1538'));
    cap.position.y = TOWER_H + 0.3;
    const ribs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, TOWER_H - 1, 0.08), neon('#6366f1', 0.55), 16);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.2;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2 - a);
      m.compose(new THREE.Vector3(Math.cos(a) * (RT + 0.02), TOWER_H / 2, Math.sin(a) * (RT + 0.02)), q, one);
      ribs.setMatrixAt(i, m);
    }
    const base = new THREE.Mesh(new THREE.CylinderGeometry(RT + 0.6, RT + 1.1, 0.5, 72), metal('#0a1029'));
    base.position.y = 0.25;
    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(RT + 1.0, 0.05, 6, 120), neon('#22d3ee', 1.6));
    baseRing.rotation.x = Math.PI / 2; baseRing.position.y = 0.52;
    [body, cap, ribs, base, baseRing].forEach(noPick);
    g.add(body, cap, ribs, base, baseRing);
    sc.add(g);
  }
  _stairs() {
    const pos = [];
    const sStep = (1 - 2 * LAND) / 8;
    const blocks = [];
    for (let s = S0; s < -LAND - 1e-6; s += 0.24) blocks.push([s, Math.min(-LAND, s + 0.24)]);
    for (let k = 0; k <= 8; k++) {
      blocks.push([k - LAND, k + LAND]);
      if (k < 8) for (let i = 0; i < 8; i++) blocks.push([k + LAND + i * sStep, k + LAND + (i + 1) * sStep]);
    }
    blocks.push([8 + LAND, S1]);
    for (const [a, b] of blocks) {
      const mid = (a + b) / 2, yt = a >= 8 + LAND - 1e-6 ? Y0 + 8 * DY : stepY(mid);
      const segs = Math.max(1, Math.ceil(((b - a) * DA) / 0.09));
      sector(pos, angleOf(a), angleOf(b), RT - 0.05, RO, yt, yt - 0.55, segs);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    const stairs = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#111a44', metalness: 0.65, roughness: 0.34, side: THREE.DoubleSide }));
    noPick(stairs);
    this.scene.add(stairs);
    // Rampe lumineuse : elle s'allume jusqu'à ta position dans le parcours.
    const pts = [];
    for (let s = S0; s <= S1 + 1e-6; s += 0.02) { const a = angleOf(s); pts.push(new THREE.Vector3(Math.cos(a) * (RO - 0.18), rampY(s) + 1.05, Math.sin(a) * (RO - 0.18))); }
    this.railMat = flowMaterial('#22d3ee', { progress: 0, on: 1.9, off: 0.18, density: 46, speed: 0.6 });
    const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 900, 0.055, 6, false), this.railMat);
    noPick(rail);
    this.scene.add(rail);
    const posts = [];
    for (let s = S0 + 0.1; s <= S1; s += 0.34) posts.push(s);
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), metal('#4b5ca8', { metalness: 0.8, roughness: 0.3 }), posts.length);
    const m = new THREE.Matrix4(), one = new THREE.Quaternion();
    posts.forEach((s, i) => { const a = angleOf(s), y0 = stepY(s), y1 = rampY(s) + 1.05; m.compose(new THREE.Vector3(Math.cos(a) * (RO - 0.18), (y0 + y1) / 2, Math.sin(a) * (RO - 0.18)), one, new THREE.Vector3(1, Math.max(0.2, y1 - y0), 1)); im.setMatrixAt(i, m); });
    noPick(im);
    this.scene.add(im);
  }
  _crown() {
    const g = new THREE.Group(), C = ctx().C;
    g.position.y = TOWER_H + 1.2;
    this.rings = C.worlds.map((w, i) => {
      const r = 4.6 - i * 0.28;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.09, 8, 96), neon('#1e293b', 1));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = i * 0.72;
      ring.userData = { color: w.color, base: r };
      noPick(ring);
      g.add(ring);
      return ring;
    });
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.5, 8.5, 16), metal('#121c4a', { metalness: 0.8 }));
    spire.position.y = 3.8; noPick(spire); g.add(spire);
    this.beacon = glow('#facc15', 4, 0.0); this.beacon.position.y = 8.4; g.add(this.beacon);
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.1, 120, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fde68a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    this.beam.position.y = 68; noPick(this.beam); g.add(this.beam);
    this.crown = g;
    this.scene.add(g);
  }
  _portal(w) {
    const k = w.n - 1, a = angleOf(k), g = new THREE.Group();
    g.position.set(Math.cos(a) * (RT + 0.22), Y0 + k * DY, Math.sin(a) * (RT + 0.22));
    g.rotation.y = Math.PI / 2 - a;
    const frame = new THREE.Mesh(new THREE.ExtrudeGeometry(archShape(1.75, 2.45, 0.5), { depth: 0.55, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 28 }), metal('#141f52', { metalness: 0.8, roughness: 0.28 }));
    frame.position.z = -0.3;
    const memMat = portalMaterial(w.color);
    memMat.uniforms.uCenter.value.set(0, 1.55);
    const membrane = new THREE.Mesh(new THREE.ShapeGeometry(openingShape(1.25, 2.45), 24), memMat);
    membrane.position.z = -0.02;
    const trimMat = neon(w.color, 1.6);
    const trim = new THREE.Mesh(new THREE.TubeGeometry(archCurve(1.25, 2.45, 0.27), 80, 0.05, 6, false), trimMat);
    const outerMat = neon(w.color, 0.6);
    const outer = new THREE.Mesh(new THREE.TubeGeometry(archCurve(1.79, 2.45, 0.27), 90, 0.03, 5, false), outerMat);
    const sillMat = neon(w.color, 1.3);
    const sill = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 0.1), sillMat);
    sill.rotation.x = -Math.PI / 2; sill.position.set(0, 0.015, 1.15);
    const icon = holoIcon('w' + w.n, w.color, 1.25, 1.7);
    icon.position.set(0, 1.6, 0.45);
    const lock = holoIcon('i-lock', '#94a3b8', 0.7, 1.1);
    lock.position.set(0, 1.55, 0.5);
    const halo = glow(w.color, 5.5, 0.18); halo.position.set(0, 1.9, 0.3);
    [trim, outer, sill].forEach(noPick);
    g.add(frame, membrane, trim, outer, sill, icon, lock, halo);
    this.scene.add(g);
    g.updateMatrixWorld(true);
    const label = this.stage.label(this, g, '', { offset: [0, 5.35, 0.3], facing: [0, 0, 1], far: 34, color: w.color, className: 'w3d-portal' });
    const P = { n: w.n, k, g, memMat, trimMat, outerMat, sillMat, icon, lock, halo, label, hover: 0, hoverGoal: 0, state: null };
    this.stage.pick(this, g, {
      onHover: (on) => { P.hoverGoal = on ? 1 : 0; label.el.classList.toggle('hot', on); },
      onClick: () => this._clickPortal(k),
    });
    return P;
  }
  _orbs() {
    const C = ctx().C, ids = [], m = new THREE.Matrix4(), v = new THREE.Vector3();
    C.worlds.forEach((w) => ids.push(...w.skills.map((id) => [w.n - 1, id])));
    this.orbIds = ids.map((x) => x[1]);
    this.orbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffffff' }), ids.length);
    let i = 0;
    for (const w of C.worlds) {
      const P = this.portals[w.n - 1], n = w.skills.length;
      w.skills.forEach((id, j) => {
        const ang = THREE.MathUtils.degToRad(162 - (144 * j) / Math.max(1, n - 1));
        v.set(Math.cos(ang) * 2.5, 2.35 + Math.sin(ang) * 2.5, 0.2).applyMatrix4(P.g.matrixWorld);
        m.makeTranslation(v.x, v.y, v.z);
        this.orbs.setMatrixAt(i, m);
        this.orbs.setColorAt(i, new THREE.Color('#334155'));
        i++;
      });
    }
    this.scene.add(this.orbs);
    this.stage.pick(this, this.orbs, {
      onHover: (on, hit) => this._orbTip(on ? hit.instanceId : null),
      onClick: (hit) => { const id = this.orbIds[hit.instanceId]; if (id && this.opts.onSkill) this.opts.onSkill(id); },
    });
  }
  _marker() {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.42, 64), neon('#22d3ee', 2, { transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 14, 32, 1, true), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uColor: { value: new THREE.Color('#22d3ee') }, uTime: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform vec3 uColor; uniform float uTime; varying vec2 vUv; void main(){ float a = pow(clamp(1. - vUv.y, 0., 1.), 2.5) * .12 * (.75 + .25 * sin(uTime * 2. + vUv.y * 9.)); gl_FragColor = vec4(uColor * 1.4, a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
    }));
    beam.position.y = 7;
    [ring, beam].forEach(noPick);
    g.add(ring, beam);
    this.marker = g; this.markerRing = ring; this.markerBeam = beam;
    this.scene.add(g);
  }

  /* ---------- Progression ---------- */
  refresh(first = false) {
    const C = ctx().C, cur = currentWorld();
    const won = [];
    for (const P of this.portals) {
      const n = P.n, w = C.worlds[n - 1], open = worldOpen(n), win = conquered(n), boss = bossReady(n) && !win, p = worldProgress(n);
      if (win) won.push(n);
      const state = win ? 2 : open ? 1 : 0;
      P.state = state;
      P.memMat.uniforms.uState.value = state;
      P.baseTrim = state === 2 ? 2.4 : state === 1 ? 1.25 : 0.32;
      setNeon(P.outerMat, w.color, state === 2 ? 1.2 : state === 1 ? 0.55 : 0.18);
      setNeon(P.sillMat, w.color, state === 2 ? 2.2 : state === 1 ? 1.2 : 0.2);
      P.icon.visible = state > 0; P.lock.visible = state === 0;
      P.halo.material.opacity = state === 2 ? 0.2 : state === 1 ? 0.09 : 0.04;
      const status = !open ? `<span class="w3d-sub"><svg class="ic" aria-hidden="true"><use href="#i-lock"/></svg>${lockText(n)}</span>`
        : win ? `<span class="w3d-sub won"><svg class="ic" aria-hidden="true"><use href="#i-trophy"/></svg>Conquis · ${w.factory.name} en service</span>`
        : boss ? `<span class="w3d-sub boss"><svg class="ic" aria-hidden="true"><use href="#i-bolt"/></svg>Boss prêt</span>`
        : `<span class="w3d-sub">${p.v} / ${p.t} validées${n === cur ? ' · tu es ici' : ''}</span>`;
      P.label.el.innerHTML = `<span class="w3d-tag"><b>Monde ${n}</b>${escHtml(w.name)}</span>${status}`;
      P.label.el.classList.toggle('locked', !open);
    }
    let i = 0;
    for (const w of C.worlds) for (const id of w.skills) {
      const st = stateOf(id);
      const c = new THREE.Color(st === 'gris' ? '#26324d' : STATE_COLORS[st]);
      if (st !== 'gris') c.multiplyScalar(st === 'vert' ? 2.6 : 1.8);
      this.orbs.setColorAt(i++, c);
    }
    this.orbs.instanceColor.needsUpdate = true;
    this.rings.forEach((r, k) => { const lit = conquered(k + 1); r.userData.lit = lit; setNeon(r.material, lit ? r.userData.color : '#2a3560', lit ? 2.6 : 0.7); });
    const all = won.length === N;
    this.beacon.material.opacity = all ? 0.9 : 0;
    this.beam.material.opacity = all ? 0.16 : 0;
    // Rampe : jusqu'au monde en cours, plus la part des compétences validées.
    const p = worldProgress(cur), sCur = all ? S1 : (cur - 1) + 0.15 + 0.7 * (p.v / Math.max(1, p.t));
    this.railGoal = (sCur - S0) / (S1 - S0);
    if (first) this.railMat.uniforms.uProgress.value = this.railGoal;
    const mk = this.portals[cur - 1];
    this.marker.position.copy(mk.g.position);
    this.marker.rotation.copy(mk.g.rotation);
    this.marker.translateZ(1.6);
    this.marker.position.y = Y0 + (cur - 1) * DY;
    const mc = C.worlds[cur - 1].color;
    this.markerRing.material.color.set(mc).multiplyScalar(2);
    this.markerBeam.material.uniforms.uColor.value.set(mc);
    this.cur = cur;
    if (this.wonSeen === null) this.wonSeen = new Set(won);
    this.won = won;
  }
  /** Appelé quand l'atrium revient au premier plan : fête les modules mis en service entre-temps. */
  onShow() {
    const fresh = (this.won || []).filter((n) => !this.wonSeen.has(n));
    if (fresh.length) { this.celebrate = 3.2; this.focus(fresh[fresh.length - 1], true); fresh.forEach((n) => this.wonSeen.add(n)); if (this.opts.onCelebrate) this.opts.onCelebrate(fresh[fresh.length - 1]); }
  }

  /* ---------- Caméra et interactions ---------- */
  focus(n, keepZoom = false) {
    this.tGoal = THREE.MathUtils.clamp(n - 1, 0, N - 1);
    if (!keepZoom) this.zGoal = 0;
    this._checkFocus();
  }
  snap() { this.t = this.tGoal; this.z = this.zGoal; this.update(0, this.stage.t); }
  overview(on) { this.zGoal = on ? 1 : 0; }
  next(d) { this.focus(Math.round(this.tGoal) + 1 + d); }
  _clickPortal(k) {
    if (Math.round(this.tGoal) === k && this.z < 0.35) { if (this.opts.onEnter) this.opts.onEnter(k + 1); return; }
    this.focus(k + 1);
  }
  _checkFocus() {
    const f = THREE.MathUtils.clamp(Math.round(this.tGoal), 0, N - 1);
    if (f !== this.focused) { this.focused = f; if (this.opts.onFocus) this.opts.onFocus(f + 1); }
  }
  onDrag(dx) {
    const w = this.stage.size.w;
    this.tGoal = THREE.MathUtils.clamp(this.tGoal - dx / (w * 0.32), -0.35, N - 0.65);
    this.dragging = true;
  }
  onDragEnd() { this.dragging = false; this.tGoal = THREE.MathUtils.clamp(Math.round(this.tGoal), 0, N - 1); this._checkFocus(); }
  onWheel(dy, e) {
    if (e && Math.abs(e.deltaX) > Math.abs(dy)) { this.onDrag(-e.deltaX * 0.6); clearTimeout(this._wt); this._wt = setTimeout(() => this.onDragEnd(), 180); return; }
    this.zGoal = THREE.MathUtils.clamp(this.zGoal + dy * 0.0011, 0, 1);
  }
  onPinch(scale) { this.zGoal = THREE.MathUtils.clamp(this.zGoal - (scale - 1) * 1.6, 0, 1); }
  onResize() {
    this.dist = THREE.MathUtils.clamp(this.stage.fitDistance(4.1, 3.7), 9, 36);
    this.farDist = THREE.MathUtils.clamp(this.stage.fitDistance(20, 14), 46, 130);
  }
  onQuality(Q) { this.motes.geometry.setDrawRange(0, Math.round(700 * Q.particles)); this.motes.material.uniforms.uPR.value = this.stage.renderer.getPixelRatio(); }
  _orbTip(i) {
    if (i === null || i === undefined) { this.tip.hidden = true; return; }
    const id = this.orbIds[i], s = ctx().SK[id], st = stateOf(id);
    const m = new THREE.Matrix4(); this.orbs.getMatrixAt(i, m);
    this.tipObj.position.setFromMatrixPosition(m);
    this.tip.off.set(0, 0.35, 0);
    this.tip.el.innerHTML = `<b>${escHtml(s.t)}</b><span class="st-${st}">${{ gris: 'Non découvert', bleu: 'En apprentissage', vert: 'Maîtrisée', orange: 'À réviser' }[st]}</span>`;
    this.tip.hidden = false;
  }

  update(dt, tReal) {
    const reduced = this.stage.reduced;
    // Mouvement réduit : l'ambiance (tourbillons, couronne, particules, flottement) se fige ; la navigation reste instantanée.
    const t = reduced ? 12 : tReal;
    const k = reduced ? 1000 : 1;
    this.t = damp(this.t, this.tGoal, 4.2 * k, dt || 1);
    this.z = damp(this.z, this.zGoal, 3.6 * k, dt || 1);
    if (!this.dragging && dt) this._checkFocus();
    if (this.zGoal > 0.85 && !reduced) this.spin += dt * 0.06; else this.spin = damp(this.spin, 0, 2, dt || 1);
    // Pose « portail » : devant la porte, un peu au-dessus. Pose « vue d'ensemble » : loin, toute la tour.
    const s = this.t, a = angleOf(s), ca = Math.cos(a), sa = Math.sin(a);
    const yb = Y0 + s * DY;
    const door = new THREE.Vector3(ca * RT, yb + 2.0, sa * RT);
    const camF = door.clone().add(new THREE.Vector3(ca * this.dist, 1.35, sa * this.dist));
    const tgtF = door.clone().add(new THREE.Vector3(0, 0.95, 0));
    const ao = a + this.spin, far = this.farDist || 60;
    const camO = new THREE.Vector3(Math.cos(ao) * far, 17 + far * 0.16, Math.sin(ao) * far);
    const tgtO = new THREE.Vector3(0, 16.5, 0);
    const z = smooth(THREE.MathUtils.clamp(this.z, 0, 1));
    const cam = this.stage.camera;
    cam.position.lerpVectors(camF, camO, z);
    this.target.lerpVectors(tgtF, tgtO, z);
    cam.lookAt(this.target);
    // Animations d'ambiance
    for (const P of this.portals) {
      P.hover = damp(P.hover, P.hoverGoal, 10, dt || 1);
      P.memMat.uniforms.uTime.value = t;
      P.memMat.uniforms.uHover.value = P.hover;
      const pulse = P.state === 2 ? 0.25 * Math.sin(t * 1.6 + P.k) : 0;
      setNeon(P.trimMat, P.trimMat.userData.base, (P.baseTrim || 1) * (1 + P.hover * 0.6) + pulse);
      if (P.icon.visible) { P.icon.position.y = 1.6 + Math.sin(t * 1.3 + P.k) * 0.06; P.icon.material.opacity = 0.85 + Math.sin(t * 7 + P.k * 3) * 0.06; }
    }
    this.railMat.uniforms.uTime.value = t;
    this.railMat.uniforms.uProgress.value = damp(this.railMat.uniforms.uProgress.value, this.railGoal, 2, dt || 1);
    this.floor.material.uniforms.uTime.value = t;
    this.motes.material.uniforms.uTime.value = t;
    this.markerBeam.material.uniforms.uTime.value = t;
    this.markerRing.rotation.z = t * 0.4;
    this.markerRing.scale.setScalar(1 + Math.sin(t * 2) * 0.04);
    this.crown.rotation.y = t * 0.05;
    this.rings.forEach((r, i) => { r.rotation.z = t * (0.12 + i * 0.015) * (i % 2 ? -1 : 1); r.position.y = i * 0.72 + Math.sin(t * 0.8 + i) * 0.05; });
    if (this.celebrate > 0) {
      this.celebrate -= dt;
      const n = this.focused, r = this.rings[n];
      if (r) { const f = Math.max(0, this.celebrate) / 3.2; r.scale.setScalar(1 + Math.sin(f * Math.PI) * 0.35); }
    }
    // Archi se place à droite du portail sélectionné et regarde la caméra.
    const P = this.portals[THREE.MathUtils.clamp(Math.round(this.t), 0, N - 1)];
    const goal = new THREE.Vector3(2.55, 1.15 + Math.sin(t * 1.4) * 0.12, 1.9).applyMatrix4(P.g.matrixWorld);
    if (!this.archiInit || !dt) { this.archiPos.copy(goal); this.archiInit = true; }
    else this.archiPos.set(damp(this.archiPos.x, goal.x, 3, dt), damp(this.archiPos.y, goal.y, 3, dt), damp(this.archiPos.z, goal.z, 3, dt));
    this.archi.position.copy(this.archiPos);
    this.archi.lookAt(cam.position.x, this.archi.position.y, cam.position.z);
    if (this.archiColor !== P.n) { this.archiColor = P.n; this.archi.userData.setColor(ctx().C.worlds[P.n - 1].color); }
    this.archi.userData.update(t);
  }

  dispose() { this.env.dispose(); }
}

function escHtml(s) { return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
