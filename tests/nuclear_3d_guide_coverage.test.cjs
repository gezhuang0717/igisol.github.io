const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const core = require('../static/js/nuclear-3d-core.js');

const read = name => fs.readFileSync(path.join(__dirname, '../static/data/examples/nudat3', name), 'utf8');
const guides = JSON.parse(read('example-guides.json'));
const presets = JSON.parse(read('scientific-presets.json')).presets;
const ui = fs.readFileSync(path.join(__dirname, '../static/js/nuclear-3d-ui.js'), 'utf8');
// Include recipes inserted by the UI. Checking the JSON catalogue alone misses
// the six paper views and the regional E(2+) examples.
const inline = JSON.parse(ui.match(/\.\.\.data\.presets\.slice\(0,\s*1\),\s*\.\.\.(\[[\s\S]*?\]),\s*\.\.\.data\.presets\.slice\(1\)/)[1]);
const paper = JSON.parse(read('paper-presets.json')).presets;
const scientific = [...presets, ...inline, ...paper];

function menuIDs(name) {
  const match = ui.match(new RegExp('^const ' + name + '\\s*=\\s*\\[([\\s\\S]*?)\\];', 'm'));
  assert.ok(match, name);
  return [...match[1].matchAll(/\[\s*['"]([\w-]+)['"]\s*,/g)].map(m => m[1]);
}

test('every selectable scientific example, visual recipe and mode has a matching EN/ZH hint', () => {
  for (const [type, ids] of Object.entries({
    scientific: scientific.map(p => p.id), visual: menuIDs('examples'), modes: menuIDs('modes')
  })) {
    assert.equal(new Set(ids).size, ids.length, 'duplicate ' + type + ' ID');
    assert.deepEqual(ids.sort(), Object.keys(guides[type]).sort(), type);
    for (const id of ids) {
      for (const lang of ['en', 'zh']) assert.ok(guides[type][id].hint[lang]?.trim(), id + ' ' + lang);
    }
  }
});

test('each scientific guide agrees with its source and active settings', () => {
  for (const p of scientific) {
    const guide = guides.scientific[p.id];
    assert.equal(guide.source, p.file, p.id);
    for (const key of ['target', 'N', 'Z', 'mode', 'parity', 'palette', 'unit']) {
      assert.deepEqual(guide.settings[key], p[key], p.id + ' ' + key);
    }
  }
});

const tables = new Map();
for (const p of [...inline, ...paper]) test('target and bilingual readout for ' + p.id, () => {
  if (!tables.has(p.file)) tables.set(p.file, core.readTable(read(p.file)));
  const {header, rows} = tables.get(p.file);
  const hits = rows.filter(r => r[header.indexOf('nuclide')] === p.target);
  assert.equal(hits.length, 1);
  const row = Object.fromEntries(header.map((k, i) => [k, hits[0][i]]));
  assert.equal(row.unit, p.unit);
  for (const key of ['N', 'Z']) {
    assert.ok(+row[key] >= p[key][0] && +row[key] <= p[key][1]);
    if (p.parity === 'ee') assert.equal(+row[key] % 2, 0);
  }
  for (const lang of ['en', 'zh']) {
    const {hint, caution} = guides.scientific[p.id];
    const text = hint[lang].replaceAll('−', '-');
    assert.ok(text.includes(p.target) && text.includes(p.unit));
    assert.ok(caution[lang]?.trim());
    assert.ok(row.value && text.includes(String(Number(row.value))), p.id + ' ' + lang);
    if (p.id.startsWith('region_e2_')) {
      assert.ok(row.sigma && text.includes('± ' + Number(row.sigma)));
      for (const step of [-2, 2]) {
        const neighbor = rows.find(r => +r[header.indexOf('N')] === +row.N + step && r[header.indexOf('Z')] === row.Z);
        assert.ok(neighbor && text.includes(neighbor[header.indexOf('nuclide')]));
        assert.ok(text.includes(String(Number(neighbor[header.indexOf('value')]))));
      }
    }
    if (p.id === 'paper_view_6') assert.ok(text.includes(row.N_plot));
  }
});
