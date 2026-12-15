'use strict';
(()=>{
const localAsset=path=>window.probeMedia?window.probeMedia(path):path;
const $=(q,base=document)=>base.querySelector(q);
const $$=(q,base=document)=>Array.from(base.querySelectorAll(q));
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const nav=$('#nav'),drop=$('#dropdown'),db=$('.drop-button'),hamb=$('#hamburger');
function dropdown(open){db.setAttribute('aria-expanded',String(open));drop.hidden=!open}
function menu(open){hamb.setAttribute('aria-expanded',String(open));nav.classList.toggle('shown',open);$('use',hamb).setAttribute('href',open?'#x':'#menu');if(!open)dropdown(false)}
hamb.onclick=()=>menu(!nav.classList.contains('shown'));
db.onclick=()=>dropdown(drop.hidden);
nav.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
document.addEventListener('click',e=>{if(!e.target.closest('.nav-group'))dropdown(false);if(!e.composedPath().includes($('.mast'))&&nav.classList.contains('shown'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!drop.hidden){dropdown(false);db.focus()}else if(nav.classList.contains('shown')){menu(false);hamb.focus()}}});
$('#waves').innerHTML=Array.from({length:15},(_,j)=>'<path d="M 0 '+(15+j*57)+' C 420 '+(j*57-60)+' 780 '+(j*53+118*Math.cos(j*.46))+' 1250 '+(86+j*45)+'"/>').join('');
let waiting=false;
const sections=$$('section[id]');
function handleScroll(){
 $('#header').classList.toggle('solid',window.scrollY>15);
 let at=sections.filter(s=>s.getBoundingClientRect().top<=window.innerHeight*.36).pop()?.id;
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)at='contacts';
 $$('nav>a').forEach(l=>l.classList.toggle('active',l.hash==='#'+at));
 db.classList.toggle('active',at==='demo');waiting=false
}
window.addEventListener('scroll',()=>{if(!waiting){waiting=true;requestAnimationFrame(handleScroll)}},{passive:true});
window.addEventListener('resize',()=>{if(innerWidth>940&&nav.classList.contains('shown'))menu(false);handleScroll()});
handleScroll();
let toastTimer;
function notify(s){clearTimeout(toastTimer);$('#alert').textContent=s;$('#alert').classList.add('on');toastTimer=setTimeout(()=>$('#alert').classList.remove('on'),3300)}
async function copyText(s,msg){
 try{await navigator.clipboard.writeText(s);notify(msg)}
 catch{
  const area=document.createElement('textarea');area.value=s;area.style.position='fixed';area.style.top='0';area.style.opacity='0';document.body.append(area);
  const el=document.activeElement;area.focus();area.select();let ok=false;
  try{ok=document.execCommand('copy')}catch{}
  area.remove();el?.focus({preventScroll:true});if(ok)notify(msg);else window.prompt('Скопируйте текст',s)
 }
}
const hashParams=()=>new URLSearchParams(location.search);
const modes=['summary','tickets','math'];
let school=hashParams().get('audience')!=='university';
let mode=modes.includes(hashParams().get('demo'))?hashParams().get('demo'):'summary';
const fmt=(x,n=1)=>x.toLocaleString('ru-RU',{minimumFractionDigits:n,maximumFractionDigits:n});
const percent=(n,d)=>fmt(n*100/d,1)+' %';
const fmtClass=(j)=>school?['5 «А»','7 «Б»','9 «В»'][j]:['Б-11','Б-21','Б-31'][j];
const prompts=()=>({
 summary:'Покажи посещаемость по '+(school?'классам':'группам')+' и выдели тех, у кого она ниже '+tracker.limit+' %.',
 tickets:'Собери заявки на ремонт по '+(school?'кабинетам':'аудиториям')+' и покажи их статус.',
 math:school?'Подготовь тренажёр по уравнениям с проверкой ответов.':'Сделай тренажёр по производным с проверкой ответов.'
});
const mkTracker=()=>({limit:90,period:0,days:school?[[[29,30],[26,28],[24,28]],[[28,30],[24,28],[27,28]]]:[[[24,26],[28,29],[21,25]],[[26,26],[22,29],[23,25]]]});
const startTickets=()=>[{'room':'305',title:'Не печатает принтер',phase:0},{'room':'214',title:'Настроить проектор',phase:1},{'room':'108',title:'Заменить картридж',phase:2}];
const states=['Новая','В работе','Готово'];
let tracker=mkTracker(),tickets=startTickets(),level=0,math=0;
const bank=()=>school?[
 [['x + 37 = 85',48,'Вычтите 37 из 85.'],['5x = 45',9,'Разделите 45 на 5.'],['x − 18 = 24',42,'Прибавьте 18 к 24.'],['7x = 91',13,'Разделите обе части на 7.'],['x ÷ 3 = 12',36,'Умножьте обе части на 3.']],
 [['3x + 7 = 28',7,'Вычтите 7, затем разделите на 3.'],['5x − 9 = 36',9,'Прибавьте 9, затем разделите на 5.'],['3(x + 2) = 24',6,'Разделите обе части на 3 и вычтите 2.'],['2x + 17 = 5x − 4',7,'Перенесите слагаемые с x вправо.'],['4(x − 3) = 20',8,'Разделите на 4 и прибавьте 3.']]
]:[
 [['f(x) = x²,   x = 3',6,'Производная равна 2x.'],['f(x) = 3x + 7,   x = 2',3,'Производная постоянного слагаемого равна нулю.'],['f(x) = x³,   x = 2',12,'Производная равна 3x².'],['f(x) = 5x²,   x = 1',10,'Производная равна 10x.'],['f(x) = x⁴,   x = 2',32,'Производная равна 4x³.']],
 [["f(x) = x² + 2x,   x = 4",10,'Найдите 2x + 2.'],['f(x) = (x + 2)²,   x = 3',10,'Воспользуйтесь правилом цепочки.'],['f(x) = 2x³ − x,   x = 2',23,'Производная равна 6x² − 1.'],['f(x) = 4x² − x,   x = 1',7,'Производная равна 8x − 1.'],['f(x) = (3x + 1)²,  x = 1',24,'Производная равна 6(3x + 1).']]
];
function resetMath(){math={index:0,done:false,mistakes:0,wrong:false}}
resetMath();
function tally(){let day=tracker.days[tracker.period],n=0,z=0;day.forEach(([a,b])=>{n+=a;z+=b});return {day,n,z,low:day.flatMap(([a,b],j)=>a*100/b<tracker.limit?[fmtClass(j)]:[])}}
function preview(){
 const body=$('#preview-body');
 let data='',title='',value='';
 if(mode==='summary'){
  const {day,n,z}=tally();title=tracker.period?'Посещаемость вчера':'Посещаемость сегодня';value=percent(n,z);
  data=day.map(([a,b],j)=>'<div class="hero-lines"><span>'+fmtClass(j)+'</span><i style="--pct:'+(a*100/b)+'%;--color:'+(a*100/b<tracker.limit?'#cc5068':'#21989d')+'"></i><b>'+Math.round(a*100/b)+' %</b></div>').join('')
 }else if(mode==='tickets'){
  title='Открытые заявки';value=tickets.filter(t=>t.phase<2).length;
  data=states.map((s,j)=>{let n=tickets.filter(t=>t.phase===j).length;return '<div class="hero-lines"><span style="width:76px">'+s+'</span><i style="--pct:'+(n/tickets.length*100)+'%;--color:'+['#cc5068','#218e98','#66b588'][j]+'"></i><b>'+n+'</b></div>'}).join('')
 }else{
  title=school?'Уравнения':'Производные';value=(math.index+(math.done?1:0))+' из 5';
  data=bank()[level].slice(0,3).map((question,j)=>'<div class="hero-ex"><b>'+question[0]+'</b><span>'+(j<math.index+Number(math.done)?'Решено ✓':(j===math.index?'Решить →':'Задача '+(j+1)))+'</span></div>').join('')
 }
 body.innerHTML='<div class="data-head"><span>'+title+'</span><b>'+value+'</b></div>'+data;
 $('#prompt-text').textContent=prompts()[mode];
}
function audience(){
 $$('[data-audience]').forEach(x=>x.setAttribute('aria-pressed',String((x.dataset.audience==='school')===school)));
 $('#lead').textContent=school?'Сводка для директора, журнал заявок или тренажёр для урока. Выберите пример и настройте его под свою школу.':'Сводка для деканата, заявки по аудиториям или тренажёр для семинара. Выберите пример и настройте его под свой вуз.';
 $('#pick-txt').textContent=school?'Возьмите один отчёт, который коллеги готовят вручную. Определите, что директор должен увидеть на планёрке.':'Возьмите один отчёт, который сотрудники деканата готовят вручную. Определите, что нужно увидеть на совещании.';
 $('#contact-h').innerHTML=school?'Что покажем<br>вашей школе?':'Что покажем<br>вашему вузу?'
}
const drafts={};
const draftKey=()=>Number(school)+':'+$('#topic').value;
function refreshBrief(){
 const what=$('#topic').value;
 const desc={summary:'сводку посещаемости по '+(school?'классам':'группам')+' с настраиваемым порогом '+tracker.limit+' %',tickets:'журнал заявок на ремонт техники с распределением по '+(school?'кабинетам':'аудиториям')+' и статусам',math:'тренажёр по '+(school?'уравнениям':'производным')+' с проверкой ответов',other:'следующую задачу на тестовых данных — '};
 const old=drafts[draftKey()];
 $('#message').value=old??('Здравствуйте! Хотим посмотреть Инфохаб для '+(school?'школы':'вуза')+'. Покажите, пожалуйста, '+desc[what]+(what==='other'?'':'. Подскажите, какие данные и права доступа для этого нужны.'));mailTo()
}
function mailTo(){$('#email').href='mailto:info@f2c.ru?subject='+encodeURIComponent('Демонстрация Инфохаба для '+(school?'школы':'вуза'))+'&body='+encodeURIComponent($('#message').value)}
$('#topic').onchange=refreshBrief;
$('#message').oninput=()=>{drafts[draftKey()]=$('#message').value;mailTo()};
$('#copy-brief').onclick=()=>copyText($('#message').value,'Текст письма скопирован');
$('.share').onclick=()=>{const u=new URL(location.protocol==='file:'?'https://altersam.github.io/probe/':location.href);u.search='';u.searchParams.set('audience',school?'school':'university');u.searchParams.set('demo',mode);if(mode==='summary'){u.searchParams.set('period',tracker.period);u.searchParams.set('limit',tracker.limit);u.searchParams.set('counts',tracker.days[tracker.period].map(x=>x[0]).join(','))}if(mode==='math')u.searchParams.set('level',level);u.hash='demo';copyText(u.href,'Ссылка на пример скопирована')};
function readState(){
 const p=hashParams();
 if(p.get('level')==='1')level=1;
 if(p.get('period')==='1')tracker.period=1;
 if(['80','85','90','95'].includes(p.get('limit')))tracker.limit=Number(p.get('limit'));
 if(/^\d{1,2},\d{1,2},\d{1,2}$/.test(p.get('counts')||''))p.get('counts').split(',').forEach((v,j)=>{let d=tracker.days[tracker.period][j];d[0]=clamp(Number(v),0,d[1])})
}
function opt(k,name,selected){return '<option value="'+k+'" '+(selected===k?'selected':'')+'>'+name+'</option>'}
const movieLink=(id,label)=>'<button type="button" class="link" data-movie="'+id+'">'+icon('play')+label+'</button>';
const resetBtn=()=>'<button type="button" class="reset" id="reset">'+icon('again')+'Сбросить</button>';
function build(title,detail,fields,clip,clipLabel){
 $('#lab').innerHTML='<div class="builder"><p class="eyebrow">Задача для Инфохаба</p><h3>'+title+'</h3><p>'+detail+'</p>'+fields+'<div class="row">'+movieLink(clip,clipLabel)+resetBtn()+'</div></div><div class="playground" id="playground"></div>';
 $('#reset').onclick=()=>{if(mode==='summary')tracker=mkTracker();if(mode==='tickets')tickets=startTickets();if(mode==='math'){level=0;resetMath()}render();$('#reset').focus({preventScroll:true});notify('Пример сброшен')};
}
function summary(){
 build(school?'В каком классе больше пропусков?':'В какой группе больше пропусков?', 'Меняйте число присутствующих кнопками «+» и «−». Сводка покажет, где посещаемость ниже выбранного порога.',
 '<label for="when">День</label><select id="when">'+opt(0,'Сегодня',tracker.period)+opt(1,'Вчера',tracker.period)+'</select><label for="limit">Выделить, если ниже</label><select id="limit">'+[80,85,90,95].map(v=>opt(v,v+' %',tracker.limit)).join('')+'</select>','summary','Смотреть пример');
 $('#playground').innerHTML='<div class="lab-head"><h3>'+(school?'Три класса':'Три группы')+'</h3><span class="tag" id="report-day"></span></div><div class="calculator"><div class="calc-head"><span class="gauge"></span><div><strong id="percent"></strong><p id="count"></p></div></div>'+tally().day.map((x,j)=>'<div class="edit-row" data-row="'+j+'"><b>'+fmtClass(j)+'</b><span class="num"></span><i class="bar"></i><div class="number-ctrl"><button type="button" data-incr="-1" aria-label="Уменьшить число присутствующих, '+fmtClass(j)+'">−</button><span></span><button type="button" data-incr="1" aria-label="Увеличить число присутствующих, '+fmtClass(j)+'">+</button></div></div>').join('')+'<p class="result-line" id="verdict" aria-live="polite"></p></div>';
 function recalc(){
  const {n,z,day,low}=tally();
  $('#report-day').textContent=tracker.period?'Вчера':'Сегодня';
  $('.gauge').style.setProperty('--pct',(n/z*100)+'%');
  $('#percent').textContent=percent(n,z);
  $('#count').textContent='Присутствуют '+n+' из '+z+' · отсутствуют '+(z-n);
  $$('.edit-row').forEach((row,j)=>{
   const [a,b]=day[j],v=a*100/b;
   $('.num',row).textContent=Math.round(v)+' %';
   $('.bar',row).style.setProperty('--pct',v+'%');$('.bar',row).style.setProperty('--color',v<tracker.limit?'#cc5068':'#21989d');
   $('.number-ctrl span',row).textContent=a;
   $('.num',row).title=a+' из '+b;
   $$('button',row).forEach(btn=>{btn.disabled=btn.dataset.incr==='1'?a>=b:a<=0});
  });
  $('#verdict').textContent=low.length?'Ниже '+tracker.limit+' % — '+low.join(', ')+'. Уточните причину пропусков.':'Посещаемость '+(school?'во всех классах':'во всех группах')+' не ниже '+tracker.limit+' %.';
  preview();if($('#topic').value==='summary')refreshBrief()
 }
 $('#limit').onchange=e=>{tracker.limit=Number(e.target.value);recalc()};
 $('#when').onchange=e=>{tracker.period=Number(e.target.value);recalc()};
 $$('[data-incr]').forEach(b=>b.onclick=()=>{const d=tracker.days[tracker.period][Number(b.closest('[data-row]').dataset.row)];d[0]=clamp(d[0]+Number(b.dataset.incr),0,d[1]);recalc()});
 recalc()
}
function ticketDemo(){
 build('Что нужно починить?', 'Добавьте заявку и меняйте её статус стрелкой справа. Количество открытых обращений обновится автоматически.',
 '<form id="new-ticket" style="width:100%"><label for="room">'+(school?'Кабинет':'Аудитория')+'</label><select id="room">'+['103','207','305','401'].map(k=>opt(k,k,'103')).join('')+'</select><label for="issue" style="margin-top:14px">Проблема</label><select id="issue">'+['Не работает Wi-Fi','Нет звука на панели','Не включается проектор','Застряла бумага'].map(k=>opt(k,k,'Не работает Wi-Fi')).join('')+'</select><button style="margin-top:17px" class="btn" type="submit">Добавить заявку '+icon('arrow')+'</button><p class="status" role="status"></p></form>','campus','Смотреть пример');
 function list(){
  const left=tickets.filter(t=>t.phase!==2).length;
  $('#playground').innerHTML='<div class="lab-head"><h3>Заявки на ремонт</h3><span class="tag">Открыто '+left+' из '+tickets.length+'</span></div>'+tickets.map((t,j)=>'<div class="task"><span>'+esc(t.title)+'<small>'+(school?'Кабинет ':'Аудитория ')+esc(t.room)+'</small></span><span class="tag ph'+t.phase+'">'+states[t.phase]+'</span><button data-phase="'+j+'" aria-label="'+esc(t.title)+', '+t.room+'. '+(t.phase===2?'Открыть заново':t.phase?'Завершить':'Взять в работу')+'">'+icon(['arrow','check','again'][t.phase])+'</button></div>').join('')+'<div class="ticket-foot"><span>В работе '+tickets.filter(t=>t.phase===1).length+'</span><span>Завершено '+(tickets.length-left)+'</span></div>';
  $$('[data-phase]').forEach(b=>b.onclick=()=>{let j=Number(b.dataset.phase);let t=tickets[j];t.phase=(t.phase+1)%3;list();$$('[data-phase]')[j].focus({preventScroll:true});$('.status').textContent=t.title+' · '+states[t.phase]});
  preview()
 }
 $('#new-ticket').onsubmit=e=>{e.preventDefault();const title=$('#issue').value,room=$('#room').value;
 if(tickets.some(t=>t.phase<2&&t.room===room&&t.title===title)){$('.status').textContent='Эта заявка уже открыта.';return}
 if(tickets.length>=7){$('.status').textContent='В демо до 7 заявок. Сбросьте пример, чтобы начать заново.';return}
 tickets.unshift({room,title,phase:0});list();$('.status').textContent='Добавлена заявка № '+tickets.length+'.';notify('Заявка добавлена в демо')};
 list()
}
function mathDemo(){
 build(school?'Тренажёр по уравнениям':'Тренажёр по производным',school?'Решите пять уравнений. Ответы можно проверить сразу, а если понадобится помощь, откройте подсказку.':'Найдите значение производной в указанной точке. Решите пять примеров и проверьте ответы.',
 '<label for="level">Сложность</label><select id="level">'+opt(0,'Базовая',level)+opt(1,'Повышенная',level)+'</select>','lessons','Видео с урока');
 $('#level').onchange=e=>{level=Number(e.target.value);resetMath();draw()};
 function draw(){
  const [query,answer,hint]=bank()[level][math.index],done=math.done,final=math.index===4&&done;
  $('#playground').innerHTML='<div class="lab-head"><h3>'+(school?'Найдите x':'Вычислите производную')+'</h3><span class="tag">Задание '+(math.index+1)+' из 5</span></div><form class="exercise"><strong>'+query+'</strong><div class="answer">'+(done?'<span>Ответ <b>'+answer+'</b></span><button class="btn" type="button" id="next-q">'+(final?'Ещё раз':'Дальше')+icon(final?'again':'arrow')+'</button>':'<input id="solution" autocomplete="off" type="text" inputmode="numeric" placeholder="Ответ" required aria-label="Ваш ответ" maxlength="6"><button class="btn" type="submit">Проверить</button>')+'</div><p class="feedback" aria-live="polite">'+(final?'Готово! С первой попытки — '+(5-math.mistakes)+' из 5.':done?'Верно!':'')+'</p></form><div class="math-foot"><span>Решено '+(math.index+Number(done))+' из 5</span><button class="link" id="hint">Подсказка '+icon('spark')+'</button></div>';
  const fb=$('.feedback');$('#hint').onclick=()=>{fb.classList.remove('bad');fb.textContent=hint};
  if(done){$('#next-q').onclick=()=>{if(final)resetMath();else{math.index++;math.done=false;math.wrong=false}draw();$('#solution').focus({preventScroll:true})}}
  $('.exercise').onsubmit=e=>{e.preventDefault();if(math.done)return;let val=$('#solution').value.trim();if(!val||!/^[-+]?\d+$/.test(val)){fb.classList.add('bad');fb.textContent='Введите целое число.';return}
   if(Number(val)!==answer){if(!math.wrong)math.mistakes++;math.wrong=true;fb.classList.add('bad');fb.textContent='Попробуйте ещё раз или откройте подсказку.';$('#solution').select();return}
   math.done=true;draw();$('#next-q').focus({preventScroll:true})};
  preview()
 }
 draw()
}
function render(){
 $$('[data-example]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.example===mode)));
 $('#topic').value=mode;
 if(mode==='summary')summary();if(mode==='tickets')ticketDemo();if(mode==='math')mathDemo();
 refreshBrief()
}
$$('[data-audience]').forEach(b=>b.onclick=()=>{
 const next=b.dataset.audience==='school';if(school===next)return;school=next;tracker=mkTracker();tickets=startTickets();resetMath();audience();render()
});
$$('[data-example],[data-demo]').forEach(b=>b.addEventListener('click',()=>{const next=b.dataset.example||b.dataset.demo;if(mode!==next){mode=next;render()}}));
readState();audience();render();
const movies={
 summary:['Сводка директора','Показатели школы','0:17','principal','От запроса в чате до показателей на телефоне.','Директор просит создать приложение. На экране появляются посещаемость, средний балл и кнопка обновления показателей. Время создания сокращено.'],
 reviews:['Отзывы о школе','Кабинет завуча','0:13','teacher','Оценки, источники и тексты отзывов в одном окне.','Завуч открывает отзывы, выбирает площадку и читает комментарии. На графике видны оценки за разные периоды.'],
 purchase:['Подбор позиции КТРУ','Закупки','0:16','office','Как специалист ищет подходящую позицию для закупки ноутбуков.','Сотрудник вводит характеристики ноутбуков. Система показывает список вариантов. Специалист открывает карточку выбранной позиции для проверки.'],
 lessons:['Материалы к уроку','Физика, химия, алгебра','0:06','lessons','Три примера для учителя.','В кадре по очереди появляются маятник Ньютона, задание на поиск элемента в таблице Менделеева и генератор рабочей тетради по алгебре.'],
 campus:['Повседневные задачи','Кабинеты и сервисы','0:08','campus','От климата в кабинетах до выдачи детей из продлёнки.','В приложениях показаны план этажа с показаниями датчиков, доска заявок на обслуживание техники, заказ питания и вызов детей из группы продлённого дня.'],
 infohub:['Инфохаб для образования','Вся презентация','1:33','infohub','Полная версия презентации F2C.','Сотрудники школы решают повседневные задачи в Инфохабе. Директор открывает сводку показателей, завуч смотрит отзывы, специалист подбирает позицию КТРУ. Затем показаны приложения для уроков и школьных служб.']
};
const list=$('#chapters'),vid=$('#chapter'),play=$('#screen-play'),film=$('#film'),feature=$('#feature');
let current='summary',savedPos=0;
function src(k){return localAsset('media/'+k+'.mp4')}
function poster(k){return localAsset('frames/'+k+'.webp')}
function startPlayer(v,from=0){
 if(from>0&&Number.isFinite(from)){try{v.currentTime=from}catch{}}
 const request=v.play();if(request)request.catch(e=>{if(e.name!=='AbortError'&&e.name!=='NotAllowedError')notify('Откройте видео по ссылке для скачивания.')})
}
function choose(k,start=false){
 if(!Object.hasOwn(movies,k))return;
 vid.pause();current=k;
 const [title,role,duration,cover,desc,transcript]=movies[k];
 vid.poster=poster(k);vid.setAttribute('aria-label',title);vid.src=src(k);vid.controls=false;vid.load();play.hidden=false;
 $('#movie-title').textContent=title;$('#movie-text').textContent=desc;$('#transcript p').textContent=transcript;$('#transcript').open=false;
 $$('#chapters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.clip===k)));
 if(start){vid.controls=true;play.hidden=true;startPlayer(vid)}
}
list.innerHTML=Object.entries(movies).filter(([id])=>id!=='infohub').map(([id,[title,role,dur,cover]])=>'<button data-clip="'+id+'" aria-pressed="false"><img loading="lazy" src="'+poster(cover)+'" width="160" height="90" alt=""><span>'+title+'<small>'+role+'</small></span><b>'+dur+'</b></button>').join('');
const reduction=window.matchMedia('(prefers-reduced-motion:reduce)');
$$('[data-clip]').forEach(btn=>btn.onclick=()=>{choose(btn.dataset.clip,true);if(innerWidth<=760)$('#screen').scrollIntoView({block:'center',behavior:reduction.matches?'instant':'smooth'})});
play.onclick=()=>{vid.controls=true;play.hidden=true;startPlayer(vid)};
vid.addEventListener('ended',()=>{play.hidden=false;vid.controls=false});
vid.addEventListener('play',()=>{play.hidden=true;vid.controls=true});
vid.addEventListener('error',()=>{play.hidden=true;$('#movie-text').innerHTML='Видео недоступно в плеере. <a class="link" href="'+src(current)+'" download>Скачать MP4</a>'});
$('#screen').addEventListener('click',e=>{if(e.target===vid&&!vid.controls)play.click()});
function big(k,continueClip=false){
 if(!Object.hasOwn(movies,k))return;
 savedPos=continueClip?vid.currentTime:0;
 const [title,role,dur,cover,desc,words]=movies[k];
 vid.pause();feature.poster=poster(k);feature.setAttribute('aria-label',title);
 feature.src=src(k);feature.dataset.key=k;$('#film-name').textContent=title+' · '+dur;
 $('#download-clip').href=src(k);$('#download-clip').download=k+'.mp4';$('#film-caption').textContent=words;
 film.showModal();startPlayer(feature,savedPos)
}
feature.addEventListener('error',()=>{if(film.open)$('#film-caption').textContent='Если браузер не воспроизводит ролик, скачайте видео в формате MP4.'});
$('#large').onclick=()=>big(current,true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-movie]');if(b)big(b.dataset.movie)});
$('#close').onclick=()=>film.close();
film.addEventListener('click',e=>{if(e.target!==film)return;const r=film.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)film.close()});
film.addEventListener('close',()=>{feature.pause();if(feature.dataset.key===current&&feature.currentTime>0&&!feature.ended){vid.currentTime=feature.currentTime;vid.controls=true;play.hidden=true}feature.removeAttribute('src');feature.load()});
if('IntersectionObserver' in window)new IntersectionObserver(items=>items.forEach(e=>{if(!e.isIntersecting&&document.pictureInPictureElement!==vid&&!document.fullscreenElement)vid.pause()})).observe(vid);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!document.pictureInPictureElement){vid.pause();feature.pause()}});
choose(current);
})();
