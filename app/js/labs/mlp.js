/* Un petit réseau de neurones en JavaScript pur, sans dépendance : 2 entrées, une couche cachée facultative,
   une sortie sigmoïde (probabilité qu'une pièce soit défectueuse). Entraînement par descente de gradient sur tout
   le lot, perte d'entropie croisée binaire. Tout est déterministe (graines) : les tests unitaires vérifient que
   chaque mission du labo est faisable, et que les mauvais réglages échouent bien. */

/** Générateur pseudo-aléatoire mulberry32 : mêmes données à chaque visite. */
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const sigmoid = (z) => 1 / (1 + Math.exp(-z));
/** Fonctions d'activation, avec leur dérivée exprimée à partir de la sortie y. */
export const ACT = {
  tanh: { f: Math.tanh, d: (y) => 1 - y * y },
  relu: { f: (z) => (z > 0 ? z : 0), d: (y) => (y > 0 ? 1 : 0) },
  sigmoid: { f: sigmoid, d: (y) => y * (1 - y) },
};

/** Mesures de pièces (température, vibration), ramenées entre -1 et 1. y = 1 : pièce défectueuse.
    - 'ligne'  : séparables par une droite, avec une marge ;
    - 'bruit'  : même règle, mais capteurs bruités (des pièces se chevauchent) ;
    - 'cercle' : conformes près du point de fonctionnement normal, défectueuses tout autour. */
export function dataset(kind, n = 160, seed = 7) {
  const r = rng(seed), pts = [];
  let guard = 0;
  while (pts.length < n && guard++ < n * 50) {
    const x = r() * 2 - 1, y = r() * 2 - 1;
    if (kind === 'ligne') { const d = 0.78 * x + 0.62 * y - 0.12; if (Math.abs(d) < 0.12) continue; pts.push({ x: [x, y], y: d > 0 ? 1 : 0 }); }
    else if (kind === 'bruit') { const d = 0.78 * x + 0.62 * y - 0.12 + (r() - 0.5) * 0.9; pts.push({ x: [x, y], y: d > 0 ? 1 : 0 }); }
    else { const rr = Math.hypot(x, y); if (Math.abs(rr - 0.62) < 0.09) continue; pts.push({ x: [x, y], y: rr > 0.62 ? 1 : 0 }); }
  }
  return pts;
}

export class MLP {
  constructor(hidden = 0, act = 'tanh', seed = 3) {
    this.h = hidden; this.act = ACT[act] ? act : 'tanh';
    const r = rng(seed), g = (k = 1) => (r() * 2 - 1) * k;
    if (hidden) {
      this.W1 = Array.from({ length: hidden }, () => [g(1.6), g(1.6)]);
      this.b1 = Array.from({ length: hidden }, () => g(0.6));
      this.W2 = Array.from({ length: hidden }, () => g(1.2));
      this.b2 = 0;
    } else { this.w = [g(), g()]; this.b = 0; }
  }
  /** Probabilité de défaut pour une pièce x = [température, vibration]. keep.a reçoit les activations cachées. */
  forward(x, keep) {
    if (!this.h) return sigmoid(this.w[0] * x[0] + this.w[1] * x[1] + this.b);
    const A = ACT[this.act], a = new Array(this.h);
    let z = this.b2;
    for (let j = 0; j < this.h; j++) { a[j] = A.f(this.W1[j][0] * x[0] + this.W1[j][1] * x[1] + this.b1[j]); z += this.W2[j] * a[j]; }
    if (keep) keep.a = a;
    return sigmoid(z);
  }
  loss(data) {
    let L = 0;
    for (const p of data) { const q = Math.min(1 - 1e-7, Math.max(1e-7, this.forward(p.x))); L -= p.y ? Math.log(q) : Math.log(1 - q); }
    return L / data.length;
  }
  accuracy(data) { let ok = 0; for (const p of data) if ((this.forward(p.x) >= 0.5) === (p.y === 1)) ok++; return ok / data.length; }
  /** Un pas de descente de gradient sur tout le lot (rétropropagation). */
  step(data, lr) {
    const n = data.length;
    if (!this.h) {
      let g0 = 0, g1 = 0, gb = 0;
      for (const p of data) { const e = this.forward(p.x) - p.y; g0 += e * p.x[0]; g1 += e * p.x[1]; gb += e; }
      this.w[0] -= (lr * g0) / n; this.w[1] -= (lr * g1) / n; this.b -= (lr * gb) / n;
      return;
    }
    const A = ACT[this.act], H = this.h, keep = {};
    const gW1 = Array.from({ length: H }, () => [0, 0]), gb1 = new Array(H).fill(0), gW2 = new Array(H).fill(0);
    let gb2 = 0;
    for (const p of data) {
      const e = this.forward(p.x, keep) - p.y, a = keep.a;
      gb2 += e;
      for (let j = 0; j < H; j++) {
        gW2[j] += e * a[j];
        const d = e * this.W2[j] * A.d(a[j]);
        gW1[j][0] += d * p.x[0]; gW1[j][1] += d * p.x[1]; gb1[j] += d;
      }
    }
    for (let j = 0; j < H; j++) {
      this.W2[j] -= (lr * gW2[j]) / n;
      this.W1[j][0] -= (lr * gW1[j][0]) / n; this.W1[j][1] -= (lr * gW1[j][1]) / n;
      this.b1[j] -= (lr * gb1[j]) / n;
    }
    this.b2 -= (lr * gb2) / n;
  }
}
