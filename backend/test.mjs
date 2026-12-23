import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from './server.mjs'
const details={theme:'Махаббат',event:'Үйлену тойы',names:'Әлия & Арман',date:'2027-04-05',time:'12:34',place:'Алматы',message:'Келіңіздер!',phone:'70000000000',lang:'kk'}
for(const sandbox of [false,true])test(sandbox?'Guest journey':'Prepayment lock',async t=>{
 const origin='http://127.0.0.1'
 const server=build({origin,path:':memory:',sandbox})
 await new Promise(done=>server.listen(0,'127.0.0.1',done))
 t.after(()=>server.close())
 const base=origin+':'+server.address().port
 function browser(){
  const jar=new Map()
  return async (path,body,status=200,from=origin)=>{
   const r=await fetch(base+'/api/'+path,{method:body?'POST':'GET',headers:{origin:from,'content-type':'application/json',cookie:[...jar.values()].join('; ')},body:JSON.stringify(body)})
   for(const c of r.headers.getSetCookie())jar.set(c.split('=')[0],c.split(';')[0])
   assert.equal(r.status,status,path)
   return r.json()
  }
 }
 const host=browser(),guest=browser()
 await browser()('orders',details,428)
 await host('orders',details,403,'https://example.org')
 const credentials={login:'test_host',password:'test-fixture-only'}
 assert.equal((await host('session')).login,null)
 await host('orders',{...details,date:'2027-02-31'},400)
 const order=await host('orders',{...details,price:1,status:'test'},201)
 assert.equal(order.price,1990);assert.equal(order.status,'draft');assert.equal(order.url,null)
 assert.equal(order.details.phone,undefined)
 await guest('orders/1',undefined,404)
 await guest('orders/1/save',{version:1,details},404)
 await host('orders/1/simulate',{version:1},403)
 await host('orders/1/checkout',{version:1})
 await host('orders/1/checkout',{version:1},409)
 const paid=await host('orders/1/simulate',{version:2},sandbox?200:403)
 if(!sandbox){
  assert.equal((await host('orders')).orders[0].status,'pending')
  assert.deepEqual((await guest('orders')).orders,[])
  const registration=await host('auth/register',{...credentials,linkDevice:true})
  await guest('auth/register',credentials,409)
  const other=browser(),reset=browser()
  await other('auth/login',{...credentials,password:'incorrect-value'},401)
  await other('auth/login',credentials)
  assert.equal((await other('orders/1')).status,'pending')
  assert.equal((await other('orders/1')).url,null)
  const change={...credentials,password:'changed-fixture',code:registration.recovery}
  await reset('auth/reset',change)
  await host('orders/1',undefined,404)
  await other('orders/1',undefined,404)
  await other('auth/reset',change,401)
  await reset('auth/logout',{})
  assert.equal((await reset('session')).login,null)
  await reset('auth/login',credentials,401)
  await reset('auth/login',change)
  assert.equal((await reset('orders')).orders.length,1)
  await guest('orders',details,201)
  await guest('auth/login',change)
  assert.equal((await guest('orders')).orders.length,1)
  await guest('auth/logout',{})
  assert.equal((await guest('orders')).orders[0].id,2)
  await guest('auth/login',{...change,linkDevice:true})
  assert.equal((await reset('orders')).orders.length,2)
  await guest('auth/logout',{})
  assert.deepEqual((await guest('orders')).orders,[])
  return
 }
 const url=new URL(paid.url).pathname.slice(1)
 assert.equal((await guest(url)).details.place,'Алматы')
 const save=await host('orders/1/save',{version:3,details:{...details,place:'Астана'}})
 assert.equal(save.url,paid.url)
 assert.equal((await guest(url)).details.place,'Астана')
 await guest(url,{name:'A',guests:12},400)
 await guest(url,{name:'A',guests:2})
 await guest(url,{name:'A',guests:3})
 const second=browser()
 assert.equal((await second(url)).reply,undefined)
 await second(url,{name:'B',guests:0})
 const result=await host('orders/1')
 assert.equal(result.replies.length,2)
 assert.equal(result.replies.reduce((s,r)=>s+r.guests,0),3)
})
