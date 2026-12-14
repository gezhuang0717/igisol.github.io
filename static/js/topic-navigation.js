(() => {
  "use strict";
  // These are page shortcuts. Every original tool remains on the page.
  const games=document.querySelector("[data-games]");
  if(games&&!games.dataset.topicNavReady){
    const titles={fr:{"g-hl":"Demi-vie","g-rfq":"RFQ / piège de Paul","g-laser":"Refroidissement laser","g-ptable":"Tableau périodique","g-quiz":"Quiz"},en:{"g-hl":"Half-life","g-rfq":"RFQ / Paul trap","g-laser":"Laser cooling","g-ptable":"Periodic table","g-quiz":"Quiz"},zh:{"g-hl":"半衰期","g-rfq":"RFQ / 保罗阱","g-laser":"激光冷却","g-ptable":"周期表","g-quiz":"问答"},fi:{"g-hl":"Puoliintumisaika","g-rfq":"RFQ / Paul-loukku","g-laser":"Laserjäähdytys","g-ptable":"Jaksollinen järjestelmä","g-quiz":"Tietovisa"},de:{"g-hl":"Halbwertszeit","g-rfq":"RFQ / Paul-Falle","g-laser":"Laserkühlung","g-ptable":"Periodensystem","g-quiz":"Quiz"},ja:{"g-hl":"半減期","g-rfq":"RFQ / ポールトラップ","g-laser":"レーザー冷却","g-ptable":"周期表","g-quiz":"クイズ"}};
    const lang=document.documentElement.lang.split("-")[0],nav=document.createElement("nav");nav.className="zg-topic-nav";
    [...games.children].filter(e=>e.tagName==="SECTION"&&e.id).forEach(section=>{const link=document.createElement("a");link.href="#"+section.id;link.textContent=titles[lang]?.[section.id]||section.id.replace("g-","").toUpperCase().replace("TOF","TOF-ICR").replace("PI","PI-ICR").replace("MR","MR-TOF");nav.append(link);});games.prepend(nav);games.dataset.topicNavReady="true";
  }
  document.querySelectorAll("[data-local-tabs]").forEach(root=>{
    if(root.dataset.localTabsReady)return;
    const buttons=[...root.querySelectorAll(":scope > .zg-local-tabs [data-local-tab]")];
    const panels=[...root.querySelectorAll(":scope > [data-local-panel]")];
    const names=buttons.map(b=>b.dataset.localTab);
    if(!buttons.length||new Set(names).size!==names.length||names.some(name=>panels.filter(p=>p.dataset.localPanel===name).length!==1)){
      root.dataset.localTabsError='unmatched or duplicate tab/panel';
      return;
    }
    const initial=buttons.find(b=>b.getAttribute('aria-selected')==='true')?.dataset.localTab||names[0];
    const select=name=>{
      if(!names.includes(name))return false;
      buttons.forEach(b=>{
        const on=b.dataset.localTab===name;
        b.setAttribute('aria-selected',String(on));
        b.tabIndex=on?0:-1;
        b.classList.toggle('zg-btn-ghost',!on);
      });
      panels.forEach(p=>p.hidden=p.dataset.localPanel!==name);
      dispatchEvent(new Event('resize'));
      return true;
    };
    buttons.forEach((b,i)=>{
      const p=panels.find(p=>p.dataset.localPanel===b.dataset.localTab);
      p.id=b.id+'-panel';
      p.setAttribute('role','tabpanel');
      p.setAttribute('aria-labelledby',b.id);
      b.setAttribute('aria-controls',p.id);
      b.addEventListener('click',()=>select(b.dataset.localTab));
      b.addEventListener('keydown',e=>{
        let n;
        if(e.key==='ArrowRight')n=(i+1)%buttons.length;
        if(e.key==='ArrowLeft')n=(i+buttons.length-1)%buttons.length;
        if(e.key==='Home')n=0;
        if(e.key==='End')n=buttons.length-1;
        if(n!=null){e.preventDefault();select(names[n]);buttons[n].focus();}
      });
    });
    const follow=()=>{
      let id;
      try{id=decodeURIComponent(location.hash.slice(1));}catch(_){return false;}
      const target=document.getElementById(id);
      if(!target)return false;
      const panel=panels.find(p=>p.contains(target));
      if(!panel&&target!==root&&!(target.id==='penning-motion'&&root.id==='penning-tools'))return false;
      select(panel?.dataset.localPanel||initial);
      target.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});
      return true;
    };
    if(!follow())select(initial);
    root.dataset.localTabsReady='true';
    window.addEventListener('hashchange',follow);
    document.addEventListener('click',e=>{
      if(location.hash&&e.target.closest('a[href]')?.href===location.href)follow();
    });
  });
})();
