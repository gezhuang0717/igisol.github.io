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
