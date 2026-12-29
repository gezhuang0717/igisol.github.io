const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../static/js/periodic-table-core.js');
const model = P.createModel(require('../static/data/periodic-table.json'));
test('Heatmap ramp, cell, exported colour and legend agree for all properties', () => {
  const ramp = ['#111111', '#959595', '#fafafa'];
  for (const key of P.NUMERIC) {
    for (const log of [false, true]) {
      const scale = P.heatScale(model, key, 'eV', log, ramp);
      const opts = {key, heatKey:key, scale, unit:'eV'};
      assert.deepEqual(P.legendItems(model,'heat','en',opts).bar.ramp,ramp);
      assert.equal(scale.log,log && scale.min > 0);
      assert.equal(scale.color(scale.min),ramp[0]);
      assert.equal(scale.color(scale.max),ramp.at(-1));
      for (const el of model.elements) {
        const c = P.cellStyle(model,el,'heat',opts);
        assert.equal(c.background,P.colourInfo(model,el,'heat','en',opts)[1]);
        assert.equal(c.missing,P.value(model,el,key,'eV') === null);
      }
    }
  }
  assert.equal(P.rampColor(0),P.RAMP[0]);
  assert.equal(P.parseNuclide(model,'158Pm').element.sym,'Pm');
});
test('Periodic table finds the element while preserving a chart state', () => {
  for (const q of ['158Pm','158pm','Pm-158','¹⁵⁸Pm','158Pm[g]']) assert.deepEqual(P.search(model,q),['Pm']);
  for (const e of model.elements) {
    const A = 2*e.z + 1;
    assert.equal(P.searchIsotope(model, A+e.sym.toLowerCase()).symbol,e.sym);
  }
  assert.equal(P.search(model,'61')[0],'Pm');
  assert.equal(P.search(model,'iron')[0],'Fe');
  assert.equal(P.searchIsotope(model,'99mTc').state,'m');
  assert.equal(P.searchIsotope(model,'99Tc[m]').state,'m');
  assert.equal(P.searchIsotope(model,'178m2Hf').state,'n');
  assert.equal(P.searchIsotope(model,'158Xx'),null);
});
test('Isotope input keeps the chosen mass and rejects impossible or missing symbols', () => {
  for (const q of ['158Pm','Pm-158','Pm‑158','158PM','¹⁵⁸Pm']) {
    assert.deepEqual(P.searchIsotope(model,q),{name:'158Pm',symbol:'Pm',state:''});
  }
  assert.deepEqual(P.searchIsotope(model,'158Pm[g]'),{name:'158Pm',symbol:'Pm',state:'g'});
  assert.equal(P.searchIsotope(model,'1Pm'),null);
  assert.equal(P.searchIsotope(model,'158'),null);
});
