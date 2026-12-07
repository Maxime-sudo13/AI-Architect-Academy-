"""Serveur local de l'académie : http://localhost:8000 (ou le port donné en argument).

Il sert l'application et ajoute ce qu'une page web ne peut pas faire seule :
- Python hors ligne : /vendor/pyodide/ est servi depuis node_modules/pyodide (repli sur le CDN sinon) ;
- le professeur IA local : relais vers Ollama (modèle Gemma 4 par défaut) sur la même origine, sans réglage CORS ;
- Ollama à la demande : /api/ia/demarrer le lance s'il dort, et le serveur l'arrête après 15 minutes sans
  question au professeur, uniquement s'il l'a lui-même démarré (un Ollama lancé à la main n'est jamais arrêté) ;
- le téléchargement d'un modèle (ollama pull) avec sa progression.

Tout reste sur cette machine : le serveur n'écoute que 127.0.0.1.
Autres choix : aucun cache (sinon le navigateur garde d'anciens modules ES) et type MIME JavaScript forcé
(sous Windows, le registre peut annoncer text/plain et bloquer les modules).
Usage : python3 tools/serve.py [port]
"""
import functools
import http.server
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
APP = ROOT / 'app'
PYODIDE = ROOT / 'node_modules' / 'pyodide'
PYODIDE_FILES = {'pyodide.js', 'pyodide.mjs', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'}
OLLAMA = os.environ.get('OLLAMA_HOST', 'http://127.0.0.1:11434').rstrip('/')
if not OLLAMA.startswith('http'):
    OLLAMA = 'http://' + OLLAMA
MODELE = os.environ.get('ACADEMIE_MODELE', 'gemma4')
VEILLE_MIN = float(os.environ.get('ACADEMIE_VEILLE_MIN', '15'))
NOM_MODELE = re.compile(r'^[A-Za-z0-9._:/-]{1,80}$')
EMBED = re.compile(r'embed|bge|minilm|e5-|gte-', re.I)


class Ollama:
    """État d'Ollama vu par le serveur : démarré par nous ou non, dernière activité, modèles installés."""
    def __init__(self):
        self.proc = None
        self.last = time.time()
        self.lock = threading.Lock()
        self.caps = {}

    def exe(self):
        found = shutil.which('ollama')
        if found:
            return found
        local = pathlib.Path(os.environ.get('LOCALAPPDATA', '')) / 'Programs' / 'Ollama' / 'ollama.exe'
        return str(local) if local.exists() else None

    def call(self, path, body=None, timeout=1.5):
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(OLLAMA + path, data=data, headers={'Content-Type': 'application/json'} if data else {})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read() or b'{}')

    def up(self):
        try:
            self.call('/api/version', timeout=0.8)
            return True
        except Exception:
            return False

    def models(self):
        """Modèles installés capables de discuter (les modèles d'embeddings sont écartés)."""
        try:
            names = [m['name'] for m in self.call('/api/tags', timeout=2).get('models', [])]
        except Exception:
            return []
        out = []
        for n in names:
            if n not in self.caps:
                try:
                    self.caps[n] = self.call('/api/show', {'model': n}, timeout=4).get('capabilities') or []
                except Exception:
                    self.caps[n] = []
            caps = self.caps[n]
            if ('completion' in caps) if caps else not EMBED.search(n):
                out.append(n)
        return out

    def state(self):
        on = self.up()
        models = self.models() if on else []
        ours = self.proc is not None and self.proc.poll() is None
        return {'serveur': True, 'ollama': 'on' if on else 'off', 'installe': bool(self.exe()), 'peut_demarrer': bool(self.exe()),
                'modeles': models, 'modele_defaut': MODELE, 'demarre_par_le_serveur': ours, 'veille_min': VEILLE_MIN}

    def start(self):
        with self.lock:
            if self.up():
                return True
            exe = self.exe()
            if not exe:
                return False
            flags = 0
            if sys.platform == 'win32':
                flags = subprocess.CREATE_NO_WINDOW | subprocess.CREATE_NEW_PROCESS_GROUP
            self.proc = subprocess.Popen([exe, 'serve'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, stdin=subprocess.DEVNULL, creationflags=flags)
            self.last = time.time()
            for _ in range(100):
                if self.up():
                    return True
                if self.proc.poll() is not None:
                    return False
                time.sleep(0.3)
            return self.up()

    def stop(self):
        """N'arrête qu'un Ollama démarré par ce serveur."""
        with self.lock:
            p, self.proc = self.proc, None
            if not p or p.poll() is not None:
                return False
            if sys.platform == 'win32':
                subprocess.run(['taskkill', '/PID', str(p.pid), '/T', '/F'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            else:
                p.terminate()
            return True

    def touch(self):
        self.last = time.time()

    def watch(self):
        while True:
            time.sleep(30)
            if self.proc is not None and self.proc.poll() is None and time.time() - self.last > VEILLE_MIN * 60:
                self.stop()


OL = Ollama()


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
                      '.wasm': 'application/wasm', '.webp': 'image/webp', '.zip': 'application/zip'}

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Academie-Serveur', '1')  # l'application sait alors qu'elle peut joindre /api/ia
        super().end_headers()

    def log_message(self, fmt, *args):
        if '/api/' in (args[0] if args else ''):
            super().log_message(fmt, *args)

    def translate_path(self, path):
        clean = path.split('?', 1)[0].split('#', 1)[0]
        if clean.startswith('/vendor/pyodide/'):
            name = clean.rsplit('/', 1)[-1]
            if name in PYODIDE_FILES and (PYODIDE / name).exists():
                return str(PYODIDE / name)
        return super().translate_path(path)

    def _json(self, obj, code=200):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _body(self):
        n = int(self.headers.get('Content-Length') or 0)
        return json.loads(self.rfile.read(n) or b'{}') if n else {}

    def _relay(self, path, payload, timeout):
        """Relaie une réponse d'Ollama en flux (NDJSON), ligne par ligne."""
        req = urllib.request.Request(OLLAMA + path, data=json.dumps(payload).encode(), headers={'Content-Type': 'application/json'})
        try:
            r = urllib.request.urlopen(req, timeout=timeout)
        except urllib.error.HTTPError as e:
            detail = e.read().decode('utf-8', 'replace')[:300]
            return self._json({'erreur': detail or str(e)}, e.code)
        except Exception as e:  # noqa: BLE001
            return self._json({'erreur': f'Ollama ne répond pas : {e}'}, 503)
        self.send_response(200)
        self.send_header('Content-Type', 'application/x-ndjson')
        self.end_headers()
        try:
            for line in r:
                OL.touch()
                self.wfile.write(line)
                self.wfile.flush()
        except (BrokenPipeError, ConnectionResetError):
            pass  # l'apprenant a fermé la fenêtre de discussion
        finally:
            r.close()

    def do_GET(self):
        if self.path.startswith('/api/ia/etat'):
            return self._json(OL.state())
        return super().do_GET()

    def do_POST(self):
        if self.path == '/api/ia/demarrer':
            ok = OL.start()
            OL.touch()
            return self._json(dict(OL.state(), demarre=ok), 200 if ok else 503)
        if self.path == '/api/ia/arreter':
            return self._json(dict(arrete=OL.stop(), **OL.state()))
        if self.path == '/api/ia/chat':
            body = self._body()
            if not NOM_MODELE.match(str(body.get('model', ''))):
                return self._json({'erreur': 'modèle invalide'}, 400)
            OL.touch()
            payload = {k: body[k] for k in ('model', 'messages', 'format', 'options', 'think', 'keep_alive') if k in body}
            payload['stream'] = True
            return self._relay('/api/chat', payload, timeout=600)
        if self.path == '/api/ia/telecharger':
            body = self._body()
            name = str(body.get('model', ''))
            if not NOM_MODELE.match(name):
                return self._json({'erreur': 'modèle invalide'}, 400)
            OL.touch()
            return self._relay('/api/pull', {'model': name, 'stream': True}, timeout=3600)
        self.send_error(404)


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    threading.Thread(target=OL.watch, daemon=True).start()
    server = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Handler, directory=str(APP)))
    print(f'AI Architect Academy : http://localhost:{port}  (Ctrl+C pour arrêter)')
    print(f'Professeur IA : Ollama ({OLLAMA}), modèle {MODELE}, mise en veille après {VEILLE_MIN:g} min sans question.')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        if OL.stop():
            print('Ollama arrêté (il avait été démarré par l’académie).')
