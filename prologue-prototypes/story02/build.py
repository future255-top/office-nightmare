from pathlib import Path
import base64,json
p=Path('rescue')
def url(f):return 'data:'+{'.ttf':'font/ttf','.mp3':'audio/mpeg','.webp':'image/webp'}[f.suffix]+';base64,'+base64.b64encode(f.read_bytes()).decode()
assets={f.stem:url(f) for f in p.iterdir() if f.suffix in ['.mp3','.webp']}
s=(p/'scene.html').read_text().replace('@font.ttf@',url(p/'font.ttf')).replace('@back.webp@',assets['back']).replace('@@ASSETS@@',json.dumps(assets))
Path('/mnt/data/Prva_zachrana_R2.html').write_text(s)
