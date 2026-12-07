const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'static/js/nuclide-chart.js'),'utf8');
const template=fs.readFileSync(path.join(root,'layouts/_shortcodes/nuclide-chart.html'),'utf8');
const yaml=fs.readFileSync(path.join(root,'data/nuclide_chart_labels.yaml'),'utf8');
const measured=JSON.parse(fs.readFileSync(path.join(root,'data/measured_labels.json'),'utf8'));
const filters=JSON.parse(fs.readFileSync(path.join(root,'data/mass_filter_labels.json'),'utf8'));
const languages=['en','zh','fi','de','ja','fr'];
const boundKeys=[...new Set([...template.matchAll(/data-nc-label="([\w_]+)"/g)].map(x=>x[1]))];

function labelsFor(language){
  const start=yaml.indexOf(language+':\n'),tail=yaml.slice(start+language.length+2);
  const next=tail.search(/^\w+:$/m),block=next<0?tail:tail.slice(0,next);
  // These five localized scalar labels are quoted JSON-compatible YAML strings.
  // Other labels are read from their actual JSON sources, not copied fixtures.
  const labels={};
  for(const key of ['p_merge_hint','lm_revised','p_muteame','p_pub_hint','m_dame20','mass_cell_note']){
    const match=block.match(new RegExp('^  '+key+': (".*")$','m'));
    assert.ok(match,language+' '+key);labels[key]=JSON.parse(match[1]);
  }
  return {...measured[language],...filters[language],...labels,
    title:'Chart of nuclides — AME2026 / NUBASE2026',
    hashnote:'# = extrapolated AME2026/NUBASE2026',
    errnote:'AME2026 tabulated uncertainties'};
}

function initializeLabels(labels,evaluation){
  const make=key=>({dataset:{ncLabel:key},textContent:labels[key]});
  const nodes=boundKeys.map(make);
  // The generated comparison menu uses T.m_dame20; include a bound probe to
  // observe that the initializer leaves this two-edition label unchanged.
  const comparison=make('m_dame20');nodes.push(comparison);
  const aria=['title','loaded_residual'].map(key=>({dataset:{ncAriaLabel:key},attributes:{},setAttribute(k,v){this.attributes[k]=v;}}));
  const title={textContent:''},badge={textContent:''};
  const chart={dataset:{labels:JSON.stringify(labels)},getAttribute:name=>'/'+name+'.json',
    querySelector:selector=>selector==='h2'?title:selector==='.nc-evaluation-provenance'?badge:null,
    querySelectorAll:selector=>selector==='[data-nc-label]'?nodes:selector==='[data-nc-aria-label]'?aria:[]};
  const document={querySelector:()=>chart};
  const prefix=source.slice(0,source.indexOf('  const P=window.ZGPhysics;'))+'\n})();';
  vm.runInNewContext(prefix,{document,window:{location:{search:evaluation==='2020'?'?evaluation=2020':''}},URLSearchParams});
  return {nodes,aria,comparison,title,chart};
}

for(const language of languages)for(const evaluation of ['2026','2020']){
  test(language+': rendered chain controls/help and accessible labels use '+evaluation+'; comparison retains both editions',()=>{
    const labels=labelsFor(language),ui=initializeLabels(labels,evaluation),other=evaluation==='2026'?'2020':'2026';
    assert.ok(boundKeys.length>=15,'source controls/help must opt in to edition binding');
    for(const node of ui.nodes.filter(n=>n!==ui.comparison)){
      assert.equal(typeof labels[node.dataset.ncLabel],'string',node.dataset.ncLabel);
      if(/(?:AME|NUBASE)20(?:20|26)/.test(labels[node.dataset.ncLabel]))
        assert.match(node.textContent,new RegExp('(?:AME|NUBASE)'+evaluation),language+' '+node.dataset.ncLabel);
      else assert.equal(node.textContent,labels[node.dataset.ncLabel]);
      assert.doesNotMatch(node.textContent,new RegExp('(?:AME|NUBASE)'+other),language+' '+node.dataset.ncLabel);
    }
    for(const node of ui.aria){
      assert.match(node.attributes['aria-label'],new RegExp('AME'+evaluation));
      assert.doesNotMatch(node.attributes['aria-label'],new RegExp('AME'+other));
    }
    assert.equal(ui.comparison.textContent,labels.m_dame20);
    assert.match(ui.comparison.textContent,/AME2026.*AME2020/);
    assert.equal(ui.chart.dataset.activeEvaluation,evaluation);
  });
}

test('edition bindings target labels, preserving 2020 archive and 2026 official source links',()=>{
  assert.match(template,/<a href="https:\/\/www-nds\.iaea\.org\/amdc\/ame2020\/">AME2020 archive<\/a>/);
  assert.match(template,/<a href="https:\/\/amdc\.impcas\.ac\.cn\/masstables\/Ame2026\/filel\.html">AME2026 \/ NUBASE2026 \(official\)<\/a>/);
  assert.ok(!/<a\b[^>]*data-nc-(?:label|aria-label)=/.test(template));
});
