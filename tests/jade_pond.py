"""Offline checks for all three tones and both Jade Pond difficulty settings."""
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "tests" / "output"
OUT.mkdir(exist_ok=True)
GAME = ROOT / "dist" / "Paper Wishes - Moonlit Town.html"

# Capture the same geometry the canvas uses for the printed ink, not just the
# width of the advance box. Keep each test frame synchronous with rendering.
CHECK = """([expert, chinese]) => {
  hard = expert
  zh = chinese
  const board = document.querySelector('#riverboard')
  const ctx = board.getContext('2d')
  const original = ctx.fillText
  const rows = []
  ctx.fillText = function(str, x, y) {
    const m = this.measureText(str)
    rows.push({str, center:x + (m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2, y, font:this.font})
    original.call(this,str,x,y)
  }
  let result
  try {
    for(let i=0;i<sounds.length;i++){
      rows.length = 0
      g.goal = i
      g.choices = [2,0,3]
      g.run = g.duration * 0.39
      drawRiver()
      const header = rows.find(r=>r.str.endsWith('   '+sounds[i][1]))
      if(!header || Math.abs(header.center-580)>0.55 || header.font.includes('Georgia'))
        throw Error('Header alignment: '+sounds[i][1])
      const pinyin = rows.filter(r=>['yú','yǔ','yù'].includes(r.str))
      if (pinyin.length !== (expert?0:3)) throw Error('Unexpected pinyin count')
      for(const [n,py] of pinyin.entries()){
        const han = rows.find(r=>r.str===sounds[g.choices[n]][0] && r.y>100)
        if(!han || Math.abs(han.center-py.center)>0.55 || Math.abs(py.center-(1070-826*.39))>0.55 ||
          py.y-han.y!==28 || py.str!==sounds[g.choices[n]][1] || py.font.includes('Georgia'))
          throw Error('Tile alignment: '+JSON.stringify({han,py}))
      }
      if(i===2) result=board.toDataURL()
    }
  } finally {ctx.fillText = original}
  return result.split(',')[1]
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    page = browser.new_page(offline=True)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(GAME.as_uri())
    for button in ("roam", "poi1", "begin"):
        page.locator(f'[data-do="{button}"]').first.click()
    for expert in (False, True):
        for chinese in (False, True):
            frame = page.evaluate(CHECK, [expert, chinese])
            name = f'pond-{"expert" if expert else "classic"}-{"zh" if chinese else "en"}.png'
            (OUT / name).write_bytes(base64.b64decode(frame))
    assert not errors, errors
    browser.close()
print("PASS: 10 clues, 2 languages, 2 difficulty settings")

