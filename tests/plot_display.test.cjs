const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const C=require('../static/js/nuclear-3d-core.js');
test('Converted tin chain display preserves flags, missing values and original data',()=>{
 const raw=[15.587969999999999,0.0008900000000000001,'22.948970000000003#','0.24058000000000002','?','',0,'0.1234567890123456'];
 const before=JSON.stringify(raw);
 assert.deepEqual(raw.map(C.chainDisplay),['15.58797','0.00089','22.94897#','0.24058','?','','0','0.1234567890123456']);
 assert.equal(JSON.stringify(raw),before);
});
test('Top view, reciprocal zoom and pointer cancellation',()=>{
 const code=fs.readFileSync(require.resolve('../static/js/trap3d.js'),'utf8');
 const events={},cv={addEventListener:(k,f)=>events[k]=f,setPointerCapture(){}};
 const state={cv,root:cv,q:()=>({}),drag:null,yaw:0,pitch:0,zoom:1};
 vm.runInNewContext(code.slice(code.indexOf('cv.addEventListener("pointerdown"'),code.indexOf('if (a === "png"'))+'});',state);
 events.click({target:{closest:()=>({dataset:{act:'top'}})}});
 assert.equal(state.pitch,Math.PI/2);
 for(let i=0;i<100;i++)for(const deltaY of [-1,1,0])events.wheel({deltaY,preventDefault(){}});
 assert.ok(Math.abs(state.zoom-1)<1e-12);
 const e={pointerId:1,clientX:0,clientY:0};
 for(const end of ['pointercancel','lostpointercapture','pointerup']){
 events.pointerdown(e);events.pointermove({...e,pointerId:2,clientX:100});assert.equal(state.yaw,0);
 events[end](e);events.pointermove({...e,clientX:100});assert.equal(state.yaw,0);
 }
});
test('Talk filters intersect, reset and localize',()=>{
 const rows=[['2026','invited','Trap'],['2026','contributed','Trap'],['2025','invited','Lab']].map(([year,kind,textContent])=>({dataset:{year,kind},textContent,style:{}}));
 const search={value:'',focus(){}},year={options:[{}],add(o){this.options.push(o)},value:''},kind={options:[{},{},{}],value:''},button={},output={};
 const tools={hidden:true,style:{},querySelector:k=>({input:search,button,output}[k]||{}),querySelectorAll:()=>[year,kind]};
 const root={querySelector:()=>tools,querySelectorAll:()=>rows};
 vm.runInNewContext(fs.readFileSync(require.resolve('../static/js/talk-filters.js'),'utf8'),{document:{documentElement:{lang:'zh-Hans'},querySelectorAll:()=>[root]},Option:function(t,v){this.value=v}});
 assert.equal(year.options.length,3);assert.equal(button.textContent,'重置');
 year.value='2026';kind.value='invited';search.value='TRAP';search.oninput();assert.equal(output.textContent,'1 / 3');
 search.value='Lab';search.oninput();assert.equal(output.textContent,'0 / 3');
 button.onclick();assert.equal(output.textContent,'3 / 3');
});
