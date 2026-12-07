/* Le professeur IA : un seul point d'entrée, deux fournisseurs possibles.
   - 'ollama' : un modèle local (Gemma 4 par défaut), joint par le serveur de l'académie (tools/serve.py).
     Ollama peut dormir : on le réveille seulement quand on a besoin du professeur, et le serveur l'éteint
     après 15 minutes sans question.
   - 'claude' : la capacité « sample » de l'artefact Claude, quand l'académie est ouverte sur claude.ai.
   Sans l'un ni l'autre, tout marche quand même : les explications passent en auto-évaluation.

   États : 'off' (pas de professeur possible ici), 'sleep' (Ollama éteint), 'nomodel' (aucun modèle utilisable
   installé), 'ready'. Les autres modules s'abonnent aux changements avec onIA(). */

const PREF = 'aaa-ia';
const listeners = new Set();
export const IA = { kind: null, state: 'off', model: null, models: [], wanted: 'gemma4', canStart: false, startedByServer: false, sleepMin: 15, busy: false, claude: null, error: '' };

const prefs = () => { try { return JSON.parse(localStorage.getItem(PREF) || '{}'); } catch (e) { return {}; } };
export function setPreferredModel(name) { try { localStorage.setItem(PREF, JSON.stringify(Object.assign(prefs(), { modele: name }))); } catch (e) { /* stockage indisponible */ } IA.model = pick(IA.models); emit(); }
const emit = () => { for (const fn of [...listeners]) { try { fn(IA); } catch (e) { console.error(e); } } };
export const onIA = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const iaReady = () => IA.state === 'ready';
export const iaPossible = () => IA.state !== 'off';

/** Le modèle à utiliser : celui choisi dans le profil, sinon Gemma 4, sinon un autre Gemma, sinon le premier installé. */
function pick(models) {
  const want = prefs().modele;
  if (want && models.includes(want)) return want;
  const base = (n) => n.split(':')[0];
  return models.find((m) => base(m) === IA.wanted) || models.find((m) => m.startsWith('gemma')) || models[0] || null;
}

export async function initIA({ claude = null, server = false } = {}) {
  if (claude) { Object.assign(IA, { kind: 'claude', claude, state: 'ready', model: 'Claude' }); emit(); return IA; }
  if (!server) { Object.assign(IA, { kind: null, state: 'off' }); emit(); return IA; }
  IA.kind = 'ollama';
  await refreshIA();
  return IA;
}

export async function refreshIA() {
  if (IA.kind !== 'ollama') return IA;
  try {
    const r = await fetch('/api/ia/etat', { cache: 'no-store' });
    const s = await r.json();
    IA.wanted = s.modele_defaut || 'gemma4';
    IA.models = s.modeles || [];
    IA.canStart = !!s.peut_demarrer;
    IA.startedByServer = !!s.demarre_par_le_serveur;
    IA.sleepMin = s.veille_min || 15;
    IA.model = pick(IA.models);
    IA.state = s.ollama !== 'on' ? 'sleep' : IA.model ? 'ready' : 'nomodel';
    IA.error = s.installe ? '' : 'Ollama n’est pas installé sur cet ordinateur.';
  } catch (e) { IA.state = 'off'; IA.error = 'Le serveur de l’académie ne répond pas.'; }
  emit();
  return IA;
}

/** Réveille Ollama (le serveur le lance), puis met l'état à jour. */
export async function wakeIA() {
  if (IA.kind !== 'ollama' || IA.busy) return IA;
  IA.busy = true; emit();
  try {
    const r = await fetch('/api/ia/demarrer', { method: 'POST' });
    if (!r.ok) IA.error = 'Ollama n’a pas pu démarrer. Lance-le à la main, puis réessaie.';
  } catch (e) { IA.error = 'Le serveur de l’académie ne répond pas.'; }
  IA.busy = false;
  return refreshIA();
}
export async function sleepIA() {
  if (IA.kind !== 'ollama') return IA;
  try { await fetch('/api/ia/arreter', { method: 'POST' }); } catch (e) { /* déjà éteint */ }
  return refreshIA();
}

/** Lit un flux NDJSON ligne par ligne. */
async function* ndjson(resp) {
  const reader = resp.body.getReader(), dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (line) yield JSON.parse(line); }
  }
  if (buf.trim()) yield JSON.parse(buf.trim());
}

/** Télécharge un modèle (ollama pull) ; onProgress reçoit { status, ratio }. */
export async function pullModel(name, onProgress) {
  const r = await fetch('/api/ia/telecharger', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: name }) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).erreur || `HTTP ${r.status}`);
  for await (const ev of ndjson(r)) {
    if (ev.error) throw new Error(ev.error);
    if (onProgress) onProgress({ status: ev.status || '', ratio: ev.total ? (ev.completed || 0) / ev.total : null });
  }
  return refreshIA();
}

/** Discussion. messages : [{ role: 'user' | 'assistant', content }] ; system : consigne du rôle ; onText(texte complet). */
export async function chat(messages, { system = '', onText = null, json = false, signal = null } = {}) {
  if (IA.state !== 'ready') throw Object.assign(new Error('professeur indisponible'), { code: IA.state });
  if (IA.kind === 'claude') {
    // La capacité Claude n'a pas de rôle « système » : la consigne part comme premier message.
    const msgs = system ? [{ role: 'user', content: system + '\n\nRéponds maintenant à l’apprenant.' }, { role: 'assistant', content: 'Compris. Je suis prêt.' }, ...messages] : messages;
    const r = await IA.claude(msgs, { cache: false, onText: onText ? ({ text }) => onText(text) : undefined });
    return r.text;
  }
  const body = { model: IA.model, messages: system ? [{ role: 'system', content: system }, ...messages] : messages, think: false, options: { temperature: json ? 0.2 : 0.6 }, keep_alive: '10m' };
  if (json) body.format = 'json';
  const r = await fetch('/api/ia/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal });
  if (!r.ok) {
    const err = (await r.json().catch(() => ({}))).erreur || `HTTP ${r.status}`;
    if (r.status === 503) { IA.state = 'sleep'; emit(); }
    throw Object.assign(new Error(err), { code: r.status === 404 && /not found|introuvable/i.test(err) ? 'nomodel' : 'http' });
  }
  let text = '';
  for await (const ev of ndjson(r)) {
    if (ev.error) throw new Error(ev.error);
    if (ev.message && ev.message.content) { text += ev.message.content; if (onText) onText(text); }
  }
  return text;
}

/** Demande une réponse JSON (évaluation d'une réponse, génération d'une leçon). */
export async function askJSON(prompt) {
  if (IA.state !== 'ready') throw Object.assign(new Error('professeur indisponible'), { code: IA.state });
  if (IA.kind === 'claude') { const v = await IA.claude.json(prompt, { modelTier: 'default' }); return typeof v === 'string' ? JSON.parse(v) : v; }
  const text = await chat([{ role: 'user', content: prompt }], { system: 'Tu réponds uniquement avec un objet JSON valide, sans texte autour.', json: true });
  const m = text.match(/\{[\s\S]*\}/);
  return JSON.parse(m ? m[0] : text);
}

/** Pour les messages d'interface : où en est le professeur. */
export function iaStatusText() {
  if (IA.kind === 'claude') return 'Professeur IA : Claude.';
  if (IA.state === 'off') return IA.error || 'Pas de professeur IA ici : lance l’académie avec le serveur local pour utiliser Gemma 4.';
  if (IA.state === 'sleep') return 'Le professeur dort : Ollama est éteint.';
  if (IA.state === 'nomodel') return `Ollama est réveillé, mais ${IA.wanted} n’est pas installé.`;
  return `Professeur prêt : ${IA.model} (local, via Ollama).`;
}
