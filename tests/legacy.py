"""Load a save created by the complete V3.3.1 build in the current game."""
from pathlib import Path
from urllib.parse import urlparse
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import subprocess
import sys

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1]).resolve()
out.mkdir(exist_ok=True, parents=True)

with TemporaryDirectory() as tmp, sync_playwright() as pw:
    if len(sys.argv) > 2:
        original = Path(sys.argv[2]).resolve()
    else:
        original = Path(tmp) / 'old'
        archive = Path(tmp) / 'old.zip'
        subprocess.run(['git', 'archive', '--format=zip', '-0', '-o', str(archive), 'snapshot'],
                       cwd=root, check=True)
        with ZipFile(archive) as z:
            z.extractall(original)
    assert (original / 'index.html').exists() and not (original / 'moonlight.css').exists()
    b = pw.chromium.launch(executable_path='/usr/bin/chromium')
    for width, height in [(390, 844), (1440, 900)]:
        p = b.new_page(viewport=dict(width=width, height=height), has_touch=width == 390,
                       service_workers='block')
        active = original
        errors = []

        def serve(route):
            url = urlparse(route.request.url)
            f = (active / (url.path.strip('/') or 'index.html')).resolve()
            if url.hostname == 'localhost' and f.is_file() and active in f.parents:
                route.fulfill(path=f)
            else:
                route.abort()

        p.route('**/*', serve)
        p.set_default_timeout(18000)
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto('http://localhost/')
        p.wait_for_timeout(500)
        assert not p.locator('link[href*="moonlight.css"]').count()
        p.evaluate("""ClassDuelV3.mutate(m => {
            m.coins = 7654; m.stars = 913; m.owned.push(78);
            m.v3Weapons.push(V3Weapons.makeInstance('w78'));
        })""")
        get = """() => {
            const m = ClassDuelV3.me();
            return [m.coins, m.stars, m.owned, m.v3Weapons[0].uid];
        }"""
        old = p.evaluate(get)
        active = root
        p.reload()
        p.wait_for_timeout(500)
        assert p.locator('link[href*="moonlight.css"]').count() == 1
        new = p.evaluate(get)
        print(width, 'V3.3.1 -> QA', old, new)
        assert old == new and old[:3] == [7654, 913, [78]] and old[3]
        assert not errors, errors
        p.close()
    b.close()
print('PASS')
