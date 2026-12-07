"""End-to-end checks of the academy in headless Chrome, with local copies of fonts and Pyodide.
Usage: python3 test_app.py [offline|ai]"""
import json, os, sys, pathlib, threading, http.server, functools, socketserver
from playwright.sync_api import sync_playwright

REPO = pathlib.Path(__file__).resolve().parent.parent
ROOT = REPO / 'app'; NM = REPO / 'node_modules'
OUT = REPO / 'tests' / 'output'; OUT.mkdir(parents=True, exist_ok=True)
mode = sys.argv[1] if len(sys.argv) > 1 else 'offline'

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(ROOT)))
port = srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()

FONT_CSS = "".join(f"@font-face{{font-family:'{f}';font-weight:{w};src:url(https://fonts.gstatic.com/l/{k}-{w}.woff2) format('woff2')}}" for f, k, ws in [('Inter', 'inter', [400, 500, 600, 700]), ('Chakra Petch', 'chakra-petch', [500, 600, 700]), ('JetBrains Mono', 'jetbrains-mono', [400, 600])] for w in ws)
def route(r):
    u = r.request.url
    if u.startswith('https://fonts.googleapis.com/'): return r.fulfill(status=200, content_type='text/css', body=FONT_CSS)
    if u.startswith('https://fonts.gstatic.com/l/'):
        name = u.rsplit('/', 1)[1][:-6]; fam, w = name.rsplit('-', 1)
        f = NM / f'@fontsource/{fam}/files/{fam}-latin-{w}-normal.woff2'
        return r.fulfill(status=200, body=f.read_bytes(), content_type='font/woff2') if f.exists() else r.fulfill(status=404, body='')
    if u.startswith('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'):
        f = NM / 'pyodide' / u.split('/full/', 1)[1].split('?')[0]
        ct = 'application/wasm' if f.suffix == '.wasm' else 'application/javascript' if f.suffix in ('.js', '.mjs') else 'application/octet-stream'
        return r.fulfill(status=200, body=f.read_bytes(), content_type=ct) if f.exists() else r.fulfill(status=404, body='')
    return r.continue_()

MOCK = r"""
(() => {
  const docs = new Map();
  const ref = (p) => ({ path: p, get: async () => ({ exists: docs.has(p), data: () => docs.get(p) ? JSON.parse(JSON.stringify(docs.get(p))) : undefined }), set: async (d) => { docs.set(p, JSON.parse(JSON.stringify(d))); window.__writes = (window.__writes || 0) + 1; } });
  const db = { doc: ref, collection: (p) => ({ doc: (id) => ref(p + '/' + id) }) };
  const LESSON = {"s":"Une liste range plusieurs valeurs dans l'ordre.","t":"Une liste Python s'écrit entre crochets. On accède à un élément par son index, qui commence à 0. append ajoute à la fin, sort trie.","p":"Dans l'usine, une liste stocke les mesures d'un capteur sur une heure.","a":"Une étagère numérotée.","k":[["liste","list"],["index","index"]],
   "x":[{"k":"qcm","q":"Quel est l'index du premier élément ?","o":["0","1","-1","Aucun"],"a":0,"e":"Python compte à partir de 0."},{"k":"vf","q":"append ajoute un élément au début.","a":false,"e":"À la fin."},{"k":"trou","q":"Pour connaître la taille d'une liste L : ___","a":["len(L)"]},{"k":"assoc","q":"Associe","o":[["append","ajoute"],["sort","trie"],["len","compte"]]},{"k":"ordre","q":"Ordre","o":["créer","remplir","trier","afficher"]},{"k":"code","q":"Crée L = [3, 1, 2] triée.","start":"L = [3, 1, 2]\n","tests":"assert L == [1, 2, 3]","sol":"L = [3, 1, 2]\nL.sort()","h":["sort()"]}],
   "c":{"q":"Propose une structure pour 24 mesures horaires.","pts":["Une liste de 24 nombres","Un index par heure"],"m":"Une liste de 24 valeurs."},"e":{"q":"Explique ce qu'est une liste.","pts":["Une suite ordonnée","Un index à partir de 0"]},"r":[["Index du premier élément ?","0"]]};
  const sample = async (input, opts) => { const t = 'Réponse simulée du professeur : regarde la ligne 3.'; if (opts && opts.onText) opts.onText({ text: t, delta: t }); return { text: t, truncated: false }; };
  sample.json = async (p) => p.includes('Écris la leçon') ? LESSON : { score: 82, valides: ['Une suite ordonnée'], manquants: ['Un index à partir de 0'], erreurs: [{ type: 'comprehension', detail: 'tu confonds index et valeur' }], conseil: 'Bien vu, précise comment on accède à un élément.' };
  window.claude = { use: async (n) => n === 'db' ? db : n === 'user' ? { id: async () => 'u123' } : n === 'sample' ? sample : null };
})();
"""

errors = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or None, args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    if mode == 'ai': ctx.add_init_script(MOCK)
    pg = ctx.new_page(); pg.route('**/*', route)
    pg.on('pageerror', lambda e: errors.append('PAGEERROR ' + str(e)))
    pg.on('console', lambda m: errors.append('CONSOLE ' + m.text) if m.type == 'error' else None)
    pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(800)
    shot = lambda n: pg.screenshot(path=str(OUT / f'{mode}-{n}.png'))
    # Onboarding
    pg.fill('#oname', 'Max'); shot('01-onboarding'); pg.click('#ogo'); pg.wait_for_timeout(400); shot('02-qg')
    pg.screenshot(path=str(OUT / f'{mode}-02-qg-full.png'), full_page=True)
    # Daily session
    pg.goto(f'http://127.0.0.1:{port}/index.html#entrainement'); pg.wait_for_timeout(500); shot('03-memory')
    pg.click('#go'); pg.wait_for_timeout(400); shot('04-learn')
    pg.click('[data-t="t"]'); pg.click('#ok'); pg.wait_for_timeout(400)
    # Practice: answer every exercise of cs-ordi
    for i in range(8):
        if pg.locator('#ex').count() == 0: break
        ex = pg.locator('#ex')
        if ex.locator('.opt').count(): ex.locator('.opt').first.click()
        elif ex.locator('.pairs').count():
            for _ in range(6):
                lefts = ex.locator('[data-l]:not(.done)')
                if lefts.count() == 0: break
                l = lefts.first; key = l.get_attribute('data-l'); l.click(); ex.locator(f'[data-r="{key}"]').click()
        elif ex.locator('.ord').count(): ex.locator('[data-ok]').click()
        elif ex.locator('input[type=text]').count(): ex.locator('input[type=text]').fill('x'); ex.locator('button').first.click()
        if i == 2: shot('05-practice')
        pg.wait_for_timeout(150); pg.click('#nx'); pg.wait_for_timeout(250)
    shot('06-challenge')
    pg.fill('#ans', "La RAM est saturée : le système déplace des données sur le disque (swap), beaucoup plus lent. Fermer des onglets ou ajouter de la RAM."); pg.click('#send'); pg.wait_for_timeout(600)
    if pg.locator('#sc').count(): pg.locator('[data-p]').first.check(); pg.click('#sc')
    pg.wait_for_timeout(300); shot('07-challenge-result'); pg.click('#nx'); pg.wait_for_timeout(300)
    pg.fill('#ans', "La mémoire vive est rapide mais se vide quand on éteint. Le stockage garde les fichiers mais il est lent. Le processeur travaille avec la RAM."); pg.click('#send'); pg.wait_for_timeout(600)
    if pg.locator('#sc').count(): [c.check() for c in pg.locator('[data-p]').all()]; pg.click('#sc')
    pg.wait_for_timeout(300); shot('08-teach'); pg.click('#nx'); pg.wait_for_timeout(300); shot('09-report')
    pg.select_option('#mood', '4'); pg.click('#end'); pg.wait_for_timeout(600); shot('10-qg-after')
    st = pg.evaluate("JSON.parse(localStorage.getItem('aaa-progress-v1'))")
    print('xp', st['xp'], 'streak', st['streak'], 'skill', json.dumps(st['skills'].get('cs-ordi'))[:300], 'badges', list(st['badges']))
    # Other views
    for h in ['carte', 'monde-1', 'monde-2', 'projet-1', 'profil', 'prof', 'codelab']:
        pg.goto(f'http://127.0.0.1:{port}/index.html#{h}'); pg.wait_for_timeout(500); shot('11-' + h)
    # Code Lab: run Python for real
    pg.click('#run'); pg.wait_for_selector('#out:not(:has-text("Chargement"))', timeout=90000); pg.wait_for_timeout(500)
    print('codelab out:', pg.inner_text('#out')[:200])
    pg.fill('#src', 'x = [1, 2\nprint(x)'); pg.click('#run'); pg.wait_for_timeout(1500); print('syntax:', pg.inner_text('#out')[:160])
    pg.fill('#src', 'while True:\n    pass'); pg.click('#run'); pg.wait_for_timeout(15000); print('loop:', pg.inner_text('#out')[:160])
    shot('12-codelab-run')
    if mode == 'ai':
        pg.goto(f'http://127.0.0.1:{port}/index.html#mission-py-listes'); pg.wait_for_timeout(2500); shot('13-generated-learn')
        pg.goto(f'http://127.0.0.1:{port}/index.html#prof-architecte'); pg.wait_for_timeout(600)
        pg.click('[data-s]'); pg.wait_for_timeout(800); shot('14-prof-chat')
        print('cloud writes', pg.evaluate('window.__writes'), 'gen cached', pg.evaluate("!!localStorage.getItem('aaa-l-py-listes')"))
    # Desktop QG
    pg.set_viewport_size({'width': 1440, 'height': 900}); pg.goto(f'http://127.0.0.1:{port}/index.html#qg'); pg.wait_for_timeout(700); shot('15-desktop-qg')
    b.close()
print('errors:', errors[:10])
srv.shutdown()
sys.exit(1 if errors else 0)
