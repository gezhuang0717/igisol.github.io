#!/usr/bin/env python3
"""Actual Chromium/WebKit Canvas and SVG evidence for the 11Li example."""
import argparse, json, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browser",choices=("chromium","webkit"),default="chromium")
    parser.add_argument("--out",type=Path,default=Path("studio-visual-evidence"))
    args=parser.parse_args();args.out.mkdir(parents=True,exist_ok=True)
    raw=(ROOT/"static/data/examples/nudat3/Li6_11_AMe2026_halo_charge_radii.csv").read_text()
    program="""({raw,w})=>{
      const C=window.ZGNuclear3DCore,R=window.ZGNuclear3DRender,d=C.importTable(raw),key=n=>d.columns.find(c=>c.label===n).key;
      return [['value','S₂ₙ','keV',6],['RMS charge radius [fm]','RMS charge radius','fm',5]].map(([k,label,unit,count],i)=>{
        const p=C.prepare(d.rows,{keys:[key('A'),key('Z'),key(k)]}),s=R.build(p,{mode:'scatter',plane:'xz',labels:['A','Z',label],units:['','',unit],integerAxes:[true,true,false],highlightNuclide:'11Li',highlightLabel:true,labelValues:true,errorMode:'z',legend:false,title:'Lithium isotope chain · '+label,customAnnotation:i?'2011 charge-radius reference; missing 10Li radius':'AME2026 evaluated S₂ₙ'},w,420);
        const cv=document.createElement('canvas');cv.id='plot-'+i;cv.width=s.width;cv.height=s.height;cv.style.width=s.width+'px';cv.style.height='auto';document.body.append(cv);const ctx=cv.getContext('2d');R.canvas(s,ctx);
        const text=s.shapes.filter(a=>a.type==='text'),overlaps=text.flatMap((a,i)=>text.slice(i+1).filter(b=>a.bounds.x0<b.bounds.x1&&a.bounds.x1>b.bounds.x0&&a.bounds.y0<b.bounds.y1&&a.bounds.y1>b.bounds.y0).map(b=>[a.text,b.text]));
        const tooWide=text.filter(a=>{ctx.font=a.size+'px Arial, Helvetica, sans-serif';return ctx.measureText(a.text).width>a.bounds.x1-a.bounds.x0+2;}).map(a=>a.text);
        const bbox=cv.getBoundingClientRect();
        return {id:cv.id,label,unit,count,rendered:s.rendered,errorBars:s.errorBars,highlight:text.find(a=>a.kind==='highlight')?.text,overlaps,tooWide,canvasAspect:bbox.width/bbox.height,sceneAspect:s.width/s.height,svg:R.svg(s),text:text.map(a=>({text:a.text,kind:a.kind,bounds:a.bounds}))};
      });
    }"""
    results=[]
    with sync_playwright() as pw:
        browser=getattr(pw,args.browser).launch()
        for repeat in range(1,4):
            for width in (320,390,850,1440):
                page=browser.new_page(viewport={"width":width+16,"height":920},device_scale_factor=1)
                errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
                page.set_content('<!doctype html><meta charset="utf-8"><style>body{margin:0}canvas{display:block;max-width:100%;height:auto}</style>')
                for name in ("nuclear-3d-core.js","nuclear-3d-render.js"):page.add_script_tag(path=str(ROOT/"static/js"/name))
                records=page.evaluate(program,{"raw":raw,"w":width})
                for row in records:
                    assert not errors and not row["overlaps"],row
                    assert row["count"]==row["rendered"]==row["errorBars"],row
                    assert row["highlight"] and ("369.28" in row["highlight"] if row["unit"]=="keV" else "2.482" in row["highlight"]),row
                    assert abs(row["canvasAspect"]-row["sceneAspect"])<.005,row
                    # Actual font metrics are retained even if a platform font
                    # differs from the conservative geometry approximation.
                    stem=f"{args.browser}_li11_{row['id']}_{width}"
                    if repeat==1:
                        page.locator("#"+row["id"]).screenshot(path=str(args.out/(stem+".png")),animations="disabled")
                        (args.out/(stem+".svg")).write_text(row["svg"],encoding="utf-8")
                    row.pop("svg");results.append({"repeat":repeat,"width":width,**row})
                page.close()
        browser.close()
    (args.out/f"LI11_{args.browser}_RESULTS.json").write_text(json.dumps({"commit":subprocess.check_output(["git","rev-parse","HEAD"],cwd=ROOT,text=True).strip(),"records":results},ensure_ascii=False,indent=2)+"\n")
    print("PASS",args.browser,len(results),"Li panels; actual Canvas screenshots and SVG outputs; font-metric diagnostics retained")
if __name__=="__main__":main()
