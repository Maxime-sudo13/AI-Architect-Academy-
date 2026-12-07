/* Façade de l'univers 3D, seule porte d'entrée pour app.js.
   Chargé à la demande (import dynamique) : en mode 2D, ni Three.js ni ce module ne sont téléchargés. */
import { Stage } from './stage.js';
import { Atrium } from './atrium.js';
import { disposeTree } from './kit.js';

export async function createWorld(host, opts = {}) {
  const stage = new Stage(host, { quality: opts.quality, auto: opts.auto, reduced: opts.reduced, onQualityDrop: opts.onQualityDrop });
  const atrium = new Atrium(stage, opts);
  let lab = null;

  const leaveLab = () => {
    if (!lab) return;
    const l = lab; lab = null;
    if (stage.ctl === l) stage.use(null);
    stage.release(l);
    try { if (l.dispose) l.dispose(); disposeTree(l.scene); } catch (e) { console.warn(e); }
  };

  const api = {
    stage, atrium,
    /** Atrium au premier plan (live) ou en toile de fond figée (backdrop). */
    showAtrium({ focus = null, live = true, instant = false } = {}) {
      leaveLab();
      stage.use(atrium);
      if (focus) atrium.focus(focus);
      if (instant) atrium.snap();
      if (live) stage.start();
      else { atrium.snap(); stage.stop(); stage.renderOnce(); }
    },
    backdrop() {
      if (lab) leaveLab();
      if (stage.ctl !== atrium) stage.use(atrium);
      atrium.snap();
      stage.stop();
      stage.renderOnce();
    },
    /** Charge la scène 3D d'un laboratoire et renvoie son contrôleur (vues des stations). */
    async showLab(def) {
      if (lab && lab.def === def) { stage.use(lab); stage.start(); return lab; }
      leaveLab();
      const mod = await def.load3D();
      lab = mod.build(stage, def);
      lab.def = def;
      stage.use(lab);
      stage.start();
      return lab;
    },
    leaveLab,
    get lab() { return lab; },
    refresh() { atrium.refresh(); if (!stage.running && stage.ctl === atrium) stage.renderOnce(); },
    setQuality(q, auto) { stage.auto = !!auto; stage.setQuality(q); },
    setInsets(ins) { stage.setInsets(ins); },
    pause() { stage.stop(); },
    resume() { stage.start(); },
    destroy() { leaveLab(); stage.release(atrium); atrium.dispose(); disposeTree(atrium.scene); stage.dispose(); },
  };
  return api;
}
