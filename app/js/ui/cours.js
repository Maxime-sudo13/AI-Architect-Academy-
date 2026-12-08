/* Le cours d'abord, les questions ensuite.
   - mountCourse() : un chapitre, partie par partie, avec lecture audio, puis « En bref » (trois niveaux) ;
   - renderManuel() : le manuel complet, organisé par monde et par chapitre (le support de cours) ;
   - openSection() : une partie précise dans une fenêtre, pour revoir le cours depuis un exercice.
   Le texte des cours est du Markdown simple (js/core/md.js), écrit dans content-src/cours/. */
import { $, $$, esc, ic } from '../core/util.js';
import { md, mdText } from '../core/md.js';
import { voixOK, lire, pause, reprendre, stop, onVoix, voixState, vitesse, setVitesse } from '../core/voix.js';

/* ---------- Lecture audio ---------- */
const RATES = [[0.85, 'Lente'], [1, 'Normale'], [1.15, 'Rapide'], [1.3, 'Très rapide']];
export function audioBar() {
  if (!voixOK()) return '';
  return `<div class="audio" role="group" aria-label="Écouter le cours">
    <button class="btn sm" type="button" data-au="play">${ic('speaker')}<span>Écouter</span></button>
    <button class="btn sm ghost" type="button" data-au="stop" hidden>Arrêter</button>
    <span class="small au-msg" role="status" hidden></span>
    <label class="small muted">Vitesse <select data-au="rate">${RATES.map(([v, l]) => `<option value="${v}" ${Math.abs(vitesse() - v) < 0.01 ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  </div>`;
}
/** Branche les boutons audio : parts() renvoie les textes à lire à partir de la partie courante. */
export function bindAudio(root, parts, { onPart } = {}) {
  const play = $('[data-au="play"]', root);
  if (!play) return () => {};
  const stopB = $('[data-au="stop"]', root), label = $('span', play);
  const msg = $('.au-msg', root);
  const paint = (st) => {
    label.textContent = st === 'playing' ? 'Pause' : st === 'paused' ? 'Reprendre' : 'Écouter';
    stopB.hidden = st === 'idle' || st === 'error';
    if (msg) {
      msg.hidden = st !== 'error';
      msg.textContent = st === 'error' ? 'Ton appareil n’a rien lu. Sur iPhone : coupe le mode silencieux et monte le volume. Sur Android : installe une voix française (Paramètres, puis Synthèse vocale). Puis touche à nouveau Écouter.' : '';
    }
  };
  onVoix((st, part) => { if (play.isConnected) paint(st); if (st === 'playing' && onPart && part !== undefined) onPart(part); });
  play.addEventListener('click', () => {
    const st = voixState();
    if (st === 'playing') pause();
    else if (st === 'paused') reprendre();
    else lire(parts());
  });
  stopB.addEventListener('click', stop);
  $('[data-au="rate"]', root).addEventListener('change', (e) => { setVitesse(Number(e.target.value)); if (voixState() !== 'idle') { stop(); lire(parts()); } });
  paint(voixState());
  return () => stop();
}

const sectionHTML = (s, tryCode) => `<h3 id="sec-${esc(s.id)}">${esc(s.h)}</h3>${md(s.md, { tryCode })}`;
function bindTry(root, onTry) { $$('.try', root).forEach((b) => b.addEventListener('click', () => onTry && onTry(b.dataset.code))); }

/* ---------- Le chapitre pendant une session ---------- */
/** opts : { skill, world, les, onDone, onTry, onAsk, tryCode } */
export function mountCourse(box, o) {
  const { les, skill, world } = o;
  const secs = (les.l || []).filter((s) => s && s.md);
  let idx = 0, unbind = () => {};
  const kicker = `<div class="kicker" style="--c:${world.color}">Monde ${world.n} · ${esc(world.name)}</div>`;
  const legacy = () => {
    const tabs = [['s', 'Simple'], ['t', 'Technique'], ['p', 'Pro']];
    box.innerHTML = `${kicker}<h2>${esc(skill.t)}</h2>${les.gen ? '<p class="small muted" style="margin:-6px 0 8px">Leçon préparée par le professeur IA.</p>' : '<p class="small muted" style="margin:-6px 0 8px">Le cours détaillé de cette notion est en préparation : voici l’essentiel en trois niveaux.</p>'}
      <div class="tabs" role="tablist">${tabs.map(([k, l], i) => `<button type="button" role="tab" data-t="${k}" class="${i === 0 ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="lesson"><p id="lt">${esc(les.s)}</p></div>${recapExtras()}${audioBar()}
      <button class="btn solid" type="button" id="ok">${ic('check')}J'ai compris, aux exercices</button>`;
    let cur = 's';
    $$('[data-t]', box).forEach((b) => b.addEventListener('click', () => { cur = b.dataset.t; $$('[data-t]', box).forEach((c) => c.classList.toggle('on', c === b)); $('#lt', box).textContent = les[cur] || ''; }));
    unbind = bindAudio(box, () => [les[cur] || '']);
    $('#ok', box).addEventListener('click', () => { unbind(); o.onDone(); });
  };
  const recapExtras = () => `${les.a ? `<aside class="call call-exemple"><b class="call-t">Analogie</b><p>${esc(les.a)}</p></aside>` : ''}
    ${les.k && les.k.length ? `<div class="terms">${les.k.map(([f, e]) => `<span>${esc(f)} <em>(${esc(e)})</em></span>`).join('')}</div>` : ''}`;
  const render = () => {
    unbind();
    if (idx >= secs.length) {
      const tabs = [['s', 'Simple'], ['t', 'Technique'], ['p', 'Pro']];
      box.innerHTML = `${kicker}<h2>${esc(skill.t)} : en bref</h2>
        <p class="small muted">Tu as lu les ${secs.length} parties du cours. Voici l’essentiel en trois niveaux, avant de passer aux exercices.</p>
        <div class="tabs" role="tablist">${tabs.map(([k, l], i) => `<button type="button" role="tab" data-t="${k}" class="${i === 0 ? 'on' : ''}">${l}</button>`).join('')}</div>
        <div class="lesson"><p id="lt">${esc(les.s)}</p></div>${recapExtras()}
        <div class="row" style="margin-top:14px"><button class="btn ghost" type="button" data-prev>${ic('book')}Relire le cours</button><button class="btn solid" type="button" id="ok">${ic('check')}J'ai compris, aux exercices</button></div>`;
      let cur = 's';
      $$('[data-t]', box).forEach((b) => b.addEventListener('click', () => { cur = b.dataset.t; $$('[data-t]', box).forEach((c) => c.classList.toggle('on', c === b)); $('#lt', box).textContent = les[cur] || ''; }));
      $('[data-prev]', box).addEventListener('click', () => { idx = 0; render(); });
      $('#ok', box).addEventListener('click', () => { unbind(); o.onDone(); });
      return;
    }
    const s = secs[idx];
    box.innerHTML = `${kicker}<h2>${esc(skill.t)}</h2>
      <div class="cmeta"><span class="small muted">Partie ${idx + 1} sur ${secs.length}${les.duree ? ` · environ ${les.duree} min de lecture en tout` : ''}</span>${audioBar()}</div>
      <div class="cprog" aria-hidden="true">${secs.map((_, i) => `<i class="${i < idx ? 'done' : i === idx ? 'on' : ''}"></i>`).join('')}</div>
      <article class="course">${sectionHTML(s, o.tryCode)}</article>
      <div class="row cnav"><button class="btn ghost" type="button" data-back ${idx ? '' : 'disabled'}>← Précédent</button><button class="btn solid" type="button" data-next>${idx + 1 < secs.length ? 'Partie suivante →' : 'Voir l’essentiel →'}</button></div>`;
    bindTry(box, o.onTry);
    $('[data-back]', box).addEventListener('click', () => { if (idx) { idx--; render(); box.scrollIntoView({ block: 'start' }); } });
    $('[data-next]', box).addEventListener('click', () => { idx++; render(); box.scrollIntoView({ block: 'start' }); });
    // « Écouter » lit à partir de la partie affichée et tourne les pages en suivant la voix.
    const start = idx;
    unbind = bindAudio(box, () => secs.slice(start).map((x) => `${x.h}. ${mdText(x.md)}`), { onPart: (p) => { const target = start + p; if (target !== idx && target < secs.length) { idx = target; const keep = unbind; unbind = () => {}; render(); unbind = keep; } } });
    if (o.onSection) o.onSection(s);
  };
  if (!secs.length) legacy(); else render();
  return () => { stop(); };
}

/* ---------- Une partie du cours, dans une fenêtre ---------- */
export function sectionModalHTML(skillTitle, s) {
  return `<div class="kicker">${ic('book')}Revoir le cours · ${esc(skillTitle)}</div><article class="course">${sectionHTML(s, false)}</article>${audioBar()}<div class="row" style="margin-top:12px"><button class="btn solid" type="button" data-close>Revenir à l’exercice</button></div>`;
}
export function bindSectionModal(root, s, close) {
  const unbind = bindAudio(root, () => [`${s.h}. ${mdText(s.md)}`]);
  $('[data-close]', root).addEventListener('click', () => { unbind(); close(); });
}

/* ---------- Le manuel ---------- */
/** deps : { C, WORLD, SK, lessons(id) → leçon rédigée ou null, onTry, worldOpen, available } */
export function renderManuel(el, arg, deps) {
  const { C, WORLD, SK } = deps;
  if (!arg || !SK[arg]) {
    el.innerHTML = `<div class="stage" style="--c:var(--cyan);max-width:900px"><div class="kicker">${ic('book')}Le manuel de l’académie</div><h1 style="font-size:clamp(26px,4vw,34px);margin-bottom:8px">Tous les cours, monde par monde</h1>
      <p class="muted" style="margin:0 0 16px">Chaque chapitre correspond à une compétence du parcours. Tu peux relire un cours quand tu veux, l’écouter, ou t’en servir de fiche pendant les exercices.</p>
      ${C.worlds.map((w) => { const written = w.skills.filter((id) => deps.lessons(id) && (deps.lessons(id).l || []).length).length;
        return `<section class="panel neon" style="--c:${w.color};margin-bottom:14px"><div class="kicker">Monde ${w.n} · ${esc(w.tag)}</div><h2 style="font-size:21px;margin-bottom:8px">${esc(w.name)}</h2>
        <p class="small muted" style="margin:0 0 10px">${written ? `${written} chapitre${written > 1 ? 's' : ''} rédigé${written > 1 ? 's' : ''} sur ${w.skills.length}.` : 'Chapitres en préparation : le professeur IA peut rédiger chaque leçon à la demande.'}</p>
        <ol class="toc">${w.skills.map((id) => { const l = deps.lessons(id), ok = l && (l.l || []).length; return `<li><a href="#manuel-${id}">${esc(SK[id].t)}</a>${ok ? `<span class="small muted"> · ${l.l.length} parties${l.duree ? `, ${l.duree} min` : ''}</span>` : '<span class="small muted"> · à venir</span>'}</li>`; }).join('')}</ol></section>`; }).join('')}</div>`;
    return () => {};
  }
  const sk = SK[arg], w = WORLD[sk.w], les = deps.lessons(arg), secs = les ? (les.l || []) : [];
  const ids = w.skills, i = ids.indexOf(arg), next = ids[i + 1];
  el.innerHTML = `<div class="stage" style="--c:${w.color};max-width:900px"><a href="#manuel" class="small">← Le manuel</a>
    <div class="kicker" style="margin-top:10px">Monde ${w.n} · ${esc(w.name)} · chapitre ${i + 1}</div><h1 style="font-size:clamp(26px,4vw,34px)">${esc(sk.t)}</h1>
    <p class="muted" style="margin:6px 0 10px">${esc(sk.d)}</p>${secs.length ? audioBar() : ''}
    ${secs.length ? `<nav class="toc-inline">${secs.map((s) => `<a href="#manuel-${arg}" data-goto="${esc(s.id)}">${esc(s.h)}</a>`).join('')}</nav><article class="course panel">${secs.map((s) => sectionHTML(s, true)).join('')}</article>`
      : `<div class="panel"><p>Ce chapitre n’est pas encore rédigé.${les ? ' Voici l’essentiel :' : ''}</p>${les ? `<p>${esc(les.s)}</p><p>${esc(les.t)}</p><p>${esc(les.p)}</p>` : ''}</div>`}
    <div class="row" style="margin-top:16px">${deps.available(arg) ? `<a class="btn solid" href="#mission-${arg}">${ic('play')}S’entraîner sur ce chapitre</a>` : `<span class="small muted">${ic('lock')} Exercices disponibles quand ce monde sera ouvert et le chapitre précédent validé.</span>`}${next ? `<a class="btn ghost" href="#manuel-${next}">Chapitre suivant →</a>` : ''}</div></div>`;
  bindTry(el, deps.onTry);
  $$('[data-goto]', el).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const t = $(`#sec-${CSS.escape(a.dataset.goto)}`, el); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  return bindAudio(el, () => secs.map((x) => `${x.h}. ${mdText(x.md)}`));
}
