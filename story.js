'use strict';
(()=>{
const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
const {notify,copyText}=window.probeTools;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const local=path=>window.probeMedia?window.probeMedia(path):path;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const press=(el,on)=>el.setAttribute('aria-pressed',String(on));
const animate=(el,frames,options)=>!reduced.matches&&el.animate(frames,options);
const money=n=>new Intl.NumberFormat('ru-RU',{useGrouping:'always'}).format(n)+' ₽';
const integer=n=>new Intl.NumberFormat('ru-RU',{useGrouping:'always'}).format(n);
const fmt=(n,dp)=>Number(n).toFixed(dp).replace('.',',');
function plural(n,one,two,many){
 if(n%100>=11&&n%100<=14)return many;
 return n%10===1?one:n%10>=2&&n%10<=4?two:many;
}
function csv(name,rows){
 const text=rows.map(row=>row.map(field=>'"'+String(field).replaceAll('"','""')+'"').join(';')).join('\r\n');
 const link=document.createElement('a');
 link.download=name+'.csv';
 link.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/csv;charset=utf-8'}));
 document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
$('#silk').innerHTML=Array.from({length:28},(_,i)=>
 '<path d="M 0 '+(20+i*28)+' C 630 '+(600+i*5)+' 800 '+(-120+i*29)+' 1100 '+(320+i*14)+' S 1500 '+(600-i*19)+' 1630 '+(410-i*8)+'"/>').join('');
$('#mini-parts').innerHTML=[0,1,2,3,4].map(i=>{
 const x=303+i*98,y=371+i*4,lift=i===4?49:0;
 return '<path stroke="#3b5261" stroke-width="9" d="M'+(x-18)+' '+(y-285)+' L'+(x+lift*3)+' '+(y-lift)+' L'+(x+20)+' '+(y-285)+'"/><use href="#silver" transform="translate('+(x+lift*3)+' '+(y-lift)+')"/>';
}).join('');
// KTRU examples. The illustrated prices are local demonstration inputs.
const items=[
 {size:'14',code:'26.20.11.110-00000141',unit:60000,zoom:.9},
 {size:'15,6',code:'26.20.11.110-00000165',unit:70000,zoom:1},
 {size:'16',code:'26.20.11.110-00000139',unit:75000,zoom:1.04}
];
let item=1,qty=25,scanTimer=0;
const device=$('#device'),quantity=$('#quantity'),details=$('#details'),desk=$('#ktru-app');
function scan(){
 clearTimeout(scanTimer);
 device.classList.remove('scanning');
 if(reduced.matches)return;
 void device.offsetWidth;
 device.classList.add('scanning');
 scanTimer=setTimeout(()=>device.classList.remove('scanning'),1500);
}
function displayOrder(changed=false){
 const choice=items[item];
 $('#inches').textContent=choice.size+'″';
 $('#code').textContent=choice.code;
 $('#ref span').textContent=choice.code;
 $('#ref').href='https://tzfz.ru/ktru/'+choice.code;
 $('#order-qty').textContent=qty+' шт.';
 $('#unit').textContent=money(choice.unit);
 $('#cost').textContent=money(qty*choice.unit);
 $('#estimate').innerHTML=qty+' шт. <span>×</span> '+money(choice.unit)+' <span>=</span> <b>'+money(qty*choice.unit)+'</b>';
 $('#diagonal').textContent='от '+choice.size+'″';
 $('#what').textContent=qty+' '+plural(qty,'ноутбука','ноутбуков','ноутбуков');
 $('#minus').disabled=qty<=1;
 $('#plus').disabled=qty>=999;
 $$('[data-size]').forEach((b,i)=>press(b,item===i));
 device.style.setProperty('--device-size',choice.zoom);
 if(changed)scan();
}
function setQty(n,normalize=true){
 const before=qty;
 qty=clamp(Math.trunc(Number(n))||1,1,999);
 if(normalize)quantity.value=String(qty);
 if(before!==qty){
  displayOrder();
  animate($('#estimate b'),[{opacity:.4,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:225});
  animate($('#what'),[{opacity:.64,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:225});
 }
}
$('#plus').onclick=()=>setQty(qty+1);
$('#minus').onclick=()=>setQty(qty-1);
quantity.onfocus=()=>quantity.select();
quantity.oninput=()=>{
 quantity.value=quantity.value.replace(/\D/g,'').slice(0,3);
 if(quantity.value)setQty(quantity.value,false);
};
quantity.onblur=()=>setQty(quantity.value);
quantity.onkeydown=e=>{
 if(e.key==='Enter'){quantity.blur();return}
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();setQty(qty+(e.key==='ArrowUp'?1:-1))}
};
$$('[data-size]').forEach((b,i)=>b.onclick=()=>{item=i;displayOrder(true)});
$('#copy-code').onclick=async()=>{
 await copyText(items[item].code,'Код КТРУ скопирован');
 const icon=$('#copy-code use');
 icon.setAttribute('href','#check');setTimeout(()=>icon.setAttribute('href','#copy'),1200);
};
$('#review').onclick=$('[data-details]').onclick=()=>{details.showModal();details.scrollTop=0};
$('#sheet').onclick=$('#make-sheet').onclick=()=>{
 const {size,code,unit}=items[item];
 csv('KTRU-'+code+'-'+qty,[
 ['Наименование','Пример КТРУ','Диагональ от, дюймы','Количество, шт.','Условная цена, руб.','Сумма, руб.','Карточка в справочнике'],
 ['Ноутбук',code,size,qty,unit,unit*qty,$('#ref').href],
 ['Демонстрационный черновик. Цены условные. Проверьте позицию и характеристики в ЕИС.']
 ]);
 notify('Черновик CSV · '+qty+' шт. · '+money(unit*qty));
};
desk.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduced.matches)return;
 const rect=desk.getBoundingClientRect();
 device.style.setProperty('--mx',((e.clientX-rect.x)/rect.width-.5)*18+'px');
 device.style.setProperty('--my',((e.clientY-rect.y)/rect.height-.5)*13+'px');
});
desk.addEventListener('pointerleave',()=>{device.style.setProperty('--mx','0px');device.style.setProperty('--my','0px')});
displayOrder();
// Director's dashboard. Each row represents one year group.
const school=[
 {grade:5,n:180,miss:[8,11],score:[4.35,4.32]},
 {grade:6,n:180,miss:[7,9],score:[4.27,4.21]},
 {grade:7,n:180,miss:[11,13],score:[4.19,4.12]},
 {grade:8,n:180,miss:[9,17],score:[4.14,4.08]},
 {grade:9,n:180,miss:[19,13],score:[4.03,4.06]},
 {grade:10,n:180,miss:[11,9],score:[4.23,4.24]},
 {grade:11,n:180,miss:[8,10],score:[4.26,4.23]}
];
let day=0,picked=-1,metric=0;
const chart=$('.columns');
const columns=school.map((grade,index)=>{
 const el=document.createElement('button');
 el.innerHTML='<b></b><span class="bar"></span><span>'+grade.grade+'-е</span>';
 el.onclick=()=>{picked=picked===index?-1:index;renderStats()};
 chart.append(el);return el
});
function renderStats(){
 const group=picked===-1?school:[school[picked]];
 const total=group.reduce((n,g)=>n+g.n,0);
 const absent=group.reduce((n,g)=>n+g.miss[day],0);
 const score=group.reduce((n,g)=>n+g.score[day]*g.n,0)/total;
 const attended=total-absent;
 const today=day===0;
 const name=picked<0?'Вся школа':school[picked].grade+'-е классы';
 $('#scope').textContent=name+(picked<0?'':' ×');
 $('#scope').disabled=picked<0;
 $('#scope').setAttribute('aria-label',picked<0?name:'Убрать фильтр по параллели');
 $('#rate').textContent=fmt(100*attended/total,1)+'%';
 $('#attended').textContent=integer(attended)+' из '+integer(total);
 $('#absent').textContent=absent;
 $('#delta-absent').textContent=plural(absent,'ученик','ученика','учеников');
 $('#score').textContent=fmt(score,2);
 $('#dir-title').innerHTML=metric===0?'Где '+(today?'сегодня':'вчера')+'<br><em>больше пропусков?</em>':'Какая параллель<br><em>учится лучше?</em>';
 for(const b of $$('[data-day]'))press(b,Number(b.dataset.day)===day);
 for(const b of $$('[data-metric]'))press(b,Number(b.dataset.metric)===metric);
 chart.classList.toggle('has-pick',picked>=0);
 const values=school.map(g=>metric===0?g.miss[day]:g.score[day]);
 const maximum=Math.max(...values);
 columns.forEach((b,i)=>{
  const v=values[i], label=metric===0?String(v):fmt(v,2);
  press(b,i===picked);
  b.classList.toggle('flag',v===maximum&&metric===0);
  b.setAttribute('aria-label',school[i].grade+'-е классы, '+(metric===0?'отсутствуют ':'средний балл ')+label);
  $('b',b).textContent=label;
  b.style.setProperty('--h','calc((100% - 3.25em) * '+(v/(metric===0?maximum:5))+')');
 });
 const leader=school[values.indexOf(maximum)].grade;
 $('#finding').textContent=picked===-1?
 (metric===0?'Больше всего пропусков у '+leader+'-х классов':'Лучший средний балл у '+leader+'-х классов'):
 name+' · '+integer(attended)+' из '+integer(total)+' на занятиях';
 animate($('.totals'),[{opacity:.6,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:280});
}
$$('[data-day]').forEach(b=>b.onclick=()=>{day=Number(b.dataset.day);renderStats()});
$$('[data-metric]').forEach(b=>b.onclick=()=>{metric=Number(b.dataset.metric);renderStats()});
$('#scope').onclick=()=>{picked=-1;renderStats()};
$('#report-download').onclick=()=>{
 const group=picked<0?school:[school[picked]];
 csv('School-report-'+(day?'yesterday':'today'),[
 ['Период','Параллель','Всего','Присутствуют','Отсутствуют','Посещаемость, %','Средний балл'],
 ...group.map(g=>[day?'Вчера':'Сегодня',g.grade,g.n,g.n-g.miss[day],g.miss[day],fmt(100*(g.n-g.miss[day])/g.n,1),fmt(g.score[day],2)]),
 ['Демонстрационный отчёт на учебных данных.']
 ]);
 notify('Сводка CSV · '+(day?'Вчера':'Сегодня')+' · '+(picked===-1?'Вся школа':school[picked].grade+'-е классы'));
};
renderStats();
// The theater is part of the central stage. Clips have no sound track.
const names=['Закупки КТРУ','Маятник Ньютона','Дашборд директора'];
const keys=['ktru','pendulum','director'];
const captions=['Пример подбора из ролика · данные условные','Опыт на уроке физики','Сводка на телефоне директора'];
const apps=keys.map(name=>$('#'+name+'-app'));
const movie=$('.showing'),player=$('#player'),video=$('#snippet'),seek=$('#seek');
const extras=$('#extras'),deck=$('.deck'),switches=$$('[data-scene]');
const popups=['demo','video','contacts'];
let scene=0,step=-1,restore=false,paused=false;
let changeAt=0;
function anyModal(){return !!$('dialog[open]')}
const tall=()=>document.fullscreenElement||video.webkitDisplayingFullscreen;
const indicator=()=>step%2===1;
const selected=()=>indicator()?movie:apps[scene];
const time=seconds=>'0:'+String(Math.max(0,seconds)).padStart(2,'0');
function ctrl(){
 player.classList.toggle('paused',video.paused);
 $('#playback').setAttribute('aria-label',video.paused?'Смотреть':'Пауза');
 $('#playback use').setAttribute('href',video.paused?'#play':'#pause');
}
function progress(){
 const duration=video.duration||0;
 const pan=scene===0?(video.currentTime<4.05?'0%':video.currentTime<5.3?'41%':'100%'):'50%';
 if(video.style.getPropertyValue('--pan')!==pan)video.style.setProperty('--pan',pan);
 $('#clock').value=time(Math.floor(video.currentTime));
 $('#length').textContent=time(Math.round(duration));
 if(duration>0){
  seek.value=Math.round(video.currentTime/duration*1000);
  seek.setAttribute('aria-valuetext',fmt(video.currentTime,1)+' из '+fmt(duration,1)+' с');
 }
}
function play(){
 if(!indicator()||anyModal()||document.hidden)return;
 video.muted=true;
 video.play().catch(e=>{if(e.name!=='AbortError')ctrl()});
}
function toggle(){
 if(video.paused){paused=false;play()}else{paused=true;video.pause()}
}
function watch(){
 const id=keys[scene]+'-cut';
 $('#short-name').textContent=names[scene];
 $('#proceed span').textContent=scene===2?'К закупкам':names[scene+1];
 $('#note').textContent=captions[scene];
 video.setAttribute('aria-label',captions[scene]);
 if(video.dataset.id!==id){
  video.dataset.id=id;
  video.poster=local('frames/'+id+'.webp');
  video.src=local('media/'+id+'.mp4');
  video.load();
 }
 video.currentTime=0;
 paused=reduced.matches;
 if(!paused)play();
 progress();ctrl()
}
seek.oninput=()=>{if(video.duration)video.currentTime=Number(seek.value)/1000*video.duration};
$('#on-image').onclick=$('#playback').onclick=toggle;
$('#frame-mode').onclick=()=>{
 const full=player.classList.toggle('wide');
 press($('#frame-mode'),full);
 $('#frame-mode').setAttribute('aria-label',full?'Приблизить интерфейс':'Показать полный кадр');
 $('#frame-mode use').setAttribute('href',full?'#size':'#monitor');
};
$('#full').onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(player.requestFullscreen)await player.requestFullscreen();
  else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();
  else if(player.webkitRequestFullscreen)player.webkitRequestFullscreen();
  else throw Error('unavailable')
 }catch{notify('Откройте видеотеку для просмотра в отдельном плеере.')}
};
document.addEventListener('fullscreenchange',()=>$('#full').setAttribute('aria-label',tall()?'Выйти из полноэкранного режима':'На весь экран'));
for(const event of ['timeupdate','durationchange','loadedmetadata','seeked'])video.addEventListener(event,progress);
for(const event of ['pause','play','playing'])video.addEventListener(event,ctrl);
video.addEventListener('error',()=>{
 if(!video.dataset.id)return;
 $('#note').textContent='Видео недоступно. ';
 const a=document.createElement('a');a.textContent='Скачать MP4 ↓';a.href=video.src;a.download=video.dataset.id+'.mp4';
 $('#note').append(a);
});
function suspend(){
 if(!indicator())return;
 if(document.hidden||anyModal()){
  if(!video.paused)restore=true;
  video.pause();
 }else if(restore&&!paused){restore=false;play()}
}
document.addEventListener('visibilitychange',suspend);
for(const dialog of $$('dialog'))new MutationObserver(suspend).observe(dialog,{attributes:true,attributeFilter:['open']});
// Six named states support direct links, scene buttons, gestures and keyboard navigation.
const points=Array.from({length:6},(_,index)=>{
 const b=document.createElement('button');
 const label=names[Math.floor(index/2)]+(index%2?' · видео':' · приложение');
 b.setAttribute('aria-label',label);b.title=label;b.onclick=()=>go(index);$('.track').append(b);return b;
});
function motion(el,axis,direction){
 if(reduced.matches)return;
 el.getAnimations().forEach(x=>x.cancel());
 animate(el,[
  {opacity:.25,transform:'translate'+axis+'('+(direction*(axis==='X'?60:35))+'px) scale(.982)'},
  {opacity:1,transform:'none'}
 ],{duration:420,easing:'cubic-bezier(.16,.76,.19,1)'});
}
function writeHash(hash){
 const u=new URL(location.href);u.hash=hash;
 for(const k of ['demo','audience','counts','limit','period','level'])u.searchParams.delete(k);
 try{history.replaceState(null,'',u.href)}catch{}
}
function address(){return keys[scene]+(indicator()?'-video':'')}
function go(n,axis='Y',save=true){
 if(n<0||n>5||step===n)return;
 const before=step,previous=before>=0?selected():null;
 step=n;scene=Math.floor(n/2);
 changeAt=performance.now();restore=false;
 const active=selected();
 if(previous&&previous.contains(document.activeElement))deck.focus({preventScroll:true});
 if(!indicator())video.pause();
 for(const el of [...apps,movie])el.hidden=el!==active;
 active.scrollTop=0;deck.scrollTop=0;
 switches.forEach((b,i)=>press(b,i===scene));
 points.forEach((b,i)=>{
  b.classList.toggle('current',i===step);
  if(i===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
 });
 if(indicator())watch();
 else if(scene===0)scan();
 else if(scene===2){
  $$('.columns .bar').forEach((el,i)=>animate(el,[{transform:'scaleY(.04)'},{transform:'scaleY(1)'}],{duration:600,delay:i*65,easing:'cubic-bezier(.15,.83,.3,1)',fill:'backwards'}));
 }
 if(before>=0)motion(indicator()?$('.cinematic'):active.firstElementChild.nextElementSibling||active.firstElementChild,axis,n<before?-1:1);
 $('.wheel-hint').textContent=step===5?'К началу':indicator()?'Прокрутите дальше':'Прокрутите к видео';
 $('.swipe-hint').textContent=step===5?'К началу':indicator()?'Свайп дальше':'Свайп вверх к видео';
 $('#prev').setAttribute('aria-label',n===0?'Последний фрагмент':'Назад · '+points[n-1].title);
 $('#next').setAttribute('aria-label',n===5?'К началу':'Дальше · '+points[n+1].title);
 document.title=names[scene]+(indicator()?' · Видео':'')+' — ИИ-среда F2C';
 if(save)writeHash(address());
 if(active.scrollHeight-active.clientHeight>2)active.classList.add('tall-content');
 else active.classList.remove('tall-content');
}
window.addEventListener('resize',()=>{const el=selected();el.classList.toggle('tall-content',el.scrollHeight-el.clientHeight>2)});
function stepBy(d){go((step+d+6)%6)}
function sceneBy(d){go(((scene+d+3)%3)*2,'X')}
switches.forEach((b,i)=>b.onclick=()=>go(i*2,'X'));
for(const b of $$('[data-watch]'))b.onclick=()=>go(scene*2+1);
$('#proceed').onclick=()=>sceneBy(1);
$('#return').onclick=()=>go(2*scene);
$('#prev').onclick=()=>stepBy(-1);
$('#next').onclick=()=>stepBy(1);
function openPanel(id,keep=false){
 if(!popups.includes(id))return;
 for(const key of popups)$('#'+key).hidden=key!==id;
 for(const tab of $$('.jump button')){
  tab.classList.toggle('active',tab.dataset.panel===id);press(tab,tab.dataset.panel===id)
 }
 if(id!=='video')$('#chapter').pause();
 if(id==='contacts'&&(!extras.open||!$('#topic').value)){
  $('#topic').value=['ktru','pendulum','summary'][scene];$('#topic').dispatchEvent(new Event('change'));
 }
 $('#extras-title').textContent=({demo:'Приложения',video:'Видеотека',contacts:'Контакты'})[id];
 if(!extras.open)extras.showModal();
 extras.scrollTop=0;
 requestAnimationFrame(()=>{extras.scrollTop=0});
 if(!keep)writeHash(id)
}
for(const btn of $$('[data-panel]'))btn.onclick=()=>openPanel(btn.dataset.panel);
for(const btn of $$('[data-close]'))btn.onclick=()=>btn.closest('dialog').close();
for(const dialog of [details,extras]){
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 });
 dialog.addEventListener('close',()=>{
  if(dialog===extras){$('#chapter').pause();if(popups.includes(location.hash.slice(1)))writeHash(address())}
  if(dialog.contains($('#alert')))document.body.append($('#alert'));
 })
}
function route(){
 const id=location.hash.slice(1);
 if(popups.includes(id)){
  if(step<0)go(0,'Y',false);
  openPanel(id,true);return;
 }
 if(extras.open)extras.close();
 const target=keys.indexOf(id.replace(/-video$/,''));
 go(target===-1?0:target*2+(id.endsWith('-video')?1:0),'Y',false);
}
window.addEventListener('hashchange',route);
route();
// Wheel acceleration is grouped into a single gesture so a trackpad cannot skip a scene.
function canScroll(d){
 const el=selected();
 if(el.scrollHeight-el.clientHeight<3)return false;
 return d>0?el.scrollTop+el.clientHeight<el.scrollHeight-2:el.scrollTop>1;
}
let accum=0,lastWheel=-1,locked=false,axis='';
window.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||anyModal()||tall()||e.target.closest('input:focus,select,textarea'))return;
 const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY);
 const delta=(horizontal?e.deltaX:e.deltaY)*(e.deltaMode===1?17:e.deltaMode===2?innerHeight:1);
 if(!delta)return;
 if(!horizontal&&canScroll(delta)&&selected().contains(e.target)){lastWheel=performance.now();locked=true;axis='Y';return}
 e.preventDefault();
 const now=performance.now(),dir=horizontal?'X':'Y',gap=now-lastWheel;
 if(gap>163||axis!==dir||accum*delta<0){accum=0;locked=false}
 lastWheel=now;axis=dir;
 if(locked||(gap<380&&now-changeAt<380&&now-gap>0))return;
 accum+=delta;
 if(Math.abs(accum)<32)return;
 locked=true;
 if(horizontal)sceneBy(Math.sign(accum));
 else if(!(step===0&&accum<0))stepBy(Math.sign(accum));
},{passive:false});
let touch=null;
const touchArea=$('.showroom');
touchArea.addEventListener('touchstart',e=>{
 touch=null;
 if(e.touches.length!==1||anyModal()||tall()||e.target.closest('input,textarea,select,.handle,.player-tools,a'))return;
 const {clientX:x,clientY:y}=e.touches[0];
 touch={x,y,at:performance.now(),top:selected().scrollTop,inside:selected().contains(e.target)}
},{passive:true});
touchArea.addEventListener('touchcancel',()=>touch=null);
touchArea.addEventListener('touchend',e=>{
 if(!touch||anyModal()||e.touches.length||window.visualViewport?.scale>1.05)return;
 const start=touch;touch=null;
 const x=start.x-e.changedTouches[0].clientX,y=start.y-e.changedTouches[0].clientY;
 if(performance.now()-start.at>1350||Math.max(Math.abs(x),Math.abs(y))<39)return;
 if(Math.abs(x)>1.16*Math.abs(y)){sceneBy(Math.sign(x));return}
 if(start.inside&&(canScroll(y)||Math.abs(selected().scrollTop-start.top)>3)){
  if(Math.abs(selected().scrollTop-start.top)<3)selected().scrollBy({top:y*1.35,behavior:'smooth'});
  return
 }
 if(step!==0||y>0)stepBy(Math.sign(y));
},{passive:true});
document.addEventListener('keydown',e=>{
 if(anyModal()||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,textarea,select')||e.repeat)return;
 if(e.key==='Escape'&&indicator()&&!tall()){go(2*scene);return}
 if(e.key===' '&&indicator()&&!e.target.closest('button,a')){e.preventDefault();toggle();return}
 if(tall())return;
 const key=e.key;
 if(['1','2','3'].includes(key)){go((Number(key)-1)*2,'X');return}
 if(key==='ArrowLeft'||key==='ArrowRight'){e.preventDefault();sceneBy(key==='ArrowRight'?1:-1);return}
 if(key==='Home'||key==='End'){e.preventDefault();go(key==='Home'?0:5);return}
 if(['ArrowDown','ArrowUp','PageDown','PageUp'].includes(key)){
  e.preventDefault();
  const d=key.endsWith('Down')?1:-1;
  if(canScroll(d))selected().scrollBy({top:d*.65*selected().clientHeight,behavior:reduced.matches?'auto':'smooth'});
  else stepBy(d)
 }
});
})();
