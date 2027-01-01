/* Case study typography: scroll-scrubbed words converge into their reading positions. */
(()=>{
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const blocks=[];
 const clamp=x=>Math.min(1,Math.max(0,x));
 const ease=x=>1-Math.pow(1-x,2.4);
 const targets=document.querySelectorAll('main section h2:not([data-static-heading]), main section p');
 for(const element of targets){
  if(!element.textContent.trim())continue;
  // Keep inline markup/link semantics; only wrap actual text nodes.
  const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
  const texts=[];
  while(walker.nextNode())texts.push(walker.currentNode);
  const spans=[];
  for(const node of texts){
   if(!node.textContent.trim())continue;
   const frag=document.createDocumentFragment();
   for(const token of node.textContent.split(/(\s+)/)){
    if(!token.trim()){frag.append(document.createTextNode(token));continue;}
    const word=document.createElement('span');
    word.className='case-reveal-word';word.textContent=token;
    frag.append(word);spans.push(word);
   }
   node.replaceWith(frag);
  }
  element.classList.add('case-reveal-text');
  blocks.push({element,spans,lines:[],last:null});
 }
 let frame=0, needsLayout=true;
 function layout(){
  for(const block of blocks){
   const rows=new Map();
   for(const word of block.spans){
    const y=word.offsetTop;
    if(!rows.has(y))rows.set(y,[]);
    rows.get(y).push(word);
   }
   const max=Math.min(innerWidth<760?46:155,Math.max(30,block.element.clientWidth*.26));
   block.lines=[...rows.entries()].map(([y,words],row)=>({y,words:words.map((word,i)=>{
    const position=words.length===1?0:i/(words.length-1)*2-1;
    const stagger=(i/Math.max(1,words.length-1))*.16;
    return {word,x:position*max+(row%2?-.13:.13)*max,stagger};
   })}));
   block.last=null;
  }
  needsLayout=false;
 }
 function paint(){
  frame=0;
  if(needsLayout)layout();
  const h=innerHeight;
  const rects=blocks.map(b=>b.element.getBoundingClientRect());
  blocks.forEach((b,i)=>{
   const rect=rects[i];
   // Avoid touching distant sections during each scroll frame.
   const settled=motion.matches||rect.bottom<h*.48;
   const pending=!motion.matches&&rect.top>h*1.1;
   const state=settled?'settled':pending?'pending':null;
   if(state&&b.last===state)return;
   b.last=state;
   for(const line of b.lines){
    const raw=settled?1:pending?0:clamp((h*.99-(rect.top+line.y))/(h*.43));
    for(const item of line.words){
     const p=ease(clamp((raw-item.stagger)/(1-item.stagger)));
     if(p===item.progress)continue;
     item.progress=p;
     item.word.style.setProperty('--case-x',`${(item.x*(1-p)).toFixed(2)}px`);
     item.word.style.setProperty('--case-y',`${(12*(1-p)).toFixed(2)}px`);
     item.word.style.setProperty('--case-alpha',`${(.13+.87*p).toFixed(3)}`);
    }
   }
  });
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint);}
 function resize(){needsLayout=true;queue();}
 addEventListener('scroll',queue,{passive:true});
 addEventListener('resize',resize,{passive:true});
 motion.addEventListener('change',resize);
 document.fonts?.ready.then(resize);
 paint();
})();
;(()=>{
 const back=document.querySelector('.back-work');
 if(!back)return;
 back.addEventListener('pointerenter',e=>{
  const box=back.getBoundingClientRect();
  back.style.setProperty('--x',e.clientX-box.left+'px');
  back.style.setProperty('--y',e.clientY-box.top+'px');
 });
})();
