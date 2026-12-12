#!/usr/bin/env python3
"""Real browser acceptance of the shared 3D Studio, on a built tree or deployed site."""
import argparse, csv, io, json, mimetypes, tempfile, time, zipfile
from pathlib import Path
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
mode=parser.add_mutually_exclusive_group(required=True)
mode.add_argument("--built",type=Path)
mode.add_argument("--live",action="store_true")
parser.add_argument("--base-url",required=True)
args=parser.parse_args()
base=args.base_url.rstrip("/")+"/"
origin=urlsplit(base)
prefix=origin.path.rstrip("/")+"/"
fixture="Z,N,value,sigma,w,second\n50,66,-2,0.1,1,1\n50,66,2,0.2,3,2\n51,67,4,0.3,-1,\n"

def serve(route):
    u=urlsplit(route.request.url)
    if (u.scheme,u.netloc)!=(origin.scheme,origin.netloc) or not u.path.startswith(prefix):
        route.abort();return
    root=args.built.resolve()
    p=(root/unquote(u.path[len(prefix):])).resolve()
    if not p.is_relative_to(root):
        route.fulfill(status=403,body="Outside tree");return
    if p.is_dir():p=p/"index.html"
    if not p.is_file():route.fulfill(status=404,body="Missing "+str(p.name));return
    route.fulfill(status=200,path=str(p),content_type=mimetypes.guess_type(str(p))[0] or "application/octet-stream")

def diagnostics(page):
    return page.evaluate("""()=>{
      const h=document.querySelector('[data-nc-studio]'),r=document.querySelector('[data-nuclide-chart]');
      return {url:location.href,open:h?.open,studio:h?{...h.dataset}:null,chart:r?.dataset.chartReady,chartError:r?.dataset.chartError,
              core:!!window.ZGNuclear3DCore,renderer:!!window.ZGNuclear3DRender,adapter:!!r?.zgNuclearStudio,
              source:h?.querySelector('[data-studio=source]')?.value,status:h?.querySelector('.ns-status')?.textContent,
              scripts:[...document.scripts].filter(x=>/nuclear-3d/.test(x.src)).map(x=>x.src)};
    }""")

def ready(page, count=None, panels=None):
    """Poll the observable committed UI state, not the browser animation clock.

    Optional expected counts are checked in Python; an error state fails immediately.
    Requiring positive rendered points prevents an empty panel from passing.
    """
    deadline = time.monotonic() + 120.0
    while True:
        evidence = diagnostics(page)
        state = evidence.get("studio") or {}
        if state.get("studioState") == "error":
            raise AssertionError(evidence)
        points = int(state.get("studioPoints") or 0)
        actual_panels = int(state.get("studioPanels") or 0)
        rendered = int(state.get("studioRendered") or 0)
        if (state.get("studioState") == "ready" and points > 0
                and rendered > 0 and actual_panels > 0
                and (count is None or points == count)
                and (panels is None or actual_panels == panels)):
            return evidence
        if time.monotonic() >= deadline:
            print("STUDIO WAIT DIAGNOSTICS", json.dumps(evidence, ensure_ascii=False), flush=True)
            raise AssertionError("Studio readiness criteria not met")
        time.sleep(0.1)

def receipt(page, action):
    with page.expect_download(timeout=60000) as ev:action.click()
    d=ev.value
    assert d.failure() is None
    return Path(d.path()).read_bytes()

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for path,width in [("lab/",1200),("zh-hans/lab/",390),("CoN_PT/",850)]:
        context=browser.new_context(viewport={"width":width,"height":920},accept_downloads=True,service_workers="block")
        if args.built:context.route("**/*",serve)
        page=context.new_page();errors=[]
        page.on("pageerror",lambda e:(errors.append(str(e)),print('STUDIO PAGEERROR',str(e),flush=True)))
        page.on('console',lambda msg:print('STUDIO CONSOLE',msg.text,flush=True) if msg.type=='error' and 'Studio' in msg.text else None)
        page.on('requestfailed',lambda req:print('STUDIO REQUEST FAILED',req.url,req.failure,flush=True) if 'nuclear-3d' in req.url else None)
        try:
            page.goto(base+path,wait_until="domcontentloaded",timeout=90000)
            page.wait_for_function("document.querySelector('[data-nuclide-chart]')?.dataset.chartReady==='true'",timeout=120000)
            root=page.locator("[data-nuclide-chart]")
            studio=root.locator("[data-nc-studio]")
            assert studio.count()==1
            assert root.get_attribute("data-uncertainty-notation")=="plusminus"
            assert root.get_attribute("data-mass-display-precision")=="full"
            page.wait_for_function("document.querySelector('[data-nc-studio]')?.dataset.studioMounted==='true' || document.querySelector('[data-nc-studio]')?.dataset.studioState==='error'",timeout=30000)
            assert studio.get_attribute('data-studio-mounted')=='true',diagnostics(page)
            if not studio.evaluate('(e)=>e.open'):studio.locator('summary').first.click()
            assert studio.evaluate('(e)=>e.open'),diagnostics(page)
            ready(page)
            print('PASS Studio initial source',path,json.dumps(diagnostics(page),ensure_ascii=False),flush=True)
            assert studio.locator("[data-studio=notation]").input_value()=="plusminus"
            assert studio.locator("[data-studio=showSigma]").is_checked()
            assert studio.locator("[data-studio=source]").input_value()=="ame"
            assert int(studio.get_attribute("data-studio-points"))>1000
            loc=lambda n:studio.locator("[data-studio="+n+"]")
            action=lambda n:studio.locator("[data-studio-action="+n+"]")
            loc("local-text").evaluate("(e)=>e.closest('details').open=true")
            loc("local-text").fill(fixture);action("apply-local").click()
            page.wait_for_function("document.querySelector('[data-nc-studio] [data-studio=source]').value==='local'")
            ready(page,3)
            for name,value in [("x","c0"),("y","c1"),("z","c2"),("weight","c4")]:
                loc(name).select_option(value);ready(page,3)
            loc("bins").fill("2");loc("bins").press("Tab")
            loc("mode").select_option("heat-weighted");loc("plane").select_option("xy")
            page.wait_for_function("document.querySelector('[data-nc-studio]').dataset.studioMode==='heat-weighted'")
            raw=receipt(page,action("bins-csv"))
            bins=list(csv.DictReader(io.StringIO(raw.decode("utf-8-sig"))))
            assert sum(int(x["count"]) for x in bins)==3
            assert sum(int(x["weightCount"]) for x in bins)==2
            assert abs(float(next(x for x in bins if x["count"]=="2")["weightedMean"])-1)<1e-12
            assert next(x for x in bins if x["count"]=="1")["weightedMean"]==""
            loc("mode").select_option("scatter")
            loc("plane").select_option("3d")
            for _ in range(3):
                loc("notation").select_option("parentheses")
                assert root.get_attribute("data-uncertainty-notation")=="parentheses"
                loc("showSigma").uncheck()
                assert root.get_attribute("data-uncertainty-visible")=="false"
                loc("showSigma").check();loc("notation").select_option("plusminus")
                assert root.get_attribute("data-uncertainty-notation")=="plusminus"
            before=list(csv.DictReader(io.StringIO(receipt(page,action("csv")).decode("utf-8-sig"))))
            assert len(before)==3
            assert [float(row['weight_value']) for row in before]==[1,3,-1],before
            assert [row['weight_status'] for row in before]==['positive','positive','nonpositive_excluded'],before
            assert all(row['weight_column']=='w' and row['panel']=='1' for row in before),before
            assert before[0]['z_raw_value_token']=='raw:-2',before[0]
            loc("mode").select_option("hist3d")
            page.wait_for_function("document.querySelector('[data-nc-studio]').dataset.studioMode==='hist3d'")
            loc("mode").select_option("scatter")
            loc("plane").select_option("yz")
            page.wait_for_function("document.querySelector('[data-nc-studio]').dataset.studioPlane==='yz'")
            after=list(csv.DictReader(io.StringIO(receipt(page,action("csv")).decode("utf-8-sig"))))
            assert before==after,"Plot style altered numerical data"
            loc("multi").check();loc("extra1").select_option("c5");ready(page,2,2)
            assert [int(x) for x in studio.locator("canvas[data-studio-canvas]").evaluate_all("(a)=>a.map(e=>e.dataset.points)")]==[2,2]
            loc("multi").uncheck();ready(page,3,1)
            for kind in ["xlsx","svg","png","pdf"]:
                data=receipt(page,action(kind))
                if kind=="xlsx":
                    with zipfile.ZipFile(io.BytesIO(data)) as z:
                        assert z.testzip() is None
                        assert "xl/worksheets/sheet1.xml" in z.namelist()
                elif kind=="svg":assert b"<svg" in data and b"NaN" not in data
                elif kind=="png":assert data.startswith(b"\x89PNG\r\n\x1a\n")
                else:assert data.startswith(b"%PDF-")
            settings=receipt(page,action("save-settings"))
            assert b"local_table" in settings
            action("clear-local").click();ready(page)
            loc("settings-file").set_input_files({"name":"studio-session.txt","mimeType":"text/plain","buffer":settings})
            ready(page,3,1)
            assert loc("source").input_value()=="local"
            assert loc("weight").input_value()=="c4"
            assert not errors,errors
            assert studio.evaluate("(e)=>e.scrollWidth<=e.clientWidth+4"),"Studio horizontal overflow"
            print("PASS Studio browser case",path,width,"3 reversible format cycles, weighted bins, multi-panel cohort, exports and restored local session",flush=True)
        except Exception:
            print('STUDIO FAILURE',path,width,json.dumps(diagnostics(page),ensure_ascii=False),'page errors',errors,flush=True)
            raise
        finally:context.close()
    browser.close()
