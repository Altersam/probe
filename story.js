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
// The two devices remember separate configurations. Prices are illustrative.
const models={
 laptop:{
  title:'Ноутбук',nouns:['ноутбука','ноутбуков','ноутбуков'],
  sizes:['14','15,6','16'],ram:[8,16,32],prices:[60000,70000,75000],premium:[-5000,0,12000],
  codes:['141','165','139'],scale:[.88,1,1.055],spec:1,mem:1
 },
 tablet:{
  title:'Планшетный компьютер',nouns:['планшета','планшетов','планшетов'],
  sizes:['10,5','11','12'],ram:[4,8,16],prices:[28000,35000,43000],premium:[-4000,0,9000],
  codes:['152','152','152'],scale:[.84,.93,1],spec:1,mem:1
 }
};
let product='laptop',qty=25;
const device=$('#device'),quantity=$('#quantity'),desk=$('#ktru-app'),card=$('#card-app');
const insert=(el,str)=>{if(el.textContent!==String(str))el.textContent=str};
const docChoice=()=>{
 const model=models[product],{title,mem,spec}=model,tablet=product==='tablet';
 const size=model.sizes[spec],ram=model.ram[mem],unit=model.prices[spec]+model.premium[mem];
 const code='26.20.11.110-00000'+model.codes[spec];
 const diag='от '+size+'″'+(tablet?' до '+['11','12','13'][spec]+'″ (не вкл.)':'');
 return {title,model,tablet,ram,size,unit,code,diag}
};
const selection=$('.selection'),scanning=$('.scanner');
const updateIcon=(el,id)=>$('use',el).setAttribute('href','#'+id);
let resultAnimation=null,scanAnimation=null;
function scan(fast=false){
 if(reduced.matches)return;
 scanAnimation?.cancel();resultAnimation?.cancel();
 const t=fast?640:1040;
 scanAnimation=scanning.animate([
  {transform:'translateY(0)',opacity:0},{opacity:.9,offset:.24},{opacity:.75,offset:.59},
  {transform:'translateY('+(device.clientHeight*.755)+'px)',opacity:0}
 ],{duration:t*.78,easing:'cubic-bezier(.36,.15,.3,.95)'});
 resultAnimation=selection.animate([
  {opacity:0,transform:'translateY(17px) scale(.96)'},
  {opacity:1,transform:'none'}
 ],{duration:t*.60,delay:t*.42,fill:'backwards',easing:'cubic-bezier(.16,.76,.14,1)'});
 animate($('.found i'),[{scale:'.3',opacity:.1},{scale:'1',opacity:1}],{duration:380,delay:t*.54,fill:'backwards',easing:'cubic-bezier(.15,.83,.3,1.25)'});
}
function displayOrder(change){
 const {model,tablet,ram,size,unit,code,diag,title}=docChoice();
 device.dataset.product=product;desk.dataset.product=product;
 const prev=$('.hardware:not([aria-hidden=true])');
 const next=$(tablet?'.hardware.tab':'.hardware.pc');
 if(prev!==next){
  prev.setAttribute('aria-hidden','true');next.removeAttribute('aria-hidden');
  const img=$('.computer img');
  img.src=$('img',next).src;
  animate(img,[{opacity:.3,transform:'translateX(6px)'},{opacity:1,transform:'none'}],{duration:440});
 }
 $('.ordered.pc').hidden=tablet;$('.ordered.tab').hidden=!tablet;
 $('#diagonal-label').textContent=tablet?'Диагональ':'Диагональ от';
 $('#card-h').textContent=tablet?'Планшет':title;
 $('#navigation-row').hidden=$('#built-in').hidden=!tablet;
 insert($('#inches'),size+'″');insert($('#ram-flag'),ram+' ГБ');
 insert($('#code'),code);insert($('#ref span'),code);
 $('#ref').href='https://tzfz.ru/ktru/'+code;
 $('#order-qty').textContent=qty+' шт.';
 insert($('#unit'),money(unit));insert($('#cost'),money(qty*unit));
 $('#estimate').innerHTML=qty+' шт. <span>×</span> '+money(unit)+' <span>=</span> <b>'+money(qty*unit)+'</b>';
 $('#diagonal').textContent=diag;
 $('#ram-selected').textContent='от '+ram+' ГБ';
 insert($('#what'),qty+' '+plural(qty,...model.nouns));
 $('#minus').disabled=qty<=1;
 $('#plus').disabled=qty>=999;
 $$('[data-type]').forEach(b=>press(b,b.dataset.type===product));
 $$('[data-size]').forEach((b,i)=>{press(b,model.spec===i);insert(b,model.sizes[i]+'″')});
 $$('[data-ram]').forEach((b,i)=>{press(b,model.mem===i);insert(b,model.ram[i])});
 device.style.setProperty('--device-size',model.scale[model.spec]);
 if(change==='ram'||change==='type'){
  animate($('.mem-badge'),[{scale:'.89',opacity:.5},{scale:'1.045',opacity:1},{scale:'1',opacity:1}],{duration:520});
  animate(next.querySelector('.shine'),[{opacity:0},{opacity:.55},{opacity:0}],{duration:640});
 }
 if(change==='size'||change==='type')animate($('.ruler'),[{translate:'-11px 0',opacity:.4},{translate:'0 0',opacity:1}],{duration:440});
 if(change==='qty'||change==='type')animate($('#what'),[{opacity:.36,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:280});
 if(change==='qty'){
  animate($('#estimate b'),[{opacity:.65,translate:'0 3px'},{opacity:1,translate:'0 0'}],{duration:195});
 }else if(change)scan(change!=='type');
}
function setQty(n,normalize=true){
 const before=qty;
 qty=clamp(Math.trunc(Number(n))||1,1,999);
 if(normalize)quantity.value=String(qty);
 if(before!==qty)displayOrder('qty');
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
function setKind(kind){if(product!==kind){product=kind;displayOrder('type')}}
$$('[data-type]').forEach(b=>b.onclick=()=>setKind(b.dataset.type));
$$('[data-size]').forEach((b,i)=>b.onclick=()=>{models[product].spec=i;displayOrder('size')});
$$('[data-ram]').forEach((b,i)=>b.onclick=()=>{models[product].mem=i;displayOrder('ram')});
for(const el of [$('#copy-code'),$('#copy-order')])el.onclick=async()=>{
 await copyText(docChoice().code,'Код КТРУ скопирован');
 updateIcon(el,'check');setTimeout(()=>updateIcon(el,'copy'),1200);
};
$('#review').onclick=$('#build').onclick=()=>go(1);
$('#edit').onclick=()=>go(0);
$('#sheet').onclick=()=>{
 const {size,code,unit,ram,tablet,title,diag}=docChoice();
 csv('KTRU-'+code+'-'+qty,[
 ['Наименование','Пример КТРУ','Диагональ, дюймы','ОЗУ от, ГБ',...(tablet?['Встроенная память от, ГБ','ГЛОНАСС']:[]),'Количество, шт.','Условная цена, руб.','Сумма, руб.','Карточка в справочнике'],
 [title,code,diag,ram,...(tablet?[120,'Да']:[]),qty,unit,unit*qty,$('#ref').href],
 ['Демонстрационный черновик. Цены условные. Проверьте позицию и характеристики в ЕИС.']
 ]);
 notify('Черновик CSV · '+qty+' шт. · '+money(unit*qty));
};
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
// The same stage and player serve every chapter. The curtains cover decoding/seeking.
const names=['Закупки КТРУ','Маятник Ньютона','Дашборд директора'];
const keys=['ktru','pendulum','director'];
const routes=['ktru','card','ktru-video','pendulum','pendulum-video','director','director-video'];
const titles=['Закупки КТРУ','Готовая карточка','Закупки · видео','Маятник Ньютона','Маятник · видео','Дашборд директора','Дашборд · видео'];
const captions=['Из ролика · пример с ноутбуками','Опыт на уроке физики','Сводка на телефоне директора'];
const apps=keys.map(name=>$('#'+name+'-app'));
const movie=$('.showing'),player=$('#player'),video=$('#snippet'),seek=$('#seek'),still=$('.still');
const extras=$('#extras'),deck=$('.deck'),switches=$$('[data-scene]'),bridge=$('.bridge');
const popups=['demo','video','contacts'];
const screens=[desk,card,movie,apps[1],movie,apps[2],movie],owners=[0,0,0,1,1,2,2];
const startIndex=[0,3,5],filmIndex=[2,4,6],lengths=[6.72,2.48,7.12];
const indicator=(n=step)=>screens[n]===movie;
const selected=()=>screens[step];
const anyModal=()=>!!$('dialog[open]');
const tall=()=>document.fullscreenElement||video.webkitDisplayingFullscreen;
const time=seconds=>'0:'+String(Math.max(0,seconds)).padStart(2,'0');
let scene=0,step=-1,restore=false,paused=false,clip=-1,auto=false,job=null;
// Warm up only lightweight first-frame posters. Movies load on demand.
const covers=keys.map(name=>{
 const img=new Image();img.decoding='async';img.src=local('frames/'+name+'-in.webp');return img
});
function ctrl(){
 player.classList.toggle('paused',video.paused);
 player.classList.toggle('at-end',video.ended);
 $('#playback').setAttribute('aria-label',video.paused?(video.ended?'Повторить':'Смотреть'):'Пауза');
 updateIcon($('#playback'),video.paused?(video.ended?'again':'play'):'pause');
 updateIcon($('#on-image'),video.ended?'again':'play');
}
function progress(){
 const duration=video.duration||lengths[clip]||0;
 const pan=clip===0?(video.currentTime<3.86?'0%':video.currentTime<5.12?'43%':'100%'):'50%';
 if(player.style.getPropertyValue('--pan')!==pan)player.style.setProperty('--pan',pan);
 const label=time(video.ended?Math.round(duration):Math.floor(video.currentTime));
 if($('#clock').value!==label)$('#clock').value=label;
 insert($('#length'),time(Math.round(duration)));
 if(duration>0){
  seek.value=Math.round(video.currentTime/duration*1000);
  seek.setAttribute('aria-valuetext',fmt(video.currentTime,1)+' из '+fmt(duration,1)+' с');
 }
}
function play(){
 if(!indicator()||anyModal()||document.hidden||clip!==scene)return;
 if(video.ended)video.currentTime=0;
 video.muted=true;
 video.play().catch(e=>{if(e.name!=='AbortError')ctrl()});
}
function toggle(){
 if(video.paused){paused=false;play()}else{paused=true;video.pause()}
}
function cover(i){
 still.src=covers[i].src;
 player.style.setProperty('--pan',i===0?'0%':'50%');
 player.classList.add('loading');
 insert($('#short-name'),names[i]);
 insert($('#proceed span'),i===2?'К закупкам':names[i+1]);
 insert($('#note'),captions[i]);
 video.setAttribute('aria-label',captions[i]);
 $('#clock').value='0:00';$('#length').textContent=time(Math.round(lengths[i]));seek.value=0;
}
function prepare(i){
 video.pause();cover(i);
 if(clip!==i){
  clip=i;video.dataset.id=keys[i]+'-cut';
  video.poster=still.src;
  video.src=local('media/'+video.dataset.id+'.mp4');
  video.load();
 }else if(video.readyState>0){video.currentTime=0}
 player.classList.remove('paused','at-end');
 updateIcon($('#playback'),reduced.matches&&!auto?'play':'pause');
}
function uncover(){
 if(!indicator()||clip!==scene||video.readyState<2||video.seeking)return;
 player.classList.remove('loading')
}
function watch(){
 if(clip!==scene)prepare(scene);
 paused=reduced.matches&&!auto;
 if(!paused)play();
 uncover();progress();ctrl()
}
seek.oninput=()=>{if(video.duration)video.currentTime=Number(seek.value)/1000*video.duration};
$('#on-image').onclick=$('#playback').onclick=toggle;
$('#frame-mode').onclick=()=>{
 const full=player.classList.toggle('wide');
 press($('#frame-mode'),full);
 $('#frame-mode').setAttribute('aria-label',full?'Приблизить интерфейс':'Показать полный кадр');
 updateIcon($('#frame-mode'),full?'size':'monitor');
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
for(const event of ['playing','loadeddata','seeked','canplay'])video.addEventListener(event,uncover);
for(const event of ['pause','play','playing','ended'])video.addEventListener(event,ctrl);
video.addEventListener('ended',()=>{
 if(!auto||!indicator())return;
 if(step===6){stopShow();return}
 later(560,()=>go(step+1));
});
video.addEventListener('error',()=>{
 if(!video.dataset.id)return;
 stopShow();
 $('#note').textContent='Видео недоступно. ';
 const a=document.createElement('a');a.textContent='Скачать MP4 ↓';a.href=video.src;a.download=video.dataset.id+'.mp4';
 $('#note').append(a);ctrl()
});
function suspend(){
 if(document.hidden||anyModal()){
  if(auto)stopShow();
  if(!video.paused)restore=true;
  video.pause();
 }else if(restore&&!paused&&!job){restore=false;play()}
}
document.addEventListener('visibilitychange',suspend);
for(const dialog of $$('dialog'))new MutationObserver(suspend).observe(dialog,{attributes:true,attributeFilter:['open']});
const points=titles.map((title,i)=>{
 const b=document.createElement('button');
 b.setAttribute('aria-label',title);b.title=title;b.onclick=()=>go(i);$('.track').append(b);return b;
});
function writeHash(hash){
 const u=new URL(location.href);u.hash=hash;
 for(const k of ['demo','audience','counts','limit','period','level'])u.searchParams.delete(k);
 try{history.replaceState(null,'',u.href)}catch{}
}
const address=()=>routes[step];
const cursors=['К карточке','К видео','К маятнику','К видео','К дашборду','К видео','К началу'];
const physics=window.labPhysics;
let pending=null;
function reflect(stepIndex){
 const owner=owners[stepIndex];
 switches.forEach((b,i)=>press(b,owner===i));
 points.forEach((b,i)=>{
  b.classList.toggle('current',i===stepIndex);
  if(i===stepIndex)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
 });
 $('.wheel-hint').textContent=stepIndex===6?'К началу':'Прокрутите '+cursors[stepIndex].toLowerCase();
 $('.swipe-hint').textContent=cursors[stepIndex];
 $('#prev').setAttribute('aria-label','Назад · '+titles[(stepIndex+6)%7]);
 $('#next').setAttribute('aria-label','Дальше · '+titles[(stepIndex+1)%7]);
}
function settle(n,save=true){
 step=n;scene=owners[n];
 const target=screens[n];
 for(const el of new Set(screens)){
  el.hidden=el!==target;el.inert=el!==target;el.classList.remove('moving');
  el.style.removeProperty('z-index');
 }
 target.classList.toggle('tall-content',target.scrollHeight-target.clientHeight>2);
 physics.active(n===3);
 if(indicator())watch();
 else video.pause();
 reflect(n);
 document.title=titles[n]+' — ИИ-среда F2C';
 if(save&&!extras.open)writeHash(address());
 if(auto)runSegment();
}
function box(el){
 const r=el.getBoundingClientRect();
 return {x:r.x+r.width*.5,y:r.y+r.height*.5,w:r.width,h:r.height}
}
const ease='cubic-bezier(.42,0,.2,1)';
const soft='cubic-bezier(.24,.67,.19,1)';
const blend='cubic-bezier(.45,.02,.34,1)';
const tr=(x,y,k=1,angle=0)=>'translate3d('+x+'px,'+y+'px,0) scale('+k+') rotate('+angle+'deg)';
const id=tr(0,0);
function add(el,keys,easing=ease){
 if(!el)return;
 const anim=el.animate(keys,{duration:job.duration,easing,fill:'both'});
 anim.pause();anim.currentTime=0;
 job.parts.push(anim);
}
function emerge(el,delay=.12,dx=0,dy=25,scale=1){
 if(!el)return;
 const base=getComputedStyle(el).transform;
 const start=tr(dx,dy,scale)+(base==='none'?'':' '+base);
 add(el,[{opacity:0,transform:start},{opacity:0,transform:start,offset:delay,easing:soft},{opacity:1,transform:base}], 'linear')
}
function vanish(el,dx=0,dy=-30,scale=.96,end=.4){
 if(!el)return;
 const base=getComputedStyle(el).transform;
 const out=tr(dx,dy,scale)+(base==='none'?'':' '+base);
 add(el,[{opacity:1,transform:base,easing:'ease-in-out'},{opacity:0,transform:out,offset:end},{opacity:0,transform:out}],'linear')
}
function stageElement(tag,style,cx,cy,w,h){
 const el=document.createElement(tag),r=job.bounds;
 el.className=style;
 Object.assign(el.style,{left:(cx-r.x+r.w/2-w/2)+'px',top:(cy-r.y+r.h/2-h/2)+'px',width:w+'px',height:h+'px'});
 $('.orb-track').append(el);
 return el
}
function matchDevice(){
 const a=$('.hardware:not([aria-hidden=true]) img'),b=$('.ordered:not([hidden])');
 const toCard=job.to===1,from=toCard?a:b,to=toCard?b:a;
 const r=box(from),s=box(to);
 const sprite=stageElement('img','flying-device',s.x,s.y,s.w,s.h);
 sprite.src=to.src;
 add(from,[{opacity:0},{opacity:0}]);
 add(to,[{opacity:0},{opacity:0}]);
 add(sprite,[{transform:tr(r.x-s.x,r.y-s.y,r.w/s.w)},{transform:tr((r.x-s.x)*.5,(r.y-s.y)*.5-22,(1+r.w/s.w)/2,toCard?-3:3),offset:.5},{transform:id}],ease);
 if(toCard){
  vanish($('.intro'),-50,-10);vanish($('.setup'),-40,25);
  vanish(selection,16,-24,.88);vanish($('.ruler'),0,-18);vanish($('.mem-badge'),0,-18);
  emerge($('.receipt'),.23,0,45,.84);
  for(const [i,row] of $$('.purchase-facts dl>div:not([hidden])').entries())emerge(row,.35+i*.047,21,0);
  emerge($('.doc-label'),.42,-20,0);emerge($('.bill'),.5,0,13);emerge($('.launch'),.52,0,15);
 }else{
  vanish($('.receipt'),0,48,.85);
  emerge($('.intro'),.31,-40,0);emerge($('.setup'),.36,-35,12);
  for(const el of [selection,$('.ruler'),$('.mem-badge')])emerge(el,.54,0,11,.96);
 }
}
function expandMovie(){
 const origin=job.from===0?$('#machine'):job.from===1?$('.receipt'):job.from===3?$('#model'):$('.report');
 const a=box(origin),v=box(player);
 const ratio=clamp(Math.min(a.w/v.w,a.h/v.h),.30,.9);
 const start=tr(a.x-v.x,a.y-v.y+9,ratio);
 add(player,[{transform:start,opacity:0},{transform:start,opacity:0,offset:.12},
  {opacity:1,offset:.64},{transform:id,opacity:1}],ease);
 add(origin,[{transform:getComputedStyle(origin).transform,opacity:1},{transform:tr((v.x-a.x)*.74,(v.y-a.y)*.74,1.08),opacity:0,offset:.88},{opacity:0,transform:tr((v.x-a.x)*.74,(v.y-a.y)*.74,1.08)}]);
 for(const el of $$('.intro,.setup,.actions-dir,.today,.launch,.request .speaker,#heading,.meter,.request .demo-action,.physics,.instruments,.mem-badge,.ruler,.selection',job.before))vanish(el,0,-18,.98);
 emerge($('.movie-top'),.43,0,-23);emerge($('.movie-base'),.45,0,18);
}
function constellation(){
 const r=job.bounds,mobile=r.w<760;
 const start=job.from===2?box(player):r;
 const spheres=$$('#weights>g>g use:first-child');
 const plane=box($('#pendulum'));
 // The five landing points are the projected centers of the actual balls.
 const targets=spheres.map((el,i)=>{
  const g=el.closest('[data-i]'),v=g.transform.baseVal.consolidate().matrix;
  return {x:plane.x+plane.w*(v.e/1000-.5),y:plane.y+plane.h*(v.f/600-.5),w:plane.w*.1024}
 });
 const p=job.before;
 if(p===movie)vanish(player,0,-Math.min(95,r.h*.15),.53,.52);else vanish(p.querySelector('.shell,.order-shell')||p,0,24,.87);
 const halo=$('.halo');
 add(halo,[{opacity:0,transform:tr(0,0,.12)},{opacity:.95,transform:tr(0,0,.64),offset:.39},{opacity:0,transform:tr(0,0,1.55)}],blend);
 for(const [i,t] of targets.entries()){
  const x=i-2;
  const ball=stageElement('img','orb',t.x,t.y,t.w,t.w);
  ball.src=$('#'+(i===0?'left-silver':i===4?'right-silver':'silver')).getAttribute('href');
  const lead=Math.abs(x)*.025;
  const origin=tr(start.x+x*start.w*.037-t.x,start.y-t.y,.25);
  const midX=r.x+x*(mobile?.159:.115)*r.w,midY=r.y-(.075-.044*x*x)*r.h;
  const mid=tr(midX-t.x,midY-t.y,mobile?1.38:1.55,x*8);
  add(ball,[{opacity:0,transform:origin},{opacity:0,transform:origin,offset:.05+lead},{opacity:1,offset:.25},
   {opacity:1,transform:mid,offset:.395+lead},{opacity:1,transform:id,offset:.855+lead},
   {opacity:1,transform:id,offset:.93},{opacity:0,transform:id}],blend);
 }
 add($('#weights'),[{opacity:0},{opacity:0,offset:.90},{opacity:1,offset:.96},{opacity:1}],blend);
 for(const el of $$('#rig-back,#rig-front,#wires,#contacts-layer'))add(el,[{opacity:0},{opacity:0,offset:.40},{opacity:1,offset:.95},{opacity:1}],blend);
 for(const el of $$('.request .speaker,#heading,.meter,.request .demo-action,.physics,.instruments',apps[1]))emerge(el,.49,0,26);
}
function chartArrival(){
 const chartBars=$$('.columns .bar');
 const start=job.before===movie?box(player):job.bounds;
 const r=job.bounds;
 if(job.before===movie)vanish(player,0,-44,.73,.48);
 else vanish($('.presentation,.shell,.order-shell',job.before),-48,-15,.94);
 emerge($('.report'),.37,0,30,.93);emerge($('.today'),.42,-18,14);emerge($('.actions-dir'),.42,-20,18);
 $('.report').getBoundingClientRect();
 for(const [i,bar] of chartBars.entries()){
  const target=job.targets[i],d=i*.022,x=i-3;
  const a=stageElement('span','lift-bar'+(bar.parentElement.classList.contains('flag')?' rose':''),target.x,target.y,target.w,target.h);
  const p1=tr(start.x+x*Math.min(start.w*.062,47)-target.x,start.y-target.y,.18)+' scaleY(.5)';
  const p2=tr(r.x+x*r.w*.081-target.x,r.y+Math.cos(i*.89)*r.h*.067-target.y,1.12)+' scaleY(1.13)';
  add(a,[{opacity:0,transform:p1},{opacity:0,transform:p1,offset:.05+d},{opacity:1,transform:p2,offset:.37+d},
   {opacity:1,transform:id,offset:.81+d},{opacity:0,transform:id}],blend);
  add(bar,[{opacity:0},{opacity:0,offset:.78+d},{opacity:1}],blend);
 }
 emerge($('.totals'),.49,0,12);emerge($('.insight'),.53,0,12)
}
function compose(){
 const {from,to,before,after,axis}=job;
 const direction=to>=from?1:-1;
 if(before===movie){
  vanish($('.movie-top'),0,-28,.96,.32);
  vanish($('.movie-base'),0,25,.96,.31)
 }
 const temporal=axis==='X'?0:direction;
 const x=axis==='X'?direction*74:0;
 add(after,[{opacity:0},{opacity:0,offset:.06},{opacity:1,offset:.82},{opacity:1}],blend);
 if((to===1&&from===0)||(from===1&&to===0)){matchDevice();return}
 if(indicator(to)){expandMovie();return}
 if(to===3){constellation();return}
 if(to===5){chartArrival();return}
 const incoming=after.querySelector('.shell,.order-shell');
 if(before===movie){
  const v=box(player),a=box(to===1?$('.receipt'):$('#machine'));
  const dest=tr((a.x-v.x)*.77,(a.y-v.y)*.77,.62);
  add(player,[{transform:id,opacity:1},{transform:dest,opacity:0}],ease)
 }else vanish(before.querySelector('.shell,.presentation,.order-shell'),-x,-temporal*46,.9);
 emerge(incoming,.31,x,temporal*38,.92)
}
// A transition is built once. The browser compositor runs all layers on a shared
// timeline. Dragging and reversing seek this same timeline without remounting.
function begin(n,axis='Y',save=true){
 const before=selected(),after=screens[n];
 if(n===step||job||!after)return;
 if(auto&&n===3)physics.show();
 if(before===after&&!reduced.matches){
  // Non-adjacent shortcuts between clips retain the previous visible frame.
  const windowBox=$('.aperture'),r=windowBox.getBoundingClientRect();
  const layer=document.createElement('canvas'),ctx=layer.getContext('2d');
  if(video.videoWidth&&video.readyState>=2){
   layer.width=video.videoWidth;layer.height=video.videoHeight;
   ctx.drawImage(video,0,0);
   const style=getComputedStyle(video);
   Object.assign(layer.style,{position:'absolute',inset:'0',width:r.width+'px',height:r.height+'px',
    objectPosition:style.objectPosition,objectFit:style.objectFit,pointerEvents:'none',zIndex:'3'});
   windowBox.append(layer);
   layer.animate([{opacity:1},{opacity:0}],{duration:570,easing:'ease-in-out',fill:'both'}).finished.then(()=>layer.remove(),()=>layer.remove());
  }
  for(const el of $$('.movie-top,.movie-base'))animate(el,[{opacity:.04,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:520});
 }
 if(reduced.matches||before===after){
  if(indicator(n))prepare(owners[n]);
  settle(n,save);return
 }
 const duration=n===3?1380:n===5?1160:n===1||step===1?940:860;
 job={from:step,to:n,axis,save,before,after,parts:[],duration,dir:1,bounds:box(deck),drag:false};
 if(before.contains(document.activeElement))deck.focus({preventScroll:true});
 before.inert=true;after.inert=true;after.hidden=false;after.scrollTop=0;
 before.style.zIndex='1';after.style.zIndex='2';after.style.opacity='0';
 deck.classList.add('in-motion');
 physics.active(false);if(before===movie){job.resume=!video.paused;video.pause()}
 if(indicator(n))prepare(owners[n]);
 if(n===3){physics.fit()}
 if(n===5)job.targets=$$('.columns .bar').map(box);
 compose();after.style.removeProperty('opacity');
}
function fraction(){
 if(!job)return 0;
 return clamp((job.parts[0]?.currentTime||0)/job.duration,0,1)
}
function finish(target){
 if(!job)return;
 const tx=job,committed=target===tx.to;
 job=null;
 for(const a of tx.parts){a.onfinish=null;a.cancel()}
 $('.orb-track').replaceChildren();deck.classList.remove('in-motion');
 if(committed)settle(tx.to,tx.save);
 else{
  tx.after.hidden=true;tx.after.inert=true;tx.before.inert=false;
  for(const el of [tx.before,tx.after])el.style.removeProperty('z-index');
  physics.active(step===3);
  if(indicator()&&tx.resume)play();
  reflect(step)
 }
 const request=pending;pending=null;
 if(request&&request.n!==step)go(request.n,request.axis,request.save)
}
function run(dir=1){
 if(!job)return;
 const tx=job;tx.drag=false;tx.dir=dir;
 const endpoint=dir===1?tx.to:tx.from;
 if(!tx.parts.length||dir===-1&&fraction()<=.001||dir===1&&fraction()>=.999){finish(endpoint);return}
 const speed=dir>0?1:-1.4;
 for(const anim of tx.parts){anim.playbackRate=speed;anim.play()}
 tx.parts[0].onfinish=()=>{if(tx===job&&!tx.drag&&tx.dir===dir)finish(endpoint)};
 reflect(endpoint)
}
function go(n,axis='Y',save=true){
 if(!screens[n]||tall())return;
 if(job){
  if(n===job.from||n===job.to){pending=null;run(n===job.from?-1:1)}
  else{pending={n,axis,save};if(job.drag)run(fraction()>.5?1:-1)}
  return
 }
 if(step===n)return;
 if(step===-1){if(indicator(n))prepare(owners[n]);settle(n,save);if(n===0)scan();return}
 begin(n,axis,save);run()
}
function stepBy(d){go((step+d+7)%7)}
function sceneBy(d){go(startIndex[(scene+d+3)%3],'X')}
switches.forEach((b,i)=>b.onclick=()=>go(startIndex[i],'X'));
for(const b of $$('[data-watch]'))b.onclick=()=>go(filmIndex[scene]);
$('#proceed').onclick=()=>sceneBy(1);
$('#return').onclick=()=>go(startIndex[scene]);
$('#prev').onclick=()=>stepBy(-1);
$('#next').onclick=()=>stepBy(1);
function openPanel(id,keep=false){
 stopShow();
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
for(const dialog of [extras]){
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
const playAll=$('#autoplay'),timers=new Set();
function later(ms,fn){
 const t=setTimeout(()=>{timers.delete(t);if(auto)fn()},ms);
 timers.add(t)
}
function stopShow(){
 if(!auto)return;
 auto=false;press(playAll,false);updateIcon(playAll,'play');
 $('span',playAll).textContent='Автопоказ';
 playAll.title='Запустить показ всей презентации';
 playAll.setAttribute('aria-label','Автопоказ');
 for(const t of timers)clearTimeout(t);
 timers.clear()
}
function runSegment(){
 if(!auto||job)return;
 const landed=step;
 const next=()=>{if(auto&&step===landed&&!job)go((step+1)%7)};
 if(indicator()){
  // Wait for the end of each actual clip, including on slow connections.
  later(3500,()=>{if(step===landed&&video.paused&&!job&&!video.ended)stopShow()});
  return
 }
 if(step===0){
  const first=product;
  later(1170,()=>setKind(first==='tablet'?'laptop':'tablet'));
  later(3000,()=>setKind(first));
  later(4850,next)
 }else if(step===1)later(2950,next);
 else if(step===3){
  later(11400,next)
 }else if(step===5){
  const original=picked;
  later(1620,()=>{picked=day?3:4;renderStats()});
  later(3520,()=>{picked=original;renderStats()});
  later(4970,next)
 }
}
playAll.onclick=()=>{
 if(auto){stopShow();return}
 auto=true;press(playAll,true);updateIcon(playAll,'pause');
 $('span',playAll).textContent='Остановить';
 playAll.title='Остановить автопоказ';playAll.setAttribute('aria-label',playAll.title);
 if(!job&&step===0)runSegment();else go(0)
};
document.addEventListener('pointerdown',e=>{if(!playAll.contains(e.target))stopShow()},{capture:true,passive:true});
document.addEventListener('click',e=>{if(e.isTrusted&&!playAll.contains(e.target))stopShow()},true);
function route(){
 const id=location.hash.slice(1);
 if(popups.includes(id)){
  if(step<0)go(0,'Y',false);
  openPanel(id,true);return;
 }
 if(extras.open)extras.close();
 const destination=routes.indexOf(id);
 go(destination===-1?0:destination,'Y',false)
}
window.addEventListener('hashchange',route);
window.addEventListener('resize',()=>{
 if(step<0)return;
 if(job&&!job.drag&&Math.abs(job.bounds.w-deck.clientWidth)>50)finish(job.dir===1?job.to:job.from);
 const el=selected();el.classList.toggle('tall-content',el.scrollHeight-el.clientHeight>2);
 if(step===3)physics.fit()
});
reduced.addEventListener('change',()=>{
 if(!reduced.matches)return;
 stopShow();if(job)finish(job.dir===1?job.to:job.from);if(indicator())video.pause()
});
function canScroll(d){
 const el=selected();
 if(el.scrollHeight-el.clientHeight<3)return false;
 return d>0?el.scrollTop+el.clientHeight<el.scrollHeight-2:el.scrollTop>1;
}
// Each wheel burst advances at most one stop. A counter-gesture reverses the live timeline.
let delta=0,lastWheel=-1,wheelSign=0,consumed=false,wheelAxis='';
function gesture(d,axis){
 if(job){
  if(job.drag||job.axis!==axis)return;
  const distance=job.to-job.from;
  const forward=(distance===-6||distance>0&&distance!==6);
  if(forward!==(d>0))run(-1);
  else if(job.dir<0)run(1);
  return
 }
 if(axis==='X'){sceneBy(d);return}
 if(step===0&&d<0)return;
 stepBy(d)
}
window.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||anyModal()||tall()||e.target.closest('input:focus,select,textarea'))return;
 const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY);
 const raw=(horizontal?e.deltaX:e.deltaY)*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1);
 if(!raw)return;
 stopShow();
 const sign=Math.sign(raw),axis=horizontal?'X':'Y',now=performance.now();
 const changed=now-lastWheel>192||sign!==wheelSign&&Math.abs(raw)>4;
 if(changed||lastWheel<0){delta=0;consumed=false;wheelSign=sign;wheelAxis=axis}
 lastWheel=now;
 if(!job&&!horizontal&&canScroll(raw)&&selected().contains(e.target)){consumed=true;return}
 e.preventDefault();
 if(consumed||axis!==wheelAxis||sign!==wheelSign)return;
 delta+=raw;
 if(Math.abs(delta)<19)return;
 consumed=true;gesture(sign,axis);
},{passive:false});
// Touch tracks the same Web Animations timeline. Releasing early settles back
// to the original page. Slower, longer drags can move in either direction.
const pad=$('.showroom');
let touch=null,quietUntil=0;
pad.addEventListener('touchstart',e=>{
 if(touch?.drag&&job?.drag)run(-1);
 touch=null;
 if(e.touches.length!==1||anyModal()||tall()||e.target.closest('input,textarea,select,.handle,.player-tools,a,#autoplay')||window.visualViewport?.scale>1.05)return;
 const {clientX:x,clientY:y}=e.touches[0];
 touch={x,y,t:performance.now(),drag:false,axis:null,top:selected().scrollTop,inside:selected().contains(e.target)}
},{passive:true});
function slide(e){
 if(!touch||e.touches.length!==1||anyModal())return;
 const a=touch,x=a.x-e.touches[0].clientX,y=a.y-e.touches[0].clientY;
 if(a.bypass)return;
 if(!a.axis){
  if(Math.max(Math.abs(x),Math.abs(y))<8)return;
  a.axis=Math.abs(x)>1.16*Math.abs(y)?'X':'Y';
  const d=a.axis==='X'?x:y;
  if(a.axis==='Y'&&a.inside&&(canScroll(d)||Math.abs(selected().scrollTop-a.top)>2)){a.bypass=true;return}
  if(job){a.bypass=true;return}
  a.sign=Math.sign(d);
  a.target=a.axis==='X'?startIndex[(scene+a.sign+3)%3]:(step+a.sign+7)%7;
  if(a.axis==='Y'&&step===0&&a.sign===-1){a.bypass=true;return}
  a.distance=clamp((a.axis==='X'?innerWidth:deck.clientHeight)*.56,155,415);
  if(!reduced.matches&&screens[step]!==screens[a.target]){
   begin(a.target,a.axis);
   if(job){job.drag=true;a.drag=true}
  }
 }
 if(!a.drag||!job?.drag)return;
 const dist=(a.axis==='X'?x:y)*a.sign;
 const k=clamp((dist-6)/a.distance,0,.996);
 for(const anim of job.parts)anim.currentTime=k*job.duration;
}
pad.addEventListener('touchmove',slide,{passive:true});
pad.addEventListener('touchcancel',()=>{if(touch?.drag&&job?.drag)run(-1);touch=null},{passive:true});
pad.addEventListener('touchend',e=>{
 const a=touch;touch=null;
 if(!a||e.touches.length||anyModal()||a.bypass)return;
 const x=a.x-e.changedTouches[0].clientX,y=a.y-e.changedTouches[0].clientY;
 const d=(a.axis==='X'||!a.axis&&Math.abs(x)>Math.abs(y))?x:y;
 const travelled=d*(a.sign||Math.sign(d)),millis=performance.now()-a.t;
 if(Math.abs(d)>14)quietUntil=performance.now()+240;
 const accepted=travelled>=Math.min(83,(a.distance||300)*.25)||travelled>=34&&millis<460;
 if(a.drag&&job?.drag){run(accepted?1:-1);return}
 if(!accepted||job)return;
 if(a.axis)go(a.target,a.axis);else gesture(Math.sign(d),Math.abs(x)>Math.abs(y)?'X':'Y')
},{passive:true});
pad.addEventListener('click',e=>{
 if(performance.now()<quietUntil&&e.detail>0&&e.pointerType==='touch'&&e.target.closest('#on-image,.showcase')){e.preventDefault();e.stopPropagation()}
},true);
document.addEventListener('keydown',e=>{
 if(anyModal()||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,textarea,select')||e.repeat)return;
 const key=e.key;
 if(key==='Tab')return;
 if(e.target!==playAll||!['Enter',' '].includes(key))stopShow();
 if(key==='Escape'&&!tall()){
  if(job){pending=null;run(-1)}else if(indicator())go(startIndex[scene]);else if(step===1)go(0);
  return
 }
 if(key===' '&&indicator()&&!e.target.closest('button,a')){e.preventDefault();toggle();return}
 if(tall())return;
 if(['1','2','3'].includes(key)){go(startIndex[Number(key)-1],'X');return}
 if(key==='ArrowLeft'||key==='ArrowRight'){e.preventDefault();gesture(key==='ArrowRight'?1:-1,'X');return}
 if(key==='Home'||key==='End'){e.preventDefault();go(key==='Home'?0:6);return}
 if(['ArrowDown','ArrowUp','PageDown','PageUp'].includes(key)){
  e.preventDefault();
  const d=key.endsWith('Down')?1:-1;
  if(!job&&canScroll(d))selected().scrollBy({top:d*.65*selected().clientHeight,behavior:reduced.matches?'auto':'smooth'});
  else gesture(d,'Y')
 }
});
route();
})();
