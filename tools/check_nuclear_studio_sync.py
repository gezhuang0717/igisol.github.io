#!/usr/bin/env python3
"""Compare checked-in release manifests. Read-only; no credentials or deployment.
Usage: python tools/check_nuclear_studio_sync.py [--refs main main main]
The refs correspond to the canonical, Traps and IGISOL repositories.
A mismatch is nonzero exit; deliberately different site assets are not compared.
"""
import argparse,json,sys
from urllib.request import urlopen,Request
from urllib.parse import quote

REPOS=['gezhuang0717/gezhuang0717.github.io','gezhuang0717/traps.github.io','gezhuang0717/igisol.github.io']
p=argparse.ArgumentParser()
p.add_argument('--refs',nargs=3,default=['main']*3)
a=p.parse_args()
manifests=[]
for repo,ref in zip(REPOS,a.refs):
    url='https://raw.githubusercontent.com/'+repo+'/'+quote(ref,safe='/')+'/docs/nuclear-3d-studio/shared-assets.json'
    try:
        with urlopen(Request(url,headers={'User-Agent':'NuclearStudio-Sync-Check/1'}),timeout=30) as r:
            d=json.load(r)
        if d.get('schema')!='nuclear-studio-shared-v1' or not d.get('files'):
            raise ValueError('invalid manifest')
        manifests.append(d)
        print(repo,ref,d['release'],d['canonical_source_commit'],len(d['files']))
    except Exception as e:
        print(repo,ref,'UNAVAILABLE',str(e),file=sys.stderr)
        sys.exit(2)
base=manifests[0]
failed=False
for repo,d in zip(REPOS[1:],manifests[1:]):
    for k in sorted(set(base['files'])|set(d['files'])):
        if base['files'].get(k)!=d['files'].get(k):
            print('DIFFERENT',repo,k)
            failed=True
    if d['canonical_source_commit']!=base['canonical_source_commit']:
        print('RELEASE MISMATCH',repo);failed=True
if failed:sys.exit(1)
print('PASS: shared manifests identical across all three selected revisions.')
