const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const W=require('../static/js/chart-workspace.js');
test('unique shortcuts and all six locales',()=>{assert.equal(new Set(W.keys.map(x=>x[0])).size,W.keys.length);for(const l of ['en','zh','zh-CN','fi','de','ja','fr'])for(const [,id]of W.keys)assert.ok(W.labels(l).commands[id],l+' '+id);assert.deepEqual([...W.old],['m','p','n','i','d','g','s','c']);});
test('modifier and browser shortcut isolation',()=>{assert.equal(W.keyOf({key:'D',shiftKey:true}),'shift+d');assert.equal(W.keyOf({key:'?',shiftKey:true}),'?');assert.equal(W.keyOf({key:'/',shiftKey:true}),'?');assert.equal(W.keyOf({key:'/'}),'/');assert.equal(W.keyOf({key:'/',shiftKey:true,ctrlKey:true}),null);assert.equal(W.keyOf({key:'c',metaKey:true}),null);assert.equal(W.keyOf({key:'d',ctrlKey:true}),null);assert.equal(W.keyOf({key:'a',isComposing:true}),null);assert.equal(W.keyOf({key:'='}),'+');});
test('locale/base path, edition, exact state, independent storage and plot type',()=>{const u=new URL(W.windowURL('/~zgexy/fr/lab-panel/','https://users.jyu.fi/~zgexy/fr/lab/','unique-1',{evaluation:'2020',nuclide:'114Ag',state:1,colour:'me',quantity:'s2n',chain:'Z',axes:false,privateRows:[1]},'plot','N'));assert.equal(u.pathname,'/~zgexy/fr/lab-panel/');assert.equal(u.searchParams.get('evaluation'),'2020');assert.equal(u.searchParams.get('state'),'1');assert.equal(u.searchParams.get('panelId'),'unique-1');assert.equal(u.searchParams.get('ws-chain'),'N');assert.equal(u.searchParams.get('ws-axes'),'0');assert.equal(u.searchParams.has('privateRows'),false);assert.equal(u.searchParams.get('workspace'),'plot');assert.throws(()=>W.windowURL('https://other.invalid/','https://example.org/','x'));assert.equal(new URL(W.windowURL('/lab-panel/','https://example.org/','x',{colour:'mine',quantity:'mine'})).searchParams.has('ws-colour'),false);});
test('Chinese colour class terminology',()=>{const s=fs.readFileSync('data/nuclide_chart_labels.yaml','utf8');const zh=s.slice(s.indexOf('\nzh:'),s.indexOf('\nfi:'));assert.ok(zh.includes('颜色分类'));assert.ok(zh.includes('类别边界'));assert.doesNotMatch(zh,/等级|分级/);});

test('safe applied class style and range are copied without experimental data',()=>{const style={on:true,count:9,method:'manual',scheme:'viridis',edges:'0.1, 1, 10',range:{lo:0,hi:100},empty:'#e5e7eb'};assert.deepEqual(W.validStyle(style),style);assert.equal(W.validStyle({edges:'2,1',range:{lo:4,hi:3},scheme:'bad'}),null);const u=new URL(W.windowURL('/lab-panel/','https://example.org/lab/','x',{colour:'precb',style}));assert.deepEqual(JSON.parse(u.searchParams.get('ws-style')),style);const own=new URL(W.windowURL('/lab-panel/','https://example.org/lab/','y',{colour:'mine',style}));assert.equal(own.searchParams.has('ws-style'),false);});

test('typed shortcuts resolve exact keys, modifiers, arrows and command names',()=>{
 const commands=[{key:'1',id:'me',label:'Mass excess'},{key:'m',id:'magic',label:'Magic numbers'},{key:'shift+c',id:'csv',label:'Export CSV'},{key:'arrowleft',id:'left',label:'Pan left'},{key:'+',id:'zoom',label:'Zoom in'}];
 assert.equal(W.commandForText(commands,'1').id,'me');assert.equal(W.commandForText(commands,'M').id,'magic');assert.equal(W.commandForText(commands,'Shift + C').id,'csv');assert.equal(W.commandForText(commands,'←').id,'left');assert.equal(W.commandForText(commands,'＋').id,'zoom');assert.equal(W.commandForText(commands,'Mass excess').id,'me');assert.equal(W.commandForText(commands,'ma'),null);
 for(const lang of ['en','zh','fi','de','ja','fr'])assert.equal(W.mobileLabels(lang).length,9);
});
test('three touch recognizer passes: clean double tap, movement, pinch, cancellation and distance',()=>{
 for(let i=0;i<3;i++){
  const a=W.tapRecognizer();const tap=(id,x,y,t)=>{a.start(id,x,y,t);return a.end(id,x,y,t+30);};
  assert.equal(tap(1,100,100,0),false);assert.equal(tap(2,104,104,210),true);assert.equal(tap(3,104,104,250),false);
  a.start(4,100,100,300);a.move(4,140,100);assert.equal(a.end(4,140,100,330),false);
  assert.equal(tap(5,100,100,380),false);assert.equal(tap(6,180,100,500),false);assert.equal(tap(7,180,100,1000),false);
  a.start(8,180,100,1100);a.start(9,220,100,1101);assert.equal(a.end(8,180,100,1150),false);assert.equal(a.end(9,220,100,1160),false);assert.equal(tap(10,180,100,1250),false);
  a.start(11,180,100,1280);assert.equal(a.end(11,180,100,1300,true),false);assert.equal(tap(12,180,100,1350),false);
 }
});
