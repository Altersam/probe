'use strict';
(()=>{
// Orthographic projection and material passes share the same camera as the rig.
const $=q=>document.querySelector(q);
const scene=$('.experiment'), svg=$('#pendulum'), play=$('#swing'),worldButtons=[...document.querySelectorAll('[data-planet]')];
const {sin,cos,abs,min,max,sqrt,PI}=Math, rad=PI/180, ca=cos(11*rad),sa=sin(11*rad),ce=cos(12.5*rad),se=sin(12.5*rad);
const proj=(x,y,z)=>[500+100*(x*ca+y*sa),300-100*((z-1.80)*ce+se*(y*ca-x*sa))];
const pivot=3.917, L=pivot-.98, amplitude=49*rad, length=.43;
const worlds={
 earth:{g:9.80,words:['«Сделай для урока','маятник Ньютона»']},
 moon:{g:1.62,words:['«А теперь запусти','маятник на Луне»']},
 mars:{g:3.71,words:['«А как качается','маятник на Марсе?»']}
};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let world='earth', visible=!('IntersectionObserver' in window), playing=!reduce.matches, simTime=0, followUp=!reduce.matches;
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
  moves(root,pos);
  const away=i<2?max(-shift,0):i>2?max(shift,0):0;
  at(reflection,'opacity',min(1,away*1.35));
  for (const w of wires){at(w,'x2',pos[0]);at(w,'y2',pos[1])}
  moves(shade,proj(max(-3.3,min(x,3.3)),0,.005));
  at(shade,'opacity',.92*Math.pow(.14,z-.98)*max(0,min(1,3.55-abs(x))));
 }
 at(light,'opacity',spark);
}
function label(){
 // Complete elliptic integral using the arithmetic–geometric mean.
 let a=1,b=cos(peak/2);
 for(let i=0;i<5;i++)[a,b]=[(a+b)/2,sqrt(a*b)];
 const half=PI*sqrt(length/worlds[world].g)/a;
 $('#interval').textContent=half.toFixed(2).replace('.',',')+' с между ударами';
}
function setWorld(id){
 const changed=world!==id;
 world=id;scene.dataset.world=world;label();
 document.body.dataset.sky=world;
 const copy=worlds[id].words;
 if(changed){
  const h=$('#heading');
  h.children[0].textContent=copy[0];
  h.children[1].textContent=copy[1];
  if(!reduce.matches)h.animate([{opacity:.42,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'});
 }
 for(const b of worldButtons)at(b,'aria-pressed',String(b.dataset.planet===id))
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
function integrate(dt){
 // Velocity Verlet steps capped at 1/240 s keep energy steady even at 30 Hz.
 const n=Math.ceil(dt*240);if(!n)return;
 const step=dt/n, force=worlds[world].g/length;
 for(let k=0;k<n;k++){
  const prev=angle;
  velocity-=.5*force*sin(angle)*step;
  angle+=velocity*step;
  velocity-=.5*force*sin(angle)*step;
  if((prev<0&&angle>=0)||(prev>0&&angle<=0))equilibrium()
 }
 spark=max(0,spark-dt*7.9);
}
function tick(time){
 frame=0;
 if(!playing||!visible||grab||document.hidden||inModal){last=null;return}
 const dt=last===null?0:min(.083,max(0,(time-last)/1000));
 last=time;simTime+=dt;
 if(followUp&&simTime>=2.07){
  followUp=false;setWorld('moon');
  // Change worlds at the turning point, so the amplitude stays the same.
  release(1)
 }else integrate(dt);
 draw();queue()
}
function queue(){
 if(!frame&&playing&&visible&&!document.hidden&&!inModal&&!grab)frame=requestAnimationFrame(tick)
}
function resume(){
 last=null;playing=true;control();queue()
}
function freeze(){playing=false;last=null;control()}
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
 angle=a*grab.side;draw()
}
function drop(e){
 if(!grab||e.pointerId!==grab.id)return;
 const {side,moved}=grab;
 grab=null;svg.classList.remove('dragging');
 if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);
 release(side,moved&&abs(angle)>.07?abs(angle):amplitude);resume()
}
svg.addEventListener('pointermove',pull);
for(const event of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(event,drop);
for(const b of worldButtons)b.addEventListener('click',()=>{
 followUp=false;setWorld(b.dataset.planet);release(-1);resume()
});
play.onclick=()=>{if(playing){freeze();return}resume()};
$('#restart').onclick=()=>{followUp=true;simTime=0;setWorld('earth');release(-1);resume()};
reduce.addEventListener('change',()=>{if(reduce.matches)freeze()});
document.addEventListener('visibilitychange',()=>{last=null;queue()});
for(const dialog of document.querySelectorAll('dialog'))new MutationObserver(()=>{inModal=!!$('dialog[open]');last=null;queue()}).observe(dialog,{attributes:true,attributeFilter:['open']});
if('IntersectionObserver' in window)new IntersectionObserver(items=>{
 visible=items[0].isIntersecting;last=null;queue()
}).observe(svg);
function fitScenery(){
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
setWorld('earth');release();control();queue()
})();
