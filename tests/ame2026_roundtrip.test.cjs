const {test}=require('node:test');
const assert=require('node:assert/strict');
const {formatDisplayPair}=require('../static/js/ame-display-precision.js');
const {records}=require('../static/data/ame2026-reactions.json');
const {states}=require('../static/data/nuclear-states2026.json');
test('Every published AME2026 numeric pair survives both uncertainty notations',()=>{
  let checked=0;
  for(const [id,row] of Object.entries(records)){
    for(const [key,r] of Object.entries(row.values)){
      if(key==='BE'||r.value==null||r.uncertainty==null) continue;
      const pair=[r.raw,r.raw_uncertainty], context=id+' '+key+' '+pair;
      const plus=formatDisplayPair(pair,'?',{notation:'plusminus'});
      const par=formatDisplayPair(pair,'?',{notation:'parentheses'});
      const [v,s]=plus.split(' ± ');
      assert.equal(Number(v.replace('#','')),r.value,context);
      assert.equal(Number(s.replace('#','')),r.uncertainty,context);
      const m=/^([+-]?\d+(?:\.\d+)?)(#?)\((\d+)(#?)\)$/.exec(par);
      assert.ok(m,context);
      assert.equal(Number(m[1]),r.value,context);
      const places=(m[1].split('.')[1]||'').length;
      assert.equal(Number(m[3]+'e-'+places),r.uncertainty,context);
      assert.equal(!!m[2],r.value_extrapolated,context);
      assert.equal(!!m[4],r.uncertainty_extrapolated,context);
      checked++;
    }
  }
  assert.ok(checked===51403);
  console.log(checked,'published value and uncertainty pairs');
});
test('NUBASE2026 reference shards cover exactly the current catalogue and cited pages',()=>{
  const idx=require('../static/data/nuclear-references2026/index.json');
  const ids=new Map(states.map(r=>[r.id,r]));
  let n=0, unresolved=0;
  for(const f of idx.shards){
    const shard=require('../static/data/nuclear-references2026/'+f.path);
    for(const [id,state] of Object.entries(shard.states)){
      const r=ids.get(id);
      assert.ok(r,id);
      assert.equal(state[0].split('[')[0],r.A+r.element);
      ids.delete(id);
      for(const [,,printed,key,bp,p] of state[5]){
        assert.ok(printed && +p>=1 && +p<=206);
        if(key){
          assert.equal(shard.bibliography[key][0],bp,key);
          assert.ok(+bp>=1 && +bp<=434);
        } else unresolved++;
        n++;
      }
      for(const [,,page] of state[6])assert.ok(+page>=1 && +page<=469);
    }
  }
  assert.equal(ids.size,0);
  assert.equal(n,idx.counts.references);
  assert.ok(unresolved<=5);
});
