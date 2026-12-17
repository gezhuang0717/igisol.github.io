#!/usr/bin/env python3
"""Isolated UI contract replay using production shell and element-handler code.
Synthetic coordinates and stub chart renderer; NOT an evaluated-data/site test.
Run: python3.12 tests/shell_workspace_browser_fixture.py
"""
from pathlib import Path
import tempfile
import csv
import io
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
src=(root/'static/js/nuclide-chart.js').read_text()
install=(root/'tools/CoN_PT_install.py').read_text()
def extract(a,b):
    i=src.index(a)
    return src[i:src.index(b,i)]
css=install.split('CSS = """',1)[1].split('"""',1)[0]
prefix="""
const MAGIC=[2,8,20,28,50,82,126],PQ={},panels=[];
const pq=document.createElement('select');function plotChain(r){if(r)document.body.dataset.chain=r[2];}
const ptab=document.querySelector('.nc-ptable'),T={known:'known',ptnote:'counts'};
const EL=Array.from({length:118},(_,i)=>[i+1,'E'+(i+1),'Element '+(i+1)]);
const rows=EL.map(([z,s])=>[z,z,s,0,0,0,99]),gateAllows=()=>true,pass=()=>true;
let selectedState,pin,hover;const search=document.querySelector('#search'),pchain=document.querySelector('#chain');
function resetChainForJump(){} function zoomTo(r){document.body.dataset.zoom=r[0];}function showCard(r){document.body.dataset.card=r[0];}function revealChart(){}
window.zgExport={save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();}};
"""
js=prefix+extract('  const valenceDefs =','  const EXPQ =')+extract('  const shellCodec=','  pq.innerHTML')+extract('  function ptPos(Z) {','  /* ---------- exports ---------- */')+"""
buildPT();shellPanel(document.querySelector('#shell1'));shellPanel(document.querySelector('#shell2'));
"""
with tempfile.TemporaryDirectory() as td:
    path=Path(td)/'fixture.html'
    path.write_text('<!DOCTYPE html><html lang="en"><style>'+css+'</style><div id="conpt-chart"><input id="search"><select id="chain"><option value="N">N</option><option value="Z">Z</option></select><h3>Element navigation</h3><div class="nc-ptable"></div><div id="shell1"></div><div id="shell2"></div></div><script>'+js+'</script>',encoding='utf-8')
    with sync_playwright() as pw:
        options={'executable_path':os.environ['CHROMIUM_BIN']} if 'CHROMIUM_BIN' in os.environ else {}
        browser=pw.chromium.launch(headless=True,**options)
        for width in (390,1200):
            p=browser.new_page(viewport={'width':width,'height':900},accept_downloads=True)
            errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
            p.goto(path.as_uri())
            g=p.locator('.nc-ptable');assert g.is_visible() and g.locator('button').count()==118
            for z in (26,50,118):
                g.locator(f'[data-z="{z}"]').click()
                assert p.locator('body').get_attribute('data-zoom')==str(z)
                assert p.locator('body').get_attribute('data-card')==str(z)
                assert p.locator('#chain').input_value()=='Z'
            p.locator('.nc-element-picker').select_option('28')
            assert p.locator('body').get_attribute('data-chain')=='E28'
            shell=p.locator('#shell1 [data-shell-workspace]');shell.locator('summary').first.click()
            shell.locator('[aria-label="Shell policy example"]').select_option('2')
            assert p.evaluate('window.ZGShells.shells.N.includes(34)') is False
            shell.locator('[data-shell-apply]').click()
            assert p.evaluate('window.ZGShells.shells.N.includes(34)')
            assert '34' in p.locator('#shell2 [data-shell-n]').input_value()
            shell.get_by_text('Save / load closure table (CSV / TXT)',exact=True).click()
            with p.expect_download() as ev:shell.locator('[data-shell-save="txt"]').click()
            saved=Path(ev.value.path()).read_bytes()
            shell.locator('[data-shell-reset]').click()
            shell.locator('[data-shell-file]').set_input_files({'name':'policy.txt','mimeType':'text/plain','buffer':saved})
            p.wait_for_function("document.querySelector('#shell1 [data-shell-status]').textContent.includes('staged')")
            assert p.evaluate('window.ZGShells.shells.N.includes(34)') is False
            shell.locator('[data-shell-apply]').click()
            assert p.evaluate('window.ZGShells.shells.N.includes(34)')
            shell.get_by_text('Coordinate examples / user input / count report',exact=True).click()
            shell.locator('[data-shell-coordinate-example]').select_option('ca')
            shell.locator('[data-shell-count]').click()
            assert shell.locator('tbody tr').count()==9
            with p.expect_download() as ev:shell.locator('[data-shell-count-save="csv"]').click()
            rows=list(csv.DictReader(io.StringIO(Path(ev.value.path()).read_text())))
            assert rows[6]['N']=='34' and rows[6]['val_n_near']=='0' and len(rows)==9
            shell.locator('[data-shell-n]').fill('8,2')
            shell.locator('[data-shell-apply]').click()
            assert p.evaluate('window.ZGShells.shells.N.includes(34)') and 'increasing' in shell.locator('[data-shell-status]').inner_text()
            assert not errors,errors
            print(f'PASS {width}px: 118 tiles, click/dropdown, staged import, apply/reset, sibling sync, file downloads, invalid rejection')
            p.close()
        browser.close()
