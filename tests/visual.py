"""Exercise the QA layout on synthetic, disposable local profiles."""
import os
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SIZES = sys.argv[2:] or ['390x844', '844x390', '360x640', '1280x800']
OUT = Path(sys.argv[1]).resolve()
OUT.mkdir(exist_ok=True, parents=True)


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def resize(page, size):
    w, h = map(int, size.split('x'))
    page.set_viewport_size(dict(width=w, height=h))
    page.wait_for_timeout(250)


def capture(page, size, name):
    page.screenshot(path=OUT / f'{size}-{name}.jpg', quality=94, animations='disabled')
    board = page.locator('#v3Home' if name == 'home' else 'main.journey')
    dims = board.evaluate("""a => {
        const bounds = sel => a.querySelector(sel)?.getBoundingClientRect();
        const h = bounds('.hand'), d = bounds('#cardDetailSheet');
        const cards = [...a.querySelectorAll('.playCard')];
        return {
            overflow: [a.scrollWidth - a.clientWidth, a.scrollHeight - a.clientHeight],
            count: cards.length, bottom: h?.bottom, gap: d && h.top - d.bottom,
            clipped: cards.some(c => {
                const r = c.getBoundingClientRect();
                const stat = c.querySelector('.cardBase');
                const icon = stat.querySelector('svg') || stat;
                return r.left < 0 || r.right > innerWidth || r.bottom > innerHeight + 1
                    || icon.getBoundingClientRect().bottom > r.bottom;
            })
        };
    }""")
    print(size, name, dims)
    assert max(dims['overflow']) <= 1 and not dims['clipped'], dims
    if name != 'home':
        assert dims['count'] and dims['bottom'] <= page.viewport_size['height'] + 1
    if name == 'card':
        assert dims['gap'] > 6 and page.locator('.sheetConfirm').is_visible()
    if name == 'six':
        assert dims['count'] == 6


def check(browser, url):
    errors = []
    page = browser.new_page(viewport=dict(width=390, height=844), has_touch=True,
                            service_workers='block', locale='zh-TW')
    page.set_default_timeout(18000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.goto(url)
    page.evaluate("""() => {
        V3I18n.setLang('zh-Hant');
        ClassDuelV3.mutate(m => {
            m.starter = m.story.prologueWatched = m.guidedOnboardingV1Done = true;
            m.owned = [0, 1, 12, 78, 32, 44, 55, 69, 3];
            m.v3Team = [0];
        });
    }""")
    page.reload()
    page.wait_for_timeout(400)
    page.evaluate("document.querySelector('#opening')?.click()")
    page.locator('#v3Home').wait_for()
    for size in SIZES:
        resize(page, size)
        capture(page, size, 'home')
    page.evaluate('act("start",{mode:"quest",quest:0,cl:0})')
    page.locator('.playCard').first.wait_for()
    page.wait_for_timeout(2300)
    for size in SIZES:
        resize(page, size)
        capture(page, size, 'battle')
        page.locator('.playCard:not(:disabled)').first.tap()
        page.locator('.sheetConfirm').wait_for()
        capture(page, size, 'card')
        page.locator('.sheetClose').tap()
        page.locator('.cardSheet').wait_for(state='hidden')
    # Simulate a full hand for layout only. This is not an assertion about card draws.
    page.evaluate('S.room.game.p[0].h = C[0].deck.slice(0, 6); render()')
    for size in SIZES:
        resize(page, size)
        capture(page, size, 'six')
    assert not errors, errors
    page.close()


with ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(ROOT))) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'))
        check(browser, f'http://127.0.0.1:{server.server_port}/')
        browser.close()
    server.shutdown()
print('PASS')
