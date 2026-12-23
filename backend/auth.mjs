import {randomBytes, scrypt, timingSafeEqual, createHash} from 'node:crypto'
import {promisify} from 'node:util'
const derive=promisify(scrypt)
const digest=value=>createHash('sha256').update(value).digest('hex')
const random=()=>randomBytes(32).toString('base64url')
const ttl=30*86400
const fail=status=>{throw Object.assign(Error(),{status})}
async function key(password,salt){
 return derive(password,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024})
}
export function authentication(db,origin,sandbox){
 db.exec(`CREATE TABLE IF NOT EXISTS members(
 uid TEXT PRIMARY KEY, login TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, verifier BLOB NOT NULL,
 recovery TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(
 sid TEXT PRIMARY KEY, uid TEXT REFERENCES members(uid) ON DELETE CASCADE, expires INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS sessions_uid ON sessions(uid);`)
 const query=(sql,...args)=>db.prepare(sql).get(...args)
 const run=(sql,...args)=>db.prepare(sql).run(...args)
 const name=sandbox?'tb_demo_sid':'tb_sid'
 const attempts=new Map()
 return async function authorize(req,res,path,input,device,send){
  const session=req.headers.cookie?.split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='))?.slice(name.length+1)
  const sid=digest(session||'')
  const user=query('SELECT m.uid,m.login FROM sessions s JOIN members m ON m.uid=s.uid WHERE sid=? AND expires>?',sid,Date.now())
  const cookie=(value,age)=>res.appendHeader('Set-Cookie',name+'='+value+'; Path=/; Max-Age='+age+'; HttpOnly; SameSite=Lax'+(origin.startsWith('https:')?'; Secure':''))
  if(path==='/api/session'&&req.method==='GET'){
   send({login:user?.login||null,sandbox});return
  }
  if(!path.startsWith('/api/auth/'))return user?.uid||device
  if(req.method!=='POST')fail(405)
  if(path==='/api/auth/logout'){
   run('DELETE FROM sessions WHERE sid=?',sid);cookie('',0);send({ok:true});return
  }
  if(!['/api/auth/register','/api/auth/login','/api/auth/reset'].includes(path))fail(404)
  const login=typeof input.login==='string'?input.login.trim().toLowerCase():''
  if(!/^[a-z0-9_]{3,32}$/.test(login)||typeof input.password!=='string'||input.password.length<10||input.password.length>128)fail(400)
  const now=Date.now()
  for(const [k,v] of attempts)if(v.until<now)attempts.delete(k)
  const k=req.socket.remoteAddress
  const bucket=attempts.get(k)||{until:now+300000,n:0}
  attempts.set(k,bucket)
  if(++bucket.n>20)fail(429)
  const existing=query('SELECT * FROM members WHERE login=?',login)
  const isLogin=path.endsWith('/login'),isReset=path.endsWith('/reset')
  const salt=isLogin&&existing?existing.salt:random()
  const verifier=await key(input.password,salt)
  const recovery=isLogin?undefined:random()
  const uid=existing?.uid||random()
  if(isLogin){
   if(!existing||!timingSafeEqual(existing.verifier,verifier))fail(401)
  }else if(isReset){
   if(!existing||typeof input.code!=='string'||existing.recovery!==digest(input.code.trim()))fail(401)
  }else if(existing)fail(409)
  const fresh=random()
  db.exec('BEGIN IMMEDIATE')
  try{
   if(isReset){
    if(!run('UPDATE members SET salt=?, verifier=?, recovery=? WHERE uid=? AND recovery=?',salt,verifier,digest(recovery),uid,existing.recovery).changes)fail(401)
    run('DELETE FROM sessions WHERE uid=?',uid)
   }else if(!isLogin){
    if(!run('INSERT OR IGNORE INTO members VALUES (?,?,?,?,?)',uid,login,salt,verifier,digest(recovery)).changes)fail(409)
   }else if(!query('SELECT uid FROM members WHERE uid=? AND salt=?',uid,salt))fail(401)
   if(!isReset&&input.linkDevice===true)run('UPDATE orders SET owner=? WHERE owner=?',uid,device)
   run('DELETE FROM sessions WHERE sid=? OR expires<=?',sid,Date.now())
   run('INSERT INTO sessions VALUES(?,?,?)',digest(fresh),uid,Date.now()+ttl*1000)
   db.exec('COMMIT')
  }catch(e){db.exec('ROLLBACK');throw e}
  cookie(fresh,ttl)
  send({login,recovery})
 }
}
