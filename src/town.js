const defaults={fold:4,gates:12,grid:3,speed:1,expert:false,noTimer:false}
const rules={...defaults,names:['',''],...loadItem('rules',{})}
let riddleRun=true,matchExpert=false
function freeSettings(){hard=!!rules.expert;clockless=!!rules.noTimer}
function rememberSettings(){rules.expert=hard;rules.noTimer=clockless;writeItem('rules',rules)}
freeSettings()
const journal=loadItem('journal',{best:[0,0,0,0],knowledge:[0,0,0,0],letters:[false,false,false],seals:[]})
const save=()=>writeItem('journal',journal)
const count=()=>journal.best.filter(Boolean).length
function recordWin(){journal.best[idx]=Math.max(journal.best[idx]||0,award);save()}
let crane={x:731,y:390,tar:null,dir:1},storyId=0,reply=-1,near=-1,lastSpot=-1,freeTime=false
const pois=[[390,296],[1080,308],[330,659],[1094,651],[718,154],[193,366],[688,602]]
const place=[T('Paper house','窗花坊'),T('Jade pond','碧玉池'),T('Lantern tower','灯影阁'),T('Porcelain kiln','青瓷窑')]
const mark=['花','鱼','福','安']
const stories=[
 [T('A letter from May','小梅的来信'),T('“I want to send my host family a fish. They might think I mean dinner. What could I write?”','“我想送寄宿家庭一条纸鱼。他们会不会以为我要请吃饭？我该写什么？”'),
 [T('Tell them how to say yú.','教他们读 yú。'),T('Start with a shared memory.','从共同的回忆说起。')],
 [T('“I’ll put 鱼 and 余 side by side. They sound the same in Mandarin. Then I’ll write my wish for a year of plenty.”','“我把鱼和余并排写给他们看，这两个字在普通话里读音相同。再祝他们来年富足。”'),T('“I’ll remind them of the night we cooked enough for three extra guests. That is what abundance feels like to me.”','“我会提起那次多做了三人份饭菜的晚上。那就是我心中的富足。”')]],
 [T('A postcard from Lou','小路的明信片'),T('“My friend gave me a bat for good luck. How do I thank her if I am afraid of bats?”','“朋友送了我一只蝙蝠祝我好运。我怕蝙蝠，该怎么向她道谢？”'),
 [T('Ask about her tradition.','问问她家里的习惯。'),T('Share your first reaction.','告诉她你的第一反应。')],
 [T('“Thank you for thinking of me. Did your family put up designs like this when you were little?”','“谢谢你惦记着我。你小时候家里也贴这样的图案吗？”'),T('“I jumped when I opened it! Now I hear fú in biānfú. Thank you for the good wishes.”','“我打开时吓了一跳！现在我听出蝙蝠里的福了。谢谢你的祝福。”')]],
 [T('A note from An','小安的便笺'),T('“My sister is spending her first festival abroad. How can a paper vase make her feel closer to home?”','“姐姐第一次在国外过节。如何用一只纸花瓶，让她感到家就在身边？”'),
 [T('Write a line in two languages.','用两种语言写下祝愿。'),T('Draw a familiar detail.','画下她记忆中的细节。')],
 [T('“I’ll write 平平安安 and add ‘May you always be safe and sound.’ She can show her new friends what píng means.”','“我会写上平平安安，再写一句 May you always be safe and sound. 她可以向新朋友介绍平的含义。”'),T('“I’ll cut the flowers that grew by our old window. She will recognize them before she reads a word.”','“我要剪下老家窗前的花。她不用读一个字，也会认出它们。”')]]
]
function visitMap(){freeSettings();roam=true;practice=true;team=false;mode='map';g=null;fx=[];crane.tar=null;keys.clear();render()}
function gotoPoi(i){
 tone([392,523]);crane.tar=null;keys.clear()
 if(i<4){roam=true;practice=true;team=false;reset(i)}
 else{storyId=i-4;reply=-1;mode='story';render()}
}
function mapHTML(){return `<div class="maphead"><span>${t('Moonlit Town','月夜水乡')}</span>${button('album',ic('book')+' '+count()+'/4','journalBtn')}</div>
 <div class="routes">${pois.map(([x,y],i)=>i<4?`<button style="left:${x}px;top:${y}px" class="pin ${journal.best[i]?'complete':''}" data-do="poi${i}"><i data-seal="${mark[i]}"></i><span>${L(place[i])}</span><em>${journal.best[i]?'✓':'›'}</em></button>`:`<button title="${L(stories[i-4][0])}" class="letterPin ${journal.letters[i-4]?'read':''}" style="left:${x}px;top:${y}px" data-do="poi${i}">${ic('mail')}</button>`).join('')}</div>
 <img draggable="false" id="crane" src="${sprites[2].toDataURL()}" alt="">
 <div id="near"></div>
 <div class="mapfoot"><span>${t('Click a place or fly with WASD. Press Enter to visit.','点击地点，或用 WASD 飞行，按回车进入。')}</span>
 ${button('studio',ic('cut')+t(' Studio',' 工坊'),'dock')+button('compose',ic('music')+t(' Music',' 乐坊'),'dock')+button('rules',ic('tune')+t(' Rules',' 规则'),'dock')+button('wish',ic('star')+t(' Sky',' 放灯'),'dock')}</div>`}
function fly(dt){
 let el=$('#crane');if(!el)return
 let dx=+(keys.has('d')||keys.has('arrowright'))-+(keys.has('a')||keys.has('arrowleft')),dy=+(keys.has('s')||keys.has('arrowdown'))-+(keys.has('w')||keys.has('arrowup'))
 if(dx||dy)crane.tar=null
 if(crane.tar){dx=crane.tar[0]-crane.x;dy=crane.tar[1]-crane.y;if(Math.hypot(dx,dy)<8){crane.tar=null;dx=dy=0}}
 let length=Math.hypot(dx,dy)||1
 if(dx)crane.dir=Math.sign(dx)
 crane.x=Math.max(35,Math.min(1405,crane.x+dx/length*dt*353));crane.y=Math.max(89,Math.min(695,crane.y+dy/length*dt*353))
 el.style.transform=`translate(${crane.x-41}px,${crane.y-38+Math.sin(time*3)*6}px) scaleX(${crane.dir}) rotate(${dy/length*17}deg)`
 let i=pois.findIndex(([x,y])=>Math.hypot(x-crane.x,y-crane.y)<124)
 if(i!==near||!$('#near').dataset.init){near=i;$('#near').dataset.init='y';$('#near').innerHTML=near<0?'':button('poi'+near,'↵　'+(near<4?L(place[near]):L(stories[near-4][0])),'dock')}
}
function storyHTML(){
 let [from,line,options,react]=stories[storyId]
 return `<div class="story parchment"><div class="eyebrow">${t('River mail','江上来信')}　0${storyId+1} / 03</div><h2>${L(from)}</h2><p>${L(line)}</p>${reply<0?options.map((s,i)=>button('answer'+i,L(s)+ic('go'),'letterOpt')).join(''):`<p class="response">${L(react[reply])}</p><div class="controls">${btn('map',t('Return','收起信笺'))+link('readAgain',t('Try another reply','换个回答'))}</div>`}</div>`
}
function journalHTML(){
 return `<div class="journal parchment"><div class="topline"><h2>${t('Festival passport','游园印谱')}</h2><span>${count()}/4　 ${t('seals','枚印章')}</span></div><div class="stamps">${place.map((v,i)=>`<button class="seal ${journal.best[i]?'got':''}" data-do="poi${i}"><div>${mark[i]}</div>${L(v)}<small>${journal.best[i]?t('Best ','最佳 ')+journal.best[i]:t('Visit','去挑战')}</small><small>${t('Riddles ','灯谜 ')+((journal.knowledge[i]&1)+(journal.knowledge[i]>>1))} / 2</small></button>`).join('')}</div><div class="topline"><div class="mini">${t('River mail','江上来信')}　${journal.letters.filter(Boolean).length} / 3</div>${stories.map((l,i)=>button('poi'+(4+i),ic('mail')+(journal.letters[i]?' ✓':' '+(i+1)),'flat')).join('')}</div>
 <div class="controls">${btn('map',t('Explore','继续游园'))}${link('studio',t('Open studio','去剪纸'))}${link('wish',t('Launch a lantern','放一盏灯'))}</div></div>`
}
let musicQueue=[],soundAt=0,lastKey=-1,turnMusic=0
function composeHTML(){
 let list=glyphs.map((x,i)=>`<button class="bell" data-do="note${i}"><b>${x}</b><span>${i+1}</span></button>`).join('')
 return layout('<div class="bells">'+list+'</div>',bits(t('Free play','自由演奏'),'label')+`<h2>${t('Lantern music','灯影乐坊')}</h2><p>${t('Play lanterns 1–6. Pass the keyboard to a friend to repeat your tune.','按 1–6 点灯作曲，把键盘交给朋友，挑战复现旋律。')}</p>
 <div id="melody">${melody.length?melody.map(x=>x+1).join('  '):'♪　·　·　·'}</div>
 <div class="melTools">${button('listen',playingSong?t('Stop','停止'):t('Play','播放'),'flat')}${button('backNote',t('Undo','撤销'),'flat')}${button('clearMel',t('Clear','清空'),'flat')}</div>
 <div class="controls">${btn('memory',t('Challenge','发起挑战'))} <small>${melody.length} / 12</small></div>`)
}
function sequenceTick(){
 if(playingSong&&time>=soundAt){
  if(!musicQueue.length){playingSong=false;render();return}
  let i=musicQueue.shift();lightSong(i);soundAt=time+.55
 }
 if(lastKey>=0&&time>turnMusic){document.querySelectorAll('.bell').forEach(x=>x.classList.remove('on'));lastKey=-1}
}
function lightSong(i){
 lastKey=i;turnMusic=time+.36;tone([notes[i]])
 document.querySelectorAll('.bell').forEach((x,n)=>x.classList.toggle('on',i===n))
}
function composeAct(a){
 if(a.startsWith('note')){
  if(playingSong)return
  let i=+a.slice(4)
  if(melody.length<12)melody.push(i);else toast(t('12 notes. Undo or clear to change your tune.','已有 12 个音。撤销或清空后可以继续。'))
  render();lightSong(i);return
 }
 if(a==='listen'&&!melody.length)return toast(t('Play a few notes first.','先点几盏灯吧。'))
 if(a==='listen'&&melody.length){playingSong=!playingSong;musicQueue=melody.slice();soundAt=0}
 else playingSong=false
 if(a==='backNote')melody.pop()
 if(a==='clearMel')melody=[]
 if(a==='memory'){
  if(melody.length<3)return toast(t('Play at least three notes.','请先弹奏至少三个音。'))
  roam=true;team=false;practice=true;reset(2);customMelody=true
 }
 render()
}
function rulesHTML(){
 const panel=(s,field,arr)=>`<div class="ruleRow"><span>${L(s)}</span><div class="choices">${arr.map(v=>button('set-'+field+'-'+v,v+(field==='speed'?'×':field==='grid'||field==='fold'?'×'+v:''),'pick '+(rules[field]===v?'chosen':''))).join('')}</div></div>`
 return `<div class="config parchment"><div class="topline"><h2>${t('Your rules','游园规则')}</h2>${button('presetRules',t('Restore defaults','恢复默认'),'flat')}</div>
 <div class="ruleRow"><span>${t('Game difficulty','挑战难度')}</span>${button('hard',hard?t('Expert','高手'):t('Classic','标准'),'switch lit')}</div>
 <div class="ruleRow"><span>${t('Unlimited time','不限时')}</span>${button('timers',clockless?t('On','开启'):t('Off','关闭'),'switch '+(clockless?'lit':''))}</div>
 ${panel(T('Fold grid','剪纸网格'),'fold',[3,4,5,6])}${panel(T('River gates','水门数量'),'gates',[6,12,18,24])}${panel(T('Fish & light speed','游鱼与灯光速度'),'speed',[.7,1,1.35,1.65])}${panel(T('Puzzle grid','拼图大小'),'grid',[2,3,4,5])}
 <div class="footnote">${t('Custom settings apply in Explore. Matches keep fixed rules for both teams.','自定参数适用于自由游园。比赛按所选难度使用固定规则。')}</div>
 <div class="controls">${btn('returnRules',t('Done','完成'))}</div></div>`
}
function tourHTML(){
 return `<div class="config match parchment"><div class="eyebrow">${t('Moonlit Town','月夜水乡')}</div><h2>${t('Festival run','游园闯关')}</h2><p>${t('Play all four stops solo or take turns with a rival. The higher score wins.','一个人连闯四关，或和朋友轮流上场，比分高的一方获胜。')}</p>
 <div class="club"><label>${t('Red','红方')}　 Z / X / C<input id="red" maxlength="8" placeholder="${t('Red','红方')}" value="${safe(rules.names[0])}"></label>
 <label>${t('Jade','青方')}　 J / K / L<input id="jade" maxlength="8" placeholder="${t('Jade','青方')}" value="${safe(rules.names[1])}"></label></div>
 <div class="ruleRow"><span>${t('Difficulty','难度')}</span>${button('hard',hard?t('Expert','高手'):t('Classic','标准'),'switch lit')}</div>
 <div class="ruleRow"><span>${t('Two riddles after each stop','每关结束后猜两盏灯谜')}</span>${button('riddles',riddleRun?t('On','开启'):t('Off','关闭'),'switch '+(riddleRun?'lit':''))}</div>
 <div class="controls">${btn('duel',t('Versus','双人对战'))+link('solo',t('Solo run','单人闯关'))+link('sprint',t('Riddle duel','灯谜对决'))}</div></div>`
}
let launchText='',sent=false
function skyHTML(){
 return `<div class="skytext appear"><div class="eyebrow">${t('Wish lantern','心愿天灯')}</div>
 <h2>${sent?t('A wish takes flight','心愿升空'):t('Make a wish','许下心愿')}</h2>
 ${sent?`<p>${safe(launchText)}</p><div class="controls">${btn('moreWish',t('One more','再放一盏'))}${button('map',t('Return','回到小镇'),'dock')}</div>`:`<input id="skyInput" maxlength="72" placeholder="${t('Write to someone you care about…','写一句想送给朋友的话……')}" value="${safe(launchText)}"><div class="controls">${btn('sendWish',t('Release','放飞'))}${button('useCard',t('From postcard','使用贺卡文字'),'dock')}</div>`}
 <small>${t('Click the sky for fireworks. Your wish stays on this device.','点击夜空绽放烟花。心愿只在本机显示。')}</small></div>
 ${sent?`<div class="floatLamp"><img src="${sprites[0].toDataURL()}"><b>愿</b></div>`:''}`
}

