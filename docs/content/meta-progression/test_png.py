"""Run with Python, Playwright and Chromium. Serves only this directory on loopback."""
import io
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
handler = partial(SimpleHTTPRequestHandler, directory=str(root))
with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'))
    for width, height in [(360, 800), (1440, 900)]:
        page = browser.new_page(viewport=dict(width=width, height=height))
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto('http://127.0.0.1:%d/' % server.server_port)
        for h in (1350, 1920):
            page.select_option('select', str(h))
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            with page.expect_download() as job:
                page.click('#save')
            download = job.value
            assert download.suggested_filename == f'Office-Nightmares-{h}.png'
            with Image.open(io.BytesIO(download.path().read_bytes())) as img:
                assert img.format == 'PNG' and img.size == (1080, h)
                img.load()
                assert img.getextrema()[0][1] > 220
            download.delete()
            print(f'OK {width} · PNG 1080 × {h}')
        assert not errors, errors
        page.close()
    browser.close()
    server.shutdown()
