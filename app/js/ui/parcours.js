/* Le parcours : un seul chemin, du premier cours au dernier projet.
   - nextAction() dit ce qu'il faut faire maintenant (le bouton « Continuer ») ;
   - pathHTML(n) affiche les étapes d'un monde : chaque compétence (cours, exercices, défi, explication,
     réutilisation), son éventuelle station de labo, puis le Boss et le projet de l'étape.
   Tout est calculé à partir de la progression réelle (moteur), rien n'est stocké en plus. */
import { esc, ic, today } from '../core/util.js';
import { ctx, stateOf, validated, available, worldOpen, conquered, bossReady, worldProgress, dueList, nextSkill, currentWorld, labOk, ST } from '../core/engine.js';
import { stationsFor } from '../labs/index.js';

const STEP_LABEL = { memory: 'Révisions', learn: 'Cours', practice: 'Exercices', challenge: 'Défi', teach: 'Explique-le', report: 'Bilan' };

/** Où en est une compétence, en une phrase, et quelle est sa prochaine marche. */
export function skillStatus(id) {
  const S = ctx().S, s = S.skills[id];
  if (!available(id)) {
    const SK = ctx().SK, miss = SK[id].pre.filter((p) => !validated(p)).map((p) => SK[p].t);
    return { step: 'lock', text: worldOpen(SK[id].w) ? `Après : ${miss.join(', ')}` : 'Étape verrouillée' };
  }
  if (!s) return { step: 'cours', text: 'Commencer par le cours' };
  if (!validated(id)) return { step: 'exos', text: `Exercices réussis : ${Math.round((s.score || 0) * 100)} %, objectif 80 %` };
  if (!s.solo) return { step: 'defi', text: 'Relever le défi sans aide' };
  if (!s.teach) return { step: 'explique', text: 'L’expliquer avec tes mots' };
  if (!s.transfer) return { step: 'reutilise', text: stationsFor(id).length ? 'La réutiliser : station du labo ou révision dans 3 jours' : 'La réutiliser : révision dans 3 jours, Boss ou projet' };
  return { step: 'ok', text: stateOf(id) === 'orange' ? 'À réviser' : 'Maîtrisée' };
}

/** La prochaine chose à faire, pour le bouton « Continuer ». */
export function nextAction() {
  const { S, SK, WORLD } = ctx(), t = today();
  const run = S.run;
  if (run && run.date === t && run.si > 0 && run.si < run.steps.length) {
    const href = run.kind === 'focus' && run.skill ? `#mission-${run.skill}` : run.kind === 'review' ? '#revision' : '#entrainement';
    return { label: 'Reprendre ma session', sub: `${STEP_LABEL[run.steps[run.si]] || ''}${run.skill && SK[run.skill] ? ` · ${SK[run.skill].t}` : ''}`, href, icon: 'play' };
  }
  const n = currentWorld(), due = dueList().length, nx = nextSkill();
  if (bossReady(n) && !conquered(n)) return { label: 'Affronter le Boss', sub: `L’examen de l’étape « ${WORLD[n].name} »`, href: `#boss-${n}`, icon: 'bolt', color: 'var(--pink)' };
  if (nx) return { label: 'Continuer', sub: `${due ? `${due} révision${due > 1 ? 's' : ''}, puis ` : ''}${S.skills[nx] ? 'reprendre' : 'découvrir'} « ${SK[nx].t} »`, href: '#entrainement', icon: 'play' };
  if (due) return { label: 'Réviser', sub: `${due} notion${due > 1 ? 's' : ''} à réactiver aujourd’hui`, href: '#revision', icon: 'refresh', color: 'var(--orange)' };
  const pj = S.projects[n];
  if (!pj || !pj.done) return { label: 'Projet de l’étape', sub: WORLD[n].project.title, href: `#projet-${n}`, icon: 'factory', color: 'var(--yellow)' };
  return { label: 'Tout est à jour', sub: 'Reviens demain : tes révisions t’attendront.', href: '#carte', icon: 'check' };
}

/** Une ligne du chemin pour une compétence. */
function skillRow(id, i, color) {
  const { SK } = ctx(), st = stateOf(id), status = skillStatus(id), lock = status.step === 'lock';
  const lab = stationsFor(id)[0];
  const pip = (on, title) => `<i class="${on ? 'on' : ''}" title="${title}"></i>`;
  const s = ctx().S.skills[id] || {};
  return `<li class="pnode ${lock ? 'locked' : ''} st-${st}">
    <a class="pnode-main" href="${lock ? `#manuel-${id}` : `#mission-${id}`}" style="--c:${color}">
      <span class="pnum">${status.step === 'ok' ? ic('check') : lock ? ic('lock') : i + 1}</span>
      <span class="ptxt"><b>${esc(SK[id].t)}</b><small>${esc(status.text)}</small>
        <span class="pips" aria-label="Preuves de maîtrise">${pip(!!s.learned, 'Cours lu')}${pip(validated(id), 'Exercices réussis')}${pip(!!s.solo, 'Défi sans aide')}${pip(!!s.teach, 'Expliquée')}${pip(!!s.transfer, 'Réutilisée')}</span></span>
    </a>
    <span class="pnode-side"><a class="chip sm" href="#manuel-${id}" title="Relire le cours">${ic('book')}Cours</a>${lab ? `<a class="chip sm ${labOk(lab.st.id) ? 'ok' : ''}" href="#labo-${lab.lab.world}-${lab.st.id}" title="Station du labo 3D">${ic('spark')}Labo</a>` : ''}</span>
  </li>`;
}

/** Le chemin complet d'un monde : compétences dans l'ordre, puis Boss et projet. */
export function pathHTML(n) {
  const { S, WORLD } = ctx(), w = WORLD[n], open = worldOpen(n), won = conquered(n), p = worldProgress(n);
  const due = n === currentWorld() ? dueList().length : 0;
  const boss = bossReady(n) && !won, pj = S.projects[n] || {};
  return `<ol class="path">
    ${due ? `<li class="pnode review"><a class="pnode-main" href="#revision" style="--c:var(--orange)"><span class="pnum">${ic('refresh')}</span><span class="ptxt"><b>Révisions du jour</b><small>${due} notion${due > 1 ? 's' : ''} à réactiver avant d’avancer</small></span></a></li>` : ''}
    ${w.skills.map((id, i) => skillRow(id, i, w.color)).join('')}
    <li class="pnode boss ${won ? 'done' : boss ? 'ready' : 'locked'}"><a class="pnode-main" href="${boss || won ? `#boss-${n}` : `#monde-${n}`}" style="--c:var(--pink)"><span class="pnum">${won ? ic('trophy') : ic('bolt')}</span><span class="ptxt"><b>Boss de l’étape</b><small>${won ? `Vaincu avec ${S.boss[n].score} % · le monde suivant est ouvert` : boss ? 'Prêt : 10 questions sans aide, 80 % pour gagner' : `Valide d’abord les ${p.t} compétences (${p.v} / ${p.t})`}</small></span></a></li>
    <li class="pnode project ${pj.done ? 'done' : ''}"><a class="pnode-main" href="#projet-${n}" style="--c:var(--yellow)"><span class="pnum">${pj.done ? ic('check') : ic('factory')}</span><span class="ptxt"><b>Projet : ${esc(w.project.title)}</b><small>${pj.done ? `Livré le ${esc(pj.date)}` : open ? 'Un vrai livrable, guidé pas à pas' : 'Visible dès maintenant, à faire une fois l’étape ouverte'}</small></span></a></li>
  </ol>`;
}

export const stepLabel = (k) => STEP_LABEL[k] || k;
export { ST };
