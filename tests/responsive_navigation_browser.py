"""Responsive navigation geometry and action checks; use a real browser.

Called by the existing Studio browser acceptance, both built and live.
Does not inspect or modify scientific source data.
"""
GEOMETRY = r"""selector => {
  const visible = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const issues = [], groups = [];
  for (const host of document.querySelectorAll(selector)) {
    if (!visible(host)) continue;
    const h = host.getBoundingClientRect();
    const children = [...host.children].filter(e => e.matches('a,button') && visible(e));
    if (!children.length) continue;
    groups.push({name:host.id || host.className, count:children.length});
    if (h.left < -2 || h.right > innerWidth + 2 || host.scrollWidth > host.clientWidth + 2)
      issues.push(['group overflow', host.id || host.className, h.left, h.right, host.scrollWidth, host.clientWidth]);
    const rects = children.map(e => e.getBoundingClientRect());
    children.forEach((e,i) => {
      const b = rects[i], label = e.textContent.trim();
      if (b.height < 43.5 || b.left < h.left - 2 || b.right > h.right + 2 || b.top < h.top - 2 || b.bottom > h.bottom + 2)
        issues.push(['control bounds',label,b.width,b.height]);
      const walker = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (!node.textContent.trim() || !visible(node.parentElement)) continue;
        const range = document.createRange(); range.selectNodeContents(node);
        for (const r of range.getClientRects())
          if (r.width > 0 && (r.left < b.left - 2 || r.right > b.right + 2 || r.top < b.top - 2 || r.bottom > b.bottom + 2))
            issues.push(['text outside control',label,r.width,b.width]);
      }
      for (let j=i+1;j<rects.length;j++) {
        const c=rects[j];
        if (Math.min(b.right,c.right)-Math.max(b.left,c.left)>1 && Math.min(b.bottom,c.bottom)-Math.max(b.top,c.top)>1)
          issues.push(['overlap',label,children[j].textContent.trim()]);
      }
    });
  }
  return {groups,issues};
}"""


def assert_navigation(page, selector):
    result = page.evaluate(GEOMETRY, selector)
    assert result['groups'], (page.url, selector, 'no visible controls')
    assert not result['issues'], (page.url, page.viewport_size, result['issues'])
    return sum(g['count'] for g in result['groups'])


def activate_tab(page, tab, panel):
    """Actual touch activation; wait for its own state, never force a click."""
    from playwright.sync_api import expect
    tab.evaluate("(e)=>e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})")
    tab.tap(timeout=30000)
    expect(tab).to_have_attribute('aria-selected','true',timeout=20000)
    expect(panel).to_be_visible(timeout=20000)


def check_local_tabs(page):
    from playwright.sync_api import expect
    n=0
    for local in page.locator('[data-local-tabs]:visible').all():
        expect(local).to_have_attribute('data-local-tabs-ready','true',timeout=30000)
        tabs=local.locator(':scope > .zg-local-tabs [data-local-tab]:visible')
        if tabs.count()<2:
            continue
        selected=local.locator(':scope > .zg-local-tabs [data-local-tab][aria-selected="true"]')
        initial=selected.get_attribute('data-local-tab')
        tab=tabs.last
        if tab.get_attribute('data-local-tab')==initial:
            tab=tabs.first
        key=tab.get_attribute('data-local-tab')
        activate_tab(page,tab,local.locator(':scope > [data-local-panel="'+key+'"]'))
        n+=assert_navigation(page,'.zg-local-tabs')
        restore=local.locator(':scope > .zg-local-tabs [data-local-tab="'+initial+'"]')
        activate_tab(page,restore,local.locator(':scope > [data-local-panel="'+initial+'"]'))
        n+=2
    return n


def run_mobile_navigation_audit(browser, base, serve=None):
    """Actual site routes in all six languages, portrait and touch landscape."""
    from playwright.sync_api import expect
    cases=[
        ('',320,None),('publications/',375,None),('talks/',390,None),
        ('facilities/',430,None),('daily/',390,'.dc-bar'),('projects/',320,None),
        ('group/',375,None),('posts/',390,None),('cv/',430,None),
        ('lab/',320,'.zg-learning-links'),('trap_funs/',320,'#tf-tabs'),
        ('CoN_PT/',390,'#conpt-tabs'),
    ]
    langs={'en':'','zh':'zh-hans/','fi':'fi/','de':'de/','ja':'ja/','fr':'fr/'}
    for lang,prefix in langs.items():
        for path,selector in [('research/','.zg-learning-links'),('lab/','.zg-learning-links'),('games/','.zg-topic-nav')]:
            cases.append((prefix+path,390,selector))
        for folder,selector in [('trap_funs','#tf-tabs'),('CoN_PT','#conpt-tabs')]:
            cases.append((folder+'/'+('' if lang=='en' else lang+'.html'),390,selector))
    for path,selector in [('',None),('de/lab/','.zg-learning-links'),('fr/games/','.zg-topic-nav'),('trap_funs/fi.html','#tf-tabs'),('CoN_PT/fr.html','#conpt-tabs'),('daily/','.dc-bar')]:
        cases.append((path,844,selector))
    cases=list(dict.fromkeys(cases))
    count=0
    for path,width,selector in cases:
        height=390 if width>=800 else 844
        context=browser.new_context(viewport={'width':width,'height':height},has_touch=True,is_mobile=True,device_scale_factor=1,service_workers='block')
        if serve:context.route('**/*',serve)
        page=context.new_page()
        try:
            response=page.goto(base+path,wait_until='domcontentloaded',timeout=90000)
            assert response and response.ok,(path,response.status if response else None)
            assert page.evaluate("matchMedia('(max-width:760px), (max-width:1000px) and (hover:none) and (pointer:coarse)').matches"),(path,width,'mobile CSS media query')
            if selector:
                page.locator(selector).first.wait_for(state='visible',timeout=30000)
            page.evaluate('document.fonts.ready.then(() => true)')
            n=assert_navigation(page,selector) if selector else 0
            standalone=path.startswith(('trap_funs/','CoN_PT/'))
            if not standalone:
                header=page.evaluate("""() => {
                  const nav=document.querySelector('header nav:has(>.zg-nav-right)');
                  if(!nav)return {present:false,ok:false};
                  const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
                  const r=nav.getBoundingClientRect(),a=[...nav.children].filter(visible).map(e=>e.getBoundingClientRect());
                  const inside=a.every(b=>b.left>=r.left-2&&b.right<=r.right+2);
                  const separated=a.every((b,i)=>a.slice(i+1).every(c=>Math.min(b.right,c.right)-Math.max(b.left,c.left)<=1||Math.min(b.bottom,c.bottom)-Math.max(b.top,c.top)<=1));
                  return {present:true,ok:inside&&separated&&r.left>=-2&&r.right<=innerWidth+2};
                }""")
                assert header['ok'],(path,width,header)
                n+=1
            if path=='':
                menu=page.locator('#menu-button')
                control=page.locator('#menu-controller')
                close=page.locator('[data-zg-menu-close]')
                expect(menu).to_have_attribute('data-zg-menu-ready','true')
                if width==320:
                    # Only Traps currently offers Databases. A configured route
                    # must exist; an intentionally absent route is not a failure.
                    has_db=page.locator('#menu-wrapper a[href]').evaluate_all("(a)=>a.some(e=>new URL(e.href).pathname.split('/').filter(Boolean).at(-1)==='databases')")
                    if has_db:cases.append(('databases/',390,None))
                    else:print('INFO Databases not offered in this site menu',flush=True)
                def state(open):
                    if open:expect(control).to_be_checked()
                    else:expect(control).not_to_be_checked()
                    expect(menu).to_have_attribute('aria-expanded',str(open).lower())
                menu.press('Enter');state(True)
                page.keyboard.press('Escape');state(False)
                assert page.evaluate("document.activeElement.id")== 'menu-button'
                menu.press('Space');state(True)
                close.press('Enter');state(False)
                menu.locator('div').first.tap();state(True)
                close.tap();state(False)
                n+=3
            if path.endswith(('games/','lab/')):
                n+=check_local_tabs(page)
            if path.startswith('trap_funs/'):
                tabs=page.locator('#tf-tabs [role=tab]')
                for i in range(tabs.count()):
                    tab=tabs.nth(i)
                    panel_id=tab.get_attribute('aria-controls')
                    assert panel_id,(path,i,'missing aria-controls')
                    activate_tab(page,tab,page.locator('#'+panel_id))
                    if page.locator('.zg-local-tabs:visible').count():
                        n+=assert_navigation(page,'.zg-local-tabs')
                n+=tabs.count()
            if path.startswith('CoN_PT/'):
                tab=page.locator('#conpt-tab-periodic')
                panel_id=tab.get_attribute('aria-controls')
                assert panel_id
                activate_tab(page,tab,page.locator('#'+panel_id))
                page.locator('#g-ptable .zg-local-tabs').wait_for(state='visible',timeout=60000)
                n+=assert_navigation(page,'#g-ptable .zg-local-tabs')
            count+=n
            print('PASS mobile navigation',path,width,n,flush=True)
        finally:context.close()
    print('PASS responsive navigation',len(cases),'page cases;',count,'control checks',flush=True)
