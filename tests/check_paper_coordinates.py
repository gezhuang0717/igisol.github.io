"""Check the six paper views against the AME2026 mass table, in keV."""
import csv, math, sys
from pathlib import Path
base=Path(sys.argv[1]) if len(sys.argv)>1 else Path('static/data/examples/nudat3')
def rows(name):
    with (base/name).open(encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))
mass={(int(r['Z']),int(r['N'])):(float(r['value']),float(r['sigma'])) for r in rows('AME2026_ground_state_mass_excess.csv') if '#' not in r['value_raw']+r['sigma_raw']}
for i in range(1,7):
    table=rows(f'Paper_view_{i}.csv')
    seen=set()
    errors=[0.0]*3
    for r in table:
        z,n=int(r['Z']),int(r['N'])
        x=float(r['N_plot'])
        assert x==n+(.5 if i==6 else 0) and (z,n) not in seen and int(r['A'])==z+n
        seen.add((z,n))
        weights=[-.5,1,0,-1,.5] if i!=6 else [-.5,.5,1,-1,-.5,.5]
        terms=[(w,*mass[z,n-3+j]) for j,w in enumerate(weights) if w]
        y=math.fsum(w*m for w,m,s in terms)
        if i!=6: y*=(-1)**n
        sigma=math.sqrt(sum((w*s)**2 for w,m,s in terms))
        if i==6:
            def gap(k):return mass[z,k-2][0]-2*mass[z,k][0]+mass[z,k+2][0]
            assert abs(y-(gap(n)-gap(n-1))/2)<1e-7
        value=y
        if i==2:value-=float(r['LD9_keV'])
        if i==3:value-=float(r['AME20_keV'])
        if i==5:value=100*(float(r['AMDC_keV'])/sigma-1)
        errors=[max(old,abs(a-float(r[k]))) for old,a,k in zip(errors,[y,sigma,value],['AME26_keV','diag_keV','value'])]
    bounds=(min(n for z,n in seen),max(n for z,n in seen),min(z for z,n in seen),max(z for z,n in seen))
    assert (len(seen),*bounds)==[(2151,6,158,8,108),(2136,11,158,8,108),(1992,6,156,8,102),(326,68,96,44,60),(425,9,152,8,102),(130,86,96,54,66)][i-1]
    assert max(errors)<1e-6, (i,errors)
    if i==6:
        assert all(abs(float(r['value']))<=520 for r in table)
        assert all(abs(float(r['value']))+float(r['diag_keV'])<=350 for r in table if int(r['Z']) in (56,62))
    print(i,len(seen),bounds,errors)
