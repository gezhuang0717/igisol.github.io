#!/usr/bin/env python3
"""Stage a pinned Studio release between two checked-out website repositories.

No network, no commits, no source evaluation changes. Verify the canonical
manifest, immutable evaluation inputs, and state classification-only difference
before replacing any tracked shared file. Usage:
python tools/sync_studio_release.py --source /path/canonical --target /path/site
"""
import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath

MANIFEST = "docs/nuclear-3d-studio/shared-assets.json"
RAW = (
    "tools/data/ame2026/mass.mas26",
    "tools/data/ame2026/rct1_1.mas26",
    "tools/data/ame2026/rct2_1.mas26",
    "tools/data/ame2026/nubase_1.mas26",
    "static/data/ame2026-mass-full.txt",
    "static/data/ame2026-mass-rounded.txt",
)
STATES = "static/data/nuclear-states2026.json"

def blob(data):
    return hashlib.sha1(("blob %d" % len(data)).encode() + b"\0" + data).hexdigest()

def safe_path(root, name):
    rel = PurePosixPath(name)
    if rel.is_absolute() or not rel.parts or any(x in (".", "..", ".git") for x in rel.parts):
        raise ValueError("Unsafe path: " + name)
    p = root.joinpath(*rel.parts)
    if not p.resolve().is_relative_to(root.resolve()) or p.is_symlink():
        raise ValueError("Unsafe target: " + name)
    return p

def state_delta(a, b):
    """Only derived classification metadata may differ, not identities or physics."""
    x = json.loads(a)["states"]
    y = json.loads(b)["states"]
    ix = {s["id"]: s for s in x}
    iy = {s["id"]: s for s in y}
    if len(ix) != len(x) or len(iy) != len(y) or set(ix) != set(iy):
        raise ValueError("Different or duplicate NUBASE state identities")
    changed = kind = 0
    for key, s in ix.items():
        t = iy[key]
        fields = {k for k in set(s) | set(t) if s.get(k) != t.get(k)}
        if fields - {"kind", "classification_basis"}:
            raise ValueError("Scientific state difference: " + key)
        changed += bool(fields)
        kind += s.get("kind") != t.get("kind")
    return {"states": len(ix), "classification_metadata_records": changed,
            "classification_kind_changes": kind}

def synchronize(source, target, check=False):
    source, target = Path(source).resolve(), Path(target).resolve()
    if source == target:
        raise ValueError("Source and target must differ")
    raw_manifest = safe_path(source, MANIFEST).read_bytes()
    m = json.loads(raw_manifest)
    if m.get("schema") != "nuclear-studio-shared-v1" or not m.get("files"):
        raise ValueError("Invalid shared release manifest")
    files = m["files"]
    for name in RAW:
        a, b = safe_path(source, name), safe_path(target, name)
        if blob(a.read_bytes()) != blob(b.read_bytes()):
            raise ValueError("Immutable evaluation input differs: " + name)
    delta = state_delta(safe_path(source, STATES).read_bytes(), safe_path(target, STATES).read_bytes())
    # Preflight the complete manifest before changing any file.
    pending = []
    for name, expected in sorted(files.items()):
        data = safe_path(source, name).read_bytes()
        if blob(data) != expected:
            raise ValueError("Canonical blob differs: " + name)
        p = safe_path(target, name)
        if not p.is_file() or blob(p.read_bytes()) != expected:
            if name in RAW:
                raise ValueError("Refusing to overwrite original evaluation: " + name)
            pending.append((name, p, data))
    if not check:
        for name, p, data in pending:
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(data)
        mp = safe_path(target, MANIFEST)
        mp.parent.mkdir(parents=True, exist_ok=True)
        mp.write_bytes(raw_manifest)
        for name, expected in files.items():
            if blob(safe_path(target, name).read_bytes()) != expected:
                raise ValueError("Readback mismatch: " + name)
    return {"release": m["release"], "files": len(files), "changed": [n for n, _, _ in pending],
            "immutable_inputs_match": True, "state_delta": delta, "check_only": check}

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--source", required=True, type=Path)
    p.add_argument("--target", required=True, type=Path)
    p.add_argument("--check", action="store_true")
    args = p.parse_args()
    print(json.dumps(synchronize(args.source, args.target, args.check), indent=2))
