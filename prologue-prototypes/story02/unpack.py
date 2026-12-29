"""Rebuild private assets from the locally supplied self-contained review copy."""
import base64, json, re, hashlib, sys
from pathlib import Path
root = Path(__file__).parent
html = Path(sys.argv[1]).read_text()
manifest = json.loads((root / 'manifest.json').read_text())
assets = json.loads(re.search(r'const assets=(\{.*?\});',html).group(1))
assets['font'] = re.search(r'url\((data:font/ttf;base64,[^)]+)\)',html).group(1)
for name, digest in manifest.items():
    data = base64.b64decode(assets[Path(name).stem].split(',')[1],validate=True)
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(name)
    if not (root/name).exists():
        (root/name).write_bytes(data)
