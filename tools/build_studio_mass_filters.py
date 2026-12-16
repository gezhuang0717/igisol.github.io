#!/usr/bin/env python3
"""Independent Decimal calculation of AME2026 regional mass filters.

Never replace an AME evaluation. Published reaction uncertainties are not
recreated by quadrature. Only AME2026_derived_* files are generated here.
Use the AMDC submatrix for covered masses and independent remaining inputs.
"""
from pathlib import Path
from decimal import Decimal as D, localcontext
from collections import defaultdict
import argparse, csv, hashlib, json, math

if __package__:
    from .build_ame_covariance import read
else:
    from build_ame_covariance import read
INDEX, COV = read()

def code(k):
    return sum(k)*10000+10*k[0]

def model(c,masses):
    covered=sum(code(k) in INDEX for k in c)
    if not covered:
        return "Diagonal primitive covariance; repeated inputs combined"
    extra=any(code(k) not in INDEX and masses[k]["sigma"] for k in c)
    return "AME2026 AMDC covariance" + (" + independent uncovered inputs" if extra else "")

ROOT = Path(__file__).resolve().parents[1]
FOLDER = Path("static/data/examples/nudat3")
MASS = Path("tools/data/ame2026/mass_1.mas26")
HEADER = ["Z","N","A","nuclide","state","value","sigma","unit","value_raw","sigma_raw",
          "source_line","source_state_index","reference","source_kind","quantity","scenario_id",
          "uncertainty_model","input_nuclides","input_coefficients","input_mass_raw",
          "input_sigma_raw","input_source_lines","constant_offset"]
FILTERS = {
    "d2n": [(0,-2,1),(0,0,-2),(0,2,1)],
    "d2p": [(-2,0,1),(0,0,-2),(2,0,1)],
    "D1nS1n": [(0,-1,1),(0,0,-2),(0,1,1)],
    "D1pS1p": [(-1,0,1),(0,0,-2),(1,0,1)],
    "D1nS2n": [(0,-2,-1),(0,-1,1),(0,0,1),(0,1,-1)],
    "D1pS2p": [(-2,0,-1),(-1,0,1),(0,0,1),(1,0,-1)],
    "D2pS2n": [(0,0,-.25),(0,-2,.25),(-2,0,.25),(-2,-2,-.25)],
    "D1pS1n": [(0,0,-1),(0,-1,1),(-1,0,1),(-1,-1,-1)],
    "D1pS2n": [(0,0,-.5),(0,-2,.5),(-1,0,.5),(-1,-2,-.5)],
    "D2pS1n": [(0,0,-.5),(0,-1,.5),(-2,0,.5),(-2,-1,-.5)],
    "Gplus": [(0,-2,1),(0,0,-3),(0,2,3),(0,4,-1)],
    "Gsym": [(0,-4,-.5),(0,-2,2),(0,0,-3),(0,2,2),(0,4,-.5)],
}
def token(s):
    return D(s.rstrip("#") if s.endswith("#") else s.replace("#","."))
def read_masses(path, expected_blob=None):
    raw=Path(path).read_bytes()
    blob=hashlib.sha1(f"blob {len(raw)}\0".encode()+raw).hexdigest()
    if expected_blob and blob!=expected_blob:
        raise ValueError(f"Unverified AME mass input: {blob}")
    masses={}
    for i,line in enumerate(raw.decode("utf-8").splitlines(),1):
        a,z,n=(line[14:19].strip(),line[9:14].strip(),line[4:9].strip())
        if not all(s.isdigit() for s in (a,z,n)):continue
        a,z,n=map(int,(a,z,n))
        if a<1 or a!=z+n:continue
        v,e=line[28:42].strip(),line[42:54].strip()
        if not v or not e or "*" in v+e:continue
        m,s=token(v),token(e)
        if not m.is_finite() or not s.is_finite() or s<0 or (z,n) in masses:
            raise ValueError(f"Invalid AME row {i}")
        masses[z,n]={"label":str(a)+line[20:23].strip(),"value":m,"sigma":s,
                     "raw":v,"sigma_raw":e,"line":i}
    return masses,blob
def coeffs(q,z,n,constants):
    """Return a map of absolute primitive (Z,N) coordinates and offset."""
    c=defaultdict(D)
    offset=D(0)
    def add(a,b,k):
        c[a,b]+=D(str(k))
    def add_vpn(a,b,k):
        dz=1 if a%2 else 2
        dn=1 if b%2 else 2
        w=D(str(k))/D(dz*dn)
        for i,j,s in [(a,b,-1),(a,b-dn,1),(a-dz,b,1),(a-dz,b-dn,-1)]:
            add(i,j,w*s)
    if q=="atomic":
        add(z,n,1/D(str(constants["uKeV"])))
        offset=D(z+n)
    elif q=="BE":
        add(1,0,z);add(0,1,n);add(z,n,-1)
    elif q in ("qecbp","q2bp"):
        add(z,n,1);add(z-2,n+2,-1)
        offset=-D(2 if q=="qecbp" else 4)*D(str(constants["electronU"]))*D(str(constants["uKeV"]))
    elif q in FILTERS:
        for dz,dn,k in FILTERS[q]:add(z+dz,n+dn,k)
    elif q in ("d3n","d3p","d5n","d5p"):
        is_n=q.endswith("n")
        sign=(-1)**(n if is_n else z)
        weights=[D(".5"),D("-1"),D(".5")] if q[1]=="3" else [D("-.125"),D(".5"),D("-.75"),D(".5"),D("-.125")]
        mid=len(weights)//2
        for i,k in enumerate(weights):
            add(z+(0 if is_n else i-mid),n+(i-mid if is_n else 0),sign*k)
    elif q=="wig":
        add_vpn(z,n,1);add_vpn(z,n-2,-.5);add_vpn(z,n+2,-.5)
    else:
        raise ValueError(f"Unsupported filter {q}")
    return {k:v for k,v in sorted(c.items()) if v},offset
def calculate(masses,q,z,n,constants):
    c,offset=coeffs(q,z,n,constants)
    # The existing mass-surface engine requires complete component stencils,
    # including Wigner's component VPN stencils, before cancellation.
    required=set(c)
    if q=="wig":
        for b in (n-2,n,n+2):
            dz=1 if z%2 else 2;dn=1 if b%2 else 2
            required.update(((z,b),(z,b-dn),(z-dz,b),(z-dz,b-dn)))
    if (z,n) not in masses or any(k not in masses for k in required):return None
    with localcontext() as ctx:
        ctx.prec=40
        value=offset+sum((x*masses[k]["value"] for k,x in c.items()),D(0))
        covered={code(k):x for k,x in c.items() if code(k) in INDEX}
        variance=sum(((x*masses[k]["sigma"])**2 for k,x in c.items() if code(k) not in INDEX),D(0))
        variance+=D("0.00093149410372")**2*sum(x*y*D(str(COV(i,j))) for i,x in covered.items() for j,y in covered.items())
        sigma=variance.sqrt()
    return value,sigma,any("#" in masses[k]["raw"] for k in c),any("#" in masses[k]["sigma_raw"] for k in c),c,offset
def rounded(x,unit):
    v=x.quantize(D("0.000000000001" if unit=="u" else "0.000001"))
    return format(v,"f").rstrip("0").rstrip(".") if v and "." in format(v,"f") else str(int(v))
def make_rows(masses,p,constants):
    q,unit=p["quantity"],p["unit"]
    for z in range(p["Z"][0],p["Z"][1]+1):
        for n in range(p["N"][0],p["N"][1]+1):
            a=calculate(masses,q,z,n,constants)
            if a is None:continue
            v,s,vf,sf,c,offset=a
            val,err=rounded(v,unit),rounded(s,unit)
            center=masses[z,n]
            yield dict(zip(HEADER,[z,n,z+n,center["label"],"g",val,err,unit,
                val+("#" if vf else ""),err+("#" if sf else ""),center["line"],0,
                "AME2026 mass_1.mas26","Derived from AME2026 unrounded ground-state masses",
                q,"derived-AME2026-"+q,model(c,masses),
                ";".join(masses[k]["label"] for k in c),";".join(str(x) for x in c.values()),
                ";".join(masses[k]["raw"] for k in c),";".join(masses[k]["sigma_raw"] for k in c),
                ";".join(str(masses[k]["line"]) for k in c),str(offset)]))
def validate_table(path,rows):
    with path.open(encoding="utf-8",newline="") as f:
        reader=csv.DictReader(f,delimiter="\t" if path.suffix==".txt" else ",")
        assert reader.fieldnames==HEADER,path
        old=list(reader)
    assert len(old)==len(rows),(path,len(old),len(rows))
    for a,b in zip(old,rows):
        tol=D("1.1e-12" if b["unit"]=="u" else "1.1e-6")
        for k in HEADER:
            x,y=a[k],str(b[k])
            if k in ("value","sigma","value_raw","sigma_raw"):
                assert ("#" in x)==("#" in y) and abs(token(x)-token(y))<=tol,(path,k,x,y)
            elif k=="input_coefficients":
                xx,yy=list(map(float,x.split(";"))),list(map(float,y.split(";")))
                assert len(xx)==len(yy) and all(math.isclose(i,j,rel_tol=1e-12,abs_tol=1e-15) for i,j in zip(xx,yy)),(path,k,x,y)
            elif k=="constant_offset":
                assert math.isclose(float(x),float(y),rel_tol=1e-13,abs_tol=1e-9),(path,k,x,y)
            else:
                assert x==y,(path,k,x,y)
    return old
def run(root=ROOT,output=None,check=True):
    root=Path(root);folder=root/FOLDER
    manifest=json.loads((folder/"mass-filter-recipes.json").read_text(encoding="utf-8"))
    masses,blob=read_masses(root/MASS,manifest["source_blob_sha1"])
    assert len(masses)==3723
    out=Path(output) if output else folder
    if not check:out.mkdir(parents=True,exist_ok=True)
    total=0;count=0
    for p in manifest["recipes"]:
        if p["kind"]!="derived":continue
        rows=list(make_rows(masses,p,manifest["constants"]))
        assert len(rows)==p["rows"],p["id"]
        target=next(r for r in rows if r["nuclide"]==p["target"])
        tol=1.1e-12 if p["unit"]=="u" else 1.1e-6
        assert abs(float(target["value"])-p["expected"][0])<=tol
        assert abs(float(target["sigma"])-p["expected"][1])<=tol
        assert ["#" in target["value_raw"],"#" in target["sigma_raw"]]==p["flags"]
        for ext,sep in ((".csv",","),(".txt","\t")):
            path=out/Path(p["file"]).with_suffix(ext)
            if check:validate_table(path,rows)
            else:
                with path.open("w",encoding="utf-8",newline="") as f:
                    w=csv.DictWriter(f,fieldnames=HEADER,delimiter=sep,lineterminator="\n")
                    w.writeheader();w.writerows(rows)
        count+=1;total+=len(rows)
        print("PASS" if check else "WROTE",p["quantity"],len(rows))
    print("Validated original AME blob",blob,"; filters",count,"; records",total)
    return count,total
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--root",type=Path,default=ROOT)
    p.add_argument("--output",type=Path)
    p.add_argument("--check",action="store_true",help="Verify existing tables; default")
    p.add_argument("--write",action="store_true",help="Generate derived tables, never official evaluation files")
    a=p.parse_args()
    if a.check and a.write:p.error("choose --check or --write")
    run(a.root,a.output,not a.write)
