(()=>{
 const host=document.querySelector('#tryout')
 if(document.body.classList.contains('fitnova')){
 host.innerHTML='<div class="device"><b>FITNOVA</b><div class="lift">Goblet squat</div><output></output><progress max="3" value="0" aria-label="Sets logged"></progress><button>Log set</button><button disabled>Undo</button></div>'
 let n=0
 const [log,undo]=host.querySelectorAll('button')
 function update(){
  host.querySelector('output').textContent=n===3?'3 of 3 sets complete':('Set '+(n+1)+' of 3 · 10 reps')
  host.querySelector('progress').value=n
  undo.disabled=!n
  log.textContent=n===3?'Restart demo':'Log set '+(n+1)
 }
 log.onclick=()=>{n=(n+1)%4;update()}
 undo.onclick=()=>{n=Math.max(0,n-1);update()}
 update()
 return
 }
 const ca=document.body.classList.contains('ca-management')
 const data=ca?[['Harbour Studio','CL-108 · Q2','Due'],['Harbour Studio Group','CL-180 · Q1','Filed'],['Parkside Design','CL-206 · Q2','Due']]:[['Product Design Intern','Studio North','Interview'],['UX Research Intern','Forma','Submitted']]
 let active=ca?-1:0
 function render(){
 host.innerHTML='<div class="queue"><b>'+(ca?'Compliance · FY 2025–26':'My Applications')+'</b>'+data.map(([name,info,state],i)=>'<button aria-pressed="'+(active===i)+'"><span>'+name+'<em>'+info+'</em></span><strong>'+state+'</strong></button>').join('')+'</div>'
 const buttons=host.querySelectorAll('button')
 buttons.forEach((btn,i)=>btn.onclick=()=>{active=i;render();host.querySelectorAll("button")[i].focus({preventScroll:true})})
 const detail=document.createElement('div')
 detail.className='info'
 detail.setAttribute('aria-live','polite')
 host.append(detail)
 if(active<0){detail.textContent='Select a client to review their filing.';return}
 const [name,info,state]=data[active]
 detail.innerHTML='<small>'+state+'</small><b>'+name+'</b>'+info
 if(ca){
 detail.innerHTML+='<em>Business activity statement</em>'+(state==='Filed'?'<strong>Acknowledgement · BAS-'+info.slice(3,6)+'</strong>':'<button>Mark as filed</button>')+'<button>Close details</button>'
 const actions=detail.querySelectorAll('button')
 if(state!=='Filed')actions[0].onclick=()=>{data[active][2]='Filed';render();host.querySelector('.info button').focus({preventScroll:true})}
 actions[actions.length-1].onclick=()=>{const prev=active;active=-1;render();host.querySelectorAll('button')[prev].focus({preventScroll:true})}
 }else{
 detail.innerHTML+=active?'<em>12 May · Application received</em>Review your submission<br>Portfolio and résumé attached.':'<em>06 May · Applied<br>10 May · Shortlisted<br>14 May · Interview at 11 am</em>Prepare a five-minute walkthrough of one project.'
 }
 }
 render()
})()
