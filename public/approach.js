;(()=>{
const section=document.querySelector('#approach'),q=s=>section.querySelector(s)
const board=q('.canvas'),pin=q('.method-pin'),studio=q('.studio')
const choices=[...section.querySelectorAll('.steps button')], scenes=[...board.querySelectorAll('.scene')]
const stages=[
 ['Find the question.','When I send money abroad, I want to know exactly how much will arrive. I start with that question and work backwards.','Drag the notes or tap to flip','#f5f3ec'],
 ['Sketch the flow.','I sketch both amounts on one screen. The fee and rate sit between them so you can follow the maths.','Slide to compare sketch and UI','#e1ebff'],
 ['Make it clear.','I make the numbers the first thing you see. Change the amount and watch what reaches the other side.','Move the amount slider','#ffe3d4'],
 ['Try it out.','I test the moment before confirmation. Can you check the fee, the arrival time and the amount at a glance?','Try the demo transfer','#dcf2e6']
]
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const animate=(el,frames,options)=>!reduced.matches&&el.animate(frames,options)
for(const layer of [q('.over'),q('.under')]){
 layer.innerHTML=q('.polish .transfer').outerHTML
 layer.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'))
 layer.setAttribute('aria-hidden','true')
}
const slider=q('.compare input'),split=value=>q('.compare').style.setProperty('--split',value+'%')
let sweep
slider.oninput=()=>{cancelAnimationFrame(sweep);split(slider.value)}
slider.onpointerdown=()=>cancelAnimationFrame(sweep)
function reveal(){
 if(reduced.matches)return
 const start=performance.now()
 function frame(t){
  const f=Math.max(0,Math.min(1,(t-start)/1100))
  slider.value=50*(1-(1-f)**3);split(slider.value)
  if(f<1)sweep=requestAnimationFrame(frame)
 }
 frame(start)
}
let current=-1,depth=2
function choose(index){
 if(index===current)return
 const direction=index>current?1:-1
 current=index
 cancelAnimationFrame(sweep)
 const [title,text,hint,color]=stages[index]
 studio.style.setProperty('--tone',color)
 q('#chapter').textContent='0'+(index+1)+' / 04   ·   '+choices[index].textContent
 q('.brief h3').textContent=title;q('.brief p').textContent=text;q('.brief em').textContent=hint
 ;[...q('.brief').children].forEach((el,i)=>animate(el,[{opacity:0,transform:'translateY('+direction*24+'px)'},{opacity:1,transform:'none'}],{duration:510,delay:i*65,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'}))
 choices.forEach((button,i)=>{
 button.setAttribute('aria-current',i===index)
 scenes[i].hidden=i!==index
 })
 if(index===1)reveal()
}
const stops=[0,.16,.46,.76,1]
let previousPosition=-1
function progress(){
 const length=Math.max(1,section.offsetHeight-pin.offsetHeight)
 const position=Math.max(0,Math.min(1,(55-section.getBoundingClientRect().top)/length))
 if(position===previousPosition)return
 previousPosition=position
 choose(position>=stops[3]?3:position>=stops[2]?2:position>=stops[1]?1:0)
 choices.forEach((el,i)=>{
  const fill=(position-stops[i])/(stops[i+1]-stops[i])
  el.style.setProperty('--fill',Math.min(1,Math.max(0,fill)))
 })
}
choices.forEach((button,i)=>button.onclick=()=>{
 const middle=(stops[i]+stops[i+1])/2
 window.scrollTo({top:scrollY+section.getBoundingClientRect().top-55+middle*(section.offsetHeight-pin.offsetHeight),behavior:reduced.matches?'instant':'smooth'})
 progress()
})
studio.onpointermove=e=>{
 if(reduced.matches||e.pointerType!=='mouse')return
 const r=studio.getBoundingClientRect()
 studio.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5)*16+'px')
 studio.style.setProperty('--my',((e.clientY-r.top)/r.height-.5)*12+'px')
}
board.querySelectorAll('.memo').forEach(note=>{
 const label=note.querySelector('span'),original=label.innerHTML
 let down,x=0,y=0,moved=false
 note.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 moved=false;note.style.zIndex=++depth
 down={x:e.clientX,y:e.clientY,a:x,b:y}
 note.setPointerCapture(e.pointerId)
 }
 note.onpointermove=e=>{
 if(!down||!e.isPrimary)return
 let dx=e.clientX-down.x,dy=e.clientY-down.y
 if(Math.hypot(dx,dy)<5&&!moved)return
 moved=true
 const limit=(n,min,max)=>Math.min(max,Math.max(min,n))
 x=limit(down.a+dx,-note.offsetLeft,board.clientWidth-note.offsetLeft-note.offsetWidth)
 y=limit(down.b+dy,-note.offsetTop,board.clientHeight-note.offsetTop-note.offsetHeight)
 note.style.setProperty('--x',x+'px');note.style.setProperty('--y',y+'px')
 }
 note.onlostpointercapture=()=>down=null
 note.onclick=e=>{
 if(moved&&e.detail)return
 note.style.zIndex=++depth
 const flip=note.getAttribute('aria-pressed')==='false'
 note.setAttribute('aria-pressed',flip)
 if(flip)label.textContent=note.dataset.reply
 else label.innerHTML=original
 animate(note,[{transform:'perspective(600px) rotateY(-95deg)'},{transform:'perspective(600px) rotateY(8deg)',offset:.7},{transform:'none'}],430)
 }
})
const review=q('#review'),sent=q('#sent'),range=q('.adjust input')
range.oninput=()=>{
 const amount=+range.value,received=(amount-5)*55
 const format=n=>n.toLocaleString('en-US',{minimumFractionDigits:2})
 q('#giving').textContent=format(amount);q('#getting').textContent=format(received)
 q('#review div').textContent='₹'+format(received)
 q('#review p span').textContent=amount.toLocaleString('en-US')+' AUD'
 const note=q('.front')
 note.dataset.reply='₹'+received.toLocaleString('en-US')
 if(note.getAttribute('aria-pressed')==='true')note.querySelector('span').textContent=note.dataset.reply
 animate(q('#getting'),[{color:'#2154e8'},{color:'#151515'}],400)
 review.hidden=false;sent.hidden=true
}
function toggle(done){
 review.hidden=done;sent.hidden=!done
 ;(done?sent:review).querySelector('button').focus({preventScroll:true})
 if(!done||reduced.matches)return
 for(let i=0;i<38;i++){
 const piece=document.createElement('i'),angle=i*2.4,d=board.clientWidth*(.2+Math.random()*.25)
 piece.className='burst';piece.style.background=['#2453ea','#ff8262','#ffc12d','#159b68'][i%4]
 board.append(piece)
 const dx=Math.cos(angle)*d,dy=Math.sin(angle)*d*.72
 animate(piece,[{transform:'scale(.2)'},{transform:'translate('+dx+'px,'+dy+'px) rotate(270deg)',opacity:1,offset:.55},{transform:'translate('+dx*1.2+'px,'+(dy+125)+'px) rotate(520deg)',opacity:0}],{duration:910+Math.random()*480,easing:'ease-out'}).onfinish=()=>piece.remove()
 }
}
q('#confirmDemo').onclick=()=>toggle(true)
q('#again').onclick=()=>toggle(false)
choose(0);progress()
addEventListener('scroll',progress,{passive:true})
addEventListener('resize',progress)
})()
