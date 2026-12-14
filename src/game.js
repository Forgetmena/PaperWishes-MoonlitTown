Object.assign(icons,{
 music:'<path d="M9 18V5l12-3v14M9 9l12-3"/><ellipse cx="5.5" cy="18" rx="3.5" ry="3"/><ellipse cx="17.5" cy="16" rx="3.5" ry="3"/>',
 book:'<path d="M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15"/>',
 star:'<path d="M12 1Q13 11 23 12 13 13 12 23 11 13 1 12 11 11 12 1Z"/>',
 mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7"/>',
 tune:'<path d="M3 6h5m4 0h9M3 18h9m4 0h5"/><circle cx="10" cy="6" r="2.3"/><circle cx="14" cy="18" r="2.3"/>',
 map:'<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17"/>',
 undo:'<path d="m8 5-6 5 6 5M2 10h12a6 6 0 0 1 6 6v4"/>',
 redo:'<path d="m16 5 6 5-6 5m6-5H10a6 6 0 0 0-6 6v4"/>',
 tiles:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
 shuffle:'<path d="M3 6h3c5 0 7 12 12 12h3M3 18h3c5 0 7-12 12-12h3M18 3l3 3-3 3m0 6 3 3-3 3"/>',
 people:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 6 0 0 1 14 0v2M16 3q8 4 0 8m2 3q5 1 4 7"/>'
})
const ic=icon
let imported=false,directQuiz=false,backMode='home',resumeFrom='map'
function medals(){return `<img class="med" src="${disc[Math.max(0,idx-1)].toDataURL()}" alt="">`}
function navbar(){
 let showMap=roam&&!['map','home','tour','rules'].includes(mode)
 $('nav').innerHTML=(mode!=='home'?tool('home','home',t('Home','首页')):'')+(showMap?tool('map','map',t('Map','地图')):'')+button('lang',zh?'EN':'中文','tool')+tool('sound',sound?'volume':'mute',sound?t('Mute effects','关闭音效'):t('Sound on','开启音效'))+tool('music','music',music?t('Stop music','关闭音乐'):t('Play music','开启音乐'))+tool('full','full',t('Full screen','全屏'))+tool('help','help',t('Help','帮助'))
 $('nav [data-do="music"]').classList.toggle('lit',music)
}
function confirmExit(a){
 showModal('<h2>'+t('Leave this run?','离开这一局？')+'</h2><p>'+t('The current attempt will end. Your designs and best scores will stay.','当前挑战将会结束，已存的作品和最佳成绩会保留。')+'</p>'+button('close',t('Stay','继续'))+'　'+link(a==='map'?'exitMap':'quit',t('Leave','离开')))
}
function help(){
 let words=t('Explore the town in any order. Visit the four landmarks to collect seals. Move with WASD or the arrow keys, then press Enter. The three letters let you try different replies.','游园可自由选路。挑战四座建筑收集印章，方向键或 WASD 移动，按回车进入。还可以打开三封来信，尝试不同回复。')
 if(['studio','shelf'].includes(mode))words=t('Cut or restore paper by dragging. For freehand drawing, set repeats to 1 and switch Mirror off. Ctrl+Z undoes a stroke. Save copies before switching designs. Export a transparent cutout or a signed postcard.','拖动剪线或补纸。重复调成 1 并关闭镜像可以自由作画。Ctrl+Z 撤销。换设计前可保存副本，支持透明窗花和署名贺卡两种导出。')
 if(mode==='music')words=t('Play 3 to 12 notes. Ask your partner to repeat them. Playback uses the sound effects toggle.','录下 3 到 12 个音，邀请伙伴复现。音符声音由音效开关控制。')
 if(['play','intro','quiz','bonus','reveal','end','tour','win','failed'].includes(mode)){
  const quick=mode==='tour'||team?t('Red uses Z/X/C and Jade uses J/K/L to pick A/B/C. Both sides play each riddle.','红方按 Z/X/C，青方按 J/K/L，对应 A/B/C。双方同时猜谜。'):t('Choose A/B/C with the keyboard or tap a charm.','按 A/B/C 或直接点选签牌。')
  const current=['play','intro'].includes(mode)?howToPlay()+' ':''
  words=current+t('Each stop is worth up to 100. Hints, mistakes and retries cost points. Press P to pause. Each riddle earns 25 points, or 15 in a lightning round. ','每关最高 100 分，提示、失误和重试会扣分。按 P 暂停。每盏灯谜 25 分，快赛每盏 15 分。')+quick
 }
 showModal('<h2>'+t('Paper Wishes','剪纸寄愿')+'</h2><p>'+words+'</p>'+button('close',t('Got it','知道了')))
}
function hud(){
 return `<div class="bar"><div class="tagbar">${mode==='end'?t('Results','结算'):phase===2?t('Lightning','限时赛'):roam?L(place[idx]):t('Stop ','第 ')+(idx+1)+' / 4'+t('',' 站')}<i></i>${hard?t('Expert','高手'):t('Classic','标准')}</div>${pts()}</div>`
}
function homeHTML(){
 return `<div class="welcome appear"><div class="calligraphy">剪 纸 寄 愿 <span>月夜</span></div><h1>Paper<i>Wishes</i></h1>
 <div class="playmenu">${button('roam',ic('star')+t('Explore the town','月夜游园')+ic('star'),'gold')}<div>${button('studio',ic('cut')+t('Paper studio','剪纸工坊'),'soft')+'<em></em>'+button('tour',ic('people')+t('Festival run','游园闯关'),'soft')}</div></div></div>
 <button class="signature" data-do="album">${ic('book')} ${t('Passport','游园印谱')}　${count()} / 4</button>`
}
function introHTML(){
 const name=customTiles?t('Your own puzzle','自创拼图'):customMelody?t('Pass the tune','接力演奏'):L(titles[idx])
 let tips=imported&&customTiles?t('Restore the photo by swapping pieces. It will stay in this game until you leave.','交换碎片还原图片，离开后不会留存这张图片。'):customTiles?t('Trade places with a friend. Swap two tiles to restore your own design. The letters mark their original order.','与朋友交换位置。点两块交换，还原你的作品。小字母代表原始次序。'):customMelody?t('Pass the keyboard to a friend. Listen to the tune once, then try to repeat it.','请朋友接过键盘。听一遍你创作的旋律，再按顺序复现它。'):L(tasks[idx])
 let picture=customTiles?`<img class="med" src="${vaseURL}">`:idx?medals():`<img class="med" src="${$('#windowArt').src}">`
 let opt=roam&&!customTiles&&!customMelody?[button('studio',ic('cut')+t(' Free cut',' 自由剪纸'),'flat'),button('rules',ic('tune')+t(' Tune speed',' 调速度'),'flat'),button('compose',ic('music')+t(' Compose',' 自由演奏'),'flat'),button('studio',ic('tiles')+t(' Make a puzzle',' 自创拼图'),'flat')][idx]:''
 return `<section class="splash"><div class="plate ${customTiles?'squareArt':''}">${picture}</div><div><div class="label">${roam?L(place[idx]):L(place[idx])+'　 /　'+teamName(owner())}</div><h2>${name}</h2><p>${tips}</p>${bits(L(keyTips[idx]),'under')}<div class="controls">${btn('begin',t('Start','开始'))}${opt||(roam?link('rules',t('Rules','自定规则')):'')}</div><div class="introOptions">${roam&&idx===3?link('import',t('Use a photo','使用照片')):''}${roam&&!customMelody&&!customTiles?link('onlyQuiz',t('Riddles','猜灯谜')):''}</div></div></section>`
}
function howToPlay(){
 if(customMelody)return t('Listen, then repeat the tune with keys 1–6.','听完后按 1–6 复现旋律。')
 if(customTiles)return t('Tap or drag to swap pieces and complete the picture.','点选或拖动两块拼片，拼出原图。')
 return L(tasks[idx])+' '+L(keyTips[idx])
}
function afterPlay(){
 const won=mode==='win',custom=customTiles||customMelody
 let options
 if(!won)options=btn('retry',t('Retry','再来一次'))+link('skip',t('Pass · 0 pts','跳过 · 0 分'))
 else if(roam){
  options=btn('map',t('Back to town','回到小镇'))
  if(!custom)options+=link('ask',t('Riddles','猜灯谜'))
  options+=link('revisit',t('Replay','再玩一次'))
 }else options=riddleRun?btn('ask',t('Light the lanterns','挑灯猜谜')):btn('onward',idx===3?t('Results','结算'):t('Next stop','下一站'))
 if(roam&&!won)options+=link('map',t('Map','地图'))
 if(custom)options+=customTiles?link('studio',t('Studio','工坊')):link('compose',t('Music','乐坊'))
 const title=won?(award?(custom?t('Complete','完成挑战'):t('Seal earned','获得印章'))+' +'+award:t('Skipped','已跳过')):t('Try again','再试一次')
 return `<div class="failbox ${won&&award?'cleared':''}">${won&&award?rewardArt():''}<div class="label">${teamName(owner())}　/　${L(place[idx])}</div><h2>${title}</h2><p>${L(g.summary||g.reason)}</p><div class="controls">${options}</div></div>`
}
function render(){
 document.documentElement.lang=zh?'zh':'en';stage.dataset.mode=mode;stage.dataset.i=idx;navbar()
 let back=['map','album','rules','tour','story'].includes(mode)?'town':['home','wish','studio','shelf'].includes(mode)?'hero':mode==='music'?'night':mode==='end'?'town':mot[idx]
 for(let k of ['hero','town',...mot])$('#'+k).style.display=k===back?'block':'none'
 let screen={home:homeHTML,map:mapHTML,studio:studioHTML,shelf:shelfHTML,story:storyHTML,album:journalHTML,sky:skyHTML,wish:skyHTML,music:composeHTML,rules:rulesHTML,tour:tourHTML}
 let html=''
 if(screen[mode])html=screen[mode]()
 else{
  html=hud()
  if(mode==='intro')html+=introHTML()
  if(mode==='play')html+=`<div class="dash"><b id="clock"></b>${link('pause',t('Pause','暂停'))}</div>`+[foldHTML,riverHTML,bellHTML,vaseHTML][idx]()
  if(mode==='failed'||mode==='win')html+=afterPlay()
  if(['quiz','bonus','reveal'].includes(mode))html+=questions()
  if(mode==='end')html+=results()
 }
 main.innerHTML=html
 if(mode==='play'){if(customTiles||customMelody)document.querySelector('.panel h2').textContent=customTiles?t('Picture puzzle','自创拼图'):t('Pass the tune','接力演奏');clockUI();if(idx===1)drawRiver();if(idx===3)drag()}
 if(mode==='map')fly(0)
 if(mode==='studio')mountArt()
 if(mode==='shelf')album.forEach((v,i)=>drawArt($('#saved'+i),v.o))
 if(mode==='tour'){['red','jade'].forEach((id,n)=>$('#'+id).oninput=e=>{rules.names[n]=e.target.value;writeItem('rules',rules)})}
 if($('#skyInput'))$('#skyInput').oninput=e=>launchText=e.target.value
}
function pause(){
 if(dlg.open)return
 showModal('<h2>'+t('Paused','暂停')+'</h2><p>'+(mode==='play'?howToPlay():t('The lantern will wait.','灯谜计时已暂停。'))+'</p>'+button('close',t('Resume','继续'))+(mode==='play'?'　'+link('skip',t('Pass · 0 pts','跳过 · 0 分')):''))
}
function act(a){
 if(dlg.open&&!['close','quit','skip','exitMap'].includes(a)&&!a.match(/^(openArt|eraseArt|removeArt)/))return
 if(a==='close'){dlg.close();return}
 if(a==='lang'){zh=!zh;writeItem('zh',zh);render();return}
 if(a==='full'){if(window.chrome?.webview)window.chrome.webview.postMessage('fullscreen');else if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{});return}
 if(a==='sound'){sound=!sound;writeItem('sound',sound);navbar();tone([659]);return}
 if(a==='music'){music=!music;navbar();barTimer=0;toast(music?t('Music on','音乐开启'):t('Music off','音乐关闭'));return}
 if(a==='help')return help()
 if(a==='home'||a==='map'){
  if(['play','quiz','bonus'].includes(mode)||(!roam&&['reveal','win','failed','intro'].includes(mode)))return confirmExit(a)
  if(mode==='rules'&&a==='map')return act('returnRules')
  a=a==='map'?'exitMap':'quit'
 }
 if(a==='quit'||a==='exitMap'||a==='roam'){
  dlg.close();playingSong=false;fx=[];fireworkUntil=0;directQuiz=false
  if(a==='quit'){mode='home';roam=false;freeSettings();render()}else visitMap()
  return
 }
 if(a==='import'){importPuzzle();return}
 if(a==='studio'){roam=true;mode='studio';templateMode=0;render();return}
 if(a==='tour'){roam=false;hard=matchExpert;mode='tour';render();return}
 if(a==='album'){roam=true;mode='album';render();return}
 if(a==='riddles'){riddleRun=!riddleRun;render();return}
 if(a==='hard'){
  hard=!hard
  if(roam){rules.fold=hard?6:4;rules.grid=hard?4:3;rules.gates=hard?18:12;rememberSettings()}else matchExpert=hard
  tone(hard?[587,784]:[784,587]);render();return
 }
 if(a==='rules'){backMode=mode;mode='rules';render();return}
 if(a==='returnRules'){rememberSettings();mode=backMode;render();return}
 if(a==='presetRules'){hard=false;clockless=false;Object.assign(rules,defaults);rememberSettings();render();return}
 if(a==='timers'){clockless=!clockless;rememberSettings();render();return}
 if(a.startsWith('set-')){let [,field,v]=a.split('-');rules[field]=Number(v);rememberSettings();render();return}
 if(a.startsWith('poi'))return gotoPoi(+a.slice(3))
 if(a.startsWith('answer')){reply=+a.slice(6);journal.letters[storyId]=true;save();tone([659,784]);render();return}
 if(a==='readAgain'){reply=-1;render();return}
 if(a==='compose'){musicQueue=[];lastKey=-1;roam=true;mode='music';playingSong=false;idx=2;render();return}
 if(a==='wish'||a==='moreWish'||a==='useCard'){mode='wish';sent=false;if(a==='moreWish')launchText='';if(a==='useCard')launchText=art.wish;render();return}
 if(a==='sendWish'){if(!launchText.trim())launchText=t('May all your wishes come true.','愿你心想事成。');sent=true;fireworkUntil=time+5;tone([392,523,659,784,1047]);render();return}
 if(['studio','shelf'].includes(mode))return edit(a)
 if(mode==='music')return composeAct(a)
 if(a==='duel'||a==='solo'||a==='sprint'){
  directQuiz=a==='sprint';roam=false;team=a!=='solo';practice=false;reset()
  if(directQuiz){g={};act('extra')}return
 }
 if(a==='again')return act(directQuiz?'sprint':team?'duel':'solo')
 if(a==='begin'||a==='retry'){fx=[];if(a==='retry')used++;play();return}
 if(a==='pause')return pause()
 if(a==='skip'){dlg.close();win('This stop is worth zero points.','本站未计分。',true);return}
 if(a==='revisit'&&roam){stats=[];bonus=[0,0];points=[0,0];used=0;phase=0;fx=[];play();return}
 if(a==='onward'&&mode==='win'&&!roam){if(idx<3){idx++;intro()}else{mode='end';render()}return}
 if(a==='onlyQuiz'){g={};phase=0;ask();return}
 if(a==='ask'){phase=0;ask();return}
 if(a[0]==='v'&&a.length===3)return cast(+a[1],+a[2])
 if(a==='next'&&mode==='reveal'){
  if(phase===2){if(++which<bonusList.length)return ask()}
  else if(phase===0){phase=1;return ask()}
  else if(roam)return visitMap()
  else if(!practice&&idx<3){idx++;return intro()}
  mode='end';render();return
 }
 if(a==='extra'){phase=2;which=0;bonusList=shuffle(extra);ask();return}
 if(mode!=='play')return
 if(a.startsWith('sq')){let i=+a.slice(2);g.pick[i]^=1;g.warn=-1;g.msg=null;tone([g.pick[i]?660:392]);render()}
 if(a==='check'||a==='hint')checkFold(a==='hint')
 if(a.startsWith('bell'))repeatNote(+a.slice(4))
 if(a==='replay'){g.cost+=10;flash();render()}
 if(a.startsWith('tile'))swap(+a.slice(4))
 if(a==='vaseHint'){
  let i=g.tiles.findIndex((x,j)=>x!==j),j=g.tiles.indexOf(i)
  g.sel=i;if(g.suggested!==i)g.cost+=10;g.suggested=i;g.msg=T('Swap tile '+(i+1)+' with '+(j+1)+'. Click '+(j+1)+' now.','交换 '+(i+1)+' 和 '+(j+1)+'。现在点击 '+(j+1)+'。');render()
 }
}
document.onclick=e=>{
 let b=e.target.closest('[data-do]');if(b?.classList.contains('piece')&&e.detail!==0)return
 if(b)return act(b.dataset.do)
 let r=stage.getBoundingClientRect(),x=(e.clientX-r.left)*1440/r.width,y=(e.clientY-r.top)*810/r.height
 if(dlg.open)return
 if(e.target.id==='riverboard'){r=e.target.getBoundingClientRect();move(Math.max(0,Math.min(2,Math.floor(((e.clientY-r.top)/r.height*522-103)/137))))}
 else if(mode==='map'){
  for(let [n,[xx,yy]] of pois.slice(0,4).entries()){
   if(Math.abs(x-xx)<153&&y>yy-175&&y<yy-28){gotoPoi(n);return}
  }
  crane.tar=[Math.max(35,Math.min(1405,x)),Math.max(89,Math.min(695,y))]}
 else if(['home','wish'].includes(mode)&&!e.target.closest('input'))flare(x,y)
}
document.onkeydown=e=>{
 if(e.repeat||dlg.open||e.isComposing||cutting)return
 if(e.target.tagName==='INPUT'&&e.target.type!=='range'){
  if(e.key==='Enter'&&e.target.id==='skyInput')act('sendWish')
  if(e.key==='Escape')e.target.blur()
  return
 }
 let k=e.key.toLowerCase()
 if(e.ctrlKey||e.metaKey||e.altKey){if(mode==='studio'&&e.ctrlKey&&['z','y'].includes(k)){e.preventDefault();act(k==='y'||e.shiftKey?'redo':'undo')}return}
 if(k==='escape'&&mode!=='home'){
  e.preventDefault()
  if(mode==='rules')return act('returnRules')
  if(mode==='shelf')return act('backArt')
  if(mode==='studio'&&templateMode)return act('design')
  return act(roam&&mode!=='map'?'map':'home')
 }
 if(k==='p'&&['play','bonus'].includes(mode))return pause()
 if(mode==='map'){if(k==='enter'&&near>=0&&e.target.tagName!=='BUTTON'){e.preventDefault();gotoPoi(near)}else keys.add(k);return}
 if(mode==='music'&&/^[1-6]$/.test(k))return composeAct('note'+(+k-1))
 if(mode==='play'){
  if(idx===1){if(k==='arrowup')move(g.lane-1);if(k==='arrowdown')move(g.lane+1);if(/^[123]$/.test(k))move(+k-1)}
  if(idx===2&&/^[1-6]$/.test(k))repeatNote(+k-1)
 }
 if(['quiz','bonus'].includes(mode)){let i=(team?'zxcjkl':'abc').indexOf(k);if(i>=0)cast(Math.floor(i/3),i%3)}
}
document.onkeyup=e=>keys.delete(e.key.toLowerCase())
function tick(dt){
 elapsed=(elapsed||0)+dt
 if(mode==='play'||mode==='bonus'){
  g.time-=dt;clockUI()
  if(g.time<=0){if(mode==='bonus')return reveal();return fail('Time is up. Try again or move on.','时间到。再试一次，或选择跳过。')}
  if(mode==='play'){if(idx===1)swim(dt);if(idx===2)hear(dt)}
 }
}
window.addEventListener('blur',()=>{keys.clear();if(['play','bonus'].includes(mode)&&!dlg.open)pause()})


function importPuzzle(){
 let file=document.createElement('input');file.type='file';file.accept='image/jpeg,image/png,image/webp'
 file.onchange=async()=>{
  const f=file.files?.[0];if(!f)return
  if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>32*1024*1024){toast(t('Use a JPG, PNG or WebP up to 32 MB.','请选 32 MB 以内的 JPG、PNG 或 WebP。'));return}
  try{
   const im=await createImageBitmap(f)
   if(mode!=='intro'||idx!==3){im.close();return}
   let s=Math.min(im.width,im.height),cv=newCanvas(1000),c=cv.getContext('2d')
   c.fillStyle='#fff7dd';c.fillRect(0,0,1000,1000)
   c.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,1000,1000);im.close()
   vaseURL=cv.toDataURL('image/jpeg',.94);customTiles=true;imported=true;render()
   toast(t('Center crop · local play only','已居中裁成方形，仅用于本次游戏'))
  }catch{toast(t('Cannot read this image. Try a different photo.','无法读取，请换一张图片。'))}
 }
 file.click()
}