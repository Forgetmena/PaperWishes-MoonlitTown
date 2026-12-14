from checks import *
import struct,base64,hashlib
def check(mode):assert E('mode')==mode,E('mode')
def voteRound():
 i=E('question.yes')
 press('zxc'[i])
 assert E('votes[0]===question.yes && mode!=="reveal"')
 press('jkl'[(i+1)%3])
 check('reveal');a('next')
def solve():
 while E("mode==='play'"):
  i=E('g.tiles.findIndex((v,i)=>v!==i)')
  j=E(f'g.tiles.indexOf({i})')
  a('tile'+str(i));a('tile'+str(j))
def download(id,dims):
 with page.expect_download() as d:a(id)
 path=d.value.path();data=path.read_bytes()
 assert struct.unpack('>II',data[16:24])==dims
 print('png',len(data),dims,flush=True)
try:
 snap('start');a('studio')
 a('clean');a('ink3')
 cv=page.locator('#paper').bounding_box()
 def draw(points):
  for i,(x,y) in enumerate(points):
   page.mouse.move(cv['x']+x*cv['width'],cv['y']+y*cv['height'],steps=4)
   if i==0: page.mouse.down()
  page.mouse.up()
 draw([(.53,.21),(.52,.15),(.53,.095),(.57,.15),(.6,.21),(.54,.28)])
 assert E('art.lines.length')==1
 a('brush2');draw([(.51,.38)])
 press('Control+z');assert E('art.lines.length')==1
 press('Control+y');assert E('art.lines.length')==2
 a('storeArt');download('png',(1920,1920))
 a('preview')
 page.locator('#wishTxt').fill('May good fortune come your way!')
 page.locator('#sig').fill('A & B')
 download('cardSave',(1800,1200));snap('export')
 a('home');page.reload();a('studio');assert E("art.name==='A & B'")
 a('shelf');a('restore0');a('openArt0');a('puzzlify');a('begin');snap('mosaic');solve();check('win')
 a('map');a('exitMap') if E('dlg.open') else None;a('rules');a('set-grid-5');a('set-speed-1.35');a('timers');a('returnRules')
 a('poi3')
 with page.expect_file_chooser() as f:a('import')
 f.value.set_files(str((root/'assets/town.png').resolve()))
 page.wait_for_timeout(800)
 assert E("imported&&customTiles")
 a('begin');assert E('g.n===5 && g.time===Infinity')
 snap('photo');solve();check('win');print("photo OK",flush=True)
 a('map');a('exitMap') if E('dlg.open') else None
 for n in range(4,7):
  a('poi'+str(n));a('answer0');a('readAgain');a('answer1');a('map')
 a('compose');check('music')
 for k in '123456':press(k)
 snap('lantern')
 a('memory');a('begin');E('while(g.watch) tick(.1)')
 for k in '123456':press(k)
 check('win')
 a('home');a('tour');page.locator('#red').fill('紅燭');page.locator('#jade').fill('清雅');a('duel')
 for j in range(4):
  check('intro');a('begin')
  if j==0:
   for _ in range(3):a('check')
   check('failed');a('retry')
   for stage in range(2):
    mask=E('g.mask')
    for i,v in enumerate(mask):
     if v:a('sq'+str(i))
    a('check')
  if j==1:E('while(mode==="play"){move(g.choices.indexOf(g.goal));tick(g.duration-g.run+.001)}')
  if j==2:
   for _ in range(3):
    E('while(g.watch)tick(.1)')
    for v in E('g.expected'):press(str(v+1))
  if j==3:solve()
  check('win');a('ask');voteRound();voteRound()
 check('end')
 assert E('points[0]===390 && points[1]===200')
 a('extra')
 for _ in range(8):voteRound()
 check('end');snap('end')
 assert E('points[0]===510')
 a('quit');a('lang');a('roam');snap('zh');a('studio');snap('zhstudio')
 a('map');a('album');snap('got')
 print(E('journal'))
 assert not errors
finally:end()
