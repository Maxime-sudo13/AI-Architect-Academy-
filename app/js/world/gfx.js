/* Réglages graphiques de CET appareil, sans charger Three.js.
   Ils ne font pas partie de la progression (S) : un téléphone et un ordinateur n'ont pas les mêmes moyens,
   ils ne sont donc ni synchronisés ni copiés dans la sauvegarde. */

const KEY = 'aaa-gfx';
const DEF = { mode: '3d', quality: 'auto' }; // mode : '3d' (si l'appareil le permet) ou '2d' ; quality : 'auto', 'high', 'medium', 'low'

export function gfx() {
  try { return Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { ...DEF }; }
}
export function saveGfx(patch) {
  try { localStorage.setItem(KEY, JSON.stringify(Object.assign(gfx(), patch))); } catch (e) { /* stockage indisponible */ }
}

let glState = null;
/** Three.js r163+ exige WebGL 2. Le contexte de test est libéré aussitôt. */
export function webglOK() {
  if (glState !== null) return glState;
  try {
    const c = document.createElement('canvas');
    const ctx = c.getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    glState = !!ctx;
    if (ctx) { const ext = ctx.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); }
  } catch (e) { glState = false; }
  return glState;
}

export const reducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
export const want3D = () => gfx().mode !== '2d' && webglOK();

/** Téléphone ou petite tablette : on part sur la qualité économe, la surveillance des images par seconde fera le reste. */
export function touchDevice() {
  const coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  return coarse && Math.min(screen.width || 0, screen.height || 0) < 820;
}
export function quality() {
  const q = gfx().quality;
  if (q === 'high' || q === 'medium' || q === 'low') return q;
  return touchDevice() ? 'low' : 'high';
}
