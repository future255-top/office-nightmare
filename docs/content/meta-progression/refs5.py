"""Read-only dependency trees. Extra files do not affect the pinned subset."""
from pathlib import Path
import hashlib, json, os
pins=json.loads(Path('pins5.json').read_text())
for name,item in pins.items():
    root=Path(os.environ[name]).resolve()
    for path,sha in item['files'].items():
        body=(root/path).read_bytes()
        if hashlib.sha1(b'blob %d\0'%len(body)+body).hexdigest()!=sha:
            raise ValueError(f'Input differs in {name}/{path}')
    print(name,item['sha'],len(item['files']))
