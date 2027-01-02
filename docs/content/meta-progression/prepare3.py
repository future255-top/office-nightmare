"""Read exact Git objects into an ignored sandbox. Never switch branches."""
from pathlib import Path
import hashlib, json, subprocess, sys
base = Path(__file__).resolve().parent
repo = sys.argv[1] if len(sys.argv)>1 else base
for group, item in json.loads((base/'pins3.json').read_text()).items():
    for path, digest in item['files'].items():
        target = base/'.inputs/mp3'/path
        data = target.read_bytes() if target.exists() else subprocess.check_output(
            ['git','-C',str(repo),'show',item['sha']+':'+path])
        if hashlib.sha1(b'blob %d\0'%len(data)+data).hexdigest()!=digest:
            raise ValueError(path)
        if not target.exists():
            target.parent.mkdir(parents=True,exist_ok=True)
            target.write_bytes(data)
        target.chmod(0o444)
    print(group,item['sha'],len(item['files']))
