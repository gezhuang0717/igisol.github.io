from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='static'))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--no-sandbox'])
 for width in [390,1280]:
  p=b.new_page(viewport=dict(width=width,height=850))
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto('http://127.0.0.1:%s/oes/'%server.server_port)
  p.wait_for_selector('svg',timeout=4000)
  print(width,p.inner_text('#value'),p.inner_text('#error'))
  assert '131.54550' in p.inner_text('#value')
  assert '12.20322' in p.inner_text('#error') and '26.14400' in p.inner_text('#error')
  for i in range(17):
   p.select_option('#q',index=i)
   assert p.locator('#terms tr').count()>=3 and p.inner_text('#formula')
   assert p.locator('svg').count()==1
  for i in range(8):p.locator('#examples button').nth(i).click()
  for name in ['save','svg']:
   with p.expect_download(timeout=3000) as download:p.click('#'+name)
   assert download.value.path().stat().st_size>100
  assert not errors,errors
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 b.close()
server.shutdown()
