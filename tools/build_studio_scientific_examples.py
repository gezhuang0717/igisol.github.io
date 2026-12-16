#!/usr/bin/env python3
"""Regenerate scientific teaching CSV/TXT tables from exact source blobs."""
import argparse,csv,io,json,re,hashlib
from pathlib import Path
from decimal import Decimal
ROOT=Path(__file__).resolve().parents[1]
FOLDER=Path("static/data/examples/nudat3")
HEADER=["Z","N","A","nuclide","state","value","sigma","unit","value_raw","sigma_raw","source_line","source_state_index","half_life_raw","half_life_unit","spin_parity","assignment_status","reference","measurement_id","source_kind"]
SYMBOLS="n H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og".split()
FACTORS={"ys":1e-24,"zs":1e-21,"as":1e-18,"fs":1e-15,"ps":1e-12,"ns":1e-9,"us":0.000001,"ms":0.001,"s":1,"m":60,"h":3600,"d":86400,"y":31556926.08,"ky":31556926080,"My":31556926080000,"Gy":31556926080000000,"Ty":31556926080000000000,"Py":3.155692608e+22,"Ey":3.155692608e+25,"Zy":3.155692608e+28,"Yy":3.155692608e+31}
SOURCES=["tools/data/ame2026/rct1_1.mas26","tools/data/ame2026/nubase_1.mas26","static/data/research-cache/nuclear-properties-compact.json"]
def num(raw):
    s=str(raw or "").strip()
    return s.removesuffix("#").replace("#",".") if re.fullmatch(r"[+-]?(?:\d+(?:[.#]\d*)?|[.#]\d+)",s) else ""
def plain(x):
    if x is None:return ""
    t=format(Decimal(str(x)),"f")
    if "." in t:t=t.rstrip("0").rstrip(".")
    return "0" if t in ("","-0") else t
def row(**kw):return [str(kw.get(k,"")) for k in HEADER]
def blob(b):return hashlib.sha1(f"blob {len(b)}\0".encode()+b).hexdigest()
def generate(root):
    cfg=json.loads((root/FOLDER/"scientific-presets.json").read_text(encoding="utf-8"))
    for name,info in cfg["inputs"].items():
        if blob((root/name).read_bytes())!=info["git_blob_sha1"]:raise ValueError("Source Git blob mismatch: "+name)
    rct,nub,prop=[root/p for p in SOURCES]
    s2n=[];seen=set()
    for i,l in enumerate(rct.read_text().splitlines(),1):
        if not (l[1:4].strip().isdigit() and l[8:11].strip().isdigit()):continue
        a,z=int(l[1:4]),int(l[8:11]);n=a-z;el=l[5:8].strip();t=l[12:34].split()
        v=num(t[0]) if t else ""
        if not v:continue
        s=num(t[1]);assert len(t)==2 and a>=1 and n>=0 and z>=0 and s and Decimal(s)>=0 and (z,n) not in seen;seen.add((z,n))
        s2n.append(row(Z=z,N=n,A=a,nuclide=f"{a}{el}",state="g",value=v,sigma=s,unit="keV",value_raw=t[0],sigma_raw=t[1],source_line=i,source_state_index=0,reference="AME2026 rct1_1.mas26",measurement_id=f"AME2026-{z}-{n}-s2n",source_kind="AME2026"))
    iso=[]
    for i,l in enumerate(nub.read_text().splitlines(),1):
        if not re.match(r"^\d{3} \d{3}1 ",l) or l[16]!="m":continue
        a,z=int(l[:3]),int(l[4:7]);n=a-z;el=re.sub(r"^\d+","",l[11:16].strip())
        v0,s0=l[42:54].strip(),l[54:65].strip();v,s=num(v0),num(s0)
        life,unit=l[69:78].strip(),l[78:80].strip();lv=num(life)
        if not v or Decimal(v)<0 or not lv or "#" in life or unit not in FACTORS or float(lv)*FACTORS[unit]<1e-7:continue
        origin,order=l[65:67].strip(),l[67:69].strip()
        status="; ".join(filter(None,["source label m; index 1",f"excitation origin {origin}" if origin else "",f"ordering flag {order}" if order else ""]))
        iso.append(row(Z=z,N=n,A=a,nuclide=f"{a}{el}",state="m",value=v,sigma=s,unit="keV",value_raw=v0,sigma_raw=s0,source_line=i,source_state_index=1,half_life_raw=life,half_life_unit=unit,spin_parity=l[88:102].strip(),assignment_status=status,reference="https://doi.org/10.1088/1674-1137/aebced",measurement_id=f"NUBASE2026-{z}-{n}-1",source_kind="NUBASE2026"))
    p=json.loads(prop.read_text(encoding="utf-8"),parse_float=Decimal);c={x:i for i,x in enumerate(p["columns"])}
    def properties(val,sig,unit,kind):
        out=[]
        for i,r in enumerate(p["rows"],1):
            if r[c["kind"]]!="g" or r[c[val]] is None:continue
            z,a=r[c["Z"]],r[c["A"]];n=a-z;v,s=plain(r[c[val]]),plain(r[c[sig]]);spin=r[c["Jpi"]] or ""
            out.append(row(Z=z,N=n,A=a,nuclide=f"{a}{SYMBOLS[z]}",state="g",value=v,sigma=s,unit=unit,value_raw=v,sigma_raw=s,source_line=i,source_state_index=0,spin_parity=spin,assignment_status="source ground-state label"+("; Jpi "+spin if spin else ""),reference="IAEA LiveChart compact snapshot 2026-10-23",measurement_id=f"LiveChart-{kind}-{i}",source_kind="LiveChart snapshot"))
        return out
    return {"AME2026_S2n_scientific_example.csv":s2n,"NUBASE2026_first_long_lived_isomer.csv":iso,"LiveChart_ground_state_magnetic_moment.csv":properties("mu_muN","sigma_mu_muN","μN","mu"),"LiveChart_ground_state_charge_radius.csv":properties("r_fm","sigma_r_fm","fm","radius")}
def main():
    ap=argparse.ArgumentParser();ap.add_argument("--root",type=Path,default=ROOT);ap.add_argument("--output",type=Path);ap.add_argument("--check",action="store_true");a=ap.parse_args()
    output=a.output or a.root/FOLDER
    for name,rows in generate(a.root).items():
        for ext,sep in [(".csv",","),(".txt","\t")]:
            p=output/(Path(name).stem+ext);o=io.StringIO(newline="");csv.writer(o,delimiter=sep,lineterminator="\n").writerows([HEADER,*rows]);b=o.getvalue().encode("utf-8")
            if a.check:
                if p.read_bytes()!=b:raise ValueError("Byte mismatch "+str(p))
            else:output.mkdir(parents=True,exist_ok=True);p.write_bytes(b)
            print(p.name,len(rows),hashlib.sha256(b).hexdigest())
if __name__=="__main__":main()
