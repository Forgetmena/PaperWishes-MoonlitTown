const colors=['#cc321c','#9b1536','#e18c29','#02746e','#21589a','#352447','#202633']
const swatches=[T('Vermilion','朱红'),T('Carmine','胭脂'),T('Gold','金黄'),T('Jade','碧玉'),T('Cobalt','青花'),T('Violet','紫檀'),T('Ink','墨色')]
const papers=[T('Circle','圆纸'),T('Square','方纸'),T('Fish','锦鲤'),T('Bat','蝙蝠'),T('Vase','花瓶')]
const toolsArt=[T('Cut','剪线'),T('Patch','补纸'),T('Petal','花瓣'),T('Diamond','菱形'),T('Heart','爱心')]
const tip=(en,cn)=>t(en,cn)
let art,brush=0,folds=6,mirror=true,weight=23,redoStack=[],cutting=null,album=[],draftId='',templateMode=0,stampNow=0
let artCache=newCanvas(960),frozen=newCanvas(960)
const emptyArt=()=>({color:0,shape:0,lines:[],name:'',wish:'May good fortune come your way!',frame:0})
function loadItem(k,def){try{let v=JSON.parse(localStorage.getItem('moon3.'+k));return v??def}catch{return def}}
function writeItem(k,v){try{localStorage.setItem('moon3.'+k,JSON.stringify(v));return true}catch{return false}}
function motifPreset(i=0){
 let o=emptyArt()
 o.color=[0,3,4][i];o.shape=i===1?1:0
 function mark(type,x,y,size,s=8,path=null,restore=false){o.lines.push({type,size,s,mirror:true,pts:path||[[480+x,480+y]]})}
 if(i===0){
  mark(2,0,-348,130);mark(2,60,-304,112);mark(3,0,-216,72);mark(2,0,-113,91)
  mark(0,0,0,26,8,[[480,64],[511,72],[547,95],[567,119],[583,148]])
  mark(0,0,0,21,8,[[500,243],[524,265],[535,295],[533,330]])
  mark(0,0,-433,22,32);mark(0,0,-186,20,16);mark(0,0,0,60,1)
 }else if(i===1){
  mark(3,0,-360,80,4);mark(4,130,-345,103,4);mark(2,180,-410,90,4)
  mark(0,0,0,25,4,[[543,394],[628,351],[677,264],[671,167],[736,104],[824,111],[872,153],[871,224],[831,243]])
  mark(2,0,-218,147,4);mark(3,0,-99,69,4);mark(0,0,0,32,1)
 }else{
  mark(0,0,0,18,12,[[485,265],[525,195],[550,168],[577,162],[567,113],[515,78],[498,72]])
  mark(2,0,-140,118,12);mark(3,0,-315,57,12);mark(0,0,-410,26,24);mark(0,0,0,86,1)
 }
 return o
}
function initArt(){
 album=loadItem('album',[]);art=loadItem('draft',null)||motifPreset();draftId=loadItem('current','')
}
let undoStack=[],storageWarning=false
function paintState(){
 return {shape:art.shape,lines:art.lines.slice(),color:art.color,id:draftId,pattern:stampNow}
}
function syncHistory(){
 if($('#paper')){
  $('[data-do="undo"]').disabled=!undoStack.length
  $('[data-do="redo"]').disabled=!redoStack.length
 }
}
function rememberArt(){
 undoStack.push(paintState())
 if(undoStack.length>250)undoStack.shift()
 redoStack=[]
}
function stepHistory(from,to){
 if(!from.length)return
 to.push(paintState())
 const snap=from.pop()
 Object.assign(art,{shape:snap.shape,color:snap.color,lines:snap.lines})
 draftId=snap.id;stampNow=snap.pattern
}
function saveArtState(){
 const ok=writeItem('draft',art)
 if(ok)writeItem('current',draftId)
 else if(!storageWarning){toast(t('Draft not saved. Export a PNG to keep your work.','草稿没能保存，请及时导出图片。'));storageWarning=true}
 syncHistory()
}
function saveArt(copy=false){
 if(copy&&album.length>=12){toast(t('Your album is full. Export a PNG or remove a copy.','作品集已满，请导出图片或删除一份副本。'));return}
 if(copy||!draftId||!album.some(v=>v.id===draftId))draftId=Date.now().toString(36)
 let list=[{id:draftId,o:structuredClone(art)},...album.filter(x=>x.id!==draftId)]
 if(list.length>12){toast(t('Album full. Delete one design first.','作品集已满，请先删除一幅。'));draftId='';return}
 let ok=writeItem('album',list);album=list;saveArtState()
 toast(ok?t('Saved to your album','已存入作品集'):t('Saved for this session only. Export a PNG to keep it.','当前仅保留在本次会话，请导出图片。'))
}
function paintLine(c,line){
 let {type,size,s,mirror,pts}=line
 c.save();c.translate(480,480);c.globalCompositeOperation=type===1?'source-over':'destination-out'
 c.lineCap='round';c.lineJoin='round';c.lineWidth=size;c.strokeStyle=c.fillStyle='#fff'
 for(let i=0;i<s;i++)for(let ref=0;ref<=(mirror?1:0);ref++){
  c.save();c.rotate(i*tau/s);if(ref)c.scale(-1,1)
  let x=pts[0][0]-480,y=pts[0][1]-480
  c.beginPath()
  if(type<=1){
   if(pts.length===1){c.arc(x,y,size/2,0,tau);c.fill()}
   else{c.moveTo(x,y);for(let j=1;j<pts.length;j++)c.lineTo(pts[j][0]-480,pts[j][1]-480);c.stroke()}
  }else{
   c.translate(x,y);c.rotate(Math.atan2(y,x)+Math.PI/2);c.scale(size,size)
   if(type===2){c.moveTo(0,-.62);c.bezierCurveTo(.40,-.1,.29,.23,0,.6);c.bezierCurveTo(-.29,.23,-.40,-.1,0,-.62)}
   if(type===3){c.moveTo(0,-.62);c.lineTo(.37,0);c.lineTo(0,.62);c.lineTo(-.37,0)}
   if(type===4){c.moveTo(0,.47);c.bezierCurveTo(1,-.37,.21,-.68,0,-.26);c.bezierCurveTo(-.21,-.68,-1,-.37,0,.47)}
   c.closePath();c.fill()
  }
  c.restore()
 }
 c.restore()
}
function drawArt(cv,o,active=null){
 let c=cv.getContext('2d');c.save();c.scale(cv.width/960,cv.height/960);c.clearRect(0,0,960,960)
 c.beginPath();if(o.shape===1)c.rect(27,27,906,906);else c.arc(480,480,460,0,tau)
 c.clip()
 if(o.shape<2){c.fillStyle='#fff';c.fillRect(0,0,960,960)}
 else c.drawImage(disc[o.shape-2],18,18,924,924)
 for(let l of o.lines)paintLine(c,l)
 if(active)paintLine(c,active)
 c.globalCompositeOperation='source-in'
 let g=c.createLinearGradient(50,0,780,910),color=colors[o.color];g.addColorStop(0,color);g.addColorStop(1,color);c.fillStyle=g;c.fillRect(0,0,960,960)
 c.globalCompositeOperation='source-atop';c.globalAlpha=.1;c.drawImage($('#scene'),200,40,765,730,0,0,960,960)
 c.globalAlpha=1;g=c.createLinearGradient(0,30,300,950);g.addColorStop(0,'#ffda700d');g.addColorStop(1,'#2404194a');c.fillStyle=g;c.fillRect(0,0,960,960)
 c.restore();return cv
}
function drawPaper(){
 if(!cutting){drawArt(artCache,art);let f=frozen.getContext('2d');f.clearRect(0,0,960,960);f.drawImage(artCache,0,0)}
 else if(cutting.type===1)drawArt(artCache,art,cutting)
 else{let f=artCache.getContext('2d');f.clearRect(0,0,960,960);f.drawImage(frozen,0,0);paintLine(f,cutting)}
 let canvas=$('#paper')
 if(!canvas)return
 let c=canvas.getContext('2d');c.clearRect(0,0,960,960);c.save();c.shadowColor='#5b24064d';c.shadowOffsetY=7;c.shadowOffsetX=5;c.shadowBlur=6;c.drawImage(artCache,0,0);c.restore()
}
function card(){
 let out=newCanvas(1800,1200),c=out.getContext('2d')
 c.drawImage($('#scene'),0,0,1800,1200)
 let small=drawArt(newCanvas(1350),art)
 c.save();c.shadowColor='#60200639';c.shadowBlur=13;c.shadowOffsetX=8;c.shadowOffsetY=10;c.drawImage(small,56,162,833,833);c.restore()
 let color=colors[art.color]
 c.strokeStyle=color;c.lineWidth=2;c.strokeRect(40,40,1720,1120)
 c.textAlign='center';c.fillStyle=color
 c.font='67px STXingkai, STKaiti, KaiTi';c.fillText('剪 纸 寄 愿',1296,308)
 c.fillRect(1216,361,160,3)
 let msg=art.wish.trim()||'Paper Wishes'
 let lines=[],fontSize=62
 for(;fontSize>=32;fontSize-=2){
  c.font='italic '+fontSize+'px Georgia,STKaiti,KaiTi';let line='';lines=[]
  const tokens=msg.match(/[a-zA-Z0-9’'-]+\s*|./gu)||[]
  for(let token of tokens){
   const pieces=c.measureText(token).width>710?Array.from(token):[token]
   for(const part of pieces){
    if(c.measureText(line+part).width>710&&line.trim()){lines.push(line.trim());line=''}
    line+=part
   }
  }
  if(line.trim())lines.push(line.trim())
  if(lines.length*fontSize*1.32<406)break
 }
 c.fillStyle='#362119'
 lines.forEach((s,i)=>c.fillText(s,1296,618+(i-(lines.length-1)/2)*fontSize*1.32,728))
 if(art.name.trim()){c.fillStyle=color;c.font='italic 43px Georgia, STKaiti';c.fillText(art.name.trim(),1296,885,660)}
 c.font='27px Georgia';c.fillStyle='#7a492a';c.fillText('P A P E R    W I S H E S',1296,975)
 return out
}
function download(out,name){
 let url=out.toDataURL('image/png')
 if(window.chrome?.webview)window.chrome.webview.postMessage('save:'+url.split(',')[1])
 else{let a=document.createElement('a');a.href=url;a.download=name+'.png';document.body.appendChild(a);a.click();a.remove()}
}
function studioHTML(){
 let preview=templateMode===1
 let choice=(a,b,c,items)=>`<div class="choices">${items.map((l,i)=>button(a+i,Array.isArray(l)?L(l):l,'pick '+(b===i?'chosen':''))).join('')}</div>`
 let row=(l,v)=>`<div class="ruleRow"><span>${l}</span>${v}</div>`
 return `<div class="atelier appear">
 <div class="desk ${preview?'deskcard':''}">
 <div class="deskhead">${bits(t('PAPER STUDIO','剪纸工坊'),'eyebrow')}${preview?'':`<div>${button('undo',ic('undo')+t(' Undo',' 撤销'),'flat')}${button('redo',ic('redo')+t(' Redo',' 重做'),'flat')}${button('clean',t('Blank','清空'),'flat')}</div>`}</div>
 <div class="sheetWrap">${preview?'<canvas width="1800" height="1200" id="post"></canvas>':'<canvas width="960" height="960" id="paper"></canvas>'}</div>
 <div class="underDesk">${preview?t('Postcard  ·  1800 × 1200 px','祝福明信片  ·  1800 × 1200 像素'):t('Drag to draw. Cutouts repeat around the center.','按住拖动画线，剪痕会绕中心对称展开。')}</div></div>
 <div class="toolbox parchment">
 <div class="tabs">${button('design',t('Design','剪纸'),'tab '+(!preview?'here':''))}${button('preview',t('Postcard','写贺卡'),'tab '+(preview?'here':''))}${button('shelf',t('Album','作品集'),'tab')}</div>
 ${!preview?`<div class="setting"><label>${t('Paper','纸样')}</label>${choice('shape',art.shape,0,papers)}</div>
 <div class="swatches">${colors.map((col,i)=>`<button title="${L(swatches[i])}" class="swatch ${art.color===i?'checked':''}" style="background:${col}" data-do="ink${i}"></button>`).join('')}</div>
 <div class="setting"><label>${t('Tool','工具')}</label>${choice('brush',brush,0,toolsArt)}</div>
 ${row(t('Width','尺寸'),`<input type="range" id="size" min="5" max="120" value="${weight}"><b id="sizeV">${weight}</b>`)}
 ${row(t('Repeats','重复'),`<input type="range" id="folds" min="1" max="12" value="${folds}"><b id="foldV">${folds}</b>`)}
 ${row(t('Mirror','镜像'),button('mirror',mirror?t('On','开启'):t('Off','关闭'),'switch '+(mirror?'lit':'')))}
 <div class="controls sets">${button('preset',ic('shuffle')+t(' New pattern',' 换个花样'),'flat')}${button('puzzlify',ic('tiles')+t(' Make puzzle',' 变成拼图'),'flat')}</div>`:
 `<div class="letter"><label>${t('Your wish','写下祝福')}<input id="wishTxt" maxlength="72" value="${safe(art.wish)}"></label>
 <label>${t('Signature','署名')}<input id="sig" maxlength="26" value="${safe(art.name)}" placeholder="${t('Optional','选填')}"></label>
 <label>${t('Try a greeting','挑选一句祝福')}</label>${data.map((d,i)=>button('greeting'+i,d.idiom+'　'+d.word,'wishline')).join('')}</div>`}
 <div class="actions">${button('storeArt',t('Save copy','保存副本'),'secondary')}${btn(preview?'cardSave':'png',t('Export PNG','导出图片'))}</div>
 </div></div>`
}
function mountArt(){
 if(templateMode){
  function redraw(){$('#post').getContext('2d').drawImage(card(),0,0);saveArtState()}
  $('#wishTxt').oninput=e=>{art.wish=e.target.value;redraw()}
  $('#sig').oninput=e=>{art.name=e.target.value;redraw()};redraw();return
 }
 drawPaper();syncHistory()
 $('#size').oninput=e=>{$('#sizeV').innerText=weight=+e.target.value}
 $('#folds').oninput=e=>{$('#foldV').innerText=folds=+e.target.value}
 let cv=$('#paper')
 function pos(e){let r=cv.getBoundingClientRect();return [Math.round((e.clientX-r.left)/r.width*960),Math.round((e.clientY-r.top)/r.height*960)]}
 cv.onpointerdown=e=>{
  if(cutting||!e.isPrimary||e.button!==0)return
  if(art.lines.length>=240){toast(t('240 strokes. Save this design before starting another.','已达 240 笔，请先保存作品。'));return}
  cv.setPointerCapture(e.pointerId);let xy=pos(e)
  cutting={type:brush,size:brush>1?weight*1.6:weight,s:folds,mirror,pts:[xy]};drawPaper()
 }
 cv.onpointermove=e=>{
  if(!cutting||!cv.hasPointerCapture(e.pointerId))return
  let v=pos(e),a=cutting.pts.at(-1)
  if(Math.hypot(a[0]-v[0],a[1]-v[1])<3)return
  if(brush>1)cutting.pts=[v];else if(cutting.pts.length<900)cutting.pts.push(v)
  drawPaper()
 }
 cv.onlostpointercapture=cv.onpointerup=cv.onpointercancel=e=>{if(!cutting||!e.isPrimary)return;rememberArt();art.lines.push(cutting);cutting=null;drawPaper();saveArtState();tone([523+rand(4)*66])}
}
function shelfHTML(){
 return `<div class="shelf parchment appear"><div class="controls"><h2>${t('Your album','我的作品集')}</h2><span>${album.length} / 12</span>${link('backArt',t('Back to studio','返回工坊'))}</div>${album.length?'<div class="collection">'+album.map((v,i)=>`<button data-do="restore${i}" class="saved"><canvas id="saved${i}" width="250" height="250"></canvas><div>${safe(v.o.name)||t('Paper cut ','窗花 ')+(album.length-i)}</div></button>`).join('')+'</div>':'<p>'+t('Save a design in the studio to keep an editable copy here.','在工坊里保存副本，就可以在这里重新打开和编辑。')+'</p>'}<div class="footnote">${t('Select a design to open it. Designs stay on this device.','点击作品可重新打开。作品保存在本机。')}</div></div>`
}
function edit(a){
 const n=parseInt(a.match(/\d+$/)?.[0])
 if(a==='undo')stepHistory(undoStack,redoStack)
 if(a==='redo')stepHistory(redoStack,undoStack)
 if(a==='clean'&&(art.shape||art.lines.length)){rememberArt();art.lines=[];art.shape=0;draftId=''}
 if(a==='mirror')mirror=!mirror
 if(a.startsWith('shape')&&n!==art.shape){
  rememberArt()
  if(n>=2&&art.shape<2&&[0,1,2].some(i=>JSON.stringify(art.lines)===JSON.stringify(motifPreset(i).lines)))art.lines=[]
  art.shape=n
 }
 if(a.startsWith('ink')&&n!==art.color){rememberArt();art.color=n}
 if(a.startsWith('brush'))brush=n
 if(a.startsWith('greeting'))art.wish=L(data[n].wish)
 if(a==='preset'){
  rememberArt()
  art={...motifPreset(++stampNow%3),name:art.name,wish:art.wish};draftId=''
 }
 if(a==='storeArt'){saveArt(true);return}
 if(a==='preview')templateMode=1
 if(a==='design')templateMode=0
 if(a==='shelf'){mode='shelf';render();return}
 if(a==='backArt')mode='studio'
 if(a.startsWith('restore')){
  const item=album[n]
  showModal('<h2>'+t('Open this design?','打开作品？')+'</h2><p>'+t('Opening replaces your current draft. Saved copies stay in the album.','打开后将替换当前草稿，已保存的副本会保留。')+'</p>'+button('openArt'+n,t('Open','打开'))+'　'+link('removeArt'+n,t('Delete','删除'))+'　'+link('close',t('Cancel','取消')));return
 }
 if(a.startsWith('openArt')){dlg.close();draftId=album[n].id;art=structuredClone(album[n].o);undoStack=[];redoStack=[];mode='studio';templateMode=0}
 if(a.startsWith('removeArt')){dlg.close();showModal('<h2>'+t('Delete this copy?','确定删除这个副本？')+'</h2>'+button('eraseArt'+n,t('Delete','删除'))+'　'+link('close',t('Cancel','取消')));return}
 if(a.startsWith('eraseArt')){dlg.close();const list=album.filter((_,i)=>i!==n);if(writeItem('album',list))album=list;else toast(t('Could not update album.','无法更新作品集。'))}
 if(a==='png')return download(drawArt(newCanvas(1920),art),'Paper-cut')
 if(a==='cardSave')return download(card(),'Paper-Wishes')
 if(a==='puzzlify'){
  saveArtState();roam=true;team=false;practice=true;reset(3);customTiles=true;imported=false
  let cv=newCanvas(864),c=cv.getContext('2d');c.drawImage($('#scene'),0,0,864,864);c.drawImage(drawArt(newCanvas(830),art),17,17)
  c.strokeStyle='#b2814e99';c.lineWidth=2;c.strokeRect(10,10,844,844)
  c.fillStyle='#906239';c.font='18px Georgia'
  for(let i=0;i<rules.grid**2;i++)c.fillText(String.fromCharCode(65+i),26+i%rules.grid*864/rules.grid,42+Math.floor(i/rules.grid)*864/rules.grid)
  vaseURL=cv.toDataURL();render();return
 }
 saveArtState();render()
}


