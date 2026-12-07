"""Serveur de développement : sert app/ sur http://localhost:8000 (ou le port donné en argument).

Deux différences avec « python -m http.server » :
- aucun cache (Cache-Control: no-store) : sinon le navigateur garde d'anciennes versions des modules ES
  pendant plusieurs minutes et l'on teste du code périmé ;
- type MIME JavaScript forcé pour .js et .mjs : sous Windows, le registre peut annoncer text/plain,
  et le navigateur refuse alors de charger les modules.
Usage : python3 tools/serve.py [port]
"""
import functools
import http.server
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent / 'app'


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp'}

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    server = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Handler, directory=str(ROOT)))
    print(f'AI Architect Academy : http://localhost:{port}  (Ctrl+C pour arrêter)')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
