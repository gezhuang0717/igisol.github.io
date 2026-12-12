"""Independent AME2026 four-mass stencil, source guard and full table replay."""
import importlib.util,sys
from pathlib import Path
from decimal import Decimal
ROOT=Path(__file__).resolve().parents[1]
p=ROOT/"tools/build_dvpn_example.py"
spec=importlib.util.spec_from_file_location("dvpn_example",p)
m=importlib.util.module_from_spec(spec);sys.modules[spec.name]=m;spec.loader.exec_module(m)

def test_dvpn_pinned_source_and_affected_rows():
    masses=m.read_ame(ROOT/"tools/data/ame2026/mass.mas26",verify=True)
    assert masses[47,47].raw=="-52399#" and masses[47,47].sigma_raw=="400#"
    new=m.override(masses,47,47,"-53430","100")
    assert masses[47,47].raw=="-52399#"
    a=m.derive(masses,47,47);b=m.derive(new,47,47)
    assert a["value"]==Decimal("1559.086")
    assert b["value"]==Decimal("2590.086")
    assert abs(float(a["sigma"])-566.9980311676576)<1e-9
    assert abs(float(b["sigma"])-414.10960789143735)<1e-9
    assert b["value_flag"] and b["sigma_flag"]
    old,updated=m.generate(masses,new)
    changed=[x["nuclide"] for x,y in zip(old,updated) if (x["value"],x["sigma"])!=(y["value"],y["sigma"])]
    assert changed==["94Ag"]
    for name,rows in zip((m.BASE_FILE,m.UPDATE_FILE),(old,updated)):
        for ext in (".csv",".txt"):
            m.check(ROOT/"static/data/examples/nudat3"/Path(name).with_suffix(ext),rows)

def test_four_parity_stencils_and_cancellation():
    for z,n in [(46,46),(46,47),(47,46),(47,47)]:
        s=m.stencil(z,n)
        assert sum(c for _,c in s)==0
        assert sum(k[0]*c for k,c in s)==0
        assert sum(k[1]*c for k,c in s)==0
        assert abs(s[0][1])==Decimal(1)/((1 if z%2 else 2)*(1 if n%2 else 2))
