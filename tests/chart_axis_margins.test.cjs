const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const CP=require('../static/js/chain-plot.js');
const {rows}=require('../static/data/nubase2026.json');
const source=fs.readFileSync(require.resolve('../static/js/nuclide-chart.js'),'utf8');
const context={CP};
vm.runInNewContext(source.slice(source.indexOf('  function fittedChartView('),source.indexOf('  function fit()')),context);
for (const [w,h] of [[266,165],[336,208],[844,304],[1259,599]]) {
  test('Fit keeps cells clear of N/Z labels at '+w+' x '+h,()=>{
    for(const gate of [CP.coordinateGate(false,{}),CP.coordinateGate(true,{zMin:0,zMax:14,nMin:0,nMax:18})]){
      const {x,y,s}=context.fittedChartView(gate,rows,w,h,true);
      for(const [z,n] of rows){
        if(!CP.inCoordinateGate(gate,z,n))continue;
        assert.ok(x+n*s>=45 && x+(n+1)*s<=w-8);
        assert.ok(y+z*s>=30 && y+(z+1)*s<=h-8);
      }
    }
  });
}
