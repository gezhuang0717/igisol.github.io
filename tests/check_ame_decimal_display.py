"""Run from repository root with Python 3 and Node.js."""
import json
import subprocess
from decimal import Decimal, ROUND_HALF_UP, getcontext

getcontext().prec = 60
getcontext().rounding = ROUND_HALF_UP
cases = []
for k in range(-19, 13):
    for m in ['1.45','2.55','9.94','9.95','9.99','1.00']:
        s = Decimal(m).scaleb(k)
        sigma = s.quantize(Decimal(1).scaleb(s.adjusted()-1))
        step = Decimal(1).scaleb(sigma.adjusted()-1)
        for x in ['0','-0.00001','1.005','-1.005','1250','-1250','84566.973644']:
            v = Decimal(x).quantize(step)
            cases.append([float(x), float(s), [format(v or abs(v),'f'),format(sigma.quantize(step),'f')]])
subprocess.run(['node','-e',"""
const a=require('./static/js/ame-display-precision.js'), eq=require('node:assert/strict').deepEqual;
for(const [v,s,want] of JSON.parse(require('fs').readFileSync(0,'utf8')))
  eq(a.derivedDisplayPair(v,s),want);
eq(a.format([0,0]),'0 ± 0');
eq(a.format([0,'']),'0 ± ?');
eq(a.format(['*',0]),'—');
eq(a.formatDisplayPair(['1#200','0#030'],'?',{notation:'parentheses'}),'1.200#(30#)');
for (const s of [null,NaN,0,-1,Infinity]) eq(a.derivedDisplayPair(1,s),null);
"""],input=json.dumps(cases),text=True,check=True)
print(len(cases), 'decimal comparisons passed')
