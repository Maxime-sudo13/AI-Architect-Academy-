/* La scène 3D partagée : un seul moteur de rendu WebGL, une caméra, et la scène active
   (l'atrium ou un laboratoire). Elle gère :
   - la qualité (haute, moyenne, économe) et sa baisse automatique si l'appareil peine ;
   - la boucle d'animation, coupée dès que la 3D n'est pas au premier plan ;
   - les étiquettes HTML accrochées à des objets 3D (texte net, polices de l'interface) ;
   - le pointeur : survol, clic, glisser, molette, pincement ;
   - les marges (insets) occupées par les panneaux HTML, pour centrer la vue dans l'espace libre.

   Une scène (« contrôleur ») est un objet { scene, update(dt, t), labels: [], picks: [] }
   avec, au besoin : onDrag, onDragEnd, onWheel, onPinch, onEmptyClick, onResize, onQuality, onShow, onHide. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const QUALITY = {
  high: { dpr: 2, bloom: 0.62, msaa: 4, particles: 1 },
  medium: { dpr: 1.35, bloom: 0.55, msaa: 0, particles: 0.6 },
  low: { dpr: 1.25, bloom: 0, msaa: 0, particles: 0.35 },
};
const ORDER = ['high', 'medium', 'low'];

export class Stage {
  constructor(host, opts = {}) {
    this.host = host;
    this.opts = opts;
    this.reduced = !!opts.reduced;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'w3d-canvas';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.labelsEl = document.createElement('div');
    this.labelsEl.className = 'w3d-labels';
    this.fadeEl = document.createElement('div');
    this.fadeEl.className = 'w3d-fade';
    host.append(this.canvas, this.labelsEl, this.fadeEl);

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    this.renderer.setClearColor(0x050816, 1);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 700);
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.ctl = null;
    this.running = false;
    this.t = 0;
    this.last = 0;
    this.size = { w: 1, h: 1 };
    this.insets = { top: 0, right: 0, bottom: 0, left: 0 };
    this.hover = null;
    this.fps = { acc: 0, n: 0, warm: 2 };
    this.auto = !!opts.auto;
    this._v = new THREE.Vector3();
    this._n = new THREE.Vector3();
    this._c = new THREE.Vector3();
    this._tick = this._tick.bind(this);
    this.setQuality(opts.quality || 'high', true);
    this._bindPointer();
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
    this.resize();
  }

  /* ---------- Qualité ---------- */
  setQuality(q, init = false) {
    if (!QUALITY[q]) q = 'high';
    this.quality = q;
    this.Q = QUALITY[q];
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.Q.dpr));
    if (this.composer) { this.composer.renderTarget1.dispose(); this.composer.renderTarget2.dispose(); this.bloom.dispose(); this.composer = null; }
    if (this.Q.bloom) {
      const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: this.Q.msaa });
      this.composer = new EffectComposer(this.renderer, rt);
      this.renderPass = new RenderPass(new THREE.Scene(), this.camera);
      this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), this.Q.bloom, 0.45, 0.86);
      this.composer.addPass(this.renderPass);
      this.composer.addPass(this.bloom);
      this.composer.addPass(new OutputPass());
    }
    if (!init) { this.resize(); this.fps = { acc: 0, n: 0, warm: 2 }; }
    if (this.ctl && this.ctl.onQuality) this.ctl.onQuality(this.Q);
  }
  _watchFps(dt) {
    if (!this.auto || document.hidden) return;
    const f = this.fps;
    f.acc += dt; f.n++;
    if (f.acc < 2.5) return;
    const fps = f.n / f.acc;
    f.acc = 0; f.n = 0;
    if (f.warm > 0) { f.warm--; return; }
    if (fps < 36) {
      const next = ORDER[ORDER.indexOf(this.quality) + 1];
      if (next) { this.setQuality(next); if (this.opts.onQualityDrop) this.opts.onQualityDrop(next, Math.round(fps)); }
    }
  }

  /* ---------- Taille et marges ---------- */
  resize() {
    const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
    this.size = { w, h };
    this.renderer.setSize(w, h, false);
    if (this.composer) { this.composer.setPixelRatio(this.renderer.getPixelRatio()); this.composer.setSize(w, h); }
    this.camera.aspect = w / h;
    this._applyInsets();
    if (this.ctl && this.ctl.onResize) this.ctl.onResize(w, h);
    if (!this.running) this.renderOnce();
  }
  /** Zones de l'écran couvertes par l'interface HTML : la vue se recentre dans l'espace restant. */
  setInsets(ins) {
    this.insets = Object.assign({ top: 0, right: 0, bottom: 0, left: 0 }, ins || {});
    this._applyInsets();
    if (this.ctl && this.ctl.onResize) this.ctl.onResize(this.size.w, this.size.h);
    if (!this.running) this.renderOnce();
  }
  _applyInsets() {
    const { w, h } = this.size, i = this.insets;
    const cx = i.left + (w - i.left - i.right) / 2, cy = i.top + (h - i.top - i.bottom) / 2;
    const x = Math.round(w / 2 - cx), y = Math.round(h / 2 - cy);
    if (x || y) this.camera.setViewOffset(w, h, x, y, w, h); else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
  }
  /** Part de l'écran laissée libre par les panneaux, rapportée à la hauteur totale : sert au cadrage des scènes.
      Pour voir un objet de demi-hauteur hv et de demi-largeur hw : distance = max(hv / (tanV · fh), hw / (tanV · fw)). */
  freeFrac() {
    const { w, h } = this.size, i = this.insets;
    return { fw: Math.max(0.2, (w - i.left - i.right) / h), fh: Math.max(0.2, (h - i.top - i.bottom) / h) };
  }
  fitDistance(hv, hw) {
    const { fw, fh } = this.freeFrac(), tanV = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    return Math.max(hv / (tanV * fh), hw / (tanV * fw));
  }

  /* ---------- Scènes ---------- */
  use(ctl) {
    if (this.ctl === ctl) return;
    if (this.ctl) {
      if (this.ctl.onHide) this.ctl.onHide();
      for (const L of this.ctl.labels || []) { L.el.style.display = 'none'; L.vis = false; }
      this._setHover(null);
    }
    this.ctl = ctl;
    if (ctl) {
      for (const L of ctl.labels || []) L.el.style.display = '';
      if (ctl.onShow) ctl.onShow();
      if (ctl.onQuality) ctl.onQuality(this.Q);
      if (ctl.onResize) ctl.onResize(this.size.w, this.size.h);
    }
    this.fps.warm = 2;
  }
  release(ctl) {
    for (const L of ctl.labels || []) L.el.remove();
    ctl.labels = [];
    ctl.picks = [];
    if (this.ctl === ctl) this.ctl = null;
  }

  /* ---------- Boucle ---------- */
  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.renderer.setAnimationLoop(this._tick);
  }
  stop() {
    if (!this.running) return;
    this.running = false;
    this.renderer.setAnimationLoop(null);
  }
  _tick(now) {
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.t += dt;
    this._watchFps(dt);
    if (this._hoverEvt) { const e = this._hoverEvt; this._hoverEvt = null; const hit = this._hit(e); this._setHover(hit); }
    if (this.ctl) this.ctl.update(dt, this.t);
    this._render();
    this._placeLabels();
  }
  _render() {
    if (!this.ctl) return;
    if (this.composer) { this.renderPass.scene = this.ctl.scene; this.composer.render(); }
    else this.renderer.render(this.ctl.scene, this.camera);
  }
  renderOnce() {
    if (!this.ctl) return;
    this.ctl.update(0, this.t);
    this._render();
    this._placeLabels();
  }

  /* ---------- Étiquettes HTML ---------- */
  label(ctl, obj, html, o = {}) {
    const el = document.createElement('div');
    el.className = 'w3d-label ' + (o.className || '');
    el.innerHTML = html;
    if (o.color) el.style.setProperty('--c', o.color);
    el.style.visibility = 'hidden';
    if (this.ctl !== ctl) el.style.display = 'none';
    this.labelsEl.appendChild(el);
    const L = { obj, el, off: new THREE.Vector3().fromArray(o.offset || [0, 0, 0]), far: o.far || 60, near: o.near || 0, facing: o.facing ? new THREE.Vector3().fromArray(o.facing) : null, vis: false, hidden: false, anchor: o.anchor || 'bottom' };
    (ctl.labels || (ctl.labels = [])).push(L);
    return L;
  }
  _placeLabels() {
    const ctl = this.ctl;
    if (!ctl || !ctl.labels) return;
    const { w, h } = this.size, cam = this.camera, v = this._v, n = this._n, c = this._c;
    for (const L of ctl.labels) {
      let o = L.hidden ? 0 : 1;
      if (o) { let p = L.obj; while (p) { if (!p.visible) { o = 0; break; } p = p.parent; } }
      if (o) {
        v.copy(L.off);
        L.obj.localToWorld(v);
        const d = v.distanceTo(cam.position);
        if (d > L.far || d < L.near) o = 0;
        else o = Math.min(1, (L.far - d) / (L.far * 0.25));
        if (o && L.facing) {
          n.copy(L.facing).transformDirection(L.obj.matrixWorld);
          c.copy(cam.position).sub(v).normalize();
          const dot = n.dot(c);
          o *= Math.min(1, Math.max(0, (dot - 0.12) / 0.3));
        }
        if (o) { v.project(cam); if (v.z > 1 || v.z < -1) o = 0; }
      }
      if (o <= 0.02) { if (L.vis) { L.el.style.visibility = 'hidden'; L.vis = false; } continue; }
      if (!L.vis) { L.el.style.visibility = 'visible'; L.vis = true; }
      const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
      const ty = L.anchor === 'center' ? '-50%' : L.anchor === 'top' ? '0%' : '-100%';
      L.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,${ty})`;
      L.el.style.opacity = o.toFixed(2);
    }
  }

  /* ---------- Pointeur ---------- */
  pick(ctl, obj, handlers) {
    obj.userData.pick = handlers;
    (ctl.picks || (ctl.picks = [])).push(obj);
    return obj;
  }
  _hit(e) {
    const ctl = this.ctl;
    if (!ctl || !ctl.picks || !ctl.picks.length) return null;
    const r = this.canvas.getBoundingClientRect();
    this.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const roots = ctl.picks.filter((o) => o.visible);
    const hits = this.raycaster.intersectObjects(roots, true);
    for (const hit of hits) {
      let o = hit.object;
      while (o && !o.userData.pick) o = o.parent;
      if (o && o.userData.pick && !o.userData.pick.disabled) return { obj: o, h: o.userData.pick, hit };
    }
    return null;
  }
  _setHover(hit) {
    const prev = this.hover;
    const same = prev && hit && prev.obj === hit.obj && prev.hit.instanceId === hit.hit.instanceId;
    if (same) return;
    if (prev && prev.h.onHover) prev.h.onHover(false, prev.hit);
    this.hover = hit;
    if (hit && hit.h.onHover) hit.h.onHover(true, hit.hit);
    this.canvas.style.cursor = hit && hit.h.onClick ? 'pointer' : '';
  }
  _bindPointer() {
    const c = this.canvas, ptrs = new Map();
    let down = null, dragging = false, pinch = 0;
    const dist = () => { const [a, b] = [...ptrs.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    c.addEventListener('pointerdown', (e) => {
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 1) { down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: 0, t: performance.now() }; dragging = false; }
      else if (ptrs.size === 2) { pinch = dist(); down = null; }
      if (e.pointerType === 'mouse') { try { c.setPointerCapture(e.pointerId); } catch (err) { /* sans importance */ } }
    });
    c.addEventListener('pointermove', (e) => {
      if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 2 && pinch) { const d = dist(); if (this.ctl && this.ctl.onPinch && d > 0) this.ctl.onPinch(d / pinch); pinch = d; return; }
      if (down) {
        const dx = e.clientX - down.lx, dy = e.clientY - down.ly;
        down.lx = e.clientX; down.ly = e.clientY;
        down.moved += Math.abs(dx) + Math.abs(dy);
        if (down.moved > 7) { dragging = true; if (this.ctl && this.ctl.onDrag) this.ctl.onDrag(dx, dy, e); }
        return;
      }
      if (e.pointerType === 'mouse') this._hoverEvt = e;
    });
    const end = (e) => {
      ptrs.delete(e.pointerId);
      if (down && ptrs.size === 0) {
        if (!dragging && e.type === 'pointerup') {
          const hit = this._hit(e);
          if (hit && hit.h.onClick) hit.h.onClick(hit.hit, e);
          else if (this.ctl && this.ctl.onEmptyClick) this.ctl.onEmptyClick(e);
        } else if (dragging && this.ctl && this.ctl.onDragEnd) this.ctl.onDragEnd();
        down = null; dragging = false;
      }
      if (ptrs.size < 2) pinch = 0;
    };
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    c.addEventListener('pointerleave', () => { this._hoverEvt = null; this._setHover(null); });
    c.addEventListener('wheel', (e) => { if (this.ctl && this.ctl.onWheel) { e.preventDefault(); this.ctl.onWheel(e.deltaY, e); } }, { passive: false });
  }

  /* ---------- Fondu ---------- */
  fade(on, color = '#050816') {
    this.fadeEl.style.background = color;
    this.fadeEl.classList.toggle('on', !!on);
    return new Promise((res) => setTimeout(res, this.reduced ? 0 : 320));
  }

  dispose() {
    this.stop();
    window.removeEventListener('resize', this._onResize);
    if (this.composer) { this.composer.renderTarget1.dispose(); this.composer.renderTarget2.dispose(); this.bloom.dispose(); }
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.canvas.remove(); this.labelsEl.remove(); this.fadeEl.remove();
  }
}
