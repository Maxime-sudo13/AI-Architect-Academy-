"""Régénère FILES.txt : chaque fichier du dépôt (suivi par Git ou nouveau, hors fichiers ignorés), sa taille et son
empreinte SHA-256. Les fins de ligne des fichiers texte sont ramenées à LF avant le calcul, comme Git les stocke :
l'inventaire est donc le même sous Windows, macOS et Linux.
Usage : python3 tools/inventaire.py
"""
import hashlib, pathlib, subprocess

REPO = pathlib.Path(__file__).resolve().parent.parent
out = subprocess.run(['git', 'ls-files', '--cached', '--others', '--exclude-standard'], cwd=REPO,
                     capture_output=True, text=True, encoding='utf-8', check=True).stdout
lines = ['# Inventaire des fichiers : chemin, taille en octets, empreinte SHA-256 (fins de ligne LF pour le texte)']
for rel in sorted(set(out.splitlines())):
    path = REPO / rel
    if rel == 'FILES.txt' or not path.is_file():
        continue
    data = path.read_bytes()
    if b'\0' not in data:
        data = data.replace(b'\r\n', b'\n')
    lines.append(f'{rel}\t{len(data)}\t{hashlib.sha256(data).hexdigest()}')
(REPO / 'FILES.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print(len(lines) - 1, 'fichiers inventoriés dans FILES.txt')
