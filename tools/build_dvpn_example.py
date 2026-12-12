#!/usr/bin/env python3
"""Reusable parity-adaptive δVpn from neutral atomic ground-state mass excesses.

Inputs: AME2026 unrounded fixed-width file. Never edit evaluated data.
Uncertainty is diagonal primitive covariance unless a complete covariance matrix
is supplied to propagate_covariance(). No cross-scenario significance inferred.
"""
from __future__ import annotations
from dataclasses import dataclass, replace
from decimal import Decimal
from pathlib import Path
import argparse, csv, hashlib, math
from collections import Counter

ROOT=Path(__file__).resolve().parents[1]
AME_SOURCE="https://www.anl.gov/phy/reference/ame-2026-massmas26"
PAPER="https://arxiv.org/abs/2611.34355"
MASS_BLOB="599310803ed9103db03ebd3c133d8b5320ded417"
TARGET=(47,47)
BOUNDS=(38,54,38,64)
BASE_ID="ag94_dvpn_ame2026"
UPDATE_ID="ag94_dvpn_ft2026"
BASE_FILE="AME2026_dVpn_94Ag_region.csv"
UPDATE_FILE="Literature_94Ag_dVpn_ft_2026.csv"

@dataclass(frozen=True)
class Mass:
    Z:int
    N:int
    symbol:str
    raw:str
    sigma_raw:str
    line:int
    source:str=AME_SOURCE
    @property
    def A(self):return self.Z+self.N
    @property
    def label(self):return f"{self.A}{self.symbol}"
    @property
    def value(self):return number(self.raw)
    @property
    def sigma(self):return number(self.sigma_raw)

def number(s):
    s=str(s).strip()
    return Decimal(s[:-1] if s.endswith("#") else s.replace("#","."))

def read_ame(path,verify=False):
    data=Path(path).read_bytes()
    if verify:
        blob=hashlib.sha1(f"blob {len(data)}\0".encode()+data).hexdigest()
        if blob!=MASS_BLOB:raise ValueError("AME source blob mismatch")
    out={}
    for i,line in enumerate(data.decode("utf-8").splitlines(),1):
        a=line[14:19].strip();z=line[9:14].strip();n=line[4:9].strip()
        if not all(x.isdigit() for x in (a,z,n)):continue
        a,z,n=map(int,(a,z,n))
        if a<1 or a!=z+n:continue
        raw,sigma=line[28:42].strip(),line[42:54].strip()
        if not raw or not sigma or "*" in raw+sigma:continue
        mass=Mass(z,n,line[20:23].strip(),raw,sigma,i)
        if not mass.value.is_finite() or not mass.sigma.is_finite() or mass.sigma<0:
            raise ValueError(f"Bad mass row {i}")
        if (z,n) in out:raise ValueError(f"Duplicate coordinate {(z,n)}")
        out[z,n]=mass
    return out

def stencil(z,n):
    dz=1 if z%2 else 2
    dn=1 if n%2 else 2
    c=Decimal(1)/(dz*dn)
    return (((z,n),-c),((z,n-dn),c),((z-dz,n),c),((z-dz,n-dn),-c))

def propagate_covariance(coefficients,covariance):
    """Use a supplied complete symmetric positive-semidefinite covariance (keV²).
    Numpy is only required when a full covariance is explicitly requested.
    """
    import numpy as np
    c=np.asarray(coefficients,dtype=float);C=np.asarray(covariance,dtype=float)
    if C.shape!=(len(c),len(c)) or not np.isfinite(C).all() or not np.allclose(C,C.T,rtol=1e-12,atol=1e-12):
        raise ValueError("Complete finite symmetric covariance required")
    if np.linalg.eigvalsh(C).min() < -max(1.,np.abs(C).max())*1e-12:
        raise ValueError("Covariance is not positive semidefinite")
    return math.sqrt(max(0.,float(c@C@c)))

def derive(masses,z,n):
    stencil_terms=stencil(z,n)
    if any(key not in masses for key,_ in stencil_terms):return None
    terms=[masses[k] for k,_ in stencil_terms]
    coeff=[c for _,c in stencil_terms]
    value=sum((c*m.value for c,m in zip(coeff,terms)),Decimal(0))
    sigma=sum(((c*m.sigma)**2 for c,m in zip(coeff,terms)),Decimal(0)).sqrt()
    return dict(value=value,sigma=sigma,value_flag=any("#" in m.raw for m in terms),
                sigma_flag=any("#" in m.sigma_raw for m in terms),terms=terms,coeff=coeff)

def override(masses,z,n,value,sigma,source=PAPER):
    """Copy-on-write overlay. Supplied value is not a new AME evaluation."""
    v=number(value);s=number(sigma)
    if not v.is_finite() or not s.is_finite() or s<0:raise ValueError("Invalid override")
    out=dict(masses)
    out[z,n]=replace(masses[z,n],raw=str(value),sigma_raw=str(sigma),source=source)
    return out

def fmt(v):
    return format(v.quantize(Decimal("0.000001")),"f").rstrip("0").rstrip(".") or "0" if v!=0 else "0"

def generate(masses,updated,bounds=BOUNDS):
    z0,z1,n0,n1=bounds
    tables=[[],[]]
    for z in range(z0,z1+1):
        for n in range(n0,n1+1):
            a,b=derive(masses,z,n),derive(updated,z,n)
            if a is None or b is None:continue
            base=a["terms"][0]
            for after,d in enumerate((a,b)):
                affected=any(key==TARGET for key,_ in stencil(z,n))
                changed=after and affected
                source_kind=("Derived with literature ft-estimated 94Ag ground-state mass (not directly measured)"
                             if changed else "Derived from AME2026 ground-state masses")
                sid=UPDATE_ID if after else BASE_ID
                flagged=lambda value,flag:fmt(value)+("#" if flag else "")
                tables[after].append(dict(Z=z,N=n,A=z+n,nuclide=base.label,state="g",
                    value=fmt(d["value"]),sigma=fmt(d["sigma"]),unit="keV",
                    value_raw=flagged(d["value"],d["value_flag"]),sigma_raw=flagged(d["sigma"],d["sigma_flag"]),
                    source_line=base.line,source_state_index=0,reference=PAPER if changed else AME_SOURCE,
                    measurement_id=f"{sid}-{z}-{n}",source_kind=source_kind,
                    assignment_status="Ground-state mass filter; parity-adaptive four-point stencil; not a mass or evaluated reaction-table value",
                    quantity="dvpn",scenario_id=sid,evaluated_value=flagged(a["value"],a["value_flag"]),
                    evaluated_value_sigma=flagged(a["sigma"],a["sigma_flag"]),
                    scenario_shift=fmt(d["value"]-a["value"]),input_nuclides=";".join(m.label for m in d["terms"]),
                    input_coefficients=";".join(str(c) for c in d["coeff"]),
                    input_mass_raw=";".join(m.raw for m in d["terms"]),input_sigma_raw=";".join(m.sigma_raw for m in d["terms"]),
                    input_source_lines=";".join(str(m.line) for m in d["terms"]),
                    uncertainty_model="Diagonal primitive covariance only; shared cross-scenario covariance not supplied"))
    return tables

def write(path,rows):
    with Path(path).open("w",encoding="utf-8",newline="") as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]),delimiter="\t" if Path(path).suffix==".txt" else ",",lineterminator="\n")
        w.writeheader();w.writerows(rows)

def check(path,rows):
    with Path(path).open(encoding="utf-8",newline="") as f:
        old=list(csv.DictReader(f,delimiter="\t" if Path(path).suffix==".txt" else ","))
    assert len(old)==len(rows)
    for a,b in zip(old,rows):
        # Decimal numerical equality avoids harmless spelling differences in
        # coefficient strings and round-to-even vs binary last digit.
        assert a.keys()==b.keys()
        for k,v in b.items():
            if k in ("value","sigma","scenario_shift"):
                assert abs(float(a[k])-float(v))<=1.1e-6,(path,k,a[k],v)
            elif k in ("value_raw","sigma_raw","evaluated_value","evaluated_value_sigma"):
                assert ("#" in a[k])==("#" in v) and abs(float(number(a[k]))-float(number(v)))<=1.1e-6
            elif k=="input_coefficients":
                assert list(map(Decimal,a[k].split(";")))==list(map(Decimal,v.split(";")))
            else:
                assert a[k]==str(v),(path,k,a[k],v)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--mass-file",type=Path,default=ROOT/"tools/data/ame2026/mass.mas26")
    p.add_argument("--output",type=Path,default=ROOT/"static/data/examples/nudat3")
    p.add_argument("--check",action="store_true")
    p.add_argument("--mass",default="-53430")
    p.add_argument("--sigma",default="100")
    p.add_argument("--bounds",type=int,nargs=4,default=BOUNDS,metavar=("ZMIN","ZMAX","NMIN","NMAX"))
    a=p.parse_args()
    if a.check and (a.mass!="-53430" or a.sigma!="100" or tuple(a.bounds)!=BOUNDS):
        p.error("--check applies to the pinned default case only")
    m=read_ame(a.mass_file,verify=a.check)
    if not a.check and (a.mass!="-53430" or a.sigma!="100"):
        p.error("Use override() directly for a new explicitly labelled scenario; this preset CLI is reserved for the cited ft estimate")
    new=override(m,*TARGET,a.mass,a.sigma)
    a.output.mkdir(parents=True,exist_ok=True)
    for name,rows in zip((BASE_FILE,UPDATE_FILE),generate(m,new,a.bounds)):
        for ext in (".csv",".txt"):
            path=a.output/Path(name).with_suffix(ext)
            if a.check:check(path,rows)
            else:write(path,rows)
            print("PASS",path.name,len(rows))
if __name__=="__main__":main()
