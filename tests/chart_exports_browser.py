#!/usr/bin/env python3
"""Real browser acceptance of the chart exports, using the exact built website.
No remote services or credentials are required; all downloads are temporary.
Run: python tests/chart_exports_browser.py public https://example.test/base/
"""
import csv
import mimetypes
import json
from pathlib import Path
import struct
import sys
import tempfile
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright

PUBLIC=Path(sys.argv[1]).resolve()
BASE=sys.argv[2].rstrip("/")+"/"
ORIGIN=urlsplit(BASE)
PREFIX=ORIGIN.path.rstrip("/")+"/"
assert (PUBLIC/"lab/index.html").is_file(), PUBLIC
def local_asset(route):
    # Serve the exact production build under its intended origin, preserving SRI.
    # Never fetch a deployed or stale asset from the real website.
    u=urlsplit(route.request.url)
    if (u.scheme,u.netloc)!=(ORIGIN.scheme,ORIGIN.netloc):
        route.abort()
        return
    if not u.path.startswith(PREFIX):
        route.fulfill(status=404,body="Outside built site")
        return
    path=(PUBLIC/unquote(u.path[len(PREFIX):])).resolve()
    if not path.is_relative_to(PUBLIC):
        route.fulfill(status=403,body="Outside build")
        return
    if path.is_dir(): path=path/"index.html"
    if not path.is_file():
        route.fulfill(status=404,body="Missing built asset")
        return
    mime=mimetypes.guess_type(str(path))[0] or "application/octet-stream"
    route.fulfill(status=200,path=str(path),content_type=mime)


def png_size(path):
    with path.open("rb") as f: b=f.read(24)
    assert b[:8]==b"\x89PNG\r\n\x1a\n" and b[12:16]==b"IHDR", path
    w,h=struct.unpack(">II",b[16:24])
    assert w>100 and h>100, (w,h)
    return w,h

def get_download(page, button, dest, tag, suffix, timeout=45000):
    with page.expect_download(timeout=timeout) as pending:
        button.click()
    d=pending.value
    assert d.failure() is None, d.failure()
    assert d.suggested_filename.lower().endswith(suffix), d.suggested_filename
    path=dest/(tag+Path(d.suggested_filename).suffix)
    d.save_as(path)
    assert path.stat().st_size>0, path
    print("DOWNLOAD",tag,path.stat().st_size,flush=True)
    return path

def pdf_check(path):
    data=path.read_bytes()
    assert data.startswith(b"%PDF-") and data.rstrip().endswith(b"%%EOF")
    assert b"/Subtype /Image" in data

def csv_check(path, fields):
    with path.open(encoding="utf-8-sig",newline="") as f:
        rows=list(csv.reader(f))
    assert len(rows)>1 and len(rows[0])==len(set(rows[0])), path
    assert set(fields)<=set(rows[0]), (path,fields)
    assert all(len(r)==len(rows[0]) for r in rows[1:]), path
    return rows

with tempfile.TemporaryDirectory(prefix="chart-acceptance-") as tmp:
    temp=Path(tmp)
    url=BASE
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(headless=True,args=["--no-sandbox"])
            page=browser.new_page(viewport={"width":1200,"height":900},accept_downloads=True,service_workers="block")
            page.route("**/*",local_asset)
            errors=[];page.on("pageerror",lambda e:(errors.append(str(e)),print("PAGEERROR",str(e),flush=True)))
            page.on("console",lambda msg:print("BROWSER",msg.type,msg.text,flush=True) if msg.type=="error" else None)
            # Follow the real upper shortcut, not merely a constructed direct URL.
            page.goto(url+"lab/?evaluation=2026",wait_until="domcontentloaded",timeout=60000)
            shortcut=page.locator('.zg-learning-links a[href$="#nuclide-chart"]').first
            assert shortcut.count()==1, "Missing upper nuclear chart shortcut"
            shortcut.click()
            page.wait_for_function("()=>location.hash==='#nuclide-chart'")
            assert page.locator("#nuclide-chart").count()==1
            assert page.locator("#nuclear-chart").count()==1
            assert "evaluation=2026" in page.url, "Lab shortcut discarded selected evaluation"
            page.goto(url+"lab/#nuclear-chart",wait_until="domcontentloaded",timeout=60000)
            assert page.locator("#nuclear-chart").is_visible()
            page.goto(url+"lab/#nuclide-chart",wait_until="domcontentloaded",timeout=60000)
            chart=page.locator("#nuclide-chart")
            page.wait_for_function("()=>['true','false'].includes(document.querySelector('#nuclide-chart')?.dataset.chartReady)",timeout=60000)
            assert chart.get_attribute("data-chart-ready")=="true", (chart.get_attribute("data-chart-error"),errors)
            page.wait_for_function("()=>document.querySelector('[data-nc-reaction-status]')?.dataset.ready==='ready'",timeout=90000)
            assert chart.get_attribute("data-active-evaluation")=="2026"
            assert chart.locator("[name=nc-search]").input_value()=="100Sn","Default search must be a real editable value"
            assert chart.locator(".nc-card").is_hidden(),"Default text must not open the card automatically"
            colour=chart.locator("[name=nc-colour]")
            classes=chart.locator("[name=nc-classes]")
            edges=chart.locator("[name=nc-class-edges]")
            manual=chart.locator("[name=nc-range-manual]")
            assert colour.input_value()=="precb" and classes.is_checked() and classes.is_enabled()
            assert chart.locator("[name=nc-class-n]").input_value()=="9"
            assert edges.is_enabled() and manual.is_enabled()
            assert chart.locator("[name=nc-class-method]").input_value()=="manual"
            precision_before=chart.locator("canvas.nc-canvas").evaluate("(c)=>c.toDataURL()")
            edges.fill("0.01, 0.02, 0.05, 0.1, 1, 10, 50, 100")
            assert chart.locator("canvas.nc-canvas").evaluate("(c)=>c.toDataURL()")!=precision_before,"Precision edges did not recolour cells"
            manual.check()
            chart.locator("[name=nc-range-max]").fill("1")
            assert chart.locator(".nc-range-note").get_attribute("data-range-state")=="manual"
            assert chart.locator(".nc-range-note").get_attribute("data-range-hi")=="1"
            manual.uncheck()
            edges.fill("0.1, 1, 2, 5, 10, 50, 100, 200")
            classes.uncheck()
            assert chart.locator(".nc-legend .nc-ramp").count()==1
            classes.check()
            assert chart.locator(".nc-legend [data-class='8']").count()==1
            chart.locator("[name=nc-precision-preset]").select_option("paper")
            assert chart.locator("[name=nc-class-n]").input_value()=="7"
            assert chart.locator(".nc-legend [data-class='6']").count()==1
            assert chart.locator(".nc-legend [data-class='extrap']").count()==1
            chart.locator("[name=nc-precision-preset]").select_option("custom")
            assert chart.locator("[name=nc-class-n]").input_value()=="9"
            print("PASS precision presets and custom edges",flush=True)
            overlays=chart.locator(".nc-ovl input[data-drip],.nc-ovl input[data-opt],.nc-ovl input[data-path]")
            assert overlays.count()==8 and sum(x.is_checked() for x in overlays.all())==2
            assert chart.locator('[data-opt=nz]').is_checked() and chart.locator('[data-opt=magic]').is_checked()
            chart.locator('[data-nc-overlay-clear]').click()
            assert not any(x.is_checked() for x in overlays.all())
            chart.locator("[data-nc=fit]").click()
            canvas=chart.locator("canvas.nc-canvas")
            before=canvas.evaluate("(c)=>c.toDataURL()")
            assert before.startswith("data:image/png;base64,") and len(before)>1000, ("Invalid or empty chart canvas",canvas.evaluate("(c)=>({width:c.width,height:c.height,cssWidth:c._cw,cssHeight:c._ch,rect:c.getBoundingClientRect().toJSON()})"),errors)
            chart.locator("[data-opt=nz]").check()
            try:
                page.wait_for_function("""old=>{const c=document.querySelector('#nuclide-chart canvas.nc-canvas');return c.dataset.renderedGeometry?.split(',').includes('nz')&&c.toDataURL()!==old}""",arg=before,timeout=10000)
            except Exception:
                print("OVERLAY DIAGNOSTIC",page.evaluate("""()=>{const r=document.querySelector('#nuclide-chart'),c=r.querySelector('canvas.nc-canvas');return {width:c.width,height:c.height,cssWidth:c._cw,cssHeight:c._ch,geometry:c.dataset.renderedGeometry,checked:r.querySelector('[data-opt=nz]').checked,ready:r.dataset.chartReady,error:r.dataset.chartError,feedback:r.querySelector('[data-nc-overlay-feedback]').textContent}}"""),errors,flush=True)
                raise
            chart.locator("[data-opt=magic]").check()
            assert chart.locator("[data-nc-overlay-feedback]").get_attribute("data-count")=="2"
            chart.locator("[name=nc-colour]").select_option("year")
            page.wait_for_function("()=>document.querySelector('[data-nc-source-info]').textContent.includes('NUBASE2020:')&&document.querySelector('[data-nc-source-info]').textContent.includes('ready')")
            year_image=canvas.evaluate("(c)=>c.toDataURL()")
            chart.locator("[name=nc-axis-scale]").uncheck()
            assert canvas.evaluate("(c)=>c.toDataURL()")!=year_image,"Integer axes did not change pixels"
            chart.locator("[name=nc-axis-scale]").check()
            assert canvas.evaluate("(c)=>c.toDataURL()")==year_image,"Re-enabling N/Z numbers did not restore the chart"
            chart.locator("[name=nc-colour]").select_option("me")
            foreground=chart.locator("[name=nc-ame-foreground]")
            assert foreground.is_checked()
            chart.locator("[name=nc-model]").select_option("frdm2012")
            page.wait_for_function("()=>document.querySelector('#nuclide-chart canvas.nc-canvas').dataset.chartLayerMode==='evaluated-foreground'",timeout=90000)
            layered_image=canvas.evaluate("(c)=>c.toDataURL()")
            assert "AME2026" in chart.locator("[data-nc-source-info]").inner_text()
            assert "75%" in chart.locator("[data-nc-source-info]").inner_text()
            assert canvas.get_attribute("data-theory-opacity")=="0.75"
            assert chart.locator("[name=nc-theory-opacity]").get_attribute("max")=="1.00"
            foreground.uncheck()
            assert canvas.get_attribute("data-chart-layer-mode")=="pure-model"
            assert canvas.evaluate("(c)=>c.toDataURL()")!=layered_image
            foreground.check()
            assert canvas.get_attribute("data-chart-layer-mode")=="evaluated-foreground"
            chart.locator("[name=nc-theory-opacity]").evaluate("(e)=>{e.value=.55;e.dispatchEvent(new Event('input',{bubbles:true}))}")
            assert canvas.get_attribute("data-theory-opacity")=="0.55"
            assert canvas.evaluate("(c)=>c.toDataURL()")!=layered_image
            chart.locator("[name=nc-theory-opacity]").evaluate("(e)=>{e.value=1;e.dispatchEvent(new Event('input',{bubbles:true}))}")
            assert canvas.get_attribute("data-theory-opacity")=="1"
            assert canvas.evaluate("(c)=>c.toDataURL()")!=layered_image
            chart.locator("[name=nc-theory-opacity]").evaluate("(e)=>{e.value=.75;e.dispatchEvent(new Event('input',{bubbles:true}))}")
            assert canvas.evaluate("(c)=>c.toDataURL()")==layered_image
            chart.locator("[name=nc-model]").select_option("ame")
            page.wait_for_function("()=>document.querySelector('#nuclide-chart canvas.nc-canvas').dataset.chartLayerMode==='evaluated-only'")
            chart.locator("[data-nc=fit]").click()
            print("PASS model background, evaluated foreground, pure-model alternative and opacity",flush=True)
            chart.locator("[name=nc-export-colorbar]").check()
            withkey=png_size(get_download(page,chart.locator("[data-nc=png]"),temp,"chart-key",".png"))
            chart.locator("[name=nc-export-colorbar]").uncheck()
            bare=png_size(get_download(page,chart.locator("[data-nc=png]"),temp,"chart-no-key",".png"))
            assert withkey[0]==bare[0] and withkey[1]>bare[1],(withkey,bare)
            chart.locator("[name=nc-export-overlays]").uncheck()
            nolegends=png_size(get_download(page,chart.locator("[data-nc=png]"),temp,"chart-no-legends",".png"))
            assert bare[0]==nolegends[0] and bare[1]>nolegends[1],(bare,nolegends)
            chart.locator("[name=nc-export-overlays]").check()
            pdf_check(get_download(page,chart.locator("[data-nc=png] + button[data-pdf-export]"),temp,"chart-pdf",".pdf"))
            csv_check(get_download(page,chart.locator("[data-nc=csv]"),temp,"chart-data",".csv"),
                      ["mass_evaluation","state_evaluation","Z","N","ME_keV","dME_keV","Qbeta-_source"])
            chart.locator("[name=nc-search]").fill("100Sn")
            chart.locator("[data-nc=search-zoom]").click()
            assert "AME2026" in chart.locator(".nc-card").inner_text()
            assert chart.locator(".nc-state-references").count()==1
            assert "ENSDF:" in chart.locator(".nc-state-references").inner_text()
            assert chart.locator(".nc-state-references a[href*='nndc.bnl.gov/nsr']").count()==1
            # Printed reference fields are independent of the raw NUBASE ASCII.
            for nuclide,state_id,expected in [
                ("182Hf","72-110-0",["2004VO16","1983BU03","1974WA14","No published influence listed"]),
                ("102Tc","43-59-0",["79.8%","20.2%","100.0%","1982DE03","1969BL16"])]:
                chart.locator("[name=nc-search]").fill(nuclide)
                chart.locator("[data-nc=search-zoom]").click()
                evidence=chart.locator(".nc-published-evidence[data-ref-state='"+state_id+"'][data-ref-ready='true']")
                evidence.wait_for(state="visible",timeout=60000)
                body=evidence.inner_text()
                assert all(x in body for x in expected),(nuclide,body)
                assert evidence.locator("a[href*='nndc.bnl.gov/nsr/nsrlink.jsp']").count()>0
            # The exact reported 162Ta case: retain the same selected card and
            # publication rows while opening a viewport-sized native dialog.
            chart.locator("[name=nc-search]").fill("162Ta")
            chart.locator("[data-nc=search-zoom]").click()
            evidence=chart.locator(".nc-published-evidence[data-ref-state='73-89-0'][data-ref-ready='true']")
            evidence.wait_for(state="visible",timeout=60000)
            before_text=evidence.inner_text()
            assert all(x in before_text for x in ["1986RU05","1992HA10","1978SC26","1982DE11","1984SC06","1992ME10"]),before_text
            card=chart.locator(".nc-card")
            compact_width=card.bounding_box()["width"]
            card.evaluate("(e)=>e.dataset.expansionIdentity='same-card'")
            evidence.locator("[data-nc-expand=references]").click()
            modal=chart.locator("dialog.nc-expanded-dialog[open]")
            modal.wait_for(state="visible")
            box=modal.bounding_box()
            assert box["width"]>=1000 and box["width"]>2*compact_width,box
            assert modal.locator(".nc-card").get_attribute("data-expansion-identity")=="same-card"
            assert evidence.inner_text().replace("↙ Return to compact view","").strip()==before_text.replace("↗ Expand publications and influences","").strip()
            assert modal.locator(".nc-card").evaluate("(e)=>e.scrollHeight>e.clientHeight")
            saved=get_download(page,evidence.locator("[data-nc-evidence-save='csv']"),temp,"expanded-162Ta-csv",".csv")
            with saved.open(encoding="utf-8-sig",newline="") as stream:
                evidence_rows=list(csv.DictReader(stream))
            assert evidence_rows and all(r["state_id"]=="73-89-0" and r["edition"]=="2026" and r["export_schema"]=="ame2026-scientific-evidence-v3" for r in evidence_rows)
            assert {"associated_reference_role","associated_reference_keys","associated_doi_urls","associated_source_urls","related_resource_urls","doi_verification_sources"} <= set(evidence_rows[0])
            assert any(r["section"]=="input_equation_candidate" and "1986RU05" in r["reference_key"] for r in evidence_rows)
            assert all(not r["published_influence_percent"] for r in evidence_rows if r["section"]=="input_equation_candidate")
            report=get_download(page,evidence.locator("[data-nc-evidence-save='txt']"),temp,"expanded-162Ta-txt",".txt").read_text(encoding="utf-8-sig")
            for token in ["Scientific reference evidence","State ID: 73-89-0","1986RU05","5. AME I","6. INTERPRETATION"]:
                assert token in report,token
            page.keyboard.press("Escape")
            modal.wait_for(state="hidden")
            assert chart.locator(".nc-stage > .nc-card").get_attribute("data-expansion-identity")=="same-card"
            assert abs(card.bounding_box()["width"]-compact_width)<=2
            card.locator("[data-nc-expand=details]").click()
            modal.wait_for(state="visible")
            modal.locator(".nc-collapse-button").click()
            modal.wait_for(state="hidden")
            print("PASS expanded 162Ta publication reader: width, exact state, same card, CSV/TXT, Escape and collapse",flush=True)
            chart.locator("[name=nc-search]").fill("100Sn")
            chart.locator("[data-nc=search-zoom]").click()
            chart.locator("[name=nc-cell-labels]").select_option("identity")
            chart.locator("[name=nc-cell-zoom]").evaluate("(e)=>{e.value=75;e.dispatchEvent(new Event('input',{bubbles:true}))}")
            identity_image=canvas.evaluate("(c)=>c.toDataURL()")
            chart.locator("[name=nc-cell-labels]").select_option("adaptive")
            assert canvas.evaluate("(c)=>c.toDataURL()")!=identity_image,"Adaptive cell labels did not change rendered pixels"
            chart.locator("[name=nc-pq]").select_option("me")
            chart.locator("[name=nc-lines]").check()
            chart.locator("[name=nc-gap-lines]").check()
            chart.locator("[name=nc-import-lines]").check()
            style=chart.locator("[data-chain-figure-style] .zg-figure-style")
            style.locator("summary").first.click()
            style.locator("[data-figure-style=rasterWidth]").fill("1440")
            w,h=png_size(get_download(page,chart.locator("[data-nc=ppng]"),temp,"chain-png",".png"))
            assert w==1440,(w,h)
            pdf_check(get_download(page,chart.locator("[data-nc=ppng] + button[data-pdf-export]"),temp,"chain-pdf",".pdf"))
            rows=csv_check(get_download(page,chart.locator("[data-nc=pcsv]"),temp,"chain-csv",".csv"),
                           ["Z","N","value","uncertainty","source","figure_style_json","line_mode","gap_guides","connect_imported_points"])
            assert all(r[rows[0].index("gap_guides")]=="true" for r in rows[1:])
            assert all(r[rows[0].index("connect_imported_points")]=="true" for r in rows[1:])
            actions=style.locator(".zg-figure-actions button")
            assert actions.count()==3
            csv_check(get_download(page,actions.nth(0),temp,"style-csv",".csv"),["name","value"])
            txt=get_download(page,actions.nth(1),temp,"style-txt",".txt").read_text()
            assert "rasterWidth" in txt and "1440" in txt
            assert "rasterWidth\t1440" in txt
            # One actual recording, at a small canvas size, on browsers supporting recording.
            desktop_width=canvas.bounding_box()["width"]
            page.set_viewport_size({"width":390,"height":844})
            page.wait_for_function("()=>{const c=document.querySelector('#nuclide-chart canvas.nc-canvas');return c.getBoundingClientRect().width<=innerWidth}")
            assert canvas.bounding_box()["width"]<desktop_width
            assert page.evaluate("()=>document.querySelector('#nuclide-chart').getBoundingClientRect().right<=innerWidth+2"),"Chart overflows phone viewport"
            chart.locator("[data-nc=fit]").click()
            mobile_axes=chart.locator("[name=nc-axis-scale]")
            assert mobile_axes.is_visible() and mobile_axes.is_checked()
            mobile_with=canvas.evaluate("(c)=>c.toDataURL()")
            mobile_axes.uncheck()
            assert canvas.evaluate("(c)=>c.toDataURL()")!=mobile_with,"Mobile N/Z numbers did not hide"
            mobile_axes.check()
            assert canvas.evaluate("(c)=>c.toDataURL()")==mobile_with,"Mobile N/Z numbers did not restore"
            chart.locator("[name=nc-search]").fill("133Xe[m]")
            chart.locator("[data-nc=search-zoom]").click()
            assert not chart.locator(".nc-card").is_hidden()
            chart.locator("[name=nc-search]").fill("162Ta")
            chart.locator("[data-nc=search-zoom]").click()
            evidence=chart.locator(".nc-published-evidence[data-ref-state='73-89-0'][data-ref-ready='true']")
            evidence.wait_for(state="visible",timeout=60000)
            evidence.locator("[data-nc-expand=references]").click()
            modal=chart.locator("dialog.nc-expanded-dialog[open]")
            modal.wait_for(state="visible")
            box=modal.bounding_box()
            assert box["width"]>=370 and box["x"]>=0 and box["x"]+box["width"]<=392,box
            assert box["y"]>=0 and box["y"]+box["height"]<=846,box
            assert modal.locator(".nc-card").evaluate("(e)=>e.scrollWidth<=e.clientWidth+2")
            stacked=evidence.locator(".nc-reference-scroll[data-nc-ref-columns='8']")
            assert stacked.evaluate("(e)=>e.scrollWidth<=e.clientWidth+2")
            assert stacked.locator("tbody tr").first.evaluate("(e)=>getComputedStyle(e).display==='block'")
            assert stacked.locator("tbody td").first.get_attribute("data-label")
            assert stacked.locator("tbody td").first.evaluate("(e)=>getComputedStyle(e).display==='block'")
            assert evidence.get_attribute("data-ref-state")=="73-89-0"
            modal.locator(".nc-collapse-button").click()
            modal.wait_for(state="hidden")
            assert chart.locator(".nc-stage > .nc-card").is_visible()
            print("PASS mobile expanded publication reader: viewport and labeled stacked rows",flush=True)
            # Reconciled PR: use current v3 associated_* schema, not the superseded average_member_* fields.
            chart.locator("[name=nc-search]").fill("162Dy")
            chart.locator("[data-nc=search-zoom]").click()
            evidence=chart.locator(".nc-published-evidence[data-ref-state='66-96-0'][data-ref-ready='true']")
            evidence.wait_for(state="visible",timeout=60000)
            evidence.locator("[data-nc-expand=references]").click()
            modal=chart.locator("dialog.nc-expanded-dialog[open]")
            modal.wait_for(state="visible")
            for token in ["118.3%","100.0%","18.3%","1982IS05","1989SC31","2006FI.A"]:
                assert token in evidence.inner_text(),token
            for doi in ["10.1103/PhysRevC.25.3184","10.1016/0375-9474(89)90280-7"]:
                assert evidence.locator("a[href='https://doi.org/"+doi+"']").count()>0,doi
            assert evidence.locator("a[href*='Pub1263_web.pdf#page=56']").count()>0
            saved=get_download(page,evidence.locator("[data-nc-evidence-save='csv']"),temp,"mobile-162Dy-averages",".csv")
            with saved.open(encoding="utf-8-sig",newline="") as stream:
                dy_rows=list(csv.DictReader(stream))
            terms=[r for r in dy_rows if r["section"]=="published_equation_influence"]
            assert [r["published_influence_percent"] for r in terms]==["100.0","18.3"]
            assert terms[0]["associated_reference_role"]=="averaged_input_contributor" and not terms[0]["reference_key"]
            assert set(terms[0]["associated_reference_keys"].split(" | "))=={"1982IS05","1989SC31","2006FI.A"}
            assert all(not r["published_influence_percent"] for r in dy_rows if r["section"]=="input_equation_candidate")
            assert modal.locator(".nc-card").evaluate("(e)=>e.scrollWidth<=e.clientWidth+2")
            modal.locator(".nc-collapse-button").click()
            modal.wait_for(state="hidden")
            print("PASS mobile 162Dy: original 118.3 percent, three average members, DOI and chapter links, exact CSV",flush=True)
            if page.evaluate("()=>!!window.MediaRecorder && !!HTMLCanvasElement.prototype.captureStream"):
                movie=get_download(page,chart.locator("[data-nc=video]"),temp,"chart-tour",(".mp4",".webm"),timeout=90000)
                with movie.open("rb") as f: head=f.read(16)
                assert head[:4]==b"\x1a\x45\xdf\xa3" or head[4:8]==b"ftyp",head
            else:
                print("SKIP video: browser recording API unavailable",flush=True)
            # Test the actual opt-in example workflow on a clean mobile page.
            page.goto(url+"lab/#nuclide-chart",wait_until="domcontentloaded",timeout=60000)
            chart=page.locator("#nuclide-chart")
            page.wait_for_function("()=>document.querySelector('#nuclide-chart')?.dataset.chartReady==='true'",timeout=90000)
            chart.locator(".nc-mine > summary").click()
            toggle=chart.locator("[name=nc-mine-use-examples]")
            chooser=chart.locator("[name=nc-mine-example]")
            quantity=chart.locator("[name=nc-mine-quantity]")
            manual_file=chart.locator("[name=nc-mine-file]")
            status=chart.locator(".nc-mine-status")
            assert not toggle.is_checked() and chooser.is_disabled() and quantity.is_enabled() and manual_file.is_enabled()
            toggle.check()
            page.wait_for_function("()=>{const s=document.querySelector('[name=nc-mine-example]');return !s.disabled&&s.options.length===45}",timeout=60000)
            assert quantity.is_disabled() and manual_file.is_disabled()
            chooser.select_option("NuDat3_E2plus_first.csv")
            page.wait_for_function("()=>{const s=document.querySelector('.nc-mine-status');return s.dataset.mineReady==='true'&&s.dataset.mineRows==='666'}",timeout=60000)
            assert quantity.locator("option:checked").inner_text()==chooser.locator("option:checked").inner_text()
            assert chart.locator("[name=nc-mine-custom-unit]").input_value()=="keV"
            assert chart.locator("[name=nc-mine-scale]").input_value()=="log"
            chooser.select_option("JYFLTRAP_Ag95_96_96m_97_mass_excess_2024.csv")
            page.wait_for_function("()=>{const s=document.querySelector('.nc-mine-status');return s.dataset.mineAllRows==='4'&&s.dataset.mineRows==='3'}",timeout=60000)
            assert quantity.locator("option:checked").inner_text()==chooser.locator("option:checked").inner_text()
            chart.locator("[name=nc-mine-state]").select_option("m")
            assert status.get_attribute("data-mine-rows")=="1"
            assert status.get_attribute("data-mine-state")=="m"
            assert chart.locator("[data-nc=mine-append]").is_disabled()
            raw=chart.locator("[name=nc-mine-text]").input_value()
            toggle.uncheck()
            assert chooser.is_disabled() and quantity.is_enabled() and manual_file.is_enabled()
            assert chart.locator("[name=nc-mine-text]").input_value()==raw
            assert status.get_attribute("data-mine-all-rows")=="4"
            assert chart.locator(".nc-mine").evaluate("(e)=>e.scrollWidth<=e.clientWidth+2")
            print("PASS opt-in NuDat selector, synced quantity/unit, state switch, and manual editing",flush=True)

            # Save, clear and reload the actual downloaded session three times per format.
            series=chart.locator("[data-series=mine]")
            series.evaluate("(e)=>{e.checked=false;e.dispatchEvent(new Event('change',{bubbles:true}))}")
            source_text=chart.locator("[name=nc-mine-text]").input_value()
            settings_names=["nc-mine-quantity","nc-mine-unit","nc-mine-custom-unit","nc-mine-col","nc-mine-sigma","nc-mine-label","nc-mine-reference","nc-mine-state","nc-mine-scale"]
            snapshot=lambda:{n:chart.locator("[name="+n+"]").input_value() for n in settings_names}
            expected=snapshot()
            for iteration in range(3):
                for fmt,selector in [("csv","[data-nc=mine-save]"),("txt","[data-nc=mine-save-txt]")]:
                    saved=get_download(page,chart.locator(selector),temp,f"mine-session-{iteration}-{fmt}","."+fmt)
                    assert not series.is_checked(),"Saving must not re-enable an unchecked series"
                    chart.locator("[data-nc=mine-clear]").click()
                    assert not status.get_attribute("data-mine-ready")
                    manual_file.set_input_files(str(saved))
                    page.wait_for_function("()=>document.querySelector('.nc-mine-status').dataset.mineReady==='true'",timeout=60000)
                    assert snapshot()==expected,(fmt,snapshot(),expected)
                    assert chart.locator("[name=nc-mine-text]").input_value()==source_text
                    assert status.get_attribute("data-mine-rows")=="1" and status.get_attribute("data-mine-all-rows")=="4"
                    assert not series.is_checked(),"Restore must honor saved false"
            records=[{"Z":47,"N":49,"state":"g","value":-64656.69,"sigma":0.95,"unit":"keV"},{"Z":47,"N":49,"state":"m","value":-64541.7,"sigma":0,"unit":"keV"},{"Z":47,"N":50,"state":"g","value":-70935.3,"sigma":None,"unit":"keV"}]
            for fmt,sep in [("csv",","),("tsv","\t"),("txt","\t"),("json",None)]:
                path=temp/("manual."+fmt)
                if sep is None:path.write_text(json.dumps(records),encoding="utf-8")
                else:
                    with path.open("w",encoding="utf-8",newline="") as stream:
                        writer=csv.DictWriter(stream,fieldnames=list(records[0]),delimiter=sep)
                        writer.writeheader();writer.writerows(records)
                chart.locator("[data-nc=mine-clear]").click()
                manual_file.set_input_files(str(path))
                page.wait_for_function("()=>document.querySelector('.nc-mine-status').dataset.mineReady==='true'",timeout=60000)
                assert status.get_attribute("data-mine-all-rows")=="3",fmt
                assert status.get_attribute("data-mine-rows")=="2",fmt
                assert chart.locator("[name=nc-mine-custom-unit]").input_value()=="keV"
                chart.locator("[name=nc-mine-state]").select_option("m")
                assert status.get_attribute("data-mine-rows")=="1"
            chart.locator("[name=nc-mine-text]").fill("not a valid nuclide table")
            chart.locator("[data-nc=mine-save]").click()
            assert status.get_attribute("data-mine-ready")=="false"
            assert "Apply" in status.inner_text(),status.inner_text()
            print("PASS 3 x CSV/TXT browser session round trips, manual CSV/TSV/TXT/JSON and unapplied edit guard",flush=True)

            assert not errors,errors
            browser.close()
            print("PASS real browser: line controls, colorbar on/off, chart and chain PNG/PDF/CSV, style files, mobile search, supported video",flush=True)
    finally:
        pass
