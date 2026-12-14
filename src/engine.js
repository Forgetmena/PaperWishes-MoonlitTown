
'use strict'
const $=s=>document.querySelector(s), main=$('main'),dlg=$('dialog'),stage=$('#stage');
function resize(){stage.style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1440,innerHeight/810)+')'}
onresize=resize;resize()
const icons={volume:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',home:'<path d="M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9"/>',help:'<path d="M7 8a5 5 0 1 1 7 4q-2 1-2 4m0 4v.2"/>',go:'<path d="M2 12h19m-7-7 7 7-7 7"/>',cut:'<circle cx="5" cy="6" r="3.3"/><circle cx="5" cy="18" r="3.3"/><path d="M7 8l14 12M7 16 21 4"/>'};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>'
let zh=false,sound=true,mode='home',idx=0,last=0,fx=[],disc=[],ac
const t=(a,b)=>zh?b:a
const data=[
{en:'Fish',cn:'鱼',word:'鱼 yú',pair:'鱼 yú  /  余 yú',idiom:'年年有余',
q:['“Why did you send me a fish for the New Year?”','“为什么新年送我一条鱼？”'],
hint:['Say yú aloud. What could be left after a big meal?','念念 yú。一桌丰盛的饭菜，吃完还有什么？'],
ex:['In Mandarin, fish and surplus both sound like yú. A fish can mean you have enough, with some to spare.','普通话里，“鱼”和“余”都读 yú。新年送一尾鱼，祝你每年都过得富足，还有盈余。'],
wish:['May you have more than enough every year!','愿你年年有余！']},
{en:'Bat',cn:'蝙蝠',word:'蝠 fú',pair:'蝠 fú  /  福 fú',idiom:'福气临门',
q:['“A bat on my card? Is it meant to scare me?”','“贺卡上有只蝙蝠，是要吓我吗？”'],
hint:['Think of the red character fú on a door at New Year.','想想过年时门上贴的那个 fú 字。'],
ex:['I see why it might look scary. In Mandarin, the second part of biānfú, the word for bat, sounds like fú, good fortune.','我理解你为什么觉得有点吓人。普通话里，“蝙蝠”的“蝠”和“福”同音，所以蝙蝠也能传达祝福。'],
wish:['May good fortune come your way!','愿你福气临门！']},
{en:'Vase',cn:'花瓶',word:'瓶 píng',pair:'瓶 píng  /  平 píng',idiom:'平平安安',
q:['“I just moved in. What does this paper vase wish for my home?”','“我刚搬家。这张花瓶窗花给新家带来了什么祝福？”'],
hint:['Listen to píng in píng’ān. How would you like to feel at home?','念一念“平安”的第一个字。你希望家人过得怎样？'],
ex:['In Mandarin, píng means vase. It also sounds like the first part of píng’ān, which means safe and sound.','普通话里，“瓶”和“平安”的“平”同音。送上一只纸花瓶，可以祝福朋友一家平安。'],
wish:['May your home be a place of peace and safety!','愿你一家平平安安！']}
]
function tone(notes){if(!sound)return;try{ac=ac||new AudioContext();ac.resume();notes.forEach((v,i)=>{let s=ac.currentTime+i*.115,o=ac.createOscillator(),g=ac.createGain();o.frequency.value=v;o.type='sine';g.gain.setValueAtTime(.001,s);g.gain.exponentialRampToValueAtTime(.15,s+.012);g.gain.exponentialRampToValueAtTime(.0001,s+.7);o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+.72)})}catch{}}
function button(id,label,style='primary',ic=''){return '<button class="'+style+'" data-do="'+id+'">'+label+(ic?icon(ic):'')+'</button>'}
function tool(id,k,title){return '<button class="tool" data-do="'+id+'" title="'+title+'" aria-label="'+title+'">'+icon(k)+'</button>'}
const tau=2*Math.PI,T=(en,cn)=>[en,cn],L=x=>x[+zh],rand=n=>Math.floor(Math.random()*n)
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[j],a[i]]=[a[i],a[j]]}return a}
const titles=[T('The folded window','窗花折影'),T('River of sounds','锦鲤听音'),T('Lantern echoes','夜灯回声'),T('The broken vase','青花巧匠')]
const tasks=[T('Copy the cutouts on the right half. In the second pattern, copy the lower right quarter. Imagine opening the folds.','先照着右半边剪，第二幅照着右下角剪。想象把纸展开后的图案。'),T('Find the character that matches the clue. The current gets faster with every gate.','根据提示游向相应的字。每穿过一道水门，水流就快一点。'),T('Watch the lanterns and repeat their tune. Each sequence gets longer. Listen for the tune as each light comes on.','看灯听音，按顺序点灯。每段旋律会多亮一盏灯。'),T('Swap two pieces by clicking or dragging. A green check means the piece is home. Follow the rim and the flowers.','点两块或拖动交换。绿勾代表归位。观察边框和花纹。')]
const keyTips=[T('Click to cut or undo. Then choose Unfold.','点击挖空或还原，再点“展开”。'),T('↑ ↓ or 1 / 2 / 3 to switch lanes. You can also click a lane.','方向键上下、数字 1 / 2 / 3 或点击换道。'),T('Press 1–6 or click the lanterns.','按数字 1–6 或点击灯笼。'),T('Click two tiles to swap them.','依次点选两块即可交换。')]
const mot=['scene','river','night','blue']
let team=true,hard=false,practice=false,stats,points,bonus,g,phase,used=0,question,votes,award,elapsed,which,bonusList
const bits=(txt,cl='mini')=>`<div class="${cl}">${txt}</div>`
const btn=(id,v)=>button(id,v,'primary','go'),link=(id,v)=>button(id,v,'link')
const teamName=i=>team&&rules.names[i].trim()?safe(rules.names[i].trim()):team?(i?t('Jade','青方'):t('Red','红方')):t('Solo','个人')
function showModal(html){dlg.innerHTML=html;dlg.showModal()}
function reset(i=0){idx=i;points=[0,0];stats=[];bonus=[0,0];elapsed=0;intro()}
function intro(){vaseURL=disc[2].toDataURL();imported=false;customTiles=false;customMelody=false;fx=[];mode='intro';used=0;phase=0;g=null;render()}
function owner(){return team?idx%2:0}
const pts=()=>points.slice(0,team?2:1).map((n,i)=>`<div class="pts ${i?'jade':''} ${['play','intro'].includes(mode)&&i===owner()?'active':''}"><span>${teamName(i)}</span> <strong>${n}</strong></div>`).join('')
function play(){mode='play';g={time:[65,50,65,90][idx],cost:used*10,err:0,msg:null};if(hard)g.time=[55,40,55,80][idx];[initFold,initRiver,initBell,initVase][idx]();g.time=clockless&&roam?Infinity:g.time; tone([523,659]);render()}
function fail(en,cn){mode='failed';g.reason=T(en,cn);tone([370,294,196]);render()}
function win(en,cn,pass=false){award=pass?0:Math.max(15,100-g.cost);points[owner()]+=award;stats.push({idx,award});mode='win';g.summary=T(en,cn);if(!pass){if(!customTiles&&!customMelody)recordWin();burst();tone([523,659,784,1047])}render()}
function burst(){for(let i=0;i<68;i++)fx.push({x:i%2?1280+Math.random()*145:15+Math.random()*145,y:435,vx:Math.random()*230-115,vy:-Math.random()*630,r:Math.random()*7,life:1.6,c:['#cd2516','#f4a522','#279985'][i%3]})}
function clockUI(){let el=$('#clock');if(el){let t=Math.ceil(g.time);el.innerText=isFinite(t)?t+' s':'∞';el.className=t<11?'danger':''}}
function status(v){return bits(g.msg?L(g.msg):v,'status')}
function layout(board,txt){return `<div class="play"><div class="board">${board}</div><div class="panel">${txt}</div></div>`}
const heading=(txt)=>bits(txt,'label')+'<h2>'+L(titles[idx])+'</h2>'


function rewardArt(){
 if(idx)return '<div class="prize">'+(customTiles?'<img class="med" src="'+vaseURL+'">':medals())+'</div>'
 let n=g.n,html=''
 for(let i=0;i<4;i++){
  let cells=g.mask.map(v=>'<i class="square '+(v?'hole':'')+'"></i>').join('')
  html+='<div style="grid-template-columns:repeat('+n+',1fr);grid-template-rows:repeat('+n+',1fr)">'+cells+'</div>'
 }
 return '<div class="prize puzzle">'+html+'</div>'
}
function initFold(){
 g.stage=0;g.n=roam?rules.fold:(hard?6:4);newPattern()
}
function newPattern(){
 let n=g.n;g.mask=Array(n*n).fill(0);g.pick=Array(n*n).fill(0);g.warn=-1;g.msg=null
 shuffle(g.mask.map((_,i)=>i)).slice(0,Math.floor(n*n*.36)+g.stage*2).forEach(i=>g.mask[i]=1)
}
function foldHTML(){
 let n=g.n,m=g.stage?n*2:n
 let grid=g.pick.map((x,i)=>button('sq'+i,'','square '+(x?'hole ':'')+(g.warn===i?'warn':''))).join('')
 let target=''
 for(let y=0;y<m;y++)for(let x=0;x<2*n;x++){
  let r=g.stage?Math.max(y-n,n-1-y):y,c=Math.max(x-n,n-1-x)
  target+=`<i class="square ${g.mask[r*n+c]?'hole':''}" style="transform:scale(${x<n?-1:1},${g.stage&&y<n?-1:1})"></i>`
 }
 return layout(`<div class="fold" style="grid-template-columns:repeat(${n},1fr);grid-template-rows:repeat(${n},1fr)">${grid}</div><div class="note">${t('Folded paper · click to cut','折好的纸 · 点击剪孔')}</div>`,
 heading(t('Pattern ','第 ')+(g.stage+1)+' / 2　 ·　'+(3-g.err)+t(' checks left',' 次核对机会'))+
 bits(g.stage?t('Copy the lower right quarter.','剪出右下四分之一的图案。'):t('Copy the right half.','剪出右半边的图案。'))+
 `<div class="sample ${g.stage?'double':''}" style="width:${g.stage?248:328}px;height:${g.stage?248:164}px;grid-template-columns:repeat(${2*n},1fr)">${target}</div>`+
 status(t('Cutouts ','已剪 ')+g.pick.reduce((a,b)=>a+b,0)+' / '+g.mask.reduce((a,b)=>a+b,0))+
 `<div class="controls">${btn('check',t('Unfold','展开'))}${link('hint',t('Hint −10','提示 −10'))}</div>`)
}
function checkFold(hint){
 let diff=g.mask.findIndex((x,i)=>x!==g.pick[i])
 if(hint&&diff===-1){g.msg=T('It matches! Select Unfold.','图案已经吻合，点“展开”看看吧。');render();return}
 if(diff!==-1){
  if(hint&&g.warn===diff)return
  g.cost+=10
  if(hint){g.warn=diff;g.msg=T('Change the highlighted square.','请修改高亮格。')}
  else{if(++g.err>=3)return fail('Three checks missed. Look closely at the fold lines.','三次核对失败，观察金色折线再试。');g.msg=T('The patterns differ. Check the fold lines. −10','图案不同，请检查折线。−10');tone([330])}
  render();return
 }
 if(g.stage===1)return win('The paper opens. A new window flower catches the moonlight.','红纸展开，窗上又添了一朵月光里的花。')
 g.stage++;newPattern();tone([523,784]);burst();render()
}
const sounds=[['鱼','yú','fish','鱼'],['余','yú','surplus','剩余'],['雨','yǔ','rain','雨水'],['玉','yù','jade','美玉'],['羽','yǔ','feather','羽毛'],['语','yǔ','language','语言'],['遇','yù','meet','相遇'],['宇','yǔ','universe','宇宙'],['于','yú','at / in','在'],['预','yù','in advance','预先']]
function initRiver(){
 g.total=roam?rules.gates:hard?18:12;g.lane=1;g.done=0;g.combo=0;g.best=0;g.maxErr=hard?3:4;g.pool=shuffle(sounds.slice(0,hard?10:6).map((_,i)=>i));g.queue=[];while(g.queue.length<g.total)g.queue.push(...shuffle(g.pool));g.time=roam?Math.ceil(g.total*(hard?2.05:2.95)/rules.speed+3):hard?35:36;gate()
}
function gate(){
 g.run=0;g.duration=Math.max(.85,(hard?2.05-.045*g.done:2.95-.081*g.done)/(roam?rules.speed:1))
 g.goal=g.queue[g.done];g.choices=shuffle([g.goal,...shuffle(g.pool.filter(n=>n!==g.goal)).slice(0,2)])
}
function move(n){if(n<0||n>2||n===g.lane)return;g.lane=n;tone([330+n*62]);drawRiver()}
function riverHTML(){return `<div class="stream"><canvas width="1160" height="522" class="flow" id="riverboard"></canvas></div><div class="caption">${L(keyTips[1])}</div>`}
function swim(dt){
 g.run+=dt
 if(g.run>=g.duration){
  g.feedback=elapsed;g.hit=g.choices[g.lane]===g.goal;if(g.hit){g.combo++;g.best=Math.max(g.combo,g.best);tone([523,784]);g.msg=T('Correct · '+sounds[g.goal][0],'命中 · '+sounds[g.goal][0])}
  else{g.cost+=15;g.combo=0;g.err++;tone([247,196]);g.msg=T('Miss · '+sounds[g.goal][0]+' −15','漏掉了 '+sounds[g.goal][0]+' −15');if(g.err===g.maxErr)return fail('The current swept you back to the dock. Try another crossing.','水流把你送回了渡口。再试一次？')}
  if(++g.done===g.total)return win('You found '+(g.done-g.err)+' of '+g.total+' characters. Your best streak was '+g.best+'. The carp made it home!','答对 '+(g.done-g.err)+' / '+g.total+'，最长连击 '+g.best+'。锦鲤回到了碧玉池！')
  gate()
 }
 drawRiver()
}
const notes=[392,440,523,587,659,784],glyphs=['蝠','花','福','鱼','平','余']
function initBell(){g.level=0;g.replays=0;bellSeq()}
function bellSeq(){if(customMelody){g.seq=melody.slice();g.reverse=false;g.expected=g.seq.slice();flash();return}
 g.seq=[];for(let i=0;i<(hard?5:4)+g.level;i++){let n;do{n=rand(6)}while(g.seq.at(-1)===n);g.seq.push(n)}
 g.reverse=hard&&g.level===2;g.expected=g.reverse?g.seq.slice().reverse():g.seq.slice();flash()
}
function flash(){g.watch=true;g.input=[];g.flash=-1;g.delay=1.12;g.lit=-1;g.cool=0}
function bellHTML(){
 let list=glyphs.map((x,i)=>`<button class="bell ${g.lit===i?'on':''}" data-do="bell${i}" ${g.watch?'disabled':''}><b>${x}</b><span>${i+1}</span></button>`).join('')
 return layout('<div class="bells">'+list+'</div>',heading(t('Melody ','旋律 ')+(g.level+1)+' / '+(customMelody?1:3)+'　 ·　'+(3-g.err)+t(' lives',' 次机会'))+
 `<p>${g.watch?t('Watch and listen…','请看灯、听音……'):g.reverse?t('Repeat in reverse order!','倒序点灯！'):t('Your turn. Repeat the sequence.','轮到你了，按刚才的顺序点灯。')}</p><div class="seq">${g.seq.map((_,i)=>'<i>'+(g.input[i]===undefined?'·':g.input[i]+1)+'</i>').join('')}</div>`+
 status(g.reverse?t('Expert finale · backwards','高手终曲 · 倒序'):L(keyTips[2]))+
 (g.watch?'':link('replay',t('Replay −10','再听一次 −10'))))
}
function light(n){document.querySelectorAll('.bell').forEach((x,i)=>x.classList.toggle('on',n===i));g.lit=n;if(n>=0)tone([notes[n]])}
function hear(dt){
 if(!g.watch){if(g.cool>0&&(g.cool-=dt)<=0)light(-1);return}
 g.delay-=dt
 if(g.delay<=0){
  g.flash++
  if(g.flash>=g.seq.length){g.watch=false;g.lit=-1;g.msg=null;render();return}
  g.delay=(hard?.54:.75)/(roam?rules.speed:1);light(g.seq[g.flash])
 }else if(g.lit>=0&&g.delay<.18)light(-1)
}
function repeatNote(n){
 if(g.watch)return
 if(n!==g.expected[g.input.length]){
  g.cost+=15;tone([196,147]);if(++g.err===3)return fail('The tune faded. Listen for the first few notes, then the rest.','灯影暗了。试试把旋律分成两段来记。')
  flash();g.msg=T('Miss −15. Watch the same tune again.','记错 −15，重播同一段。');render();return
 }
 g.input.push(n);light(n);g.cool=.24
 if(g.input.length===g.seq.length){
  if(customMelody)return win('Your partner matched the tune you composed.','伙伴准确复现了你创作的曲子！')
 if(++g.level===3)return win('The tower lights up. A bat circles the lantern marked 福.','三段旋律响起，灯影阁亮了。蝙蝠绕着福灯飞了一圈。')
  bellSeq();burst()
 }
 render()
}
function initVase(){
 g.n=roam?rules.grid:hard?4:3;g.sel=-1;g.actions=0;g.hints=0
 let a=Array.from({length:g.n*g.n},(_,i)=>i)
 do{g.tiles=shuffle(a)}while(g.tiles.some((x,i)=>x===i))
 g.limit=g.n*g.n+(hard?2:4)
}
function vaseHTML(){
 let n=g.n
 let cards=g.tiles.map((v,i)=>`<button class="piece ${i===g.sel?'sel':''} ${v===i?'ok':''}" data-do="tile${i}" data-num="${i+1}"><i class="texture" style="background-size:${n*100}% ${n*100}%;background-position:${v%n/(n-1)*100}% ${Math.floor(v/n)/(n-1)*100}%"></i></button>`).join('')
 return layout(`<div class="mosaic" style="grid-template-columns:repeat(${n},1fr);grid-template-rows:repeat(${n},1fr)">${cards}</div>`,heading(t('Moves left ','剩余步数 ')+(g.limit-g.actions))+
 `<img class="thumb" src="${vaseURL}" alt="Vase"><p>${customTiles?t('Swap two pieces. The numbers show positions.','点击两块交换。角标代表位置。'):L(tasks[3])}</p>`+status(t('Restored ','已归位 ')+g.tiles.filter((v,i)=>v===i).length+' / '+g.tiles.length)+link('vaseHint',t('Show a swap −10','提示下一步 −10')))
}
let vaseURL=''
function drag(){
 const board=$('.mosaic');let origin=null
 board.style.setProperty('--texture','url('+vaseURL+')')
 const tile=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('.piece')
 board.onpointerdown=e=>{
  const el=tile(e)
  if(!el||!e.isPrimary||e.button!==0)return
  origin={id:e.pointerId,i:+el.dataset.num-1}
  board.setPointerCapture(e.pointerId)
 }
 board.onpointercancel=board.onlostpointercapture=()=>{origin=null}
 board.onpointerup=e=>{
  if(!origin||origin.id!==e.pointerId)return
  let start=origin.i;origin=null
  const end=tile(e)
  if(!end||!board.contains(end))return
  const i=+end.dataset.num-1
  if(start!==i)g.sel=start
  swap(i)
 }
}
function swap(i){
 if(g.sel<0||g.sel===i){g.sel=g.sel<0?i:-1;render();return}
 let j=g.sel;g.sel=-1;g.actions++;g.msg=null;g.suggested=null
 
 ;[g.tiles[i],g.tiles[j]]=[g.tiles[j],g.tiles[i]]
 if(g.tiles[i]===i||g.tiles[j]===j)tone([587,784]);else{tone([294]);g.cost+=5;g.msg=T('No new match. −5','没有新归位的拼块。−5')}
 if(g.tiles.every((x,i)=>x===i))return customTiles?win('The last piece clicks into place. Your picture is whole again.','最后一块归位，画面完整了。'):win('Vase restored in '+g.actions+' swaps. A safe journey to whoever takes it home!','用了 '+g.actions+' 次交换修好花瓶。愿带它回家的人一路平安。')
 if(g.actions>=g.limit)return fail('No moves left. Start with the corners next time.','步数用完。试试从四角开始。')
 render()
}

function ask(){
 mode=phase===2?'bonus':'quiz';votes=[-1,-1];question=phase===2?bonusList[which]:base[idx][phase];g.time=phase===2?12:0
 if(hard||phase===2||phase===1||roam){let arr=shuffle([0,1,2]);question={...question,yes:arr.indexOf(question.yes),opt:arr.map(i=>question.opt[i])}}
 render()
}
function questions(){
 const done=mode==='reveal',boost=phase===2,amount=boost?15:25
 let caption=boost?t('Lightning ','灯谜快赛 ')+(which+1)+' / '+bonusList.length:t('Lantern riddle ','灯谜 ')+(phase+1)+' / 2'
 let headers=boost&&!done?'　 <b id="clock">'+Math.ceil(g.time)+' s</b>':''
 let options=question.opt.map((a,i)=>`<div ${!team&&!done?'data-do="v0'+i+'" style="cursor:pointer"':''} class="option ${done?(i===question.yes?'correct':'dim'):''}"><span>${'ABC'[i]}</span>${L(a)}</div>`).join('')
 let keys=team?['ZXC','JKL']:['ABC']
 let both=keys.map((row,n)=>`<div class="voter ${n?'jade':''}">${teamName(n)} ${done?'<strong>'+(votes[n]===-1?t('Time’s up','超时'):'ABC'[votes[n]])+'　+'+(votes[n]===question.yes?amount:0)+'</strong>':votes[n]>=0?'<strong>✓ '+t('Locked','已锁定')+'</strong>':[0,1,2].map(i=>button('v'+n+i,'ABC'[i]+(team?'<small>'+row[i]+'</small>':''),'key')).join('')}</div>`).join('')
 let footer=done?bits(L(question.why),'explain')+btn('next',boost?(which===bonusList.length-1?t('Results','结算'):t('Next','下一盏')):phase===0?t('Next lantern','下一盏'):roam?t('Back to town','回到小镇'):practice||idx===3?t('Results','结算'):t('Next stop','下一站')):bits(team?t('Pick a charm on your side. Both choices stay hidden until the second pick.','点自己一侧的签牌。双方都选好后，一起揭晓。'):t('Pick a charm or press A, B or C.','点选签牌，也可按 A、B、C。'),'under')
 return `<div class="quiz"><div class="hangingLamp ${done&&votes.includes(question.yes)?'glow':''}" aria-hidden="true">${boost?'谜':mark[idx]}</div><div class="label">${caption}　 ·　+${amount}${headers}</div><h2>${L(question.q)}</h2>${options}<div class="voters">${both}</div>${footer}</div>`
}
function cast(n,i){if(!['quiz','bonus'].includes(mode)||votes[n]!==-1)return;votes[n]=i;tone([523+n*120]);if(!team||votes.every(x=>x>=0))reveal();else render()}
function reveal(){
 mode='reveal';let v=phase===2?15:25
 votes.forEach((n,i)=>{if(n===question.yes){points[i]+=v;if(phase===2)bonus[i]+=v}})
 if(votes.includes(question.yes)){if(phase!==2){journal.knowledge[idx]|=(1<<phase);save()}burst();tone([659,784,1047])}else tone([392,330]);render()
}
function results(){
 const heading=team?(points[0]===points[1]?t('A tie!','平分秋色！'):teamName(+(points[1]>points[0]))+t(' wins!','获胜！')):t('Your score ','总分 ')+points[0]
 const totals=fn=>points.slice(0,team?2:1).map((p,i)=>teamName(i)+' +'+fn(p,i)).join('　')
 const line=(a,b)=>'<div class="stat"><span>'+a+'</span><span>'+b+'</span></div>'
 const games=stats.map(x=>line(L(titles[x.idx]),teamName(team?x.idx%2:0)+'　+'+x.award+' / 100')).join('')
 const riddles=!directQuiz&&riddleRun?line(t('Lantern riddles','猜灯谜'),totals((p,i)=>p-bonus[i]-stats.filter(x=>(team?x.idx%2:0)===i).reduce((a,x)=>a+x.award,0))):''
 const speed=phase===2?line(t('Lightning round','灯谜快赛'),totals((p,i)=>bonus[i])):''
 const extra=!practice&&phase!==2?btn('extra',t('Lightning round','灯谜快赛')):''
 return '<div class="result">'+bits(t('Moonlit Town','月夜水乡'),'label')+'<h2>'+heading+'</h2>'+games+riddles+speed+'<div class="controls">'+extra+link('again',t('Play again','再来一局'))+link('quit',t('Home','首页'))+'</div></div>'
}
function setup(){
let img=$('#sheet')
for(let i=0;i<3;i++){let cv=document.createElement('canvas');cv.width=cv.height=724;let c=cv.getContext('2d');c.drawImage(img,i*img.width/3,0,img.width/3,img.height,0,0,724,724)
let im=c.getImageData(0,0,724,724),d=im.data
for(let j=0;j<d.length;j+=4){let a=Math.max(0,Math.min(1,(238-d[j+1])/204)),v=(j/4/724/724);d[j]=222-v*54;d[j+1]=39-v*17;d[j+2]=22;d[j+3]=a*255}c.putImageData(im,0,0);disc.push(cv)}
boot();render();requestAnimationFrame(frame)
}
window.onload=setup
