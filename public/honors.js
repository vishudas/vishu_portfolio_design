;(()=>{
 const list=document.querySelector('#awards')
 const box=document.createElement('div')
 box.className='honor-preview'
 box.setAttribute('aria-hidden','true')
 document.body.append(box)
 const compact=matchMedia('(max-width:700px),(hover:none)')
 let active=null,level=0
 function hide(){
  if(!active)return
  active.row.classList.remove('showArt')
  active.row.setAttribute('aria-expanded','false')
  active.img.classList.remove('visible')
  active=null
 }
 function move(x,y){
  const w=box.offsetWidth,h=box.offsetHeight
  const left=x+w+45<innerWidth?x+26:x-w-26
  const top=Math.max(62,Math.min(innerHeight-h-24,y-h/2))
  if(!box.querySelector(".visible") && ![...box.children].some(el=>Number(getComputedStyle(el).opacity)>.01))box.style.transition="none"
  box.style.transform='translate3d('+Math.max(18,left)+'px,'+top+'px,0)'
 }
 list.querySelectorAll('.honor').forEach((row,i)=>{
  const img=new Image()
  const art=row.dataset.art||String(i+1)
  img.src=({'1':'/skate-branding-award.webp','2':'/skyline-award.webp','3':'/skyline-web-award.webp','4':'/huion-award.webp','5':'/huion-award.webp'})[art]||'/honor-'+art+'.svg'
  img.alt=''
  img.style.setProperty('--lean',i%2?'4deg':'-4deg')
  box.append(img)
  const inline=img.cloneNode()
  inline.className='honor-inline'
  row.append(inline)
  row.tabIndex=0
  row.setAttribute('role','button')
  row.setAttribute('aria-expanded','false')
  function show(x,y){
   if(active?.row===row)return
   hide()
   active={row,img}
   row.classList.add('showArt')
   row.setAttribute('aria-expanded','true')
   if(!compact.matches){
    move(x,y)
    box.getBoundingClientRect()
    box.style.transition=''
    img.style.zIndex=String(++level);img.classList.add("visible")
   }
  }
  function toggle(){
   if(active?.row===row)return hide()
   const rect=row.getBoundingClientRect()
   show(innerWidth*.17,rect.top+rect.height/2)
  }
  row.onpointerenter=e=>{if(!compact.matches&&e.pointerType!=='touch')show(e.clientX,e.clientY)}
  row.onpointermove=e=>{if(active?.row===row&&!compact.matches)move(e.clientX,e.clientY)}
  row.onpointerleave=()=>{if(!compact.matches&&active?.row===row)hide()}
  row.onclick=e=>{if(compact.matches||e.detail===0||e.pointerType==='touch'||!active)toggle()}
  row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}}
  row.onblur=()=>{if(active?.row===row)hide()}
 })
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()})
 document.addEventListener('pointerdown',e=>{if(active&&!active.row.contains(e.target))hide()})
 compact.addEventListener('change',hide)
 new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)hide()}).observe(list)
})()
