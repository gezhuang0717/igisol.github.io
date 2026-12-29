const assert = require('node:assert/strict');
const P = require('../static/js/periodic-table-core.js');
const m = P.createModel(require('../static/data/periodic-table.json'));
assert.equal(m.elements.length, 118);
let maps = 0, layouts = 0;
for (const key of P.NUMERIC) for (const log of [false,true]) {
  const ref = P.heatScale(m, key, 'eV', log);
  for (const [palette,ramp] of Object.entries(P.PALETTES)) {
    const scale = P.heatScale(m, key, 'eV', log, palette);
    assert.deepEqual([scale.min,scale.max,scale.log],[ref.min,ref.max,ref.log]);
    const legend = P.legendItems(m,'heat','en',{heatKey:key,scale});
    assert.deepEqual(legend.bar.ramp,ramp);
    const rows = P.csvRows(m,'en',{colour:{scheme:'heat',key,scale}});
    for (const [i,e] of m.elements.entries()) {
      const v = P.value(m,e,key,'eV');
      const style = P.cellStyle(m,e,'heat',{key,scale});
      assert.equal(style.missing,v===null);
      assert.equal(style.background,rows[i+1].at(-1));
      if (palette==='Viridis') assert.equal(scale.color(v),ref.color(v));
    }
    assert.equal(scale.color(scale.min),ramp[0]);
    assert.equal(scale.color(scale.max),ramp.at(-1));
    maps++;
  }
}
for (const lang of ['en','zh','fi','de','ja','fr']) for (const e of m.elements) {
  for (const c of [24,36,48,54,80]) for (const textScale of [.5,1,2]) for (const key of ['',...P.NUMERIC]) {
    const L = P.cellLayout(c,{sym:e.sym,z:e.z,name:key ? P.displayName(e,lang) : '',value:key ? P.cellText(m,e,key,lang,'eV') : '',textScale});
    const boxes = [L.z,L.sym,L.name,L.val].filter(Boolean);
    for (const [i,a] of boxes.entries()) {
      assert(a.x>=-1e-6 && a.y>=-1e-6 && a.x+a.w<=c+.0001 && a.y+a.h<=c+.0001);
      for (const b of boxes.slice(i+1)) assert(a.y+a.h<=b.y+.0001 || a.x+a.w<=b.x+.0001 || b.x+b.w<=a.x+.0001, JSON.stringify([e.sym,c,textScale,key,a,b]));
    }
    layouts++;
  }
}
console.log({maps,layouts});
