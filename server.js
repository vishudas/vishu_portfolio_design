import http from 'node:http'
import {createReadStream,existsSync} from 'node:fs'
import {stat} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import api from './api/[kind].js'

const root=fileURLToPath(new URL('./public/',import.meta.url))
if(existsSync('.env.local')) process.loadEnvFile('.env.local')
const types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',svg:'image/svg+xml',webp:'image/webp',png:'image/png',gif:'image/gif',jpg:'image/jpeg',jpeg:'image/jpeg',mp4:'video/mp4',ttf:'font/ttf',woff2:'font/woff2',txt:'text/plain'}
const server=http.createServer(async(req,res)=>{
  try{
    if(!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host))return res.writeHead(403).end()
    const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    if(name.startsWith('/api/'))return await api(req,res)
    let file=path.resolve(root,'.'+name)
    if(file!==path.resolve(root)&&!file.startsWith(root))throw Error()
    if((await stat(file)).isDirectory())file=path.join(file,'index.html')
    const {size}=await stat(file)
    res.setHeader('Content-Type',types[path.extname(file).slice(1)]||'application/octet-stream')
    res.setHeader('Cache-Control','no-cache')
    res.setHeader('Accept-Ranges','bytes')
    const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
    const start=range?Number(range[1]):0,end=range?.[2]?Math.min(size-1,Number(range[2])):size-1
    if(range&&start>end)return res.writeHead(416).end()
    if(range)res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`)
    res.writeHead(range?206:200,{'Content-Length':end-start+1})
    if(req.method==='HEAD'||!size)return res.end()
    createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res)
  }catch{res.writeHead(404).end('Page not found')}
})
let port=Number(process.env.PORT||3000)
function start(){server.listen(port,'127.0.0.1')}
server.on('error',e=>{if(e.code==='EADDRINUSE'&&port<65535){port++;start()}else throw e})
server.once('listening',()=>{
  const url='http://127.0.0.1:'+server.address().port
  console.log('Vishu Portfolio  '+url+'\nSubmissions use the live backend. Ctrl+C to stop.')
  if(process.platform==='win32'&&process.argv.includes('--open'))spawn('explorer.exe',[url])
})
start()
