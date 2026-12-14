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


def run_mobile_navigation_audit(browser, base, serve=None):
    """Six languages and actual generated routes, with narrow touch viewports."""
    cases = [
        ('', 320, None),
        ('publications/', 375, None),
        ('talks/', 390, None),
        ('facilities/', 430, None),
        ('daily/', 390, None),
        ('projects/', 320, None),
        ('group/', 375, None),
        ('posts/', 390, None),
        ('cv/', 430, None),
        ('lab/', 320, '.zg-learning-links'),
        ('zh-hans/lab/', 390, '.zg-learning-links'),
        ('fi/research/', 375, '.zg-learning-links'),
        ('de/games/', 390, '.zg-learning-links'),
        ('ja/research/', 430, '.zg-learning-links'),
        ('fr/lab/', 390, '.zg-learning-links'),
        ('trap_funs/', 320, '#tf-tabs'),
        ('CoN_PT/', 390, '#conpt-tabs'),
    ]
    count = 0
    for path,width,selector in cases:
        context = browser.new_context(viewport={'width':width,'height':844}, has_touch=True, service_workers='block')
        if serve: context.route('**/*',serve)
        page = context.new_page()
        try:
            response=page.goto(base+path,wait_until='domcontentloaded',timeout=90000)
            assert response and response.ok, (path, response.status if response else None)
            if selector:
                page.locator(selector).first.wait_for(state='visible',timeout=30000)
            page.evaluate('document.fonts.ready.then(() => true)')
            n=assert_navigation(page,selector) if selector else 0
            # The normal site header is separate from generated standalone pages.
            if path not in ('trap_funs/', 'CoN_PT/'):
                header = page.evaluate("""() => {
                  const nav=document.querySelector('header nav:has(>.zg-nav-right)');
                  if (!nav) return {present:false,ok:false};
                  const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
                  const r=nav.getBoundingClientRect(), a=[...nav.children].filter(visible).map(e=>e.getBoundingClientRect());
                  const inside=a.every(b=>b.left>=r.left-2&&b.right<=r.right+2);
                  const separated=a.every((b,i)=>a.slice(i+1).every(c=>Math.min(b.right,c.right)-Math.max(b.left,c.left)<=1||Math.min(b.bottom,c.bottom)-Math.max(b.top,c.top)<=1));
                  return {present:true,ok:inside&&separated&&r.left>=-2&&r.right<=innerWidth+2};
                }""")
                assert header['ok'], (path,width,header)
                n+=1
            if path=='':
                menu=page.locator('#menu-button')
                menu.press('Enter')
                assert page.locator('#menu-controller').is_checked()
                page.keyboard.press('Escape')
                assert not page.locator('#menu-controller').is_checked()
            if path.endswith('games/'):
                page.locator('.zg-topic-nav').first.wait_for(state='visible',timeout=30000)
                n+=assert_navigation(page,'.zg-topic-nav,.zg-local-tabs')
                advanced=page.locator('#g-mr [data-local-tab="advanced"]')
                if advanced.count():
                    advanced.click()
                    assert advanced.get_attribute('aria-selected')=='true'
                    assert page.locator('#g-mr > [data-local-panel="advanced"]').is_visible()
            if path=='trap_funs/':
                tabs=page.locator('#tf-tabs [role=tab]')
                for i in range(tabs.count()):
                    tab=tabs.nth(i);tab.click()
                    assert tab.get_attribute('aria-selected')=='true'
                    groups=page.locator('.zg-local-tabs:visible')
                    if groups.count(): n+=assert_navigation(page,'.zg-local-tabs')
            if path=='CoN_PT/':
                page.locator('#conpt-tab-periodic').click()
                assert page.locator('#conpt-tab-periodic').get_attribute('aria-selected')=='true'
                page.locator('#g-ptable .zg-local-tabs').wait_for(state='visible',timeout=60000)
                n+=assert_navigation(page,'#g-ptable .zg-local-tabs')
            count+=n
            print('PASS mobile navigation',path,width,n,flush=True)
        finally:
            context.close()
    print('PASS responsive navigation',len(cases),'page cases;',count,'control checks',flush=True)
