;(()=>{
const os=document.createElement('dialog')
os.id='os'
os.setAttribute('aria-label','Vishu OS')
os.innerHTML=`<div class="strip"><strong>▦ Vishu OS</strong><span class="visits"></span><span class="push now"></span><button class="key strike">⚡ Strike</button><button class="key exit">Exit OS ↗</button></div>
<div class="field" tabindex="0" aria-label="Desktop. Move with arrows or WASD. Enter opens a nearby app."><canvas class="land"></canvas><canvas class="player" width="20" height="24"></canvas><span class="tag">Vishu ▾</span></div>
<div class="strip dock"><span role="status"></span><button class="key action" hidden></button></div>
<dialog class="window" aria-labelledby="appTitle"><div class="strip"><strong id="appTitle"></strong><button class="key push" aria-label="Close app">✕</button></div><div class="content"></div></dialog>`
document.body.append(os)
const get=s=>os.querySelector(s),field=get('.field'),win=get('.window'),content=get('.content'),player=get('.player'),tag=get('.tag'),action=get('.action'),status=get('[role=status]')
const palette={k:'#161838',l:'#44386b',v:'#7751e8',a:'#b9a4ff',w:'#fffef3',y:'#ffda51',o:'#f59032',p:'#f977a9',r:'#ec5463',g:'#5fe6ad',b:'#63c1ff',s:'#f7ad71',d:'#ba614a',t:'#364a76'}
function pixel(c,rows,x=0,y=0){
 rows.split('/').forEach((row,j)=>[...row].forEach((v,i)=>{if(palette[v]){c.fillStyle=palette[v];c.fillRect(i+x,j+y,1,1)}}))
}
const apps=[
['My Journey','..kkkkk........./.kyyyyyk......../.kywwyyykkkkkk../.kyyyyyoooooook./.kokkkkkkkkkkkk./.kkyyyyyyyyyyyyk/.kkywwwwwwwwyyyk/.kkyyyyyyyyyyyok/.kyyyyyyyyyyyook/.kyyyyyyyyyyyook/.kyyyyyyyyyyyook/.koooooooooooook/..kkkkkkkkkkkkk.',
journey() ],
['Figma','...kkkkkkkkkk.../..krrrrkkppppk../..krrrrkkppppk../..krrrrkkppppk../...kkkkkkkkkk.../..kvvvvkkbbbbk../..kvvvvkkbbbbk../..kvvvvkkbbbbk../...kkkkkkkkkk.../..kggggk......../..kggggk......../..kggggk......../...kkkk.........'],
['Awards','...kkkkkkkkkk.../.kkkyyyyyyyykkk./kookywyyyyyykook/kokkywyyyyyykkok/ko.kywyyyyyyk.ok/.kkkoyyyyyyokkk./....koyyyyok..../.....kkookk...../......kyyk....../.....koyyok...../....kkkkkkkk..../...klllyylllk.../...kkkkkkkkkk...','<h2>The trophy shelf</h2><ul class="award-list"><li><i class="award-trophy" aria-hidden="true">🏆</i><div><b>Gold winner · DCGA 2025</b><small>Skyline · Branding</small></div></li><li><i class="award-trophy" aria-hidden="true">🏆</i><div><b>Gold medal · DCGA 2025</b><small>Skyline · Best Website &amp; UI/UX Design</small></div></li><li><i class="award-trophy" aria-hidden="true">🏆</i><div><b>10th place · 24FPS International Awards · 2025</b><small>International competition</small></div></li><li><i class="award-trophy" aria-hidden="true">🏆</i><div><b>Gold winner · DCGA 2026</b><small>Skate Supply India · Branding</small></div></li><li><i class="award-trophy" aria-hidden="true">🏆</i><div><b>Gold winner · DCGA 2026</b><small>Skate Supply India · Best Website &amp; UI/UX Design</small></div></li></ul>'],
['Inside My Mind','....kkk..kkk..../..kkpppkkpppkk../.kpwwppkppppppk./.kpwpppkppkpppk./kpppkkpkppkkpppk/kppppppkpppppppk/.kppkppkpppkppk./kppkkppkpppkkppk/kppppppkpppppppk/.kprrppkppprrpk./..kkkkkkkkkkkk../......kssk....../.......kk.......',
'<h2>Quiet at first.</h2><p>I’m an ambivert. Give me a little time and the jokes start coming out.</p><p>Gaming is where my curiosity gets me in trouble. I’ll see a perfectly good path and immediately want to know what’s on the other side of the map.</p>'],
['Game Zone','...kkkk..kkkk.../..kaaaak kaaaak../.kwwwwwwwwwwwwk./.kwwkwwwwwwpwwk./kwwkkkwwwwbwgrwk/kwwwkwwkkwwywwwk/kwwwwwwwwwwwwwwk/kwwaakkkkkkaawwk/kwaak......kaawk/kwaak......kaawk/.kkk........kkk.',
'<canvas class="run" width="480" height="270" tabindex="0" aria-label="Skyline Sprint. Move with arrows or A and D. Space to jump. Run as far as you can. Distance in meters determines your leaderboard rank. Collect coins until you fall or hit a blob."></canvas><div class="gamekeys"><button class="key" data-move="left" aria-label="Left">◀</button><button class="key" data-move="right" aria-label="Right">▶</button><button class="key pause">Pause</button><button class="key jump" data-move="jump">Jump ↑</button></div><div class="splash"><h2>Skyline Sprint</h2><p>One life. Run as far as you can, collect coins and jump on blobs.</p><p>← → to run &nbsp; · &nbsp; Space to jump</p><button class="key play">Start game ▶</button></div>'],
['Extra Dumb','..kkkkkkkkkkkk../.kwwwwwwwwwwwwk./.kwpppwwwwpppwk./.kprrrpwwprrrpk./.kprrrrpprrrrpk./.kwprrrrrrrrpwk./.kwwprrrrrrpwwk./.kwwwprrrrpwwwk./.kwwwwprrpkkkkk./.kwwwwwppkwbak../.kwwwwwwwkwak.../.kwwwwwwwkak..../..kkkkkkkkk.....','<div class="paper-scroll" tabindex="0" aria-label="Sticker board. Scroll left or right to explore more space."><div class="paper-track"></div></div><div class="paperbar"><button class="key addPhoto">＋ Add sticker</button><input type="file" hidden accept="image/png,image/jpeg,image/webp,image/avif,image/gif"><span class="tip" role="status">Saved stickers are visible to visitors</span><button class="key publishPhoto" hidden>Save for everyone</button><div class="board-nav"><button class="key board-prev" aria-label="Scroll left">←</button><span class="board-index">1 / 2</span><button class="key board-next" aria-label="Scroll right">→</button></div><button class="key undo" hidden>Undo</button><button class="key reset">↺ Reset</button></div>']
]
const seen=new Set(),keys=new Set()
let W,H,x,y,target,near=-1,last,frame,face=1
const icons=apps.map(([name,art],i)=>{
 const el=document.createElement('button')
 el.className='app'
 el.innerHTML='<canvas width="16" height="13"></canvas><span>'+name+'</span>'
 pixel(el.firstChild.getContext('2d'),art)
 el.onclick=()=>{target={...points[i],y:Math.min(H-25,points[i].y+Math.min(H*.1,67,W*.1)),app:i}}
 field.insertBefore(el,player)
 return el
})
let points=[]
function journey(){
 const chapters=[
 ['School','School days','Before Figma and wireframes, there was school. Looking back, I recognise the same curious kid who still wants to know how things work.'],
 ['Jan 2022 – Jun 2025','BCA at IGNOU','I studied Computer Applications at Indira Gandhi National Open University in New Delhi. I got interested in the other side of software too. What makes it easy for someone to use?'],
 ['Feb 2025 – Mar 2026','Design at MAAC','While finishing my BCA, I joined Maya Academy of Advanced Creativity in New Delhi for a certificate in UI/UX and graphic design. I could explore both a poster’s composition and the way one screen leads to the next.'],
 ['5 months · Project work','Designing for clients','At MAAC, I took on freelance projects. I mapped out user flows, drew wireframes and built interactive prototypes in Figma before refining the screens.'],
 ['2025 – 2026','Five proud moments','I won DCGA Gold in Branding and Best Website & UI/UX Design for Skyline in 2025 and Skate Supply India in 2026, and placed 10th at the 24FPS International Awards in 2025.'],
 ['Today','UI/UX designer','My work at Catalyser Finovate is part of my journey into product design. These days I’m especially drawn to the little decisions that make complex tools feel familiar.']
 ]
 return '<ol>'+chapters.map(([date,title,body],i)=>'<li style="--n:'+i+'"><small>'+date+'</small><h3>'+title+'</h3><p>'+body+'</p></li>').join('')+'</ol>'
}
let boardObserver
const stickers=[
 ['Side-eye dog',0,125,'M5 69 Q8 54 14 40 C10 18 17 0 45 1 L62 5 Q80 2 89 24 L82 45 Q98 64 96 88 Q78 101 37 94 L35 72 Q4 79 5 69Z'],
 ['Call me monkey',0,100,'M2 53 C-2 6 47 -4 59 35 L55 57 63 60 Q65 51 84 52 Q95 35 94 50 L92 56 Q108 100 81 99 L9 98 Q0 91 2 53Z'],
 ['Heart hands',0,100,'M10 91 C11 60 28 56 31 41 Q27 17 55 1 Q76 10 76 41 Q77 48 90 68 L91 94 Q56 101 10 91Z'],
 ['Smirking corgi',-20,178,'M2 22 L35 12 Q63 -9 87 17 L88 29 Q111 38 90 52 L84 85 Q49 107 1 83 L14 36Z'],
 ['Facepalm cat',10,80,'M23 89 Q-2 72 12 46 Q17 25 32 22 Q74 -6 86 39 L88 65 98 84 Q57 94 23 89Z'],
 ['Surprised cat',0,112,'M14 2 Q54 2 99 19 L98 77 Q80 90 57 91 Q29 115 27 78 Q-9 46 14 2Z'],
 ['Cat with a secret',0,117,'M5 3 L33 13 75 19 97 15 89 34 Q93 52 83 68 L93 93 Q37 104 1 85 L1 49 15 37Z'],
 ['Boxing kitten',0,116,'M2 1 L99 1 Q94 57 72 94 L49 94 42 81 Q24 94 30 76 L36 58 Q30 42 2 1Z'],
 ['Empty wallet',-3,123,'M9 7 L30 15 71 17 90 12 80 36 78 67 Q102 67 83 80 L76 91 18 98 Q1 92 16 80 L23 64 Q13 43 19 27Z'],
 ['Cheers cat',-38,125,'M1 38 L11 14 Q28 3 41 17 L43 16 52 24 74 28 87 22 85 40 Q95 59 83 73 L98 85 Q48 103 1 85Z']
]
function mountBoard(){
 const viewport=get('.paper-scroll'),track=get('.paper-track')
 const pages=[],loaded=new Set(),loading=new Set()
 const saved=new Map()
 let draftPhoto=null,draftEl=null,current=0,busy=false,serial=0
 let z=0
 const wide=[[12,21],[36,17],[62,19],[87,21],[24,51],[49,49],[76,51],[12,81],[44,81],[79,82]]
 const tall=[[18,13],[48,14],[82,12],[32,37],[68,38],[16,62],[49,63],[83,62],[31,87],[70,86]]
 function decal(paper,[name,y,h,path],i,src){
 const uid=serial++
 const el=document.createElement('button')
 el.className='decal';el.setAttribute('aria-label',name+' sticker, drag or use arrow keys')
 el.style.setProperty('--tilt',[-10,7,-5,9,5,-8,11,-6,8,-8][i%10]+'deg')
 el.style.setProperty('--n',src?0:i)
 el.innerHTML=`<svg viewBox="-5 -5 110 110" aria-hidden="true">
 <defs>
 <clipPath id="cut${uid}"><path d="${path}"/></clipPath>
 <clipPath id="front${uid}"><path class="front"/></clipPath>
 <clipPath id="back${uid}"><path class="back"/></clipPath>
 <linearGradient id="fold${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="14" y2="14"><stop stop-color="#dad8cf"/><stop offset=".46" stop-color="#fffef7"/><stop offset="1" stop-color="#deddd8"/></linearGradient>
 </defs>
 <g clip-path="url(#front${uid})"><path d="${path}" stroke="white" stroke-width="8" stroke-linejoin="round" fill="white"/>
 <image href="${src||`/moods/${i}.webp`}" width="100" y="${y}" height="${h}" preserveAspectRatio="${src?'xMidYMid slice':'none'}" clip-path="url(#cut${uid})"/></g>
 <g class="curl" clip-path="url(#back${uid})"><path d="${path}" stroke="url(#fold${uid})" stroke-width="7" stroke-linejoin="round" fill="url(#fold${uid})"/></g>
 </svg>`
 paper.append(el)
 const front=el.querySelector('.front'),back=el.querySelector('.back'),curl=el.querySelector('.curl')
 let depth=-12,raf,drag=null
 function fold(d){
  depth=d
  front.setAttribute('d',`M-6 ${d+6}L${d+6} -6H106V106H-6Z`)
  back.setAttribute('d',`M-6 -6H${d+6}L-6 ${d+6}Z`)
  curl.setAttribute('transform',`matrix(0 -1 -1 0 ${d} ${d})`)
  el.querySelector('linearGradient').setAttribute('gradientTransform','translate('+ (d/2-14)+' '+(d/2-14)+')')
 }
 fold(-12)
 function peel(on){
  cancelAnimationFrame(raf)
  const end=on?[39,43,58,34,55,26,21,18,30,43][i]??34:-12
  function step(){
   if(reduced.matches||Math.abs(end-depth)<.35)return fold(end)
   fold(depth+(end-depth)*.23);raf=requestAnimationFrame(step)
  }
  step()
 }
 function move(x,y){
  const w=paper.clientWidth,h=paper.clientHeight,r=el.offsetWidth*.55
  el.style.left=Math.min(w-r,Math.max(r,x))/w*100+'%'
  el.style.top=Math.min(h-r,Math.max(r,y))/h*100+'%'
 }
 el.onpointerenter=()=>peel(true)
 el.onpointerleave=()=>{if(!drag)peel(false)}
 el.onpointerdown=e=>{
  if(e.button!==0||drag)return
  el.setPointerCapture(e.pointerId)
  const rect=paper.getBoundingClientRect()
  drag={id:e.pointerId,x:e.clientX-rect.left-el.offsetLeft,y:e.clientY-rect.top-el.offsetTop}
  el.style.zIndex=++z;el.classList.add('picked');peel(true)
 }
 el.onpointermove=e=>{if(drag?.id===e.pointerId){const rect=paper.getBoundingClientRect();move(e.clientX-rect.left-drag.x,e.clientY-rect.top-drag.y)}}
 el.onlostpointercapture=()=>{drag=null;el.classList.remove('picked');peel(false)}
 el.onkeydown=e=>{
  const v={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
  if(v){e.preventDefault();el.style.zIndex=++z;move(el.offsetLeft+v[0]*10,el.offsetTop+v[1]*10)}
 }
 return el
 }
 const undo=get('.undo'),input=get('.paperbar input'),add=get('.addPhoto'),tip=get('.tip')
 const publish=get('.publishPhoto'),prev=get('.board-prev'),next=get('.board-next'),indicator=get('.board-index')
 const originals=[]
 function ensure(index){
  while(pages.length<=Math.min(index,199)){
   const paper=document.createElement('div')
   paper.className='paper';paper.dataset.page=String(pages.length)
   track.append(paper);pages.push(paper)
  }
 }
 ensure(1)
 originals.push(...stickers.map((data,i)=>decal(pages[0],data,i)))
 function resetOriginals(){
  const paper=pages[0],positions=paper.clientWidth<paper.clientHeight?tall:wide
  originals.forEach((el,i)=>{el.style.left=positions[i][0]+'%';el.style.top=positions[i][1]+'%';el.style.zIndex=0})
 }
 function scatter(paper,el){
  const w=paper.clientWidth,h=paper.clientHeight,r=el.offsetWidth*.59
  const nodes=[...paper.querySelectorAll('.decal')].filter(n=>n!==el)
  let best=-1
  for(let a=r;a<=w-r;a+=13)for(let b=r;b<=h-r;b+=13){
   const distance=nodes.length?Math.min(...nodes.map(n=>Math.hypot(a-n.offsetLeft,b-n.offsetTop))):Math.min(a,w-a,b,h-b)
   if(distance>best){best=distance;el.style.left=a/w*100+'%';el.style.top=b/h*100+'%'}
  }
  if(best<0){el.style.left='50%';el.style.top='50%'}
  el.style.zIndex=++z
 }
 function position(paper,el,photo){
  if(photo.x==null)return scatter(paper,el)
  el.style.left=photo.x+'%';el.style.top=photo.y+'%';el.style.zIndex=++z
 }
 function stick(photo,animate){
  ensure(photo.page)
  const paper=pages[photo.page],i=serial
  const path='M3 23 Q1 4 21 4 L42 2 Q50 0 59 3 L83 4 Q98 5 97 23 L99 45 Q96 55 98 73 Q100 96 79 96 L50 99 L22 97 Q1 96 3 76 L1 51 Z'
  const el=decal(paper,['Photo sticker',0,100,path],i,photo.url)
  const svg=el.querySelector('svg')
  svg.style.transform='scale('+Math.min(photo.ratio,1)+','+Math.min(1/photo.ratio,1)+')'
  svg.querySelector('image').setAttribute('preserveAspectRatio','none')
  el.photo=photo;position(paper,el,photo)
  if(animate&&!reduced.matches)el.animate([{transform:'scale(1.55) rotate(12deg)',opacity:0},{transform:'scale(.9)',opacity:1,offset:.57},{transform:'scale(1.05)',offset:.8},{transform:'scale(1)'}],420)
  return el
 }
 function controls(){
  publish.hidden=undo.hidden=!draftPhoto
  add.hidden=!!draftPhoto;add.disabled=busy||!!draftPhoto
  publish.disabled=undo.disabled=busy
  prev.disabled=current===0;next.disabled=current===199
  indicator.textContent=(current+1)+' / '+pages.length
 }
 async function load(page,refresh=false){
  if(page<0||page>=200||loading.has(page)||(!refresh&&loaded.has(page)))return
  loading.add(page)
  try{
   const res=await fetch('/api/stickers?page='+page,{cache:'no-store'})
   if(!res.ok)throw Error()
   const data=await res.json()
   if(!viewport.isConnected)return
   ensure(Math.max(page+1,Math.min(199,data.maxPage+1)))
   for(const row of data.rows){
    if(saved.has(row.id))continue
    saved.set(row.id,stick(row.photo,false))
   }
   loaded.add(page)
  }catch{if(viewport.isConnected)tip.textContent='Could not load shared stickers. Scroll back or reopen to retry.'}
  finally{loading.delete(page);if(viewport.isConnected)controls()}
 }
 function onScroll(){
  const width=viewport.clientWidth
  if(!width)return
  const page=Math.min(pages.length-1,Math.max(0,Math.round(viewport.scrollLeft/width)))
  if(page!==current){current=page;ensure(current+1);load(current);load(current-1);load(current+1)}
  controls()
 }
 function go(page){
  page=Math.min(199,Math.max(0,page));ensure(page+1)
  viewport.scrollTo({left:page*viewport.clientWidth,behavior:reduced.matches?'instant':'smooth'})
  load(page);controls()
 }
 prev.onclick=()=>go(current-1);next.onclick=()=>go(current+1)
 viewport.addEventListener('scroll',onScroll,{passive:true})
 viewport.addEventListener('wheel',e=>{
  if(e.ctrlKey)return
  if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();viewport.scrollLeft+=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?viewport.clientWidth:1)}
 },{passive:false})
 viewport.onkeydown=e=>{if(e.target!==viewport)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(current+(e.key==='ArrowRight'?1:-1))}}
 let pan=null
 viewport.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'||e.button!==0||e.target.closest('.decal'))return
  pan={id:e.pointerId,x:e.clientX,left:viewport.scrollLeft};viewport.setPointerCapture(e.pointerId);viewport.classList.add('panning')
 })
 viewport.addEventListener('pointermove',e=>{if(pan?.id===e.pointerId)viewport.scrollLeft=pan.left+pan.x-e.clientX})
 viewport.addEventListener('lostpointercapture',()=>{pan=null;viewport.classList.remove('panning')})
 undo.onclick=()=>{draftEl?.remove();draftEl=draftPhoto=null;controls();tip.textContent='Draft removed'}
 publish.onclick=async()=>{
  if(busy||!draftPhoto)return
  busy=true;controls();tip.textContent='Saving…'
  Object.assign(draftPhoto,{x:parseFloat(draftEl.style.left),y:parseFloat(draftEl.style.top)})
  try{
   const res=await fetch('/api/stickers',{method:'POST',headers:{'Content-Type':'application/json','X-Artboard':'1'},body:JSON.stringify(draftPhoto)})
   if(!res.ok)throw Error(res.status===409?'This board is full. Remove draft and add on the next board.':'Save failed. Try again.')
   const row=await res.json()
   if(!viewport.isConnected)return
   draftEl.photo=row.photo;saved.set(row.id,draftEl);draftEl=draftPhoto=null
   tip.textContent='Saved for everyone';load(row.photo.page,true)
  }catch(e){if(viewport.isConnected)tip.textContent=e.message}
  finally{busy=false;if(viewport.isConnected)controls()}
 }
 let chosenPage=0
 add.onclick=()=>{chosenPage=current;input.click()}
 input.onchange=async()=>{
  const file=input.files[0];input.value=''
  if(!file)return
  if(!/^image\/(jpeg|png|webp|avif|gif)$/.test(file.type)){tip.textContent='Choose a JPG, PNG, WebP, AVIF or GIF';return}
  const url=URL.createObjectURL(file),img=new Image()
  busy=true;controls();tip.textContent='Making sticker…'
  try{
   img.src=url;await img.decode()
   if(!viewport.isConnected||!win.open)return
   const canvas=document.createElement('canvas'),scale=Math.min(1,420/Math.max(img.naturalWidth,img.naturalHeight))
   canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
   canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
   const encoded=canvas.toDataURL('image/webp',.82)
   if(!encoded.startsWith('data:image/webp;')||encoded.length>239000){tip.textContent='Try a smaller image or another browser';return}
   draftPhoto={id:crypto.randomUUID(),url:encoded,ratio:canvas.width/canvas.height,page:chosenPage}
   draftEl=stick(draftPhoto,true);go(chosenPage)
   tip.textContent='Drag into place, then save for everyone'
  }catch{tip.textContent='Could not open image. Try a JPG or PNG.'}
  finally{busy=false;URL.revokeObjectURL(url);if(viewport.isConnected)controls()}
 }
 get('.reset').onclick=()=>{resetOriginals();for(const el of saved.values())position(el.parentElement,el,el.photo);if(draftEl)scatter(draftEl.parentElement,draftEl)}
 boardObserver=new ResizeObserver(()=>{if(!viewport.clientWidth)return;viewport.scrollLeft=current*viewport.clientWidth;resetOriginals()})
 boardObserver.observe(viewport);resetOriginals();controls();load(0);load(1)

}
function place(el,a,b){el.style.left=a+'px';el.style.top=b+'px'}
function layout(){
 const oldW=W,oldH=H
 W=field.clientWidth;H=field.clientHeight
 if(!W||!H)return
 x=oldW?x*W/oldW:W*.5;y=oldH?y*H/oldH:H*.51
 target=null
 points=(W<600&&H>W?[[.22,.17],[.78,.17],[.22,.49],[.78,.49],[.22,.81],[.78,.81]]:[[.19,.27],[.5,.22],[.81,.27],[.19,.74],[.5,.8],[.81,.74]]).map(([a,b],i)=>{place(icons[i],W*a,H*b);return{x:W*a,y:H*b}})
 const land=get('.land'),w=land.width=Math.round(W/3),h=land.height=Math.round(H/3),c=land.getContext('2d')
 let seed=71
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const rect=(a,b,r,v,col)=>{c.fillStyle=col;c.fillRect(Math.floor(a),Math.floor(b),Math.ceil(r),Math.ceil(v))}
 rect(0,0,w,h,'#83c7ff')
 for(let i=0;i<w;i+=54){
 const j=rand()*h*.23+7
 for(let n=0;n<3;n++){
 rect(i+n*8,j-n*4,40-n*14,5,'#fff9e4')
 }
 rect(i,j+5,40,2,'#bce5ff')
 }
 for(let i=0;i<w;i+=3){
 for(let j=0;j<3;j++){
 const yy=h*(.31+j*.07+.044*Math.sin(i*.032+j*4)+.036*Math.cos(i*.061+j))
 rect(i,yy,3,h,['#849fe4','#449d92','#66bd6e'][j])
 }
 }
 rect(0,h*.5,w,h,'#95dc71')
 for(let i=0;i<w*h/84;i++){
 let a=rand()*w,b=h*(.51+rand()*.49)
 rect(a,b,rand()*5+1,1,rand()<.5?'#75c665':'#b3e977')
 if(rand()<.075){rect(a,b,1,3,'#42a168');rect(a-1,b-1,3,2,rand()<.5?'#fffacf':'#ff9395');rect(a,b-1,1,1,'#ffb333')}
 }
}
function draw(walking,t){
 const pose=[walking&&!reduced.matches?Math.floor(t/100)%4:0,face].join()
 place(player,x,y);place(tag,x,y-player.offsetHeight/2-5)
 if(player.dataset.pose===pose)return
 player.dataset.pose=pose
 const c=player.getContext('2d')
 c.clearRect(0,0,20,24);c.save()
 if(face<0){c.translate(20,0);c.scale(-1,1)}
 const step=walking&&!reduced.matches?Math.floor(t/100)%4:0
 pixel(c,'...kkk...kkk.../..kkkk...kkkk..',2,21)
 pixel(c,'..kkk..kkk../.kttk..kttk./.kkkk..kkkk.',4,19)
 pixel(c,'.....kkkkkkk..../....kllllllkkk../...kllkkkkkkllk./..klkkkkkkkkkkk./..kakkkkskksskk./.kvvksssssssssk./.kvvkkkkkkkkkkk./.kavkskwkkkwkkk./.kvvksskksskkss k/..kkkdssssssssk./....kkdssskssk../.....kkkkkkkk.../....kvvvaavvk.../...kavvavvavvk../..kavvvavvavvvk./..kvkvvvvvvvkvk./..kskvvvvvvvksk./..kkklllllllkkk./....kkkkkkkkk...'.replace(' ',''),2,step%2)
 if(step===1||step===3)pixel(c,'kkk/kwkk/kkkk',step===1?4:12,20)
 c.restore()
}
let striking=false
const bolt=get('.strike')
bolt.onclick=async()=>{
 if(striking||win.open)return
 striking=true;bolt.disabled=true;target=null;keys.clear();tag.hidden=true
 const fx=document.createElement('div')
 fx.className='storm'
 const sy=Math.max(4,y-player.offsetHeight*.28)
 let line='M'+(x+18)+' 0'
 for(let j=1;j<12;j++)line+='L'+(x+(Math.random()-.5)*54)+' '+sy*j/12
 line+='L'+x+' '+sy
 fx.innerHTML='<svg width="100%" height="100%"><path d="'+line+'" fill="none" stroke="#a184ff" stroke-width="12"/><path d="'+line+'" fill="none" stroke="#fffdd0" stroke-width="5"/></svg>'
 field.append(fx)
 fx.firstChild.animate([{opacity:1},{opacity:1,offset:.55},{opacity:0}],{duration:340,fill:'forwards'})
 const jump=Math.min(135,Math.max(12,y-48)),tilt=x>W/2?-85:85
 const fall=player.animate([
 {transform:'none',filter:'brightness(3)'},{offset:.13,transform:'translateY(-'+jump+'px) rotate(-18deg)',filter:'brightness(2)'},
 {offset:.29,transform:'translateY(30%) rotate('+tilt+'deg)',filter:'brightness(.3)'},
 {offset:.35,transform:'translateY(17%) rotate('+tilt+'deg)'},{offset:.42,transform:'translateY(30%) rotate('+tilt+'deg)',filter:'brightness(.35)'},
 {offset:.76,transform:'translateY(30%) rotate('+tilt+'deg)',filter:'brightness(.6)'},
 {offset:.92,transform:'translateY(-8%) rotate(-6deg)'},{transform:'none',filter:'brightness(1)'}],{duration:reduced.matches?350:2300})
 if(!reduced.matches)for(let j=0;j<14;j++){
 const puff=document.createElement('i')
 puff.className='puff';place(puff,x+Math.random()*36-18,y+12);fx.append(puff)
 puff.animate([{opacity:0,transform:'scale(.25)'},{opacity:.86,offset:.3},{opacity:0,transform:'translate('+(Math.random()*60-30)+'px,-100px) scale(1.6)'}],{delay:635+j*61,duration:810,fill:'both'})
 }
 await fall.finished
 fx.remove();striking=false;bolt.disabled=false;keys.clear();target=null
 if(os.open)field.focus()
}
function updateCount(){
 get('.visits').textContent=seen.size===6?'✦ All explored':seen.size+' / 6 explored'
 get('.now').textContent=q('time').textContent
}
function openApp(i){
 if(striking||win.open||i<0)return
 target=null;keys.clear();seen.add(i);icons[i].classList.add('seen');updateCount()
 get('#appTitle').textContent=apps[i][0]
 win.classList.toggle('life',i===5)
 win.classList.toggle('route',i===0)
 win.classList.toggle('award-window',i===2)
 win.classList.toggle('studioApp',i===1)
 win.classList.toggle('mind',i===3)
 content.innerHTML=apps[i][2]||''
 if(i===1)designLab(content)
 if(i===3)kaggu(content)
 win.classList.toggle('arcade',i===4)
 if(i===4)startSprint(content,player)
 win.showModal()
 win.scrollTop=0
 if(i===5)mountBoard()
}
function prompt(i){
 if(i===near)return
 near=i
 icons.forEach((el,j)=>el.classList.toggle('near',i===j))
 action.hidden=i===-1
 action.textContent=i>=0?'Open ↵':''
 status.textContent=i>=0?apps[i][0]:W<600?'Tap to walk • Tap an app to open':'Click to walk   ·   Arrow keys / WASD to move   ·   Enter to open'
}
function tick(t){
 frame=requestAnimationFrame(tick)
 const dt=Math.min(.05,(t-last)/1000||0);last=t
 if(win.open||!W||striking)return
 const key=(a,b)=>Number(keys.has(a)||keys.has(b))
 let dx=key('arrowright','d')-key('arrowleft','a'),dy=key('arrowdown','s')-key('arrowup','w')
 if(dx||dy)target=null
 if(target){dx=target.x-x;dy=target.y-y}
 let distance=Math.hypot(dx,dy),step=Math.max(225,Math.max(W,H)*.54)*dt
 if(reduced.matches&&target)step=distance
 if(distance){
 const scale=(target?Math.min(distance,step):step)/distance
 x+=dx*scale;y+=dy*scale
 if(dx)face=Math.sign(dx)
 }
 x=Math.min(W-20,Math.max(20,x));y=Math.min(H-25,Math.max(25,y))
 if(target&&distance<=step+.5){const i=target.app;target=null;if(i!==undefined)openApp(i)}
 draw(distance>0,t);tag.hidden=!!distance||y<90||near>=0
 const i=points.findIndex(p=>Math.hypot(p.x-x,p.y-y)<Math.min(105,Math.min(W,H)*.18))
 prompt(i)
 if(i>=0)tag.hidden=true
}
action.onclick=()=>openApp(near)
field.onclick=e=>{
 if(striking||e.target.closest('button'))return
 const r=field.getBoundingClientRect()
 target={x:Math.max(20,Math.min(W-20,e.clientX-r.left)),y:Math.max(25,Math.min(H-25,e.clientY-r.top))}
 field.focus()
}
os.addEventListener('keydown',e=>{
 if(win.open||e.ctrlKey||e.metaKey||e.altKey)return
 const k=e.key.toLowerCase()
 if(['arrowup','arrowdown','arrowleft','arrowright','a','s','d','w'].includes(k)){
 e.preventDefault();keys.add(k);field.focus()
 }else if(k==='enter'&&e.target===field&&near>=0){e.preventDefault();openApp(near)}
})
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>keys.clear())
get('.window button').onclick=()=>win.close()
win.onclose=()=>{boardObserver?.disconnect();field.focus()}
get('.exit').onclick=()=>os.close()
os.onclose=()=>{
 cancelAnimationFrame(frame);keys.clear();target=null
 q('#enterWorld').focus({preventScroll:true})
}
window.addEventListener('resize',()=>{if(os.open)layout()})
q('#enterWorld').onclick=()=>{
 os.showModal();field.focus();updateCount();layout();near=-3;last=performance.now();tick(last)
}
})()
