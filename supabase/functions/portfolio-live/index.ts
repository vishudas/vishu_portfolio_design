const DIGEST = Deno.env.get("GATEWAY_SHA256") || "";
const url=Deno.env.get("SUPABASE_URL")!, key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const json=(v:unknown,status=200)=>Response.json(v,{status,headers:{"Cache-Control":"no-store"}});
const bad=(msg:string,status=400)=>{throw new Response(JSON.stringify({error:msg}),{status,headers:{"Content-Type":"application/json"}})};
async function db(path:string,method="GET",body?:unknown,prefer="return=representation"){
 const r=await fetch(url+"/rest/v1/"+path,{method,headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json",Prefer:prefer},body:body===undefined?undefined:JSON.stringify(body)});
 if(!r.ok){console.error("DB operation failed",r.status);bad("Database unavailable",503)}
 const raw=await r.text();return {data:raw?JSON.parse(raw):null,total:Number(r.headers.get("content-range")?.split("/")[1]||0)};
}
const enc=encodeURIComponent,uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const num=(v:any,min:number,max:number)=>typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=max;
const number=(v:any,min:number,max:number)=>num(v,min,max)&&Number.isInteger(v);
function notify(table:string,row:any,kind:string,name:string,recipient:string,detail=""){
 if(!recipient||!/^\S+@\S+\.\S+$/.test(recipient))return;
 const secret=(Deno.env.get("RESEND_API_KEY")||Deno.env.get("Resend_API_Key")||"").trim(); if(!secret){console.warn("Notification unavailable: no provider key");return}
 const task=(async()=>{try{
  const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+secret,"Content-Type":"application/json","Idempotency-Key":"portfolio-"+table+"-"+row.id},body:JSON.stringify({from:"Vishu Portfolio <onboarding@resend.dev>",to:[recipient],subject:"Portfolio: "+kind,text:"Activity: "+kind+"\nVisitor: "+name+"\n"+detail+"\nTime: "+(row.created_at||new Date().toISOString())+"\nRecord ID: "+row.id+"\nReview or remove content: https://supabase.com/dashboard/project/" + new URL(url).hostname.split(".")[0] + "/editor"})});
  if(r.ok)await db(table+"?id=eq."+enc(row.id),"PATCH",{notified:true},"return=minimal");else console.warn("Notification provider rejected delivery",r.status);
 }catch{console.warn("Notification delivery failed")}})();
 EdgeRuntime.waitUntil(task);
}
function photo(r:any){const p=r.position||{};return {id:r.id,photo:{page:Number(p.page||0),x:Number(p.x??50),y:Number(p.y??50),ratio:Number(p.ratio??1),url:typeof r.image==="string"&&/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(r.image)?r.image:r.asset_path==="/api/stickers?image="+r.id?r.asset_path:""}}}
async function ranked(offset:number,player?:string){
 const {data}=await db("portfolio_distances?select=id,name,distance,created_at&order=distance.desc,created_at.asc,id.asc&limit=50");
 let rank=0,prev=-1;const rows=data.map((r:any,i:number)=>{if(r.distance!==prev){rank=i+1;prev=r.distance}return {id:r.id,name:r.name,distance:r.distance,place:rank}});
 let mine=player?rows.find((r:any)=>r.id===player)||null:null;
 if(player&&!mine){const {data}=await db("portfolio_distances?id=eq."+enc(player)+"&select=id,name,distance");if(data.length)mine={...data[0],place:null}}
 return json({rows:rows.slice(offset,offset+10),more:rows.length>offset+10,mine})
}
Deno.serve(async(req)=>{
 try{
  if(req.method!=="POST")return json({error:"Not found"},404);
  const secret=req.headers.get("x-gateway")||"";
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(secret))),x=>x.toString(16).padStart(2,"0")).join("");
  if(!secret||hash!==DIGEST)return json({error:"Forbidden"},403);
  const raw=await req.text();if(raw.length>550000)return json({error:"Too large"},413);
  const {kind,action,params={},data,recipient=""}=JSON.parse(raw);
  if(kind==="letters"){
   if(action==="GET"){const p=Number(params.page||0);if(!number(p,0,10000))bad("Invalid page");const r=await db("letters?select=seq,visitor_name,message,created_at&order=seq.desc&limit=8&offset="+p*8,"GET",undefined,"count=exact");return json({notes:r.data.map((x:any)=>({id:x.seq,author:x.visitor_name,message:x.message,created:x.created_at})),total:r.total,manage:false})}
   if(action==="POST"){const message=typeof data?.message==="string"?data.message.trim():"",name=typeof data?.author==="string"?data.author.trim().slice(0,80)||"Anonymous":"Anonymous";if(!message||message.length>2000)bad("Letter must be 1–2000 characters");const {data:r}=await db("letters","POST",{message,visitor_name:name});notify("letters",r[0],"New letter",name,recipient);return json({id:r[0].seq},201)}
  }
  if(kind==="drawings"){
   if(action==="GET"){const b=Number(params.before||0);if(!number(b,0,Number.MAX_SAFE_INTEGER))bad("Invalid cursor");const {data:r}=await db("drawings?select=seq,layers&order=seq.desc&limit=11"+(b?"&seq=lt."+b:""));return json(r.map((x:any)=>({id:x.seq,layers:x.layers})))}
   if(action==="POST"){if(!Array.isArray(data)||!data.length||data.length>250)bad("Invalid drawing");const layers=data.map((o:any)=>{if(!o||!["Sketch","Line","Rectangle","Ellipse","Triangle","Text","Star"].includes(o.kind)||!num(o.x,-10000,10000)||!num(o.y,-10000,10000)||!num(Number(o.size),.1,3)||!num(Number(o.weight),1,32)||!/^#[0-9a-f]{6}$/i.test(o.ink)||!/^#[0-9a-f]{6}$/i.test(o.paint)||typeof o.d!=="string"||o.d.length>100000||!/^[MmLlHhVvCcSsQqTtAaZzEe0-9. ,+\-]*$/.test(o.d))bad("Invalid drawing layer");return {kind:o.kind,x:o.x,y:o.y,size:Number(o.size),weight:Number(o.weight),ink:o.ink,paint:o.paint,filled:!!o.filled,closed:!!o.closed,words:typeof o.words==="string"?o.words.slice(0,80):"",d:o.d}});const {data:r}=await db("drawings","POST",{layers});notify("drawings",r[0],"New drawing","Anonymous",recipient);return json({id:r[0].seq},201)}
  }
  if(kind==="stickers"){
   if(action==="GET"){
    if(params.image){if(!uuid.test(params.image))bad("Invalid sticker");const {data:r}=await db("stickers?id=eq."+enc(params.image)+"&select=id,asset_path");return json({legacy:r[0]?.asset_path==="/api/stickers?image="+params.image})}
    const p=Number(params.page||0);if(!number(p,0,199))bad("Invalid page");
    const filter=p===0?"or=(position->>page.is.null,position->>page.eq.0)":"position->>page=eq."+p;
    const [r,pages]=await Promise.all([db("stickers?select=id,position,image,asset_path&"+filter+"&order=created_at.asc,id.asc&limit=40"),db("stickers?select=position&limit=8000")]);
    return json({rows:r.data.map(photo).filter((x:any)=>x.photo.url),maxPage:pages.data.reduce((max:number,x:any)=>Math.max(max,Math.min(199,Number(x.position?.page)||0)),0)})
   }
   if(action==="POST"){
    if(!data||!uuid.test(data.id)||!number(data.page,0,199)||!num(data.x,0,100)||!num(data.y,0,100)||!num(data.ratio,1/420,420)||typeof data.url!=="string"||data.url.length>239000||!/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(data.url))bad("Invalid sticker");
    const bytes=atob(data.url.split(",")[1]);if(bytes.slice(0,4)!=="RIFF"||bytes.slice(8,12)!=="WEBP")bad("Invalid WebP");
    const {data:existing}=await db("stickers?id=eq."+enc(data.id)+"&select=id,position,image,asset_path");if(existing.length)return json(photo(existing[0]));
    const p=data.page,filter=p===0?"or=(position->>page.is.null,position->>page.eq.0)":"position->>page=eq."+p;
    const count=await db("stickers?select=id&"+filter+"&limit=40");if(count.data.length>=40)bad("Board full",409);
    const {data:r}=await db("stickers","POST",{id:data.id,position:{page:p,x:data.x,y:data.y,ratio:data.ratio},image:data.url});notify("stickers",r[0],"New sticker","Anonymous",recipient,"Board: "+(p+1));return json(photo(r[0]),201)
   }
  }
  if(kind==="sprint"){
   const offset=Number(params.offset||0);if(!number(offset,0,50))bad("Invalid offset");
   if(action==="GET")return await ranked(offset);
   if(action==="POST"){
    const name=typeof data?.name==="string"?data.name.trim().normalize("NFC"):"",token=data?.token,d=data?.distance,e=data?.elapsed;
    if(!name||name.length>18||!/[\p{L}\p{N}]/u.test(name)||/[\p{Cc}\p{Cf}]/u.test(name)||!uuid.test(token)||!number(d,0,1000000)||!number(e,0,86400)||d>17*e+2)bad("Invalid run");
    const player=name.replace(/[A-Z]/g,c=>c.toLowerCase());const r=await db("rpc/portfolio_record_distance","POST",{p_id:token,p_key:player,p_name:name,p_distance:d,p_elapsed:e});
    if(r.data===true)notify("portfolio_game_runs",{id:token},"Game completed",name,recipient,"Distance: "+d+" m");return await ranked(offset,player)
   }
  }
  return json({error:"Not found"},404)
 }catch(e){if(e instanceof Response)return e;console.error("Portfolio operation failed");return json({error:"Request failed"},503)}
});