const hosted=document.documentElement.dataset.hosted==='yes'
const localKey='toibar:draft:1'
let editing=null,publicPath=null,activeOrder=null
function setupOrders(){
 Object.assign(words,{
 mine:['Менің шақыруларым','Мои приглашения'],
 wedding:['Үйлену тойы','Свадьба'],saved:['Осы браузерде сақталды · Телефон нөмірінсіз','Сохранено в этом браузере без номера телефона'],
 forget:['Тазарту','Сбросить черновик'],confirm:['Жобаны тазартасыз ба?','Очистить черновик в этом браузере?'],
 save:['Шақыруды сақтау','Сохранить приглашение'],testOnly:['Сынақ режимі · Тек ойдан шығарылған деректерді енгізіңіз','Тестовый режим · Используйте вымышленные данные'],
 draft:['Жоба','Черновик'],pending:['Төлем күтілуде','Ожидает оплаты'],test:['Сынақ жарияланымы','Тестовая публикация'],
 order:['Тапсырыс','Заказ'],newOrder:['Жаңа шақыру','Новое приглашение'],payLater:['Тапсырысты рәсімдеу','Оформить заказ'],
 hold:['Төлем әлі қосылмаған. Ақша алынбайды.','Оплата ещё не подключена. Деньги не списываются.'],
 simulate:['Сынақ үшін жариялау','Опубликовать для теста'],editOrder:['Өңдеу','Редактировать'],refresh:['Жаңарту','Обновить'],
 session:['Кіру үшін логин мен құпиясөзді қолданыңыз.','Для повторного входа используйте логин и пароль.'],
 qty:['Сізбен бірге неше адам келеді? Келмесеңіз, 0 енгізіңіз.','Сколько человек придёт, включая вас? Укажите 0, если не придёте.'],
 wish:['Тілегіңіз (міндетті емес)','Пожелание (по желанию)'],respond:['Жауап беру','Отправить ответ'],
 received:['Рақмет! Жауабыңыз сақталды.','Спасибо! Ответ сохранён. Его можно изменить в этом браузере.'],
 failed:['Сақтау мүмкін болмады. Қайталап көріңіз.','Не удалось выполнить действие. Попробуйте ещё раз.'],
 conflict:['Деректер өзгерді. Кабинетті жаңартыңыз.','Заказ изменён в другой вкладке. Откройте его заново.'],
 people:['Келетін адам саны','Придут, человек'],declines:['Бас тартқан жауаптар','Отказов'],answers:['Жауаптар','Ответов'],
 csv:['Тізімді жүктеу · CSV','Скачать список · CSV'],remove:['Жою','Удалить заказ'],removeAsk:['Тапсырысты жоясыз ба?','Удалить этот заказ безвозвратно?'],
 sample:['Мысал · Жауап жіберілмейді','Образец · Ответ не отправляется']
 })
 words.finish=['Шақыруды тексеріңіз','Проверьте приглашение']
 if(hosted){
  phoneBlock.hidden=true;fields.phone.disabled=true
 }
  words.guide=['Үлгіні таңдаңыз. Деректерді енгізіп, тіркелусіз сақтаңыз. Төлем әлі қосылмаған.','Выберите дизайн, заполните данные и сохраните приглашение без регистрации. Оплата пока отключена.']
 forget.onclick=()=>{
  if(!confirm(t('confirm')))return
  try{localStorage.removeItem(localKey)}catch{}
  beginEditor(undefined,null,true)
 }
}
function farewellText(){return lang==='kk'?'Құрметті ағайын, достар! Сіздерді аяулы қызымыздың ұзату тойына шақырамыз!':'Дорогие родные и друзья! Приглашаем вас на торжественные проводы нашей дочери. Будем рады разделить с вами этот день!'}
function preset(kind){
 const d=defaults()
 fields.event.value=kind?'Қыз ұзату':d.event
 if(kind){
  if(fields.names.value===d.names)fields.names.value='Айгерім'
  fields.message.value=farewellText()
 }else{
  if(fields.names.value==='Айгерім')fields.names.value=d.names
  fields.message.value=d.message
 }
 editor.oninput()
}
function draftExists(){try{return !!localStorage.getItem(localKey)}catch{return false}}
function storeDraft(){
 if(mode!=='edit'||editing)return
 try{
  const d=data();delete d.phone
  localStorage.setItem(localKey,JSON.stringify({...d,lang}))
  saveState.textContent=t('saved')
  mine.hidden=false
 }catch{saveState.textContent=t('failed')}
}
function beginEditor(i,order=null,fresh=false){
 history.replaceState(null,'',location.pathname)
 editing=order
 let d=order?.details
 if(!d&&!fresh&&draftExists()){
  try{d=JSON.parse(localStorage.getItem(localKey))}catch{}
 }
 if(!d||!published.includes(d.theme))d={...defaults(),music:'on'}
 if(d.lang&&d.lang!==lang&&!order){
  const old=lang;lang=d.lang;const src=defaults(),farewell=farewellText();lang=old
  if(d.message===farewell)d.message=farewellText()
  for(const k of ['event','message'])if(d[k]===src[k])d[k]=defaults()[k]
 }
 if(order)lang=d.lang
 for(const k of Object.keys(defaults()))fields[k].value=d[k]||''
 fields.music.checked=d.music==='on'
 if(i!==undefined)fields.theme.selectedIndex=i
 page=0;forget.hidden=!!order;saveState.textContent=''
 show('edit')
 if(i!==undefined)storeDraft()
 else if(!order&&draftExists())saveState.textContent=t('saved')
}
async function api(path,body){
 if(!hosted)return demoRequest(path,body)
 const r=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
 if(r.status===428)throw Error(t('cookies'))
 if(r.status===401){signedIn=null;syncAccess();throw Error(t('expired'))}
 if(!r.ok)throw Error(t(r.status===409?'conflict':'failed'))
 return r.json()
}
async function saveOrder(){
 forward.disabled=true
 try{
  await sessionReady
  const details={...data(),lang};delete details.phone
  const o=editing?await api('orders/'+editing.id+'/save',{details,version:editing.version}):await api('orders',details)
  if(!editing)try{localStorage.removeItem(localKey)}catch{}
  editing=o
  await cabinet(o.id)
 }catch(e){saveState.textContent=e.message}
 finally{forward.disabled=false}
}
function action(label,handler){
 const button=document.createElement('button')
 button.textContent=t(label)
 button.className=['payLater','newOrder','simulate','ready'].includes(label)?'primary':'secondary'
 button.onclick=async()=>{
  button.disabled=true
  try{await handler()}catch(e){alert(e.message)}finally{button.disabled=false}
 }
 ordersView.append(button)
}
function block(tag,value){
 const el=document.createElement(tag)
 el.textContent=value
 ordersView.append(el)
 return el
}
async function cabinet(id){
 openId=id
 history.replaceState(null,'',id?'#order-'+id:'#cabinet')
 show('account');ordersView.replaceChildren()
 block('small',t(hosted?'testOnly':'localNote'))
 try{
  if(!id){
   const list=await api('orders')
   block('h2',t('mine'))
   hasDeviceOrders=!signedIn&&list.orders.length>0
   block('p',signedIn?signedIn+' · '+t('session'):t(hosted?'deviceNote':'demoSession')).className='hint'
   action('newOrder',()=>beginEditor(undefined,null,true))
   if(draftExists())action('resumeDraft',()=>beginEditor())
   if(signedIn)action('logout',logoutAccount)
   if(!list.orders.length)block('p',t('empty'))
   for(const item of list.orders){
    const row=block('button',item.details.names+' · '+item.details.date+' · '+t(item.status)+' →')
    row.className='orderRow';row.onclick=()=>cabinet(item.id)
   }
   if(hosted&&!signedIn){
    block('p',t('optional')).className='hint'
    action('enter',()=>optionalAccount('login'))
    action('register',()=>optionalAccount('register'))
   }
   return
  }
  const o=await api('orders/'+id)
  activeOrder=o
  block('h2',o.details.names)
  block('p',t('packageNote')).className='hint'
  block('p',t('order')+' №'+id+' · '+t(o.status)+'\n'+o.details.theme+' · '+o.details.event+' · '+o.details.date+' · '+o.details.time+'\n'+o.details.place)
  block('h3',o.price.toLocaleString('ru')+' ₸')
  const move=async type=>{
   await api('orders/'+id+'/'+type,{version:o.version})
   await cabinet(type==='remove'?null:id)
  }
  if(!o.url)block('p',t(o.status==='pending'?'pendingNote':'hold')).className='orderNotice'
  if(o.status==='draft')action('payLater',()=>move('checkout'))
  if(o.status==='pending'&&hosted&&o.sandbox)action('simulate',()=>move('simulate'))
  action('editOrder',()=>beginEditor(undefined,o))
  action('preview',()=>{beginEditor(undefined,o);stage(3);preview()})
  action('refresh',()=>cabinet(id))
  if(o.url){
   const a=block('a',o.url+' ↗');a.href=o.url;a.target='_blank';a.rel='noopener'
   action('copy',async()=>{await navigator.clipboard.writeText(o.url);a.textContent=t('copied')+' · '+o.url})
   block('h2',t('answers')+' · '+o.replies.length)
   block('p',t('people')+' · '+o.replies.reduce((s,x)=>s+x.guests,0)+'\n'+t('declines')+' · '+o.replies.filter(x=>!x.guests).length)
   for(const x of o.replies)block('p',x.name+' · '+x.guests+'\n'+x.wish).className='response'
   if(o.replies.length)action('csv',()=>downloadCSV(o))
  }else action('remove',()=>confirm(t('removeAsk'))&&move('remove'))
  block('p',t(signedIn?'session':hosted?'deviceNote':'demoSession')).className='hint'
  action('mine',()=>cabinet())
 }catch(e){block('p',e.message)}
}
function downloadCSV(o){
 const quote=x=>'"'+String(x).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
 const rows=[[t('name'),t('people'),t('wish')],...o.replies.map(x=>[x.name,x.guests,x.wish])]
 const csv=rows.map(r=>r.map(quote).join(';')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}))
 a.download='ToiBar-'+o.id+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
async function loadPublic(){
 publicPath=location.pathname.slice(1)
 try{
  const r=await api(publicPath)
  current=r.details;lang=current.lang
  who.value=r.reply?.name||'';qty.value=r.reply?.guests??1;wish.value=r.reply?.wish||''
  show('external')
  notice.textContent=t('testOnly')
 }catch{home();alert(t('error'))}
}
async function respond(){
 const submit=reply.querySelector('button')
 submit.disabled=true
 try{
  await api(publicPath,{name:who.value,guests:Number(qty.value),wish:wish.value})
  notice.textContent=t('received')
 }catch(e){notice.textContent=e.message}
 finally{submit.disabled=false}
}
