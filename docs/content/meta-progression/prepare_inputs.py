"""Materialize exact Git blobs under a private, ignored test directory only."""
from pathlib import Path
import json
import subprocess
import sys

here = Path(__file__).resolve().parent
refs = json.loads((here / "input-refs.json").read_text())
for group, config in refs.items():
    for path in config["files"]:
        dest = here / ".inputs" / group / (path if group == "engine" else Path(path).name)
        if "--check-local" in sys.argv:
            assert dest.is_file() and dest.stat().st_size, dest
            continue
        data = subprocess.check_output(["git", "show", config["sha"] + ":" + path], cwd=here)
        dest.parent.mkdir(parents=True, exist_ok=True)
        if dest.exists() and dest.read_bytes() != data:
            raise RuntimeError(f"Different local input: {dest}")
        dest.write_bytes(data)
    print(group, len(config["files"]), config["sha"])
