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
  let cookie=''
  return async (path,body,status=200,from=origin)=>{
   const r=await fetch(base+'/api/'+path,{method:body?'POST':'GET',headers:{origin:from,'content-type':'application/json',cookie},body:JSON.stringify(body)})
   cookie=r.headers.get('set-cookie')?.split(';')[0]||cookie
   assert.equal(r.status,status,path)
   return r.json()
  }
 }
 const host=browser(),guest=browser()
 await host('orders',details,403,'https://example.org')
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
 if(!sandbox)return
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
