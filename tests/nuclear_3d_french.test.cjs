'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');

test('French base vocabulary follows the chart dictionary and preserves placeholders',()=>{
 const template=read('layouts/_shortcodes/nuclide-chart.html');
 const parse=block=>Object.fromEntries([...block.matchAll(/"([a-z0-9_]+)"\s+("(?:[^"\\]|\\.)*")/gi)].map(m=>[m[1],JSON.parse(m[2])]));
 const en=parse(template.split('$en := dict')[1].split('-}}')[0]);
 const fr=parse(template.split('"fr" (merge $en (dict')[1].split('-}}')[0]);
 assert.ok(Object.keys(en).length>=69);
 assert.deepEqual(Object.keys(fr).sort(),Object.keys(en).sort());
 for(const key in en){
  const tokens=s=>(s.match(/\{[a-z_0-9]+\}/gi)||[]).sort();
  assert.ok(fr[key].trim());
  assert.deepEqual(tokens(fr[key]),tokens(en[key]),key);
 }
 assert.equal(fr.m_me,'Excès de masse');
});
test('Optional chart labels have the same keys in English and French',()=>{
 const text=read('data/nuclide_chart_labels.yaml');
 const keys=lang=>[...text.split('\n'+lang+':\n')[1].split(/\n\w+:\n/)[0].matchAll(/^  (\w+):/gm)].map(m=>m[1]).sort();
 assert.ok(keys('en').length>100);
 assert.deepEqual(keys('fr'),keys('en'));
});
