const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const P = require('../static/js/ame-display-precision.js');
const full={me:['-57147.859','240.010'],bea:['8251.623','2.400'],direction:'B-',beta:['-19897#','466#'],atom:['99','938649.252','257.661']};
const rounded={me:['-57150','240'],bea:['8251.6','2.4'],direction:'B+',beta:['7030','240'],atom:['99','938650','260']};
test('100Sn raw strings and exact decimal conversions',()=>{
  assert.equal(P.format(P.pair(full,'me')),'-57147.859 ± 240.010');
  assert.equal(P.format(P.pair(rounded,'me')),'-57150 ± 240');
  assert.deepEqual(P.pair(full,'bea',-3),['8.251623','0.002400']);
  assert.deepEqual(P.pair(rounded,'bea',-3),['8.2516','0.0024']);
  assert.deepEqual(P.pair(full,'atomic'),['99.938649252','0.000257661']);
  assert.deepEqual(P.pair(rounded,'atomic'),['99.938650','0.000260']);
});
test('distinct beta channels, flags and missing values',()=>{
  assert.equal(P.pair(full,'qec'),null); assert.equal(P.pair(rounded,'qbm'),null);
  assert.deepEqual(P.pair(rounded,'qec'),['7030','240']);
  assert.equal(P.shift('37250#',-3),'37.250#');
  assert.equal(P.shift('12#34',-3),'0.01234#');
  assert.equal(P.shift('a',-3),'a'); assert.equal(P.shift('*',-3),'*');
  assert.equal(P.pair(rounded,'sn'),null);
  assert.equal(P.matches(full,[50,50,'Sn',-57147.859,240.01,0,0,0,0,0,0,[],0,0]),true);
  assert.equal(P.matches(full,[50,50,'Sn',-57150,240,0]),false);
});
test('whole official source tables, identity and 100Sn regression',()=>{
  const dir=path.join(__dirname,'../static/data');
  const t=P.paired(fs.readFileSync(path.join(dir,'ame2026-mass-full.txt'),'utf8'),fs.readFileSync(path.join(dir,'ame2026-mass-rounded.txt'),'utf8'));
  assert.equal(t.full.size,3723); assert.equal(t.rounded.size,3723);
  assert.deepEqual(t.full.get('50,50').me,full.me); assert.deepEqual(t.rounded.get('50,50').me,rounded.me);
  for(const [key,r] of t.full){assert.equal(t.rounded.get(key).element,r.element);assert.ok(P.pair(r,'atomic'));assert.ok(P.pair(t.rounded.get(key),'atomic'));}
});
