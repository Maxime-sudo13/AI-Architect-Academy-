"""Contrôle des leçons rédigées (app/data/lessons.json). Code de sortie 1 en cas de problème.

Exercices :
- forme des exercices auto-corrigés (réponse de QCM valide, au moins 3 paires ou étapes) ;
- pour chaque exercice de code (code, debug) et chaque défi de code : la solution de référence passe
  ses tests, et le code de départ ne les passe PAS (sinon l'exercice est trivial) ;
- chaque exercice renvoie (src) vers une partie existante du cours.
Cours :
- au moins 5 parties, dont un résumé (id « resume ») ;
- encadrés ::: et blocs de code ``` bien refermés, types d'encadrés connus ;
- chaque terme clé (k) apparaît dans le cours : on n'interroge pas sur un mot jamais expliqué ;
- chaque exemple ```python exécutable (sans étiquette) tourne sans erreur, sauf s'il montre exprès
  une erreur dont le type est nommé dans la partie (« TypeError », « ZeroDivisionError »…).
Le code s'exécute dans un dossier temporaire neuf : les exemples qui écrivent des fichiers ne salissent rien.
Usage : python3 tools/check_lessons.py
"""
import contextlib, io, json, os, re, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
LESSONS = os.path.join(HERE, '..', 'app', 'data', 'lessons.json')
CURRICULUM = os.path.join(HERE, '..', 'app', 'data', 'curriculum.json')
ENCADRES = {'retenir', 'astuce', 'attention', 'archi', 'exemple', 'usine', 'essaie'}


def run(src, limit=2_000_000):
    """Exécute du Python dans un dossier temporaire neuf, avec une limite d'étapes (comme l'application).
    Renvoie None si tout va bien, sinon (type de l'erreur, message court)."""
    n = [0]

    def tr(frame, event, arg):
        n[0] += 1
        if n[0] > limit:
            raise TimeoutError('boucle infinie probable')
        return tr

    ns, buf, cwd = {'__name__': '__main__'}, io.StringIO(), os.getcwd()
    with tempfile.TemporaryDirectory() as tmp:
        os.chdir(tmp)
        sys.settrace(tr)
        try:
            with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf):
                exec(compile(src, '<code>', 'exec'), ns)
            return None
        except BaseException as e:  # noqa: BLE001 - on veut tout attraper
            return type(e).__name__, repr(e)[:100]
        finally:
            sys.settrace(None)
            os.chdir(cwd)


def blocks(md):
    """Les blocs de code d'une partie : (langage, étiquette, code)."""
    return [(m.group(1), m.group(2), m.group(3)) for m in re.finditer(r'^```(\w*)[ \t]*(\S*)[ \t]*\n(.*?)^```[ \t]*$', md, flags=re.M | re.S)]


def check_course(sid, les, problems):
    secs = les.get('l') or []
    if not secs:
        problems.append(f'{sid} : cours absent')
        return
    ids = {s['id'] for s in secs}
    if len(secs) < 5:
        problems.append(f'{sid} : cours trop court ({len(secs)} parties, 5 au moins)')
    if 'resume' not in ids:
        problems.append(f'{sid} : pas de partie « En résumé » (id resume)')
    text = '\n'.join(s['h'] + '\n' + s['md'] for s in secs).lower()
    for fr, _en in les.get('k', []):
        if fr.lower() not in text:
            problems.append(f'{sid} : le terme clé « {fr} » n’apparaît pas dans le cours')
    for i, x in enumerate(les.get('x', [])):
        if x.get('src') not in ids:
            problems.append(f'{sid} ex{i} : src « {x.get("src")} » inconnu')
    for s in secs:
        where = f'{sid} § {s["id"]}'
        lines = [l.strip() for l in s['md'].split('\n')]
        fences = sum(1 for l in lines if l.startswith('```'))
        if fences % 2:
            problems.append(f'{where} : bloc de code non refermé')
        opened = [l[3:].strip() for l in lines if re.match(r'^:::\w+$', l)]
        closed = sum(1 for l in lines if l == ':::')
        if len(opened) != closed:
            problems.append(f'{where} : encadré ::: non refermé')
        for k in opened:
            if k not in ENCADRES:
                problems.append(f'{where} : type d’encadré inconnu « {k} »')
        for lang, label, src in blocks(s['md']):
            if lang != 'python' or label:
                continue
            err = run(src)
            if err and err[0] not in s['md']:
                problems.append(f'{where} : l’exemple Python échoue ({err[1]})')


def main():
    lessons = json.load(open(LESSONS, encoding='utf-8'))
    skills = {s['id'] for s in json.load(open(CURRICULUM, encoding='utf-8'))['skills']}
    problems, n_ex, n_ex_code, n_cours = [], 0, 0, 0
    for sid, les in lessons.items():
        if sid not in skills:
            problems.append(f'{sid} : leçon sans compétence correspondante dans curriculum.json')
        for key in ('s', 't', 'p', 'x', 'c', 'e', 'r'):
            if key not in les:
                problems.append(f'{sid} : clé « {key} » absente')
        items = []
        for i, x in enumerate(les.get('x', [])):
            n_ex += 1
            k = x.get('k')
            if k == 'qcm' and not (0 <= x.get('a', -1) < len(x.get('o', []))):
                problems.append(f'{sid} ex{i} : réponse de QCM hors limites')
            if k in ('assoc', 'ordre') and len(x.get('o', [])) < 3:
                problems.append(f'{sid} ex{i} : moins de 3 éléments')
            if k == 'trou' and not x.get('a'):
                problems.append(f'{sid} ex{i} : texte à trou sans réponse')
            if k in ('code', 'debug'):
                items.append((f'ex{i}', x))
        c = les.get('c', {})
        if c.get('type') == 'code':
            items.append(('défi', c))
        for label, x in items:
            n_ex_code += 1
            err = run(x['sol'] + '\n' + x['tests'])
            if err:
                problems.append(f'{sid} {label} : la solution échoue ({err[1]})')
            if run(x.get('start', '') + '\n' + x['tests']) is None:
                problems.append(f'{sid} {label} : le code de départ passe déjà les tests')
        if les.get('l'):
            n_cours += 1
            check_course(sid, les, problems)
    print(f'{len(lessons)} leçons ({n_cours} cours), {n_ex} exercices dont {n_ex_code} de code contrôlés')
    for p in problems:
        print('PROBLÈME :', p)
    sys.exit(1 if problems else 0)


if __name__ == '__main__':
    main()
