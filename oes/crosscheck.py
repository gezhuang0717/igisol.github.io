"""Cross-check the JS engine against the V4.3 equations at every eligible AME2026 anchor."""
import csv,math,subprocess
from pathlib import Path
src=Path('V4_3_full/data/mass_1.mas26')
m={(int(l[9:14]),int(l[4:9])):(float(l[28:42]),float(l[42:54])) for l in src.read_text(encoding='latin1').splitlines()[36:] if '#' not in l[28:54]}
program="""
const P=require('./static/js/physics'),S=require('./static/js/mass-surface');
const m=new Map(require('./static/data/ame2026.json').rows.filter(r=>!r[5]).map(([z,a,el,v,e])=>[z+','+(a-z),P.primitive(z+','+(a-z),v,e)]));
for(const id of m.keys()){
 const [z,n]=id.split(',').map(Number);
 if(z<8)continue;
 for(const k of Object.keys(S.paper)){
   const v=S.evaluatePaper(k,z,n,(Z,N)=>m.get(Z+','+N));
   if(v)console.log([k,z,n,v.v,v.diagonal,v.bound].join(','));
 }
}
"""
rows=csv.reader(subprocess.check_output(['node','-e',program],text=True).splitlines())
actual={(k,int(z),int(n)):list(map(float,vals)) for k,z,n,*vals in rows}
def formula(k,x,get):
    d=lambda i,j=0:(get(i-1,j)-2*get(i,j)+get(i+1,j))*(-1)**(x+i)/2
    r=lambda i,j=0:(get(i-2,j)-get(i,j))-.5*(get(i-3,j)-get(i-1,j)+get(i-1,j)-get(i+1,j))
    o=lambda i,j=0:(-1)**(x+i)*r(i,j)
    a=lambda i:(o(i)+o(i+1))/2
    cd=lambda i:d(i)-(d(i,-1)+d(i,1))/2
    return {'r':r(0),'ro':o(0),'k':r(0)+r(1),'a':a(0),'g':a(2)-a(0),'cd':cd(0),'c':cd(0)-cd(-2),'t':d(2)-d(-2)}[k]
out=[]
for k in 'r ro k a g cd c t'.split():
 for ax in 'np':
  name=f'oes_{k}_{ax}'
  kernel={(i,j):formula(k,0,lambda u,v:int((u,v)==(i,j))) for i in range(-3,5) for j in range(-1,2)}
  errors=[]
  for z,n in m:
   if z<8:continue
   w={(z+j,n+i) if ax=='n' else (z+i,n+j):c for (i,j),c in kernel.items() if c}
   if not w.keys()<=m.keys():continue
   sign=1 if k in ('r','k') else (-1)**(n if ax=='n' else z)
   vals=[sign*math.fsum(c*m[id][0] for id,c in w.items()),math.hypot(*(c*m[id][1] for id,c in w.items())),math.fsum(abs(c)*m[id][1] for id,c in w.items())]
   errors.append([abs(a-b) for a,b in zip(vals,actual.pop((name,z,n)))])
  out.append([name,len(errors),*map(max,zip(*errors))])
assert not actual and max(max(row[2:]) for row in out)<1e-7
with open('coverage.csv','w') as stream:
 writer=csv.writer(stream);writer.writerow(['filter','eligible_Zge8','max_value_difference_keV','max_diag_difference_keV','max_bound_difference_keV']);writer.writerows(out)
print(sum(r[1] for r in out),max(max(row[2:]) for row in out))
