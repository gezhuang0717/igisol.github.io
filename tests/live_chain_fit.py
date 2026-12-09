#!/usr/bin/env python3
"""Public HTTPS chain-fit acceptance, independent of the built-site fixture."""
import csv, io, json, math, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
base=sys.argv[1].rstrip("/")+"/"

# Candidate mode changes the browser response only, not the public webroot.
candidate="--candidate" in sys.argv[2:]
def candidate_route(context):
    if not candidate:return
    assets={name:(Path(__file__).resolve().parents[1]/"static/js"/name).read_bytes() for name in ("nuclide-chart.js","measured-masses-ui.js","chart-workspace.js")}
    import re
    from urllib.parse import urlsplit
    def serve(route):
        path=urlsplit(route.request.url).path
        name=path.rsplit("/",1)[-1]
        if urlsplit(route.request.url).netloc!=urlsplit(base).netloc or name not in assets:return route.continue_()
        route.fulfill(status=200,content_type="application/javascript",body=assets[name])
    context.route(re.compile(r"/js/(?:nuclide-chart|measured-masses-ui|chart-workspace)\.js(?:\?.*)?$"),serve)

out=Path("live-chain-fit-evidence");out.mkdir(exist_ok=True)
cases=[("116Sn","Z",50,60,70,"frdm2012","frdm",1200,900),
       ("96Ag","N",49,43,51,"ws4","ws4",390,844),
       ("208Pb","A",208,80,85,"frdm2012","frdm",1024,768)]
records=[]
def domain(rows):
    return [float(rows[0][k]) for k in ("axis_x0","axis_x1","axis_y0","axis_y1")]
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    for name,ch,coord,lo,hi,model,label,width,height in cases:
        ctx=browser.new_context(viewport={"width":width,"height":height},accept_downloads=True,service_workers="block")
        candidate_route(ctx)
        page=ctx.new_page()
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        rec={"nuclide":name,"chain":ch,"selected_range":[lo,hi],"viewport":[width,height],"model":model,"checks":[],"page_errors":errors}
        try:
            page.goto(base+"lab/#nuclide-chart",wait_until="domcontentloaded",timeout=60000)
            page.wait_for_function("document.querySelector('#nuclide-chart')?.dataset.chartReady==='true'",timeout=90000)
            root=page.locator("#nuclide-chart")
            c=lambda k:root.locator("[name=nc-"+k+"]")
            canvas=root.locator("canvas.nc-plot:not(.nc-residual)")
            c("search").fill(name);c("search").press("Enter");c("pchain").select_option(ch);c("pq").select_option("me")
            c("exp-filter").select_option("all");c("max-sigma").fill("")
            root.locator("[data-series=ame]").check()
            c("range").check()
            for k,v in [("c0",coord),("c1",coord),("x0",lo),("x1",hi)]:c(k).fill(str(v))
            root.locator(".nc-model-series").evaluate("(e)=>e.closest('details').open=true")
            model_control=root.locator("[data-model-series="+model+"]")
            model_control.check()
            page.wait_for_function("(label)=>{const p=document.querySelector('canvas.nc-plot:not(.nc-residual)'),s=document.querySelector('.nc-series-legend');return Number(p?.dataset.modelPoints)>0||s?.innerText.toLowerCase().includes(label)}",arg=label,timeout=60000)
            c("axis-errors").check();c("xscale").select_option("data");c("yscale").select_option("all")
            def export_points(tag):
                with page.expect_download(timeout=30000) as ev:root.locator("[data-nc=pcsv]").click()
                d=ev.value
                assert d.failure() is None,d.failure()
                dest=out/(name+"-"+tag+".csv");d.save_as(dest)
                return [r for r in csv.DictReader(io.StringIO(dest.read_text(encoding="utf-8-sig"))) if r["panel"]=="value"]
            before=export_points("selected")
            assert before and {"ame",model}<=set(r["series"] for r in before),"Missing AME or selected model points"
            xx=[float(r["x"]) for r in before]
            expected=domain(before)
            assert min(xx)>=lo and max(xx)<=hi and math.isclose(expected[0],min(xx)-1) and math.isclose(expected[1],max(xx)+1),(xx,expected)
            rec["selected_domain"]=expected
            for action in ("button","Home","double-click"):
                c("xscale").select_option("data");c("yscale").select_option("all")
                root.locator("[data-plot=in]").click()
                if action=="button":root.locator("[data-plot=fit]").click()
                elif action=="Home":canvas.focus();page.keyboard.press("Home")
                else:canvas.dblclick(position={"x":120,"y":100})
                after=export_points(action)
                actual=domain(after)
                same=all(math.isclose(a,b,abs_tol=1e-10) for a,b in zip(expected,actual))
                keep=c("range").is_checked() and [c(k).input_value() for k in ("c0","c1","x0","x1")]==list(map(str,[coord,coord,lo,hi])) and model_control.is_checked()
                fit=c("xscale").input_value()=="data" and c("yscale").input_value()=="all"
                complete=len(before)==len(after) and all(r.get("visible_in_axis","true").lower()=="true" for r in after)
                passed=same and keep and fit and complete
                result={"gesture":action,"pass":passed,"actual_domain":actual,"expected_domain":expected,"selection_preserved":keep,"correct_axis_modes":fit,"points_preserved":complete}
                rec["checks"].append(result)
                print("LIVE FIT",name,action,json.dumps(result),flush=True)
                if not passed:page.screenshot(path=str(out/(name+"-"+action+".png")))
        except Exception as e:
            rec["error"]=str(e);print("LIVE FIT ERROR",name,str(e),flush=True)
            try:page.screenshot(path=str(out/(name+"-error.png")))
            except Exception:pass
        finally:
            records.append(rec);ctx.close()
    browser.close()
(out/"results.json").write_text(json.dumps(records,indent=2))
passed=sum(c["pass"] for r in records for c in r["checks"])
print("CANDIDATE FIT ACCEPTANCE" if candidate else "LIVE FIT ACCEPTANCE",base,passed,"/ 9",flush=True)
sys.exit(0 if passed==9 and all(not r["page_errors"] for r in records) else 1)
