;(()=>{
const el=id=>document.getElementById(id),paper=el('paper'),mail=el('mail'),svg=el('canopy')
svg.setAttribute('preserveAspectRatio','none')
let seed=197,random=()=>((seed=seed*16807%2147483647)/2147483647)
const green=['#536b43','#859752','#9ca85f','#bdc67e','#748944','#394f39','#d2cc86']
let art='<ellipse cx="498" cy="510" rx="248" ry="13" fill="#687248" opacity=".12"/>'
const tips=[[70,199],[130,145],[216,98],[293,162],[365,84],[465,47],[537,86],[622,48],[728,102],[820,138],[918,185],[884,263],[725,220],[650,159],[106,280],[267,251],[364,200],[561,167]]
function leaf(x,y,r,l,c){return '<path transform="translate('+x+' '+y+') rotate('+r+')" fill="'+c+'" d="M0 0Q'+l*.36+' '+(-l*.53)+' '+l+' 0Q'+l*.46+' '+l*.46+' 0 0"/>'}
for(const [x,y] of tips)for(let i=0;i<58;i++){
 const a=random()*6.28,d=Math.sqrt(random())
 art+=leaf(x+66*d*Math.cos(a),y+39*d*Math.sin(a),a*57+random()*70,10+random()*21,green[1+Math.floor(random()*4)])
}
art+='<path fill="#614333" d="M399 513Q470 503 473 455C478 381 410 374 370 306Q402 327 436 345Q482 377 472 315Q461 263 431 220Q478 263 491 302Q500 324 521 283Q565 207 560 157Q573 220 546 278Q530 319 585 298L657 276Q615 300 585 315C504 352 500 443 526 487Q547 503 603 512Q532 509 506 505L514 517L482 506Q455 514 399 513"/>'
art+='<path fill="#916246" d="M431 510Q501 492 470 392Q506 452 479 498ZM490 382Q502 337 568 314Q513 342 490 410ZM492 339Q495 302 458 256Q484 302 492 339"/>'
function limb(x,y,u,v,w){
 if(w>5)art+='<circle cx="'+x+'" cy="'+y+'" r="'+w+'" fill="#634433"/>'
 const dx=u-x,dy=v-y,h=Math.hypot(dx,dy),a=Math.atan2(dy,dx)*57.296,b=(random()-.5)*h*.24
 art+='<path transform="translate('+x+' '+y+') rotate('+a+')" fill="#634433" d="M0 '+(-w)+' Q'+h*.55+' '+(b-w*.5)+' '+h+' 0 Q'+h*.52+' '+(b+w*.65)+' 0 '+w+'Z"/>'
}
const points=[[360,300],[225,212],[126,285],[304,145],[415,183],[520,111],[638,147],[791,208],[890,283],[668,284],[565,233]]
const arms=[[452,365,0,14],[384,315,1,11],[374,305,2,10],[455,266,3,8],[452,257,4,10],[491,306,5,9],[548,259,6,9],[599,304,7,10],[631,287,8,8],[565,311,9,11],[528,290,10,9]]
for(const [x,y,n,w] of arms)limb(x,y,...points[n],w)
const links=[[1,2],[1,3],[0,1],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[6,10]]
for(const [i,j] of links)limb(...points[i],...points[j],4)
tips.forEach(([x,y],i)=>{
 const [a,b]=points[[1,1,3,1,4,5,5,6,6,7,7,8,9,10,2,0,0,10][i]]
 limb(a,b,x,y,4.5)
 for(let j=0;j<8;j++){
 const ang=random()*6.28,dx=62*Math.cos(ang),dy=39*Math.sin(ang)
 limb(x,y,x+dx,y+dy,1.6)
 for(let k=1;k<=6;k++)art+=leaf(x+dx*k/6,y+dy*k/6,ang*57+(k%2?50:-50),11+random()*22,green[Math.floor(random()*7)])
 if(j%3===1)art+='<circle cx="'+(x+dx)+'" cy="'+(y+dy)+'" r="4.5" fill="#d56840"/>'
 }
})
for(let i=0;i<44;i++){const x=275+random()*442;art+=leaf(x,505+random()*16,random()*360,6+random()*15,green[i%6])}
svg.innerHTML=art
const welcome=[
 ['A little hello','Thanks for making it all the way down here. Which project would you like to see more of?'],
 ['A question for you','What’s one tiny interaction that made you smile today?'],
 ['After hours','I’m usually gaming when I’m away from Figma. What should I play next?']
].map(([author,message])=>({author,message,starter:true}))
const slots=[1,7,5,0,9,2,8,4,6,3,10],colors=['#ffbb78','#90b9e4','#ff9790','#e6c2f0','#ffc949','#a8cbb1']
const MAX_VISITOR_LETTERS=25, PAGE_SIZE=8
// Branch-following anchors (x, y, hanging length). Ordered to fill the whole
// canopy from the first few letters, not one branch or horizontal row at a time.
const denseSlots=[
 [286,175,47],[924,186,28],[470,40,21],[603,254,40],
 [123,290,60],[865,291,42],[638,147,30],[360,300,50],
 [70,199,42],[207,93,35],[445,158,27],[622,48,22],
 [774,196,58],[357,242,43],[382,102,20],[595,208,22],
 [130,145,41],[807,154,40],[514,101,21],[721,103,18],
 [707,287,62],[176,207,34],[703,239,61],[625,92,38],
 [257,121,60],[392,177,60],[158,251,33],[264,261,41]
]
let state={notes:[],total:0},page=0,loading=0
function draw(fresh){
 mail.replaceChildren()
 const letters=state.notes.concat(welcome)
 const dense=letters.length>slots.length
 mail.classList.toggle('dense-letters',dense)
 letters.forEach((letter,i)=>{
 const [x,y]=dense?denseSlots[i]:points[slots[i]],h=dense?denseSlots[i][2]:[48,49,76,38,61,55,54,39,51,72,49][i]
 const b=document.createElement('button')
 b.className='env'+(fresh&&fresh===letter.id?' just':'')
 b.style.cssText='--x:'+x/10+'%;--y:'+y/5.5+'%;--speed:'+(2.2+i%4*.34)+'s;--delay:-'+i*.54+'s;--tilt:'+([3,-5,1,-2,4,-3,0][i%7])+'deg'
 b.setAttribute('aria-label',letter.starter?letter.author:'Open letter from '+letter.author)
 b.title=letter.starter?letter.author:'From '+letter.author
 b.innerHTML='<svg aria-hidden="true" viewBox="0 0 72 '+(h+46)+'"><path d="M36 0v'+h+'" stroke="#735137" stroke-width="1.5"/><circle cx="36" cy="1" r="3" fill="#70503d"/><g transform="translate(0 '+h+')"><rect width="72" height="46" rx="3" fill="'+colors[(letter.id||i)%6]+'"/><path d="M1 45L36 16L71 45" fill="#fff" opacity=".26"/><path d="M0 1L36 34L72 1" opacity=".12"/><path d="M0 0L36 29L72 0" fill="#fff" opacity=".54"/><circle cx="36" cy="27" r="6" fill="#b23828"/><circle cx="36" cy="27" r="4" fill="none" stroke="#ef9c80"/></g></svg>'
 b.onclick=()=>read(letter)
 mail.append(b)
 })
 el('count').textContent=state.total?(state.total>state.notes.length?'Latest ':'')+state.notes.length+' visitor '+(state.notes.length===1?'letter':'letters'):'Three letters from Vishu'
}
async function load(n=0,fresh){
 const ticket=++loading
 try{
 const fetchPage=async index=>{
  const res=await fetch('/api/letters?page='+index,{cache:'no-store'})
  if(!res.ok)throw Error()
  return res.json()
 }
 const next=await fetchPage(0)
 const remaining=Math.min(Math.ceil(MAX_VISITOR_LETTERS/PAGE_SIZE),Math.ceil(next.total/PAGE_SIZE))-1
 const batches=await Promise.all(Array.from({length:Math.max(0,remaining)},(_,i)=>fetchPage(i+1)))
 if(ticket!==loading)return
 const unique=new Map()
 for(const batch of [next,...batches])for(const note of batch.notes)if(!unique.has(note.id))unique.set(note.id,note)
 const notes=[...unique.values()].sort((a,b)=>Number(b.id)-Number(a.id)).slice(0,MAX_VISITOR_LETTERS)
 page=0;state={...next,notes};draw(fresh);el('retry').hidden=true
 }catch{if(ticket!==loading)return;el('count').textContent='Couldn’t load visitor letters.';el('retry').hidden=false}
}
el('retry').onclick=()=>load()
function open(label,html){
 paper.innerHTML='<div class="aside"><span>'+label+'</span><button id="dismiss">Close</button></div>'+html
 el('dismiss').onclick=()=>paper.close()
 paper.showModal()
}
function read(note){
 open(note.starter?'From Vishu':new Date(note.created).toLocaleDateString('en-GB',{dateStyle:'medium'}),'<h3 id="from"></h3><p class="message" id="bodytext"></p><button class="ink" id="respond">Leave a letter</button><div id="admin"></div>')
 el('from').textContent=note.starter?note.author:'From '+note.author
 el('from').style.overflowWrap='anywhere'
 el('bodytext').textContent=note.message
 el('respond').onclick=()=>{paper.close();compose()}
 if(state.manage&&!note.starter){
 el('admin').innerHTML='<button class="remove">Remove letter</button>'
 el('admin').firstChild.onclick=async()=>{
 if(!confirm('Delete this letter from the tree?'))return
 try{const r=await fetch('/api/letters?id='+note.id,{method:'DELETE',headers:{'X-Letter-Tree':'1'}});if(!r.ok)throw Error();paper.close();await load(page)}
 catch{el('admin').textContent='Couldn’t remove this letter. Please try again.'}
 }
 }
}
function compose(){
 open('Letter Tree','<h3>Dear Vishu,</h3><p>Everyone who visits this page can read your letter. Keep personal details private.</p><form id="letterform"><textarea autofocus required rows="4" aria-label="Your letter" placeholder="Write a little something…" maxlength="240" id="words"></textarea><div class="aside"><span>Signature</span><span id="meter">0 / 240</span></div><input id="signature" maxlength="32" aria-label="Your name (optional)" placeholder="Your name (optional)"><p class="err" role="alert" id="error"></p><button class="ink" id="hang" disabled>Hang on the tree</button></form>')
 const words=el('words'),send=el('hang'),form=el('letterform')
 words.oninput=()=>{el('meter').textContent=words.value.length+' / 240';send.disabled=!words.value.trim()}
 form.onsubmit=async e=>{
 e.preventDefault();if(send.disabled)return
 send.disabled=true;words.readOnly=true;send.textContent='Hanging…';el('error').textContent=''
 const dismiss=el('dismiss');dismiss.disabled=true;paper.oncancel=e=>e.preventDefault()
 try{
 const res=await fetch('/api/letters',{method:'POST',headers:{'Content-Type':'application/json','X-Letter-Tree':'1'},body:JSON.stringify({message:words.value,author:el('signature').value})})
 const result=await res.json()
 if(!res.ok){el('error').textContent=result.error||'Unable to save. Please try again.';return}
 paper.classList.add('folding')
 await new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion:reduce)').matches?0:530))
 paper.close();paper.classList.remove('folding')
 await load(0,result.id)
 const newest=mail.querySelector('.just')
 if(newest){newest.focus({preventScroll:true});newest.scrollIntoView({block:'center',behavior:'auto'});el('count').textContent='Your letter is on the tree.'}
 }catch{el('error').textContent='Couldn’t confirm the save. Check your connection and try again.'}
 finally{paper.oncancel=null;dismiss.disabled=false;words.readOnly=false;send.disabled=false;send.textContent='Hang on the tree'}
 }
}
el('write').onclick=compose
draw();load()
})()
