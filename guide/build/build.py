"""Build the stand-alone HTML artifact of the guide from the Docs export + rendered widgets."""
import json, os, re, html as H
from bs4 import BeautifulSoup, NavigableString

HERE = os.path.dirname(os.path.abspath(__file__))
doc = open(os.path.join(HERE, '..', 'source', 'guide-export.html'), encoding='utf-8').read()
svgs = json.load(open(os.path.join(HERE, 'out', 'svgs.json')))
tex_html = json.load(open(os.path.join(HERE, 'out', 'tex_out.json')))
soup = BeautifulSoup(doc, 'html.parser')

IMGS = {
    'blob/79fc1634-f700': ('img/augmentation.webp', 1468, 861),
    'blob/07bb2caf-38db': ('img/cnn-filtres.webp', 1701, 1581),
    'blob/79cfd04a-16b4': ('img/vit-patchs.webp', 1458, 760),
    'blob/36a179a6-d89d': ('img/diffusion.webp', 1600, 520),
}
SHORT = ['Le métier', 'Plan 12 mois', 'Maths', 'Machine learning', 'Neurones', 'Entraînement',
         'Biais inductifs', 'CNN', 'RNN', 'Transformer', 'LLM', 'Vision', 'Génératifs',
         'Graphes et tabulaire', 'Renforcement', 'Adapter', 'Inférence', 'Méthode',
         'Prompts, RAG, agents', 'MLOps', 'IA responsable', 'Études de cas', 'Projets',
         'Ressources', 'Glossaire']

def frag(markup):
    return BeautifulSoup(markup, 'html.parser')

# 1. Title and byline go to the hero.
soup.find('h1').decompose()
byline = soup.find('time')
if byline:
    byline.find_parent('p').decompose()

# 2. Headings: parts -> h2.part, chapters -> h3.chap, sections -> h4.
parts, chapters = [], []
for h in soup.find_all(['h1', 'h2', 'h3']):
    txt = h.get_text()
    if h.name == 'h1':
        m = re.match(r'Partie (\d+) — (.*)', txt)
        h.name = 'h2'; h['class'] = 'part'; h['id'] = f'partie-{m.group(1)}'
        h.clear(); h.append(frag(f'<span class="pn">Partie {m.group(1)}</span>{H.escape(m.group(2))}'))
        parts.append((m.group(1), m.group(2), []))
    elif h.name == 'h2':
        m = re.match(r'Chapitre (\d+) — (.*)', txt)
        h.name = 'h3'; h['class'] = 'chap'
        if m:
            n = int(m.group(1)); h['id'] = f'ch-{n}'
            h.clear(); h.append(frag(f'<span class="cn">{n}</span>{H.escape(m.group(2))}'))
            chapters.append((n, m.group(2)))
            parts[-1][2].append((n, m.group(2)))
        elif txt.startswith('Comment utiliser'):
            h['id'] = 'introduction'
        else:
            h['id'] = 'annexes'
    else:
        h.name = 'h4'
        del h['id']

# 3. Widgets -> inline SVG figures.
for f in soup.find_all('figure', attrs={'data-embed': True}):
    nid = f['data-embed'].split('/')[1]
    cap = f.find('figcaption').get_text()
    new = frag(f'<figure class="fig"><div class="media" role="button" tabindex="0" aria-label="Agrandir le schéma">{svgs[nid]}</div>'
               f'<figcaption><span class="ct"><span class="fn"></span>{H.escape(cap)}</span><button class="zoom" type="button">Agrandir</button></figcaption></figure>')
    f.replace_with(new)

# 4. Photos.
for img in soup.find_all('img'):
    src, w, h = IMGS[img['src']]
    alt = img.get('alt', '')
    new = frag(f'<figure class="fig photo"><div class="media" role="button" tabindex="0" aria-label="Agrandir l’image">'
               f'<img src="{src}" width="{w}" height="{h}" alt="{H.escape(alt)}" loading="lazy" decoding="async"></div>'
               f'<figcaption><span class="ct"><span class="fn"></span>{H.escape(alt)}</span><button class="zoom" type="button">Agrandir</button></figcaption></figure>')
    p = img.find_parent('p')
    (p if p and p.get_text(strip=True) == '' else img).replace_with(new)

# 5. Formulas and code.
k = 0
for pre in soup.find_all('pre'):
    code = pre.find('code')
    lang = (code.get('class') or [''])[0].replace('language-', '') if code else ''
    if lang == 'latex':
        pre.replace_with(frag(f'<div class="math">{tex_html[k]}</div>')); k += 1
    else:
        label = {'python': 'Python', 'markdown': 'Modèle Markdown', 'csv': 'CSV'}.get(lang, lang or 'Code')
        box = frag(f'<div class="code"><div class="code-bar"><span>{H.escape(label)}</span><button class="copy" type="button">Copier</button></div></div>').div
        pre.wrap(box)  # the bar stays first, the code block is appended after it
assert k == len(tex_html), (k, len(tex_html))

# 6. Tables: wrapper + labelled cells for narrow screens.
for t in soup.find_all('table'):
    heads = [th.get_text(' ', strip=True) for th in t.find('thead').find_all('th')] if t.find('thead') else []
    if len(heads) >= 3:
        t['class'] = 'stack'
        for tr in t.find('tbody').find_all('tr'):
            for i, td in enumerate(tr.find_all('td')):
                if i < len(heads):
                    td['data-l'] = heads[i]
    t.wrap(soup.new_tag('div', attrs={'class': 'tbl'}))

# 7. Quiz answers start closed.
for d in soup.find_all('details'):
    if d.has_attr('open'):
        del d['open']
    s = d.find('summary')
    if s and s.get_text(strip=True) == 'Réponses':
        s.string = 'Voir les réponses'

# 8. Checklists become usable.
for li in soup.find_all('li', attrs={'data-checked': True}):
    li.parent['class'] = 'tasks'
    inp = li.find('input')
    if inp:
        del inp['disabled']
        p = inp.parent
        p.name = 'label'
    del li['data-checked']

# 9. External links open outside the page.
for a in soup.find_all('a', href=True):
    if a['href'].startswith('http'):
        a['target'] = '_blank'; a['rel'] = 'noopener'

# 10. Hero: lead paragraph + map figure (first figure) and its reading line.
intro_h = soup.find(id='introduction')
lead = intro_h.find_next_sibling('p')
lead.extract()
first_fig = soup.find('figure', class_='fig')
after = first_fig.find_next_sibling('p')
first_fig.extract(); after.extract()

# 11. Number figures in reading order (hero map first).
body_html = str(soup)
n_total = len(soup.find_all('figure', class_='fig')) + 1

toc_parts = []
for pn, pt, chs in parts:
    items = ''.join(f'<li><a href="#ch-{n}"><span>{n}</span>{H.escape(t)}</a></li>' for n, t in chs)
    toc_parts.append(f'<div class="tp"><h3><a href="#partie-{pn}">Partie {pn} · {H.escape(pt)}</a></h3><ol>{items}</ol></div>')
toc = ''.join(toc_parts)
nav = '<a href="#introduction">Introduction</a>' + ''.join(
    f'<a href="#ch-{n}"><b>{n}</b> {H.escape(SHORT[n-1])}</a>' for n, _ in chapters) + '<a href="#annexes">Annexes</a>'

hero_fig = str(first_fig)
page = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
page = (page.replace('{{LEAD}}', str(lead)).replace('{{HERO_FIG}}', hero_fig).replace('{{HERO_AFTER}}', str(after))
            .replace('{{NAV}}', nav).replace('{{TOC}}', toc).replace('{{BODY}}', body_html))

# Final numbering pass over the whole page.
count = [0]
def num(m):
    count[0] += 1
    return f'<span class="fn">Figure {count[0]} · </span>'
page = re.sub(r'<span class="fn"></span>', num, page)
open(os.path.join(HERE, '..', 'site', 'index.html'), 'w', encoding='utf-8').write(page)
print('figures', count[0], 'chapters', len(chapters), 'parts', len(parts), 'bytes', len(page.encode()))
