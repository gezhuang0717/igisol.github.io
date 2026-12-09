#!/usr/bin/env python3
"""Read-only preview or guarded JYU MIME-encoding repair. Python >=3.8.
Run on JYU via SSH stdin. Never uploads, rewrites, or deletes scientific data.
--apply changes only the five known HTML .htaccess files (optionally root JSON), preserving genuine gzip
files. A private config-only backup and automatic rollback are retained.
"""
import argparse
import concurrent.futures
import contextlib
import gzip
import hashlib
import os
import re
import stat
import sys
import tempfile
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT=Path('/autowebhome/home/zgexy/public_html')
BASE='https://users.jyu.fi/~zgexy/'
PREFIX='/~zgexy/'
SCOPES=(('', 'json'),('fi','html'),('de','html'),('facilities','html'),('games','html'),('group','html'))
PAGES=tuple(p+d+'/index.html' for p in ('','fi/','de/') for d in ('facilities','games','group'))
LANGS=('','fi/','de/','ja/','zh-hans/','fr/')
MENU=('research','publications','talks','facilities','daily','lab','games','projects','group','posts','cv')
MARK='# JYU encoding migration: exact disk-signature classification'
MAX_CONFIG=128*1024
MAX_PAYLOAD=64*1024**2
SAFE=re.compile(r'^[A-Za-z0-9_./~+@-]+$')

def sha(b): return hashlib.sha256(b).hexdigest()

def owned_file(root,path):
    if path.is_symlink() or not path.is_file() or path.resolve()!=path or root not in path.parents:
        raise ValueError('Unsafe/missing regular file: '+str(path))
    if path.stat().st_uid!=os.getuid(): raise ValueError('Not owned: '+str(path))
    return path

def disk_payload(p):
    with p.open('rb') as f:
        b=f.read(MAX_PAYLOAD+1)
    if len(b)>MAX_PAYLOAD: raise ValueError('File exceeds audit bound: '+str(p))
    if b.startswith(b'\x1f\x8b'):
        with gzip.open(p,'rb') as f: b=f.read(MAX_PAYLOAD+1)
        if len(b)>MAX_PAYLOAD: raise ValueError('Decoded file exceeds audit bound: '+str(p))
    return b

def members(root, scope, ext):
    directory=root/scope
    groups={False:[],True:[]}
    for current,dirs,files in os.walk(directory,followlinks=False):
        dirs[:]=sorted(d for d in dirs if not d.startswith('.') and not (Path(current)/d).is_symlink())
        for name in sorted(files):
            if not name.lower().endswith('.'+ext): continue
            p=Path(current)/name
            owned_file(root,p)
            with p.open('rb') as f: compressed=f.read(2)==b'\x1f\x8b'
            groups[compressed].append(p.relative_to(root).as_posix())
    return groups

def request_paths(rel):
    if not SAFE.fullmatch(rel): raise ValueError('Unsupported URL path for safe exact matching: '+rel)
    out=[PREFIX+rel]
    if rel=='index.html' or rel.endswith('/index.html'):
        out.append(PREFIX+rel[:-len('index.html')])
    return out

def exact_rules(paths, ext, action):
    # Apache <If> evaluates REQUEST_URI without the query string. Include both
    # directory and explicit index.html routes. Group into short expressions.
    urls=[u for rel in paths for u in request_paths(rel)]
    lines=[]
    for i in range(0,len(urls),12):
        expr=' || '.join("%{REQUEST_URI} == '"+u+"'" for u in urls[i:i+12])
        lines.extend(['<If "'+expr+'">','  '+action+' .'+ext,'</If>'])
    return lines

def plan(root,include_json=False):
    out=[]
    for scope,ext in SCOPES:
        if ext=="json" and not include_json:
            p=root/scope/".htaccess"
            if p.is_file():
                g=members(root,scope,ext)
                print("ROOT JSON (audit only): plain=",len(g[False]),"gzip=",len(g[True]),"; unchanged unless --include-json",flush=True)
            continue
        p=root/scope/'.htaccess'
        if not p.exists():
            print('ABSENT (unchanged):',p.relative_to(root),flush=True);continue
        owned_file(root,p)
        old=p.read_bytes()
        text=old.decode('utf-8')
        if MARK in text:
            print('ALREADY MIGRATED:',p.relative_to(root),flush=True);continue
        # Restrict modifications to the exact legacy one-directive configs
        # reported by the user. Other rules require review rather than guessing.
        directives=[x.strip() for x in text.splitlines() if x.strip() and not x.lstrip().startswith('#')]
        if directives!=['AddEncoding gzip .'+ext]:
            raise ValueError('Unexpected configuration; no changes made: '+str(p))
        g=members(root,scope,ext)
        plain,zipped=g[False],g[True]
        print('SCOPE',scope or '.',ext,'plain=',len(plain),'gzip=',len(zipped),flush=True)
        if not plain: continue
        # If a scope contains another mapping for this extension, or an
        # unsupported filename, do not broadly alter it. The known nine plain
        # pages are eligible for a narrowly scoped exception only if their
        # own descendants do not override the mapping.
        nested_mapping=[]
        for nested in (root/scope).rglob('.htaccess'):
            if nested==p: continue
            owned_file(root,nested)
            nt=nested.read_text(encoding='utf-8')
            if re.search(r'(?im)^\s*(?:AddEncoding|RemoveEncoding)\s+[^#\n]*\.'+ext+r'(?:\s|$)',nt):
                nested_mapping.append(nested)
        comments=MARK+'\n'+''.join(x+'\n' for x in text.splitlines() if x.lstrip().startswith('#'))
        try:
            if nested_mapping: raise ValueError('Nested mapping requires targeted exceptions')
            if not zipped:
                lines=['RemoveEncoding .'+ext]
            elif len(zipped)<len(plain):
                lines=['RemoveEncoding .'+ext]+exact_rules(zipped,ext,'AddEncoding gzip')
            else:
                lines=['AddEncoding gzip .'+ext]+exact_rules(plain,ext,'RemoveEncoding')
            new=(comments+'\n'.join(lines)+'\n').encode()
            if len(new)>MAX_CONFIG: raise ValueError('Mapping exceeds size bound')
            samples=plain[:2]+zipped[:2]
        except ValueError as exc:
            if ext!='html':
                print('SKIP ROOT JSON:',exc,flush=True);continue
            eligible=[x for x in PAGES if x in plain and (not scope or x.startswith(scope+'/'))]
            if not eligible: print('SKIP',scope,exc,flush=True);continue
            if any(q.parent in (root/x).parents for x in eligible for q in nested_mapping):
                raise ValueError('Nested encoding rule affects known failed page; manual review required')
            lines=['AddEncoding gzip .html']+exact_rules(eligible,'html','RemoveEncoding')
            new=(comments+'\n'.join(lines)+'\n').encode()
            samples=eligible+zipped[:2]
            print('TARGETED ONLY:',scope,exc,'; other HTML paths may need review',flush=True)
        out.append(dict(path=p,old=old,new=new,mode=stat.S_IMODE(p.stat().st_mode),
                        samples=samples,plain=len(plain),gzip=len(zipped)))
        print('PLAN',p.relative_to(root),'old/new bytes',len(old),len(new),flush=True)
    return out

def atomic(p,expected,new,mode):
    if p.read_bytes()!=expected: raise ValueError('Concurrent configuration change: '+str(p))
    fd,tmp=tempfile.mkstemp(prefix='.jyu-encoding-',dir=p.parent)
    try:
        with os.fdopen(fd,'wb') as f:
            f.write(new);f.flush();os.fsync(f.fileno());os.fchmod(f.fileno(),mode)
        if p.read_bytes()!=expected: raise ValueError('Concurrent configuration change: '+str(p))
        os.replace(tmp,p)
        if p.read_bytes()!=new: raise ValueError('Configuration readback mismatch: '+str(p))
    finally:
        if os.path.exists(tmp): os.unlink(tmp)

def verify_one(root, rel, literal=False):
    expected=disk_payload(owned_file(root,root/rel))
    path=rel if literal or not rel.endswith('index.html') else rel[:-len('index.html')]
    url=BASE+urllib.parse.quote(path,safe='/')+'?jyuencoding='+str(time.time_ns())
    req=urllib.request.Request(url,headers={'Accept-Encoding':'identity','Cache-Control':'no-cache'})
    with urllib.request.urlopen(req,timeout=25) as r:
        if not r.geturl().startswith(BASE): raise ValueError('Unexpected redirect: '+r.geturl())
        blob=r.read(MAX_PAYLOAD+1)
        if len(blob)>MAX_PAYLOAD: raise ValueError('HTTP payload exceeds bound')
        enc=(r.headers.get('Content-Encoding') or '').strip().lower()
        if enc=='gzip':
            if not blob.startswith(b'\x1f\x8b'): raise ValueError('Invalid gzip response')
            import io
            with gzip.GzipFile(fileobj=io.BytesIO(blob)) as stream: body=stream.read(MAX_PAYLOAD+1)
        elif enc in ('','identity') and not blob.startswith(b'\x1f\x8b'): body=blob
        else: raise ValueError('Unexpected Content-Encoding/body: '+enc)
        if sha(body)!=sha(expected): raise ValueError('Public decoded SHA-256 differs from disk')
    return rel+(' [literal]' if literal else ' [directory]')

def checks(root,paths):
    pairs=[]
    for rel in dict.fromkeys(paths):
        pairs.append((rel,False))
        if rel.endswith('index.html'): pairs.append((rel,True))
    def run(pair):
        for n in range(2):
            try:return ('PASS',verify_one(root,*pair))
            except Exception as e:
                if n==0:time.sleep(1)
                else:return ('FAIL',str(pair)+': '+str(e))
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        results=list(pool.map(run,pairs))
    for status,msg in results: print(status,msg,flush=True)
    print('HTTPS CHECKS:',sum(x[0]=='PASS' for x in results),'/',len(results),flush=True)
    return all(x[0]=='PASS' for x in results)

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    g=ap.add_mutually_exclusive_group(required=True);g.add_argument('--preview',action='store_true');g.add_argument('--apply',action='store_true');g.add_argument('--verify',action='store_true')
    ap.add_argument('--include-json',action='store_true',help='also migrate the root JSON mapping after signature audit')
    a=ap.parse_args()
    root=ROOT.resolve()
    if not root.is_dir() or root.name!='public_html': raise ValueError('Unexpected webroot')
    primary=[p+(m+'/' if m else '')+'index.html' for p in LANGS for m in ('',)+MENU]
    core=['data/ame2026.json','data/nubase2026.json','data/ame2026-reactions.json','data/nuclear-states2026.json','data/massmodels-index.json','data/daily.json','constants/index.html','js/nuclide-chart.js']
    if a.verify:
        return 0 if checks(root,primary+core) else 1
    if a.preview:
        edits=plan(root,a.include_json)
        print('PREVIEW: no server files changed;',len(edits),'configuration files;',sum(len(r['new'])-len(r['old']) for r in edits),'net logical bytes',flush=True)
        return 0
    import fcntl
    home=Path.home().resolve()
    lock=os.open(home/'.jyu-full-sync.lock',os.O_RDWR|os.O_CREAT|os.O_NOFOLLOW,0o600)
    with os.fdopen(lock,'rb') as lockfile:
        fcntl.flock(lockfile,fcntl.LOCK_EX|fcntl.LOCK_NB)
        edits=plan(root,a.include_json)
        if not edits:
            print('No legacy directives to modify; verify current public pages.',flush=True)
            return 0 if checks(root,primary+core) else 1
        backup=Path(tempfile.mkdtemp(prefix='jyu-encoding-backup-',dir=home))
        for r in edits:
            dest=backup/r['path'].relative_to(root)
            dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(r['old']);dest.chmod(0o600)
            if dest.read_bytes()!=r['old']: raise ValueError('Backup verification failed')
        print('Verified config-only backup:',backup,flush=True)
        attempted=[]
        try:
            for r in edits:
                attempted.append(r);atomic(r['path'],r['old'],r['new'],r['mode'])
            samples=[p for r in edits for p in r['samples']]
            # Essential known failures plus plain/gzip controls and current
            # scientific endpoints must work, or restore all changed configs.
            if not checks(root,list(PAGES)+samples): raise RuntimeError('Targeted HTTP acceptance failed')
        except BaseException:
            for r in reversed(attempted):
                if r['path'].read_bytes()==r['old']: continue
                atomic(r['path'],r['new'],r['old'],r['mode'])
            print('ROLLED BACK encoding configuration changes',flush=True)
            raise
        print('ENCODING REPAIR ACCEPTED; no HTML/JSON data changed.',flush=True)
        print('Full six-language navigation check:',flush=True)
        return 0 if checks(root,primary+core) else 2

if __name__=='__main__':
    try: sys.exit(main())
    except Exception as e: sys.exit('STOPPED: '+str(e))
