const q=s=>document.querySelector(s),grid=q('#grid'),dlg=q('dialog'),pointer=q('#pointer')
const projects=[
['7 Seers','Student app & dashboard','seers','Where do I stand?','A student checking an application wants to know what changed. I put applications, interviews and offers together so the next step is easy to spot.','The job readiness score opens into a breakdown of skills and suggested practice. Students can move from a gap to a relevant course without starting another search.'],
['CA Management','Accounting dashboard','ca','One client, several deadlines','An accounting team needs to see which filings are due and which are already complete. The client profile brings compliance, insurance and vehicle records together.','A financial year filter narrows the filing history. Each completed item can carry its acknowledgement and proof, so the next person can check what was submitted.'],
['Skate Supply India','Website & brand identity','skate','Skate Supply India','My work covered the website, UI design and brand graphics. The project received Gold at DCGA Branding & Multimedia in 2026.',''],
['Fitnova','Fitness app concept','fit','Fitnova','A study in motion using compressed type and high-contrast colour.',''],
['Huion','Concept cover','huion','Huion','A product cover exploring the relationship between a drawing surface and the pen.',''],
['Skyline','Brand identity & website','sky','Skyline','A visual identity and website project recognised at the Delhi CG Animation Awards in 2025.',''],
['24 FPS','Award graphic','fps','24 FPS','A graphic for my 10th-place finish at the 24 FPS International Awards.',''],
['7 Seers','Mascot motion','motion','A little character','Three animated expressions from the 7 Seers student experience.',''],
['Skate Supply India','Graphic study','poster','Skate Supply India','A typographic composition from the Skate Supply India project.','']]
const groups=[[2,4,5,3,1,0],[2,4,5,3]]
let group=location.hash==='#branding'?1:0,active=0
function cover(i){
const art=[
'<strong>✦ 7Seers</strong><img class="dashboard" src="/seers.png" alt="7 Seers career dashboard"><div class="score"></div>',
'<div class="ledger">Client activity<b>Overview</b><div class="graph"></div></div><div class="sheet"><small>Client overview</small><b>Compliance</b><small>Financial year　 2025–26</small><hr>Business activity statement　 ✓<hr>Income tax return　　 　↗<hr>Annual review　　　　　↗</div><small class="concept">Concept mockup</small>',
'<img src="/honor-1.svg" alt="">','<strong>FITNOVA</strong>','<div class="tablet">HUION</div>',
'<img src="/honor-2.svg" alt="">','<img src="/honor-4.svg" alt="">','<img src="/1.gif" alt=""><img src="/2.gif" alt=""><img src="/3.gif" alt="">','<img src="/honor-5.svg" alt="">']
return '<div class="cover '+projects[i][2]+'"><div class="art">'+art[i]+'</div></div>'
}
const summaries=[
 'From job search to interview prep',
 'Tracking client filings and deadlines',
 'Choosing a first board or a new deck',
 'Tracking sets between exercises',
 'Capturing the pen in motion',
 'A property search across print and web',
 'Award artwork for the 24 FPS finals',
 'Three expressions for a career coach',
 'A type study inspired by skate decks'
]
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
 entry.target.classList.add('visible')
 observer.unobserve(entry.target)
 }
},{rootMargin:'160px 0px'})
function galleryCover(i){
 if(i>=6)return cover(i)
 const tint=['#7351ff','#146a54','#ff571c','#bdf638','#4536fb','#ffb255'][i]
 return `<div class="cover pair" style="--tint:${tint}" aria-hidden="true"><img decoding="async" src="/pairs/${2*i+1}.webp" alt=""><div class="wash"></div><img decoding="async" fetchpriority="low" class="alternate" src="/pairs/${2*i+2}.webp" alt=""></div>`
}
let scrollTimer, scrolling=false, preview
function clearPreview(){
 preview?.classList.remove('preview')
 preview=null
}
addEventListener('scroll',()=>{
 if(!scrolling){scrolling=true;clearPreview()}
 clearTimeout(scrollTimer)
 scrollTimer=setTimeout(()=>{scrolling=false},140)
},{passive:true})
function draw(){
 clearPreview()
 observer.disconnect()
 grid.replaceChildren()
 groups[group].forEach((i,n)=>{
 const [name,type,theme]=projects[i]
 const card=document.createElement('button')
 card.className='project'
 card.dataset.id=i
 card.setAttribute('aria-label','View '+name+' — '+(group===1?'Branding':type))
 card.style.setProperty('--delay',n%3*75+'ms')
 card.innerHTML=galleryCover(i)+'<div class="caption"><div><b>'+name+'</b><small>'+(group===1?'Branding':summaries[i])+'</small></div><span class="arrow" aria-hidden="true">↗</span></div>'
 const alternate=card.querySelector('.alternate')
 if(alternate){
  const ready=()=>{if(alternate.naturalWidth)card.classList.add('loaded')}
  alternate.onload=ready
  if(alternate.complete)ready()
  card.onpointermove=e=>{
   if(scrolling||e.pointerType==='touch'||preview===card)return
   clearPreview()
   preview=card
   card.classList.add('preview')
  }
  let holdTimer
  card.onpointerdown=e=>{
   if(e.pointerType==="touch")holdTimer=setTimeout(()=>{
    if(!scrolling){clearPreview();preview=card;card.classList.add("preview")}
   },180)
  }
  card.onpointerup=card.onpointerleave=card.onpointercancel=()=>{
   clearTimeout(holdTimer)
   if(preview===card)clearPreview()
  }
 }
 card.onclick=()=>openProject(i,card)
 card.onfocus=()=>card.classList.add('visible')
 grid.append(card);observer.observe(card)
 })
 Array.from(q('#tabs').children).forEach((tab,j)=>{
 tab.setAttribute('aria-pressed',j===group)
 tab.onclick=()=>{if(group!==j){group=j;history.replaceState(null,'',location.pathname+location.search+(group===1?'#branding':''));draw()}}
 })
}
let opening=null
const ease='cubic-bezier(.22,.8,.22,1)'
function resetOpening(){
 opening?.remove()
 opening=null
}
addEventListener('pageshow',resetOpening)
function openProject(i,card){
 if(opening)return
 const motion=!matchMedia('(prefers-reduced-motion:reduce)').matches&&!!Element.prototype.animate
 const route={skate:'skate-supply-india',huion:'huion',sky:'skyline',fit:'fitnova',ca:'ca-management',seers:'7-seers'}[projects[i][2]]
 const go=()=>location.assign('/work/'+(group===1?'branding/':'')+route)
 pointer.classList.remove('show')
 if(route&&(!motion||!card)){go();return}
 if(motion&&card){
  const sheet=document.createElement('div')
  sheet.className='project-transition'
  sheet.setAttribute('aria-hidden','true')
  const paper=document.createElement('div')
  paper.className='lift-paper'
  sheet.append(paper)
  document.body.append(sheet)
  opening=sheet
  const photos=card.querySelectorAll('.cover img')
  const layers=[-1,1,0].map((side,n)=>{
   const tile=document.createElement('div')
   tile.className='lift-card'
   const image=photos[n===1?1:0]
   if(n===2&&!image){tile.innerHTML=cover(i)}else if(n!==0&&image){
    const pic=new Image()
    pic.src=image.currentSrc||image.src
    tile.append(pic)
   }else{
    tile.classList.add('lift-type')
    tile.textContent=n===1?projects[i][1]:projects[i][0]
   }
   sheet.append(tile)
   const timing={duration:1040,delay:n*88,fill:'both'}
   return tile.animate([
    {transform:'translate3d(0,115dvh,0) rotate('+(-side*16+6)+'deg)',easing:'cubic-bezier(.18,.74,.24,1)'},
    {offset:.49,transform:'translate3d('+side*62+'%,'+(side?7:-5)+'%,0) rotate('+side*14+'deg)',easing:'ease-out'},
    {offset:.63,transform:'translate3d('+side*67+'%,'+(side?3:-8)+'%,0) rotate('+side*16+'deg)',easing:'cubic-bezier(.55,0,.82,.37)'},
    {transform:'translate3d('+side*38+'%,-115dvh,0) rotate('+side*5+'deg)'}
   ],timing)
  })
  paper.animate([{transform:'translateY(105%)',borderRadius:'9vw'},{transform:'none',borderRadius:'0px'}],{duration:600,delay:100,easing:ease,fill:'both'})
  layers[2].finished.then(()=>{
   if(opening!==sheet)return
   if(route){
    go()
    setTimeout(()=>{if(opening===sheet)resetOpening()},3500)
   }else resetOpening()
  },resetOpening)
  if(route)return
 }
 active=i;pointer.classList.remove('show')
 const [title,type,,heading,body,extra]=projects[i]
 q('article').innerHTML=cover(i)+'<div class="copy"><small>'+title+' / '+type+'</small><h2>'+heading+'</h2><p>'+body+'</p><p>'+extra+'</p></div>'+(i===0?'<img class="detail" src="/seers.png" alt="Full dashboard design">':'')
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
 if(motion){
  const delay=card?1190:0
  dlg.animate([{opacity:0},{opacity:1}],{delay,duration:180,fill:'backwards'})
  dlg.querySelectorAll('article .cover,.copy>*').forEach((el,n)=>{
   el.animate([{opacity:0,transform:n?'translateY(42px)':'translateY(12vh) rotate(2deg)'},{opacity:1,transform:'none'}],{delay:delay+n*65,duration:540,easing:ease,fill:'backwards'})
  })
 }
}
dlg.addEventListener('close',()=>{
 dlg.getAnimations({subtree:true}).forEach(a=>a.cancel())
 resetOpening()
})
q('#close').onclick=()=>dlg.close()
q('#next').onclick=()=>{const g=groups[group];openProject(g[(g.indexOf(active)+1)%g.length])}
draw()
if(location.hash==="#fitnova") location.replace("/work/fitnova")
if(location.hash==="#huion") location.replace("/work/huion")
function sizeHeadline(){
 const mobile=matchMedia('(max-width:680px)').matches
 document.querySelectorAll('.workhero h1 span').forEach((el,j)=>{
 const width=document.documentElement.clientWidth*(mobile?[.84,.78]:[.665,.648])[j]
 el.style.transform='scaleX('+width/el.offsetWidth+')'
 })
}
sizeHeadline();document.fonts.ready.then(sizeHeadline);addEventListener('resize',sizeHeadline)
