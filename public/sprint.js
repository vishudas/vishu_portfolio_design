// Solid rectangles: feet land on the top; the head stops on the underside;
 // horizontal motion stops at the sides. Swept edge crossings prevent tunneling.
function sprintPlatformMotion(px,py,vx,vy,dt,platforms,minX){
 const half=8,height=24;
 let nx=Math.max(minX,px+vx*dt),ny=py+vy*dt,grounded=false;
 for(const [x,y,w] of platforms){
  const bottom=y+(w>150?90:19);
  if(py<=y||py-height>=bottom)continue;
  if(vx>0&&px+half<=x&&nx+half>=x){nx=Math.min(nx,x-half);}
  if(vx<0&&px-half>=x+w&&nx-half<=x+w){nx=Math.max(nx,x+w+half);}
 }
 if(nx!==Math.max(minX,px+vx*dt))vx=0;
 px=nx;
 for(const [x,y,w] of platforms){
  const bottom=y+(w>150?90:19);
  if(px+half<=x||px-half>=x+w)continue;
  if(vy>=0&&py<=y&&ny>=y){ny=Math.min(ny,y);grounded=true;}
  if(vy<0&&py-height>=bottom&&ny-height<=bottom){ny=Math.max(ny,bottom+height);}
 }
 if(grounded||ny!==py+vy*dt)vy=0;
 return {px,py:ny,vx,vy,grounded};
}
function startSprint(root,sprite){
 const $=s=>root.querySelector(s),canvas=$('.run'),ctx=canvas.getContext('2d'),splash=$('.splash')
 const ac=new AbortController(),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:ac.signal})
 const dialog=root.closest('dialog')
 dialog.classList.remove('playing')
 let audio
 function enableAudio(){
  try{
   audio??=new (window.AudioContext||window.webkitAudioContext)()
   if(audio.state==='suspended')audio.resume().catch(()=>{})
  }catch{}
 }
 function effect(fall){
  if(audio?.state!=='running')return
  const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime,d=fall ? .53:.16
  osc.type=fall?'triangle':'square'
  osc.frequency.setValueAtTime(fall?480:310,t)
  osc.frequency.exponentialRampToValueAtTime(fall?52:920,t+d)
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(fall ? .19:.046,t+.009)
  gain.gain.exponentialRampToValueAtTime(.0001,t+d)
  osc.connect(gain).connect(audio.destination)
  osc.start(t);osc.stop(t+d)
 }
 function coinChime(){
  if(audio?.state!=='running')return
  const now=audio.currentTime
  // A bright strike and a short metallic overtone.
  for(const [frequency,volume,decay] of [[1320,.105,.21],[2870,.038,.09]]){
   const tone=audio.createOscillator(),gain=audio.createGain()
   tone.frequency.setValueAtTime(frequency,now)
   gain.gain.setValueAtTime(0,now)
   gain.gain.linearRampToValueAtTime(volume,now+.004)
   gain.gain.exponentialRampToValueAtTime(.0001,now+decay)
   tone.connect(gain).connect(audio.destination)
   tone.start(now);tone.stop(now+decay)
  }
 }
 ac.signal.addEventListener('abort',()=>audio?.close())
 const held=new Set(),opening=[
 [0,218,282],[145,166,70],[238,126,67],[333,203,190],[413,150,66],[573,177,106],
 [731,213,280],[854,161,74],[965,123,69],[1067,192,113],[1230,158,110],
 [1395,209,228],[1490,157,80],[1678,179,96],[1828,143,85],[1955,198,283]]
 const red='#251942',white='#fffbd6'
 let platforms
 function platformCoins([x,y,w]){
  const count=w>150?4:2
  return Array.from({length:count},(_,i)=>({x:x+18+(w-36)*i/(count-1),y:y-26}))
 }
 function extend(){
  while(platforms.at(-1)[0]+platforms.at(-1)[2]<camera+900){
   const [x,y,w]=platforms.at(-1)
   const nextX=x+w+40+Math.floor(Math.random()*43)
   const nextY=Math.max(128,Math.min(220,y+Math.floor(Math.random()*91)-45))
   const width=100+Math.floor(Math.random()*145)
   const next=[nextX,nextY,width]
   platforms.push(next);coins.push(...platformCoins(next))
   if(width>=170&&Math.random()<.74){
    const a=nextX+42,b=nextX+width-30
    enemies.push({a,b,x:a,y:nextY,v:42})
   }
  }
  if(platforms[0][0]+platforms[0][2]<camera-40){
   platforms=platforms.filter(([x,,w])=>x+w>=camera-40)
   coins=coins.filter(c=>c.x>=camera-40)
   enemies=enemies.filter(e=>e.b>=camera-40)
  }
 }
 let px,py,vx,vy,dir,time,camera,coins,enemies,grace,buffer,score,distance,particles,state='intro',raf,prev
 const play=$('.play'),hint=splash.querySelectorAll('p')[1]
 play.insertAdjacentHTML('beforebegin',`
 <div class="runner"><input aria-label="Player name" placeholder="Enter player name" maxlength="18" required autocomplete="off"><small>Top 50 · One personal best per name. Equal distances share a rank.<br>Names and results are visible to everyone.</small></div>
 <section class="ranks" id="sprint-ranks" hidden><strong>Leaderboard · Top 50</strong><div role="status"></div><ol></ol><div class="pages"><button hidden>Previous</button><button hidden>Next</button><button hidden>Retry save</button></div></section>`)
 play.insertAdjacentHTML('afterend','<button type="button" class="viewRanks" aria-expanded="false" aria-controls="sprint-ranks">View Leaderboard</button><button class="switchRunner">Change player</button>')
 const runner=$('.runner'),input=$('.runner input'),panel=$('.ranks'),list=$('.ranks ol'),message=$('.ranks [role=status]'),change=$('.switchRunner')
 const [back,next,retry]=panel.querySelectorAll('button')
 let name='',token,current,version=0
 change.hidden=true
 const viewRanks=$('.viewRanks')
 viewRanks.onclick=()=>{
  const browsing=state==='intro'
  state=browsing?'scores':'intro'
  version++
  current=null
  list.replaceChildren()
  panel.hidden=!browsing
  play.hidden=runner.hidden=hint.hidden=$('p').hidden=browsing
  viewRanks.textContent=browsing?'← Back to game':'View Leaderboard'
  viewRanks.setAttribute('aria-expanded',String(browsing))
  splash.scrollTop=0
  if(browsing)leaderboard(0)
 }
 function validate(){
  const value=input.value.trim()
  play.disabled=!/[\p{L}\p{N}]/u.test(value)||/[\p{Cc}\p{Cf}]/u.test(value)
 }
 input.oninput=validate
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();play.click()}}
 validate()
 async function leaderboard(offset,run){
  const request=++version
  message.textContent=run?'Saving distance…':'Loading leaderboard…'
  back.hidden=next.hidden=retry.hidden=true
  try{
   const res=await fetch('/api/sprint?offset='+offset,run?{method:'POST',headers:{'Content-Type':'application/json','X-Sprint':'1'},body:JSON.stringify(run)}:{cache:'no-store'})
   if(!res.ok)throw Error()
   const data=await res.json()
   if(request!==version||ac.signal.aborted)return
   if(run)current=data.mine
   if(state==='scores'){
    message.textContent=data.rows.length?'Showing '+(offset+1)+'–'+(offset+data.rows.length)+' · By distance':'No scores yet. Be the first to play!'
   }else{
    message.textContent=current?name+' · '+(current.place==null?'Outside top 50':'Rank #'+current.place)+' · Best '+current.distance+' m':distance+' m'
   if(!data.rows.length)message.textContent+=' Be the first!'
   }
   list.replaceChildren()
   for(const row of data.rows){
    const li=document.createElement('li')
    if(row.id===current?.id)li.className='mine'
    for(const value of ['#'+row.place,row.name,row.distance+' m']){
     const span=document.createElement('span');span.textContent=value;li.append(span)
    }
    list.append(li)
   }
   list.scrollTop=0
   back.hidden=!offset;next.hidden=!data.more
   back.onclick=()=>leaderboard(offset-10)
   next.onclick=()=>leaderboard(offset+10)
  }catch{
   if(request!==version)return
   message.textContent=run?'Score not confirmed. Try again.':'Could not load scores.'
   retry.hidden=false;retry.textContent=run?'Retry save':'Reload'
   retry.onclick=()=>leaderboard(offset,run)
  }
 }
 change.onclick=()=>{
  viewRanks.hidden=false
  dialog.classList.remove('playing');version++;state='intro';panel.hidden=change.hidden=true;runner.hidden=hint.hidden=false
  $('h2').textContent='Skyline Sprint';$('p').textContent='One life. Run as far as you can, collect coins and jump on blobs.'
  play.textContent='Start game ▶';input.value='';validate();input.focus()
 }
 function restart(){
 platforms=opening.slice();time=score=distance=0;particles=[]
 coins=platforms.flatMap(platformCoins)
 enemies=[[353,498,203],[885,987,213],[1420,1600,209],[1990,2080,198]].map(([a,b,y])=>({a,b,x:a,y,v:42}))
 px=42;py=218;vx=vy=buffer=camera=0;grace=.1;dir=1
 }
 function overlay(mode,title,body,label){
 state=mode;held.clear();splash.hidden=false
 $('h2').textContent=title;$('p').textContent=body;$('.play').textContent=label
 const ended=mode==='lost'
 panel.hidden=change.hidden=!ended;hint.hidden=ended
 if(ended){
  $('p').textContent=distance+' m travelled · '+score+' coins collected'
  current=null;list.replaceChildren();leaderboard(0,{name,distance,token,elapsed:Math.ceil(time)})
 }
 splash.scrollTop=0
 if(!ended)play.focus({preventScroll:true})
 }
 function pause(){if(state==='run')overlay('paused','Paused',distance+' m travelled · '+score+' coins collected','Resume ▶')}
 $('.pause').onclick=pause
 $('.play').onclick=()=>{
 if(state==='scores')return
 if(state==='intro'){validate();if(play.disabled)return;name=input.value.trim();runner.hidden=true}
 if(state!=='paused'){version++;token=crypto.randomUUID();restart()}
 held.clear()
 viewRanks.hidden=true
 enableAudio();input.blur();dialog.classList.add('playing')
 state='run';splash.hidden=true;canvas.focus({preventScroll:true});prev=performance.now()
 }
 const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump'}
 function down(k){if(k==='jump'&&!held.has(k))buffer=.14;held.add(k)}
 on(window,'keydown',e=>{
 if(state!=='run')return
 if(e.code==='KeyP')pause()
 if(map[e.code]){e.preventDefault();if(!e.repeat)down(map[e.code])}
 })
 on(window,'keyup',e=>held.delete(map[e.code]))
 on(window,'blur',pause)
 on(document,'visibilitychange',()=>{if(document.hidden)pause()})
 root.querySelectorAll('[data-move]').forEach(b=>{
 const k=b.dataset.move
 on(b,'pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);down(k)})
 on(b,'lostpointercapture',()=>held.delete(k))
 on(b,'contextmenu',e=>e.preventDefault())
 })
 function burst(x,y,color){
 for(let i=0;i<8;i++)particles.push({x,y,color,vx:Math.cos(i*2.4)*56,vy:-42-i*8,life:.42})
 }
 function hit(){
 effect(true)
 overlay('lost','Game Over',distance+' m travelled. Try another run?','Retry ↻')
 }
 function step(dt){
 time+=dt;grace-=dt;buffer-=dt
 const axis=Number(held.has('right'))-Number(held.has('left'))
 if(axis)dir=axis
 vx+=Math.max(-1450*dt,Math.min(1450*dt,axis*165-vx))
 if(buffer>0&&grace>0){effect(false);vy=-343;buffer=grace=0;burst(px,py,white)}
 const before=py
 vy+=820*dt
 const motion=sprintPlatformMotion(px,py,vx,vy,dt,platforms,camera+10)
 ;({px,py,vx,vy}=motion)
 if(motion.grounded)grace=.105
 // Distance is forward progress, never inflated by backtracking or collecting coins.
 distance=Math.max(distance,Math.floor(Math.max(0,px-42)/10))
 if(py>290){hit();return}
 for(const coin of coins)if(!coin.got&&Math.abs(px-coin.x)<14&&Math.abs(py-12-coin.y)<18){
 coin.got=true;score++;coinChime();burst(coin.x,coin.y,'#ffe45b')
 }
 for(const e of enemies){
 if(e.gone)continue
 e.x+=e.v*dt
 if(e.x<e.a||e.x>e.b)e.v*=-1
 if(Math.abs(px-e.x)<15&&py>=e.y-14&&py-21<e.y){
 if(vy>0&&before<=e.y-11){e.gone=true;vy=-260;burst(e.x,e.y-8,'#ff769b')}
 else{hit();return}
 }
 }
 camera=Math.max(camera,camera+(px-146-camera)*Math.min(1,dt*8))
 extend()
 particles=particles.filter(p=>{p.x+=p.vx*dt;p.vy+=330*dt;p.y+=p.vy*dt;return (p.life-=dt)>0})
 }
 function box(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
 function label(str,x,y,col=white){
 ctx.font='bold 11px monospace';ctx.fillStyle=col;ctx.fillText(str,x,y)
 }
 function scene(){
 const gradient=ctx.createLinearGradient(0,0,0,221)
 gradient.addColorStop(0,'#6247b9');gradient.addColorStop(.54,'#ed89ac');gradient.addColorStop(1,'#ffd792')
 box(0,0,480,270,gradient)
 const phase=time%36
 const night=Math.max(0,Math.min(1,(phase-7)/5,(36-phase)/5))
 ctx.globalAlpha=night
 const sky=ctx.createLinearGradient(0,0,0,230)
 sky.addColorStop(0,'#070e32');sky.addColorStop(.63,'#243677');sky.addColorStop(1,'#7955a3')
 box(0,0,480,270,sky)
 ctx.globalAlpha=1
 for(let i=0;i<45;i++)box((i*79+480-(camera*.08%480))%480,(i*31)%101,2,1,'#ffe4d9')
 ctx.globalAlpha=1-night
 for(let i=-36;i<=36;i+=2){
 const r=Math.round(Math.sqrt(1296-i*i))
 if(i<12||i%6!==0)box((415-camera*.045%564+564)%564-42-r,92+i,2*r,2,'#ffe397')
 }
 ctx.globalAlpha=night
 for(let i=-18;i<=18;i++){
  const r=Math.round(Math.sqrt(324-i*i))
  box(376-r,65+i,2*r,1,'#fff7cd')
 }
 for(let i=0;i<32;i++){
  ctx.globalAlpha=night*(.6+.4*Math.sin(time*3+i))
  const x=(i*83+480-camera*.04%480)%480,y=14+i*47%107
  box(x-2,y,5,1,white);box(x,y-2,1,5,white)
 }
 ctx.globalAlpha=1-.88*night
 for(let i=0;i<8;i++){
 const x=i*114-55-(camera*.16%342),y=52+(i*47)%67
 box(x,y,86,3,'#ffc0ba');box(x+22,y-5,42,5,'#ffc0ba');box(x+29,y-8,21,3,'#ffc0ba')
 }
 ctx.globalAlpha=1
 for(let j=0;j<2;j++)for(let i=0;i<63;i++){
 const x=i*26-(camera*(.24+j*.25)%1040),y=137+j*54+Math.floor(Math.sin(i*16+j)*29)
 if(x< -32||x>480)continue
 const col=j?'#453477':'#9260a4'
 box(x,y,27,170,col);box(x+6,y-6,14,6,col);box(x+9,y-16,2,12,col)
 ctx.globalAlpha=night*.72;box(x,y,27,170,"#101639");ctx.globalAlpha=1
 for(let k=0;k<20;k++)if((k+i)%3)box(x+4+k%3*7,y+6+Math.floor(k/3)*9,3,4,night>.48&&(k+i)%4?'#ffe097':j?'#9471c6':'#f39bb1')
 }
 ctx.save();ctx.translate(-Math.round(camera),0)
 for(const [x,y,w] of platforms){
 if(x>camera+480||x+w<camera)continue
 const h=w>150?90:19
 box(x,y,w,h,red);box(x+2,y+3,w-4,h-5,'#604979')
 for(let i=4;i<w-7;i+=12){box(x+i,y+8,7,5,'#9671a1');if(h>20)box(x+i,y+15,4,9+i%11,'#48346e')}
 box(x+1,y+1,w-2,6,'#31b89f');box(x+2,y,w-4,3,'#94ffc4')
 for(let i=8;i<w;i+=33)box(x+i,y+6,5,4,'#31b89f')
 }
 for(const [x,y] of [[75,218],[790,213],[1425,209]]){
 box(x,y-33,3,33,red);box(x-5,y-39,31,16,red);box(x-3,y-37,27,12,'#ffbd63')
 label('>>',x+4,y-27,red)
 }
 for(const coin of coins){
 if(coin.got)continue
 const {x,y}=coin,w=3+Math.round(2*Math.cos(time*5+x))
 box(x-w-1,y-7,2*w+2,14,'#a14e39');box(x-w,y-6,2*w,11,'#ffac27');box(x-w,y-6,w,10,'#ffe353');box(x-w,y-5,2,5,white)
 }
 for(const e of enemies)if(!e.gone){
 const x=e.x,y=e.y
 box(x-10,y-10,20,10,red);box(x-7,y-14,14,5,red);box(x-8,y-9,16,7,'#ff5786');box(x-5,y-12,10,4,'#ff5786')
 for(const off of [-5,2])box(x+off,y-8,3,4,white)
 box(x+(Math.sin(time*10)>0?-8:3),y-2,5,2,'#ffafab')
 }
 for(const p of particles)box(p.x,p.y,3,3,p.color)
 ctx.save();ctx.translate(Math.round(px),Math.round(py))
 ctx.scale(dir*(sprite.dataset.pose.endsWith('-1')?-1:1),1)
 const stride=Math.abs(vx)>1&&!vy?Math.round(Math.sin(time*23)*2):0
 ctx.drawImage(sprite,-10,-24-Math.abs(stride))
 if(stride)box(stride*3-3,-4,7,4,red)
 ctx.restore();ctx.restore()
 box(9,8,107,21,red);label('COINS  '+score,16,22)
 box(325,8,145,21,red);label('DISTANCE  '+distance+' m',332,22)
 }
 function loop(t){
 if(state==='run'){
 let elapsed=Math.min(.08,(t-prev)/1000)
 while(elapsed>0&&state==='run'){const dt=Math.min(1/120,elapsed);step(dt);elapsed-=dt}
 scene()
 }
 prev=t;raf=requestAnimationFrame(loop)
 }
 restart();ctx.imageSmoothingEnabled=false;scene();raf=requestAnimationFrame(loop)
 root.closest('dialog').addEventListener('close',()=>{ac.abort();cancelAnimationFrame(raf)},{once:true})
}
