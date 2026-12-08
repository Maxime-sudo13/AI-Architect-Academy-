"""End-to-end checks of the academy in headless Chrome, with local copies of fonts and Pyodide.
Usage: python3 test_app.py [offline|ai]"""
import json, os, sys, pathlib, threading, http.server, functools, socketserver
from playwright.sync_api import sync_playwright

REPO = pathlib.Path(__file__).resolve().parent.parent
ROOT = REPO / 'app'; NM = REPO / 'node_modules'
OUT = REPO / 'tests' / 'output'; OUT.mkdir(parents=True, exist_ok=True)
mode = sys.argv[1] if len(sys.argv) > 1 else 'offline'

class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.mjs': 'text/javascript'}
    def log_message(self, *a): pass
srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(ROOT)))
port = srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()

THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@' + json.load(open(NM / 'three' / 'package.json'))['version'] + '/'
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
    if u.startswith(THREE_CDN):
        f = NM / 'three' / u[len(THREE_CDN):].split('?')[0]
        return r.fulfill(status=200, body=f.read_bytes(), content_type='application/javascript') if f.exists() else r.fulfill(status=404, body='')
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
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or None, args=['--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    if mode == 'ai': ctx.add_init_script(MOCK)
    pg = ctx.new_page(); pg.route('**/*', route)
    requests = []; pg.on('request', lambda r: requests.append(r.url))
    pg.on('pageerror', lambda e: errors.append('PAGEERROR ' + str(e)))
    pg.on('console', lambda m: errors.append('CONSOLE ' + m.text) if m.type == 'error' else None)
    pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(800)
    shot = lambda n: pg.screenshot(path=str(OUT / f'{mode}-{n}.png'))
    # Onboarding
    pg.fill('#oname', 'Max'); shot('01-onboarding'); pg.click('#ogo'); pg.wait_for_timeout(400); shot('02-qg')
    assert 'tape' not in pg.inner_text('#pcard .kicker'), 'un seul repère : « Monde N », sans numéro d’étape'
    pg.screenshot(path=str(OUT / f'{mode}-02-qg-full.png'), full_page=True)
    # Daily session
    pg.goto(f'http://127.0.0.1:{port}/index.html#entrainement'); pg.wait_for_timeout(500); shot('03-memory')
    pg.click('#go'); pg.wait_for_timeout(400); shot('04-learn')
    parts = pg.locator('.cprog i').count()
    assert parts >= 5, f'le cours de cs-ordi doit avoir plusieurs parties ({parts})'
    assert pg.locator('.course .call').count() + pg.locator('.course p').count() > 0, 'texte du cours attendu'
    for _ in range(parts):
        if pg.locator('[data-next]').count() == 0: break
        pg.click('[data-next]'); pg.wait_for_timeout(120)
    pg.click('[data-t="t"]'); pg.click('#ok'); pg.wait_for_timeout(400)
    # Practice: answer every exercise of cs-ordi
    for i in range(16):
        if pg.locator('#ex').count() == 0: break
        ex = pg.locator('#ex')
        if ex.locator('[role=radiogroup] .opt').count():
            ex.locator('.opt').first.click()
            assert ex.locator('.res .fb').count() == 0, 'choisir ne doit pas encore corriger : on valide d’abord'
            ex.locator('[data-val]').click()
        elif ex.locator('.pairs').count():
            for l in ex.locator('[data-l]').all():
                key = l.get_attribute('data-l'); l.click(); ex.locator(f'[data-r="{key}"]').click()
            ex.locator('[data-val]').click()
        elif ex.locator('.ord').count(): ex.locator('[data-ok]').click()
        elif ex.locator('input[type=text]').count(): ex.locator('input[type=text]').fill('x'); ex.locator('button').first.click()
        if i == 2: shot('05-practice')
        pg.wait_for_selector('#nx', timeout=5000); pg.click('#nx'); pg.wait_for_timeout(250)
    shot('06-challenge')
    pg.fill('#ans', "La RAM est saturée : le système déplace des données sur le disque (swap), beaucoup plus lent. Fermer des onglets ou ajouter de la RAM."); pg.click('#send'); pg.wait_for_timeout(600)
    if pg.locator('#sc').count(): pg.locator('input[data-p]').first.check(); pg.click('#sc')
    pg.wait_for_timeout(300); shot('07-challenge-result'); pg.click('#nx'); pg.wait_for_timeout(300)
    pg.fill('#ans', "La mémoire vive est rapide mais se vide quand on éteint. Le stockage garde les fichiers mais il est lent. Le processeur travaille avec la RAM."); pg.click('#send'); pg.wait_for_timeout(600)
    if pg.locator('#sc').count(): [c.check() for c in pg.locator('input[data-p]').all()]; pg.click('#sc')
    pg.wait_for_timeout(300); shot('08-teach'); pg.click('#nx'); pg.wait_for_timeout(300); shot('09-report')
    pg.select_option('#mood', '4'); pg.click('#end'); pg.wait_for_timeout(600); shot('10-qg-after')
    st = pg.evaluate("JSON.parse(localStorage.getItem('aaa-progress-v1'))")
    print('xp', st['xp'], 'streak', st['streak'], 'skill', json.dumps(st['skills'].get('cs-ordi'))[:300], 'badges', list(st['badges']))
    # Other views
    for h in ['carte', 'monde-1', 'monde-2', 'projet-1', 'profil', 'prof', 'codelab']:
        pg.goto(f'http://127.0.0.1:{port}/index.html#{h}'); pg.wait_for_timeout(500); shot('11-' + h)
        if h == 'projet-1':
            assert pg.locator('.pj-steps > li').count() >= 5 and pg.locator('[data-d]').count() >= 3, 'projet guidé pas à pas, avec ses livrables'
        if h == 'prof': assert pg.is_visible('#dq'), 'le Prof IA s’ouvre dans le panneau latéral'
        if h == 'profil':
            assert pg.locator('details.fold').count() == 7 and pg.is_visible('.prof-top') and not pg.is_visible('#pname'), 'profil : l’essentiel visible, le reste replié'
            pg.click('details[data-fold="reglages"] > summary'); assert pg.is_visible('#pname'), 'la carte Réglages se déplie'
        if h == 'codelab': assert pg.is_visible('#src') and pg.is_visible('#run'), 'le Code Lab s’ouvre dans le panneau latéral'
    # Code Lab: run Python for real
    pg.click('#run'); pg.wait_for_selector('#out:not(:has-text("Chargement"))', timeout=90000); pg.wait_for_timeout(500)
    print('codelab out:', pg.inner_text('#out')[:200])
    pg.fill('#src', 'x = [1, 2\nprint(x)'); pg.click('#run'); pg.wait_for_timeout(1500); print('syntax:', pg.inner_text('#out')[:160])
    pg.fill('#src', 'while True:\n    pass'); pg.click('#run'); pg.wait_for_timeout(15000); print('loop:', pg.inner_text('#out')[:160])
    shot('12-codelab-run')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    assert not pg.is_visible('#src'), 'Échap ferme le panneau du Code Lab'
    # ---- Univers 3D : atrium (Tour Atlas) et laboratoires ----
    base = f'http://127.0.0.1:{port}/index.html'
    pg.goto(base + '#qg'); pg.wait_for_function('window.__aaa && window.__aaa.W3.api', timeout=60000); pg.wait_for_timeout(800)
    info = pg.evaluate("(() => { const a = window.__aaa.W3.api; return { portals: a.atrium.portals.length, quality: a.stage.quality, live: document.body.classList.contains('w3d-live'), card: !!document.querySelector('#pcard h2') }; })()")
    print('3d atrium', info); assert info['portals'] == 9 and info['live'] and info['card'], info
    shot('16-atrium')
    n0 = pg.evaluate('window.__aaa.W3.focus'); title0 = pg.inner_text('#pcard h2')
    pg.click('#pcard [data-nav="1"]'); pg.wait_for_timeout(600)
    assert pg.evaluate('window.__aaa.W3.focus') == n0 + 1 and pg.inner_text('#pcard h2') != title0, 'le bouton suivant doit sélectionner le monde suivant'
    xp0 = pg.evaluate('window.__aaa.state().xp')
    # Questions des stations : on choisit, puis on valide (le bouton Valider n'existe que si le scénario le demande).
    validate = lambda: pg.evaluate("document.querySelector('.lab-station [data-val]')?.click()")
    # Station « registre binaire » : 4 cibles, sans indice ni erreur
    pg.goto(base + '#labo-1-m-binaire'); pg.wait_for_selector('.lab-station [data-b]', timeout=60000)
    assert pg.evaluate("!!document.querySelector('.lab.is3d')"), 'le labo devrait être en 3D'
    tabs_ok = pg.evaluate("(() => { const t = document.querySelector('.lab-tabs'), r = t.getBoundingClientRect(); return [...t.querySelectorAll('button')].every((b) => { const q = b.getBoundingClientRect(); return q.width > 0 && q.left >= r.left - 1 && q.right <= r.right + 1; }); })()")
    assert tabs_ok and pg.locator('.lab-tabs button').count() == 5, 'les 5 stations du labo doivent être visibles sur téléphone, sans défilement caché'
    W = [128, 64, 32, 16, 8, 4, 2, 1]
    for n in [13, 90, 67, 255]:
        for i, w in enumerate(W):
            if n & w: pg.click(f'[data-b="{i}"]')
        pg.click('[data-ok]')
        if n != 255: pg.click('[data-nx]')
    pg.wait_for_selector('.lab-res', timeout=10000); shot('17-lab-binaire')
    # Station « chemin d'un programme » : réponses dans le panneau, animations 3D réelles entre les étapes
    pg.goto(base + '#labo-1-m-chemin'); pg.wait_for_selector('.lab-station [data-c="ssd"]', timeout=30000)
    for ans in ['ssd', 'ram', 'cpu', 'ecran', 'ram', 'r16']:
        pg.click(f'[data-c="{ans}"]'); validate()
        if ans != 'r16': pg.wait_for_selector('[data-nx]', timeout=20000); pg.click('[data-nx]')
    pg.wait_for_selector('.lab-res', timeout=20000); shot('18-lab-chemin')
    st = pg.evaluate('window.__aaa.state()')
    print('labs', st['labs'], 'xp gained', st['xp'] - xp0, 'badges', list(st['badges']))
    assert st['labs']['m-binaire']['ok'] and st['labs']['m-chemin']['ok'], st['labs']
    assert st['skills']['cs-ordi']['transfer'] is True, 'la station doit allumer la preuve « Réutilisée » de cs-ordi'
    # Labo neuronal en aperçu (Monde 6 verrouillé) : on peut tout faire, rien n'est enregistré
    pg.goto(base + '#labo-6-n-deep'); pg.wait_for_selector('.lab-station [data-h="8"]', timeout=60000)
    assert pg.evaluate("!!document.querySelector('.lab-prev')"), 'bandeau d’aperçu attendu'
    pg.click('[data-h="8"]'); pg.click('[data-a="relu"]'); pg.click('[data-run]')
    pg.wait_for_selector('.q2 [data-c="line"]', timeout=90000); shot('19-lab-neurones'); pg.click('.q2 [data-c="line"]'); validate()
    pg.wait_for_selector('.lab-res', timeout=10000)
    assert 'n-deep' not in pg.evaluate('window.__aaa.state().labs'), 'un aperçu ne doit rien enregistrer'
    # Atelier Python (Monde 2, en aperçu) : la station « variables » jouée de bout en bout. Après chaque bonne réponse,
    # la trace est rejouée dans le panneau et dans la 3D. Le 1er rejeu va à son terme, les suivants sont passés.
    pg.goto(base + '#labo-2-p-variables'); pg.wait_for_selector('.lab-station .pyl-code', timeout=60000)
    assert pg.evaluate("!!document.querySelector('.lab.is3d') && !!window.__aaa.W3.api.lab"), 'atelier en 3D attendu'
    for k, ans in enumerate(['77', 'True', 'TypeError', 'a']):
        if k: pg.click('.lab-station [data-nx]')
        pg.click(f'.lab-station [data-c="{ans}"]'); validate()
        if k: pg.evaluate("document.querySelector('.lab-station [data-skip]:not([hidden])')?.click()")
        pg.wait_for_selector('.lab-station [data-nx], .lab-res', timeout=30000)
        if k == 0:
            seen = pg.evaluate("[...document.querySelectorAll('.w3d-labels .pyl3')].map((e) => e.textContent)")
            assert 'temperature77' in seen and 'seuil75' in seen, f'casiers 3D après la ligne 3 : {seen}'
        if k == 2: shot('22-lab-atelier')
    assert pg.evaluate("!!document.querySelector('.lab-res.ok') && !!document.querySelector('.lab-prev')"), 'station réussie, en aperçu'
    assert 'p-variables' not in pg.evaluate('window.__aaa.state().labs'), 'un aperçu ne doit rien enregistrer'
    assert '77' in pg.evaluate("document.querySelector('.lab-station .pyl-mem').textContent"), 'total = int(mesure) + correction vaut 77'
    # Mémoire GPU : après des allers-retours dans l'atelier, l'atrium retrouve ses compteurs.
    gpu = "(() => { const m = window.__aaa.W3.api.stage.renderer.info.memory; return [m.geometries, m.textures]; })()"
    pg.goto(base + '#qg'); pg.wait_for_function('!window.__aaa.W3.api.lab', timeout=10000); pg.wait_for_timeout(600); m0 = pg.evaluate(gpu)
    for _ in range(2):
        pg.goto(base + '#labo-2-p-boucles'); pg.wait_for_selector('.lab-station [data-c="81"]', timeout=30000); pg.wait_for_timeout(400)
        pg.goto(base + '#qg'); pg.wait_for_function('!window.__aaa.W3.api.lab', timeout=10000); pg.wait_for_timeout(600)
    assert pg.evaluate(gpu) == m0, f'fuite de mémoire GPU : {m0} puis {pg.evaluate(gpu)}'
    pg.goto(base + '#profil'); pg.wait_for_timeout(500)
    assert pg.evaluate("document.body.classList.contains('w3d-dim')"), 'la 3D doit passer en toile de fond hors du QG'
    if mode == 'ai':
        pg.goto(f'http://127.0.0.1:{port}/index.html#mission-py-listes'); pg.wait_for_timeout(2500); shot('13-generated-learn')
        pg.goto(f'http://127.0.0.1:{port}/index.html#prof-architecte'); pg.wait_for_timeout(600)
        pg.click('[data-s]'); pg.wait_for_timeout(800); shot('14-prof-chat')
        print('cloud writes', pg.evaluate('window.__writes'), 'gen cached', pg.evaluate("!!localStorage.getItem('aaa-l-py-listes')"))
        pg.goto(f'http://127.0.0.1:{port}/index.html#projet-1'); pg.wait_for_selector('#review', timeout=5000); pg.click('#review'); pg.wait_for_timeout(300)
        assert pg.is_visible('#dq') and 'Relis mon travail' in pg.input_value('#dq'), 'la relecture du projet ouvre le Prof IA, prérempli'
    # Desktop QG
    pg.set_viewport_size({'width': 1440, 'height': 900}); pg.goto(f'http://127.0.0.1:{port}/index.html#qg'); pg.wait_for_timeout(1500); shot('15-desktop-qg')
    pg.goto(base + '#labo-1-m-reseau'); pg.wait_for_selector('.lab-station [data-c]', timeout=30000); pg.wait_for_timeout(1500); shot('20-desktop-lab')
    pg.goto(base + '#labo-2-p-fonctions'); pg.wait_for_selector('.lab-station [data-c="vide"]', timeout=30000)
    pg.click('.lab-station [data-c="verifier > ecart"]'); validate(); pg.wait_for_selector('.lab-station [data-nx]', timeout=30000); pg.wait_for_timeout(600); shot('23-desktop-atelier')
    assert pg.evaluate('window.__aaa.W3.api.lab.scene.children.length') > 0 and 'ecart' in pg.evaluate("document.querySelector('.lab-station .pyl-mem').textContent"), 'pile d’appels attendue'
    # ---- Repli 2D : même application, sans Three.js ----
    pg.evaluate("localStorage.setItem('aaa-gfx', JSON.stringify({ mode: '2d' }))")
    pg.goto(base + '#qg'); requests.clear(); pg.reload(); pg.wait_for_selector('.home.h2d #pcard h2', timeout=20000)
    assert pg.evaluate("!document.body.classList.contains('w3d') && !window.__aaa.W3.api && !document.querySelector('.atr')"), '2D attendue'
    pg.goto(base + '#labo-1-m-portes'); pg.wait_for_selector('.lab-station [data-s="0"]', timeout=20000)
    assert pg.evaluate("!document.querySelector('.lab.is3d')"), 'labo en 2D attendu'
    pg.select_option('[data-s="0"]', 'OU'); pg.click('[data-test]'); pg.wait_for_selector('[data-nx]', timeout=5000); shot('21-lab-2d')
    # Atelier Python en 2D : le rejeu se fait dans le panneau (ligne en cours, casiers, tour de boucle).
    pg.goto(base + '#labo-2-p-boucles'); pg.wait_for_selector('.lab-station [data-c="81"]', timeout=20000)
    assert pg.evaluate("!document.querySelector('.lab.is3d')"), 'atelier en 2D attendu'
    pg.click('.lab-station [data-c="81"]'); validate(); pg.wait_for_selector('.lab-station [data-nx]', timeout=20000); shot('24-lab-atelier-2d')
    assert pg.evaluate("document.querySelector('.lab-station .pyl-list .cur')?.textContent") == '81' and 'tour 2 / 5' in pg.inner_text('.lab-station .pyl-meta')
    assert not [r for r in requests if '/three@' in r], 'en 2D, Three.js ne doit pas être téléchargé'
    b.close()
print('errors:', errors[:10])
srv.shutdown()
sys.exit(1 if errors else 0)
