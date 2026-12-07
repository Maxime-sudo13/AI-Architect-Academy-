/* Utilitaires partagés : dates locales, échappement HTML, petits outils.
   Aucune dépendance au reste de l'application ; $ et $$ ne servent que dans le navigateur. */

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const pad = (n) => String(n).padStart(2, '0');
export const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Horloge remplaçable, pour les tests unitaires (le reste du code passe toujours par today()).
let clock = () => new Date();
export const setClock = (fn) => { clock = typeof fn === 'function' ? fn : () => new Date(); };
export const today = () => fmt(clock());

export const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return fmt(d); };
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
export const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const clone = (o) => JSON.parse(JSON.stringify(o));
export const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
export const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '').trim();
export const weekday = (s) => (parse(s).getDay() + 6) % 7; // lundi = 0
export const mondayOf = (s) => addDays(s, -weekday(s));
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** Icône de la bibliothèque SVG de index.html (#i-…). */
export const ic = (id, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
