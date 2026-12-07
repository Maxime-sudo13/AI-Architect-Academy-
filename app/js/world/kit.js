/* Boîte à outils 3D partagée : matériaux, shaders, textures dessinées en Canvas, ciel, particules,
   Archi en 3D, chemins animés et libération de la mémoire GPU.
   Tout est généré par le code : aucun modèle ni image à télécharger, la 3D tient en quelques Ko. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export { THREE };
export const STATE_COLORS = { gris: '#64748b', bleu: '#3b82f6', vert: '#22c55e', orange: '#f59e0b' };
export const color = (c) => new THREE.Color(c);
export const damp = (cur, goal, lambda, dt) => THREE.MathUtils.damp(cur, goal, lambda, dt);
export const smooth = (x) => x * x * (3 - 2 * x);

/* ---------- Matériaux ---------- */
/** Néon : couleur au-delà de 1 pour que le flou lumineux (bloom) la fasse rayonner. */
export function neon(c, intensity = 2, extra = {}) {
  const m = new THREE.MeshBasicMaterial(Object.assign({ color: color(c).multiplyScalar(intensity), toneMapped: true }, extra));
  m.userData.base = color(c);
  return m;
}
export function setNeon(m, c, intensity) { m.color.copy(color(c)).multiplyScalar(intensity); }
export function metal(c = '#0c1433', o = {}) {
  return new THREE.MeshStandardMaterial({ color: c, metalness: o.metalness ?? 0.7, roughness: o.roughness ?? 0.38, emissive: o.emissive || '#000000', emissiveIntensity: o.emissiveIntensity ?? 1, transparent: !!o.opacity && o.opacity < 1, opacity: o.opacity ?? 1, envMapIntensity: o.env ?? 1 });
}
export function glass(c = '#1b2a6b', opacity = 0.35) {
  return new THREE.MeshStandardMaterial({ color: c, metalness: 0.2, roughness: 0.1, transparent: true, opacity, depthWrite: false });
}

/* ---------- Halo lumineux (sprite additif) ---------- */
let glowTex = null;
export function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.22, 'rgba(255,255,255,.55)'); gr.addColorStop(0.55, 'rgba(255,255,255,.13)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  glowTex.userData.shared = true;
  return glowTex;
}
export function glow(c, size = 1, opacity = 0.8) {
  const m = new THREE.SpriteMaterial({ map: glowTexture(), color: c, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
  const s = new THREE.Sprite(m);
  s.scale.set(size, size, 1);
  noPick(s);
  return s;
}
export function noPick(o) { o.raycast = () => {}; return o; }
/** Zone de clic invisible, un peu plus grande que l'objet : les petites pièces deviennent faciles à toucher. */
export function pickProxy(obj, pad = 0.25) {
  obj.updateMatrixWorld(true);
  const inv = obj.matrixWorld.clone().invert(), box = new THREE.Box3(), b = new THREE.Box3();
  obj.traverse((o) => { if (o.isMesh && o.geometry && o.visible) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(inv); box.union(b); } });
  if (box.isEmpty()) return null;
  const size = box.getSize(new THREE.Vector3()).addScalar(pad * 2), c = box.getCenter(new THREE.Vector3());
  const proxy = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), new THREE.MeshBasicMaterial());
  proxy.position.copy(c); proxy.visible = false; // invisible mais touché par le rayon (Three.js ne filtre pas la visibilité)
  obj.add(proxy);
  return proxy;
}

/* ---------- Icônes : on redessine en Canvas les symboles SVG de index.html (pas d'image, pas de réseau) ---------- */
function drawNode(g, el, st) {
  const tag = el.tagName.toLowerCase();
  const s = Object.assign({}, st);
  if (el.getAttribute('fill')) s.fill = el.getAttribute('fill');
  if (el.getAttribute('stroke')) s.stroke = el.getAttribute('stroke');
  if (el.getAttribute('stroke-width')) s.lw = Number(el.getAttribute('stroke-width'));
  const paint = (path) => {
    const fill = s.fill === 'currentColor' ? s.color : s.fill;
    if (fill && fill !== 'none') { g.fillStyle = fill; g.fill(path); }
    const stroke = s.stroke === 'currentColor' ? s.color : s.stroke;
    if (stroke && stroke !== 'none') { g.strokeStyle = stroke; g.lineWidth = s.lw; g.stroke(path); }
  };
  const n = (a) => Number(el.getAttribute(a) || 0);
  if (tag === 'g') { for (const ch of el.children) drawNode(g, ch, s); return; }
  const p = new Path2D();
  if (tag === 'path') p.addPath(new Path2D(el.getAttribute('d') || ''));
  else if (tag === 'rect') { const rx = n('rx'); if (p.roundRect) p.roundRect(n('x'), n('y'), n('width'), n('height'), rx); else p.rect(n('x'), n('y'), n('width'), n('height')); }
  else if (tag === 'circle') p.arc(n('cx'), n('cy'), n('r'), 0, Math.PI * 2);
  else if (tag === 'line') { p.moveTo(n('x1'), n('y1')); p.lineTo(n('x2'), n('y2')); }
  else return;
  paint(p);
}
const iconCache = new Map();
/** Texture d'un symbole (#w1…#w9, #robot, #i-lock…) dans la couleur voulue, mise en cache. */
export function iconTexture(id, c = '#ffffff', size = 256, lw = 2.4) {
  const key = `${id}|${c}|${size}|${lw}`;
  if (iconCache.has(key)) return iconCache.get(key);
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const g = cv.getContext('2d');
  const sym = document.getElementById(id);
  if (sym) {
    const vb = (sym.getAttribute('viewBox') || '0 0 48 48').split(/[\s,]+/).map(Number);
    const k = (size * 0.84) / Math.max(vb[2], vb[3]);
    g.translate(size * 0.08, size * 0.08); g.scale(k, k); g.translate(-vb[0], -vb[1]);
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const ch of sym.children) drawNode(g, ch, { color: c, fill: 'none', stroke: 'currentColor', lw });
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData.shared = true;
  iconCache.set(key, tex);
  return tex;
}
/** Hologramme plat qui fait toujours face à la caméra. */
export function holoIcon(id, c, size = 1, intensity = 1.6) {
  const m = new THREE.SpriteMaterial({ map: iconTexture(id, '#ffffff'), color: color(c).multiplyScalar(intensity), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const s = new THREE.Sprite(m);
  s.scale.set(size, size, 1);
  return s;
}

/* ---------- Shaders ---------- */
const NOISE = `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a * noise(p); p *= 2.03; a *= .5; } return v; }`;
const OUT = `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`;

/** Sol quadrillé qui s'efface au loin, avec des anneaux lents autour du centre. */
export function gridMaterial(c = '#22d3ee', radius = 60, o = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: color(c) }, uBase: { value: color(o.base || '#040713') }, uTime: { value: 0 }, uRadius: { value: radius }, uMinor: { value: o.minor || 2 }, uMajor: { value: o.major || 10 }, uRing: { value: o.ring ?? 1 } },
    vertexShader: `varying vec3 vPos; void main(){ vec4 wp = modelMatrix * vec4(position, 1.); vPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform vec3 uColor; uniform vec3 uBase; uniform float uTime; uniform float uRadius; uniform float uMinor; uniform float uMajor; uniform float uRing; varying vec3 vPos;
      float grid(vec2 p, float s){ vec2 q = p / s; vec2 g = abs(fract(q - .5) - .5) / max(fwidth(q), vec2(1e-4)); return 1. - min(min(g.x, g.y), 1.); }
      void main(){
        float r = length(vPos.xz);
        float fade = 1. - smoothstep(uRadius * .3, uRadius, r);
        float minor = grid(vPos.xz, uMinor), major = grid(vPos.xz, uMajor);
        float q = r / 7. - uTime * .03; float ring = (1. - min(abs(fract(q) - .5) / max(fwidth(q), 1e-4) / 1.5, 1.)) * uRing;
        vec3 c = uBase + uColor * (minor * .10 + major * .32 + ring * .22) * fade;
        c += uColor * .16 * exp(-r * r / 160.);
        gl_FragColor = vec4(c, 1.);${OUT}
      }`,
  });
}

/** Membrane d'un portail : énergie tourbillonnante (ouvert), barrière hexagonale (verrouillé), éclat doré en plus (conquis). */
export function portalMaterial(c) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: color(c) }, uState: { value: 0 }, uHover: { value: 0 }, uCenter: { value: new THREE.Vector2(0, 1.5) } },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float uTime; uniform vec3 uColor; uniform float uState; uniform float uHover; uniform vec2 uCenter; varying vec2 vP;${NOISE}
      float hexDist(vec2 p){ p = abs(p); return max(dot(p, normalize(vec2(1., 1.732))), p.x); }
      void main(){
        vec2 p = vP - uCenter; float r = length(p); float a = atan(p.y, p.x + 1e-5);
        float sw = fbm(vec2(a * 1.6 + uTime * .3 + r * 1.7, r * 2.4 - uTime * .7));
        float core = 1. - smoothstep(0., 1.7, r);
        vec3 open = uColor * (.04 + .62 * sw * sw) * (.22 + core * .4) + uColor * .16 * smoothstep(.95, 1.25, r);
        vec2 hv = vP * 3.4; vec2 rr = vec2(1., 1.732); vec2 h = rr * .5;
        vec2 ga = mod(hv, rr) - h; vec2 gb = mod(hv - h, rr) - h; vec2 gv = dot(ga, ga) < dot(gb, gb) ? ga : gb;
        float edge = 1. - smoothstep(.02, .07, .5 - hexDist(gv));
        float scan = 1. - smoothstep(0., .18, abs(fract(vP.y * .22 - uTime * .12) - .5));
        vec3 locked = uColor * .05 + vec3(.32, .38, .62) * edge * (.18 + scan * .5);
        vec3 c = uState > .5 ? open : locked;
        if (uState > 1.5) c += mix(uColor, vec3(1., .86, .45), .4) * .3 * core;
        c *= 1. + uHover * .7;
        float alpha = uState > .5 ? .88 : .62 + scan * .2;
        gl_FragColor = vec4(c, alpha);${OUT}
      }`,
  });
}

/** Flux d'énergie le long d'un tube (uv.x = position le long du tube) : allumé jusqu'à uProgress. */
export function flowMaterial(c, o = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: color(c) }, uProgress: { value: o.progress ?? 1 }, uOn: { value: o.on ?? 1.7 }, uOff: { value: o.off ?? 0.12 }, uDensity: { value: o.density || 24 }, uSpeed: { value: o.speed || 0.8 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float uTime; uniform vec3 uColor; uniform float uProgress; uniform float uOn; uniform float uOff; uniform float uDensity; uniform float uSpeed; varying vec2 vUv;
      void main(){
        float lit = 1. - smoothstep(uProgress - .004, uProgress + .004, vUv.x);
        float pulse = pow(fract(vUv.x * uDensity - uTime * uSpeed), 10.);
        vec3 c = uColor * mix(uOff, uOn + pulse * 2.4, lit);
        gl_FragColor = vec4(c, 1.);${OUT}
      }`,
  });
}

/** Ciel : dégradé nuit, voile violet à l'horizon, étoiles. */
export function sky(top = '#02030c', mid = '#0a1240', glowC = '#3b1d6e') {
  const g = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uTop: { value: color(top) }, uMid: { value: color(mid) }, uGlow: { value: color(glowC) } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uGlow; varying vec3 vDir;
      void main(){ float h = vDir.y; vec3 c = mix(uMid, uTop, smoothstep(-.05, .55, h)); c += uGlow * .55 * exp(-abs(h - .02) * 9.); gl_FragColor = vec4(c, 1.);${OUT} }`,
  }));
  noPick(dome);
  g.add(dome);
  const n = 900, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = Math.random() * Math.PI * 2, v = Math.acos(1 - Math.random() * 0.9), r = 380;
    pos[i * 3] = r * Math.sin(v) * Math.cos(u); pos[i * 3 + 1] = r * Math.cos(v); pos[i * 3 + 2] = r * Math.sin(v) * Math.sin(u);
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#c7d2fe', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.75, depthWrite: false, fog: false }));
  noPick(stars);
  g.add(stars);
  return g;
}

/** Poussière de données qui monte lentement autour d'un volume cylindrique. */
export function motes(count, { r0 = 4, r1 = 18, h = 30, c = '#7dd3fc', size = 0.16 } = {}) {
  const pos = new Float32Array(count * 3), seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, r = r0 + Math.random() * (r1 - r0);
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = Math.random() * h; pos[i * 3 + 2] = Math.sin(a) * r; seed[i] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uH: { value: h }, uColor: { value: color(c) }, uSize: { value: size }, uPR: { value: 1 } },
    vertexShader: `attribute float aSeed; uniform float uTime; uniform float uH; uniform float uSize; uniform float uPR; varying float vA;
      void main(){ vec3 p = position; p.y = mod(p.y + uTime * (.35 + aSeed * .9), uH); p.x += sin(uTime * .3 + aSeed * 40.) * .4;
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * uPR * 420. / max(.5, -mv.z); vA = smoothstep(0., 2., p.y) * (1. - smoothstep(uH - 4., uH, p.y)) * (.45 + aSeed * .55); }`,
    fragmentShader: `uniform vec3 uColor; varying float vA; void main(){ float d = length(gl_PointCoord - .5); float a = (1. - smoothstep(0., .5, d)) * vA; gl_FragColor = vec4(uColor * 1.6, a);${OUT} }`,
  });
  const pts = new THREE.Points(g, m);
  noPick(pts);
  pts.frustumCulled = false;
  return pts;
}

/* ---------- Textures procédurales ---------- */
export function circuitTexture(c = '#22d3ee', size = 512, seed = 7) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const g = cv.getContext('2d');
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.fillStyle = '#000'; g.fillRect(0, 0, size, size);
  g.strokeStyle = c; g.lineCap = 'round';
  for (let i = 0; i < 70; i++) {
    let x = Math.floor(rnd() * 32) * (size / 32), y = Math.floor(rnd() * 32) * (size / 32);
    g.globalAlpha = 0.25 + rnd() * 0.5; g.lineWidth = rnd() < 0.2 ? 3 : 1.5;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { if (rnd() < 0.5) x += (rnd() - 0.5) * size * 0.4; else y += (rnd() - 0.5) * size * 0.4; g.lineTo(x, y); }
    g.stroke();
    g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fillStyle = c; g.fill();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function windowsTexture(seed = 3) {
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128;
  const g = cv.getContext('2d');
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.fillStyle = '#000'; g.fillRect(0, 0, 64, 128);
  for (let y = 4; y < 124; y += 6) for (let x = 4; x < 60; x += 7) if (rnd() < 0.32) { g.fillStyle = `rgba(255,255,255,${0.35 + rnd() * 0.65})`; g.fillRect(x, y, 4, 3); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.userData.shared = true;
  return t;
}

/* ---------- Chemins animés (paquets de données) ---------- */
export class Polyline {
  constructor(points) {
    this.p = points.map((v) => (v.isVector3 ? v.clone() : new THREE.Vector3(...v)));
    this.len = [0];
    for (let i = 1; i < this.p.length; i++) this.len.push(this.len[i - 1] + this.p[i].distanceTo(this.p[i - 1]));
    this.total = this.len[this.len.length - 1] || 1;
  }
  at(u, out = new THREE.Vector3()) {
    const d = Math.min(1, Math.max(0, u)) * this.total;
    let i = 1; while (i < this.len.length - 1 && this.len[i] < d) i++;
    const a = this.len[i - 1], b = this.len[i];
    return out.copy(this.p[i - 1]).lerp(this.p[i], b > a ? (d - a) / (b - a) : 0);
  }
}
/** Un tube lumineux qui suit une polyligne (câble, bus de données). */
export function cable(points, c = '#22d3ee', radius = 0.045, intensity = 0.5) {
  const curve = new THREE.CatmullRomCurve3(points.map((v) => (v.isVector3 ? v : new THREE.Vector3(...v))), false, 'catmullrom', 0.05);
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(8, points.length * 10), radius, 6, false), neon(c, intensity));
  noPick(mesh);
  return mesh;
}

/* ---------- Archi, le robot mascotte, en 3D ---------- */
export function archi(c = '#22d3ee') {
  const g = new THREE.Group();
  const shell = metal('#0b1336', { metalness: 0.55, roughness: 0.32 });
  const screen = new THREE.MeshStandardMaterial({ color: '#03050f', metalness: 0.2, roughness: 0.15 });
  const lit = neon(c, 2.4);
  const soft = neon(c, 0.9);
  const head = new THREE.Mesh(new RoundedBoxGeometry(1, 0.78, 0.74, 4, 0.3), shell);
  head.position.y = 0.62;
  const face = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.5, 0.1, 3, 0.15), screen);
  face.position.set(0, 0.6, 0.34);
  const eyeG = new THREE.TorusGeometry(0.085, 0.024, 8, 18, Math.PI);
  const eyeL = new THREE.Mesh(eyeG, lit); eyeL.position.set(-0.16, 0.6, 0.4);
  const eyeR = new THREE.Mesh(eyeG, lit); eyeR.position.set(0.16, 0.6, 0.4);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 16, Math.PI), lit);
  mouth.rotation.z = Math.PI; mouth.position.set(0, 0.5, 0.4);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 8), shell); ant.position.y = 1.1;
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), lit); tip.position.y = 1.24;
  const earG = new RoundedBoxGeometry(0.1, 0.3, 0.22, 2, 0.04);
  const earL = new THREE.Mesh(earG, soft); earL.position.set(-0.55, 0.62, 0);
  const earR = new THREE.Mesh(earG, soft); earR.position.set(0.55, 0.62, 0);
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.42, 0.44, 3, 0.16), shell); body.position.y = 0.02;
  const core = new THREE.Mesh(new THREE.CircleGeometry(0.075, 20), lit); core.position.set(0, 0.03, 0.225);
  const armG = new THREE.CapsuleGeometry(0.05, 0.22, 4, 8);
  const armL = new THREE.Mesh(armG, shell); armL.position.set(-0.4, -0.02, 0); armL.rotation.z = -0.6;
  const armR = new THREE.Mesh(armG, shell); armR.position.set(0.4, -0.02, 0); armR.rotation.z = 0.6;
  const halo = glow(c, 1.6, 0.35); halo.position.y = -0.35;
  g.add(head, face, eyeL, eyeR, mouth, ant, tip, earL, earR, body, core, armL, armR, halo);
  g.userData = {
    eyes: [eyeL, eyeR], tip, armR,
    setColor(nc) { setNeon(lit, nc, 2.4); setNeon(soft, nc, 0.9); halo.material.color.set(nc); },
    update(t) {
      const blink = (t % 4.2) > 4.05 ? 0.15 : 1; // clignement des yeux toutes les 4 secondes
      eyeL.scale.y = eyeR.scale.y = blink;
      tip.scale.setScalar(1 + Math.max(0, Math.sin(t * 3)) * 0.35);
      armR.rotation.z = 0.6 + Math.sin(t * 2.2) * 0.12;
    },
  };
  return g;
}

/** Reflets doux pour les métaux, calculés une fois à partir d'une pièce virtuelle. À libérer avec .dispose(). */
export function envMap(renderer) {
  const pm = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment();
  const rt = pm.fromScene(room, 0.04);
  room.dispose(); pm.dispose();
  return rt;
}

/* ---------- Salle de laboratoire : sol quadrillé, mur circulaire, bandes lumineuses, anneau au plafond ---------- */
export function labRoom(stage, c, o = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#040613');
  scene.fog = new THREE.FogExp2('#050816', o.fog ?? 0.018);
  const env = envMap(stage.renderer);
  scene.environment = env.texture; scene.environmentIntensity = 0.35;
  scene.add(new THREE.HemisphereLight('#8ea2ff', '#05060f', 0.9));
  const key = new THREE.DirectionalLight('#e0e7ff', 1.4); key.position.set(6, 16, 8); scene.add(key);
  const r = o.radius || 24;
  const floor = new THREE.Mesh(new THREE.CircleGeometry(r, 96), gridMaterial(c, r, { minor: 1, major: 4, ring: 0.6 }));
  floor.rotation.x = -Math.PI / 2; noPick(floor); scene.add(floor);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 12, 72, 1, true), new THREE.MeshStandardMaterial({ color: '#070c24', metalness: 0.6, roughness: 0.5, side: THREE.BackSide }));
  wall.position.y = 6; noPick(wall); scene.add(wall);
  const strips = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 9, 0.14), neon(o.strip || '#3b82f6', 1.1), 36);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; m4.makeTranslation(Math.cos(a) * (r - 0.3), 5.2, Math.sin(a) * (r - 0.3)); strips.setMatrixAt(i, m4); }
  noPick(strips); scene.add(strips);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(r * 0.8, 0.08, 8, 160), neon(c, 1.6));
  halo.rotation.x = Math.PI / 2; halo.position.y = 11; noPick(halo); scene.add(halo);
  return { scene, floor, env };
}

/* ---------- Libérer la mémoire GPU d'une scène qu'on quitte ---------- */
export function disposeTree(root) {
  root.traverse((o) => {
    if (o.geometry && !o.isSprite && !(o.geometry.userData && o.geometry.userData.shared)) o.geometry.dispose(); // les sprites partagent une géométrie
    const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of mats) {
      if (m.userData && m.userData.shared) continue;
      for (const k of Object.keys(m)) { const v = m[k]; if (v && v.isTexture && !v.userData.shared) v.dispose(); }
      if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture && !u.value.userData.shared) u.value.dispose();
      m.dispose();
    }
  });
}
