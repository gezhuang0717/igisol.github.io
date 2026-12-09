#!/usr/bin/env python3
"""Build a quota-aware, separate JYU profile from an already validated FULL public tree.

The full tree is never modified. Core science and six-language navigation remain local.
Remote destinations are explicit, not silent missing files. Pilot only until promoted.
"""
import argparse
import csv
import hashlib
import html
import json
import re
import shutil
from collections import Counter
from pathlib import Path
from urllib.parse import quote, urlsplit

BASE="https://users.jyu.fi/~zgexy/"
LANGS=("", "zh-hans/", "fi/", "de/", "ja/", "fr/")
MENU=("research","publications","talks","facilities","daily","lab","games","projects","group","posts","cv")
DETAIL=re.compile(r"^(?:(?:zh-hans|zh|fi|de|ja|fr|en)/)?facilities/[^/]+/index\.html$")
EXAMPLE=re.compile(r"^data/examples/nudat3/NuDat3_[A-Za-z0-9_]+\.csv$")
MIB=2**20

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def redirect(url):
    escaped=html.escape(url,quote=True)
    return ('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>Full resource on GitHub</title><link rel="canonical" href="'+escaped+'">'
            '<meta http-equiv="refresh" content="0;url='+escaped+'"><p>This optional resource is hosted on the complete GitHub website. '
            '<a href="'+escaped+'">Open full resource</a>.</p></html>\n').encode()

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("full",type=Path);p.add_argument("light",type=Path)
    p.add_argument("--full-url",required=True);p.add_argument("--raw-base",required=True)
    p.add_argument("--report",type=Path,required=True)
    p.add_argument("--max-mib",type=float,default=425)
    p.add_argument("--preserved-mib",type=float,default=23)
    a=p.parse_args()
    full,light=a.full.resolve(),a.light.resolve()
    if not full.is_dir() or light.exists() or full in light.parents or light in full.parents:
        raise ValueError("Full source and a new independent output directory required")
    if not a.full_url.startswith("https://gezhuang0717.github.io/") or not a.full_url.endswith("/"):
        raise ValueError("Use the existing complete GitHub Pages website")
    if not re.fullmatch(r"https://raw\.githubusercontent\.com/gezhuang0717/[^/]+/[0-9a-f]{40}/static/data/examples/nudat3/",a.raw_base):
        raise ValueError("Examples must be pinned to an immutable Git commit")
    light.mkdir()
    original={}; final={}; offloaded={}; counts=Counter(); totals=Counter()
    for f in sorted(full.rglob("*")):
        if f.is_symlink(): raise ValueError("Unexpected symlink "+str(f))
        if not f.is_file(): continue
        rel=f.relative_to(full).as_posix()
        b=f.read_bytes(); original[rel]=hashlib.sha256(b).hexdigest()
        totals["full"]+=len(b)
        target=light/rel
        reason=None
        if rel.startswith("react/"):
            reason="React alternative"
            out=redirect(a.full_url+"react/") if rel=="react/index.html" else None
        elif DETAIL.fullmatch(rel):
            reason="Facility detail (atlas stays local)"
            out=redirect(a.full_url+quote(rel[:-len("index.html")],safe="/"))
        elif EXAMPLE.fullmatch(rel):
            reason="Optional NuDat CSV"
            out=None
        else:
            out=b
            if rel.endswith(".html") and b"data-nc-example-base=" in b:
                out=b.replace(b"data-nc-example-base=",('data-nc-example-remote-base="'+a.raw_base+'" data-nc-example-base=').encode())
        if out is not None:
            target.parent.mkdir(parents=True,exist_ok=True)
            target.write_bytes(out)
            final[rel]=hashlib.sha256(out).hexdigest()
            totals["light"]+=len(out)
            totals["light_4k"]+=((len(out)+4095)//4096)*4096
        if reason:
            counts[reason]+=1;totals[reason]+=len(b)-(len(out) if out is not None else 0)
            offloaded[rel]={"sha256":original[rel],"bytes":len(b),"reason":reason,
                            "replacement_sha256":final.get(rel)}
    if "react/index.html" not in final:
        raise ValueError("Full React build missing: no valid alternate-site target")
    for lang in LANGS:
        for page in ("",)+MENU:
            rel=lang+(page+"/" if page else "")+"index.html"
            if rel not in final: raise ValueError("Missing navigation destination "+rel)
            b=(light/rel).read_bytes()
            if len(b)<1000 or b"<title" not in b.lower() or b"Full resource on GitHub" in b:
                raise ValueError("Empty or offloaded primary page "+rel)
    core=("data/ame2026.json","data/nubase2026.json","data/ame2026-mass-full.txt",
          "data/ame2026-mass-rounded.txt","data/ame2026-reactions.json","data/nuclear-states2026.json",
          "data/massmodels-index.json","data/facilities.json","data/facilities.geojson",
          "data/examples/measured-masses/116Sn_ME.csv","data/examples/nudat3/catalogue.csv",
          "constants/index.html","js/nuclide-chart.js")
    for rel in core:
        if final.get(rel)!=original.get(rel) or rel not in final:
            raise ValueError("Core scientific resource missing or changed: "+rel)
    # Every unchanged non-NuDat catalogue entry, including JYFLTRAP and state
    # examples, remains present and byte-identical.
    catalogue=light/"data/examples/nudat3/catalogue.csv"
    with catalogue.open(encoding="utf-8-sig",newline="") as f:
        rows=list(csv.DictReader(f))
    for row in rows:
        rel="data/examples/nudat3/"+row["filename"]
        if rel not in original: raise ValueError("Invalid catalogue reference "+rel)
        if not EXAMPLE.fullmatch(rel) and final.get(rel)!=original[rel]:
            raise ValueError("Local experimental example missing "+rel)
        if EXAMPLE.fullmatch(rel) and rel not in offloaded:
            raise ValueError("Optional remote example not inventoried "+rel)
    if not counts["Facility detail (atlas stays local)"] or not counts["Optional NuDat CSV"]:
        raise ValueError("Expected offload classes not found")
    report={"schema":1,"full_url":a.full_url,"raw_example_base":a.raw_base,
            "full_files":len(original),"light_files":len(final),"logical_bytes":dict(totals),
            "offload_counts":dict(counts),"offloaded":offloaded,
            "preserved_existing_mib_assumption":a.preserved_mib,
            "estimated_total_mib_4k":totals["light_4k"]/MIB+a.preserved_mib,
            "navigation_pages":len(LANGS)*(len(MENU)+1),
            "note":"4 KiB rounding is an allocation scenario, not measured JYU quota. Old full-release files must be separately reconciled before installation."}
    a.report.parent.mkdir(parents=True,exist_ok=True)
    a.report.write_text(json.dumps(report,indent=2,sort_keys=True)+"\n")
    print(json.dumps({k:v for k,v in report.items() if k!="offloaded"},indent=2),flush=True)
    if totals["light"]/MIB>a.max_mib or report["estimated_total_mib_4k"]>480:
        raise ValueError("Quota gate failed: do not publish or install candidate")
    print("PASS lightweight budget and 72 local navigation destinations",flush=True)

if __name__=="__main__":
    main()
