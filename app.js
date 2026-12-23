const words={
gallery:['Үлгілер','Шаблоны'],how:['Қалай жұмыс істейді?','Как это работает?'],create:['Шақыру жасау','Создать приглашение'],
tag:['Электронды шақырулар','Электронные приглашения'],
pitch:['Тойыңызға шақыру жасап, жақындарыңызға WhatsApp арқылы жіберіңіз.','Выберите дизайн, добавьте детали торжества и отправьте приглашение в WhatsApp.'],
example:['Үлгіні көру','Смотреть пример'],back:['← Басты бет','← На главную'],design:['Үлгі','Дизайн'],event:['Той түрі','Событие'],names:['Есімдер немесе тақырып','Имена или заголовок'],date:['Күні','Дата'],time:['Уақыты','Время'],place:['Өтетін орны мен мекенжайы','Место и адрес'],message:['Шақыру мәтіні','Текст приглашения'],phone:['Жауап алатын WhatsApp нөмірі','WhatsApp для ответов'],
privacy:['Сілтемесі бар кез келген адам нөміріңізді және той туралы ақпаратты көре алады. Өзгеріс енгізсеңіз, жаңа сілтемені жіберіңіз.','Номер и детали события видны всем, у кого есть ссылка. После изменений отправьте новую ссылку.'],
preview:['Алдын ала көру','Предпросмотр'],link:['Сілтеме жасау','Создать ссылку'],attend:['Келесіз бе?','Вы придёте?'],yes:['Келемін','Приду'],two:['Екеуміз келеміз','Придём вдвоём'],no:['Келе алмаймын','Не смогу прийти'],send:['WhatsApp арқылы жауап беру ↗','Ответить в WhatsApp ↗'],
guide:['1. Үлгіні таңдаңыз.\n2. Той туралы ақпарат пен WhatsApp нөміріңізді енгізіңіз.\n3. Сілтемені қонақтарға жіберіңіз. Жауаптар WhatsApp-қа келеді.','1. Выберите шаблон.\n2. Укажите детали праздника и свой WhatsApp.\n3. Отправьте ссылку гостям. Ответы придут в WhatsApp.'],
ready:['Шақыру дайын!','Приглашение готово!'],copy:['Көшіру','Скопировать'],copied:['Көшірілді ✓','Скопировано ✓'],map:['Картадан көру ↗','На карте ↗'],name:['Аты-жөніңіз','Ваше имя'],invalid:['Нөмірді +7 және 10 цифрмен енгізіңіз','Введите +7 и 10 цифр'],demo:['Бұл үлгі. Жауап жіберілмейді.','Это пример. Ответ не отправляется.'],change:['← Өңдеу','← Редактировать'],local:['Бұл жергілікті сілтеме. Басқа құрылғылар үшін сайтты жариялаңыз.','Локальная ссылка. Для отправки на другие устройства опубликуйте сайт.'],error:['Сілтеме жарамсыз','Повреждённая ссылка'],fallback:['Сілтемені қолмен көшіріңіз','Скопируйте выделенную ссылку вручную']
}
let lang='ru',current,mode='home'
const t=k=>words[k][Number(lang==='ru')]
const defaults=()=>({theme:'Алтын шаңырақ',event:lang==='kk'?'Үйлену тойы':'Свадьба',names:'Арман & Айгерім',date:'2027-08-14',time:'18:00',place:'Алматы, Royal Hall',message:lang==='kk'?'Құрметті ағайын, достар! Сіздерді үйлену тойымыздың қадірлі қонағы болуға шақырамыз!':'Дорогие родные и друзья! Приглашаем вас разделить с нами радость нашего свадебного дня!',phone:''})
const fields=editor.elements
const published=Array.from(fields.theme.options,o=>o.value)
// Previously shared links still need their original artwork.
const designs=[...published,'Қызғалдақ','Ай сәулесі','Жайлау']
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function art(i){
 const flower='<path d="M0 0Q-16 -1 -14 -26L-6 -19L0 -31L6 -19L14 -26Q16 -1 0 0" fill="currentColor"/><path d="M0 -2V-19" stroke="var(--base)"/>'
 return '<svg viewBox="0 0 160 98" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">'+[
 '<path d="M80 92V38M80 86Q77 55 44 50M80 86Q83 55 116 50M80 90Q28 87 18 57Q50 62 80 90M80 90Q132 87 142 57Q110 62 80 90M80 74Q54 55 60 33Q76 51 80 74M80 74Q106 55 100 33Q84 51 80 74" />'+[ '80 38','44 50) rotate(-36','116 50) rotate(36'].map(p=>'<g transform="translate('+p+')">'+flower+'</g>').join(''),
 '<path d="M92 12A36 36 0 1 0 116 69A42 42 0 0 1 92 12Z" fill="currentColor"/><path d="M109 21L113 35L127 39L113 43L109 57L105 43L91 39L105 35Z"/><circle cx="32" cy="30" r="2"/><circle cx="135" cy="62" r="2"/>',
 '<circle cx="80" cy="37" r="22"/><path fill="var(--base)" d="M4 78L46 32L66 55L92 26L155 78Z"/><path d="M28 52L46 44L53 52L57 45M79 41L92 36L105 47L112 43M14 88H146M43 95H117"/>'
 ][i]+'</svg>'
}
Object.assign(words,{
open:['Ашу үшін басыңыз','Нажмите, чтобы открыть'],skip:['Өткізу','Пропустить'],
details:['Той туралы','О торжестве'],where:['Қашан және қайда?','Когда и где?'],
finish:['Қонақтардың жауабы','Ответы гостей'],music:['Ашқанда әуен ойнату','Мелодия при открытии'],
next:['Келесі →','Дальше →'],prev:['← Артқа','← Назад'],left:['Тойға дейін','До торжества'],days:['күн','дн.'],soundOn:['♫ Өшіру','♫ Выключить'],soundOff:['♫ Әуен','♫ Музыка'],
design:['Дизайн таңдаңыз','Выберите дизайн']
})
const pages=Array.from(editor.querySelectorAll('fieldset'))
let page=0,clock,player,tune,delay,closing,run=0
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const bg=['shanyrak.jpg','mahabbat.jpg']
function data(){return Object.fromEntries(new FormData(editor))}
function card(d,full=false){
 const i=Math.max(0,designs.indexOf(d.theme))
 const parts=d.names.trim().split(/\s*&\s*/);const lines=parts.length===2?parts:[d.names]
 const size=Math.min(15,125/Math.max(...lines.map(s=>s.length)))
 const names=lines.map(esc).join('<em>&amp;</em>')
 const date=d.date.split('-').reverse().join(' · ')
 const title='<article class="frame"><div class="paper t'+i+'">'+(i>1?art(i-2):'')+'<small>'+esc(d.event)+'</small><h3 style="font-size:'+Math.max(5,size)+'cqw">'+names+'</h3><b>'+date+'</b></div>'
 if(!full)return title+'</article>'
 return title+'<section class="details"><img src="mark.svg" width="38" alt=""><p>'+esc(d.message)+'</p><div class="weddingCalendar">'+calendar(d.date)+'</div><div id="count"><small>'+t('left')+'</small><time id="counter"></time></div><small class="venue">'+t('venue')+'</small><p>'+date+'　'+esc(d.time)+'<br>'+esc(d.place)+'</p><a target="_blank" rel="noopener" href="https://2gis.kz/search/'+encodeURIComponent(d.place)+'">'+t('map')+' · 2GIS</a></section></article>'
}
function countdown(){
 const ms=Date.parse(current.date+'T'+current.time+':00+05:00')-Date.now()
 const count=document.getElementById('count')
 count.hidden=!(ms>0)
 if(!count.hidden)count.querySelector('time').textContent=Math.floor(ms/86400000)+' '+t('days')+'  '+[3600000,60000,1000].map((n,i)=>String(Math.floor(ms/n)%(i?60:24)).padStart(2,'0')).join(' : ')
}
function choose(i){
 fields.theme.selectedIndex=i
 live.innerHTML=card(data())
 Array.from(choices.children).forEach((el,k)=>el.setAttribute('aria-pressed',k===i))
}
function stage(n){
 const changed=page!==n
 builder.dataset.step=n
 page=n
 pages.forEach((el,k)=>el.hidden=k!==n)
 if(changed&&!reduce.matches)pages[n].animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'})
 progress.textContent='0'+(n+1)+'　/　04'
 previous.textContent=t(n?'prev':'back')
 forward.textContent=t(n===3?(editing?'saveChanges':signedIn?'save':'joinSave'):'next')
 legacyShare.hidden=hosted||n!==3
 saveHint.textContent=t(hosted?'authNote':'localNote')
 if(n!==3)phoneBlock.hidden=true
 if(n===3)summaryBox.textContent=[fields.names.value,fields.date.value+' · '+fields.time.value,fields.place.value,hosted?t('testOnly'):''].join('\n')
}
function render(){
 account.hidden=mode!=='account'
 if(mode==='account')guest.hidden=true
 stopDemo()
 document.documentElement.lang=lang
 document.title='ToiBar — '+t('tag')
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t))
 syncAccess()
 guestFields.hidden=!(mode==='external'&&publicPath)
 reply.elements.answer.hidden=!guestFields.hidden
 reply.querySelector('button').textContent=guestFields.hidden?t('send'):t('respond')
 wish.placeholder=t('wish')
 who.placeholder=t('name')
 tiles.innerHTML=published.map((theme,i)=>'<button onclick="edit('+i+')">'+card({...defaults(),theme})+'<strong>'+theme+' ↗</strong></button>').join('')
 choices.innerHTML=published.map((theme,i)=>'<button type="button" onclick="choose('+i+');storeDraft()">'+(bg[i]?'<img src="'+bg[i]+'" alt="">':'')+theme+'</button>').join('')
 choose(fields.theme.selectedIndex)
 stage(page)
 clearInterval(clock)
 if(current&&!guest.hidden){
 invite.innerHTML=card(current,true)
 returnBtn.textContent=mode==='preview'?t('change'):t('back')
 notice.textContent=mode==='external'?'':t('demo')
 sound.textContent=t(player?'soundOn':'soundOff')
 countdown();clock=setInterval(countdown,1000)
 }
}
function musicStop(){
 clearInterval(tune)
 if(player)player.close()
 player=null;sound.textContent=t('soundOff')
}
function musicStart(){
 if(player||!window.AudioContext)return
 const ac=player=new AudioContext()
 sound.textContent=t('soundOn')
 const notes=[50,57,62,66,69,66,62,57,47,54,59,62,66,62,59,54,43,50,55,59,62,66,64,59,45,52,57,61,64,62,61,57]
 function phrase(){
 notes.forEach((note,i)=>{
 const at=ac.currentTime+.08+i*.48
 const osc=ac.createOscillator(),gain=ac.createGain()
 osc.frequency.value=440*2**((note-69)/12)
 gain.gain.setValueAtTime(0,at)
 gain.gain.linearRampToValueAtTime(i%4===0?.065:.042,at+.06)
 gain.gain.exponentialRampToValueAtTime(.0001,at+2.9)
 osc.connect(gain).connect(ac.destination);osc.start(at);osc.stop(at+3)
 })
 }
 phrase();tune=setInterval(phrase,15360)
}
sound.onclick=()=>player?musicStop():musicStart()
const openingDuration=3100
const motion=reduce.matches?Promise.resolve(null):fetch('open.webp',{priority:'low'}).then(r=>r.ok?r.blob():null).catch(()=>null)
let asset
function resetGate(){
 ++run;clearTimeout(delay);clearTimeout(closing)
 gate.close();gate.className=''
 seal.querySelector('.motion')?.remove()
 if(asset)URL.revokeObjectURL(asset)
 asset=null
}
function reveal(){
 clearTimeout(delay);++run
 gate.classList.add('fade')
 guest.classList.add('unveiled')
 closing=setTimeout(resetGate,reduce.matches?0:900)
}
async function play(){
 if(gate.className)return
 const id=++run
 gate.className='playing'
 if(current.music==="on"){try{musicStart()}catch{musicStop()}}
 if(reduce.matches)return reveal()
 delay=setTimeout(reveal,5600)
 const blob=await motion
 if(id!==run)return
 if(!blob)return reveal()
 const img=new Image()
 img.className='motion';img.alt=''
 img.onload=()=>{if(id===run){clearTimeout(delay);delay=setTimeout(reveal,openingDuration)}}
 img.onerror=()=>{if(id===run)reveal()}
 asset=URL.createObjectURL(blob);img.src=asset;seal.append(img)
}
seal.onclick=play;skip.onclick=resetGate;gate.oncancel=resetGate
function show(m){
 resetGate();musicStop()
 guest.classList.remove('unveiled')
 mode=m;landing.hidden=m!=='home';builder.hidden=m!=='edit';guest.hidden=!landing.hidden||!builder.hidden
 document.querySelector('nav').hidden=landing.hidden
 render();window.scrollTo(0,0)
 if(!guest.hidden)gate.showModal()
}
function home(){history.replaceState(null,'','/');publicPath=null;current=null;show('home')}
function edit(i){beginEditor(i)}
function preview(){current=data();show('preview')}
returnBtn.onclick=()=>mode==='preview'?show('edit'):home()
previous.onclick=()=>page?stage(page-1):home()
editor.oninput=()=>{fields.phone.setCustomValidity('');live.innerHTML=card(data());storeDraft()}
function language(l){
 if(mode==="account"){lang=l;render();cabinet(openId);return}
 const old=defaults(),oldFarewell=farewellText()
 lang=l
 for(const k of ['event','message'])if(fields[k].value===old[k])fields[k].value=defaults()[k]

 fields.phone.setCustomValidity('')
 render()
}
function encode(d){return btoa(Array.from(new TextEncoder().encode(JSON.stringify(d)),n=>String.fromCharCode(n)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')}
editor.onsubmit=async e=>{
 e.preventDefault()
 for(const f of pages[page].querySelectorAll("input,textarea")){if(f.disabled||f===fields.phone)continue;if(!f.value.trim())f.value="";if(!f.reportValidity())return}
 if(page<3){stage(page+1);return}
 const d=data()
 return requestSave()
}
legacyShare.onclick=()=>{
 if(phoneBlock.hidden){phoneBlock.hidden=false;fields.phone.focus();return}
 const d=data()
 d.phone=d.phone.replace(/[() +\-]/g,'').replace(/^8/,'7')
 if(!/^7\d{10}$/.test(d.phone)){fields.phone.setCustomValidity(t('invalid'));fields.phone.reportValidity();return}
 for(const key in d)if(!d[key].trim()){fields[key].value='';fields[key].reportValidity();return}
 urlBox.value=openLink.href=location.href.split('#')[0]+'#i='+encode({...d,lang})
 const local=['localhost','127.0.0.1',''].includes(location.hostname)
 warning.textContent=t(local?'local':'privacy')
 wa.hidden=local
 wa.href='https://wa.me/?text='+encodeURIComponent(d.names+' • '+d.event+'\n'+urlBox.value)
 copy.textContent=t('copy');share.showModal()
}
copy.onclick=async()=>{try{await navigator.clipboard.writeText(urlBox.value);copy.textContent=t('copied')}catch{urlBox.select();warning.textContent=t('fallback')}}
reply.onsubmit=async e=>{
 e.preventDefault()
 if(mode!=='external'){notice.textContent=t('demo');return}
 if(!who.value.trim()){who.value='';who.reportValidity();return}
 if(publicPath)return respond()
 location.href='https://wa.me/'+current.phone+'?text='+encodeURIComponent(current.names+' • '+current.date+'\n'+who.value.trim()+' — '+reply.elements.answer.value)
}
function route(){
 share.close()
 if(location.hash==='#register'){
  history.replaceState(null,'',location.pathname)
  if(signedIn)return cabinet()
  afterAccess=()=>cabinet()
  return drawAccess('register')
 }
 if(hosted&&location.pathname.startsWith('/i/'))return loadPublic()
 if(/^#(cabinet|order-\d+)$/.test(location.hash))return openAccount(Number(location.hash.slice(7))||null)
 if(hosted&&location.hash.startsWith('#i='))return home()
 if(!location.hash.startsWith('#i=')){show('home');if(location.hash==='#templates')templates.scrollIntoView();return}
 try{
 const raw=location.hash.slice(3)
 if(raw.length>6000)throw Error()
 const d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))))
 if(!designs.includes(d.theme)||!Object.keys(defaults()).every(k=>typeof d[k]==='string'&&d[k].length<=280)||!/^7\d{10}$/.test(d.phone)||!/^\d{4}-\d\d-\d\d$/.test(d.date)||!['kk','ru'].includes(d.lang))throw Error()
 current=d;mode='external';language(d.lang);show('external')
 }catch{home();alert(t('error'))}
}
for(const [k,v] of Object.entries(defaults()))fields[k].value=v

Object.assign(words,{
 closeDemo:['Жабу','Закрыть'],replay:['↻ Қайталау','↻ Повторить'],
 pause:['Ⅱ Кідірту','Ⅱ Пауза'],resume:['▷ Жалғастыру','▷ Продолжить'],
 arrival:['Сізді күтеміз','Ждём вас'],venue:['Өтетін орны','Место торжества']
})
let demoRun=0,demoAsset,openingTimer,demoAnim
function stopDemo(){
 ++demoRun
 clearTimeout(openingTimer)
 demoAnim?.cancel()
 demoAnim=null
 if(demoAsset)URL.revokeObjectURL(demoAsset)
 demoAsset=null
 demoSeal.querySelector('.motion')?.remove()
 showcase.className='showcase'
 demoSeal.hidden=false
 demoSeal.disabled=false
 demoSeal.setAttribute('aria-expanded','false')
 device.hidden=demoControls.hidden=true
 demoNext.onclick=null
}
function closeDemo(){
 if(reduce.matches)return stopDemo()
 const id=++demoRun
 clearTimeout(openingTimer)
 if(demoAnim?.playState==="running")demoAnim.pause()
 showcase.classList.add('returning')
 openingTimer=setTimeout(()=>{if(id===demoRun)stopDemo()},460)
}
function calendar(date){
 const day=new Date(date+'T12:00:00')
 const month=day.getMonth(),year=day.getFullYear()
 if(!Number.isFinite(day.getTime()))return ''
 const months=lang==='kk'?'Қаңтар Ақпан Наурыз Сәуір Мамыр Маусым Шілде Тамыз Қыркүйек Қазан Қараша Желтоқсан':'Январь Февраль Март Апрель Май Июнь Июль Август Сентябрь Октябрь Ноябрь Декабрь'
 const offset=(new Date(year,month,1).getDay()+6)%7
 const length=new Date(year,month+1,0).getDate()
 const cells=(lang==='kk'?'Дс Сс Ср Бс Жм Сб Жс':'Пн Вт Ср Чт Пт Сб Вс').split(' ').map(x=>'<b>'+x+'</b>')
 for(let i=0;i<offset;i++)cells.push('<span></span>')
 for(let i=1;i<=length;i++)cells.push(i===day.getDate()?'<strong>'+i+'</strong>':'<span>'+i+'</span>')
 return '<h3>'+months.split(' ')[month]+' '+year+'</h3><div class="dates">'+cells.join('')+'</div>'
}
function startDemo(){
 stopDemo()
 const id=demoRun
 const d={...defaults(),theme:published[1]}
 reel.innerHTML=card(d)+'<div class="demoInfo"><small>✧</small><p>'+esc(d.message)+'</p>'+calendar(d.date)+'<small>'+t('venue')+'</small><p>'+esc(d.place)+'<br>'+d.time+'</p><i>'+t('arrival')+'</i></div>'
 demoSeal.disabled=true
 demoSeal.setAttribute('aria-expanded','true')
 showcase.classList.add('opening')
 function display(){
  if(id!==demoRun||!device.hidden)return
  clearTimeout(openingTimer)
  device.hidden=false
  demoControls.hidden=false
  device.scrollTop=0
  showcase.className='showcase showing'
  const distance=()=>Math.max(0,reel.scrollHeight-device.clientHeight)
  function finish(){
   demoNext.textContent=t('replay')
   demoNext.onclick=()=>{
    if(reduce.matches)return startDemo()
    const id=demoRun
    showcase.classList.add('returning')
    openingTimer=setTimeout(()=>{if(id===demoRun)startDemo()},460)
   }
  }
  if(reduce.matches||!reel.animate){
   device.style.overflowY='auto'
   device.scrollTop=0
   finish()
   return
  }
  device.style.overflowY='hidden'
  const end=distance()
  const ease='cubic-bezier(.24,.1,.34,1)'
  const stops=[[0,0],[.075,0],[.47,.55],[.545,.55],[.94,1],[1,1]]
  demoAnim=reel.animate(stops.map(([offset,fraction])=>({
   offset,transform:'translate3d(0,'+(-end*fraction)+'px,0)',easing:ease
  })),{duration:14500,fill:'forwards'})
  demoAnim.onfinish=()=>{if(id===demoRun)finish()}
  demoNext.textContent=t('pause')
  demoNext.onclick=()=>{
   if(demoAnim.playState==='paused'){demoAnim.play();demoNext.textContent=t('pause')}
   else{demoAnim.pause();demoNext.textContent=t('resume')}
  }
 }
 if(reduce.matches)return display()
 openingTimer=setTimeout(display,5600)
 motion.then(blob=>{
  if(id!==demoRun||!device.hidden)return
  if(!blob)return display()
  const img=new Image()
  img.className='motion';img.alt=''
  img.onload=()=>{
   if(id!==demoRun||!device.hidden)return
   clearTimeout(openingTimer)
   openingTimer=setTimeout(display,openingDuration)
  }
  img.onerror=display
  demoAsset=URL.createObjectURL(blob)
  img.src=demoAsset
  demoSeal.append(img)
 })
}
setupAccess()
setupOrders()
window.onhashchange=route
if(!/^#(register|cabinet|order-\d+)$/.test(location.hash))route()
else show('home')
restoreSession()
