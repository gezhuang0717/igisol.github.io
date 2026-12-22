#!/usr/bin/env python3
"""Verify primary evaluated Studio inputs against immutable original AME/NUBASE files."""
import csv, hashlib, json, math, sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
FOLDER=ROOT/"static/data/examples/nudat3"
sys.path.insert(0,str(ROOT/"tools"))
from import_ame2026 import parse_mass_2026,parse_reaction_2026
from make_state_catalogue import UNITS

def blob(p):
    b=p.read_bytes()
    return hashlib.sha1(f"blob {len(b)}\0".encode()+b).hexdigest()

def read(p,delimiter=","):
    with p.open(encoding="utf-8",newline="") as f:return list(csv.DictReader(f,delimiter=delimiter))

def token(s):
    s=str(s).strip()
    if not s or s in ("*","?"):return None
    return float(s[:-1] if s.endswith("#") else s.replace("#","."))

def close(a,b):
    if a is None or b is None:return a is b
    return math.isclose(a,b,rel_tol=1e-11,abs_tol=1e-8)

def check():
    m=json.loads((FOLDER/"primary-evaluated-manifest.json").read_text())
    source=ROOT/"tools/data/ame2026"
    for name,sha in m["source_blobs"].items():assert blob(source/name)==sha,name
    parsed={"mass_1.mas26":parse_mass_2026((source/"mass_1.mas26").read_text()),"rct1_1.mas26":parse_reaction_2026((source/"rct1_1.mas26").read_text(),"rct1"),"rct2_1.mas26":parse_reaction_2026((source/"rct2_1.mas26").read_text(),"rct2")}
    nub=(source/"nubase_1.mas26").read_text().splitlines()
    total=0
    for t in m["tables"]:
        path=FOLDER/t["file"];txt=path.with_suffix(".txt")
        assert blob(path)==t["git_blob_sha1"] and blob(txt)==t["txt_git_blob_sha1"],path
        rows=read(path);assert rows==read(txt,"\t"),path
        assert len(rows)==t["rows"],(path,len(rows),t["rows"])
        seen=set()
        for row in rows:
            z,n,a=map(int,(row["Z"],row["N"],row["A"]));assert z+n==a and row["state"]=="g"
            assert (z,n) not in seen;seen.add((z,n))
            v,s=token(row["value"]),token(row["sigma"])
            assert close(v,token(row["value_raw"])) and close(s,token(row["sigma_raw"])),(path,row["nuclide"])
            k=t["id"];line=int(row["source_line"])
            if k=="half_life":
                l=nub[line-1];assert int(l[:3])==a and int(l[4:7])==z and l[7]=="0"
                raw,unit,err=l[69:78].strip(),l[78:80].strip(),l[81:88].strip()
                assert raw==row["half_life_raw"] and unit==row["half_life_unit"] and err==row["half_life_uncertainty_raw"]
                assert close(v,token(raw)*UNITS[unit]) and ("#" in raw)==("#" in row["value_raw"])
                if s is not None:assert close(s,token(err)*UNITS[unit])
            else:
                file="mass_1.mas26" if k in ("me","BEA","qbm","qec","qbp") else "rct2_1.mas26" if k in ("sn","sp","q4bm","qda","qpa","qna") else "rct1_1.mas26"
                reverse=k in ("qec","qbp","q2ec")
                step=2 if k=="q2ec" else 1
                item=parsed[file][f"{z-step},{n+step}" if reverse else f"{z},{n}"]
                q=item["values"]["q2bm" if k=="q2ec" else "qbm" if reverse else k]
                val=-q["value"] if reverse else q["value"]
                if k=="qbp":val-=2*931494.10372*5.485799090441e-4
                assert close(v,val) and close(s,q["uncertainty"]),(path,row["nuclide"],v,val,s,q)
                assert ("#" in row["value_raw"])==q["value_extrapolated"]
                assert ("#" in row["sigma_raw"])==q["uncertainty_extrapolated"]
                assert line==item["source_lines"][file.split(".")[0].split("_")[0]]
        assert sum(token(r["sigma"]) is not None for r in rows)==t["numeric_sigma"],path
        total+=len(rows)
        print("PASS",path.name,len(rows))
    return total

if __name__=="__main__":
    print("Verified",check(),"evaluated input rows")
