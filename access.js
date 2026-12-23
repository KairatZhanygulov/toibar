let hasDeviceOrders=false
let signedIn=null,openId=null,authMode='login',afterAccess=null
const previewKey='toibar:preview-orders:1'
const testPrice=Number(document.documentElement.dataset.price||1990)
function setupAccess(){
 const priceLabel=testPrice.toLocaleString('ru')+' ₸'
 Object.assign(words,{
 enter:['Кіру','Войти'],register:['Тіркелу','Регистрация'],login:['Логин · 3–32 латын әрпі, сан немесе _','Логин · 3–32 латинские буквы, цифры или _'],
 password:['Құпиясөз · кемінде 10 таңба','Пароль · от 10 символов'],repeat:['Құпиясөзді қайталаңыз','Повторите пароль'],
 lost:['Құпиясөзді ұмыттыңыз ба?','Забыли пароль?'],reset:['Құпиясөзді өзгерту','Восстановить доступ'],code:['Қалпына келтіру коды','Код восстановления'],
 done:['Кодты сақтадым','Я сохранил код'],logout:['Шығу','Выйти'],different:['Құпиясөздер сәйкес емес','Пароли не совпадают'],
 authNote:['Шақыруды сақтап, кейін өзгертуге болады.','Сохраните приглашение в кабинете. Его можно будет изменить перед оплатой.'],
 localNote:['Демо · Деректер тек осы браузерде қалады.','Демо · Заказы сохраняются только в этом браузере.'],
 demoSession:['Басқа құрылғыға көшірілмейді.','Демо доступно в этом браузере без пароля. Очистка данных сайта удалит заказы.'],
 deviceNote:['Шақырулар осы браузерде қолжетімді. Сайт деректерін тазаласаңыз, оларға кіре алмайсыз.','Приглашения доступны в этом браузере. Если очистить данные сайта, доступ к ним пропадёт.'],
 cookies:['Cookie файлдарын қосып, қайта сақтаңыз.','Разрешите cookie для этого сайта и сохраните приглашение ещё раз.'],
 deviceSave:['Тіркелу қажет емес. Шақыруды осы браузердегі «Менің шақыруларым» бөлімінен табасыз.','Без регистрации. Приглашение появится в разделе «Мои приглашения» в этом браузере.'],
 linkDevice:['Осы браузердегі барлық сақталған шақыруларды аккаунтқа көшіру','Перенести все сохранённые приглашения из этого браузера в аккаунт'],
 optional:['Басқа құрылғыдан ашқыңыз келе ме?','Хотите открыть приглашения на другом устройстве?'],
 authInfo:['Телефон нөмірі қажет емес. Логин мен құпиясөзді сақтаңыз.','Телефон не нужен. Запомните логин и пароль для повторного входа.'],
 recoveryInfo:['Кодты сақтаңыз. Ол бір рет көрсетіледі. Ешкімге жібермеңіз.','Сохраните код в менеджере паролей. Он показывается один раз и нужен для смены забытого пароля. Никому его не отправляйте.'],
 resetInfo:['Тіркелгенде берілген кодты және жаңа құпиясөзді енгізіңіз.','Введите логин, сохранённый код и новый пароль. Старый код и все открытые сеансы перестанут действовать.'],
 taken:['Логин бос емес','Этот логин уже занят'],denied:['Деректерді тексеріңіз','Проверьте логин, пароль или код'],expired:['Қайта кіріңіз','Войдите снова'],slow:['Кейінірек қайталаңыз','Слишком много попыток. Попробуйте через 5 минут.'],

 saveChanges:['Өзгерістерді сақтау','Сохранить изменения'],resumeDraft:['Жобаны жалғастыру','Продолжить черновик'],empty:['Әзірге шақыру жоқ.','Здесь появятся ваши приглашения.'],
 free:['WhatsApp сілтемесі · тегін демо','Ссылка с ответами в WhatsApp · бесплатное демо'],
 priceLabel:['Сынақ бағасы · '+priceLabel,'Тестовая цена · '+priceLabel],
 offer:['Бір тойға бір шақыру','Одно приглашение на весь той'],
 first:['Дизайнды таңдап, мәліметтерді енгізіңіз.','Выберите дизайн и заполните детали торжества.'],
 second:['Шақыруды тексеріп, тіркелусіз сақтаңыз.','Проверьте приглашение и сохраните без регистрации.'],
 third:['Тапсырысты тексеріңіз. Төлем әзірге өшірулі.','Проверьте заказ перед оплатой. Сейчас списания отключены.'],
 pendingNote:['Тапсырыс сақталды. Төлем қосылған жоқ. Қонақ сілтемесі әлі берілмейді.','Заказ сохранён. Kaspi пока не подключён. Списаний нет, гостевая ссылка ещё не активна.'],
 packageNote:['Бір той · Бір реттік төлем · Сынақ бағасы','Одно торжество · Разовый платёж · Тестовая цена']
 })
 access.onclose=()=>{authForm.reset();backup.value='';afterAccess=null}
 authForm.onsubmit=authenticate
 copyBackup.onclick=async()=>{try{await navigator.clipboard.writeText(backup.value);copyBackup.textContent=t('copied')}catch{backup.select();copyBackup.textContent=t('fallback')}}
 continueAuth.onclick=finishAccess
 lost.onclick=()=>drawAccess('reset')
}
function syncAccess(){
 mine.hidden=false
 mine.textContent=t('mine')
}
async function restoreSession(){
 try{
  if(hosted)signedIn=(await api('session')).login
  syncAccess()
  if(mode==='edit')stage(page)
  if(location.hash==='#register'||location.hash==='#cabinet'||/^#order-\d+$/.test(location.hash))route()
 }catch{syncAccess()}
}
function openAccount(id=null){return cabinet(id)}
function optionalAccount(kind){
 afterAccess=()=>cabinet()
 drawAccess(kind)
}
function drawAccess(kind){
 authMode=kind
 authForm.reset()
 authError.textContent=''
 authLinks.hidden=!hosted
 recoveryPanel.hidden=true
 authForm.hidden=false
 const isNew=kind!=='login',reset=kind==='reset'
 for(const row of authForm.querySelectorAll('label'))row.hidden=!hosted
 codeLine.hidden=!hosted||!reset
 repeatLine.hidden=!hosted||!isNew
 linkLine.hidden=reset||!hasDeviceOrders
 for(const el of authForm.querySelectorAll('input')){
  el.disabled=el.closest('label').hidden
  el.required=!el.disabled&&el.type!=='checkbox'
 }
 authForm.elements.password.autocomplete=isNew?'new-password':'current-password'
 passLabel.textContent=t('password')
 accessHeading.textContent=t(reset?'reset':isNew?'register':'enter')
 authIntro.textContent=t(reset?'resetInfo':'authInfo')
 authGo.textContent=accessHeading.textContent
 switchAuth.textContent=t(isNew?'enter':'register')
 switchAuth.onclick=()=>drawAccess(isNew?'login':'register')
 lost.hidden=isNew
 if(!access.open)access.showModal()
}
function finishAccess(){
 const next=afterAccess
 access.close();syncAccess()
 if(next)next()
}
async function authenticate(e){
 e.preventDefault()
 if(!hosted)return
 const {login,password,repeat,code}=authForm.elements
 if(authMode!=='login'&&password.value!==repeat.value){authError.textContent=t('different');return}
 authGo.disabled=true;authLinks.hidden=true
 try{
  const r=await fetch('/api/auth/'+authMode,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({login:login.value,password:password.value,code:code.value,linkDevice:!linkLine.hidden&&authForm.elements.linkDevice.checked})})
  if(!r.ok)throw Error(t(({409:'taken',401:'denied',429:'slow',400:'denied'})[r.status]||'failed'))
  const result=await r.json()
  signedIn=result.login;authForm.reset();syncAccess()
  if(!result.recovery)return finishAccess()
  authForm.hidden=true
  recoveryPanel.hidden=false
  accessHeading.textContent=t('code')
  authIntro.textContent=t('recoveryInfo')
  backup.value=result.recovery
  if(!access.open)access.showModal()
 }catch(e){authError.textContent=e.message;authLinks.hidden=false}
 finally{authGo.disabled=false}
}
async function logoutAccount(){
 await api('auth/logout',{})
 signedIn=null;editing=null;activeOrder=null;openId=null
 ordersView.replaceChildren()
 editor.reset()
 home()
}
// Static preview deliberately accepts no credentials and cannot activate an order.
function demoRequest(path,body){
 const items=JSON.parse(localStorage.getItem(previewKey)||'[]')
 const [,id,method]=path.split('/')
 if(!id&&!body)return {orders:items}
 let order=items.find(x=>x.id===Number(id))
 if(!id){
  order={id:Date.now(),version:1,details:body,price:testPrice,status:'draft',replies:[]}
  items.unshift(order)
 }else if(!order)throw Error(t('failed'))
 else if(!body)return order
 else{
  if(order.version!==body.version)throw Error(t('conflict'))
  if(method==='save')order.details=body.details
  else if(method==='checkout'&&order.status==='draft')order.status='pending'
  else if(method==='remove')items.splice(items.indexOf(order),1)
  else throw Error(t('failed'))
  order.version++
 }
 localStorage.setItem(previewKey,JSON.stringify(items))
 return order
}
