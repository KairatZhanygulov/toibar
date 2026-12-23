import {authentication} from './auth.mjs'
import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes,createHash} from 'node:crypto'
import {readFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'

const root=fileURLToPath(new URL('../',import.meta.url))
const types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',jpg:'image/jpeg',svg:'image/svg+xml',webp:'image/webp'}
const files=new Set(['app.js','style.css','mark.svg','envelope.jpg','open.webp','mahabbat.jpg','shanyrak.jpg','orders.js','access.js'])
const token=(n=32)=>randomBytes(n).toString('base64url')
const hash=x=>createHash('sha256').update(x).digest('hex')
const check=(condition,status=400)=>{if(!condition)throw Object.assign(Error(),{status})}
const clean=(s,n,optional=false)=>{
 check(typeof s==='string'&&s.length<=n&&(optional||s.trim()))
 return s.trim()
}
function validate(d){
 check(d&&['kk','ru'].includes(d.lang)&&['Махаббат','Алтын шаңырақ'].includes(d.theme))
 const date=clean(d.date,10),time=clean(d.time,5)
 check(/^\d{4}-\d\d-\d\d$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date)
 check(/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
 return {theme:d.theme,lang:d.lang,event:clean(d.event,40),names:clean(d.names,60),place:clean(d.place,110),message:clean(d.message,280),date,time,music:d.music==='on'?'on':''}
}

export function build({path,origin,sandbox=false,price=1990}){
 const base=new URL(origin)
 check(base.origin===origin&&(!sandbox||['localhost','127.0.0.1'].includes(base.hostname)))
 check(Number.isSafeInteger(price)&&price>0)
 const db=new DatabaseSync(path)
 db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS orders(
 id INTEGER PRIMARY KEY, owner TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, details TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('draft','pending','test')), price INTEGER NOT NULL,
 version INTEGER NOT NULL DEFAULT 1, created INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS orders_owner ON orders(owner);
 CREATE TABLE IF NOT EXISTS replies(
 event INTEGER REFERENCES orders(id) ON DELETE CASCADE, visitor TEXT, name TEXT, guests INTEGER,
 wish TEXT, stamp INTEGER, PRIMARY KEY(event,visitor));`)
 const shell=readFileSync(root+'index.html','utf8').replace('<html lang="ru">','<html lang="ru" data-hosted="yes" data-price="'+price+'">')
 const visible=o=>({id:o.id,version:o.version,status:o.status,price:o.price,details:JSON.parse(o.details),url:o.status==='test'&&sandbox?origin+'/i/'+o.slug:null})
 const authorize=authentication(db,origin,sandbox)
 const buckets=new Map()
 const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('X-Frame-Options','DENY')
  const send=(data,status=200)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
  try{
   const p=new URL(req.url,origin).pathname
   if(req.method==='GET'&&(p==='/'||/^\/i\/[\w-]+$/.test(p)||files.has(p.slice(1)))){
    const file=files.has(p.slice(1))?p.slice(1):'index.html'
    res.setHeader('Content-Type',types[file.split('.').pop()])
    if(file!=='index.html')res.setHeader('Cache-Control','public,max-age=120')
    return res.end(file==='index.html'?shell:readFileSync(root+file))
   }
   check(p.startsWith('/api/'),404)
   const post=req.method==='POST'
   check(post||req.method==='GET',405)
   let input={}
   if(post){
    check(req.headers.origin===origin&&req.headers['content-type']==='application/json',403)
    const key=req.socket.remoteAddress,time=Date.now()
    let bucket=buckets.get(key)
    if(!bucket||time>bucket.until){bucket={count:0,until:time+60000};buckets.set(key,bucket)}
    check(++bucket.count<=90,429)
    let body=''
    req.setEncoding('utf8')
    for await(const chunk of req){body+=chunk;check(body.length<=8000,413)}
    try{input=JSON.parse(body)}catch{check(false)}
    check(input&&typeof input==='object')
   }
   let cookie=req.headers.cookie?.match(/(?:^|;\s*)tb=([\w-]{43})(?:;|$)/)?.[1]
   const knownDevice=!!cookie
   if(!cookie){
    cookie=token()
    res.appendHeader('Set-Cookie','tb='+cookie+'; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax'+(base.protocol==='https:'?'; Secure':''))
   }
   const visitor=hash(cookie)
   const owner=p.startsWith('/api/i/')?visitor:await authorize(req,res,p,input,visitor,send)
   if(!owner)return
   const one=(sql,...args)=>db.prepare(sql).get(...args)
   const run=(sql,...args)=>db.prepare(sql).run(...args)
   if(p==='/api/orders'){
    if(!post)return send({sandbox,orders:db.prepare("SELECT * FROM orders WHERE owner=? AND (status!='test' OR ?) ORDER BY id DESC").all(owner,+sandbox).map(visible)})
    check(knownDevice||owner!==visitor,428)
    const d=validate(input)
    check(one('SELECT count(*) AS n FROM orders WHERE owner=?',owner).n<50,429)
    const {lastInsertRowid}=run("INSERT INTO orders(owner,slug,details,status,price,created) VALUES(?,?,?,'draft',?,?)",owner,token(9),JSON.stringify(d),price,Date.now())
    return send(visible(one('SELECT * FROM orders WHERE id=?',lastInsertRowid)),201)
   }
   const admin=p.match(/^\/api\/orders\/(\d+)(?:\/(save|checkout|simulate|remove))?$/)
   if(admin){
    const o=one('SELECT * FROM orders WHERE id=? AND owner=?',Number(admin[1]),owner)
    check(o&&(o.status!=='test'||sandbox),404)
    if(!post&&!admin[2])return send({...visible(o),sandbox,replies:db.prepare('SELECT name,guests,wish FROM replies WHERE event=? ORDER BY stamp DESC').all(o.id)})
    check(post&&admin[2],405)
    check(o.version===input.version,409)
    switch(admin[2]){
     case 'save':run('UPDATE orders SET details=?,version=version+1 WHERE id=?',JSON.stringify(validate(input.details)),o.id);break
     case 'checkout':
      check(o.status==='draft',409)
      run("UPDATE orders SET status='pending',version=version+1 WHERE id=?",o.id);break
     case 'simulate':
      check(sandbox&&o.status==='pending',403)
      run("UPDATE orders SET status='test',version=version+1 WHERE id=?",o.id);break
     case 'remove':check(o.status!=='test',409);run('DELETE FROM orders WHERE id=?',o.id);return send({ok:true})
    }
    return send(visible(one('SELECT * FROM orders WHERE id=?',o.id)))
   }
   const guest=p.match(/^\/api\/i\/([\w-]+)$/)
   if(guest&&sandbox){
    const o=one("SELECT * FROM orders WHERE slug=? AND status='test'",guest[1])
    check(o,404)
    if(!post)return send({details:JSON.parse(o.details),reply:one('SELECT name,guests,wish FROM replies WHERE event=? AND visitor=?',o.id,owner)})
    check(Number.isInteger(input.guests)&&input.guests>=0&&input.guests<=10)
    run(`INSERT INTO replies VALUES(?,?,?,?,?,?) ON CONFLICT(event,visitor) DO UPDATE SET
      name=excluded.name,guests=excluded.guests,wish=excluded.wish,stamp=excluded.stamp`,
      o.id,owner,clean(input.name,55),input.guests,clean(input.wish??'',300,true),Date.now())
    return send({ok:true})
   }
   check(false,404)
  }catch(e){send({error:e.status||500},e.status||500)}
 })
 server.on('close',()=>db.close())
 return server
}
if(resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const port=Number(process.env.PORT||4190),sandbox=process.env.DEMO==='1'
 const origin=process.env.ORIGIN||'http://127.0.0.1:'+port
 mkdirSync(root+'.runtime',{recursive:true,mode:0o700})
 const path=root+'.runtime/'+(sandbox?'sandbox':'orders')+'.sqlite'
 build({path,origin,sandbox,price:Number(process.env.PRICE_KZT||1990)}).listen(port,'127.0.0.1',()=>console.log(origin))
}
