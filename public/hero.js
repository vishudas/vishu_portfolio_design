;(()=>{
const hero=document.querySelector('#hero'),stage=hero.firstElementChild,film=document.querySelector('#film'),slot=document.querySelector('#slot'),title=stage.querySelector('h1'),caption=stage.querySelector('.caption'),control=document.querySelector('#playback')
const soundWrap=document.querySelector('#soundWrap'),soundToggle=document.querySelector('#soundToggle')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let paused=reduced.matches,visible=true,W,H,frame=0,progress=0
let filmX=0,filmY=0,followId=0,cx=null,cy=null
const videoLine=slot.parentElement,root=document.documentElement
const canvas=stage.querySelector('.heroDots'),ctx=canvas.getContext('2d')
let mx=-500,my=-500,force=0,inside=false,tick=0,clock=0,last=0
stage.addEventListener('pointermove',e=>{
 const box=stage.getBoundingClientRect()
 mx=e.clientX-box.left;my=e.clientY-box.top;inside=true
})
for(const event of ['pointerleave','pointercancel','pointerup']){
 stage.addEventListener(event,e=>{if(event!=='pointerup'||e.pointerType!=='mouse')inside=false})
}
function drawDots(now){
 tick=0
 if(!visible||!W||!H||progress===1)return
 const dt=Math.min(50,now-last)
 last=now
 if(!paused){
  clock+=dt*.001
  force+=((inside?1:0)-force)*(1-Math.exp(-dt/150))
 }
 ctx.clearRect(0,0,W,H)
 const gap=W<700?24:30
 ctx.fillStyle='#2456ed'
 for(let i=gap/2;i<W;i+=gap)for(let j=gap/2;j<H;j+=gap){
  const phase=clock*1.25+i*.013+j*.017
  const dx=i-mx,dy=j-my,d=Math.hypot(dx,dy)
  const lift=force*Math.max(0,1-d/165)**2
  const push=lift*63/(d+10)
  ctx.globalAlpha=.2+.055*Math.sin(phase)+lift*.72
  ctx.beginPath()
  ctx.arc(i+dx*push+2*Math.cos(phase),j+dy*push+3*Math.sin(phase),1.1+lift*2,0,Math.PI*2)
  ctx.fill()
 }
 if(!paused)queueDots()
}
function queueDots(){if(!tick&&visible&&progress<1)tick=requestAnimationFrame(drawDots)}
function playback(){
 queueDots()
 if(paused||!visible)film.pause()
 else film.play().catch(()=>{if(visible){paused=true;control.textContent='Play motion'}})
 control.textContent=paused?'Play motion':'Pause motion'
}
control.onclick=()=>{paused=!paused;playback()}
soundToggle.onclick=()=>{
 const enabling=film.muted
 film.muted=!enabling
 if(enabling)film.volume=1
 soundToggle.textContent=enabling?'Sound Off':'Sound On'
 soundToggle.setAttribute('aria-pressed',String(enabling))
 soundToggle.setAttribute('aria-label',enabling?'Mute video sound':'Play video sound')
}
function follow(){
 if(!soundWrap.classList.contains('is-on')){followId=0;return}
 const tx=mx-filmX,ty=my-filmY
 if(cx===null){cx=tx;cy=ty}
 cx+=(tx-cx)*.25;cy+=(ty-cy)*.25
 soundToggle.style.left=cx+'px';soundToggle.style.top=cy+'px'
 followId=requestAnimationFrame(follow)
}
soundWrap.addEventListener('pointermove',e=>{
 const b=stage.getBoundingClientRect()
 mx=e.clientX-b.left;my=e.clientY-b.top
 if(!followId)followId=requestAnimationFrame(follow)
})
soundWrap.addEventListener('pointerleave',()=>{if(followId){cancelAnimationFrame(followId);followId=0}})
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playback()}).observe(hero)
function paint(){
 const goal=reduced.matches?0:Math.max(0,Math.min(1,-hero.getBoundingClientRect().top/H))
 progress+=(goal-progress)*.19
 if(Math.abs(goal-progress)<.0005)progress=goal
 if(!paused)queueDots()
 const p=progress, t=p*p*(3-2*p)
 title.style.transform='translateY('+(-.46*H*p)+'px)'
 title.style.opacity=Math.min(1,(1-p)*4)
 // Use the slot's actual painted rectangle, including the entrance transform.
 // This keeps the inline video aligned even while the heading is revealing.
 const box=stage.getBoundingClientRect(),start=slot.getBoundingClientRect()
 const x=start.left-box.left,y=start.top-box.top,w=start.width,h=start.height
 const lineOpacity=Number(getComputedStyle(videoLine).opacity)
 slot.style.background='none'
 const fx=x*(1-t),fy=y*(1-t),fw=w+(W-w)*t,fh=h+(H-h)*t
 filmX=fx;filmY=fy
 Object.assign(film.style,{left:fx+'px',top:fy+'px',width:fw+'px',height:fh+'px',visibility:'visible',opacity:Math.max(t,lineOpacity)})
 Object.assign(soundWrap.style,{left:fx+'px',top:fy+'px',width:fw+'px',height:fh+'px'})
 const onNow=t>.55
 if(onNow&&!soundWrap.classList.contains('is-on'))cx=cy=null
 soundWrap.classList.toggle('is-on',onNow)
 caption.firstElementChild.style.opacity=caption.children[1].style.opacity=Math.max(0,1-3*p)
 const entering=root.classList.contains('folio-loading')||videoLine.getAnimations().some(a=>a.pending||a.playState==='running')
 frame=p!==goal||entering?requestAnimationFrame(paint):0
}
function request(){if(!frame)frame=requestAnimationFrame(paint)}
function measure(){
 const box=stage.getBoundingClientRect()
 W=box.width;H=box.height
 const ratio=Math.min(devicePixelRatio,2)
 canvas.width=W*ratio;canvas.height=H*ratio
 ctx.setTransform(ratio,0,0,ratio,0,0)
 cancelAnimationFrame(frame);paint();queueDots()
}
new ResizeObserver(measure).observe(stage)
document.fonts.ready.then(measure)
videoLine.addEventListener('animationstart',request)
videoLine.addEventListener('animationend',request)
new MutationObserver(request).observe(root,{attributes:true,attributeFilter:['class']})
addEventListener('scroll',request,{passive:true})
addEventListener('resize',measure)
reduced.onchange=()=>{paused=reduced.matches;measure();playback()}
measure()
})()
