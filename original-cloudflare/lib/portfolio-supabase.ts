import {env} from 'cloudflare:workers';
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const kinds={letters:'X-Letter-Tree',drawings:'X-Artboard',stickers:'X-Artboard',sprint:'X-Sprint'} as const;
type Kind=keyof typeof kinds;
export async function portfolio(req:Request,kind:Kind){
 try{
  const url=new URL(req.url),action=req.method;
  const params=Object.fromEntries(url.searchParams);
  let data;
  if(action==='POST'){
   const origin=req.headers.get('origin');
   if(req.headers.get(kinds[kind])!=='1'||(origin&&new URL(origin).origin!==url.origin))return json({error:'Invalid origin'},403);
   const max=kind==='stickers'?240000:kind==='drawings'?500000:kind==='letters'?16000:1024;
   if(Number(req.headers.get('content-length'))>max)return json({error:'Too large'},413);
   const raw=await req.text();if(raw.length>max)return json({error:'Too large'},413);
   try{data=JSON.parse(raw)}catch{return json({error:'Invalid data'},400)}
  }
  if(!env.PORTFOLIO_GATEWAY_KEY)return json({error:'Database configuration missing'},503);
  const res=await fetch('https://renmaiianeejmhcrmttk.supabase.co/functions/v1/portfolio-live',{method:'POST',headers:{'Content-Type':'application/json','x-gateway':env.PORTFOLIO_GATEWAY_KEY},body:JSON.stringify({kind,action,params,data,recipient:env.PORTFOLIO_NOTIFICATION_TO||''})});
  if(kind==='stickers'&&action==='GET'&&params.image&&res.ok){
   const result=await res.json() as {legacy:boolean};
   if(!result.legacy)return json({error:'Not found'},404);
   const file=await env.BUCKET?.get('stickers/'+params.image+'.webp');
   if(!file)return json({error:'Not found'},404);
   return new Response(file.body,{headers:{'Content-Type':'image/webp','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
  }
  return new Response(res.body,{status:res.status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
 }catch{return json({error:'Database unavailable'},503)}
}
