(()=>{
const yard=document.querySelector('#cats'),foot=yard.parentElement,toggle=document.querySelector('#meow')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let audio,enabled=true,inside=false,greeted=false,mouse,held,W,H,size,frame,last
function cry(lift=false){
 if(!enabled||audio?.state!=='running')return
 const t=audio.currentTime,d=lift?.34:.63,p=lift?590:395
 const voice=audio.createOscillator(),volume=audio.createGain(),filter=audio.createBiquadFilter()
 voice.type='sawtooth'
 filter.type='bandpass';filter.Q.value=2
 filter.frequency.setValueAtTime(940,t);filter.frequency.linearRampToValueAtTime(1550,t+d*.36);filter.frequency.linearRampToValueAtTime(710,t+d)
 voice.frequency.setValueCurveAtTime(new Float32Array([.83,1,1.25,1.32,1.31,1.26,1.16,.99,.86,.78].map(v=>v*p)),t,d)
 volume.gain.setValueAtTime(0,t);volume.gain.linearRampToValueAtTime(.085,t+.07);volume.gain.exponentialRampToValueAtTime(.0001,t+d)
 voice.connect(filter).connect(volume).connect(audio.destination);voice.start(t);voice.stop(t+d)
}
function greet(){if(inside&&!greeted&&enabled&&audio?.state==='running'){greeted=true;cry()}}
function unlock(e){
 if(!enabled||e.target===toggle||!window.AudioContext)return
 audio??=new AudioContext()
 audio.resume().then(greet).catch(()=>{})
}
for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,unlock)
toggle.onclick=()=>{enabled=!enabled;toggle.textContent=enabled?'Sound on':'Sound off';if(enabled){greeted=false;unlock({})}else audio?.suspend()}
function draw(cat,t,walk){
 const {ctx:c,i}=cat,lift=held===cat
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,112,100)
 c.translate(56,lift?46:56);c.scale(cat.dir,1)
 c.lineCap='round';c.lineJoin='round'
 const ink='#141414',white='#fff',pink='#ffb1aa'
 function line(path,color=ink,width=2){c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(path))}
 function fill(path,color=white){c.fillStyle=color;c.fill(new Path2D(path))}
 function oval(x,y,w,h,color=white){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
 const beat=Math.sin(cat.step),wave=Math.sin(t*3+i)
 if(lift)c.rotate(.12*wave)
 const tail='M-20 2 Q-43 4 -41 -18 Q-42 -32 '+(-35+wave*7)+' -34'
 line(tail,white,8)
 for(let j=0;j<4;j++){
 const x=[-21,-11,8,18][j],a=j===0||j===3?beat:-beat
 line('M'+x+' 7 l'+(lift?wave*3:a*6*walk)+' '+(lift?25:15-Math.max(0,a)*6*walk),j%2?'#ddd':white,8)
 }
 c.translate(0,-Math.abs(beat)*2*walk)
 oval(-3,0,29,17)
 if(i%3===1){oval(-16,-10,6,5,'#b4b4bd');oval(-7,-13,3,4,'#b4b4bd')}
 c.translate(19,-12+(lift?-4:wave*1.4))
 const face='M-20 -3 L-19 -24 L-6 -16 Q0 -18 7 -16 L20 -24 L21 -3 C27 22 -26 22 -20 -3Z'
 line(face,ink,2.7);fill(face)
 fill('M-17 -19L-10 -14L-17 -11 M17 -19L11 -14L18 -11',pink)
 if(i%2)line('M-4 -14v4 M1 -15v6 M6 -14v4','#bbb',2)
 for(const s of [-1,1]){
 oval(s*9,0,2.2,lift?4:(t+i*.7)%4<.15?.7:3,ink)
 oval(s*13,5,3,1.6,pink)
 for(const y of [3,7])line('M'+s*16+' '+y+' l'+s*10+' '+(y-5),ink,1.3)
 }
 if(lift)oval(0,6,3,4,ink)
 else line('M-5 5 Q-3 9 0 5 Q3 9 5 5',ink,1.6)
 fill('M-2 2h4L0 5Z',ink)
 if(i%4===0)line('M-12 13Q0 18 12 13','#ff633c',3)
}
const clamp=(n,max)=>Math.max(0,Math.min(n,max))
function point(e){const r=yard.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
foot.onpointermove=e=>{if(e.pointerType==='mouse')mouse=point(e)}
foot.onpointerleave=()=>mouse=null
const cats=Array.from({length:10},(_,i)=>{
 const el=document.createElement('canvas');el.width=224;el.height=200;yard.append(el)
 const cat={el,i,ctx:el.getContext('2d'),dir:i%2?1:-1,step:i,x:0,y:0}
 el.onpointerdown=e=>{
 if(held||e.button!==0)return
 held=cat;el.setPointerCapture(e.pointerId);const pos=point(e);cat.dx=pos.x-cat.x;cat.dy=pos.y-cat.y;cry(true)
 }
 el.onpointermove=e=>{if(held===cat){const p=point(e);cat.x=clamp(p.x-cat.dx,W-size);cat.y=clamp(p.y-cat.dy,H-size*.9)}}
 el.onlostpointercapture=()=>{if(held===cat){held=null;mouse=null;cat.next=0;el.animate([{translate:'0 -6px'},{translate:'0 3px'},{translate:'0 0'}],{duration:300})}}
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
 const dist=Math.hypot(dx,dy),speed=mouse?85+a.i*4:22+a.i*2
 const move=a!==held&&!reduced.matches&&dist>3?Math.min(dt*speed,dt*dist*1.6):0
 if(move){a.x=clamp(a.x+dx/dist*move,W-size);a.y=clamp(a.y+dy/dist*move,H-size*.9);a.step+=move*.13;if(Math.abs(dx)>10)a.dir=Math.sign(dx)}
 a.el.style.transform='translate3d('+a.x+'px,'+a.y+'px,0)'
 a.el.style.zIndex=a===held?500:String(Math.round(a.y))
 draw(a,reduced.matches?1:t,move?1:0)
 }
}
new IntersectionObserver(entries=>{
 const entry=entries[entries.length-1]
 if(inside===entry.isIntersecting)return
 inside=entry.isIntersecting
 if(inside){last=performance.now();frame=requestAnimationFrame(loop);greet()}
 else{cancelAnimationFrame(frame);greeted=false;mouse=null}
}).observe(foot)
})()
