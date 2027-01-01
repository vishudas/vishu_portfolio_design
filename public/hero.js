;(()=>{
const hero=document.querySelector('#hero'),stage=hero.firstElementChild,film=document.querySelector('#film'),slot=document.querySelector('#slot'),title=stage.querySelector('h1'),caption=stage.querySelector('.caption'),control=document.querySelector('#playback')
const soundWrap=document.querySelector('#soundWrap'),soundToggle=document.querySelector('#soundToggle')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let paused=reduced.matches,visible=true,W,H,frame=0,progress=0
const touch=matchMedia('(hover: none), (pointer: coarse), (max-width: 700px)')
const badge=document.createElement('span')
badge.className='soundBadge'
const label=document.createElement('span')
badge.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="mute" d="m16 10 5 5m0-5-5 5"/><path class="waves" d="M16 9q3 3 0 6m3-9q6 6 0 12"/></svg>'
badge.append(label)
soundToggle.replaceChildren(badge)
soundToggle.setAttribute('aria-label','Video sound')
function syncSound(){
 soundToggle.setAttribute('aria-pressed',String(!film.muted))
 label.textContent=touch.matches?(film.muted?'Tap to unmute':'Tap to mute'):(film.muted?'Sound on':'Sound off')
}
film.addEventListener('volumechange',syncSound)
touch.addEventListener('change',syncSound)
syncSound()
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
let playRequest=0
function playback(){
 const id=++playRequest
 queueDots()
 control.textContent=paused?'Play motion':'Pause motion'
 if(paused||!visible||document.hidden){film.pause();return}
 film.play().catch(()=>{
  if(id!==playRequest)return
  film.muted=true
  paused=true
  control.textContent='Play motion'
 })
}
control.onclick=()=>{paused=!paused;playback()}
soundToggle.onclick=()=>{
 film.muted=!film.muted
 if(!film.muted){
  if(film.volume===0)film.volume=1
  paused=false
  playback()
 }
 syncSound()
}
function positionBadge(e){
 if(touch.matches||e.pointerType==='touch')return
 const box=soundToggle.getBoundingClientRect()
 const r=badge.offsetWidth/2+6
 const clamp=(n,size)=>size<2*r?size/2:Math.max(r,Math.min(size-r,n))
 badge.style.left=clamp(e.clientX-box.left,box.width)+'px'
 badge.style.top=clamp(e.clientY-box.top,box.height)+'px'
}
soundToggle.addEventListener('pointerenter',positionBadge)
soundToggle.addEventListener('pointermove',positionBadge)
soundToggle.addEventListener('pointerleave',()=>{badge.style.left=badge.style.top=''})
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting
 if(!visible)film.muted=true
 playback()
}).observe(film)
document.addEventListener('visibilitychange',playback)
const portrait=matchMedia(film.querySelector('source[media]').media)
let resumeAt=null
portrait.addEventListener('change',()=>{
 resumeAt=resumeAt??film.currentTime
 ++playRequest
 film.load()
 request()
})
film.addEventListener('loadedmetadata',()=>{
 if(resumeAt!==null){
  film.currentTime=Math.min(resumeAt,film.duration)
  resumeAt=null
  playback()
 }
})
// Extend the frame's edges on tall phones without stretching the foreground.
const backdrop=document.createElement('canvas')
backdrop.width=36
backdrop.height=64
backdrop.setAttribute('aria-hidden','true')
backdrop.style.cssText='position:absolute;pointer-events:none;filter:blur(18px);transform:scale(1.12);display:none'
film.before(backdrop)
film.style.zIndex='1'
const ambient=backdrop.getContext('2d')
function drawBackdrop(){
 if(backdrop.style.display==='block'&&film.readyState>=2)ambient.drawImage(film,0,0,36,64)
}
film.addEventListener('timeupdate',drawBackdrop)
film.addEventListener('loadeddata',drawBackdrop)
function paint(){
 const scroll=-hero.getBoundingClientRect().top/H
 const goal=reduced.matches?Number(scroll>.45):Math.max(0,Math.min(1,scroll))
 progress=reduced.matches?goal:progress+(goal-progress)*.19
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
 // Expand the video and its sound target to the entire sticky stage.
 const fw=w+(W-w)*t,fh=h+(H-h)*t
 const fx=x*(1-t),fy=y*(1-t)
 const rect={left:fx+'px',top:fy+'px',width:fw+'px',height:fh+'px'}
 Object.assign(film.style,rect,{visibility:'visible',opacity:Math.max(t,lineOpacity)})
 Object.assign(soundWrap.style,rect)
 const expanded=t>.55
 const mobileFrame=portrait.matches&&expanded
 film.style.objectFit=mobileFrame&&t===1?'contain':'cover'
 film.style.background=mobileFrame?'transparent':'#fff'
 if(mobileFrame){
  const blend=(t-.55)/.45
  const insetX=Math.max(0,fw-fh*9/16)*blend/2
  const insetY=Math.max(0,fh-fw*16/9)*blend/2
  Object.assign(film.style,{left:fx+insetX+'px',top:fy+insetY+'px',width:fw-2*insetX+'px',height:fh-2*insetY+'px'})
  const enteringFrame=backdrop.style.display!=='block'
  Object.assign(backdrop.style,rect,{display:'block',opacity:blend})
  if(enteringFrame)drawBackdrop()
 }else backdrop.style.display='none'
 if(!expanded&&!film.muted)film.muted=true
 soundWrap.classList.toggle('is-on',expanded)
 control.classList.toggle('over-video',expanded)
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
// Once the video fills the stage, scrolling further down no longer changes it.
addEventListener('scroll',()=>{
 if(progress!==1||scrollY<=H)request()
},{passive:true})
addEventListener('resize',measure)
touch.addEventListener('change',measure)
reduced.onchange=()=>{paused=reduced.matches;measure();playback()}
measure()
})()
