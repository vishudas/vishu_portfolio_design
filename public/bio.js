const q=s=>document.querySelector(s)
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const clock=()=>q('time').textContent=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'})+' IST'
clock()
setInterval(clock,15000)
const panel=q('.poster'),intro=q('.bio p'),original=intro.textContent
const modes=[...panel.querySelectorAll('button')]
modes.forEach((button,i)=>button.onclick=()=>{
 if(button.getAttribute('aria-pressed')==='true')return
 panel.classList.toggle('game',!!i)
 modes.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 intro.textContent=i?'Give me a controller and I’ll show you why I love interaction design. Even a tiny button press can feel satisfying when the timing is right.':original
 q('.note').textContent=i?'one more round!':'always curious.'
 if(!reduced.matches){
 intro.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],400)
 q('.mascot').animate([{transform:'none'},{transform:'translateY(-5%) rotate(-5deg)'},{transform:'none'}],460)
 }
})
window.addEventListener('pointermove',e=>{
 if(reduced.matches)return
 const rect=q('.screen').getBoundingClientRect()
 const clamp=x=>Math.max(-1,Math.min(x,1))
 q('.face').style.transform='translate('+clamp((e.clientX-rect.left-rect.width/2)/320)*25+'px,'+clamp((e.clientY-rect.top-rect.height/2)/290)*16+'px)'
},{passive:true})
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}
}),{threshold:.14})
document.querySelectorAll('section').forEach(s=>observer.observe(s))
const deck=q('.deck'),cards=[...deck.children]
const stories=[
 [q('#story h2').innerHTML,q('#story p').textContent],
 ['I ask a lot of<br><em>questions.</em>','Why did that catch my eye? Why does this feel awkward? I’m usually curious about the same things in a shop, in a game, or halfway through a conversation.'],
 ['I take my work<br><em>seriously.</em>','Myself? A little less so. I like working with people who can question an idea, laugh about the first attempt and get excited about trying it another way.']
]
let index=0,turning=false,startX
function flip(dir){
 if(turning)return
 turning=true
 const top=deck.firstElementChild
 const finish=()=>{
  index=(index+dir+3)%3
  if(dir===1)deck.append(top)
  else deck.prepend(deck.lastElementChild)
  q('#story h2').innerHTML=stories[index][0]
  q('#story p').textContent=stories[index][1]
  q('.controls output').textContent=(index+1)+' / 3'
  cards.forEach((c,i)=>c.setAttribute('aria-hidden',i!==index))
  if(!reduced.matches)q('#story p').animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'none'}],360)
  turning=false
 }
 if(reduced.matches)return finish()
 top.animate([{opacity:1},{translate:(dir*20)+'% -12%',rotate:(dir*16)+'deg',opacity:0}],{duration:260,easing:'ease-in'}).onfinish=finish
}
cards.forEach((c,i)=>c.setAttribute('aria-hidden',i!==0))
q('.controls button').onclick=()=>flip(-1)
q('.controls button:last-child').onclick=()=>flip(1)
deck.onpointerdown=e=>{startX=e.clientX;deck.setPointerCapture(e.pointerId)}
deck.onpointerup=e=>{if(startX!=null)flip(e.clientX-startX>32?-1:1);startX=null}
deck.onpointercancel=()=>startX=null
const studio=q('#studio'),view=q('.viewport'),room=q('.room'),guy=q('.guy'),gate=q('.gate'),editor=q('.editbar')
let inside=false
let exited=false
function camera(){
 const width=view.clientWidth,height=view.clientHeight
 const top=parseFloat(getComputedStyle(view).top)||0
 const distance=Math.max(1,studio.offsetHeight-height)
 const p=Math.max(0,Math.min(1,(top-studio.getBoundingClientRect().top)/distance))
 const t=Math.min(1,Math.max(0,(p-.065)/.79))
 const ease=inside?1:reduced.matches?Number(t>.5):t*t*(3-2*t)
 const base=Math.max(width,Math.min(height*1.6,width*1.86))
 const end=inside?Math.min(width/.254,height*.73/.196):Math.min(width/.396,height*.77/.225)
 const w=base*Math.pow(end/base,ease)
 const cx=.49+(.6132-.49)*ease
 const cy=.5+(.4522-.5)*ease
 const resolution=Math.max(base,Math.min(width/.396,height*.77/.225))
 room.style.width=resolution+'px'
 room.style.transform='translate3d('+(-cx*w)+'px,'+(-cy*w/1.6-height*.065*ease)+'px,0) scale('+w/resolution+')'
 guy.style.transform='translateX('+(-ease*32)+'%) scale('+(1+ease*.6)+')'
 q('.hint').style.opacity=String(Math.max(0,1-p*7))
 // The CTA stays usable for the whole studio sequence, not just its last 20%.
 if(p<.02)exited=false
 gate.inert=exited||inside
 editor.inert=!inside
}
function mode(value){
 inside=value
 view.classList.toggle('editing',value)
 room.style.transition=reduced.matches?'none':'transform .72s cubic-bezier(.2,.75,.2,1)'
 camera()
 setTimeout(()=>room.style.transition='',750)
}
const palettes=[['#5545ed','#ffafda'],['#183e34','#c8fa72'],['#fa5632','#ffe3b2'],['#402250','#b3daff']]
let palette=0,shape=0,word=0
q('#color').onclick=()=>{
 const [ink,sheet]=palettes[palette=(palette+1)%palettes.length]
 q('.monitor').style.setProperty('--ink',ink)
 q('.monitor').style.setProperty('--sheet',sheet)
 q('.properties span').textContent=ink.slice(1).toUpperCase()
}
q('#shape').onclick=()=>{
 shape=(shape+1)%3
 document.querySelectorAll('.petals ellipse').forEach((e,i)=>{
 e.setAttribute('rx',[22,10,32][shape])
 e.setAttribute('ry',[44,46,36][shape])
 e.style.display=shape===2&&i%2?'none':''
 })
}
q('#word').onclick=()=>q('.poster-art span').textContent=['Hello!','Play!','Vishu','Hi!'][word=(word+1)%4]
document.querySelectorAll('.leave').forEach(b=>b.onclick=()=>{
 if(inside)mode(false)
 exited=true
 gate.inert=true
 q('#end').focus({preventScroll:true})
 q('#end').scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
})
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&inside){mode(false);q('#enterWorld').focus({preventScroll:true})}})
window.addEventListener('scroll',()=>{
 if(inside&&(studio.getBoundingClientRect().top> -studio.offsetHeight*.42||studio.getBoundingClientRect().bottom<innerHeight*.75))mode(false)
 camera()
},{passive:true})
window.addEventListener('resize',camera)
camera()
