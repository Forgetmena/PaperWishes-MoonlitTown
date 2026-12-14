const p=$('#petals').getContext('2d')
const sprites=[],sparks=[],keys=new Set()
let music=false,mutedFX=false,clockless=false,roam=false,customTiles=false,customMelody=false,melody=[],playingSong=false,track=0,barTimer=0
let time=0, notification=0,fireworkUntil=0
const safe=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
function newCanvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function boot(){
 zh=!!loadItem('zh',false);sound=loadItem('sound',true)!==false
 let im=$('#sprite'),W=im.naturalWidth/2172
 for(let [a,b] of [[0,677],[680,1453],[1454,2172]]){
  let cv=newCanvas((b-a)*W,im.naturalHeight),c=cv.getContext('2d')
  c.drawImage(im,-a*W,0);let frame=c.getImageData(0,0,cv.width,cv.height),d=frame.data
  for(let i=0;i<d.length;i+=4){let v=Math.min(d[i],d[i+1],d[i+2]);if(v>233)d[i+3]=Math.min(255,(251-v)*13)}
  c.putImageData(frame,0,0);sprites.push(cv)
 }
 stage.style.setProperty('--lamp','url('+sprites[0].toDataURL()+')')
 vaseURL=disc[2].toDataURL()
 stage.insertAdjacentHTML('beforeend','<aside id="toast" role="status"></aside>')
 if(window.chrome?.webview)window.chrome.webview.addEventListener('message',e=>toast(e.data==='ok'?t('Saved','保存成功'):t('Could not save this file','文件未能保存')))
 initArt()
}
function toast(x){$('#toast').textContent=x;$('#toast').classList.add('show');notification=time+2.4}
function pluck(f,duration,level){
 if(!music)return
 try{
  ac=ac||new AudioContext();ac.resume()
  for(let [mul,vol] of [[1,1],[2.002,.24],[3.01,.07]]){
   let o=ac.createOscillator(),env=ac.createGain(),s=ac.currentTime;o.frequency.value=f*mul
   env.gain.setValueAtTime(0,s);env.gain.linearRampToValueAtTime(level*vol,s+.015);env.gain.exponentialRampToValueAtTime(.00001,s+duration/mul**.4)
   o.connect(env);env.connect(ac.destination);o.start(s);o.stop(s+duration)
  }
 }catch{}
}
const song=[0,2,4,7,9,7,4,2, -3,0,2,4,7,4,2,0, 4,7,9,12,14,12,9,7, 2,4,7,9,7,2,0,null]
function ambience(dt){
 if(!music||mode==='music'||(mode==='play'&&idx===2))return
 barTimer-=dt;if(barTimer>0)return
 let n=track++%32,s=song[n]
 if(n%4===0)pluck(130.813*2**([0,-5,-3,-5,0,-3,-5,0][n/4]/12),4,.036)
 if(s!==null)pluck(261.6256*2**(s/12),2.85,.049)
 barTimer=[.48,.47,.48,.95,.32,.32,.76,1.36][n%8]
}
function flare(x,y,count=54){
 let color=['#ffdb87','#ffa453','#ff6751','#6af9d0'][rand(4)]
 for(let i=0;i<count;i++){
  let a=tau*i/count,d=Math.random()*123+41
  sparks.push({x,y,vx:d*Math.cos(a),vy:d*Math.sin(a)-40,life:.66+Math.random()*.83,c:Math.random()>.22?color:'#fff1a2'})
 }
}
function drawLights(dt){
 if(['home','map','album','studio','music','story','wish','tour'].includes(mode)){
  p.save();p.globalCompositeOperation='lighter'
  for(let i=0;i<68;i++){
   let x=12+((i*593)%1420)+17*Math.cos(i*11+time*.78),y=822-(i*139+time*(11+i%22))%839,r=1+i%4*.48
   p.globalAlpha=.28+.23*Math.cos(i+time*(.8+i%3));p.shadowColor='#ff9f26';p.shadowBlur=10;p.fillStyle='#ffc661';p.beginPath();p.arc(x,y,r,0,tau);p.fill()
  }
  p.restore()
 }
 if(mode==='home'||mode==='wish'){
  for(let i=0;i<8;i++){
   let y=695-((time*(11+2*(i%4))+i*199)%772),x=585+(i*237)%862+26*Math.sin(i+time*.23),r=17+(i*21)%34
   p.save();p.translate(x,y);p.rotate(.12*Math.cos(time+i));p.shadowColor='#ff9600';p.shadowBlur=15;p.globalAlpha=Math.min(.83,Math.max(0,(684-y)/100));p.drawImage(sprites[0],-r/2,-r/2,r,r*1.05);p.restore()
  }
 }
 if(fireworkUntil>time&&Math.random()<dt*2)flare(125+rand(1190),100+rand(365),80)
 p.save();p.globalCompositeOperation='lighter'
 for(let i=sparks.length-1;i>=0;i--){
  let a=sparks[i];a.life-=dt;if(a.life<=0){sparks.splice(i,1);continue}
  p.globalAlpha=Math.min(1,a.life*1.9);p.strokeStyle=a.c;p.lineWidth=2;p.beginPath();p.moveTo(a.x,a.y);a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=dt*135;a.vx*=1-dt*.7;p.lineTo(a.x+a.vx*.04,a.y+a.vy*.04);p.stroke()
 }
 p.restore()
}
function frame(now){
 let dt=Math.min(.08,(now-last)/1000);last=now
 if(!document.hidden){time+=dt;if(!dlg.open){tick(dt);if(mode==='map')fly(dt);if(mode==='music')sequenceTick();ambience(dt)}
 p.clearRect(0,0,1440,810);drawLights(dt)
 fx=fx.filter(f=>f.life>0)
 for(let f of fx){f.life-=dt;f.x+=f.vx*dt;f.vy+=740*dt;f.y+=f.vy*dt;f.r+=dt*6;p.save();p.globalAlpha=Math.max(0,Math.min(1,f.life*2));p.fillStyle=f.c;p.translate(f.x,f.y);p.rotate(f.r);p.fillRect(-5,-4,13,8);p.restore()}
 if(notification&&time>=notification){notification=0;$('#toast').classList.remove('show')}}
 requestAnimationFrame(frame)
}
function drawRiver(){
 let c=$('#riverboard').getContext('2d'),z=sounds[g.goal]
 c.clearRect(0,0,1160,522)
 // Use a single face with precomposed tone marks. Georgia lacks ǔ on Windows.
 const toneFace='"Segoe UI", Arial, "Noto Sans", sans-serif'
 function text(x,y,txt,size=23,color='#ffedd2',font=toneFace){
  c.textAlign='center';c.fillStyle=color;c.font='600 '+size+'px '+font
  const m=c.measureText(txt)
  c.fillText(txt,x+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,y)
 }
 c.fillStyle='#051c29ea';c.fillRect(0,0,1160,99)
 text(120,41,t('Gate ','水门 ')+(g.done+1)+' / '+g.total,24);text(120,75,t('Streak ','连击 ')+g.combo,20,'#a1e1cc')
 text(580,64,z[2+Number(zh)]+'   ·   '+z[1].normalize('NFC'),45,'#ffda89')
 text(1008,42,'♥ '.repeat(g.maxErr-g.err),26,'#ff9b87')
 text(1007,75,g.msg?L(g.msg):t('Choose a lane','选择水道'),20)
 if(!Number.isFinite(g.y))g.y=309
 let dest=172+g.lane*137;g.y+=(dest-g.y)*.28
 let tilt=(dest-g.y)/310
 for(let i=0;i<3;i++){
  let y=172+i*137,focus=g.lane===i
  c.fillStyle=focus?'#93e1c622':'#001c2877';c.fillRect(0,y-66,1160,132)
  for(let j=0;j<29;j++){let x=(j*87+1560-(elapsed*151)%1560)%1560;c.strokeStyle=j%3?'#a2dcca44':'#ffc26766';c.beginPath();c.ellipse(x,y+Math.sin(j*381+elapsed)*53,8+j%14,2,0,0,Math.PI);c.stroke()}
  text(38,y+11,''+(1+i),28,focus?'#fff1bf':'#bfd6d1')
  let x=1070-826*g.run/g.duration,word=sounds[g.choices[i]]
  c.beginPath();c.arc(x,y,53,0,Math.PI*2);c.fillStyle=focus?'#fff2ca':'#d5f5e6';c.fill();c.strokeStyle=focus?'#ffc049':'#70a094';c.lineWidth=4;c.stroke()
  text(x,y+(hard?17:4),word[0],48,'#572419','STKaiti, KaiTi, "Microsoft YaHei", serif')
  if(!hard)text(x,y+32,word[1].normalize('NFC'),22,'#694538')
 }
 c.save();c.translate(156,g.y+Math.sin(elapsed*4)*4);c.rotate(tilt+Math.sin(elapsed*5)*.06);c.shadowColor='#ffe481';c.shadowBlur=12;c.drawImage(sprites[1],-82,-78,166,156);c.restore()
 if(elapsed-g.feedback<.65){let k=(elapsed-g.feedback)/.65;c.strokeStyle=g.hit?'#fff0ab':'#fa5e39';c.lineWidth=4;c.globalAlpha=1-k;c.beginPath();c.ellipse(159,g.y,108+90*k,49+50*k,0,0,tau);c.stroke();c.globalAlpha=1}
}

