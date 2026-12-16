#!/usr/bin/env python3
"""Check real built/public navigation geometry and click behaviour on phones.

Scientific tables and canvases may scroll locally. Navigation labels must not
escape their controls or collide with adjacent controls. Run both engines.
"""
import argparse
import json
import mimetypes
import re
from pathlib import Path
from urllib.parse import urlsplit, unquote

from playwright.sync_api import sync_playwright, expect

NAV = 'nav.zg-learning-links,nav.zg-topic-nav,.zg-local-tabs[role=tablist],#tf-tabs,#conpt-tabs,.profile .buttons,.dc-bar'
CHECK = """(selector)=>{
 const errors=[]; let items=0,groups=0;
 const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';
 const collide=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
 for(const g of document.querySelectorAll(selector)){
   if(!visible(g))continue;
   groups++;
   const box=g.getBoundingClientRect();
   const children=[...g.children].filter(e=>e.matches('button,a')&&visible(e));
   for(const [i,e] of children.entries()){
     items++;
     const r=e.getBoundingClientRect(),label=e.textContent.trim();
     if(r.height<43.5)errors.push('short: '+label);
     if(r.left<box.left-1||r.right>box.right+1||r.top<box.top-1||r.bottom>box.bottom+1)errors.push('outside group: '+label);
     if(r.left< -2||r.right>document.documentElement.clientWidth+2)errors.push('outside viewport: '+label);
     const walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
     for(let node=walker.nextNode();node;node=walker.nextNode()){
       if(!node.textContent.trim()||!visible(node.parentElement))continue;
       const range=document.createRange();range.selectNodeContents(node);
       for(const t of range.getClientRects()){
         if(t.width>0&&(t.left<r.left-2||t.right>r.right+2||t.top<r.top-2||t.bottom>r.bottom+2))errors.push('text outside: '+label);
       }
     }
     for(const other of children.slice(i+1))if(collide(r,other.getBoundingClientRect()))errors.push('overlap: '+label+' / '+other.textContent.trim());
   }
 }
 const header=document.querySelector('header nav:has(>.zg-nav-right)');
 if(header){
   const title=header.firstElementChild,controls=header.querySelector('.zg-nav-right');
   if(title&&controls&&collide(title.getBoundingClientRect(),controls.getBoundingClientRect()))errors.push('header title / controls overlap');
 }
 return {items,groups,errors,scrollWidth:document.documentElement.scrollWidth};
}"""

def main():
    parser=argparse.ArgumentParser()
    mode=parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--built',type=Path)
    mode.add_argument('--live',action='store_true')
    parser.add_argument('--base-url',required=True)
    parser.add_argument('--browser',choices=('chromium','webkit'),default='chromium')
    args=parser.parse_args()
    base=args.base_url.rstrip('/')+'/'
    origin=urlsplit(base)
    root=args.built.resolve() if args.built else None

    def serve(route):
        u=urlsplit(route.request.url)
        if (u.scheme,u.netloc)!=(origin.scheme,origin.netloc) or not u.path.startswith(origin.path):
            return route.abort()
        p=(root/unquote(u.path[len(origin.path):])).resolve()
        if not p.is_relative_to(root):return route.fulfill(status=403,body='Outside build')
        if p.is_dir():p=p/'index.html'
        if not p.is_file():return route.fulfill(status=404,body='Missing built asset')
        return route.fulfill(path=p,content_type=mimetypes.guess_type(str(p))[0] or 'application/octet-stream')

    languages={'en':'','zh':'zh-hans/','fi':'fi/','de':'de/','ja':'ja/','fr':'fr/'}
    expected={'research/':'nav.zg-learning-links','lab/':'nav.zg-learning-links','games/':'nav.zg-topic-nav','daily/':'.dc-bar'}
    cases=[]
    for lang,prefix in languages.items():
        for path in ('research/','lab/','games/'):
            cases.append((390,lang,prefix+path,expected[path]))
        for folder,selector in (('trap_funs','#tf-tabs'),('CoN_PT','#conpt-tabs')):
            cases.append((390,lang,folder+'/'+('' if lang=='en' else lang+'.html'),selector))
    # Databases is an intentional site-specific page on the ion-trap site.
    # All common routes remain mandatory; publish.py independently checks links.
    common_paths=['','daily/','posts/','publications/','talks/','facilities/','projects/','group/','cv/']
    if origin.path.rstrip('/').endswith('/traps.github.io'):
        common_paths.append('databases/')
    for path in common_paths:
        cases.append((390,'en',path,expected.get(path,'header')))
    for width in (320,430,844):
        for path,selector in (('de/lab/','nav.zg-learning-links'),('fr/games/','nav.zg-topic-nav'),('trap_funs/fi.html','#tf-tabs')):
            cases.append((width,'de' if path.startswith('de/') else 'fr' if path.startswith('fr/') else 'fi',path,selector))

    def measure(page,tag,required=True):
        result=page.evaluate(CHECK,NAV)
        if required:assert result['items']>0,(tag,'no visible navigation')
        assert not result['errors'],(tag,result)
        return result

    results=[]
    with sync_playwright() as pw:
        browser=getattr(pw,args.browser).launch()
        for width,lang,path,selector in cases:
            context=browser.new_context(viewport={'width':width,'height':430 if width>=800 else 900},has_touch=True,is_mobile=True,device_scale_factor=1,service_workers='block')
            if root:context.route('**/*',serve)
            page=context.new_page()
            try:
                response=page.goto(base+path,wait_until='domcontentloaded',timeout=90000)
                assert response and response.ok,(path,response.status if response else None)
                page.locator(selector).first.wait_for(state='visible',timeout=60000)
                tag=f'{args.browser} {width} {lang} {path}'
                result=measure(page,tag,selector!='header')
                assert page.evaluate("matchMedia('(max-width:760px), (max-width:1000px) and (hover:none) and (pointer:coarse)').matches"),tag
                # Check all outer trap tabs. The existing scientific suites test the
                # simulation parameters, this test verifies each visible navigation.
                if selector=='#tf-tabs':
                    tabs=page.locator('#tf-tabs [role=tab]')
                    for tab in tabs.all():
                        tab.tap(timeout=20000)
                        expect(tab, f'{tag}: {tab.inner_text()} selected after touch').to_have_attribute('aria-selected','true',timeout=5000)
                        panel=tab.get_attribute('aria-controls')
                        assert panel and page.locator('#'+panel).is_visible(),(tag,panel)
                        measure(page,tag+' '+tab.inner_text())
                elif selector=='#conpt-tabs':
                    tab=page.locator('#conpt-tabs [role=tab]').last
                    tab.tap(timeout=20000)
                    expect(tab, f'{tag}: {tab.inner_text()} selected after touch').to_have_attribute('aria-selected','true',timeout=5000)
                    assert page.locator('#'+tab.get_attribute('aria-controls')).is_visible(),tag
                    measure(page,tag+' periodic')
                # A local tab must activate its actual panel, not just change its colour.
                for local in page.locator('[data-local-tabs]:visible').all():
                    tabs=local.locator(':scope > .zg-local-tabs [data-local-tab]:visible')
                    if tabs.count()<2:continue
                    tab=tabs.last
                    expect(tab, f'{tag}: local tab wired').to_have_attribute('aria-controls',re.compile(r'.+-panel$'),timeout=10000)
                    tab.tap(timeout=20000)
                    expect(tab, f'{tag}: {tab.inner_text()} selected after touch').to_have_attribute('aria-selected','true',timeout=5000)
                    key=tab.get_attribute('data-local-tab')
                    assert local.locator(':scope > [data-local-panel="'+key+'"]').is_visible(),(tag,key)
                    measure(page,tag+' '+key)
                results.append(dict(result,case=tag))
                print('PASS',tag,result['items'],flush=True)
            finally:context.close()
        browser.close()
    print(json.dumps({'browser':args.browser,'cases':len(results),'initial_controls':sum(r['items'] for r in results),'results':results},ensure_ascii=False),flush=True)

if __name__=='__main__':main()
