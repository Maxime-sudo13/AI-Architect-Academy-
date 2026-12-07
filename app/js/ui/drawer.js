/* Le tiroir de travail : le professeur IA et le Code Lab, là où on en a besoin (dans les sessions, les cours
   et les labos), au lieu d'écrans séparés. Deux boutons flottants l'ouvrent ; il garde le contexte de ce que
   l'apprenant est en train de faire (notion, partie du cours, exercice, code) pour que le professeur réponde juste. */
import { $, $$, esc, ic } from '../core/util.js';
import { md } from '../core/md.js';
import { IA, onIA, chat, wakeIA, sleepIA, refreshIA, pullModel, iaStatusText } from '../core/ia.js';

const PERSONAS = {
  professeur: { t: 'Professeur', d: 'Explique et reformule', c: 'var(--cyan)' },
  developpeur: { t: 'Développeur', d: 'T’aide sur ton code, par indices', c: 'var(--blue)' },
  examinateur: { t: 'Examinateur', d: 'Te pose des questions sans aide', c: 'var(--amber)' },
  architecte: { t: 'Architecte senior', d: 'Te soumet des problèmes de conception', c: 'var(--yellow)' },
};
let deps = null, el = null, fabs = null, context = {}, persona = 'professeur', busy = false, abort = null;
const hist = {};

export function initDrawer(d) {
  deps = d;
  el = document.createElement('aside');
  el.id = 'drawer'; el.className = 'drawer'; el.hidden = true;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Professeur IA et Code Lab');
  el.innerHTML = `<div class="drawer-h"><div class="dtabs" role="tablist"><button type="button" role="tab" data-tab="prof">${ic('bot')}Professeur</button><button type="button" role="tab" data-tab="code">${ic('code')}Code Lab</button></div><button class="dclose" type="button" data-close aria-label="Fermer">${ic('x')}</button></div>
    <div class="drawer-b" data-pane="prof">
      <div class="dstatus"></div>
      <div class="personas">${Object.entries(PERSONAS).map(([k, v]) => `<button type="button" class="persona" data-p="${k}" style="--c:${v.c}"><b>${v.t}</b><span>${v.d}</span></button>`).join('')}</div>
      <p class="dctx small muted"></p>
      <div class="chat" aria-live="polite"></div>
      <div class="dsugg row"></div>
      <div class="dask"><textarea id="dq" placeholder="Pose ta question…" rows="3"></textarea><div class="row"><button class="btn sm solid" type="button" data-send>${ic('arrow')}Envoyer</button><button class="btn sm ghost" type="button" data-new>Nouvelle conversation</button></div></div>
    </div>
    <div class="drawer-b" data-pane="code" hidden>
      <p class="small muted" style="margin:0 0 8px">Python s’exécute ici, dans la page. Rien à installer.</p>
      <div class="code"><textarea id="src" spellcheck="false" autocapitalize="off" aria-label="Éditeur Python"></textarea>
      <details style="padding:0 14px 10px"><summary class="small muted" style="cursor:pointer;min-height:36px;display:flex;align-items:center">Entrées pour input(), une par ligne</summary><textarea id="stdin" style="min-height:70px;font:14px var(--mono)" aria-label="Entrées"></textarea></details>
      <div class="tb"><button class="btn sm solid" type="button" id="run">${ic('play')}Exécuter</button><button class="btn sm ghost" type="button" data-explain>${ic('bot')}Expliquer mon erreur</button><button class="btn sm ghost" type="button" data-clear>Effacer</button></div>
      <pre class="out" id="out" aria-live="polite">Le résultat s'affichera ici.</pre></div>
    </div>`;
  document.body.appendChild(el);
  fabs = document.createElement('div');
  fabs.className = 'fabs'; fabs.hidden = true;
  fabs.innerHTML = `<button class="fab" type="button" data-fab="prof" aria-label="Demander au professeur IA">${ic('bot')}<span>Prof</span></button><button class="fab" type="button" data-fab="code" aria-label="Ouvrir le Code Lab">${ic('code')}<span>Code</span></button>`;
  document.body.appendChild(fabs);
  $$('[data-fab]', fabs).forEach((b) => b.addEventListener('click', () => openDrawer(b.dataset.fab)));
  $('[data-close]', el).addEventListener('click', closeDrawer);
  $$('[data-tab]', el).forEach((b) => b.addEventListener('click', () => tab(b.dataset.tab)));
  $$('[data-p]', el).forEach((b) => b.addEventListener('click', () => { persona = b.dataset.p; paintProf(); }));
  $('[data-send]', el).addEventListener('click', () => send($('#dq', el).value));
  $('#dq', el).addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send($('#dq', el).value); });
  $('[data-new]', el).addEventListener('click', () => { hist[persona] = []; paintProf(); });
  const src = $('#src', el);
  src.value = d.sample || '';
  src.addEventListener('keydown', (e) => { if (e.key === 'Tab') { e.preventDefault(); src.setRangeText('    ', src.selectionStart, src.selectionEnd, 'end'); } });
  $('#run', el).addEventListener('click', runCode);
  $('[data-clear]', el).addEventListener('click', () => { src.value = ''; $('#out', el).textContent = 'Le résultat s’affichera ici.'; $('#out', el).className = 'out'; });
  $('[data-explain]', el).addEventListener('click', () => { const out = $('#out', el).textContent; openDrawer('prof', { persona: 'developpeur', prefill: `Voici mon code Python :\n${src.value}\n${/Erreur/.test(out) ? `Résultat : ${out}\n` : ''}Explique-moi ce qui ne va pas avec un indice, sans me donner la solution complète.` }); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !el.hidden) closeDrawer(); });
  onIA(() => { if (!el.hidden) paintStatus(); });
}

/** Ce que l'apprenant est en train de faire : { skill, label, exercise, code(), persona } */
export function setContext(c) { context = c || {}; if (c && c.persona) persona = c.persona; if (el && !el.hidden) paintProf(); }
/** Boutons flottants : visibles dans les sessions, les cours et les labos ; code seulement quand c'est utile. */
export function showFabs(prof, code) {
  if (!fabs) return;
  fabs.hidden = !(prof || code);
  $('[data-fab="prof"]', fabs).hidden = !prof;
  $('[data-fab="code"]', fabs).hidden = !code;
}
export function openDrawer(which = 'prof', o = {}) {
  if (!el) return;
  if (o.persona && PERSONAS[o.persona]) persona = o.persona;
  if (o.code !== undefined) { $('#src', el).value = o.code; $('#out', el).textContent = 'Touche Exécuter pour lancer ce code.'; $('#out', el).className = 'out'; }
  el.hidden = false;
  document.body.classList.add('drawer-open');
  tab(which);
  if (o.prefill) { $('#dq', el).value = o.prefill; }
  if (which === 'prof') { refreshIA(); setTimeout(() => $('#dq', el).focus(), 50); }
}
export function closeDrawer() { if (!el) return; el.hidden = true; document.body.classList.remove('drawer-open'); if (abort) abort.abort(); }
function tab(which) {
  $$('[data-tab]', el).forEach((b) => { const on = b.dataset.tab === which; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
  $$('[data-pane]', el).forEach((p) => { p.hidden = p.dataset.pane !== which; });
  if (which === 'prof') paintProf();
}

/* ---------- Professeur ---------- */
function paintStatus() {
  const box = $('.dstatus', el);
  const st = IA.state;
  let html = `<span class="dot-ia ${st}"></span><span>${esc(iaStatusText())}</span>`;
  if (IA.kind === 'ollama') {
    if (st === 'sleep') html += IA.canStart ? `<button class="btn sm solid" type="button" data-wake ${IA.busy ? 'disabled' : ''}>${ic('bolt')}${IA.busy ? 'Réveil en cours…' : 'Réveiller le prof'}</button>` : `<button class="btn sm ghost" type="button" data-retry>Réessayer</button>`;
    if (st === 'ready' && IA.startedByServer) html += `<button class="btn sm ghost" type="button" data-sleep title="Arrête Ollama maintenant (sinon après ${IA.sleepMin} min sans question)">Laisser dormir</button>`;
    const wanted = IA.wanted;
    if ((st === 'ready' || st === 'nomodel') && !IA.models.some((m) => m.startsWith(wanted))) html += `<button class="btn sm" type="button" data-pull>${ic('arrow')}Installer ${esc(wanted)} (6,6 Go)</button>`;
  }
  box.innerHTML = html;
  const w = $('[data-wake]', box); if (w) w.addEventListener('click', async () => { await wakeIA(); paintStatus(); });
  const r = $('[data-retry]', box); if (r) r.addEventListener('click', async () => { await refreshIA(); paintStatus(); });
  const s = $('[data-sleep]', box); if (s) s.addEventListener('click', async () => { await sleepIA(); paintStatus(); deps.toast('Le professeur dort : Ollama est arrêté', 'var(--cyan)'); });
  const p = $('[data-pull]', box);
  if (p) p.addEventListener('click', async () => {
    p.disabled = true;
    try { await pullModel(IA.wanted, ({ status, ratio }) => { p.textContent = ratio !== null ? `Téléchargement ${Math.round(ratio * 100)} %` : status; }); deps.toast(`${IA.wanted} est installé`, 'var(--green)'); }
    catch (e) { deps.toast(`Téléchargement impossible : ${e.message}`, 'var(--red)'); }
    paintStatus();
  });
}
function paintProf() {
  paintStatus();
  $$('[data-p]', el).forEach((b) => b.classList.toggle('on', b.dataset.p === persona));
  $('.dctx', el).textContent = context.label ? `On parle de : ${context.label}` : 'Pose une question sur n’importe quelle notion du parcours.';
  const box = $('.chat', el), h = hist[persona] || (hist[persona] = []);
  box.innerHTML = h.length ? '' : `<div class="msg a">${esc(intro())}</div>`;
  for (const m of h) addMsg(m.role, m.content);
  const sugg = deps.suggestions(persona, context);
  $('.dsugg', el).innerHTML = sugg.map((s) => `<button class="btn sm ghost" type="button" data-s="${esc(s)}">${esc(s)}</button>`).join('');
  $$('[data-s]', el).forEach((b) => b.addEventListener('click', () => send(b.dataset.s)));
}
const intro = () => ({ professeur: 'Bonjour ! Je suis le professeur. Demande-moi d’expliquer une notion, autrement ou plus simplement.', developpeur: 'Salut ! Je t’aide sur ton code : je te donne des indices, pas la solution toute faite.', examinateur: 'Je vais te poser des questions sans aide, une par une. Prêt ?', architecte: 'Je suis l’architecte senior. Je te soumets des problèmes de conception réalistes.' })[persona];
function addMsg(role, text) {
  const d = document.createElement('div');
  d.className = 'msg ' + (role === 'user' ? 'u' : 'a');
  if (role === 'user') d.textContent = text; else d.innerHTML = md(text);
  $('.chat', el).appendChild(d);
  d.scrollIntoView({ block: 'nearest' });
  return d;
}
async function send(text) {
  text = String(text || '').trim();
  if (!text || busy) return;
  if (IA.state !== 'ready') {
    if (IA.kind === 'ollama' && IA.state === 'sleep' && IA.canStart) { await wakeIA(); paintStatus(); }
    if (IA.state !== 'ready') { deps.toast(IA.state === 'off' ? 'Pas de professeur IA ici' : 'Le professeur n’est pas prêt', 'var(--amber)'); return; }
  }
  busy = true;
  const h = hist[persona] || (hist[persona] = []);
  $('#dq', el).value = '';
  h.push({ role: 'user', content: text });
  addMsg('user', text);
  const a = addMsg('assistant', '…');
  abort = new AbortController();
  try {
    const full = await chat(h.slice(-12), { system: deps.system(persona, context), onText: (t) => { a.innerHTML = md(t); a.scrollIntoView({ block: 'nearest' }); }, signal: abort.signal });
    a.innerHTML = md(full);
    h.push({ role: 'assistant', content: full });
  } catch (e) {
    a.textContent = e.name === 'AbortError' ? 'Réponse interrompue.' : e.code === 'nomodel' ? `Le modèle ${IA.wanted} n’est pas installé : utilise le bouton « Installer » ci-dessus.` : 'Je n’ai pas pu répondre. Réessaie dans un instant.';
    h.pop();
    paintStatus();
  }
  abort = null; busy = false;
}

/* ---------- Code Lab ---------- */
async function runCode() {
  const out = $('#out', el);
  out.className = 'out';
  out.textContent = deps.pyLoaded() ? 'Exécution…' : 'Chargement de Python (une seule fois, environ 10 Mo)…';
  try {
    const r = await deps.runPy($('#src', el).value, '', $('#stdin', el).value);
    out.className = 'out' + (r.ok ? '' : ' ko');
    out.textContent = r.ok ? (r.out || '(aucun affichage)') : deps.explainRun(r).text;
    deps.afterRun();
  } catch (e) { out.className = 'out ko'; out.textContent = deps.pyError(); }
}
