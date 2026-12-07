"""Contrôle des leçons rédigées (app/data/lessons.json).

Pour chaque exercice de code (code, debug) et chaque défi de code :
- la solution de référence doit passer ses tests ;
- le code de départ ne doit PAS passer les tests (sinon l'exercice est trivial).
Vérifie aussi la forme des exercices auto-corrigés. Code de sortie 1 en cas de problème.
Usage : python3 tools/check_lessons.py
"""
import contextlib, io, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
LESSONS = os.path.join(HERE, '..', 'app', 'data', 'lessons.json')
CURRICULUM = os.path.join(HERE, '..', 'app', 'data', 'curriculum.json')


def run(src, limit=200_000):
    """Exécute du Python avec une limite d'étapes (protège des boucles infinies). Renvoie None si OK, sinon l'erreur."""
    n = [0]

    def tr(frame, event, arg):
        n[0] += 1
        if n[0] > limit:
            raise TimeoutError('boucle infinie probable')
        return tr

    ns, buf = {}, io.StringIO()
    sys.settrace(tr)
    try:
        with contextlib.redirect_stdout(buf):
            exec(src, ns)
        return None
    except BaseException as e:  # noqa: BLE001 - on veut tout attraper
        return repr(e)[:100]
    finally:
        sys.settrace(None)


def main():
    lessons = json.load(open(LESSONS, encoding='utf-8'))
    skills = {s['id'] for s in json.load(open(CURRICULUM, encoding='utf-8'))['skills']}
    problems, n_ex = [], 0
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
            if k == 'assoc' and len(x.get('o', [])) < 3:
                problems.append(f'{sid} ex{i} : moins de 3 paires')
            if k in ('code', 'debug'):
                items.append((f'ex{i}', x))
        c = les.get('c', {})
        if c.get('type') == 'code':
            items.append(('défi', c))
        for label, x in items:
            err = run(x['sol'] + '\n' + x['tests'])
            if err:
                problems.append(f'{sid} {label} : la solution échoue ({err})')
            if run(x.get('start', '') + '\n' + x['tests']) is None:
                problems.append(f'{sid} {label} : le code de départ passe déjà les tests')
    print(f'{len(lessons)} leçons, {n_ex} exercices contrôlés')
    for p in problems:
        print('PROBLÈME :', p)
    sys.exit(1 if problems else 0)


if __name__ == '__main__':
    main()
