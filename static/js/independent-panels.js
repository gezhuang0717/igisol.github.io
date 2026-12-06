/* Isolated, opt-in chart panels. Never transfer mass-table data between frames. */
(function(host){
'use strict';
const MAX=4;
function parse(value){
 const m=String(value||'').trim().match(/^(\d{1,3})(?:m(\d*))?([A-Z][a-z]?|n)(?:\[([gmnpqrxij]|\d{1,2})\])?(?::(\d{1,2}))?(?:@(2020|2026))?$/);
 if(!m)return null;
 const labels={g:0,m:1,n:2,p:3,q:4,r:5,x:6,i:8,j:9},indices=[];
 if(m[2]!==undefined)indices.push(Number(m[2]||1));
 if(m[4]!==undefined)indices.push(labels[m[4]]??Number(m[4]));
 if(m[5]!==undefined)indices.push(Number(m[5]));
 if(indices.some(n=>!Number.isInteger(n)||n<0||n>99)||new Set(indices).size>1)return null;
 return {nuclide:Number(m[1])+m[3],state:indices[0]||0,...(m[6]?{evaluation:m[6]}:{})};
}
function selection(search){return (new URLSearchParams(search).get('panels')||'').split(',').map(parse).filter(Boolean).slice(0,MAX);}
function evaluation(search){
 const year=new URLSearchParams(search).get('evaluation')||'2026';
 if(!['2020','2026'].includes(year))throw new Error('Unsupported panel evaluation: '+year);
 return year;
}
function panelURL(route,parentURL,spec,id){
 const parent=new URL(parentURL),u=new URL(route,parent),year=spec.evaluation||evaluation(parent.search);
 if(!['2020','2026'].includes(year))throw new Error('Unsupported panel evaluation: '+year);
 u.searchParams.set('nuclide',spec.nuclide);u.searchParams.set('state',spec.state);
 u.searchParams.set('panelId',id);u.searchParams.set('evaluation',year);return u.href;
}
function shareSpec(spec,parentYear){
 return spec.nuclide+(spec.state?':'+spec.state:'')+(spec.evaluation&&spec.evaluation!==parentYear?'@'+spec.evaluation:'');
}
function storageKey(search){const id=new URLSearchParams(search).get('panelId');return 'traps.measured-masses.v1'+(id&&/^[a-zA-Z0-9-]{1,64}$/.test(id)?'.panel.'+id:'');}
const api={MAX,parse,selection,storageKey,evaluation,panelURL,shareSpec};host.ZGIndependentPanels=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof document==='undefined')return;
const root=document.querySelector('[data-independent-panels]');if(!root)return;
const T=JSON.parse(root.dataset.labels),list=root.querySelector('.nc-panel-grid'),status=root.querySelector('[role=status]'),input=root.querySelector('[name=panel-nuclide]'),add=root.querySelector('[data-panel-add]'),items=[];
let sequence=0;
function fullURL(item){return panelURL(root.dataset.lab,location.href,item.spec,item.id);}
function refresh(){add.disabled=items.length>=MAX;status.textContent=T.count.replace('{n}',items.length).replace('{max}',MAX);}
function addPanel(spec){
 if(!spec){status.textContent=T.invalid;return;}if(items.length>=MAX){refresh();return;}
 const id=crypto.randomUUID(),number=++sequence,box=document.createElement('section'),head=document.createElement('header'),title=document.createElement('strong'),link=document.createElement('a'),close=document.createElement('button'),frame=document.createElement('iframe');
 const item={id,spec,box,frame,link,dirty:false};items.push(item);
 box.className='nc-independent-panel';title.textContent=T.panel+' '+number;link.textContent=T.open;link.href=fullURL(item);link.target='_blank';link.rel='noopener';
 close.type='button';close.className='zg-btn zg-btn-ghost';close.textContent=T.close;close.setAttribute('aria-label',T.close+' '+number);
 close.onclick=()=>{if(item.dirty&&!confirm(T.close_warning))return;box.remove();items.splice(items.indexOf(item),1);refresh();};
 frame.src=panelURL(root.dataset.child,location.href,spec,id);frame.title=T.panel+' '+number+' — '+spec.nuclide;frame.loading='lazy';
 head.append(title,link,close);box.append(head,frame);list.append(box);refresh();
}
root.querySelector('[data-panel-start]').onclick=()=>{root.querySelector('.nc-panel-workspace').hidden=false;if(!items.length){const name=document.querySelector('[name=nc-search]')?.value;addPanel(parse(name)||parse('116Sn'));}list.scrollIntoView({behavior:'smooth',block:'start'});};
add.onclick=()=>addPanel(parse(input.value));input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add.click();}};
root.querySelector('[name=panel-layout]').onchange=e=>{list.dataset.layout=e.target.value;};
root.querySelector('[data-panel-share]').onclick=()=>{const u=new URL(location.href);u.searchParams.set('panels',items.map(i=>shareSpec(i.spec,evaluation(location.search))).join(','));history.replaceState(null,'',u);const out=root.querySelector('[name=panel-link]');out.hidden=false;out.value=u.href;out.select();};
window.addEventListener('message',e=>{
 if(e.origin!==location.origin)return;const item=items.find(i=>i.frame.contentWindow===e.source);if(!item)return;
 if(e.data?.type==='zg-panel-input'){item.dirty=!!e.data.dirty;return;}
 if(e.data?.type!=='zg-panel-state')return;const year=e.data.evaluation||item.spec.evaluation||evaluation(location.search);
 if(!['2020','2026'].includes(year))return;
 const spec=parse(e.data.nuclide+':'+e.data.state+'@'+year);if(!spec)return;
 item.spec=spec;item.link.href=fullURL(item);item.frame.title=T.panel+' — '+spec.nuclide+(spec.state?' ['+spec.state+']':'');
});
const initial=selection(location.search);if(initial.length){root.querySelector('.nc-panel-workspace').hidden=false;initial.forEach(addPanel);}refresh();
})(typeof window!=='undefined'?window:globalThis);
