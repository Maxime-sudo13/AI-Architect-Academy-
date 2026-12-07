"""Génère app/data/lessons.json et le manuel (manuel/*.md) à partir de deux sources :
- les COURS, en Markdown : content-src/cours/<id>.md, une partie par titre « ## Titre {#id} » ;
- les EXERCICES et le reste, en Python : content-src/lecons/mondeN.py (s simple, t technique, p pro,
  a analogie, k termes [fr, en], x exercices, c défi, e « explique à l'IA », r cartes de révision).
Chaque exercice porte src = l'id de la partie du cours qui contient sa réponse : l'application propose
« Revoir dans le cours » après une erreur, et ce générateur refuse un src inconnu ou un cours absent.
Usage : python content-src/gen_lessons.py (ou npm run content:build, qui lance aussi les contrôles)."""
import importlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..')
COURS = os.path.join(HERE, 'cours')
sys.path.insert(0, HERE)

# ---------------------------------------------------------------- leçons ---
L = {}
for n in range(1, 10):
    try:
        mod = importlib.import_module(f'lecons.monde{n}')
    except ModuleNotFoundError:
        continue
    for sid, les in mod.L.items():
        if sid in L:
            sys.exit(f'{sid} : leçon définie deux fois')
        L[sid] = les


# ---------------------------------------------------------------- cours ----
def load_course(sid):
    """Lit content-src/cours/<sid>.md → (parties, minutes de lecture). None si le cours n'existe pas."""
    path = os.path.join(COURS, sid + '.md')
    if not os.path.exists(path):
        return None
    txt = open(path, encoding='utf-8').read().replace('\r\n', '\n')
    if txt.startswith('---\n'):  # en-tête facultatif
        txt = txt[4:].split('\n---\n', 1)[1]
    # Une partie commence à chaque titre « ## », sauf à l'intérieur d'un bloc de code ``` (un README cité, par exemple).
    parts, fence = [], False
    for line in txt.split('\n'):
        if line.strip().startswith('```'):
            fence = not fence
        if not fence and line.startswith('## '):
            parts.append([line[3:]])
        elif parts:
            parts[-1].append(line)
    secs = []
    for title, *body in parts:
        m = re.match(r'(.+?)\s*\{#([a-z0-9-]+)\}\s*$', title)
        if not m:
            sys.exit(f'{sid} : titre de partie sans identifiant {{#id}} : « {title} »')
        secs.append(dict(id=m.group(2), h=m.group(1).strip(), md='\n'.join(body).strip()))
    words = sum(len(re.findall(r'\w+', x['md'])) for x in secs)
    return secs, max(3, round(words / 130))  # lecture attentive : environ 130 mots par minute


problems = []
for sid, les in L.items():
    got = load_course(sid)
    if not got:
        problems.append(f'{sid} : cours absent (content-src/cours/{sid}.md)')
        continue
    secs, minutes = got
    ids = [x['id'] for x in secs]
    if len(set(ids)) != len(ids):
        problems.append(f'{sid} : identifiants de parties en double')
    les['l'], les['duree'] = secs, minutes
    for i, x in enumerate(les['x']):
        if x.get('src') not in ids:
            problems.append(f'{sid} ex{i} : src « {x.get("src")} » ne désigne aucune partie du cours')
if problems:
    print('\n'.join('PROBLÈME : ' + p for p in problems))
    sys.exit(1)

json.dump(L, open(os.path.join(ROOT, 'app', 'data', 'lessons.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


# ---------------------------------------------------------------- manuel ---
# Le même contenu, en fichiers Markdown lisibles hors de l'application : un fichier par monde.
ENCADRES = {'retenir': 'À retenir', 'astuce': 'Astuce', 'attention': 'Attention', 'archi': "Le mot d'Archi",
            'exemple': 'Exemple', 'usine': "Dans l'usine Atlas", 'essaie': 'À toi de jouer'}


def to_markdown(md):
    """Convertit les encadrés :::type … ::: en citations Markdown standard."""
    out, box = [], None
    for line in md.split('\n'):
        m = re.match(r'^:::(\w+)\s*$', line.strip())
        if m and box is None:
            box = ENCADRES.get(m.group(1), 'Astuce')
            out.append(f'> **{box}**')
            out.append('>')
            continue
        if line.strip() == ':::' and box is not None:
            box = None
            continue
        out.append(f'> {line}'.rstrip() if box is not None else line)
    return '\n'.join(out)


cur = json.load(open(os.path.join(ROOT, 'app', 'data', 'curriculum.json'), encoding='utf-8'))
SK = {s['id']: s for s in cur['skills']}
man = os.path.join(ROOT, 'manuel')
os.makedirs(man, exist_ok=True)
index = ['# Le manuel de l’AI Architect Academy', '',
         'Le support de cours complet, étape par étape. Il est généré depuis `content-src/cours/` : '
         'ne modifie pas ces fichiers à la main, modifie les cours puis relance `npm run content:build`.', '']
for w in cur['worlds']:
    have = [sid for sid in w['skills'] if sid in L]
    if not have:
        continue
    name = f"monde-{w['n']}.md"
    doc = [f"# Monde {w['n']} · {w['name']}", '', f"*{w['etapes']}*", '']
    doc += [f"{i + 1}. [{SK[sid]['t']}](#{sid})" for i, sid in enumerate(have)] + ['']
    for i, sid in enumerate(have):
        les = L[sid]
        doc += [f'<a id="{sid}"></a>', '', f"## Chapitre {i + 1} · {SK[sid]['t']}", '', f"*{SK[sid].get('d', '')}* Environ {les['duree']} min de lecture.", '']
        for sec in les['l']:
            doc += [f"### {sec['h']}", '', to_markdown(sec['md']), '']
        doc += ['---', '']
    open(os.path.join(man, name), 'w', encoding='utf-8', newline='\n').write('\n'.join(doc))
    index.append(f"- [Monde {w['n']} · {w['name']}]({name}) : {len(have)} chapitre{'s' if len(have) > 1 else ''}")
open(os.path.join(man, 'README.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(index) + '\n')

print(len(L), 'leçons,', sum(len(v['x']) for v in L.values()), 'exercices,', sum(len(v['l']) for v in L.values()), 'parties de cours ; manuel dans manuel/')
