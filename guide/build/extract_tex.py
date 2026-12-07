"""Extrait les formules LaTeX de l'export HTML du guide vers out/tex_in.json (lu ensuite par render.mjs)."""
import html, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
page = open(os.path.join(HERE, '..', 'source', 'guide-export.html'), encoding='utf-8').read()
tex = [html.unescape(m) for m in re.findall(r'<pre><code class="language-latex">(.*?)</code></pre>', page, flags=re.S)]
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
json.dump(tex, open(os.path.join(HERE, 'out', 'tex_in.json'), 'w', encoding='utf-8'))
print(len(tex), 'formules extraites')
