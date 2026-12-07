"""Render the built page in headless Chrome with local copies of the CDN fonts/CSS, then check and screenshot it."""
import json, os, sys, pathlib
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
SITE = HERE.parent / 'site'
NM = HERE.parent.parent / 'node_modules'
OUT = HERE / 'out' / 'shots'; OUT.mkdir(parents=True, exist_ok=True)
FONT_CSS = """
@font-face{font-family:Inter;font-weight:400;src:url(https://fonts.gstatic.com/l/inter-400.woff2) format('woff2')}
@font-face{font-family:Inter;font-weight:500;src:url(https://fonts.gstatic.com/l/inter-500.woff2) format('woff2')}
@font-face{font-family:Inter;font-weight:600;src:url(https://fonts.gstatic.com/l/inter-600.woff2) format('woff2')}
@font-face{font-family:Inter;font-weight:700;src:url(https://fonts.gstatic.com/l/inter-700.woff2) format('woff2')}
@font-face{font-family:'Libre Caslon Text';font-weight:400;src:url(https://fonts.gstatic.com/l/caslon-400.woff2) format('woff2')}
@font-face{font-family:'Libre Caslon Text';font-weight:700;src:url(https://fonts.gstatic.com/l/caslon-700.woff2) format('woff2')}
"""

def route(r):
    u = r.request.url
    if u.startswith('https://fonts.googleapis.com/'):
        return r.fulfill(status=200, content_type='text/css', body=FONT_CSS)
    if u.startswith('https://fonts.gstatic.com/l/'):
        name = u.rsplit('/', 1)[1]
        fam, w = name[:-6].split('-')
        f = NM / ('@fontsource/inter/files/inter-latin-%s-normal.woff2' % w if fam == 'inter'
                  else '@fontsource/libre-caslon-text/files/libre-caslon-text-latin-%s-normal.woff2' % w)
        return r.fulfill(status=200, content_type='font/woff2', body=f.read_bytes())
    if u.startswith('https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.11/'):
        rest = u.split('/0.16.11/', 1)[1]
        f = NM / 'katex/dist' / rest
        ct = 'text/css' if rest.endswith('.css') else 'font/woff2' if rest.endswith('woff2') else 'application/octet-stream'
        return r.fulfill(status=200, content_type=ct, body=f.read_bytes())
    return r.continue_()

CHECK_JS = """() => {
  const res = [];
  document.querySelectorAll('main .fig svg, header .fig svg').forEach((svg, i) => {
    if (svg.closest('.katex')) return;
    const vb = svg.viewBox.baseVal; const texts = [...svg.querySelectorAll('text')];
    const boxes = texts.map(t => { const b = t.getBBox(); return {t: t.textContent, x: b.x, y: b.y, w: b.width, h: b.height}; });
    const issues = [];
    boxes.forEach(b => { if (b.x < -1 || b.x + b.w > vb.width + 1) issues.push('out:' + b.t); });
    for (let a = 0; a < boxes.length; a++) for (let c = a + 1; c < boxes.length; c++) {
      const A = boxes[a], C = boxes[c];
      const ix = Math.min(A.x + A.w, C.x + C.w) - Math.max(A.x, C.x), iy = Math.min(A.y + A.h, C.y + C.h) - Math.max(A.y, C.y);
      if (ix > 2 && iy > 3) issues.push('overlap:' + A.t + ' | ' + C.t);
    }
    const cap = svg.closest('figure').querySelector('figcaption').textContent.slice(0, 60);
    if (issues.length) res.push({fig: cap, issues});
  });
  return res;
}"""

mode = sys.argv[1] if len(sys.argv) > 1 else 'check'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or None, args=['--no-sandbox'])
    def page_for(w, h, dark=False):
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1.5, color_scheme='dark' if dark else 'light')
        pg = ctx.new_page(); pg.route('**/*', route)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto((SITE / 'index.html').as_uri()); pg.wait_for_load_state('networkidle'); pg.evaluate('document.fonts.ready')
        return pg, errs
    if mode == 'check':
        pg, errs = page_for(1280, 900)
        print('errors:', errs[:5])
        print(json.dumps(pg.evaluate(CHECK_JS), ensure_ascii=False, indent=1))
        print('page height', pg.evaluate('document.documentElement.scrollHeight'))
        print('katex nodes', pg.evaluate("document.querySelectorAll('.katex').length"), 'katex font', pg.evaluate("getComputedStyle(document.querySelector('.katex')).fontFamily"))
    elif mode == 'figs':
        dark = len(sys.argv) > 2 and sys.argv[2] == 'dark'
        pg, errs = page_for(1000, 900, dark)
        figs = pg.query_selector_all('figure.fig')
        sel = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else range(len(figs))
        for i in sel:
            figs[i].screenshot(path=str(OUT / f"fig{i+1:02d}{'-dark' if dark else ''}.png"))
        print('ok', len(figs))
    elif mode == 'mobile':
        pg, errs = page_for(390, 844)
        print('errors:', errs[:5])
        pg.screenshot(path=str(OUT / 'm-hero.png'))
        print('overflow-x', pg.evaluate('document.documentElement.scrollWidth'), 'vs', 390)
        pg.locator('.tbl').nth(1).screenshot(path=str(OUT / 'm-table.png'))
        pg.locator('details').first.click(); pg.locator('details').first.screenshot(path=str(OUT / 'm-quiz.png'))
        pg.locator('.math').nth(4).screenshot(path=str(OUT / 'm-math.png'))
        pg.locator('.code').first.screenshot(path=str(OUT / 'm-code.png'))
        pg.locator('figure.fig .zoom').nth(30).click(); pg.wait_for_timeout(300)
        pg.screenshot(path=str(OUT / 'm-zoom.png'))
    b.close()
