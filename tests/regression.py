from checks import *
import re
def check(expr):
 assert E(expr),expr
def state(x):check('mode==='+repr(x))
try:
 a('roam');a('rules');a('hard');a('timers');a('set-grid-5');a('set-speed-1.65');a('returnRules');page.reload()
 check('hard&&clockless&&rules.grid===5&&rules.speed===1.65')
 a('tour');check('!hard');a('home');check('hard')
 a('studio');a('preview');page.locator('#sig').fill('Robin');page.locator('#wishTxt').fill('Safe travels!')
 a('design');a('preset');check('art.name==="Robin" && art.wish==="Safe travels!"')
 n=E("art.lines.length")
 a('clean');check('art.lines.length===0');a('undo');check('art.lines.length==='+str(n));a('redo');check('!art.lines.length')
 a('undo');a('shape2');a('undo');check('art.lines.length==='+str(n));a('redo');check('art.shape===2')
 a('map');a('wish');a('useCard');check("launchText==='Safe travels!'")
 page.locator('#skyInput').fill('福'*72);press('Enter');check('sent&&launchText.length===72')
 a('map');a('poi0');a('begin');a('hint');a('hint');check('g.cost===10')
 E('g.pick=g.mask.slice();act("hint")');check("g.stage===0&&g.cost===10")
 a('check');check('g.stage===1')
 a('pause');a('skip');a('map');state('map')
 a('poi3');a('begin');check('g.time===Infinity')
 a('vaseHint');a('vaseHint');check('g.cost===10')
 page.locator('[data-do=tile0]').drag_to(page.locator('[data-do=tile1]'));check('g.actions===1&&g.sel===-1')
 a('map');a('exitMap');a('rules');a('presetRules');a('returnRules');a('home')
 a('tour');snap('tour');a('riddles');a('solo')
 for j in range(4):
  state('intro');a('begin');a('pause');a('skip');a('onward')
 state('end');check('!main.innerText.includes("riddle")')
 a('quit');a('tour');a('sprint');E('tick(12.1)');state('reveal')
 for i in range(7):
  a('next');press('x');press('j')
 a('next');state('end');check('!main.innerText.includes("Lantern riddles")')
 a('quit');a('tour');a('riddles');a('duel');snap('first')
 a('begin');a('pause');a('skip');a('ask');snap('riddle')
 press('z');a('lang');press('j');snap('reveal')
 check('points[0]===25 && points[1]===25')
 a('home');a('quit');a('tour');snap('tourzh')
 a('home');a('lang');a('roam');a('poi2');a('onlyQuiz');a('v00');a('next');a('v01');a('next');state('map')
 issues=E("""()=>{let issues=[]; team=true;roam=false;rules.names=['WWWWWWWW','星河照月长桥夜游'];for(zh of [true,false]){for(idx=0;idx<4;idx++){for(question of [...base[idx],...extra]){for(mode of ['quiz','reveal']){votes=mode==='quiz'?[-1,-1]:[1,2];render();let r=document.querySelector('.quiz').getBoundingClientRect();if(r.top<68||r.bottom>719)issues.push([question.q[0],r.top,r.bottom])}}}}return issues}""")
 print('layout',issues)
 print('issues',errors)
 assert not errors
finally:end()
