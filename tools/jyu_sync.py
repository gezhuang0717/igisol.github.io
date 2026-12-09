#!/usr/bin/env python3
"""Build a public-file-only JYU release; preview, apply, verify and roll back via SSH."""
import argparse
import concurrent.futures
import gzip
import hashlib
import io
import json
import os
from pathlib import Path, PurePosixPath
import pwd
import re
import shlex
import shutil
import stat
import subprocess
import sys
import tempfile
import time
import urllib.parse
import urllib.request
import zipfile

BASE = "https://users.jyu.fi/~zgexy/"
LANGS = ("", "fi/", "de/", "ja/", "zh-hans/", "fr/")
DATA = ("ame2026.json", "nubase2026.json", "ame2026-reactions.json",
        "nuclear-states2026.json", "ame2026-source-manifest.json", "daily.json")
CRITICAL = tuple(p + q for p in LANGS for q in
                 ("index.html",) + tuple(page + "/index.html" for page in ("research","publications","talks","facilities","daily","lab","games","projects","group","posts","cv"))) + tuple(
                     "data/" + n for n in DATA) + (
                     "js/daily.js", "js/nuclide-chart.js", "js/nobel-of-the-day.js",
                     "data/nobel-laureates.json", "data/nobel-directory.json", "react/index.html",
                     "constants/index.html", "constants/physical_constants.csv",
                     "constants/reference_masses.csv", "constants/calculation_conventions.txt",
                      "constants/constants_by_edition.csv",
                     "js/lab-calculators.js")
TEXT = {".html", ".js", ".css", ".json", ".xml", ".txt", ".svg", ".csv",
        ".tsv", ".geojson", ".webmanifest", ".mjs"}
ALLOWED = TEXT | {".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".ico",
                  ".pdf", ".woff", ".woff2", ".ttf", ".otf", ".mp4", ".webm",
                  ".mp3", ".ogg", ".wasm", ".map", ".bin", ".zip"}
MAX_TOTAL = 950 * 1024**2
MAX_FILE = 55 * 1024**2

def sha(b):
    return hashlib.sha256(b).hexdigest()

def http_payload(blob, encoding):
    """Do not accept raw gzip bytes as ordinary HTML or other public files."""
    encoding = (encoding or "").strip().lower()
    if encoding == "gzip":
        if not blob.startswith(b"\x1f\x8b"):
            raise ValueError("Invalid gzip response")
        # Bound decoded payload size, including for unexpected server responses.
        with gzip.GzipFile(fileobj=io.BytesIO(blob)) as stream:
            body = stream.read(MAX_FILE + 1)
        if len(body) > MAX_FILE:
            raise ValueError("Oversized decoded response")
        return body
    if encoding not in ("", "identity"):
        raise ValueError("Unsupported Content-Encoding: " + encoding)
    if blob.startswith(b"\x1f\x8b"):
        raise ValueError("Gzip bytes served without Content-Encoding: gzip")
    return blob

def safe_name(rel):
    p = PurePosixPath(rel)
    if (str(p) != rel or p.is_absolute() or not p.parts or
        any(x.startswith(".") or x == ".." for x in p.parts) or
        "\\" in rel or any(ord(x) < 32 for x in rel) or
        p.suffix.lower() not in ALLOWED):
        raise ValueError("Unsafe or unexpected public path: " + rel)
    return p

def assert_site(read, names):
    names = set(names)
    missing = set(CRITICAL) - names
    # Some configurations use zh rather than zh-hans.
    if "zh/index.html" in names:
        missing -= {x for x in missing if x.startswith("zh-hans/") and
                    "zh/" + x[len("zh-hans/"):] in names}
    if missing:
        raise ValueError("Incomplete site: " + ", ".join(sorted(missing)))
    for prefix in LANGS:
        if prefix == "zh-hans/" and "zh/index.html" in names:
            prefix = "zh/"
        home = read(prefix + "index.html")
        lab = read(prefix + "lab/index.html")
        daily = read(prefix + "daily/index.html")
        if b"data-nobel-card" not in home or b"nobel-of-the-day.js" not in home:
            raise ValueError("Nobel homepage feature missing: " + prefix)
        if b"354589" not in home:
            raise ValueError("Funding acknowledgement missing: " + prefix)
        if b"ame2026.json" not in lab or b"nubase2026.json" not in lab:
            raise ValueError("2026 chart missing: " + prefix)
        if b"daily.js" not in daily:
            raise ValueError("Daily client missing: " + prefix)
    if b"https://gezhuang0717.github.io/data/daily.json" not in read("js/daily.js"):
        raise ValueError("Canonical Daily feed missing")
    if b"/~zgexy/" not in read("index.html"):
        raise ValueError("Not built for JYU base URL")
    for n in DATA:
        json.loads(read("data/" + n))
    profiles=json.loads(read("data/nobel-laureates.json"))["entries"]
    if not profiles or any(not e["texts"].get("fr") for e in profiles):
        raise ValueError("French Nobel profiles missing")
    if not json.loads(read("data/nobel-directory.json"))["people"]:
        raise ValueError("Nobel directory empty")

def package(root, output):
    root, output = Path(root), Path(output)
    files = {}
    for p in sorted(root.rglob("*")):
        if p.is_symlink():
            raise ValueError("Symlink in build: " + str(p))
        if p.is_file():
            rel = p.relative_to(root).as_posix()
            safe_name(rel)
            if p.stat().st_size > MAX_FILE:
                raise ValueError("Oversized file: " + rel)
            if p.suffix.lower() in TEXT:
                with p.open("rb") as stream:
                    if stream.read(2) == b"\x1f\x8b":
                        raise ValueError("Unexpected gzip public file: " + rel)
            files[rel] = p
    if sum(p.stat().st_size for p in files.values()) > MAX_TOTAL:
        raise ValueError("Oversized release")
    assert_site(lambda rel: files[rel].read_bytes(), files)
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
    manifest = {"schema": 1, "base": BASE, "source_commit": commit,
                "files": {r: sha(p.read_bytes()) for r, p in files.items()}}
    output.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED,
                         compresslevel=5) as z:
        z.writestr("manifest.json", json.dumps(manifest, sort_keys=True))
        for rel, p in files.items():
            z.write(p, "site/" + rel)
    print("PACKAGE VERIFIED:", commit, len(files), "files", sha(output.read_bytes()))

def validate(z):
    infos = z.infolist()
    names = [i.filename for i in infos]
    if len(set(names)) != len(names) or "manifest.json" not in names:
        raise ValueError("Duplicate entries or missing manifest")
    if sum(i.file_size for i in infos) > MAX_TOTAL + 5_000_000:
        raise ValueError("Oversized ZIP")
    if any(i.file_size > MAX_FILE or i.is_dir() or
           stat.S_ISLNK(i.external_attr >> 16) for i in infos):
        raise ValueError("Unexpected ZIP entry type or size")
    m = json.loads(z.read("manifest.json"))
    if m.get("schema") != 1 or m.get("base") != BASE or not re.fullmatch(
            r"[0-9a-f]{40}", m.get("source_commit", "")):
        raise ValueError("Invalid manifest")
    files = m["files"]
    if set(names) != {"manifest.json"} | {"site/" + r for r in files}:
        raise ValueError("Manifest entries do not match ZIP")
    for rel, digest in files.items():
        safe_name(rel)
        payload = z.read("site/" + rel)
        if PurePosixPath(rel).suffix.lower() in TEXT and payload.startswith(b"\x1f\x8b"):
            raise ValueError("Unexpected gzip public file: " + rel)
        if sha(payload) != digest:
            raise ValueError("Manifest hash mismatch: " + rel)
    assert_site(lambda rel: z.read("site/" + rel), files)
    return m

def locate():
    if pwd.getpwuid(os.getuid()).pw_name != "zgexy":
        raise ValueError("Unexpected JYU account")
    home = Path.home().resolve()
    candidates = [Path("/wwwhome/home/zgexy/public_html"),
                  Path("/autowebhome/home/zgexy/public_html"),
                  Path("/wwwhome" + str(home) + "/html"),
                  Path("/wwwhome" + str(home) + "/public_html"),
                  home / "www", home / "public_html"]
    roots = {p.resolve() for p in candidates if
             (p/"lab/index.html").is_file() and (p/"daily/index.html").is_file()}
    if len(roots) != 1:
        raise ValueError("Expected one JYU webroot; found " + str(roots))
    root = roots.pop()
    if root == home or root in home.parents:
        raise ValueError("Unsafe backup location")
    return root, home

def target(root, rel):
    p = root.joinpath(*safe_name(rel).parts)
    if p.resolve() != p or root not in p.parents:
        raise ValueError("Symlink or escaped target: " + rel)
    for parent in p.parents:
        if parent == root:
            break
        if parent.exists() and not parent.is_dir():
            raise ValueError("Parent is not directory: " + rel)
    if p.exists() and (not p.is_file() or p.stat().st_uid != os.getuid()):
        raise ValueError("Not an owned regular file: " + rel)
    return p

def stored(p):
    return p.read_bytes() if p.exists() else None

def plan(root, z, manifest):
    # Publish exact artifact bytes. Never inherit legacy gzip storage policy.
    changes = []
    for rel, digest in sorted(manifest["files"].items()):
        p = target(root, rel)
        old = stored(p)
        if old is not None and sha(old) == digest:
            continue
        data = z.read("site/" + rel)
        changes.append({"path": rel, "old": sha(old) if old is not None else None,
                        "new": sha(data), "decoded": digest, "gzip": False,
                        "old_bytes": len(old) if old is not None else 0,
                        "new_bytes": len(data),
                        "mode": stat.S_IMODE(p.stat().st_mode) if old is not None else 0o644})
    # Reduce quota pressure without overwriting existing files in place.
    # Perform shrinking replacements first; then other replacements and new files.
    changes.sort(key=lambda r: (r["new_bytes"] >= r["old_bytes"],
                               r["old"] is None,
                               r["new_bytes"] - r["old_bytes"], r["path"]))
    return changes

def storage_requirements(rows, block=1):
    """Estimate extra payload allocation for sequential atomic replacement.

    This is not a quota API: filesystem metadata, directory creation, NFS
    allocation policy and other writers can require additional space.
    """
    if not isinstance(block, int) or block < 1:
        raise ValueError("Invalid allocation block size")
    rounded = lambda size: ((size + block - 1) // block) * block
    net = peak = 0
    for row in rows:
        new, old = rounded(row["new_bytes"]), rounded(row["old_bytes"])
        peak = max(peak, net + new)  # temporary file coexists with old file
        net += new - old
    return {"new_files": sum(r["old"] is None for r in rows),
            "old_bytes": sum(r["old_bytes"] for r in rows),
            "new_bytes": sum(r["new_bytes"] for r in rows),
            "net_allocated_estimate": net, "peak_extra_estimate": peak,
            "block": block}

def report_quota():
    """Report the server's own user quota; never assume df free is user headroom."""
    try:
        p = subprocess.run(["quota", "-s"], text=True, capture_output=True, timeout=20)
        print("SERVER USER QUOTA (home and web filesystems):", flush=True)
        print((p.stdout or p.stderr or "No quota output").strip(), flush=True)
        if p.returncode:
            print("Quota command exit:", p.returncode, flush=True)
    except (OSError, subprocess.SubprocessError) as exc:
        print("Quota unavailable:", str(exc), flush=True)

def material(z, row):
    return z.read("site/" + row["path"])

def atomic(root, rel, expected, data, mode):
    p = target(root, rel)
    old = stored(p)
    if (sha(old) if old is not None else None) != expected:
        raise ValueError("Concurrent change: " + rel)
    if data is None:
        p.unlink()
        return
    # Create only missing directory components; keep all existing permissions.
    missing = []
    par = p.parent
    while not par.exists():
        missing.append(par)
        par = par.parent
    for d in reversed(missing):
        d.mkdir(mode=0o755)
        os.chmod(d, 0o755)
    fd, tmp = tempfile.mkstemp(prefix=".jyu-sync-", dir=p.parent)
    try:
        with os.fdopen(fd, "wb") as f:
            f.write(data); f.flush(); os.fsync(f.fileno()); os.fchmod(f.fileno(), mode)
        check = stored(p)
        if (sha(check) if check is not None else None) != expected:
            raise ValueError("Concurrent change: " + rel)
        if expected is None:
            os.link(tmp, p)
        else:
            os.replace(tmp, p)
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)

def verify_url(rel, digest, literal=False):
    path = rel if literal else (rel[:-len("index.html")] if rel.endswith("/index.html") or rel == "index.html" else rel)
    url = BASE + urllib.parse.quote(path, safe="/")
    for attempt in range(3):
        try:
            req = urllib.request.Request(url + "?jyucheck=" + str(time.time_ns()),
                  headers={"Accept-Encoding": "identity", "Cache-Control": "no-cache"})
            with urllib.request.urlopen(req, timeout=30) as response:
                if not response.geturl().startswith(BASE):
                    raise ValueError("Unexpected redirect")
                blob = response.read(MAX_FILE+1)
                body = http_payload(blob, response.headers.get("Content-Encoding"))
                if len(blob)>MAX_FILE or sha(body) != digest:
                    raise ValueError("HTTPS content mismatch: expected SHA-256 " + digest + ", received " + sha(body) + ", bytes=" + str(len(body)) + ", Content-Encoding=" + str(response.headers.get("Content-Encoding")))
            return
        except Exception as exc:
            if attempt == 2:
                raise RuntimeError(rel + ": " + str(exc)) from exc
            time.sleep(2)

def verify_all(root, manifest, check_http=True):
    files = manifest["files"]
    for rel, digest in files.items():
        b = stored(target(root, rel))
        if b is None or sha(b) != digest:
            raise ValueError("Disk readback mismatch: " + rel)
    print("Disk verified:", len(files), "files", flush=True)
    if check_http:
        # All manifest bytes are verified on disk; these functional endpoints are also verified via HTTPS.
        critical = [x for x in CRITICAL if x in files]
        critical += [x.replace("zh-hans/","zh/",1) for x in CRITICAL if x.startswith("zh-hans/") and x.replace("zh-hans/","zh/",1) in files]
        critical = list(dict.fromkeys(critical))
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
            list(pool.map(lambda p: verify_url(p, files[p]), critical))
        # Directory and literal routes are independent acceptance checks.
        literal = [p for p in critical if p.endswith("index.html")]
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
            list(pool.map(lambda p: verify_url(p, files[p], literal=True), literal))
        print("HTTPS verified:", len(critical)+len(literal), "critical URLs", flush=True)

def restore(root, backup, rows):
    errors = []
    for row in reversed(rows):
        rel = row["path"]
        try:
            current = stored(target(root, rel))
            current_sha = sha(current) if current is not None else None
            if current_sha == row["old"]:
                continue
            if current_sha != row["new"]:
                raise ValueError("Concurrent edit; left untouched")
            data = (backup/"original"/rel).read_bytes() if row["old"] else None
            if data is not None and sha(data) != row["old"]:
                raise ValueError("Backup hash mismatch")
            atomic(root, rel, row["new"], data, row["mode"])
        except Exception as e:
            errors.append(rel + ": " + str(e))
    if errors:
        raise RuntimeError("ROLLBACK INCOMPLETE:\n" + "\n".join(errors))

def deploy(root, home, z, m, action, verify=verify_all):
    rows = plan(root, z, m)
    print("Source commit:", m["source_commit"], flush=True)
    print("Webroot:", root, flush=True)
    print("Manifest files:", len(m["files"]), "changed/new:", len(rows), flush=True)
    fs = os.statvfs(root)
    # NFS f_frsize/f_bsize describe filesystem accounting or I/O units;
    # neither is a reliable per-file quota allocation unit.
    req = storage_requirements(rows, 1)
    print("WEB PAYLOAD ESTIMATE (logical bytes, not measured quota):", json.dumps(req, sort_keys=True), flush=True)
    for assumed_block in (512, 4096, 16384, 65536):
        print("WEB ALLOCATION SCENARIO (assumed block, not quota prediction):", json.dumps(storage_requirements(rows, assumed_block), sort_keys=True), flush=True)
    print("Reported filesystem units (NOT per-file allocation):", fs.f_frsize, fs.f_bsize, flush=True)
    print("Web filesystem free bytes (not user quota):", shutil.disk_usage(root).free, flush=True)
    print("The quota limit must accommodate net growth and temporary replacements; estimate excludes metadata and concurrent writes.", flush=True)
    if action == "--preview":
        for row in rows:
            print(("NEW " if row["old"] is None else "UPDATE ") + row["path"], flush=True)
        print("PREVIEW COMPLETE: no public files written.", flush=True)
        return
    if action == "--verify":
        verify(root, m)
        print("VERIFIED:", m["source_commit"], flush=True)
        return
    if not rows:
        verify(root, m)
        print("UP TO DATE AND VERIFIED:", m["source_commit"], flush=True)
        return
    backup_bytes = req["old_bytes"]
    print('APPLY PREFLIGHT: backup bytes required:', backup_bytes, 'filesystem free bytes:', shutil.disk_usage(home).free, flush=True)
    print('APPLY STAGE 1: create private backup (filesystem free space does not establish user quota)', flush=True)
    backup = Path(tempfile.mkdtemp(prefix="jyu-full-backup-", dir=home))
    print("Private backup:", backup, flush=True)
    for row in rows:
        if row["old"] is not None:
            b = stored(target(root, row["path"]))
            if b is None or sha(b) != row["old"]:
                raise ValueError("Changed during backup: " + row["path"])
            p = backup/"original"/row["path"]
            p.parent.mkdir(parents=True, exist_ok=True)
            try:
                p.write_bytes(b)
            except OSError as exc:
                raise RuntimeError('Backup write failed: ' + row['path'] + ': ' + str(exc)) from exc
            if sha(p.read_bytes()) != row["old"]:
                raise ValueError("Backup readback failed")
    (backup/"manifest.json").write_text(json.dumps({"root": str(root), "rows": rows,
           "source_commit": m["source_commit"]}, indent=2))
    attempted = []
    stage = 'public file replacement'
    try:
        print('APPLY STAGE 2: replace public files', flush=True)
        for i, row in enumerate(rows, 1):
            if i == 1 or i % 100 == 0 or i == len(rows):
                print(f'APPLY PROGRESS: {i}/{len(rows)} {row["path"]}', flush=True)
            new = material(z, row)
            if sha(new) != row["new"]:
                raise ValueError("Prepared bytes changed")
            attempted.append(row)
            try:
                atomic(root, row["path"], row["old"], new, row["mode"])
            except Exception as exc:
                raise RuntimeError('Public replacement failed: ' + row['path'] + ': ' + str(exc)) from exc
        stage = 'disk and HTTPS verification'
        print('APPLY STAGE 3: verify disk and HTTPS', flush=True)
        verify(root, m)
        (backup/"verified.txt").write_text("Verified disk and critical HTTPS endpoints\n")
    except BaseException as exc:
        print('APPLY FAILED at ' + stage + ': ' + str(exc), file=sys.stderr, flush=True)
        restore(root, backup, attempted)
        print("ROLLED BACK changed files:", backup, flush=True)
        raise
    print("PUBLISHED AND VERIFIED:", m["source_commit"], BASE, flush=True)

def remote(action, backup_name=None):
    import fcntl
    import signal
    os.umask(0o077)
    root, home = locate()
    lock = os.open(home/".jyu-full-sync.lock", os.O_RDWR|os.O_CREAT|os.O_NOFOLLOW, 0o600)
    fcntl.flock(lock, fcntl.LOCK_EX|fcntl.LOCK_NB)
    def interrupted(*args):
        raise InterruptedError("Interrupted")
    signal.signal(signal.SIGHUP, interrupted)
    signal.signal(signal.SIGTERM, interrupted)
    if action == "--rollback":
        if not backup_name or not re.fullmatch(r"jyu-full-backup-[a-zA-Z0-9_]+", backup_name):
            raise ValueError("Specify exact private backup directory basename")
        backup = home/backup_name
        if backup.resolve() != backup or not backup.is_dir():
            raise ValueError("Invalid backup directory")
        m = json.loads((backup/"manifest.json").read_text())
        if m["root"] != str(root):
            raise ValueError("Backup webroot mismatch")
        restore(root, backup, m["rows"])
        print("ROLLED BACK:", backup, flush=True)
        return
    report_quota()
    with tempfile.TemporaryFile(dir=home) as f:
        shutil.copyfileobj(sys.stdin.buffer, f, length=1024*1024)
        f.seek(0)
        with zipfile.ZipFile(f) as z:
            m = validate(z)
            deploy(root, home, z, m, action)

def self_test():
    from unittest.mock import patch
    with tempfile.TemporaryDirectory() as d:
        home = Path(d); root = home/"web"; root.mkdir()
        (root/"lab").mkdir()
        old = gzip.compress(b"old", mtime=0)
        p = root/"lab/index.html"; p.write_bytes(old)
        other = root/"unrelated.txt"; other.write_bytes(b"keep")
        payload = {"lab/index.html": b"new", "lab/extra.html": b"extra"}
        m = {"source_commit": "a"*40, "files": {r: sha(b) for r,b in payload.items()}}
        data = io.BytesIO()
        with zipfile.ZipFile(data,"w") as z:
            for r,b in payload.items(): z.writestr("site/"+r,b)
        with zipfile.ZipFile(data) as z:
            deploy(root,home,z,m,"--preview",lambda *_:None)
            assert p.read_bytes()==old and not (root/"lab/extra.html").exists()
            def fail(*_): raise RuntimeError("simulated HTTPS failure")
            try: deploy(root,home,z,m,"--apply",fail)
            except RuntimeError as e: assert "simulated" in str(e)
            else: raise AssertionError("Expected failure")
            assert p.read_bytes()==old and not (root/"lab/extra.html").exists()
            deploy(root,home,z,m,"--apply",lambda r,m:verify_all(r,m,False))
            assert p.read_bytes()==b"new"
            assert (root/"lab/extra.html").read_bytes()==b"extra"
            # Even identical decoded content must be repaired when stored as gzip.
            p.write_bytes(gzip.compress(b"new", mtime=0))
            assert any(r["path"]=="lab/index.html" for r in plan(root,z,m))
            deploy(root,home,z,m,"--apply",lambda r,m:verify_all(r,m,False))
            assert p.read_bytes()==b"new"
            assert not plan(root,z,m)
            assert other.read_bytes()==b"keep"
            deploy(root,home,z,m,"--apply",lambda r,m:verify_all(r,m,False))
            assert other.read_bytes()==b"keep"
        for bad in ("../x.html", ".htaccess", "/x.html", "a/.git/x.json"):
            try: safe_name(bad)
            except ValueError: pass
            else: raise AssertionError(bad)
    assert http_payload(b"plain", None)==b"plain"
    compressed=gzip.compress(b"plain")
    assert http_payload(compressed,"gzip")==b"plain"
    for blob, encoding in ((compressed,None),(compressed,"identity"),(b"plain","gzip"),(b"plain","br")):
        try: http_payload(blob,encoding)
        except ValueError: pass
        else: raise AssertionError("Invalid transfer encoding accepted")
    print("SELF-TEST PASS: plain-byte repair, declared transfer encoding, backup, rollback, repeatability, path safety")

def main():
    a = sys.argv[1:]
    if a == ["--self-test"]:
        self_test(); return
    if len(a)==3 and a[0]=="--package":
        package(a[1],a[2]); return
    if len(a)>=2 and a[0]=="--remote":
        remote(a[1],a[2] if len(a)>2 else None); return
    if not a or a[0] not in ("--preview","--apply","--verify","--rollback"):
        raise ValueError("Use --preview|--apply|--verify [site.zip], or --rollback BACKUP_BASENAME")
    action=a[0]
    source=Path(__file__).read_text()
    args=["python3","-I","-u","-c",source,"--remote",action]
    ssh=["ssh","-T","-o","StrictHostKeyChecking=yes","-o","ConnectTimeout=15",
         "-o","ServerAliveInterval=20","-o","ForwardAgent=no","-o","ClearAllForwardings=yes",
         "zgexy@jalava.cc.jyu.fi"]
    if action=="--rollback":
        if len(a)!=2: raise ValueError("Specify backup basename")
        args.append(a[1])
        subprocess.run(ssh+[shlex.join(args)],stdin=subprocess.DEVNULL,check=True)
    else:
        archive=Path(a[1]) if len(a)>1 else Path(__file__).with_name("site.zip")
        with zipfile.ZipFile(archive) as z:
            m=validate(z)
        print("Local package verified:",m["source_commit"],flush=True)
        with archive.open("rb") as f:
            subprocess.run(ssh+[shlex.join(args)],stdin=f,check=True)

if __name__=="__main__":
    try: main()
    except subprocess.CalledProcessError as exc:
        sys.exit("STOPPED: subprocess exit status " + str(exc.returncode) + "; see preceding server diagnostics")
    except Exception as exc:
        sys.exit("STOPPED: "+str(exc))
