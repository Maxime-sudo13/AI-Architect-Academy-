/* Rendu des cours, écrits dans un Markdown simple. Tout le texte est d'abord échappé, puis un petit
   sous-ensemble est mis en forme : on peut donc afficher sans risque un cours généré par l'IA.

   Blocs : ### sous-titre ; paragraphes ; listes « - » et « 1. » ; code ```python … ``` (```python nom.py pour un fichier) ;
   tableaux | a | b | ; encadrés :::retenir, :::astuce, :::attention, :::archi, :::exemple, :::usine, :::essaie … :::
   En ligne : **gras**, *italique*, `code`. */
import { esc } from './util.js';

export const ENCADRES = { retenir: 'À retenir', astuce: 'Astuce', attention: 'Attention', archi: 'Le mot d’Archi', exemple: 'Exemple', usine: 'Dans l’usine Atlas', essaie: 'À toi de jouer' };

function inline(s) {
  // s est déjà échappé. On isole d'abord le code en ligne pour ne rien mettre en forme à l'intérieur.
  return s.split(/(`[^`]+`)/g).map((part) => {
    if (/^`[^`]+`$/.test(part)) return `<code>${part.slice(1, -1)}</code>`;
    return part.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(«'"])\*(\S(?:[^*]*?\S)?)\*(?=[\s).,;:!?»'"]|$)/g, '$1<em>$2</em>');
  }).join('');
}

/** Markdown → HTML. options.tryCode : ajoute un bouton « Essayer » aux blocs Python. */
export function md(src, { tryCode = false } = {}) {
  const lines = String(src || '').replace(/\r/g, '').split('\n');
  const out = [];
  let i = 0;
  const para = [];
  const flush = () => { if (para.length) { out.push(`<p>${inline(esc(para.join(' ')))}</p>`); para.length = 0; } };
  while (i < lines.length) {
    const line = lines[i];
    const t = line.trim();
    if (!t) { flush(); i++; continue; }
    let m;
    if ((m = t.match(/^```(\w*)\s*(\S*)/))) {
      flush();
      // ```python outils.py ou ```python numpy : un mot après le langage sert d'étiquette, sans bouton « Essayer »
      // (fichier à part, ou bibliothèque absente du Python de l'académie).
      const lang = m[1] || 'text', file = m[2], code = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) code.push(lines[i++]);
      i++;
      const txt = code.join('\n');
      const btn = tryCode && lang === 'python' && !file ? `<button class="btn sm ghost try" type="button" data-code="${esc(txt)}">Essayer ce code</button>` : '';
      // Étiquette : le nom du fichier (outils.py), ou « python · numpy » pour un exemple qui demande une bibliothèque.
      const label = file ? (file.includes('.') || file.endsWith('/') ? file : `${lang} · ${file}`) : lang === 'text' ? 'texte' : lang;
      out.push(`<div class="cblock"><div class="cblock-h"><span>${esc(label)}</span>${btn}</div><pre><code>${esc(txt)}</code></pre></div>`);
      continue;
    }
    if ((m = t.match(/^:::(\w+)/))) {
      flush();
      const kind = ENCADRES[m[1]] ? m[1] : 'astuce', body = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') body.push(lines[i++]);
      i++;
      out.push(`<aside class="call call-${kind}"><b class="call-t">${ENCADRES[kind]}</b>${md(body.join('\n'), { tryCode })}</aside>`);
      continue;
    }
    if ((m = t.match(/^(#{3,4})\s+(.*)$/))) { flush(); out.push(`<h4>${inline(esc(m[2]))}</h4>`); i++; continue; }
    if (t.startsWith('|')) {
      flush();
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(lines[i++].trim());
      const cells = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => inline(esc(c.trim())));
      const head = cells(rows[0]), body = rows.slice(rows[1] && /^\|?\s*:?-{2,}/.test(rows[1]) ? 2 : 1);
      out.push(`<div class="scroll"><table class="mdt"><thead><tr>${head.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^[-*]\s+/.test(t) || /^\d+[.)]\s+/.test(t)) {
      flush();
      const ordered = /^\d/.test(t), items = [];
      while (i < lines.length && (ordered ? /^\d+[.)]\s+/ : /^[-*]\s+/).test(lines[i].trim())) items.push(lines[i++].trim().replace(/^([-*]|\d+[.)])\s+/, ''));
      out.push(`<${ordered ? 'ol' : 'ul'}>${items.map((x) => `<li>${inline(esc(x))}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`);
      continue;
    }
    para.push(t);
    i++;
  }
  flush();
  return out.join('');
}

/** Version parlée d'un texte Markdown : sans balises ni code, prête pour la synthèse vocale. */
export function mdText(src) {
  return String(src || '')
    .replace(/```[\s\S]*?```/g, ' (exemple de code à l’écran) ')
    .replace(/^:::(\w+)\s*$/gm, (_, k) => (ENCADRES[k] ? `${ENCADRES[k]} : ` : ''))
    .replace(/^:::\s*$/gm, '')
    .replace(/^\|?\s*:?-{2,}.*$/gm, '')
    .replace(/\|/g, ', ')
    .replace(/[`*#]/g, '')
    .replace(/^\s*[-]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}
