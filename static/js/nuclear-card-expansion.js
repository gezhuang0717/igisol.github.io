/* Enlarge the actual selected nuclear-state card, without cloning data or handlers.
   Native modal dialog provides keyboard/focus containment and a viewport-sized
   reader. The same card is restored to its original position on collapse. */
(function(host){
"use strict";
const labels={
 en:{expand:"Expand nuclide details",references:"Expand publications and influences",collapse:"Return to compact view",title:"Nuclide details and references"},
 zh:{expand:"放大核素详情",references:"放大文献与质量影响系数",collapse:"返回紧凑视图",title:"核素详情与文献"},
 fi:{expand:"Laajenna nuklidin tiedot",references:"Laajenna julkaisut ja vaikutukset",collapse:"Palaa tiiviiseen näkymään",title:"Nuklidin tiedot ja viitteet"},
 de:{expand:"Nukliddetails vergrößern",references:"Publikationen und Einflüsse vergrößern",collapse:"Zur kompakten Ansicht",title:"Nukliddetails und Referenzen"},
 ja:{expand:"核種の詳細を拡大",references:"文献と影響度を拡大",collapse:"コンパクト表示に戻る",title:"核種の詳細と文献"},
 fr:{expand:"Agrandir les détails du nucléide",references:"Agrandir les publications et influences",collapse:"Revenir à la vue compacte",title:"Détails du nucléide et références"}
};
const language=lang=>labels[String(lang||"en").toLowerCase().split("-")[0]]||labels.en;
function supported(){return !!host.document&&typeof host.HTMLDialogElement?.prototype.showModal==="function"}
function describe(b,t,open){
 b.textContent=(open?"↙ ":"↗ ")+(open?t.collapse:b.dataset.ncExpand==="references"?t.references:t.expand);
 b.setAttribute("aria-expanded",String(open));b.setAttribute("aria-haspopup","dialog");
}
function button(lang,kind="details",open=false){
 if(!supported())return null;
 const b=host.document.createElement("button");
 b.type="button";b.className="zg-btn zg-btn-ghost nc-expand-button";b.dataset.ncExpand=kind;
 describe(b,language(lang),open);return b;
}
function create(card,root,lang){
 if(!supported()||!card||!root)return null;
 const doc=host.document,t=language(lang),parent=card.parentNode;
 const marker=doc.createComment("Original compact nuclide-card position");
 parent.insertBefore(marker,card);
 const dialog=doc.createElement("dialog");dialog.className="nc-expanded-dialog";
 dialog.setAttribute("aria-label",t.title);
 const bar=doc.createElement("header");bar.className="nc-expanded-header";
 const heading=doc.createElement("strong");heading.textContent=t.title;
 const restore=doc.createElement("button");restore.type="button";restore.className="zg-btn nc-collapse-button";
 restore.textContent="↙ "+t.collapse;restore.setAttribute("autofocus","");
 bar.append(heading,restore);dialog.appendChild(bar);root.appendChild(dialog);
 let trigger=null,compactScroll=0;
 function sync(){
  const head=card.querySelector(".nc-head");
  if(head&&!card.querySelector("[data-nc-expand=details]")){
   const b=button(lang,"details",dialog.open);b.classList.add("nc-expand-top");head.after(b);
  }
  const symbol=card.querySelector(".nc-sym")?.textContent?.trim();
  heading.textContent=t.title+(symbol?" · "+symbol:"");
  dialog.setAttribute("aria-label",heading.textContent);
  card.querySelectorAll("button[data-nc-expand]").forEach(b=>describe(b,t,dialog.open));
 }
 function putBack(focus){
  if(card.parentNode===dialog){
   marker.parentNode.insertBefore(card,marker.nextSibling);
   card.scrollTop=compactScroll;
  }
  sync();
  if(focus&&!card.hidden){
   const b=trigger?.isConnected&&card.contains(trigger)?trigger:card.querySelector("[data-nc-expand=details]");
   b?.focus({preventScroll:true});
  }
  trigger=null;
 }
 function collapse(focus=true){
  if(dialog.open)dialog.close();
  putBack(focus);
 }
 function expand(b){
  if(dialog.open){collapse();return}
  if(card.hidden)return;
  trigger=b;compactScroll=card.scrollTop;
  dialog.appendChild(card);
  try{dialog.showModal()}catch(error){putBack(true);console.warn("Could not enlarge nuclide card",error);return}
  sync();restore.focus({preventScroll:true});
  const target=b.dataset.ncExpand==="references"?card.querySelector(".nc-published-evidence"):null;
  // Scroll only the card, not the underlying chart; reference tables retain
  // their asynchronous load state and the exact selected nuclear-state ID.
  host.requestAnimationFrame(()=>{
   if(!dialog.open)return;
   if(target?.isConnected)card.scrollTop+=target.getBoundingClientRect().top-card.getBoundingClientRect().top-12;
   else card.scrollTop=0;
  });
 }
 card.addEventListener("click",event=>{
  const b=event.target.closest?.("button[data-nc-expand]");
  if(b&&card.contains(b)){event.preventDefault();expand(b)}
 });
 restore.addEventListener("click",()=>collapse());
 dialog.addEventListener("cancel",event=>{event.preventDefault();collapse()});
 dialog.addEventListener("close",()=>{if(!dialog.open&&card.parentNode===dialog)putBack(true)});
 return {sync,collapse,dialog};
}
host.ZGNuclearCardExpansion={create,button};
})(typeof window==="undefined"?globalThis:window);
