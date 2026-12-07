/* Scène 3D du labo neuronal : une table holographique.
   - La surface montre la prédiction du réseau en tout point : hauteur et couleur = probabilité de défaut.
   - Chaque pièce flotte à la hauteur de sa vraie étiquette (en haut : défectueuse, en bas : conforme) :
     un bon modèle fait passer la surface au-dessus des pièces conformes et en dessous des défectueuses.
   - La ligne blanche est la frontière de décision (probabilité 50 %), calculée par « marching squares ».
   - Derrière la table, le schéma du réseau : la couleur des liaisons suit le signe des poids, leur éclat leur force. */
import { THREE, neon, metal, noPick, labRoom, archi, damp } from '../world/kit.js';

const PINK = '#ec4899', CYAN = '#22d3ee';
const N = 48, S = 3.4, Y0 = 1.35, H = 2.4;
const toX = (u) => u * S, toZ = (v) => -v * S;

export function build(stage) {
  const { scene, floor, env } = labRoom(stage, PINK, { strip: '#a855f7' });
  const ctl = { scene, labels: [], picks: [], views: {}, fx: [] };
  const light = new THREE.PointLight('#f9a8d4', 60, 18, 2); light.position.set(0, 7, 2); scene.add(light);

  /* ---------- La table ---------- */
  const table = new THREE.Mesh(new THREE.CylinderGeometry(5.3, 5.7, 1, 64), metal('#0e1336', { roughness: 0.35 }));
  table.position.y = 0.5; noPick(table); scene.add(table);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(5.32, 0.05, 8, 128), neon(PINK, 1.8)); rim.rotation.x = Math.PI / 2; rim.position.y = 1.01; noPick(rim); scene.add(rim);
  const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2 * S, H, 2 * S)), new THREE.LineBasicMaterial({ color: '#6d7fd6', transparent: true, opacity: 0.45 }));
  frame.position.y = Y0 + H / 2; noPick(frame); scene.add(frame);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, H, 8), neon('#e2e8f0', 1)); post.position.set(-S, Y0 + H / 2, S); noPick(post); scene.add(post);

  /* ---------- La surface de décision ---------- */
  const n1 = N + 1, pos = new Float32Array(n1 * n1 * 3), col = new Float32Array(n1 * n1 * 3), idx = [];
  for (let j = 0; j < n1; j++) for (let i = 0; i < n1; i++) { const k = (j * n1 + i) * 3; pos[k] = toX(-1 + (2 * i) / N); pos[k + 1] = Y0; pos[k + 2] = toZ(-1 + (2 * j) / N); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * n1 + i, b = a + 1, c = a + n1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  sg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  sg.setIndex(idx);
  const surf = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false }));
  const wire = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: 0.08, depthWrite: false }));
  [surf, wire].forEach(noPick);
  scene.add(surf, wire);
  const vals = new Float32Array(n1 * n1);
  const cA = new THREE.Color(CYAN), cB = new THREE.Color(PINK), tmpC = new THREE.Color();
  // Frontière à 50 % : segments recalculés à chaque mise à jour
  const maxSeg = N * N * 2;
  const bPos = new Float32Array(maxSeg * 2 * 3);
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bPos, 3)); bg.setDrawRange(0, 0);
  const border = new THREE.LineSegments(bg, new THREE.LineBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(2.2) }));
  const shadowB = new THREE.LineSegments(bg, new THREE.LineBasicMaterial({ color: new THREE.Color('#fde68a').multiplyScalar(1.4), transparent: true, opacity: 0.7 }));
  border.position.y = 0; shadowB.position.y = -(Y0 + H * 0.5) + 1.04; // la même frontière, projetée sur la table
  [border, shadowB].forEach((o) => { noPick(o); o.frustumCulled = false; });
  scene.add(border, shadowB);

  /* ---------- Les pièces ---------- */
  const MAXP = 200;
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), MAXP);
  dots.count = 0; noPick(dots); scene.add(dots);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pv = new THREE.Vector3();

  /* ---------- Le schéma du réseau ---------- */
  const net = new THREE.Group(); net.position.set(0, 0, -7.2); scene.add(net);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 5.6), new THREE.MeshStandardMaterial({ color: '#0a0f2c', metalness: 0.3, roughness: 0.4, transparent: true, opacity: 0.85 }));
  panel.position.set(0, 3.6, -0.1); noPick(panel); net.add(panel);
  const pframe = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(9.5, 5.6)), new THREE.LineBasicMaterial({ color: new THREE.Color('#a855f7').multiplyScalar(1.6) }));
  pframe.position.copy(panel.position); noPick(pframe); net.add(pframe);
  let netState = { h: -1, nodes: null, edges: null, labels: [] };
  const nodeMat = { in: neon(CYAN, 1.8), hid: neon('#a855f7', 1.8), out: neon(PINK, 2) };
  const layout = (h) => {
    const ins = [[-3.4, 4.6], [-3.4, 2.6]].map(([x, y]) => new THREE.Vector3(x, y, 0));
    const hid = Array.from({ length: h }, (_, j) => new THREE.Vector3(0, h === 1 ? 3.6 : 1.4 + (4.4 * j) / (h - 1), 0));
    return { ins, hid, out: new THREE.Vector3(3.4, 3.6, 0) };
  };
  const buildNet = (h) => {
    if (netState.nodes) { net.remove(netState.nodes, netState.edges); netState.edges.geometry.dispose(); netState.nodes.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); netState.labels.forEach((L) => { const i = ctl.labels.indexOf(L); if (i >= 0) ctl.labels.splice(i, 1); L.el.remove(); }); }
    const L = layout(h), nodes = new THREE.Group();
    const ball = (p, mat) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 12), mat); m.position.copy(p); noPick(m); nodes.add(m); };
    L.ins.forEach((p) => ball(p, nodeMat.in)); L.hid.forEach((p) => ball(p, nodeMat.hid)); ball(L.out, nodeMat.out);
    const pairs = h ? [...L.ins.flatMap((a) => L.hid.map((b) => [a, b])), ...L.hid.map((a) => [a, L.out])] : L.ins.map((a) => [a, L.out]);
    const ep = new Float32Array(pairs.length * 6), ec = new Float32Array(pairs.length * 6);
    pairs.forEach(([a, b], k) => { ep.set([a.x, a.y, a.z, b.x, b.y, b.z], k * 6); });
    const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(ep, 3)); eg.setAttribute('color', new THREE.BufferAttribute(ec, 3));
    const edges = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ vertexColors: true })); noPick(edges);
    net.add(nodes, edges);
    const labels = [
      stage.label(ctl, net, '<span class="w3d-tag3" style="--c:#22d3ee">température</span>', { offset: [L.ins[0].x - 1.25, L.ins[0].y, 0], far: 30, anchor: 'center' }),
      stage.label(ctl, net, '<span class="w3d-tag3" style="--c:#22d3ee">vibration</span>', { offset: [L.ins[1].x - 1.15, L.ins[1].y, 0], far: 30, anchor: 'center' }),
      stage.label(ctl, net, '<span class="w3d-tag3" style="--c:#ec4899">P(défaut)</span>', { offset: [L.out.x + 1.2, L.out.y, 0], far: 30, anchor: 'center' }),
      stage.label(ctl, net, `<span class="w3d-tag3" style="--c:#a855f7">${h ? `couche cachée : ${h} neurone${h > 1 ? 's' : ''}` : 'pas de couche cachée'}</span>`, { offset: [0, 6.0, 0], far: 30, anchor: 'center' }),
    ];
    netState = { h, nodes, edges, labels };
  };
  const wcol = (w, out, k) => { const s = Math.min(1, Math.abs(w) / 3) * 1.8 + 0.08; tmpC.set(w >= 0 ? CYAN : PINK).multiplyScalar(s); out[k] = tmpC.r; out[k + 1] = tmpC.g; out[k + 2] = tmpC.b; out[k + 3] = tmpC.r; out[k + 4] = tmpC.g; out[k + 5] = tmpC.b; };

  stage.label(ctl, scene, '<span class="w3d-tag3">température →</span>', { offset: [S + 0.3, Y0, S + 0.6], far: 30, anchor: 'center' });
  stage.label(ctl, scene, '<span class="w3d-tag3">vibration →</span>', { offset: [-S - 0.9, Y0, -S + 0.4], far: 30, anchor: 'center' });
  stage.label(ctl, scene, '<span class="w3d-tag3" style="--c:#ec4899">défectueuse</span>', { offset: [-S, Y0 + H + 0.25, S], far: 30 });
  stage.label(ctl, scene, '<span class="w3d-tag3" style="--c:#22d3ee">conforme</span>', { offset: [-S - 0.2, Y0 - 0.1, S + 0.45], far: 30, anchor: 'top' });

  const view = {
    setModel(model, data) {
      // Surface et couleurs
      for (let j = 0; j < n1; j++) for (let i = 0; i < n1; i++) {
        const v = j * n1 + i, p = model.forward([-1 + (2 * i) / N, -1 + (2 * j) / N]);
        vals[v] = p;
        pos[v * 3 + 1] = Y0 + p * H;
        tmpC.copy(cA).lerp(cB, p).multiplyScalar(0.55 + Math.abs(p - 0.5) * 0.9);
        col[v * 3] = tmpC.r; col[v * 3 + 1] = tmpC.g; col[v * 3 + 2] = tmpC.b;
      }
      sg.attributes.position.needsUpdate = true; sg.attributes.color.needsUpdate = true; sg.computeBoundingSphere();
      // Frontière : sur chaque case, on relie les points où la probabilité croise 0,5
      let n = 0;
      const yb = Y0 + H * 0.5, P = [];
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
        P.length = 0;
        for (let e = 0; e < 4; e++) {
          const [ia, ja] = c[e], [ib, jb] = c[(e + 1) % 4], va = vals[ja * n1 + ia] - 0.5, vb = vals[jb * n1 + ib] - 0.5;
          if ((va < 0) !== (vb < 0)) { const t = va / (va - vb); P.push(ia + (ib - ia) * t, ja + (jb - ja) * t); }
        }
        for (let s = 0; s + 3 < P.length && n < maxSeg; s += 4) {
          bPos.set([toX(-1 + (2 * P[s]) / N), yb, toZ(-1 + (2 * P[s + 1]) / N), toX(-1 + (2 * P[s + 2]) / N), yb, toZ(-1 + (2 * P[s + 3]) / N)], n * 6);
          n++;
        }
      }
      bg.setDrawRange(0, n * 2); bg.attributes.position.needsUpdate = true;
      // Pièces
      if (data) {
        dots.count = Math.min(MAXP, data.length);
        for (let k = 0; k < dots.count; k++) {
          const d = data[k], ok = (model.forward(d.x) >= 0.5) === (d.y === 1);
          pv.set(toX(d.x[0]), Y0 + d.y * H, toZ(d.x[1]));
          sc.setScalar(ok ? 1 : 1.3); // pièce mal classée : un peu plus grosse, teinte ambre
          m4.compose(pv, q, sc); dots.setMatrixAt(k, m4);
          dots.setColorAt(k, tmpC.set(ok ? (d.y ? PINK : CYAN) : '#fbbf24').multiplyScalar(ok ? 1.15 : 1.25));
        }
        dots.instanceMatrix.needsUpdate = true; if (dots.instanceColor) dots.instanceColor.needsUpdate = true;
      }
    },
    setNet(model) {
      if (netState.h !== model.h) buildNet(model.h);
      const ec = netState.edges.geometry.attributes.color.array;
      let k = 0;
      if (!model.h) { wcol(model.w[0], ec, 0); wcol(model.w[1], ec, 6); }
      else {
        for (let a = 0; a < 2; a++) for (let j = 0; j < model.h; j++) { wcol(model.W1[j][a], ec, k); k += 6; }
        for (let j = 0; j < model.h; j++) { wcol(model.W2[j], ec, k); k += 6; }
      }
      netState.edges.geometry.attributes.color.needsUpdate = true;
    },
    cheer() { ctl.burst(); },
  };
  for (const id of ['n-neurone', 'n-train', 'n-deep']) ctl.views[id] = view;

  const bot = archi(PINK); bot.scale.setScalar(0.85); scene.add(bot);
  ctl.burst = () => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.45, 48), neon('#22c55e', 2.5, { transparent: true, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 1.06; noPick(ring); scene.add(ring);
    ring.material.opacity = 0.8; ctl.fx.push({ o: ring, t: 0, dur: 1 }); spin = 1.2;
  };
  let spin = 0;

  /* ---------- Caméra ---------- */
  const rig = { yaw: 0, yawG: 0, elev: 0.55, elevG: 0.55, zoom: 1, zoomG: 1, d: 12, tz: 0, tzG: 0, ty: 2.5, tyG: 2.5 };
  ctl.focus = (id) => { rig.yawG = id === 'n-deep' ? -0.35 : 0; rig.tzG = id === 'n-deep' ? -2.6 : 0; rig.tyG = id === 'n-deep' ? 3.1 : 2.5; rig.elevG = id === 'n-deep' ? 0.42 : 0.55; rig.zoomG = 1; };
  ctl.cheer = () => ctl.burst();
  ctl.onResize = () => { rig.d = THREE.MathUtils.clamp(stage.fitDistance(3.6, 5.2), 8, 28); };
  ctl.onDrag = (dx, dy) => { rig.yawG = THREE.MathUtils.clamp(rig.yawG - dx * 0.005, -1.2, 1.2); rig.elevG = THREE.MathUtils.clamp(rig.elevG + dy * 0.004, 0.1, 1.3); };
  ctl.onWheel = (dy) => { rig.zoomG = THREE.MathUtils.clamp(rig.zoomG + dy * 0.0012, 0.55, 1.6); };
  ctl.onPinch = (s) => { rig.zoomG = THREE.MathUtils.clamp(rig.zoomG / s, 0.55, 1.6); };
  const tgt = new THREE.Vector3();
  ctl.update = (dt, tReal) => {
    const k = stage.reduced ? 1000 : 1, d1 = dt || 1, t = stage.reduced ? 12 : tReal;
    for (const key of ['yaw', 'elev', 'zoom', 'tz', 'ty']) rig[key] = damp(rig[key], rig[key + 'G'], 4.5 * k, d1);
    const dist = rig.d * rig.zoom;
    tgt.set(0, rig.ty, rig.tz);
    const cam = stage.camera;
    cam.position.set(Math.sin(rig.yaw) * dist, rig.ty + dist * rig.elev, rig.tz + Math.cos(rig.yaw) * dist);
    cam.lookAt(tgt);
    floor.material.uniforms.uTime.value = t;
    bot.position.set(6.2, 2.4 + Math.sin(t * 1.4) * 0.12 + (spin > 0 ? Math.sin(spin * 8) * 0.25 : 0), 1.8);
    bot.lookAt(cam.position.x, bot.position.y, cam.position.z);
    if (spin > 0) { spin -= dt; bot.rotation.y += (1.2 - spin) * Math.PI * 2; }
    bot.userData.update(t);
    for (let i = ctl.fx.length - 1; i >= 0; i--) {
      const f = ctl.fx[i]; f.t += dt / f.dur;
      f.o.scale.setScalar(1 + f.t * 9); f.o.material.opacity = 0.8 * Math.max(0, 1 - f.t);
      if (f.t >= 1) { scene.remove(f.o); f.o.geometry.dispose(); f.o.material.dispose(); ctl.fx.splice(i, 1); }
    }
  };
  ctl.dispose = () => { env.dispose(); };
  return ctl;
}
