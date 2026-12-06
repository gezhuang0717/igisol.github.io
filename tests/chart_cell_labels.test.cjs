const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync('static/js/nuclide-chart.js','utf8');
test('nuclide cells do not print mass-excess or theoretical mass text at any zoom',()=>{const a=src.indexOf('  function draw(c ='),b=src.indexOf('  /* ---------- label boxes:',a);assert.ok(a>=0&&b>a);const draw=src.slice(a,b);assert.doesNotMatch(draw,/meText\(|fillText\(\s*["']th /);assert.match(draw,/sup\(r\[0\] \+ r\[1\]\)/);assert.match(src,/row\(cardT\.ame,/);assert.match(src,/['"]ME_keV['"]/);});
