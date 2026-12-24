(() => {
  const labels = {
    en: ['Search','Year','Type','All','Invited','Contributed','Reset'],
    zh: ['搜索','年份','类型','全部','邀请报告','投稿报告','重置'],
    fi: ['Haku','Vuosi','Tyyppi','Kaikki','Kutsuesitelmä','Muu esitelmä','Tyhjennä'],
    fr: ['Recherche','Année','Type','Tous','Invité','Communication','Réinitialiser'],
    de: ['Suche','Jahr','Art','Alle','Eingeladen','Beitrag','Zurücksetzen'],
    ja: ['検索','年','種類','すべて','招待講演','一般講演','リセット']
  };
  const t = labels[document.documentElement.lang.split('-')[0]] || labels.en;
  for (const root of document.querySelectorAll('[data-talk-list]')) {
    const tools = root.querySelector('[data-talk-tools]');
    if (tools.hidden === false) continue;
    const rows = [...root.querySelectorAll('li.zg-talk')];
    const search = tools.querySelector('input'), [year,kind] = tools.querySelectorAll('select');
    ['search','year','type'].forEach((key,i) => tools.querySelector('[data-'+key+'-label]').textContent=t[i]);
    year.options[0].textContent=t[3];
    [...kind.options].forEach((o,i)=>o.textContent=t[i+3]);
    for (const y of new Set(rows.map(r=>r.dataset.year))) year.add(new Option(y,y));
    const reset = tools.querySelector('button');
    reset.textContent=t[6];
    function filter() {
      const terms=search.value.toLowerCase().trim().split(/\s+/);
      let count=0;
      for (const row of rows) {
        const match=(!year.value || row.dataset.year===year.value) &&
          (!kind.value || row.dataset.kind===kind.value) &&
          terms.every(term=>row.textContent.toLowerCase().includes(term));
        row.style.display=match?'':'none';
        if (match) count++;
      }
      tools.querySelector('output').textContent=count+' / '+rows.length;
    }
    reset.onclick=()=>{ search.value=year.value=kind.value='';filter();search.focus(); };
    search.oninput=year.onchange=kind.onchange=filter;
    filter();
    tools.hidden=false;
    tools.style.display='flex';
  }
})();
