/* Bus d'événements minimal : le moteur annonce (XP, maîtrise, badge, changement d'état),
   l'interface 2D et l'univers 3D réagissent, sans dépendre l'un de l'autre.

   Événements utilisés :
   - 'toast' (texte, couleur)        message court à afficher
   - 'xp' (n)                        XP gagnés
   - 'mastered' (idCompétence)       compétence maîtrisée
   - 'badge' (idBadge)               badge débloqué
   - 'change' ()                     la progression vient d'être enregistrée */

const handlers = new Map();

export function on(ev, fn) {
  if (!handlers.has(ev)) handlers.set(ev, new Set());
  handlers.get(ev).add(fn);
  return () => off(ev, fn);
}

export function off(ev, fn) {
  const set = handlers.get(ev);
  if (set) set.delete(fn);
}

export function emit(ev, ...args) {
  const set = handlers.get(ev);
  if (!set) return;
  for (const fn of [...set]) {
    try { fn(...args); } catch (e) { console.error(e); }
  }
}
