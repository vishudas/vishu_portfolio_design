const live = 'https://vishu-das-scroll-reveal-preview.blackduet32.chatgpt.site'
const rules = new Map([
  ['letters',['x-letter-tree',16000]], ['sprint',['x-sprint',1024]],
  ['drawings',['x-artboard',500000]], ['stickers',['x-artboard',240000]]
])

export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  function fail(status,error) {
    res.setHeader('Content-Type','application/json')
    res.writeHead(status)
    res.end(JSON.stringify({error}))
  }
  try {
    const u=new URL(req.url,'http://localhost')
    const kind=u.pathname.split('/')[2]
    if(!rules.has(kind)) return fail(404,'Unknown endpoint')
    const [marker,max]=rules.get(kind)
    const action=req.method
    if(!['GET','POST'].includes(action)) return fail(405,'Method unavailable')
    const headers={'Content-Type':'application/json'}
    let body
    if(action==='POST'){
      if(req.headers[marker]!=='1'||(req.headers.origin && new URL(req.headers.origin).host!==req.headers.host))
        return fail(403,'Invalid origin')
      if(Number(req.headers['content-length'])>max) return fail(413,'Too large')
      headers[marker]='1'
      const parsed=req.body
      if(parsed!==undefined) body=typeof parsed==='string'?parsed:JSON.stringify(parsed)
      else {
        const chunks=[]
        let size=0
        for await(const chunk of req){
          size+=chunk.length
          if(size>max) return fail(413,'Too large')
          chunks.push(chunk)
        }
        body=Buffer.concat(chunks).toString()
      }
      if(Buffer.byteLength(body)>max) return fail(413,'Too large')
      try{JSON.parse(body)}catch{return fail(400,'Invalid JSON')}
    }
    const options={redirect:'error',signal:AbortSignal.timeout(20000)}
    const key=process.env.PORTFOLIO_GATEWAY_KEY
    const image=kind==='stickers' && action==='GET' && u.searchParams.has('image')
    let result
    if(key && !image){
      const endpoint=process.env.PORTFOLIO_FUNCTION_URL||'https://renmaiianeejmhcrmttk.supabase.co/functions/v1/portfolio-live'
      result=await fetch(endpoint,{...options,method:'POST',headers:{...headers,'x-gateway':key},
        body:JSON.stringify({kind,action,params:Object.fromEntries(u.searchParams),
          data:body?JSON.parse(body):undefined,recipient:process.env.PORTFOLIO_NOTIFICATION_TO||''})})
    } else {
      // The original site's public API also serves legacy R2 sticker images.
      result=await fetch(live+'/api/'+kind+u.search,{...options,method:action,headers,body})
    }
    const type=result.headers.get('content-type')||''
    if(!type.startsWith('application/json')&&!(image&&type.startsWith('image/webp')))
      return fail(502,'Portfolio backend unavailable')
    res.setHeader('Content-Type',type)
    res.writeHead(result.status)
    res.end(Buffer.from(await result.arrayBuffer()))
  } catch {fail(503,'Could not reach portfolio backend')}
}
