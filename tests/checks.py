from playwright.sync_api import sync_playwright
from pathlib import Path
import time,traceback,sys
root=Path(__file__).resolve().parents[1]
out=root/'tests/output'
out.mkdir(exist_ok=True)
url=(root/'dist/Paper Wishes - Moonlit Town.html').as_uri()
P=sync_playwright().start()
b=P.chromium.launch(channel="msedge")
page=b.new_page(viewport={'width':1280,'height':720},offline=True)
errors=[]
page.on('pageerror',lambda e:print('ERROR',e,flush=True) or errors.append(str(e)))
page.set_default_timeout(2800)
page.goto(url)
E=page.evaluate
def a(k):page.locator('[data-do="'+k+'"]:visible').first.click()
def press(k):page.keyboard.press(k)
def snap(n,d=390):
 page.wait_for_timeout(d)
 page.screenshot(path=out/('check-'+str(n)+'.jpg'),quality=89)
def end():
 print('errors',errors,flush=True)
 b.close()
 P.stop()
