#!/usr/bin/env python3
"""Verify actual remote CSV bytes/CORS and compare the lightweight browser to its full build."""
import csv
import hashlib
import json
import sys
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit,unquote
from playwright.sync_api import sync_playwright
import mimetypes

full,light,report=map(Path,sys.argv[1:4])
cfg=json.loads(report.read_text())
base="https://users.jyu.fi/~zgexy/"
raw=cfg["raw_example_base"]
cat=full/"data/examples/nudat3/catalogue.csv"
with cat.open(encoding="utf-8-sig",newline="") as f:
    rows={r["filename"]:r for r in csv.DictReader(f)}
remote={p:r for p,r in cfg["offloaded"].items() if r["reason"]=="Optional NuDat CSV"}
for rel,record in remote.items():
    name=Path(rel).name
    req=urllib.request.Request(raw+name,headers={"Origin":"https://users.jyu.fi","Accept-Encoding":"identity"})
    with urllib.request.urlopen(req,timeout=30) as resp:
        assert resp.headers.get("Access-Control-Allow-Origin") in ("*","https://users.jyu.fi"),name
        body=resp.read(5_000_001)
    assert hashlib.sha256(body).hexdigest()==record["sha256"],name
    assert body==(full/rel).read_bytes(),name
print("PASS actual immutable remote CSV/CORS/hash checks",len(remote),flush=True)
def route(r):
    url=r.request.url
    if url.startswith(raw):
        name=url[len(raw):]
        assert "data/examples/nudat3/"+name in remote
        r.continue_()
        return
    if not url.startswith(base):
        r.abort();return
    path=light/unquote(urlsplit(url).path.split("/~zgexy/",1)[1])
    if path.is_dir(): path=path/"index.html"
    if not path.is_file():r.fulfill(status=404,body="missing");return
    r.fulfill(status=200,path=str(path),content_type=mimetypes.guess_type(str(path))[0] or "application/octet-stream")

with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    for width,name in [(1200,"NuDat3_E2plus_first.csv"),(390,"NuDat3_binding_energy_per_nucleon.csv"),(1024,"NuDat3_Q_beta_minus.csv")]:
        context=browser.new_context(viewport={"width":width,"height":900},accept_downloads=True,service_workers="block")
        context.route("**/*",route)
        page=context.new_page()
        requests=[]
        page.on("request",lambda r:requests.append(r.url))
        page.goto(base+"lab/#nuclide-chart",wait_until="domcontentloaded",timeout=60000)
        page.wait_for_function("document.querySelector('#nuclide-chart')?.dataset.chartReady==='true'",timeout=90000)
        assert not any(u.startswith(raw) for u in requests)
        chart=page.locator("#nuclide-chart")
        chart.locator(".nc-mine").evaluate("(e)=>e.open=true")
        chart.locator("[name=nc-mine-use-examples]").check()
        page.wait_for_function("(name)=>Array.from(document.querySelector('[name=nc-mine-example]').options).some(o=>o.value===name)",arg=name,timeout=60000)
        chart.locator("[name=nc-mine-example]").select_option(name)
        page.wait_for_function("document.querySelector('.nc-mine-status').dataset.mineReady==='true'",timeout=60000)
        expected=(full/"data/examples/nudat3"/name).read_text(encoding="utf-8").replace("\r\n","\n")
        assert chart.locator("[name=nc-mine-text]").input_value()==expected
        assert int(chart.locator(".nc-mine-status").get_attribute("data-mine-rows"))>0
        assert raw+name in requests
        assert chart.locator("[name=nc-mine-custom-unit]").input_value()==rows[name]["unit"]
        chart.locator("[data-nc=mine-clear]").click()
        assert chart.locator("[name=nc-colour]").input_value()!="mine"
        print("PASS real remote browser load, exact source text, unit and Clear",width,name,flush=True)
        context.close()
    browser.close()
