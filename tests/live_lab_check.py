#!/usr/bin/env python3
"""Read-only public browser acceptance. No asset interception or private credentials."""
import json,sys,traceback
from pathlib import Path
from urllib.parse import urlsplit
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

out=Path("live-lab-evidence");out.mkdir(exist_ok=True)
results=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    for width,height in [(1200,900),(390,844)]:
        context=browser.new_context(viewport={"width":width,"height":height},service_workers="block")
        candidate_route(context)
        page=context.new_page()
        errors=[];failed=[];responses=[]
        def monitor(p):
            p.on("pageerror",lambda e: errors.append(str(e)))
            p.on("requestfailed",lambda r: failed.append({"url":r.url,"failure":r.failure}) if urlsplit(r.url).netloc==urlsplit(base).netloc else None)
            p.on("response",lambda r: responses.append({"url":r.url,"status":r.status,"type":r.headers.get("content-type",""),"encoding":r.headers.get("content-encoding","")}) if urlsplit(r.url).netloc==urlsplit(base).netloc and ("/js/" in r.url or "/data/" in r.url or "/lab" in r.url) else None)
        monitor(page);context.on("page",lambda p: monitor(p) if p!=page else None)
        rec={"width":width,"url":base,"cases":[],"errors":errors,"failed":failed,"responses":responses}
        try:
            page.goto(base+"lab/#nuclide-chart",wait_until="domcontentloaded",timeout=60000)
            page.wait_for_function("document.querySelector('#nuclide-chart')?.dataset.chartReady==='true'",timeout=90000)
            chart=page.locator("#nuclide-chart")
            plot=chart.locator("canvas.nc-plot:not(.nc-residual)")
            def check(name,fn):
                try:
                    detail=fn()
                    rec["cases"].append({"name":name,"pass":True,"detail":detail})
                    print("CANDIDATE PASS" if candidate else "LIVE PASS",width,name,detail,flush=True)
                except Exception as e:
                    rec["cases"].append({"name":name,"pass":False,"error":str(e)})
                    print("LIVE FAIL",width,name,str(e),flush=True)
                    try: page.screenshot(path=str(out/f"{width}-{name}.png"))
                    except Exception: pass
            def clear_example():
                mine=chart.locator(".nc-mine")
                mine.evaluate("(e)=>e.open=true")
                chart.locator("[name=nc-colour]").select_option("me")
                toggle=mine.locator("[name=nc-mine-use-examples]")
                toggle.check()
                choice=mine.locator("[name=nc-mine-example]")
                page.wait_for_function("document.querySelector('[name=nc-mine-example]').options.length>1",timeout=30000)
                values=choice.locator("option").evaluate_all("(opts)=>opts.map(o=>o.value).filter(Boolean)")
                preferred=next((x for x in ("JYFLTRAP_2021_2026_scope.csv","JYFLTRAP_Ag95_96_96m_97_mass_excess_2024.csv","NuDat3_E2plus_first.csv") if x in values),values[0])
                choice.select_option(preferred)
                page.wait_for_function("document.querySelector('.nc-mine-status').dataset.mineReady==='true'",timeout=30000)
                mine.locator("[data-nc=mine-clear]").click()
                assert mine.locator("[name=nc-mine-text]").input_value()==""
                assert not toggle.is_checked()
                assert chart.locator("[name=nc-colour]").input_value()=="me","Clear did not restore evaluated colour mode"
                assert chart.locator("[name=nc-pq]").input_value()!="mine"
                assert not chart.locator("[data-series=mine]").is_checked()
                return "evaluated chart restored"
            def tin():
                panel=chart.locator(".nc-measured")
                if panel.get_attribute("open") is None:panel.locator("summary").first.click()
                panel.locator("[data-mass=clear]").click()
                chart.locator("[name=nc-pchain]").select_option("N")
                chart.locator("[name=nc-pq]").select_option("s2n")
                chart.locator("[name=nc-exp-filter]").select_option("affected")
                chart.locator("[name=nc-max-sigma]").fill("0.001")
                panel.locator("[data-mass=demo]").click()
                page.wait_for_function("()=>{const p=document.querySelector('canvas.nc-plot:not(.nc-residual)');return p?.dataset.selectedNuclide==='116Sn'&&p.dataset.selectedAmePoint==='true'&&Number(p.dataset.renderedLoadedCount)>0}",timeout=30000)
                return plot.evaluate("(e)=>Object.assign({},e.dataset)")
            def popup():
                search=chart.locator("[name=nc-search]");search.fill("116Sn");search.press("Enter")
                chart.locator("[name=nc-pchain]").select_option("Z")
                chart.locator("[name=nc-pq]").select_option("me")
                chart.locator(".nc-model-series").evaluate("(e)=>e.closest('details').open=true")
                chart.locator("[data-model-series=frdm2012]").check()
                page.wait_for_function("Number(document.querySelector('canvas.nc-plot:not(.nc-residual)').dataset.modelPoints)>0",timeout=30000)
                link=chart.locator("[data-workspace-open=plot]")
                if not link.count():link=chart.get_by_role("button",name="Open independent plot window",exact=True)
                with context.expect_page(timeout=15000) as opened:link.click()
                child=opened.value
                try:
                    child.wait_for_load_state("domcontentloaded",timeout=60000)
                    child.wait_for_function("document.querySelector('#nuclide-chart')?.dataset.chartReady==='true'",timeout=90000)
                    child.wait_for_function("()=>{const p=document.querySelector('canvas.nc-plot:not(.nc-residual)');return p?.dataset.selectedNuclide==='116Sn'&&p.dataset.selectedAmePoint==='true'&&Number(p.dataset.modelPoints)>0}",timeout=30000)
                    return child.url
                finally: child.close()
            check("upper-clear",clear_example);check("tin",tin);check("popup",popup)
        except Exception as e:
            rec["cases"].append({"name":"initialize","pass":False,"error":str(e)})
            print("LIVE INITIALIZATION FAIL",width,str(e),flush=True)
            try:page.screenshot(path=str(out/f"{width}-initialization.png"))
            except Exception:pass
        finally:
            results.append(rec);context.close()
    browser.close()
(out/"results.json").write_text(json.dumps(results,indent=2,ensure_ascii=False))
print(json.dumps([{"width":r["width"],"cases":r["cases"],"errors":r["errors"],"failed":r["failed"][:20]} for r in results],ensure_ascii=False),flush=True)
sys.exit(0 if all(len(r["cases"])==3 and all(c["pass"] for c in r["cases"]) and not r["errors"] for r in results) else 1)
