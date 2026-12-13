#!/usr/bin/env python3
"""Actual Chromium screenshots of the exact JS renderer, using preserved datasets.
No live deployment or reproduction of the published Nature artwork is implied."""
import argparse, csv, json, math, os, subprocess, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser()
ap.add_argument("--out",type=Path,default=Path("studio-visual-evidence"))
ap.add_argument("--browser",choices=("chromium","webkit"),default="chromium")
a=ap.parse_args();root=Path(__file__).resolve().parents[1];a.out.mkdir(parents=True,exist_ok=True)
folder=root/"static/data/examples/nudat3"
# All three R10.1 production commits have identical numerical and rendering blobs.
# Resolve the baseline in this repository rather than referencing a foreign commit.
BASELINES={
    "gezhuang0717/gezhuang0717.github.io": "cca9b140620fd183028c199a53742e56b6c3cd1c",
    "gezhuang0717/igisol.github.io": "a320e6a8cfb353339bd9f786a034268585c8d4c1",
    "gezhuang0717/traps.github.io": "e0f869c0bacaea21d445cd9aee7aace8da00a415"
}
BASELINE_BLOBS={"nuclear-3d-core.js":"c43f37ee63ee0a6f07e80bbd755f3a8a3855cb8e","nuclear-3d-render.js":"c18a20a1f61be7ef6940c13e96cd2cf563bf6089"}
def baseline_commit():
    preferred=BASELINES.get(os.environ.get("GITHUB_REPOSITORY",""))
    candidates=([preferred] if preferred else [])+[x for x in BASELINES.values() if x!=preferred]
    for commit in candidates:
        try:
            subprocess.check_output(["git","cat-file","-e",commit+"^{commit}"],cwd=root,stderr=subprocess.DEVNULL)
            for name,digest in BASELINE_BLOBS.items():
                actual=subprocess.check_output(["git","rev-parse",commit+":static/js/"+name],cwd=root,text=True).strip()
                if actual!=digest: raise ValueError("Unexpected baseline blob "+name)
            return commit
        except subprocess.CalledProcessError:
            continue
    raise RuntimeError("No verified R10.1 baseline commit in this repository; fetch full history.")
old=baseline_commit()
data={
 "e2":("Literature_E2plus_NuDat3_78Ni_2019.csv","E(2₁⁺)","keV"),
 "sn":("NuDat3_neutron_separation_energy.csv","Sₙ","keV"),
 "me":("NuDat3_ground_state_mass_excess.csv","Mass excess","keV")
}
cases=[
 ("e2_full","e2","nz","hist3d",[[8,None],[8,None],[]],"ee"),
 ("e2_region","e2","nz","hist3d",[[26,64],[18,42],[]],"ee"),
 ("sn_nz","sn","nz","scatter",[[],[],[]],"all"),
 ("sn_na","sn","na","scatter",[[],[],[]],"all"),
 ("sn_za","sn","za","scatter",[[],[],[]],"all"),
 ("sn_columns","sn","nz","hist3d",[[],[],[]],"all"),
 ("me_signed","me","nz","hist3d",[[],[],[]],"all")
]+[("labels_"+mode+"_"+pair,"e2",pair,mode,[[26,64],[18,42],[]],"ee") for pair in ("nz","na","za") for mode in ("scatter","heat-value")]+[(name,"e2","nz","hist3d",[[26,64],[18,42],[]],"ee") for name in ("composite_arranged","composite_free","walls_independent","composite_shared","walls_foreground")]
program="""({raw,quantity,unit,pair,mode,limits,parity,w,h,before,annotations,stem})=>{
 const C=window.ZGNuclear3DCore,R=window.ZGNuclear3DRender;
 const d=C.importTable(raw,'source snapshot'),key=n=>d.columns.find(c=>c.label===n).key;
 const p=C.prepare(d.rows,{keys:[key('N'),key('Z'),key('value')],limits,parity});
 const q=C.nuclearPlane(p,pair),opt={mode,plane:mode==='hist3d'?'3d':'xy',histMetric:before?'mean':'value',labels:[...C.nuclearPairs[pair],quantity],units:['','',unit],scales:['linear','linear','linear'],integerAxes:[true,true,false],camera:{az:before?32:-30,el:before?30:22,zoom:1},binMode:'unit',equalNuclear:true,title:before?'Projection · '+quantity+' · source snapshot of experimental nuclear data':quantity,margin:before?.065:.03,zAspect:.70,barWidth:.86,barEdges:true,columnOpacity:.98,autoMarker:!before,size:before?3.8:2.4,opacity:.9,font:12,palette:quantity==='Mass excess'?'coolwarm':quantity.includes('2₁')?'plasma':'viridis',magicGuides:!before&&quantity.includes('2₁'),highlightNuclide:'78Ni',magicPoints:annotations,nuclideLabels:annotations,labelValues:annotations,labelBudget:18,magicGuideLabels:true};
 let scene;
 if(stem.startsWith('walls_')){const enhanced=stem==='walls_foreground';scene=R.build(q,{...opt,wallPlanes:['xy','xz','yz'],wallOffsets:{xy:.05,xz:.12,yz:.19},wallOpacities:enhanced?{xy:.72,xz:.72,yz:.72}:{xy:.42,xz:.55,yz:.68},wallLabels:true,...(enhanced?{wallMarkerSize:{xy:2.6,xz:2.3,yz:2},wallLineWidth:{xy:1.1,xz:1.1,yz:1.1},wallMarkerShape:{xy:'square',xz:'circle',yz:'diamond'},wallMarkerOutline:{xy:true,xz:true,yz:true},wallForeground:{xy:true},wallLabelX:{xz:36},wallLabelY:{yz:-10}}:{})},w,h);}
 else if(stem.startsWith('composite_')){const views=['nz','na','za'].map((pair,i)=>({id:['xy','xz','yz'][i],prep:C.nuclearPlane(p,pair),opt:{...opt,mode:'heat-value',plane:'xy',title:C.nuclearPairs[pair].join('–')+' · '+quantity,labels:[...C.nuclearPairs[pair],quantity],magicPoints:true,nuclideLabels:true,labelValues:true,autoLabelDensity:true,labelBudget:18,referenceNZ:true,deltaGuide:true,deltaNZ:22}}));scene=R.compose({prep:q,opt},views,w,h,{layout:stem==='composite_free'?'free':'arranged',sharedLegend:stem==='composite_shared',positions:stem==='composite_free'?{xy:{dx:4,dy:6,background:.76},xz:{dx:-4,dy:1,background:.8},yz:{dx:-4,dy:-4,background:.8}}:{}});}
 else scene=R.build(q,opt,w,h);
 const cv=document.querySelector('canvas');cv.width=scene.width;cv.height=scene.height;R.canvas(scene,cv.getContext('2d'));
 const coords=scene.picks.map(p=>[p.x,p.y]),span=coords.length?[Math.max(...coords.map(x=>x[0]))-Math.min(...coords.map(x=>x[0])),Math.max(...coords.map(x=>x[1]))-Math.min(...coords.map(x=>x[1]))]:[0,0];
 return {rows:q.points.length,rendered:scene.rendered,width:scene.width,height:scene.height,span,layout:scene.layout,finite:!(/\\b(?:NaN|Infinity|undefined)\\b/.test(R.svg(scene))),ni:scene.bins.find(b=>b.single_label==='78Ni')||null,highlights:scene.shapes.filter(x=>x.kind==='highlight').length,count:scene.bins.reduce((n,b)=>n+b.count,0),missingHeight:scene.missingHeight,highlightMarks:scene.highlightMarks,magicMarks:scene.magicMarks,pointLabels:scene.pointLabels,pointValueLabels:scene.pointValueLabels,compactLabels:scene.compactLabels,highlightCaption:scene.shapes.find(x=>x.kind==='highlight')?.text||null,magicGuideCount:scene.magicGuideCount,compositeFrames:scene.layout?.composite?.frames||[],legendOwners:scene.layout?.composite?.legendOwners||{},wallPositions:scene.wallPositions,projectedPointsByPlane:scene.projectedPointsByPlane};
}"""
def capture(browser,folderjs,case,w,h,before=False):
 stem,ds,pair,mode,limits,parity=case
 page=browser.new_page(viewport={"width":w+24,"height":h+24},device_scale_factor=1)
 errors=[];page.on("pageerror",lambda e: errors.append(str(e)))
 page.set_content('<!doctype html><meta charset="utf-8"><style>body{margin:0;background:white}canvas{display:block}</style><canvas></canvas>')
 for f in ("nuclear-3d-core.js","nuclear-3d-render.js"): page.add_script_tag(path=str(folderjs/f))
 fn,quantity,unit=data[ds]
 result=page.evaluate(program,dict(raw=(folder/fn).read_text(),quantity=quantity,unit=unit,pair=pair,mode=mode,limits=limits,parity=parity,w=w,h=h,before=before,annotations=stem.startswith('labels_'),stem=stem))
 assert result["rows"]>0 and result["rendered"]>0 and result["finite"] and not errors,(stem,result,errors)
 if stem.startswith('labels_'):
  assert result['highlightMarks']==1 and result['magicMarks']>0 and result['magicGuideCount']>0 and result['pointLabels']>0,result
  assert result['highlightCaption'] and '2600' in result['highlightCaption'] and '33' in result['highlightCaption'],result
 if stem.startswith("composite_"):
  assert len(result["compositeFrames"])==4 and result["rows"]==144 and all(x["rendered"]==144 for x in result["compositeFrames"]),result
 if stem=="composite_shared":
  assert result["legendOwners"]=={"main":"main","xy":"main","xz":"main","yz":"main"},result
  if w<480: assert all(x["scale"]>.99 for x in result["compositeFrames"]),result
 if stem in ("walls_independent","walls_foreground"):
  assert result["projectedPointsByPlane"]=={"xy":144,"xz":144,"yz":144},result
  assert [round(result["wallPositions"][q]["offset"],2) for q in ("xy","xz","yz")]==[.05,.12,.19],result
  if stem=="walls_foreground":
   assert result["wallPositions"]["xy"]["foreground"] and result["wallPositions"]["xy"]["markerShape"]=="square",result
 if mode=="hist3d":
  assert result["count"]==result["rows"],result
  if ds=="e2" and not before:
   assert result["ni"]["height"]==2600 and result["ni"]["height_sigma"]==33,result
   assert result["highlights"]>=1,result
 if not before and result["layout"].get("fitFraction") and not stem.startswith("composite_"):
  fit=result["layout"]["fitFraction"]
  assert max(fit.values())>.999 and max(fit.values())<=1.00001,result
 path=a.out/f"{a.browser}_{'before' if before else 'after'}_{stem}_{w}.png"
 page.locator("canvas").screenshot(path=str(path),animations="disabled")
 page.close()
 return {"file":path.name,"case":stem,"before":before,**result}
results=[]
with tempfile.TemporaryDirectory() as td,sync_playwright() as pw:
 previous=Path(td)
 for f in ("nuclear-3d-core.js","nuclear-3d-render.js"):
  (previous/f).write_bytes(subprocess.check_output(["git","show",old+":static/js/"+f],cwd=root))
 browser=getattr(pw,a.browser).launch()
 for w,h in [(320,560),(850,620),(1440,760)]:
  for case in cases:
   results.append(capture(browser,root/"static/js",case,w,h))
  for case in cases[2:5]:
   results.append(capture(browser,previous,case,w,h,True))
 browser.close()
for new in [r for r in results if not r["before"] and r["case"] in ("sn_nz","sn_na","sn_za")]:
 before=next(r for r in results if r["before"] and r["case"]==new["case"] and r["width"]==new["width"])
 assert new["rows"]==before["rows"],(new,before)
 # True physical aspects can legitimately constrain one dimension; compare
 # the occupied bounding area with the identical source/viewport baseline.
 old_area=before["span"][0]*before["span"][1]
 new_area=new["span"][0]*new["span"][1]
 assert new_area>old_area,(new["case"],new["width"],old_area,new_area)
 new["occupied_area_gain"]=new_area/max(1e-12,old_area)
(a.out/"RESULTS.json").write_text(json.dumps({"browser":a.browser,"source_commit":subprocess.check_output(["git","rev-parse","HEAD"],cwd=root,text=True).strip(),"baseline":old,"cases":results},indent=2,ensure_ascii=False))
with (a.out/"RESULTS.tsv").open("w") as f:
 writer=csv.writer(f,delimiter="\t");writer.writerow(["file","case","before","width","height","source_rows","rendered","occupied_x_px","occupied_y_px","area_gain","78Ni_height_keV","78Ni_sigma_keV"])
 for r in results:writer.writerow([r["file"],r["case"],r["before"],r["width"],r["height"],r["rows"],r["rendered"],*r["span"],r.get("occupied_area_gain",""),(r["ni"] or {}).get("height",""),(r["ni"] or {}).get("height_sigma","")])
print("PASS",a.browser,len(results),"actual canvas screenshots, no page errors, verified physical fit and literature height")

# Extra targeted screenshots; preserve the historical 63-case comparison.
followup_program = "({kind,raw,w,h})=>{\n const C=window.ZGNuclear3DCore,R=window.ZGNuclear3DRender,d=C.importTable(raw,kind),key=n=>d.columns.find(c=>c.label===n).key;\n let scene,expected,extra={};\n if(kind==='error3d'){\n  const p=C.prepare(d.rows,{keys:['c0','c1','c2']});\n  scene=R.build(p,{mode:'scatter',plane:'3d',title:'Synthetic 3D uncertainty qualification',labels:['X','Y','Z'],units:['','','arb.'],errorMode:'z',camera:{az:-30,el:22,zoom:1}},w,h);\n  const domain=scene.layout.displayDomains[2];expected=p.points.length;\n  extra={errorBars:scene.errorBars,lower:domain[0],upper:domain[1],visibleIntervals:scene.shapes.filter(x=>x.kind==='uncertaintyInterval').length,aboveAxes:scene.shapes.findIndex(x=>x.kind==='uncertaintyOutline')>scene.shapes.findLastIndex(x=>x.kind==='exteriorAxisLine')};if(extra.visibleIntervals!==2||!extra.aboveAxes)throw Error('Uncertainty foreground visibility failed');\n  if(scene.errorBars!==2||domain[0]>-18||domain[1]<22)throw Error('Uncertainty endpoints missing');\n }else if(kind==='li_endpoint'){\n  const p=C.prepareChain(d.rows,{type:'isotope',fixed:3,quantity:key('value')});\n  scene=R.buildChain(p,{title:'Lithium isotopic chain · S₂ₙ',quantityLabel:'S₂ₙ',unit:'keV',highlight:'11Li',labelNames:true,labelValues:true,labelBudget:1},w,h);\n  const label=scene.shapes.find(x=>x.kind==='chainLabel'&&x.highlight);\n  if(!label||!label.text.includes('11Li'))throw Error('Missing highlighted endpoint');\n  expected=p.points.length;extra={label:label.text,inside:label.bounds.x0>=scene.layout.frame.x&&label.bounds.x1<=scene.layout.frame.x+scene.layout.frame.w};\n  if(!extra.inside)throw Error('Label outside plot');\n }else{\n  const p=C.prepareXY(d.rows,{xKey:'c0',quantity:'c1',colourKey:'c2'});\n  scene=R.buildChain(p,{title:'Synthetic signed colour scale qualification',colourBar:true,colourLabel:'Colour'},w,h);\n  const labels=scene.shapes.filter(x=>x.kind==='colourTick').map(x=>x.raw);expected=p.points.length;extra={colourDomain:scene.colourBar.domain,colourTicks:labels,colourTexts:scene.shapes.filter(x=>x.kind==='colourTick').map(x=>x.text)};if(!scene.colourBar.domain.every(x=>extra.colourTexts.includes(String(x))))throw Error('Displayed colour endpoint precision lost');\n  if(!scene.colourBar.domain.every(x=>labels.includes(x)))throw Error('Missing colour range endpoint');\n }\n if(scene.rendered!==expected||/\\b(?:NaN|Infinity|undefined)\\b/.test(R.svg(scene)))throw Error('Nonfinite scene or incorrect record count');\n const cv=document.querySelector('canvas');cv.width=scene.width;cv.height=scene.height;R.canvas(scene,cv.getContext('2d'));\n return {rendered:scene.rendered,width:scene.width,height:scene.height,...extra};\n}"
followup_cases = {
    "error3d": "X,Y,Z,Z_sigma\\n1,1,2,20\\n2,2,4,0.1".replace("\\n", "\n"),
    "li_endpoint": (folder / "Li6_11_AMe2026_halo_charge_radii.csv").read_text(encoding="utf-8"),
    "colour_endpoints": "X,Y,Colour\\n1,2,-123456789\\n2,3,100000000\\n3,4,123456789".replace("\\n", "\n"),
}
followup_results = []
with sync_playwright() as pw:
    browser = getattr(pw, a.browser).launch()
    for w, h in [(320,560),(850,620),(1440,760)]:
        for kind, raw in followup_cases.items():
            page = browser.new_page(viewport={"width":w+24,"height":h+24}, device_scale_factor=1)
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            try:
                page.set_content('<!doctype html><meta charset="utf-8"><style>body{margin:0;background:white}canvas{display:block}</style><canvas></canvas>')
                for name in ("nuclear-3d-core.js","nuclear-3d-render.js"):
                    page.add_script_tag(path=str(root / "static/js" / name))
                record = page.evaluate(followup_program, {"kind":kind,"raw":raw,"w":w,"h":h})
                assert not errors, (kind, errors)
                name = f"{a.browser}_followup_{kind}_{w}.png"
                page.locator("canvas").screenshot(path=str(a.out / name), animations="disabled")
                followup_results.append({"file":name,"case":kind,**record})
            finally:
                page.close()
    browser.close()
(a.out / "FOLLOWUP_RESULTS.json").write_text(json.dumps({"browser":a.browser,"source_commit":subprocess.check_output(["git","rev-parse","HEAD"],cwd=root,text=True).strip(),"cases":followup_results},ensure_ascii=False,indent=2))
print("PASS",a.browser,len(followup_results),"targeted uncertainty, label and colour-scale screenshots")
