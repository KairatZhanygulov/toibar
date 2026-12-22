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
let lang='kk',current,mode='home'
const t=k=>words[k][Number(lang==='ru')]
const defaults=()=>({theme:'Қызғалдақ',event:lang==='kk'?'Үйлену тойы':'Свадьба',names:'Арман & Айгерім',date:'2027-08-14',time:'18:00',place:'Алматы, Royal Hall',message:lang==='kk'?'Құрметті ағайын, достар! Сіздерді үйлену тойымыздың қадірлі қонағы болуға шақырамыз!':'Дорогие родные и друзья! Приглашаем вас разделить с нами радость нашего свадебного дня!',phone:''})
const fields=editor.elements
const designs=Array.from(fields.theme.options,o=>o.value)
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function art(i){
 const flower='<path d="M0 0Q-16 -1 -14 -26L-6 -19L0 -31L6 -19L14 -26Q16 -1 0 0" fill="currentColor"/><path d="M0 -2V-19" stroke="var(--base)"/>'
 return '<svg viewBox="0 0 160 98" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">'+[
 '<path d="M80 92V38M80 86Q77 55 44 50M80 86Q83 55 116 50M80 90Q28 87 18 57Q50 62 80 90M80 90Q132 87 142 57Q110 62 80 90M80 74Q54 55 60 33Q76 51 80 74M80 74Q106 55 100 33Q84 51 80 74" />'+[ '80 38','44 50) rotate(-36','116 50) rotate(36'].map(p=>'<g transform="translate('+p+')">'+flower+'</g>').join(''),
 '<path d="M92 12A36 36 0 1 0 116 69A42 42 0 0 1 92 12Z" fill="currentColor"/><path d="M109 21L113 35L127 39L113 43L109 57L105 43L91 39L105 35Z"/><circle cx="32" cy="30" r="2"/><circle cx="135" cy="62" r="2"/>',
 '<circle cx="80" cy="37" r="22"/><path fill="var(--base)" d="M4 78L46 32L66 55L92 26L155 78Z"/><path d="M28 52L46 44L53 52L57 45M79 41L92 36L105 47L112 43M14 88H146M43 95H117"/>'
 ][i]+'</svg>'
}
function card(d,full=false,inner=false){
 const i=Math.max(0,designs.indexOf(d.theme))
 return (inner?"":'<article class="paper t'+i+'">')+art(i)+'<small>'+esc(d.event)+'</small><h3>'+esc(d.names).replace(' &amp; ','<br>&amp;<br>')+'</h3><b>'+d.date.split('-').reverse().join(' · ')+'</b>'+(full?'<p>'+esc(d.message)+'</p><b>'+esc(d.time)+'</b><p>'+esc(d.place)+'</p><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(d.place)+'">'+t('map')+'</a>':'')+(inner?"":"</article>")
}
function data(){return Object.fromEntries(new FormData(editor))}
function render(){
 document.documentElement.lang=lang
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t))
 who.placeholder=t('name')
 sample.innerHTML=card(defaults(),false,true)
 tiles.innerHTML=designs.map((theme,i)=>'<button onclick="edit('+i+')">'+card({...defaults(),theme})+'<strong>'+theme+' ↗</strong></button>').join('')
 live.innerHTML=card(data(),true)
 if(current){
 invite.innerHTML=card(current,true)
 returnBtn.textContent=mode==='preview'?t('change'):t('back')
 notice.textContent=mode==='external'?'':t('demo')
 }
}
function language(l){
 const old=defaults()
 lang=l
 for(const k of ['event','message'])if(fields[k].value===old[k])fields[k].value=defaults()[k]
 if(mode==='demo')current=defaults()
 fields.phone.setCustomValidity('')
 render()
}
function show(m){
 mode=m;landing.hidden=m!=='home';builder.hidden=m!=='edit';guest.hidden=!landing.hidden||!builder.hidden
 document.querySelector('nav').hidden=landing.hidden
 render();window.scrollTo(0,0)
}
function home(){history.replaceState(null,'',location.pathname);current=null;show('home')}
function edit(i){if(i!==undefined)fields.theme.selectedIndex=i;show('edit')}
function preview(demo){current=demo?defaults():data();show(demo?'demo':'preview')}
returnBtn.onclick=()=>mode==='preview'?edit():home()
editor.oninput=()=>{fields.phone.setCustomValidity('');live.innerHTML=card(data(),true)}
function encode(d){return btoa(Array.from(new TextEncoder().encode(JSON.stringify(d)),n=>String.fromCharCode(n)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')}
editor.onsubmit=e=>{
 e.preventDefault()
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
reply.onsubmit=e=>{
 e.preventDefault()
 if(mode!=='external'){notice.textContent=t('demo');return}
 if(!who.value.trim()){who.value='';who.reportValidity();return}
 location.href='https://wa.me/'+current.phone+'?text='+encodeURIComponent(current.names+' • '+current.date+'\n'+who.value.trim()+' — '+reply.elements.answer.value)
}
function route(){
 if(!location.hash.startsWith('#i=')){show('home');if(location.hash==='#templates')templates.scrollIntoView();return}
 try{
 const raw=location.hash.slice(3)
 if(raw.length>6000)throw Error()
 const d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))))
 if(!Object.keys(defaults()).every(k=>typeof d[k]==='string'&&d[k].length<=280)||!/^7\d{10}$/.test(d.phone)||!/^\d{4}-\d\d-\d\d$/.test(d.date)||!['kk','ru'].includes(d.lang))throw Error()
 current=d;mode='external';language(d.lang);show('external')
 }catch{home();alert(t('error'))}
}
for(const [k,v] of Object.entries(defaults()))fields[k].value=v
window.onhashchange=route
route()
