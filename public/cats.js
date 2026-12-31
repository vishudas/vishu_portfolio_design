(()=>{
const yard=document.querySelector('#cats'),foot=yard.parentElement,hint=document.querySelector('#meow')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let inside=false,mouse,held,W,H,size,frame,last
const yelp=new Audio('/cat-yelp.mp3')
yelp.preload='auto'
function cry(){
 yelp.currentTime=0
 yelp.play().catch(()=>{})
}
const pauseMs=7000
function hit(cat){
 cat.until=performance.now()+pauseMs
 cat.next=0
 cat.el.getAnimations().forEach(animation=>animation.cancel())
 cry()
}
hint.textContent='Hit the cat'
hint.onclick=()=>hit(cats.find(cat=>cat!==held&&cat.until<=performance.now())||cats[0])
yard.setAttribute('aria-label','Tap a cat to see stars for seven seconds, or drag it to pick it up.')
// Native cursor keeps tracking smooth even while canvas animation is paused.
const rat=`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
<g stroke="#17141f" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
<path d="M33 30C48 30 46 45 34 42S23 45 23 45" fill="none" stroke="#ff9dac" stroke-width="3"/>
<path fill="#bbb6cf" stroke="white" stroke-width="5" d="M4 5Q29 2 37 21C45 43 14 40 10 25Z"/>
<path fill="#bbb6cf" d="M4 5Q29 2 37 21C45 43 14 40 10 25Z"/>
<g fill="#ffacbb"><circle cx="25" cy="10" r="7"/><circle cx="10" cy="24" r="7"/><circle cx="4" cy="5" r="2.7"/></g>
<path stroke="#fff" d="M22 8q2-3 5-1M7 22q2-3 5-1"/>
<circle cx="15" cy="10" r="1.6"/><circle cx="10" cy="15" r="1.6"/>
</g></svg>`
foot.dataset.catChase=''
const style=document.createElement('style')
style.textContent='@media(any-hover:hover) and (any-pointer:fine){[data-cat-chase],[data-cat-chase] *{cursor:url("data:image/svg+xml,'+encodeURIComponent(rat)+'") 4 5,auto!important}}'
document.head.append(style)
const star=new Path2D('M0 -6 L1.8 -2 6 -1 3 2 4 6 0 4 -4 6 -3 2 -6 -1 -1.8 -2 Z')
const spiral=new Path2D('M0 0 C2 -2 3 2 0 2 C-4 2 -4 -4 0 -4 C5 -4 6 2 3 4')
function draw(cat,t,walk,age=null){
 const paused=age!==null
 const phase=paused&&!reduced.matches?age:1
 const wince=paused&&phase<.68
 // Ease into a grounded pose after a short squash, hop and landing.
 const squeeze=Math.max(0,1-phase/.11)
 const hop=phase>.06&&phase<.39?Math.sin(Math.PI*(phase-.06)/.33):0
 const land=Math.max(0,1-Math.abs(phase-.40)/.12)
 const squash=.23*squeeze+.13*land-.1*hop
 const {ctx:c,i}=cat,lift=held===cat
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,112,100)
 c.translate(56,lift?46:56);c.scale(cat.dir,1)
 c.lineCap='round';c.lineJoin='round'
 const ink='#141414',white='#fff',pink='#ffb1aa'
 function line(path,color=ink,width=2){c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(path))}
 function fill(path,color=white){c.fillStyle=color;c.fill(new Path2D(path))}
 function oval(x,y,w,h,color=white){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
 const beat=Math.sin(cat.step),wave=paused?0:Math.sin(t*3+i)
 if(paused){
  c.translate(-6*hop,22*squash-9*hop)
  c.scale(1+squash*.38,1-squash)
  c.rotate(-.11*hop)
 }
 if(lift)c.rotate(.12*wave)
 const tail=wince?'M-20 2 Q-46 5 -41 -12 L-46 -20 L-37 -23 L-41 -33':'M-20 2 Q-43 4 -41 -18 Q-42 -32 '+(-35+wave*7)+' -34'
 line(tail,white,8)
 for(let j=0;j<4;j++){
 const x=[-21,-11,8,18][j],a=j===0||j===3?beat:-beat
 line('M'+x+' 7 l'+(wince?(j-1.5)*5*hop:lift?wave*3:a*6*walk)+' '+(lift?25:15-Math.max(0,a)*6*walk),j%2?'#ddd':white,8)
 }
 c.translate(0,-Math.abs(beat)*2*walk)
 oval(-3,0,29,17)
 if(i%3===1){oval(-16,-10,6,5,'#b4b4bd');oval(-7,-13,3,4,'#b4b4bd')}
 c.translate(paused?13:19,paused?-8:(-12+(lift?-4:wave*1.4)))
 if(paused){
  for(let j=0;j<3;j++){
   const angle=phase*4+j*2*Math.PI/3
   c.save()
   c.translate(Math.cos(angle)*22,-32+12*hop+Math.sin(angle)*3)
   c.rotate(angle)
   c.scale(1-.35*hop,1-.35*hop)
   c.lineWidth=1.6;c.strokeStyle='#442400';c.stroke(star)
   c.fillStyle=j===1?'#ffab32':'#ffe34d';c.fill(star)
   c.restore()
  }
  c.rotate(wince?-.18+.16*Math.sin(phase*34)*Math.exp(-phase*4):.12*Math.sin(phase*5))
  c.scale(1.15,1.15)
 }
 const face=paused?'M-20 -3 L-27 -12 Q-27 -16 -22 -15 L-11 -14 Q0 -19 11 -14 L22 -15 Q27 -16 27 -12 L20 -3 C27 22 -26 22 -20 -3Z':'M-20 -3 L-19 -24 L-6 -16 Q0 -18 7 -16 L20 -24 L21 -3 C27 22 -26 22 -20 -3Z'
 line(face,ink,2.7);fill(face)
 if(paused)fill('M-23 -12L-13 -11L-19 -6 M23 -12L13 -11L19 -6',pink)
 else fill('M-17 -19L-10 -14L-17 -11 M17 -19L11 -14L18 -11',pink)
 if(i%2)line('M-4 -14v4 M1 -15v6 M6 -14v4','#bbb',2)
 for(const s of [-1,1]){
 if(paused){
  c.save()
  c.translate(s*9,-1)
  c.scale(s,1)
  if(wince)line('M4 -4L-3 0L4 3',ink,2.8)
  else {
   c.rotate(phase*3)
   c.lineWidth=1.8;c.strokeStyle=ink;c.stroke(spiral)
  }
  c.restore()
  c.save();c.scale(s,1)
  line('M4 -10 Q7 -6 12 -7',ink,1.8)
  c.restore()
 }
 else oval(s*9,0,2.2,lift?4:(t+i*.7)%4<.15?.7:3,ink)
 oval(s*13,5,3,1.6,pink)
 for(const y of [3,7])line('M'+s*16+' '+y+' l'+s*10+' '+(y-5),ink,1.3)
 }
 if(wince){
  oval(0,8,5,4.6,ink)
  oval(0,10,3,1.7,'#ff817a')
 }else if(paused)line('M-6 9 Q-3 5 0 8 Q3 5 6 9',ink,2.1)
 else if(lift)oval(0,6,3,4,ink)
 else line('M-5 5 Q-3 9 0 5 Q3 9 5 5',ink,1.6)
 fill('M-2 2h4L0 5Z',ink)
 if(i%4===0)line('M-12 13Q0 18 12 13','#ff633c',3)
}
const clamp=(n,max)=>Math.max(0,Math.min(n,max))
function point(e){const r=yard.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
foot.onpointerenter=foot.onpointermove=e=>{if(e.pointerType==='mouse')mouse=point(e)}
foot.onpointerleave=()=>mouse=null
const cats=Array.from({length:10},(_,i)=>{
 const el=document.createElement('canvas');el.width=224;el.height=200;yard.append(el)
 const cat={el,i,ctx:el.getContext('2d'),dir:i%2?1:-1,step:i,until:0,x:0,y:0}
 let dragged=false
 el.onclick=()=>{if(!dragged)hit(cat)}
 el.onpointerdown=e=>{
 if(held||e.button!==0)return
 dragged=false
 if(performance.now()<cat.until)return
 held=cat;el.setPointerCapture(e.pointerId);const pos=point(e);cat.dx=pos.x-cat.x;cat.dy=pos.y-cat.y
 }
 el.onpointermove=e=>{if(held===cat){const p=point(e);if(!dragged&&Math.hypot(p.x-cat.dx-cat.x,p.y-cat.dy-cat.y)<6)return
 dragged=true;cat.x=clamp(p.x-cat.dx,W-size);cat.y=clamp(p.y-cat.dy,H-size*.9)}}
 el.onlostpointercapture=()=>{if(held===cat){held=null;cat.next=0;if(dragged)el.animate([{translate:'0 -6px'},{translate:'0 3px'},{translate:'0 0'}],{duration:300})}}
 return cat
})
new ResizeObserver(()=>{
 W=yard.clientWidth;H=yard.clientHeight;size=Math.min(124,W/5.5,H*.48)
 cats.forEach((a,i)=>{a.el.style.width=size+'px';a.x=(i%5+.5)*W/5-size/2;a.y=(i<5?.25:.75)*H-size*.45;a.next=0})
}).observe(yard)
// Keep native scrolling responsive while the footer crosses the viewport.
let resumeAt=0
addEventListener('scroll',()=>{resumeAt=performance.now()+130},{passive:true})
function loop(ms){
 frame=requestAnimationFrame(loop)
 if(!size||ms-last<30)return
 const dt=Math.min(.06,(ms-last)/1000);last=ms
 const t=ms/1000,r=foot.getBoundingClientRect()
 foot.style.setProperty('--rise',reduced.matches?'0px':-Math.max(0,r.bottom-innerHeight)*.19+'px')
 if(ms<resumeAt&&!held&&cats[0].el.style.transform)return
 for(const a of cats){
 if(ms<a.until){
  a.el.style.zIndex='499'
  draw(a,reduced.matches?1:t,0,Math.max(0,ms-a.until+pauseMs)/1000)
  continue
 }
 if(t>=a.next){a.tx=Math.random()*(W-size);a.ty=Math.random()*(H-size*.9);a.next=t+3+Math.random()*5}
 let x=a.tx,y=a.ty
 if(mouse){
 const angle=a.i*2.4,radius=size*Math.sqrt(a.i)*.64
 x=clamp(mouse.x-size/2+radius*Math.cos(angle),W-size)
 y=clamp(mouse.y-size*.45+radius*Math.sin(angle),H-size*.9)
 }
 let dx=x-a.x,dy=y-a.y
 for(const b of cats)if(a!==b){
 const u=a.x-b.x,v=a.y-b.y,d=Math.hypot(u,v)||1
 if(d<size*.8){const f=(size*.8-d)*5/d;dx+=u*f;dy+=v*f}
 }
 const dist=Math.hypot(dx,dy),speed=mouse?205+a.i*12:22+a.i*2
 const move=a!==held&&!reduced.matches&&dist>3?Math.min(dt*speed,dt*dist*(mouse?3.6:1.6)):0
 if(move){a.x=clamp(a.x+dx/dist*move,W-size);a.y=clamp(a.y+dy/dist*move,H-size*.9);a.step+=move*.13;if(Math.abs(dx)>10)a.dir=Math.sign(dx)}
 if(mouse&&a!==held&&Math.abs(mouse.x-a.x-size/2)>5)a.dir=Math.sign(mouse.x-a.x-size/2)
 a.el.style.transform='translate3d('+a.x+'px,'+a.y+'px,0)'
 a.el.style.zIndex=a===held?500:String(Math.round(a.y))
 draw(a,reduced.matches?1:t,move?1:0)
 }
}
new IntersectionObserver(entries=>{
 const entry=entries[entries.length-1]
 if(inside===entry.isIntersecting)return
 inside=entry.isIntersecting
 if(inside){last=performance.now();frame=requestAnimationFrame(loop)}
 else{cancelAnimationFrame(frame);mouse=null}
}).observe(foot)
})()
