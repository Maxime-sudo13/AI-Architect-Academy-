/* Laboratoires : registre, panneau des stations et validation des preuves.

   Un laboratoire appartient à un monde et regroupe des stations. Chaque station entraîne UNE compétence dans
   un autre contexte (une simulation) : la réussir sans indice, avec au plus une erreur, allume la 4e preuve de
   maîtrise de cette compétence (« Réutilisée plus tard ou ailleurs »), si elle a déjà été étudiée.

   Les stations ne dépendent pas de la 3D : leur logique et leurs commandes sont en HTML (accessibles, utilisables
   au clavier et sur téléphone). Quand la 3D est là, la station reçoit une « vue » (env.view) qu'elle anime et
   qui lui renvoie les clics faits dans la scène. Sans 3D, env.view vaut null et la station marche quand même. */
import { $, $$, esc } from '../core/util.js';
import { ctx, recordLab, labOk, stationSuccess } from '../core/engine.js';
import machines from './machines.js';
import atelier from './atelier.js';
import neurones from './neurones.js';

export const LABS = Object.fromEntries([machines, atelier, neurones].map((l) => [l.world, l]));
export const labOf = (n) => LABS[n] || null;
export function stationsFor(skillId) {
  const out = [];
  for (const lab of Object.values(LABS)) for (const st of lab.stations) if (st.skill === skillId) out.push({ lab, st });
  return out;
}
export function labSummary(n) {
  const lab = LABS[n];
  return lab ? { done: lab.stations.filter((s) => labOk(s.id)).length, total: lab.stations.length } : { done: 0, total: 0 };
}

export function mountLab(root, { lab, stationId, view3d, preview, ui }) {
  const X = ctx(), W = X.WORLD[lab.world], ic = ui.ic;
  let cur = lab.stations.find((s) => s.id === stationId) || lab.stations.find((s) => !labOk(s.id)) || lab.stations[0];
  let cleanup = null, alive = true;
  root.innerHTML = `<div class="lab${view3d ? ' is3d' : ''}" style="--c:${W.color}">
    <header class="lab-head panel neon">
      <div class="row small" style="justify-content:space-between"><a href="#qg">← Atrium</a><a href="#monde-${lab.world}">Monde ${lab.world} · ${esc(W.name)}</a></div>
      <div class="kicker" style="margin-top:8px">${ic('spark')}Labo 3D · Monde ${lab.world}</div>
      <h1>${esc(lab.name)}</h1>
      <p class="small muted lab-desc" style="margin:6px 0 0">${esc(lab.desc)}</p>
      ${preview ? `<p class="lab-prev">${ic('lock')} <span class="lp-long">Aperçu : ce labo s’ouvre avec le Monde ${lab.world} (bats le Boss du Monde ${lab.world - 1}). Tu peux tout manipuler, mais rien n’est enregistré.</span><span class="lp-short">Aperçu (Monde ${lab.world} verrouillé) : rien n’est enregistré.</span></p>` : ''}
    </header>
    <section class="lab-panel panel neon" id="labPanel">
      <button class="btn sm ghost lab-toggle" type="button" aria-expanded="true" aria-label="Réduire le panneau">▾</button>
      <nav class="lab-tabs" aria-label="Stations du labo"></nav>
      <div class="lab-station" aria-live="polite"></div>
    </section>
  </div>`;
  const panel = $('#labPanel', root), tabs = $('.lab-tabs', root), stationEl = $('.lab-station', root);
  $('.lab-toggle', panel).addEventListener('click', (e) => {
    const min = panel.classList.toggle('min');
    e.currentTarget.setAttribute('aria-expanded', min ? 'false' : 'true');
    e.currentTarget.textContent = min ? '▴' : '▾';
    if (ui.onLayout) requestAnimationFrame(ui.onLayout);
  });

  const paintTabs = () => {
    tabs.innerHTML = lab.stations.map((s, i) => `<button type="button" data-st="${s.id}" class="${s === cur ? 'on' : ''} ${labOk(s.id) ? 'ok' : ''}" aria-current="${s === cur ? 'true' : 'false'}">${labOk(s.id) ? ic('check') : `<b>${i + 1}</b>`}${esc(s.short || s.title)}</button>`).join('');
  };
  tabs.addEventListener('click', (e) => { const b = e.target.closest('[data-st]'); if (b) open(lab.stations.find((s) => s.id === b.dataset.st)); });

  const proof = (s) => {
    const sk = X.S.skills[s.skill], name = X.SK[s.skill] ? X.SK[s.skill].t : s.skill;
    if (preview) return `<span class="pill" style="color:#fde68a">${ic('lock')}Aperçu, non enregistré</span>`;
    if (labOk(s.id) && sk && sk.transfer) return `<span class="pill st-vert">${ic('check')}Station réussie</span><span>Preuve « Réutilisée » acquise pour « ${esc(name)} ».</span>`;
    if (labOk(s.id) && !sk) return `<span class="pill st-bleu">${ic('check')}Station réussie</span><span>Étudie « ${esc(name)} », puis rejoue la station : elle comptera comme preuve.</span>`;
    if (labOk(s.id)) return `<span class="pill st-bleu">${ic('check')}Station réussie</span><span>Rejoue-la pour valider la preuve de « ${esc(name)} ».</span>`;
    return `<span class="pill" style="color:var(--c)">${ic('target')}Objectif</span><span>sans indice, une erreur au plus : preuve « Réutilisée » pour « ${esc(name)} ».</span>`;
  };

  function open(s) {
    if (!alive || !s) return;
    if (cleanup) { try { cleanup(); } catch (e) { console.warn(e); } cleanup = null; }
    cur = s;
    paintTabs();
    const idx = lab.stations.indexOf(s);
    panel.classList.remove('min');
    const tg = $('.lab-toggle', panel); tg.textContent = '▾'; tg.setAttribute('aria-expanded', 'true');
    stationEl.innerHTML = `<div class="kicker">${ic('target')}Station ${idx + 1} / ${lab.stations.length} · ${esc(X.SK[s.skill] ? X.SK[s.skill].t : '')}</div>
      <h2>${esc(s.title)}</h2>
      <p class="lab-goal">${esc(s.goal)}</p>
      <div class="lab-proof">${proof(s)}</div>
      <div class="lab-body"></div>
      <div class="lab-out"></div>`;
    stationEl.scrollTop = 0; panel.scrollTop = 0;
    const view = view3d && view3d.views ? view3d.views[s.id] || null : null;
    if (view3d && view3d.focus) view3d.focus(s.id);
    const env = {
      view, preview, ic, esc, toast: ui.toast,
      learned: !!X.S.skills[s.skill],
      finish: (result) => finish(s, result),
    };
    cleanup = s.mount($('.lab-body', stationEl), env) || null;
    if (ui.onStation) ui.onStation(s.id);
    if (ui.onLayout) requestAnimationFrame(ui.onLayout);
  }

  function finish(s, result) {
    if (!alive || cur !== s) return;
    const out = $('.lab-out', stationEl), ok = stationSuccess(result), name = X.SK[s.skill] ? X.SK[s.skill].t : '';
    const errs = result.errors || 0;
    const tally = `${errs} erreur${errs > 1 ? 's' : ''}${result.hinted ? ', avec indice' : ', sans indice'}`;
    let msg = '';
    if (preview) msg = ok ? `Bravo (${tally}). En aperçu, rien n’est enregistré : reviens quand le Monde ${lab.world} sera ouvert.` : `Mission terminée (${tally}). En aperçu, rien n’est enregistré.`;
    else {
      const r = recordLab(s.id, s.skill, result);
      ui.save();
      if (!ok) msg = `Mission terminée (${tally}). Pour valider la preuve, rejoue-la sans indice et avec au plus une erreur. Aucune pénalité : chaque essai t’entraîne.`;
      else {
        const parts = [`Réussie (${tally}).`];
        if (r.first) parts.push('+30 XP.');
        if (r.transfer) parts.push(`Preuve « Réutilisée » validée pour « ${name} ».`);
        else if (r.needLearn) parts.push(`Étudie la notion « ${name} » : rejoue ensuite la station pour que cette réussite compte comme preuve de maîtrise.`);
        else parts.push(`La preuve « Réutilisée » de « ${name} » était déjà acquise.`);
        msg = parts.join(' ');
      }
    }
    const next = lab.stations[lab.stations.indexOf(s) + 1] || lab.stations.find((x) => !labOk(x.id) && x !== s);
    const needLearn = !preview && ok && !X.S.skills[s.skill];
    out.innerHTML = `<div class="lab-res ${ok ? 'ok' : 'ko'}"><h3>${ok ? 'Mission réussie' : 'Mission terminée'}</h3><p style="margin:0">${esc(msg)}</p>
      <div class="row" style="margin-top:12px"><button class="btn sm" type="button" data-again>${ic('refresh')}Rejouer</button>${next ? `<button class="btn sm solid" type="button" data-next>${ic('arrow')}Station suivante</button>` : `<a class="btn sm solid" href="#monde-${lab.world}">${ic('arrow')}Retour au monde</a>`}${needLearn ? `<a class="btn sm ghost" href="#mission-${s.skill}">${ic('book')}Étudier la notion</a>` : ''}</div></div>`;
    $('[data-again]', out).addEventListener('click', () => open(s));
    const nb = $('[data-next]', out); if (nb) nb.addEventListener('click', () => open(next));
    $('.lab-proof', stationEl).innerHTML = proof(s);
    paintTabs();
    if (ok && view3d && view3d.cheer) view3d.cheer(s.id);
    out.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (ui.onLayout) requestAnimationFrame(ui.onLayout);
  }

  open(cur);
  return { destroy() { alive = false; if (cleanup) { try { cleanup(); } catch (e) { console.warn(e); } } cleanup = null; } };
}
