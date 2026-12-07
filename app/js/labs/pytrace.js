/* Petit interpréteur Python (un sous-ensemble) qui calcule la trace d'exécution d'un programme, pas à pas.
   Il sert au labo du Monde 2 : des programmes courts et prédéfinis, dont on veut montrer chaque étape.
   Le vrai Python (Pyodide) reste réservé au Code Lab : ici, la trace doit être instantanée, fiable et testable sous Node.

   Sous-ensemble pris en charge :
   - valeurs : entiers, décimaux, textes, booléens, None, listes, range ;
   - opérateurs : + - * / // % **, comparaisons (enchaînées), in, and, or, not ;
   - instructions : =, +=, -=, *=, /=, if / elif / else, while, for … in, def / return, pass, break, continue ;
   - fonctions : print, len, range, int, float, str, bool, abs, min, max, sum, round ; liste.append, liste.pop ;
   - f-strings simples (f"{x}", f"{x:.1f}", f"{x!r}").
   Portée simplifiée : une fonction lit ses variables locales, puis les globales.

   La trace est une liste d'événements { line, kind, …, state }. kind vaut : assign, def, cond, else, for, endfor,
   call, return, print, append, expr, error. state est une copie de l'état APRÈS l'événement :
   { frames: [{ fn, args, ret, vars: { nom: valeur } }], out: [lignes affichées], loops: { ligne: tours } },
   où chaque valeur est décrite par { t: type, r: repr Python, items?: [...] }. */

export class PyError extends Error {
  constructor(type, msg) { super(`${type}: ${msg}`); this.type = type; this.msg = msg; }
}
/** Décimal Python (float) : JavaScript ne distingue pas 19 de 19.0, on les étiquette donc. */
export class Float { constructor(v) { this.v = v; } }
class Range { constructor(a, b, s) { this.a = a; this.b = b; this.s = s; } list() { const o = []; for (let i = this.a; this.s > 0 ? i < this.b : i > this.b; i += this.s) o.push(i); return o; } }
class Fn { constructor(name, params, body) { this.name = name; this.params = params; this.body = body; } }
class Builtin { constructor(name, fn) { this.name = name; this.fn = fn; } }
class Ret { constructor(v) { this.v = v; } }
const BREAK = { jump: 'break' }, CONTINUE = { jump: 'continue' };

/* ---------- Types et affichage ---------- */
export function typeName(x) {
  if (x === null || x === undefined) return 'NoneType';
  if (typeof x === 'boolean') return 'bool';
  if (typeof x === 'number') return 'int';
  if (x instanceof Float) return 'float';
  if (typeof x === 'string') return 'str';
  if (Array.isArray(x)) return 'list';
  if (x instanceof Range) return 'range';
  if (x instanceof Fn) return 'function';
  return 'builtin_function_or_method';
}
function floatRepr(v) {
  if (Number.isNaN(v)) return 'nan';
  if (!Number.isFinite(v)) return v > 0 ? 'inf' : '-inf';
  if (Number.isInteger(v) && Math.abs(v) < 1e16) return (Object.is(v, -0) ? '-' : '') + Math.abs(v).toFixed(1);
  return String(v).replace(/e([+-])(\d)$/, 'e$10$2'); // Python écrit 1e-07 là où JavaScript écrit 1e-7
}
function strRepr(s) {
  const q = s.includes("'") && !s.includes('"') ? '"' : "'";
  return q + s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\t/g, '\\t').split(q).join('\\' + q) + q;
}
/** repr() de Python : ce que la console affiche pour une valeur (textes entre guillemets). */
export function repr(x) {
  if (x === null || x === undefined) return 'None';
  if (x === true) return 'True';
  if (x === false) return 'False';
  if (typeof x === 'number') return String(x);
  if (x instanceof Float) return floatRepr(x.v);
  if (typeof x === 'string') return strRepr(x);
  if (Array.isArray(x)) return `[${x.map(repr).join(', ')}]`;
  if (x instanceof Range) return x.s === 1 ? `range(${x.a}, ${x.b})` : `range(${x.a}, ${x.b}, ${x.s})`;
  if (x instanceof Fn) return `<function ${x.name}>`;
  return `<built-in function ${x.name}>`;
}
/** str() de Python : comme repr(), sauf qu'un texte s'affiche tel quel (c'est ce que fait print). */
export const str = (x) => (typeof x === 'string' ? x : repr(x));
/** Description d'une valeur pour l'affichage (2D et 3D) : type, repr, éléments d'une liste. */
export function desc(x) {
  const d = { t: typeName(x), r: repr(x) };
  if (Array.isArray(x)) d.items = x.map(desc);
  if (x instanceof Fn) d.params = x.params.slice();
  return d;
}

/* ---------- Analyse lexicale : lignes, indentation, jetons ---------- */
const KW = new Set(['if', 'elif', 'else', 'while', 'for', 'in', 'def', 'return', 'and', 'or', 'not', 'True', 'False', 'None', 'pass', 'break', 'continue']);
const OPS = ['**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '+', '-', '*', '/', '%', '<', '>', '=', '(', ')', '[', ']', ',', ':', '.', '!'];
const ESC = { n: '\n', t: '\t', '\\': '\\', "'": "'", '"': '"', '0': '\0' };
function tokenize(lines) {
  const toks = [], ind = [0];
  const err = (line, msg) => { const e = new PyError('SyntaxError', msg); e.line = line; throw e; };
  lines.forEach((raw, k) => {
    const line = k + 1;
    if (/^\s*(#.*)?$/.test(raw)) return; // ligne vide ou commentaire
    if (/^ *\t/.test(raw)) err(line, 'tabulation : indente avec des espaces');
    const col = raw.length - raw.trimStart().length;
    if (col > ind[ind.length - 1]) { ind.push(col); toks.push({ t: 'INDENT', line }); }
    while (col < ind[ind.length - 1]) { ind.pop(); toks.push({ t: 'DEDENT', line }); }
    if (col !== ind[ind.length - 1]) err(line, 'unindent does not match any outer indentation level');
    let j = col;
    while (j < raw.length) {
      const c = raw[j];
      if (c === ' ') { j++; continue; }
      if (c === '#') break;
      const at = j;
      let m;
      if ((m = /^(\d+\.\d*|\.\d+|\d+)/.exec(raw.slice(j)))) {
        j += m[0].length;
        toks.push({ t: 'NUM', v: m[0].includes('.') ? new Float(parseFloat(m[0])) : parseInt(m[0], 10), line, c0: at, c1: j });
        continue;
      }
      if ((m = /^[A-Za-z_À-ÿ][\wÀ-ÿ]*/.exec(raw.slice(j)))) {
        const w = m[0]; j += w.length;
        if ((w === 'f' || w === 'F') && (raw[j] === '"' || raw[j] === "'")) { const s = readStr(raw, j, line, err); j = s.end; toks.push({ t: 'FSTR', v: s.raw, line, c0: at, c1: j }); continue; }
        toks.push({ t: KW.has(w) ? 'KW' : 'NAME', v: w, line, c0: at, c1: j });
        continue;
      }
      if (c === '"' || c === "'") { const s = readStr(raw, j, line, err); j = s.end; toks.push({ t: 'STR', v: unescape(s.raw), line, c0: at, c1: j }); continue; }
      const op = OPS.find((o) => raw.startsWith(o, j));
      if (!op) err(line, `caractère inattendu « ${c} »`);
      j += op.length;
      toks.push({ t: 'OP', v: op, line, c0: at, c1: j });
    }
    toks.push({ t: 'NL', line });
  });
  const last = lines.length;
  while (ind.length > 1) { ind.pop(); toks.push({ t: 'DEDENT', line: last }); }
  toks.push({ t: 'EOF', line: last });
  return toks;
}
function readStr(raw, j, line, err) {
  const q = raw[j];
  let k = j + 1;
  while (k < raw.length && raw[k] !== q) k += raw[k] === '\\' ? 2 : 1;
  if (k >= raw.length) err(line, 'texte non terminé : il manque un guillemet');
  return { raw: raw.slice(j + 1, k), end: k + 1 };
}
const unescape = (s) => s.replace(/\\(.)/g, (_, c) => (c in ESC ? ESC[c] : `\\${c}`));

/* ---------- Analyse syntaxique : instructions et expressions ---------- */
/** Analyse un programme : { lines, body } (arbre d'instructions). Lève une PyError SyntaxError si besoin. */
export function parse(src) {
  const lines = String(src).replace(/\r\n?/g, '\n').split('\n');
  const toks = tokenize(lines);
  let p = 0;
  const peek = (o = 0) => toks[Math.min(p + o, toks.length - 1)];
  const next = () => toks[p++];
  const is = (t, v) => peek().t === t && (v === undefined || peek().v === v);
  const fail = (msg) => { const e = new PyError('SyntaxError', msg || 'invalid syntax'); e.line = peek().line; throw e; };
  const expect = (t, v) => { if (!is(t, v)) fail(v ? `« ${v} » attendu` : 'invalid syntax'); return next(); };
  // Une expression, avec son texte source (pour afficher « vibration > 6 »).
  const withSrc = () => {
    const a = peek(), e = expression(), b = toks[p - 1];
    return [e, a.line === b.line ? lines[a.line - 1].slice(a.c0, b.c1) : ''];
  };
  const block = () => {
    expect('OP', ':'); expect('NL'); expect('INDENT');
    const body = [];
    while (!is('DEDENT') && !is('EOF')) body.push(statement());
    if (is('DEDENT')) next();
    return body;
  };
  function statement() {
    const t = peek();
    if (t.t === 'KW') {
      if (t.v === 'if') {
        next();
        const branches = [];
        let [cond, src] = withSrc();
        branches.push({ kw: 'if', line: t.line, cond, src, body: block() });
        while (is('KW', 'elif')) { const e = next(); [cond, src] = withSrc(); branches.push({ kw: 'elif', line: e.line, cond, src, body: block() }); }
        let orelse = null;
        if (is('KW', 'else')) { const e = next(); orelse = { line: e.line, body: block() }; }
        return { k: 'if', line: t.line, branches, orelse };
      }
      if (t.v === 'while') { next(); const [cond, src] = withSrc(); return { k: 'while', line: t.line, cond, src, body: block() }; }
      if (t.v === 'for') {
        next();
        const name = expect('NAME').v; expect('KW', 'in');
        const [iter, src] = withSrc();
        return { k: 'for', line: t.line, name, iter, src, body: block() };
      }
      if (t.v === 'def') {
        next();
        const name = expect('NAME').v; expect('OP', '(');
        const params = [];
        while (!is('OP', ')')) { params.push(expect('NAME').v); if (!is('OP', ')')) expect('OP', ','); }
        next();
        return { k: 'def', line: t.line, name, params, body: block() };
      }
      if (t.v === 'return') { next(); const expr = is('NL') ? null : expression(); expect('NL'); return { k: 'return', line: t.line, expr }; }
      if (t.v === 'pass' || t.v === 'break' || t.v === 'continue') { next(); expect('NL'); return { k: t.v, line: t.line }; }
    }
    if (t.t === 'NAME' && peek(1).t === 'OP' && ['=', '+=', '-=', '*=', '/='].includes(peek(1).v)) {
      next(); const op = next().v;
      const [expr, src] = withSrc(); expect('NL');
      return { k: 'assign', line: t.line, name: t.v, op, expr, src };
    }
    const [expr, src] = withSrc(); expect('NL');
    return { k: 'expr', line: t.line, expr, src };
  }
  function expression() {
    let a = conj();
    while (is('KW', 'or')) { next(); a = { k: 'or', a, b: conj() }; }
    return a;
  }
  function conj() {
    let a = inv();
    while (is('KW', 'and')) { next(); a = { k: 'and', a, b: inv() }; }
    return a;
  }
  function inv() { if (is('KW', 'not')) { next(); return { k: 'not', a: inv() }; } return comparison(); }
  function comparison() {
    const items = [sum()], ops = [];
    for (;;) {
      if (is('OP') && ['<', '>', '<=', '>=', '==', '!='].includes(peek().v)) ops.push(next().v);
      else if (is('KW', 'in')) { next(); ops.push('in'); }
      else if (is('KW', 'not') && peek(1).t === 'KW' && peek(1).v === 'in') { next(); next(); ops.push('not in'); }
      else break;
      items.push(sum());
    }
    return ops.length ? { k: 'cmp', items, ops } : items[0];
  }
  function sum() {
    let a = term();
    while (is('OP', '+') || is('OP', '-')) { const op = next().v; a = { k: 'bin', op, a, b: term() }; }
    return a;
  }
  function term() {
    let a = factor();
    while (is('OP') && ['*', '/', '//', '%'].includes(peek().v)) { const op = next().v; a = { k: 'bin', op, a, b: factor() }; }
    return a;
  }
  function factor() {
    if (is('OP', '-') || is('OP', '+')) { const op = next().v; return { k: 'neg', op, a: factor() }; }
    const a = primary();
    if (is('OP', '**')) { next(); return { k: 'bin', op: '**', a, b: factor() }; }
    return a;
  }
  function primary() {
    let a = atom();
    for (;;) {
      if (is('OP', '(')) {
        next();
        const args = [];
        while (!is('OP', ')')) { args.push(expression()); if (!is('OP', ')')) expect('OP', ','); }
        next();
        a = { k: 'call', fn: a, args };
      } else if (is('OP', '[')) { next(); const index = expression(); expect('OP', ']'); a = { k: 'idx', obj: a, index }; }
      else if (is('OP', '.')) { next(); a = { k: 'attr', obj: a, name: expect('NAME').v }; }
      else return a;
    }
  }
  function atom() {
    const t = next();
    if (t.t === 'NUM') return { k: 'lit', v: t.v };
    if (t.t === 'STR') return { k: 'lit', v: t.v };
    if (t.t === 'FSTR') return fstring(t.v, t.line);
    if (t.t === 'NAME') return { k: 'name', id: t.v };
    if (t.t === 'KW' && t.v === 'True') return { k: 'lit', v: true };
    if (t.t === 'KW' && t.v === 'False') return { k: 'lit', v: false };
    if (t.t === 'KW' && t.v === 'None') return { k: 'lit', v: null };
    if (t.t === 'OP' && t.v === '(') { const e = expression(); expect('OP', ')'); return e; }
    if (t.t === 'OP' && t.v === '[') {
      const items = [];
      while (!is('OP', ']')) { items.push(expression()); if (!is('OP', ']')) expect('OP', ','); }
      next();
      return { k: 'list', items };
    }
    p--; return fail();
  }
  // f"Tour {i} : {m:.1f}" → parties littérales et expressions
  function fstring(raw, line) {
    const parts = [];
    let lit = '', i = 0;
    while (i < raw.length) {
      const c = raw[i];
      if ((c === '{' || c === '}') && raw[i + 1] === c) { lit += c; i += 2; continue; }
      if (c === '}') fail('« } » isolé dans une f-string');
      if (c !== '{') { lit += c; i++; continue; }
      const end = raw.indexOf('}', i);
      if (end < 0) fail('« { » non fermé dans une f-string');
      if (lit) { parts.push(unescape(lit)); lit = ''; }
      let inner = raw.slice(i + 1, end), spec = '', conv = '';
      const colon = inner.indexOf(':');
      if (colon >= 0) { spec = inner.slice(colon + 1); inner = inner.slice(0, colon); }
      const bang = inner.lastIndexOf('!');
      if (bang > 0 && inner[bang + 1] !== '=') { conv = inner.slice(bang + 1).trim(); inner = inner.slice(0, bang); }
      const sub = parse(inner.trim());
      if (sub.body.length !== 1 || sub.body[0].k !== 'expr') { const e = new PyError('SyntaxError', 'f-string : expression attendue'); e.line = line; throw e; }
      parts.push({ expr: sub.body[0].expr, spec, conv });
      i = end + 1;
    }
    if (lit) parts.push(unescape(lit));
    return { k: 'fstr', parts };
  }
  const body = [];
  while (!is('EOF')) { if (is('NL')) { next(); continue; } body.push(statement()); }
  return { lines, body };
}

/* ---------- Calcul ---------- */
const num = (x) => (x instanceof Float ? x.v : +x);
const isNum = (x) => typeof x === 'number' || typeof x === 'boolean' || x instanceof Float;
const isInt = (x) => typeof x === 'number' || typeof x === 'boolean';
const mk = (v, fl) => (fl ? new Float(v) : v);
export function truthy(x) {
  if (x === null || x === undefined || x === false) return false;
  if (x === true) return true;
  if (typeof x === 'number') return x !== 0;
  if (x instanceof Float) return x.v !== 0;
  if (typeof x === 'string' || Array.isArray(x)) return x.length > 0;
  if (x instanceof Range) return x.list().length > 0;
  return true;
}
function eq(a, b) {
  if (isNum(a) && isNum(b)) return num(a) === num(b);
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => eq(v, b[i]));
  return a === b;
}
function arith(op, a, b) {
  if (op === '+' && typeof a === 'string' && typeof b === 'string') return a + b;
  if (op === '+' && Array.isArray(a) && Array.isArray(b)) return [...a, ...b];
  if (op === '*' && (typeof a === 'string' || Array.isArray(a)) && isInt(b)) return rep(a, num(b));
  if (op === '*' && isInt(a) && (typeof b === 'string' || Array.isArray(b))) return rep(b, num(a));
  if (op === '%' && typeof a === 'string') throw new PyError('TypeError', 'formatage avec % non pris en charge ici');
  if (!isNum(a) || !isNum(b)) {
    if (op === '+' && typeof a === 'string') throw new PyError('TypeError', `can only concatenate str (not "${typeName(b)}") to str`);
    if (op === '+' && Array.isArray(a)) throw new PyError('TypeError', `can only concatenate list (not "${typeName(b)}") to list`);
    throw new PyError('TypeError', `unsupported operand type(s) for ${op}: '${typeName(a)}' and '${typeName(b)}'`);
  }
  const x = num(a), y = num(b), fl = a instanceof Float || b instanceof Float;
  switch (op) {
    case '+': return mk(x + y, fl);
    case '-': return mk(x - y, fl);
    case '*': return mk(x * y, fl);
    case '/': if (y === 0) throw new PyError('ZeroDivisionError', 'division by zero'); return new Float(x / y);
    case '//': if (y === 0) throw new PyError('ZeroDivisionError', 'integer division or modulo by zero'); return mk(Math.floor(x / y), fl);
    case '%': if (y === 0) throw new PyError('ZeroDivisionError', 'integer modulo by zero'); return mk(x - Math.floor(x / y) * y, fl);
    case '**': return !fl && y >= 0 ? x ** y : new Float(x ** y);
    default: throw new PyError('SyntaxError', `opérateur ${op} inconnu`);
  }
}
function rep(seq, n) {
  if (typeof seq === 'string') return seq.repeat(Math.max(0, n));
  const out = [];
  for (let i = 0; i < n; i++) out.push(...seq);
  return out;
}
function order(op, a, b) {
  let x, y;
  if (isNum(a) && isNum(b)) { x = num(a); y = num(b); }
  else if (typeof a === 'string' && typeof b === 'string') { x = a; y = b; }
  else throw new PyError('TypeError', `'${op}' not supported between instances of '${typeName(a)}' and '${typeName(b)}'`);
  return op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y;
}
function contains(seq, v) {
  if (typeof seq === 'string') { if (typeof v !== 'string') throw new PyError('TypeError', "'in <string>' requires string as left operand"); return seq.includes(v); }
  if (Array.isArray(seq)) return seq.some((x) => eq(x, v));
  if (seq instanceof Range) return seq.list().some((x) => eq(x, v));
  throw new PyError('TypeError', `argument of type '${typeName(seq)}' is not iterable`);
}
function iterable(x) {
  if (Array.isArray(x)) return x;
  if (typeof x === 'string') return [...x];
  if (x instanceof Range) return x.list();
  throw new PyError('TypeError', `'${typeName(x)}' object is not iterable`);
}
const roundHalfEven = (v) => { const f = Math.floor(v), d = v - f; return d > 0.5 ? f + 1 : d < 0.5 ? f : f % 2 === 0 ? f : f + 1; };
function formatSpec(v, spec) {
  const m = /^\.(\d+)f$/.exec(spec);
  if (m) { if (!isNum(v)) throw new PyError('ValueError', `Unknown format code 'f' for object of type '${typeName(v)}'`); return num(v).toFixed(Number(m[1])); }
  if (spec === 'd' && isInt(v)) return String(num(v));
  return str(v);
}

/* ---------- Exécution et trace ---------- */
/** Exécute le programme et renvoie { lines, trace }. Une erreur Python termine la trace par un événement « error ». */
export function run(src, { max = 1500 } = {}) {
  const trace = [];
  let parsed;
  try { parsed = parse(src); } catch (e) {
    if (!(e instanceof PyError)) throw e;
    trace.push({ line: e.line || 1, kind: 'error', error: e.type, msg: e.msg, state: { frames: [{ fn: '<module>', args: null, ret: null, vars: {} }], out: [], loops: {} } });
    return { lines: String(src).split('\n'), trace };
  }
  const out = [], loops = {};
  const G = { fn: '<module>', args: null, ret: null, vars: new Map() };
  const stack = [G];
  let line = 1;
  const top = () => stack[stack.length - 1];
  const state = () => ({
    frames: stack.map((f) => ({ fn: f.fn, args: f.args, ret: f.ret, vars: Object.fromEntries([...f.vars].map(([k, v]) => [k, desc(v)])) })),
    out: out.slice(), loops: { ...loops },
  });
  const emit = (kind, data = {}) => {
    if (trace.length >= max) throw new PyError('RuntimeError', 'programme trop long pour la trace');
    trace.push({ line, kind, ...data, state: state() });
  };
  const B = (name, fn) => new Builtin(name, fn);
  const arity = (name, args, lo, hi = lo) => { if (args.length < lo || args.length > hi) throw new PyError('TypeError', `${name}() attend ${lo === hi ? lo : `${lo} à ${hi}`} argument${hi > 1 ? 's' : ''}, ${args.length} reçu${args.length > 1 ? 's' : ''}`); };
  const toInt = (x) => {
    if (isInt(x)) return num(x);
    if (x instanceof Float) return Math.trunc(x.v);
    if (typeof x === 'string' && /^\s*[+-]?\d+\s*$/.test(x)) return parseInt(x, 10);
    if (typeof x === 'string') throw new PyError('ValueError', `invalid literal for int() with base 10: ${repr(x)}`);
    throw new PyError('TypeError', `int() argument must be a string or a number, not '${typeName(x)}'`);
  };
  const toFloat = (x) => {
    if (isNum(x)) return new Float(num(x));
    if (typeof x === 'string' && /^\s*[+-]?(\d+\.?\d*|\.\d+)\s*$/.test(x)) return new Float(parseFloat(x));
    if (typeof x === 'string') throw new PyError('ValueError', `could not convert string to float: ${repr(x)}`);
    throw new PyError('TypeError', `float() argument must be a string or a number, not '${typeName(x)}'`);
  };
  const extreme = (name, args, pick) => {
    const xs = args.length === 1 ? iterable(args[0]) : args;
    if (!xs.length) throw new PyError('ValueError', `${name}() arg is an empty sequence`);
    return xs.reduce((m, v) => (pick(v, m) ? v : m));
  };
  const BUILTINS = {
    print: B('print', (args) => { const text = args.map(str).join(' '); out.push(text); emit('print', { text }); return null; }),
    len: B('len', (args) => { arity('len', args, 1); const x = args[0]; if (typeof x === 'string' || Array.isArray(x)) return x.length; if (x instanceof Range) return x.list().length; throw new PyError('TypeError', `object of type '${typeName(x)}' has no len()`); }),
    range: B('range', (args) => {
      arity('range', args, 1, 3);
      if (!args.every(isInt)) throw new PyError('TypeError', "'float' object cannot be interpreted as an integer");
      const [a, b, s] = args.length === 1 ? [0, num(args[0]), 1] : [num(args[0]), num(args[1]), args.length === 3 ? num(args[2]) : 1];
      if (s === 0) throw new PyError('ValueError', 'range() arg 3 must not be zero');
      return new Range(a, b, s);
    }),
    int: B('int', (args) => { arity('int', args, 1); return toInt(args[0]); }),
    float: B('float', (args) => { arity('float', args, 1); return toFloat(args[0]); }),
    str: B('str', (args) => { arity('str', args, 1); return str(args[0]); }),
    bool: B('bool', (args) => { arity('bool', args, 1); return truthy(args[0]); }),
    abs: B('abs', (args) => { arity('abs', args, 1); const x = args[0]; if (!isNum(x)) throw new PyError('TypeError', `bad operand type for abs(): '${typeName(x)}'`); return mk(Math.abs(num(x)), x instanceof Float); }),
    min: B('min', (args) => extreme('min', args, (v, m) => order('<', v, m))),
    max: B('max', (args) => extreme('max', args, (v, m) => order('>', v, m))),
    sum: B('sum', (args) => { arity('sum', args, 1); return iterable(args[0]).reduce((s, v) => arith('+', s, v), 0); }),
    round: B('round', (args) => {
      arity('round', args, 1, 2);
      if (!isNum(args[0])) throw new PyError('TypeError', `type ${typeName(args[0])} doesn't define __round__ method`);
      if (args.length === 1) return roundHalfEven(num(args[0]));
      const k = 10 ** num(args[1]), r = roundHalfEven(num(args[0]) * k) / k;
      return mk(r, args[0] instanceof Float);
    }),
  };
  const lookup = (name) => {
    if (top().vars.has(name)) return top().vars.get(name);
    if (G.vars.has(name)) return G.vars.get(name);
    if (BUILTINS[name]) return BUILTINS[name];
    throw new PyError('NameError', `name '${name}' is not defined`);
  };
  // Méthodes des listes et des textes : obj.nom(...). L'ajout dans une liste est un événement de la trace.
  function method(obj, name, objNode) {
    const label = objNode.k === 'name' ? objNode.id : null;
    if (Array.isArray(obj) && name === 'append') return B('append', (args) => { arity('append', args, 1); obj.push(args[0]); emit('append', { name: label, value: desc(args[0]) }); return null; });
    if (Array.isArray(obj) && name === 'pop') return B('pop', (args) => { if (!obj.length) throw new PyError('IndexError', 'pop from empty list'); const v = obj.pop(); emit('pop', { name: label, value: desc(v) }); return v; });
    if (typeof obj === 'string' && name === 'upper') return B('upper', () => obj.toUpperCase());
    if (typeof obj === 'string' && name === 'lower') return B('lower', () => obj.toLowerCase());
    throw new PyError('AttributeError', `'${typeName(obj)}' object has no attribute '${name}'`);
  }
  function call(f, args) {
    if (f instanceof Builtin) return f.fn(args);
    if (!(f instanceof Fn)) throw new PyError('TypeError', `'${typeName(f)}' object is not callable`);
    if (args.length !== f.params.length) throw new PyError('TypeError', `${f.name}() takes ${f.params.length} positional argument${f.params.length > 1 ? 's' : ''} but ${args.length} ${args.length > 1 ? 'were' : 'was'} given`);
    if (stack.length >= 40) throw new PyError('RecursionError', 'maximum recursion depth exceeded');
    const caller = line;
    const fr = { fn: f.name, args: f.params.map((p, i) => [p, desc(args[i])]), ret: null, vars: new Map(f.params.map((p, i) => [p, args[i]])) };
    stack.push(fr);
    emit('call', { fn: f.name, args: fr.args });
    let v = null;
    try { exec(f.body); } catch (e) { if (e instanceof Ret) v = e.v; else throw e; } // une erreur laisse la pile telle quelle (comme un traceback)
    fr.ret = desc(v);
    emit('return', { fn: f.name, value: desc(v) }); // le cadre est encore sur la pile, avec sa valeur de retour
    stack.pop();
    line = caller;
    return v;
  }
  function ev(n) {
    switch (n.k) {
      case 'lit': return n.v;
      case 'name': return lookup(n.id);
      case 'list': return n.items.map(ev);
      case 'fstr': return n.parts.map((part) => { if (typeof part === 'string') return part; const v = ev(part.expr); return part.conv === 'r' ? repr(v) : formatSpec(v, part.spec); }).join('');
      case 'neg': { const v = ev(n.a); if (!isNum(v)) throw new PyError('TypeError', `bad operand type for unary ${n.op}: '${typeName(v)}'`); return n.op === '-' ? mk(-num(v), v instanceof Float) : mk(num(v), v instanceof Float); }
      case 'not': return !truthy(ev(n.a));
      case 'and': { const a = ev(n.a); return truthy(a) ? ev(n.b) : a; }
      case 'or': { const a = ev(n.a); return truthy(a) ? a : ev(n.b); }
      case 'bin': return arith(n.op, ev(n.a), ev(n.b));
      case 'cmp': {
        let a = ev(n.items[0]);
        for (let i = 0; i < n.ops.length; i++) {
          const op = n.ops[i], b = ev(n.items[i + 1]);
          const ok = op === '==' ? eq(a, b) : op === '!=' ? !eq(a, b) : op === 'in' ? contains(b, a) : op === 'not in' ? !contains(b, a) : order(op, a, b);
          if (!ok) return false;
          a = b;
        }
        return true;
      }
      case 'idx': {
        const o = ev(n.obj), i = ev(n.index);
        if (!(typeof o === 'string' || Array.isArray(o))) throw new PyError('TypeError', `'${typeName(o)}' object is not subscriptable`);
        if (!isInt(i)) throw new PyError('TypeError', `${typeName(o)} indices must be integers, not ${typeName(i)}`);
        const k = num(i) < 0 ? o.length + num(i) : num(i);
        if (k < 0 || k >= o.length) throw new PyError('IndexError', `${typeName(o)} index out of range`);
        return o[k];
      }
      case 'attr': return method(ev(n.obj), n.name, n.obj);
      case 'call': { const f = ev(n.fn); return call(f, n.args.map(ev)); }
      default: throw new PyError('SyntaxError', 'expression inconnue');
    }
  }
  function exec(body) { for (const s of body) stmt(s); }
  function stmt(s) {
    line = s.line;
    switch (s.k) {
      case 'assign': {
        let v = ev(s.expr);
        line = s.line;
        const cur = s.op === '=' ? (top().vars.has(s.name) ? top().vars.get(s.name) : undefined) : lookup(s.name);
        if (s.op !== '=') v = arith(s.op[0], cur, v);
        top().vars.set(s.name, v);
        emit('assign', { name: s.name, op: s.op, src: s.src, value: desc(v), old: cur === undefined ? null : desc(cur) });
        return;
      }
      case 'def': { const f = new Fn(s.name, s.params, s.body); top().vars.set(s.name, f); emit('def', { name: s.name, value: desc(f) }); return; }
      case 'expr': {
        const n0 = trace.length;
        ev(s.expr);
        line = s.line;
        const last = trace[trace.length - 1];
        if (trace.length === n0 || last.line !== s.line || last.kind === 'call') emit('expr', { src: s.src });
        return;
      }
      case 'if': {
        for (const b of s.branches) {
          line = b.line;
          const c = truthy(ev(b.cond));
          line = b.line;
          emit('cond', { kw: b.kw, src: b.src, value: c });
          if (c) { exec(b.body); return; }
        }
        if (s.orelse) { line = s.orelse.line; emit('else'); exec(s.orelse.body); }
        return;
      }
      case 'while': {
        loops[s.line] = 0;
        for (;;) {
          line = s.line;
          const c = truthy(ev(s.cond));
          line = s.line;
          if (c) loops[s.line]++;
          emit('cond', { kw: 'while', src: s.src, value: c, iter: loops[s.line] });
          if (!c) return;
          try { exec(s.body); } catch (e) { if (e === BREAK) return; if (e !== CONTINUE) throw e; }
        }
      }
      case 'for': {
        const it = ev(s.iter);
        const seq = Array.isArray(it) ? it : iterable(it); // une liste est parcourue en direct, comme en Python
        loops[s.line] = 0;
        for (let i = 0; ; i++) {
          line = s.line;
          if (i >= seq.length) { emit('endfor', { var: s.name, src: s.src, total: loops[s.line] }); return; }
          top().vars.set(s.name, seq[i]);
          loops[s.line] = i + 1;
          emit('for', { var: s.name, src: s.src, value: desc(seq[i]), iter: i + 1, total: seq.length });
          try { exec(s.body); } catch (e) { if (e === BREAK) return; if (e !== CONTINUE) throw e; }
        }
      }
      case 'return': {
        if (stack.length === 1) throw new PyError('SyntaxError', "'return' outside function");
        const v = s.expr ? ev(s.expr) : null;
        line = s.line;
        throw new Ret(v);
      }
      case 'pass': emit('expr', { src: 'pass' }); return;
      case 'break': case 'continue': emit('expr', { src: s.k }); throw s.k === 'break' ? BREAK : CONTINUE;
      default: throw new PyError('SyntaxError', 'instruction inconnue');
    }
  }
  try { exec(parsed.body); } catch (e) {
    if (e instanceof PyError) emit2('error', { error: e.type, msg: e.msg });
    else if (e === BREAK || e === CONTINUE) emit2('error', { error: 'SyntaxError', msg: `'${e.jump}' outside loop` });
    else throw e;
  }
  // Un événement d'erreur est toujours ajouté, même si la limite de longueur est atteinte.
  function emit2(kind, data) { trace.push({ line, kind, ...data, state: state() }); }
  return { lines: parsed.lines, trace };
}

/* ---------- Repères dans une trace (pour les questions et les tests) ---------- */
const nth = (T, pred, k) => { let c = 0; for (let i = 0; i < T.length; i++) if (pred(T[i]) && ++c === k) return i; return -1; };
/** Le k-ième moment où la ligne n se termine (un appel de fonction ne termine pas sa ligne). */
export const afterLine = (n, k = 1) => (T) => nth(T, (e) => e.line === n && e.kind !== 'call', k);
/** Le k-ième appel de la fonction fn (cadre posé sur la pile). */
export const atCall = (fn, k = 1) => (T) => nth(T, (e) => e.kind === 'call' && e.fn === fn, k);
/** Fin du k-ième tour de la boucle de la ligne n : juste avant le tour suivant ou la sortie de boucle. */
export const endOfTurn = (n, k) => (T) => { const i = nth(T, (e) => e.line === n && (e.kind === 'for' || e.kind === 'endfor' || (e.kind === 'cond' && e.kw === 'while')), k + 1); return i < 0 ? -1 : i - 1; };
/** Sortie de la boucle de la ligne n. */
export const loopDone = (n) => (T) => T.findIndex((e) => e.line === n && (e.kind === 'endfor' || (e.kind === 'cond' && e.kw === 'while' && !e.value)));
export const theEnd = (T) => T.length - 1;

/* Ce qu'on observe à un moment de la trace, sous forme de texte comparable aux réponses. */
const visible = (ev, name) => { const F = ev.state.frames, v = F[F.length - 1].vars[name] || F[0].vars[name]; return v || null; };
export const valueOf = (name) => (T, i) => { const v = visible(T[i], name); return v ? v.r : 'absente'; };
export const anywhere = (name) => (T, i) => { for (const f of T[i].state.frames) if (f.vars[name]) return f.vars[name].r; return 'absente'; };
export const output = (T, i) => T[i].state.out.join('\n');
export const turns = (n) => (T, i) => String(T[i].state.loops[n] ?? 0);
export const stackOf = (T, i) => T[i].state.frames.slice(1).map((f) => f.fn).join(' > ') || 'vide';
export const errorOr = (name) => (T, i) => (T[i].kind === 'error' ? T[i].error : valueOf(name)(T, i));
export const condCount = (T, i) => String(T.slice(0, i + 1).filter((e) => e.kind === 'cond').length);
