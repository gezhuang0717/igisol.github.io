'use strict';
// Every text of the 3D Studio exists in all six languages, and value maps start with one nuclide per cell.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const s=fs.readFileSync(path.join(__dirname,'../static/js/nuclear-3d-ui.js'),'utf8');
const text=s.slice(s.indexOf('const studioText'),s.indexOf('// Repeated forms')),rest=s.slice(s.indexOf('// Repeated forms'),s.indexOf('const words='));
const load=lang=>new Function('lang',text+rest+';return {studioText,studioHelp,studioPhrases,localized,localPhrases}')(lang);
const {studioText,studioHelp,studioPhrases}=load('en');
test('each entry has Chinese, Finnish, German, Japanese and French',()=>{
 for(const [k,v] of Object.entries(studioText))assert.ok(v.length===5&&v.every(x=>typeof x==='string'&&x),k);
 for(const [k,v] of Object.entries(studioHelp))assert.ok(v.length===4&&v.every(Boolean),k);
 for(const r of studioPhrases)assert.ok(r.length===6&&r.every(Boolean),r[0]);
});
test('no English-Chinese pair in the code lacks the other four languages',()=>{
 const missing=[];
 for(const m of s.matchAll(/\bwords\((['"])((?:\\.|(?!\1).)*)\1\s*,/g)){const k=new Function('return '+m[1]+m[2]+m[1])();if(!studioHelp[k]&&!studioText[k])missing.push(k);}
 assert.deepEqual(missing,[]);
});
test('labels made of parts, models, closures and units are translated; names stay',()=>{
 const de=load('de').localized,zh=load('zh').localized,en=load('en').localized;
 assert.equal(de('132Sn · Mass excess [keV]'),'132Sn · Massenexzess [keV]');
 assert.equal(zh('HFB-14 (BSk14) — model'),'HFB-14 (BSk14) — 模型');
 assert.equal(de('FRDM2012 (published 2016) — model'),'FRDM2012 (veröffentlicht 2016) — Modell');
 assert.equal(zh('N = 82 · standard'),'N = 82 · 公认');
 assert.equal(de('viridis'),'viridis');assert.equal(en('Quantiles'),'Quantiles');
 assert.equal(load('fr').localPhrases('Current figure: 3d · 44 rendered rows.'),'Figure actuelle : 3d · 44 lignes tracées.');
});
test('single-value maps and columns choose one bin per integer, other choices are kept',()=>{
 const code=s.match(/const oneCellPerInteger=\(\)=>\{.*?\n/)[0];
 const run=(mode,histMetric,binMode)=>{const c={mode,histMetric,binMode};new Function('v','set',code+'oneCellPerInteger();')(k=>c[k],(k,x)=>{c[k]=x;});return c.binMode;};
 assert.equal(run('heat-value','count','integer'),'unit');assert.equal(run('hist3d','value','integer'),'unit');
 assert.equal(run('hist3d','count','integer'),'integer');assert.equal(run('heat-value','count','uniform'),'uniform');
});
