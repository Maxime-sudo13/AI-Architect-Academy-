/* Aide commune aux stations : une suite de questions dont on choisit la réponse dans le panneau (boutons,
   accessibles au clavier) ou en touchant l'objet voulu dans la scène 3D. Une mauvaise réponse compte une erreur
   et explique pourquoi ; on peut réessayer aussitôt, sans pénalité. */
import { $, $$, esc } from '../core/util.js';

const LETTERS = 'ABCDEFGH';
/** steps : [{ q, choices: [[id, libellé]], answer, ok, ko, why: { id: explication }, hint, pick, show(view), play(view) }] */
export function scenario(box, env, steps) {
  const view = env.view;
  let i = 0, errors = 0, hinted = false, busy = false, over = false;
  const render = () => {
    const s = steps[i];
    box.innerHTML = `<div class="row small muted" style="justify-content:space-between"><span>Étape ${i + 1} / ${steps.length}</span><span>${errors} erreur${errors > 1 ? 's' : ''}</span></div>
      <p class="lab-q">${esc(s.q)}</p>
      ${view && s.pick ? '<p class="small muted" style="margin:-4px 0 8px">Tu peux aussi toucher la bonne pièce dans la scène 3D.</p>' : ''}
      <div class="sc-opts">${s.choices.map(([id, label], j) => `<button class="opt" type="button" data-c="${esc(id)}"><b>${LETTERS[j]}</b><span>${esc(label)}</span></button>`).join('')}</div>
      <div class="sc-fb"></div>
      <div class="row sc-act" style="margin-top:10px">${s.hint ? '<button class="btn sm ghost" type="button" data-hint>Indice</button>' : ''}</div>`;
    $$('[data-c]', box).forEach((b) => b.addEventListener('click', () => choose(b.dataset.c)));
    const hb = $('[data-hint]', box);
    if (hb) hb.addEventListener('click', () => { hinted = true; hb.remove(); $('.sc-fb', box).innerHTML = `<div class="fb">Indice : ${esc(s.hint)}</div>`; });
    if (view && s.show) s.show(view);
  };
  const choose = async (id) => {
    if (over || busy) return;
    const s = steps[i];
    if (!s.choices.some(([c]) => c === id)) return;
    const btn = $(`[data-c="${CSS.escape(id)}"]`, box);
    if (id !== s.answer) {
      errors++;
      if (btn) { btn.classList.add('ko'); btn.disabled = true; }
      $('.sc-fb', box).innerHTML = `<div class="fb ko">${esc((s.why && s.why[id]) || s.ko || 'Pas tout à fait : relis la question et réessaie.')}</div>`;
      $('.row.small span:last-child', box).textContent = `${errors} erreur${errors > 1 ? 's' : ''}`;
      if (view && s.onWrong) s.onWrong(view, id);
      return;
    }
    busy = true;
    if (btn) btn.classList.add('ok');
    $$('[data-c]', box).forEach((b) => { b.disabled = true; });
    $('.sc-fb', box).innerHTML = `<div class="fb ok">${esc(s.ok || 'Exact.')}</div>`;
    if (view && s.play) { try { await s.play(view); } catch (e) { /* animation interrompue */ } }
    busy = false;
    if (over) return;
    const last = i === steps.length - 1;
    const act = $('.sc-act', box);
    act.innerHTML = last ? '' : `<button class="btn sm solid" type="button" data-nx>Étape suivante</button>`;
    if (last) { over = true; env.finish({ errors, hinted }); return; }
    $('[data-nx]', act).addEventListener('click', () => { i++; render(); });
    $('[data-nx]', act).focus();
  };
  if (view && view.onPick) view.onPick((id) => { const m = !over && steps[i] && steps[i].pick; if (m) choose(typeof m === 'object' ? (m[id] || id) : id); });
  render();
  return () => { over = true; if (view && view.onPick) view.onPick(null); if (view && view.reset) view.reset(); };
}
