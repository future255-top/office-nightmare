from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import json, os
dist=Path(os.environ.get('LEGACY_DIST', Path(__file__).resolve().parents[2]/'dist')).resolve()
assert (dist/'index.html').is_file(), f'Legacy build not found: {dist}'
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=str(dist)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage'])
    for width,height in [(1280,720),(844,390),(390,844)]:
        context=browser.new_context(viewport={'width':width,'height':height})
        page=context.new_page()
        errors=[]; bad=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.on('response',lambda r: bad.append((r.status,r.url)) if r.status>=400 else None)
        page.add_init_script("""if (!localStorage.getItem('office-nightmare-profile-v3')) {
        localStorage.setItem('office-nightmare-profile-v3',JSON.stringify({version:6,completed:[],team:['aegis','chronos','ember'],coins:0,difficulty:'normal',introSeen:true,lessonsSeen:[1]}));
        localStorage.setItem('office-nightmare-sound','false');
        }""")
        page.goto(url,wait_until='load')
        page.locator('#startGame').click()
        page.locator('#enterLevel').click()
        page.locator('#teamFight').click()
        page.wait_for_function("document.getElementById('game').dataset.screen==='battle'")
        page.wait_for_function("document.getElementById('battle').dataset.renderer==='webgl'||document.getElementById('battle').dataset.renderer==='2d'",timeout=15000)
        before=page.evaluate("({energy:state.energy, hp:state.boss.hp, hand:state.hand.length, turn:state.turn})")
        page.locator('[data-card="strike-c"]').click()
        page.locator('#play').click()
        page.wait_for_function("state.actions===1 && !locked")
        after=page.evaluate("({energy:state.energy, hp:state.boss.hp, hand:state.hand.length})")
        assert after['energy']==before['energy']-1 and after['hand']==before['hand']-1
        assert after['hp']<before['hp'] or page.evaluate("state.boss.block")<page.evaluate("state.config.block")
        page.locator('#end').click()
        page.wait_for_function("state.turn===2 && !locked")
        assert page.evaluate("state.heroes.length===3&&state.phase==='player'")
        assert not errors,errors
        assert not bad,bad
        print(json.dumps({'viewport':f'{width}x{height}','renderer':page.locator('#battle').get_attribute('data-renderer'),'before':before,'after':after,'turn':2,'errors':errors,'http_errors':bad},ensure_ascii=False),flush=True)
        context.close()
    browser.close()
server.shutdown()
