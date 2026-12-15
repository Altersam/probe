'use strict';
(()=>{
// Orthographic projection and material passes share the same camera as the rig.
const $=q=>document.querySelector(q);
const scene=$('.experiment'), svg=$('#pendulum'), play=$('#swing'),worldButtons=[...document.querySelectorAll('[data-planet]')];
const {sin,cos,abs,min,max,sqrt,PI}=Math, rad=PI/180, ca=cos(11*rad),sa=sin(11*rad),ce=cos(12.5*rad),se=sin(12.5*rad);
const proj=(x,y,z)=>[500+100*(x*ca+y*sa),300-100*((z-1.80)*ce+se*(y*ca-x*sa))];
const pivot=3.917, L=pivot-.98, amplitude=49*rad, length=.43;
const worlds={
 earth:{g:9.80,where:'на Земле'},
 moon:{g:1.62,where:'на Луне'},
 mars:{g:3.71,where:'на Марсе'}
};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let world='earth',visible=false,playing=!reduce.matches,simTime=0,followUp=!reduce.matches;
let gravity=9.8,originG=gravity,elapsed=2,autoStage=0;
let angle=-amplitude, velocity=0, peak=amplitude, grab=null;
let spark=0, frame=0, last=null, inModal=false;
const at=(el,k,v)=>el.setAttribute(k,v);
function node(parent,type,attrs){
 const obj=document.createElementNS(svg.namespaceURI,type);
 for(const [key,val] of Object.entries(attrs))at(obj,key,val);
 parent.appendChild(obj);return obj
}
const moves=(e,[x,y])=>at(e,'transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+')');
const mass=[];
for(let i=0;i<5;i++){
 const root=node($('#weights'),'g',{'data-i':i});
 const shade=node($('#contacts-layer'),'ellipse',{rx:65,ry:16,transform:'rotate(2.4)'});
 const wires=[1,-1].map(side=>{
  const [x1,y1]=proj(i-2,1.028*side,pivot);
  return node($('#wires'),'line',{x1,y1,class:side===1?'far-wire':'near-wire','stroke-width':side===1?1.55:1.9})
 });
 const pair=node(root,'g',{});
 node(pair,'use',{href:i===0?'#left-silver':i===4?'#right-silver':'#silver'});
 const reflection=node(pair,'use',{href:i===0||i===4?'#loose':i===1?'#left-silver':'#right-silver',opacity:0});
 const touch=node(root,'circle',{r:i===0||i===4?66:50,fill:'transparent','pointer-events':i===0||i===4?'all':'none'});
 if(i===0||i===4){
  touch.classList.add('handle');
  touch.addEventListener('pointerdown',e=>startPull(e,i));
 }
 mass.push({i,root,shade,wires,reflection});
}
const light=$('#impact-light');
function draw(){
 const shift=L*sin(angle);
 for(const {i,root,shade,wires,reflection} of mass){

  const swinging=(i===0&&angle<0)||(i===4&&angle>0);
  const x=i-2+(swinging?shift:0),z=pivot-L*(swinging?cos(angle):1);
  const pos=proj(x,0,z);
  if((i===0||i===4)||!root.hasAttribute('transform'))moves(root,pos);
  const away=i<2?max(-shift,0):i>2?max(shift,0):0;
  at(reflection,'opacity',min(1,away*1.35));
  if(i>0&&i<4&&wires[0].hasAttribute('x2'))continue;
  for (const w of wires){at(w,'x2',pos[0]);at(w,'y2',pos[1])}
  moves(shade,proj(max(-3.3,min(x,3.3)),0,.005));
  at(shade,'opacity',.92*Math.pow(.14,z-.98)*max(0,min(1,3.55-abs(x))));
 }
 at(light,'opacity',spark);
}
// Both traces are functions of the instantaneous signed displacement from vertical.
const canvas=$('#waveform'),ctx=canvas.getContext('2d');
const history=[],span=4;
let traceTime=0,lastPlot=-1,letterTimer;
const sinField=$('#sin-a'),cosField=$('#cos-a'),alphaField=$('#alpha'),gField=$('#gravity'),interval=$('#interval');
const number=(n,d=2)=>n.toFixed(d).replace('.',',').replace('-','−');
const show=(el,v)=>{if(el.textContent!==v)el.textContent=v};
function sample(force=false){
 const t=traceTime;
 if(!force&&history.length&&t-history.at(-1)[0]<1/65)return;
 if(history.length&&t===history.at(-1)[0])history.pop();
 history.push([t,sin(angle),cos(angle)]);
 while(history.length>2&&history[1][0]<t-span-.03)history.shift();
}
function paintTrace(){
 const {width:w,height:h}=canvas;
 const top=14,middle=h/2,range=middle-top;
 show(sinField,number(sin(angle),3));
 show(cosField,number(cos(angle),3));
 show(alphaField,number(angle/rad,1)+'°');
 ctx.clearRect(0,0,w,h);
 ctx.strokeStyle='#84a8b94a';ctx.lineWidth=1.6;
 ctx.beginPath();
 for(let i=0;i<9;i++){const x=i*(w-15)/8;ctx.moveTo(x,top);ctx.lineTo(x,h-top)}
 for(let i=-1;i<=1;i++){ctx.moveTo(0,middle+range*i);ctx.lineTo(w-15,middle+range*i)}
 ctx.stroke();
 ctx.lineJoin='round';ctx.lineCap='round';
 if(!history.length)return;
 for(let idx=1;idx<=2;idx++){
  const color=world==='earth'?(idx===1?'#008380':'#d34469'):(idx===1?'#69f4de':'#ff829c');
  ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=4.5;
  let x=0,y=0;
  for(const sample of history){
   x=(1-(traceTime-sample[0])/span)*(w-15);y=middle-sample[idx]*range;
   ctx.lineTo(x,y)
  }
  ctx.stroke();
  ctx.beginPath();ctx.fillStyle=color;ctx.arc(x,y,7.7,0,2*PI);ctx.fill();
 }
}
function label(){
 // Complete elliptic integral using the arithmetic–geometric mean.
 let a=1,b=cos(peak/2);
 for(let i=0;i<5;i++)[a,b]=[(a+b)/2,sqrt(a*b)];
 show(interval,number(PI*sqrt(length/gravity)/a)+' с между ударами');
 show(gField,number(gravity));
}
function setWorld(id,instant=false){
 const changed=world!==id;
 world=id;scene.dataset.world=world;document.body.dataset.sky=world;
 originG=gravity;elapsed=instant||reduce.matches?2:0;
 if(elapsed>1)gravity=worlds[world].g;
 label();
 const word=$('#place');
 clearTimeout(letterTimer);
 const changeText=()=>{word.textContent=worlds[world].where};
 for(const a of word.getAnimations())a.cancel();
 if(changed&&!instant&&!reduce.matches){
  const out=word.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-.23em)'}],{duration:270,easing:'ease-in',fill:'forwards'});
  letterTimer=setTimeout(()=>{
   out.cancel();changeText();
   word.animate([{opacity:0,transform:'translateY(.32em)'},{opacity:1,transform:'none'}],{duration:620,easing:'cubic-bezier(.15,.83,.3,1)'});
  },270)
 }else changeText();
 for(const b of worldButtons)at(b,'aria-pressed',String(b.dataset.planet===id));
}
function control(){
 let title=playing?'Приостановить опыт':'Запустить опыт';
 at(play,'title',title);at(play,'aria-label',title);
 at(play.querySelector('use'),'href',playing?'#pause':'#play')
}
function release(direction=-1,amp=amplitude){
 peak=amp;angle=direction*peak;velocity=0;spark=0;
 label();draw()
}
function equilibrium(){
 // Equal masses, elastic collision. Transfer velocity to the far pendulum.
 spark=.96;moves(light,proj(velocity>0?1.5:-1.5,0,.98))
}
// Integrate in dimensionless pendulum time. A change of planet varies the time scale
// without teleporting a ball or changing the selected release angle.
function integrate(dt){
 const n=Math.ceil(dt*240);if(!n)return;
 const step=dt/n;
 for(let k=0;k<n;k++){
  if(elapsed<1.38){
   elapsed+=step;
   const t=min(1,elapsed/1.38);
   gravity=originG+(worlds[world].g-originG)*(t*t*(3-2*t));
  }
  const tau=step*sqrt(gravity/length),prev=angle;
  velocity-=.5*sin(angle)*tau;
  angle+=velocity*tau;
  velocity-=.5*sin(angle)*tau;
  if((prev<0&&angle>=0)||(prev>0&&angle<=0))equilibrium()
 }
 spark=max(0,spark-dt*7.9);
}
function tick(time){
 frame=0;
 if(!playing||!visible||grab||document.hidden||inModal){last=null;return}
 const dt=last===null?0:min(.10,max(0,(time-last)/1000));
 last=time;simTime+=dt;traceTime+=dt;
 if(followUp&&simTime>=3.05&&autoStage===0){autoStage=1;setWorld('moon')}
 if(followUp&&simTime>=7.18&&autoStage===1){autoStage=2;followUp=false;setWorld('mars')}
 integrate(dt);draw();sample();
 if(time-lastPlot>30||dt===0){lastPlot=time;label();paintTrace()}
 queue()
}
function queue(){
 if(!frame&&playing&&visible&&!document.hidden&&!inModal&&!grab)frame=requestAnimationFrame(tick)
}
function resume(){
 last=null;playing=true;control();queue()
}
function freeze(){playing=false;last=null;control();sample(true);label();paintTrace()}
function startPull(e,index){
 if(grab||!e.isPrimary||e.button!==0)return;
 e.preventDefault();
 followUp=false;
 const side=index===0?-1:1;
 grab={id:e.pointerId,x:e.clientX,y:e.clientY,side,moved:false};
 svg.setPointerCapture(e.pointerId);svg.classList.add('dragging');
 last=null;velocity=0;spark=0;
}
function pull(e){
 if(!grab||e.pointerId!==grab.id)return;
 if(!grab.moved&&Math.hypot(e.clientX-grab.x,e.clientY-grab.y)<3)return;
 grab.moved=true;
 const {left,width}=svg.getBoundingClientRect();
 const x=((e.clientX-left)/width*10-5)/ca;
 const a=Math.asin(min(.822,max(0,(x*grab.side-2)/L)));
 angle=a*grab.side;draw();sample(true);paintTrace()
}
function drop(e){
 if(!grab||e.pointerId!==grab.id)return;
 const {side,moved}=grab;
 grab=null;svg.classList.remove('dragging');
 if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);
 release(side,moved&&abs(angle)>.07?abs(angle):amplitude);resume();sample(true);paintTrace()
}
svg.addEventListener('pointermove',pull);
for(const event of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(event,drop);
for(const b of worldButtons)b.addEventListener('click',()=>{
 followUp=false;setWorld(b.dataset.planet);if(!playing)resume()
});
play.onclick=()=>{if(playing){freeze();return}resume()};
$('#restart').onclick=()=>{reset(true);resume()};
reduce.addEventListener('change',()=>{if(reduce.matches){followUp=false;freeze();setWorld(world,true)}});
document.addEventListener('visibilitychange',()=>{last=null;queue()});
for(const dialog of document.querySelectorAll('dialog'))new MutationObserver(()=>{inModal=!!$('dialog[open]');last=null;queue()}).observe(dialog,{attributes:true,attributeFilter:['open']});
function fitScenery(){
 if(scene.hidden)return;
 const box=svg.getBoundingClientRect(),h=scene.getBoundingClientRect();
 const horizon=(box.top-h.top)+box.height*.77;
 const width=scene.clientWidth;
 // Account for object-fit:cover on wide desktop monitors.
 const height=horizon/.693;
 const target=height<width*.563?(horizon+width*.563*(.79-.693))/.79:height;
 scene.style.setProperty('--land-h',target.toFixed(1)+'px');

}
fitScenery();
if('ResizeObserver' in window)new ResizeObserver(fitScenery).observe(scene);
else window.addEventListener('resize',fitScenery);
function reset(tour=true){
 simTime=0;last=null;autoStage=0;followUp=tour&&!reduce.matches;
 setWorld('earth',true);release();history.length=0;traceTime=0;
 sample(true);paintTrace();control()
}
function active(value){
 visible=value;last=null;
 if(value){fitScenery();paintTrace();queue()}
 else if(frame){cancelAnimationFrame(frame);frame=0}
}
window.labPhysics={active,fit:fitScenery,reset,show:()=>{reset();resume()},get planet(){return world}};
reset();
})();
