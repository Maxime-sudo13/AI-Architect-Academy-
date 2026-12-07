"""Fabriques d'exercices, communes à tous les mondes.

Chaque exercice porte src = l'id de la partie du cours qui contient sa réponse (« ## Titre {#id} »).
Types : qcm (choix unique), vf (vrai ou faux), trou (texte à compléter), assoc (paires à relier),
ordre (étapes à remettre dans l'ordre), code et debug (Python exécuté puis vérifié par des assert).
Le code des exercices n'utilise que la bibliothèque standard de Python, sans input() :
il doit tourner dans Pyodide, hors ligne."""


def _x(d, src):
    if src:
        d['src'] = src
    return d


def qcm(q, o, a, e='', src=''): return _x(dict(k='qcm', q=q, o=o, a=a, e=e), src)
def vf(q, a, e='', src=''): return _x(dict(k='vf', q=q, a=a, e=e), src)
def trou(q, a, e='', src=''): return _x(dict(k='trou', q=q, a=a, e=e), src)
def assoc(q, o, e='', src=''): return _x(dict(k='assoc', q=q, o=o, e=e), src)
def ordre(q, o, e='', src=''): return _x(dict(k='ordre', q=q, o=o, e=e), src)
def code(q, start, tests, sol, h, kind='code', src=''): return _x(dict(k=kind, q=q, start=start, tests=tests, sol=sol, h=h), src)
