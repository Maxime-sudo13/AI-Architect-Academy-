// Render each Docs widget (JSX module) to static SVG markup, and each LaTeX block to KaTeX HTML.
import { transform } from 'esbuild';
import fs from 'fs';
import path from 'path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import katex from 'katex';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

globalThis.React = React;
globalThis.claude = {
  // Same contract as the Docs runtime: children receives each source's rows plus a datum() helper.
  Visualize: ({ sources, children }) => {
    const args = {};
    for (const [k, v] of Object.entries(sources || {})) args[k] = v.data;
    args.datum = () => ({});
    return children(args);
  },
};

const dir = path.join(HERE, '..', 'source', 'widgets');
const tmpDir = path.join(HERE, 'tmp');
fs.mkdirSync(tmpDir, { recursive: true });
const out = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.jsx'))) {
  const id = f.replace('.jsx', '');
  const code = fs.readFileSync(path.join(dir, f), 'utf8');
  const r = await transform(code, {
    loader: 'jsx', jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment', format: 'esm',
  });
  const file = path.join(tmpDir, id + '.mjs');
  fs.writeFileSync(file, r.code);
  const mod = await import(file);
  let svg = renderToStaticMarkup(React.createElement(mod.default));
  // Drop editor-only attributes.
  svg = svg.replace(/\sdata-claude-[a-z-]+="[^"]*"/g, '');
  // Make marker / def ids unique per figure so several inline SVGs can share a page.
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  for (const x of new Set(ids)) {
    const nx = `${id.slice(0, 8)}-${x}`;
    svg = svg.split(`id="${x}"`).join(`id="${nx}"`).split(`url(#${x})`).join(`url(#${nx})`);
  }
  out[id] = svg;
}
fs.mkdirSync(path.join(HERE, 'out'), { recursive: true });
fs.writeFileSync(path.join(HERE, 'out', 'svgs.json'), JSON.stringify(out));
console.log('widgets', Object.keys(out).length);

// LaTeX blocks collected by the Python builder.
const texIn = path.join(HERE, 'out', 'tex_in.json');
if (fs.existsSync(texIn)) {
  const list = JSON.parse(fs.readFileSync(texIn, 'utf8'));
  const html = list.map((t) => katex.renderToString(t, { displayMode: true, throwOnError: false, strict: 'ignore', output: 'html' }));
  const errs = html.filter((h) => h.includes('katex-error')).length;
  fs.writeFileSync(path.join(HERE, 'out', 'tex_out.json'), JSON.stringify(html));
  console.log('formulas', html.length, 'errors', errs);
}
