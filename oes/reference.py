"""Python 3.12 mass differences. Coordinates are (Z,N), errors in keV."""
import csv,math
from pathlib import Path
from collections import defaultdict
registry=defaultdict(list)
with Path(__file__).with_name('filters.csv').open(encoding='utf8') as f:
 for r in csv.DictReader(f):
  registry[r['key']].append(r)

def calculate(key,Z,N,masses,cov=None):
 """masses maps (Z,N) to (ME,sigma). cov(i,j) must give keV² including diagonals."""
 if key not in registry:raise KeyError(key)
 weights={}
 for r in registry[key]:
  sign=(-1)**{'Z':Z,'N':N,'none':0}[r['parity']]
  weights[Z+int(r['dZ']),N+int(r['dN'])]=sign*float(r['weight'])
 if any(i not in masses for i in weights):return None
 val=math.fsum(w*masses[i][0] for i,w in weights.items())
 if any(masses[i][1] is None for i in weights):return val,None,None,None
 err=[abs(w)*masses[i][1] for i,w in weights.items()]
 diag=math.hypot(*err)
 full=None if cov is None else math.sqrt(math.fsum(a*b*cov(i,j) for i,a in weights.items() for j,b in weights.items()))
 return val,diag,sum(err),full

if __name__=='__main__':
 import sys
 folder=Path(sys.argv[1] if len(sys.argv)>1 else 'V4_3_full/data')
 m={(int(l[9:14]),int(l[4:9])):(float(l[28:42]),float(l[42:54])) for l in (folder/'mass_1.mas26').read_text(encoding='latin1').splitlines()[36:] if '#' not in l[28:54]}
 rows=list(csv.DictReader((folder/'endpoint.csv').open()))
 assert len(rows)==60
 for r in rows:
  v,d,b,c=calculate('oes_t_n',int(r['Z']),int(r['M']),m,lambda i,j:m[i][1]*m[j][1]*(1 if i==j else .25))
  for x,k in zip((v,d,b),('net','diag','bound')):assert abs(x-float(r[k]))<1e-7
  assert c<=b+1e-8
 print('60 endpoints and synthetic covariance checks passed')
