{
const $=i=>document.getElementById(i),TAU=Math.PI*2,W=1100,H=540,G=468,GW=78,GH=156,rnd=Math.random;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---- DATOS FÁCILES DE CAMBIAR ---- */
const DURATION=90;
// size = radio, bounce = % de rebote, weight = 1 a 10
const BALLS={
 clasica:{n:'Clásica',msg:'la clásica',size:24,bounce:76,weight:5,color:'#1c2a20'},
 playa:{n:'De playa',msg:'una de playa',size:40,bounce:84,weight:2,color:'#d92546'},
 sandia:{n:'Sandía',msg:'una sandía',size:34,bounce:42,weight:8,color:'#2f9e4f'},
 bolos:{n:'De bolos',msg:'una de bolos',size:27,bounce:24,weight:10,color:'#7a35b8'},
 globo:{n:'Globo',msg:'un globo',size:42,bounce:66,weight:1,color:'#ff6fae'},
 coco:{n:'Coco',msg:'un coco',size:18,bounce:92,weight:6,color:'#8a5530'}};
const COLORS=['#1c2a20','#d92546','#ff8a1f','#2f9e4f','#1c8fd6','#7a35b8','#ff6fae','#8a5530'];
// speed, jump y kick: de 1 a 5
const ANIMALS={
 leon:{n:'León',speed:3,jump:3,kick:5},
 elefante:{n:'Elefante',speed:1,jump:2,kick:5,big:1.2},
 rana:{n:'Rana',speed:3,jump:5,kick:2},
 conejo:{n:'Conejo',speed:5,jump:4,kick:1},
 pinguino:{n:'Pingüino',speed:3,jump:3,kick:4},
 zorro:{n:'Zorro',speed:4,jump:3,kick:3}};
// c = camiseta, s = segundo color y pantalón, t = color del texto, d = dibujo: franja, rayas, aros, banda o mitad
const TEAMS={
 cometas:{n:'Cometas',ab:'COM',c:'#d92546',s:'#ffffff',t:'#fff',d:'franja'},
 truenos:{n:'Truenos',ab:'TRU',c:'#2350cf',s:'#ffd23f',t:'#fff',d:'banda'},
 volcanes:{n:'Volcanes',ab:'VOL',c:'#ff7a1a',s:'#1c2a20',t:'#1c2a20',d:'aros'},
 selva:{n:'Selva',ab:'SEL',c:'#137a41',s:'#d8f26a',t:'#fff',d:'mitad'},
 piratas:{n:'Piratas',ab:'PIR',c:'#20242c',s:'#ffffff',t:'#fff',d:'rayas'},
 corales:{n:'Corales',ab:'COR',c:'#ff7fb0',s:'#12747c',t:'#1c2a20',d:'banda'},
 soles:{n:'Soles',ab:'SOL',c:'#ffd23f',s:'#1d3f9e',t:'#1c2a20',d:'rayas'},
 uvas:{n:'Uvas',ab:'UVA',c:'#6f34b5',s:'#ffffff',t:'#fff',d:'aros'}};
/* ---------------------------------- */

const cfg={skin:'clasica',size:24,bounce:76,weight:5,color:'#1c2a20',crazy:false,animals:['leon','pinguino'],teams:['cometas','truenos'],mode:1,lvl:1,snd:true};
let st='demo',score=[0,0],time=DURATION,wait=0,golden=false,paused=false,cheer=0,crazyT=8,parts=[],stuck=0,toastT=0,extra=0;
const mk=i=>({i,d:i?-1:1,x:0,y:G,vx:0,vy:0,k:0,cd:0,hit:false,ph:0,pk:false,th:0,inp:{}});
const P=[mk(0),mk(1)],B={x:W/2,y:150,vx:0,vy:0,a:0,sq:0};

/* ---- Dibujo ---- */
const el=(c,x,y,rx,ry,f,a=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill()};
const pa=(c,d,f)=>{c.fillStyle=f;c.fill(new Path2D(d))};
const line=(c,d,s,w)=>{c.strokeStyle=s;c.lineWidth=w;c.lineCap='round';c.stroke(new Path2D(d))};
function ball(c,x,y,r,a,skin,col,sq=0){
 c.save();c.translate(x,y+r*sq);c.scale(1+sq,1-sq);
 if(skin=='globo'){c.save();c.rotate(Math.sin(a)*.35);pa(c,`M0 ${r*.95}l${-r*.17} ${r*.24}h${r*.34}z`,col);c.restore()}
 c.save();c.beginPath();c.arc(0,0,r,0,TAU);c.clip();c.rotate(a);c.scale(r,r);
 if(skin=='clasica'){el(c,0,0,1,1,'#fff');c.strokeStyle=c.fillStyle=col;c.lineWidth=.07;
  const pent=(px,py,s,o)=>{c.beginPath();for(let i=0;i<5;i++)c.lineTo(px+s*Math.cos(o+i*TAU/5),py+s*Math.sin(o+i*TAU/5));c.fill()};
  pent(0,0,.36,0);for(let i=0;i<5;i++){const t=i*TAU/5;c.beginPath();c.moveTo(.3*Math.cos(t),.3*Math.sin(t));c.lineTo(.8*Math.cos(t),.8*Math.sin(t));c.stroke();pent(.98*Math.cos(t),.98*Math.sin(t),.34,t+Math.PI)}
 }else if(skin=='playa'){for(let i=0;i<6;i++){c.fillStyle=i%2?'#fff':i==2?'#ffcb3a':col;c.beginPath();c.moveTo(0,0);c.arc(0,0,1.02,i*TAU/6,(i+1)*TAU/6);c.fill()}el(c,0,0,.17,.17,'#fff')
 }else if(skin=='sandia'){el(c,0,0,1,1,col);for(let i=-2;i<3;i++)line(c,`M${i*.42} -1q.16 .25 0 .5t0 .5t0 .5t0 .5`,'#0d3b1e99',.15)
 }else if(skin=='bolos'){el(c,0,0,1,1,col);line(c,'M-.9 .3Q-.2 -.1 .3 .9M-.9 -.2Q0 -.1 .9 .5','#ffffff33',.12);el(c,-.2,-.5,.13,.13,'#150a22');el(c,.2,-.5,.13,.13,'#150a22');el(c,0,-.16,.14,.14,'#150a22')
 }else if(skin=='globo'){el(c,0,0,1,1,col)
 }else{el(c,0,0,1,1,col);for(let i=0;i<14;i++){const t=i*2.4,q=.35+.045*i;line(c,`M${q*Math.cos(t)} ${q*Math.sin(t)}l.2 .07`,i%2?'#0004':'#fff4',.05)}el(c,-.2,-.25,.12,.12,'#24140a');el(c,.2,-.25,.12,.12,'#24140a');el(c,0,.08,.14,.14,'#24140a')}
 c.restore();
 c.save();c.beginPath();c.arc(0,0,r,0,TAU);c.clip();c.fillStyle='#0b1c3038';c.beginPath();c.arc(0,0,r*1.1,0,TAU);c.arc(-r*.25,-r*.28,r*1.05,0,TAU,true);c.fill();el(c,-r*.42,-r*.5,r*.24,r*.14,'#fffc',-.7);c.restore();
 c.restore()}

function shade(c,x,y,r,f){el(c,x,y,r,r,f);c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();c.fillStyle='#1a103024';c.beginPath();c.arc(x,y,r*1.3,0,TAU);c.arc(x-9,y-10,r*1.02,0,TAU,true);c.fill();c.restore()}
function eyes(c,y,gap,r,lx,ly,sad){for(const s of[-1,1]){el(c,s*gap,y,r,r*1.12,'#fff');el(c,s*gap+lx*r*.4,y+ly*r*.4,r*.58,r*.64,'#17131f');el(c,s*gap+lx*r*.4-r*.2,y+ly*r*.4-r*.25,r*.2,r*.2,'#fff')}
 if(sad)line(c,`M${-gap-r} ${y-r-2}L${-gap+r} ${y-r-7}M${gap+r} ${y-r-2}L${gap-r} ${y-r-7}`,'#17131f',4)}
// Cabeza centrada en 0,0 con radio aproximado de 40
const HEAD={
 leon(c,d,x,y,m){for(let i=0;i<12;i++)el(c,46*Math.cos(i*TAU/12),46*Math.sin(i*TAU/12),14,14,i>0&&i<6?'#8f3d12':'#b4521a');el(c,0,0,47,47,'#b4521a');
  for(const s of[-1,1]){el(c,s*29,-31,12,12,'#f5b23c');el(c,s*29,-30,6,6,'#b4521a')}shade(c,0,0,38,'#f9bd48');eyes(c,-6,15,9,x,y,m<0);
  el(c,d*4-8,15,12,10,'#fff0cf');el(c,d*4+8,15,12,10,'#fff0cf');mouth(c,d*4,22,m);pa(c,`M${d*4-8} 5h16l-8 9z`,'#5a2413')},
 elefante(c,d,x,y,m){for(const s of[-1,1]){el(c,s*43,-4,25,32,'#7f8fa8',s*.15);el(c,s*43,-2,16,23,'#eba9b4',s*.15)}shade(c,0,0,39,'#a3b2c9');eyes(c,-9,17,8,x,y,m<0);mouth(c,-d*9,20,m);
  line(c,`M${d*3} 5Q${d*3} 32 ${d*22} 31Q${d*38} 29 ${d*36} 15`,'#8495b0',17);line(c,`M${d*3} 5Q${d*3} 31 ${d*22} 30Q${d*36} 28 ${d*35} 15`,'#a3b2c9',13);line(c,`M${-d*16} 14q${-d} 11 ${-d*8} 13`,'#fffbe8',6)},
 rana(c,d,x,y,m){for(const s of[-1,1])el(c,s*21,-27,17,17,'#4aa53a');shade(c,0,0,40,'#63c24a');el(c,0,15,31,20,'#c9ec8e');eyes(c,-28,21,12,x,y,m<0);el(c,-26,5,6,4,'#f58f86');el(c,26,5,6,4,'#f58f86');
  if(m>0){pa(c,'M-22 9Q0 14 22 9Q16 33 0 33T-22 9z','#7c1f35');el(c,0,27,10,5,'#ff7d8e')}else line(c,m<0?'M-18 20Q0 6 18 20':'M-24 9Q0 24 24 9','#1f5a22',4)},
 conejo(c,d,x,y,m){for(const s of[-1,1]){el(c,s*17,-54,12,32,s>0?'#dcd3dd':'#f4eef4',s*.18);el(c,s*17,-52,6,23,'#f59ab0',s*.18)}shade(c,0,0,38,'#f7f2f7');eyes(c,-6,16,9,x,y,m<0);el(c,-25,10,7,5,'#fbb8c6');el(c,25,10,7,5,'#fbb8c6');
  mouth(c,d*3,17,m);c.fillStyle='#fff';c.strokeStyle='#8d7f92';c.lineWidth=1.5;c.beginPath();c.rect(d*3-7,18,7,10);c.rect(d*3,18,7,10);c.fill();c.stroke();el(c,d*3,9,6,4.5,'#e85f80')},
 pinguino(c,d,x,y,m){shade(c,0,0,40,'#26344f');el(c,-14,2,18,23,'#fff');el(c,14,2,18,23,'#fff');el(c,0,18,24,16,'#fff');eyes(c,-5,15,9,x,y,m<0);el(c,-24,12,6,4,'#ffb1a8');el(c,24,12,6,4,'#ffb1a8');
  if(m>0)pa(c,`M${d*3-11} 13h22l-11 18z`,'#c95a0c');pa(c,`M${d*3-13} 11Q${d*3} -1 ${d*3+13} 11L${d*5} 23z`,'#ff9a1f');line(c,'M-4 -39q-6 -12 -14 -11M1 -40q1 -10 8 -14','#26344f',5)},
 zorro(c,d,x,y,m){for(const s of[-1,1]){pa(c,`M${s*8} -30Q${s*24} -62 ${s*37} -60Q${s*44} -34 ${s*35} -10z`,s>0?'#c84d12':'#ee6c1f');pa(c,`M${s*18} -32Q${s*27} -49 ${s*33} -50Q${s*37} -34 ${s*32} -20z`,'#3a1a16')}
  shade(c,0,0,38,'#f47a26');c.save();c.beginPath();c.arc(0,0,38,0,TAU);c.clip();pa(c,'M-42 4Q-16 0 0 13Q16 0 42 4V44H-42z','#fff6ea');c.restore();eyes(c,-6,16,9,x,y,m<0);mouth(c,d*4,20,m);el(c,d*4,12,8,6,'#2a1618')}};
function mouth(c,x,y,m){if(m>0){pa(c,`M${x-11} ${y-1}h22q-2 14-11 14t-11-14z`,'#7c1f35');el(c,x,y+9,5,3,'#ff7d8e')}else line(c,m<0?`M${x-8} ${y+6}q8 -9 16 0`:`M${x-9} ${y}q4.5 7 9 0q4.5 7 9 0`,'#4a2420',3)}
const LEG={leon:'#f5b23c',elefante:'#8b9bb5',rana:'#4aa53a',conejo:'#eee6ee',pinguino:'#ff9a1f',zorro:'#5a2618'};
const tm=i=>TEAMS[cfg.teams[i]];
function kit(c,t){c.fillStyle=t.c;c.fillRect(-45,-70,90,80);c.fillStyle=t.s;
 if(t.d=='franja')c.fillRect(-5,-70,10,80);else if(t.d=='rayas')for(const x of[-22,-4,14])c.fillRect(x,-70,8,80);
 else if(t.d=='aros')for(const y of[-52,-38,-24])c.fillRect(-45,y,90,7);else if(t.d=='mitad')c.fillRect(0,-70,45,80);
 else{c.beginPath();c.moveTo(-32,-62);c.lineTo(-20,-62);c.lineTo(30,-14);c.lineTo(18,-14);c.fill()}}
function shirt(c,t){const f=new Path2D('M-12 -60Q0 -50 12 -60L25 -55L39 -38L28 -29L22 -35V-4H-22V-35L-28 -29L-39 -38L-25 -55z');c.strokeStyle='#fff8e2';c.lineWidth=8;c.lineJoin='round';c.stroke(f);c.save();c.clip(f);kit(c,t);c.fillStyle='#1a103020';c.fillRect(11,-70,40,80);c.restore();c.strokeStyle='#1c2a20';c.lineWidth=2.5;c.lineJoin='round';c.stroke(f)}
function animal(c,k,o){const{x,y,d,s=1,ph=0,kick=0,lx=0,ly=0,mood=0,team=0,air=false}=o,t=tm(team);
 c.save();c.translate(x,y);c.scale(s,s);
 const sw=air?.5:Math.sin(ph)*.7,kk=kick?Math.sin(kick*Math.PI)*1.5:0;
 if(k=='zorro'){pa(c,`M${-d*12} -30Q${-d*42} -14 ${-d*56} -46Q${-d*58} -4 ${-d*12} -14z`,'#f47a26');pa(c,`M${-d*46} -31Q${-d*53} -36 ${-d*56} -46Q${-d*58} -30 ${-d*49} -20z`,'#fff6ea')}
 if(k=='leon'){line(c,`M${-d*14} -22Q${-d*42} -14 ${-d*44} -36`,'#f5b23c',6);el(c,-d*44,-40,8,9,'#8f3d12')}
 if(k=='conejo')el(c,-d*26,-22,10,10,'#fff');
 for(const j of[-1,1]){c.save();c.translate(j*10,-19);c.rotate(j==d?-d*(kk||sw*d):sw);line(c,'M0 0V9',LEG[k],12);c.fillStyle='#1c2a20';c.beginPath();c.ellipse(d*4,14,13,7,0,0,TAU);c.fill();el(c,d*4,18,13,2.5,'#fff');c.restore()}
 line(c,`M${-d*20} -42L${-d*32} ${air?-58:-30+Math.sin(ph)*5}`,LEG[k],10);
 c.save();c.beginPath();c.ellipse(0,-34,26,24,0,0,TAU);c.clip();kit(c,t);c.fillStyle=t.s;c.fillRect(-30,-19,60,12);c.fillStyle='#0003';c.fillRect(-30,-19,60,2);c.fillStyle='#1a103020';c.fillRect(12,-60,20,60);c.restore();
 line(c,`M${d*20} -42L${d*32} ${air?-60:-30-Math.sin(ph)*5}`,LEG[k],10);
 c.translate(0,-80+(air?0:Math.abs(Math.sin(ph))*-3));c.rotate(kk*-d*.12);HEAD[k](c,d,lx,ly,mood);c.restore()}

/* ---- Estadio en capas ---- */
const cv=$('game'),cx=cv.getContext('2d');let vw=0,sc=1,cam=0,far,crowd,near;const M=700;
const layer=f=>{const c=document.createElement('canvas');c.width=(W+2*M)*sc*.8;c.height=H*sc*.8;const x=c.getContext('2d');x.scale(sc*.8,sc*.8);x.translate(M,0);let s=7;f(x,()=>(s=s*16807%2147483647)/2147483647);return c};
function tree(c,x,y,s,f,g){c.save();c.translate(x,y);c.scale(s,s);line(c,'M0 0Q4 -40 -4 -70M0 -40Q14 -60 30 -76M-2 -50Q-18 -62 -32 -74',g,8);el(c,-26,-84,44,15,f);el(c,24,-90,50,18,f);el(c,0,-104,40,16,f);c.restore()}
function build(){
 far=layer(c=>{const g=c.createLinearGradient(0,0,0,330);g.addColorStop(0,'#2ba7c0');g.addColorStop(1,'#fdeeb0');c.fillStyle=g;c.fillRect(-M,0,W+2*M,H);
  el(c,300,120,74,74,'#fff3b8');el(c,300,120,56,56,'#ffdc5c');
  for(const[x,y,s]of[[-420,90,1],[60,70,.8],[640,80,1.2],[1120,130,.9],[1560,70,1]]){el(c,x,y,60*s,17*s,'#fffc');el(c,x-18*s,y-15*s,28*s,20*s,'#fffc');el(c,x+18*s,y-9*s,24*s,16*s,'#fffc')}
  pa(c,'M-700 270Q-450 170 -200 245T260 225T760 240T1200 200T1800 260V540H-700z','#9ccf9a');pa(c,'M-700 300Q-300 230 100 285T900 270T1800 290V540H-700z','#6cb377');
  for(const[x,s]of[[-500,1.1],[-160,.8],[180,1],[520,.7],[880,1.1],[1300,.8],[1600,1.1]])tree(c,x,285,s,'#3f8f5b','#4c5a3c')});
 crowd=layer((c,r)=>{c.fillStyle='#8c3b2a';c.fillRect(-M,285,W+2*M,200);
  for(let q=0;q<3;q++){c.fillStyle=['#8c3b2a','#a1462f','#b55236'][q];c.fillRect(-M,300+q*32,W+2*M,60);
   for(let x=-M+(q%2)*19;x<W+M;x+=38){const v=r(),y=300+q*32+r()*5,f=['#e8a33a','#93a1b8','#6bbb4e','#efe6ee','#2f3e5c','#e87430','#a5703f'][v*7|0];if(r()<.1)continue;
    el(c,x,y+20,15,13,tm(r()<.5?0:1).c);const e=r();if(e<.35){el(c,x-9,y-10,5,5,f);el(c,x+9,y-10,5,5,f)}else if(e<.6){el(c,x-5,y-15,4,11,f);el(c,x+5,y-15,4,11,f)}else if(e<.85)pa(c,`M${x-13} ${y-2}l2 -17l9 9zM${x+13} ${y-2}l-2 -17l-9 9z`,f);
    el(c,x,y,13,13,f);el(c,x-5,y-2,2.2,2.8,'#17131f');el(c,x+5,y-2,2.2,2.8,'#17131f');el(c,x,y+4,4,2,'#0005')}}});
 near=layer(c=>{for(let i=0,x=-M;x<W+M;x+=150,i++){c.fillStyle=['#ffcb3a','#fff8e2','#38b0bd'][i%3];c.fillRect(x,392,150,38);c.fillStyle='#0002';c.fillRect(x,424,150,6);for(let j=0;j<4;j++){const px=x+45+j*20;el(c,px,j%3?401:406,5,6.5,'#1c2a20cc')}el(c,x+75,417,14,8,'#1c2a20cc')}
  for(let i=0,x=-M;x<W+M;x+=100,i++){c.fillStyle=i%2?'#46a83f':'#55b949';c.fillRect(x,430,101,H-430)}
  c.fillStyle='#fff';c.fillRect(0,G+14,W,5);c.fillStyle='#fffb';c.fillRect(W/2-3,436,6,G-420);c.fillStyle='#2c7d33';c.fillRect(-M,524,W+2*M,16)});
}
const lay=(l,k,y=0)=>cx.drawImage(l,(-M-cam*k-(1-k)*(W-vw)/2),y,W+2*M,H);
function goal(s){cx.save();if(s){cx.translate(W,0);cx.scale(-1,1)}const t=G-GH;cx.strokeStyle='#ffffffb0';cx.lineWidth=2;cx.beginPath();for(let i=0;i<=6;i++){cx.moveTo(-28+i*17,t);cx.lineTo(-28+i*14,G+10)}for(let y=t+16;y<G+8;y+=18){cx.moveTo(-28,y);cx.lineTo(GW,y)}cx.stroke();
 line(cx,`M-28 ${t}V${G+10}`,'#c9d3d6',6);line(cx,`M-28 ${t}H${GW}V${G+14}`,'#8e9da3',11);line(cx,`M-28 ${t}H${GW}V${G+14}`,'#fff',8);cx.restore()}
function draw(){
 const f=st=='demo'?B.x:B.x*.55+P[0].x*.45,want=vw>=W?(W-vw)/2:clamp(f-vw/2,-30,W+30-vw);cam+=(want-cam)*(cam==null?1:.12);
 cx.setTransform(sc,0,0,sc,0,0);lay(far,.35);lay(crowd,.8,cheer&&!calm?-Math.abs(Math.sin(cheer*11))*9:0);lay(near,1);
 cx.translate(-cam,0);goal(0);goal(1);
 for(const p of P)el(cx,p.x,G+5,34*(1-(G-p.y)/400),7,'#0d401f55');const h=clamp((G-B.y)/600,0,.8);el(cx,B.x,G+5,cfg.size*(1-h),cfg.size*.22*(1-h),'#0d401f66');
 for(const p of P){const a=ANIMALS[cfg.animals[p.i]],dx=B.x-p.x,dy=B.y-(p.y-80),q=Math.hypot(dx,dy)||1;
  animal(cx,cfg.animals[p.i],{x:p.x,y:p.y+4,d:p.d,s:a.big||1,ph:p.ph,kick:p.k>0?p.k/.22:0,lx:dx/q,ly:dy/q,air:p.y<G-2,team:p.i,mood:p.mood||0})}
 ball(cx,B.x,B.y,cfg.size,B.a,cfg.skin,cfg.color,B.sq);
 for(const p of parts)if(p.c){cx.save();cx.translate(p.x,p.y);cx.rotate(p.t*6);cx.fillStyle=p.c;cx.fillRect(-5,-3,10,6);cx.restore()}else el(cx,p.x,p.y,p.r,p.r,`rgba(255,255,255,${clamp(p.t*2,0,.8)})`);
 if(B.y<-cfg.size)pa(cx,`M${B.x} 62l13 18h-26z`,'#d92546');
 if(B.x<cam-10)pa(cx,`M${cam+8} 250l20 -14v28z`,'#d92546');if(B.x>cam+vw+10)pa(cx,`M${cam+vw-8} 250l-20 -14v28z`,'#d92546')}

/* ---- Sonido ---- */
let ac;const tone=(f,t,v=.12,ty='sine',to=f,dl=0)=>{if(!ac||!cfg.snd||st=='demo')return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+dl;o.type=ty;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+t)};
const thud=v=>v>110&&tone(320-cfg.weight*22,.12,clamp(v/5000,.02,.16),'sine',70),whistle=()=>{tone(2100,.16,.05,'square',2200);tone(2100,.3,.05,'square',2000,.2)};

/* ---- Física ---- */
function place(){P.forEach(p=>Object.assign(p,{x:p.i?W-280:280,y:G,vx:0,vy:0,k:0,cd:0,mood:0}));Object.assign(B,{x:W/2,y:140,vx:(rnd()-.5)*120,vy:0,sq:0});stuck=0}
function dust(x,y,n){for(let i=0;i<n;i++)parts.push({x,y,vx:(rnd()-.5)*200,vy:-rnd()*140,t:.45,r:3+rnd()*5})}
function bounceOff(nx,ny,e,vx=0,vy=0){const v=(B.vx-vx)*nx+(B.vy-vy)*ny;if(v<0){B.vx-=(1+e)*v*nx;B.vy-=(1+e)*v*ny;if(-v>150)B.sq=clamp(-v/4500,0,.24)*(1.1-cfg.weight*.08);thud(-v)}}
function touch(p,cxx,cy,cr){const r=cfg.size;let dx=B.x-cxx,dy=B.y-cy,q=Math.hypot(dx,dy);if(q>=r+cr)return false;if(q<.01){dx=p.d;dy=-1;q=1.4}const nx=dx/q,ny=dy/q;B.x=cxx+nx*(r+cr);B.y=cy+ny*(r+cr);bounceOff(nx,ny,.05+cfg.bounce/280,p.vx,p.vy);if(ny<-.95)B.vx+=p.d*14;return true}
function think(p,dt){p.th-=dt;const l=st=='demo'?1:cfg.lvl;if(p.th>0)return;p.th=[.2,.09,.03][l]*(.6+rnd()*.8);const d=p.d,r=cfg.size,I=p.inp,dx=(B.x-p.x)*d;
 let tx=B.x+B.vx*[0,.12,.2][l]-d*(r+30);const back=dx<8;if(back)tx=B.x-d*(r+75);
 if(!back&&(B.x-W/2)*d>[200,170,60][l]&&dx>150)tx=d>0?250:W-250;
 tx=clamp(tx,40,W-40);const e=tx-p.x;I.right=e>12;I.left=e<-12;
 I.jump=(!back&&dx<130&&B.y<p.y-115&&B.y>p.y-300&&rnd()<[.25,.5,.8][l])||(back&&dx>-110&&B.y>p.y-90&&rnd()<.6);
 I.kick=!p.inp.kick&&Math.hypot(B.x-(p.x+(dx>0?38:-30)*d),B.y-(p.y-28))<r+(dx>0?40:32)&&rnd()<[.4,.75,1][l]}
function stepP(p,dt){const a=ANIMALS[cfg.animals[p.i]],I=p.inp,s=a.big||1,sp=(250+a.speed*36)*(st!='demo'&&p.i&&cfg.mode==1?[.72,.92,1.04][cfg.lvl]:1),m=(I.right?1:0)-(I.left?1:0);
 p.vx+=(m*sp-p.vx)*Math.min(1,dt*12);p.x=clamp(p.x+p.vx*dt,32,W-32);
 if(I.jump&&p.y>=G){p.vy=-(640+a.jump*42);dust(p.x,G,4);tone(260,.12,.05,'triangle',520)}
 p.vy+=2000*dt;p.y+=p.vy*dt;if(p.y>=G){p.y=G;p.vy=0}
 p.ph=Math.abs(p.vx)>25?p.ph+dt*Math.abs(p.vx)/17:0;p.cd-=dt;p.k-=dt;
 if(I.kick&&!p.pk&&p.cd<=0){p.k=.22;p.cd=.34;p.hit=false}p.pk=I.kick;
 if(p.k>0&&!p.hit&&Math.hypot(B.x-(p.x+p.d*38*s),B.y-(p.y-28*s))<cfg.size+38*s){p.hit=true;const S=(560+a.kick*52)*(1.2-.055*cfg.weight);B.vx=p.d*S*.86+p.vx*.3;B.vy=-S*(B.y<p.y-60?.3:.56);B.sq=.16;dust(B.x,B.y,6);tone(190,.14,.2,'triangle',60)}
 // Chilena: con la pelota detrás, la patada la levanta hacia delante
 if(p.k>0&&!p.hit&&(B.x-p.x)*p.d<0&&Math.hypot(B.x-(p.x-p.d*30*s),B.y-(p.y-30*s))<cfg.size+34*s){p.hit=true;p.k=.22;const S=(560+a.kick*52)*(1.2-.055*cfg.weight);B.vx=p.d*S*.5;B.vy=-S*.95;dust(B.x,B.y,6);tone(190,.14,.2,'triangle',60)}
 if(p.k>0&&p.hit)return false;
 const h=touch(p,p.x,p.y-80*s,40*s);return touch(p,p.x,p.y-30*s,27*s)||h}
function step(dt){
 for(const p of parts){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.c?260:100)*dt}parts=parts.filter(p=>p.t>0);cheer=Math.max(0,cheer-dt);B.sq*=1-Math.min(1,dt*11);
 if(st=='end')return;
 const live=st=='demo'||st=='play';
 if(live){P.forEach(p=>{if(st=='demo'||(p.i&&cfg.mode==1))think(p,dt)});if(st!='demo'){human(P[0],0);if(cfg.mode==2)human(P[1],1)}}else P.forEach(p=>p.inp={});
 const r=cfg.size,w=cfg.weight,e=cfg.bounce/100;
 B.vy+=(380+w*150)*dt;const k=1-dt*(.05+.9/w);B.vx*=k;B.vy*=k;const v=Math.hypot(B.vx,B.vy);if(v>1400){B.vx*=1400/v;B.vy*=1400/v}
 B.x+=B.vx*dt;B.y+=B.vy*dt;B.a+=B.vx/r*dt;
 const t0=stepP(P[0],dt),t1=stepP(P[1],dt);if(t0&&t1)B.vy=-420;
 const gap=P[1].x-P[0].x;if(Math.abs(gap)<56&&Math.abs(P[0].y-P[1].y)<95){const q=(56-Math.abs(gap))/2*(gap<0?-1:1)*.3;P[0].x=clamp(P[0].x-q,32,W-32);P[1].x=clamp(P[1].x+q,32,W-32)}
 for(const s of[0,1]){const px=s?clamp(B.x,W-GW,W+40):clamp(B.x,-40,GW),py=G-GH,dx=B.x-px,dy=B.y-py,q=Math.hypot(dx,dy);if(q<r+5&&q>0){B.x=px+dx/q*(r+5);B.y=py+dy/q*(r+5);bounceOff(dx/q,dy/q,e*.8);if(dy<0)B.vx+=(s?-1:1)*500*dt}}
 if(B.x<r){B.x=r;bounceOff(1,0,e*.9)}if(B.x>W-r){B.x=W-r;bounceOff(-1,0,e*.9)}if(B.y<-260){B.y=-260;bounceOff(0,1,.3)}
 if(B.y>G+8-r){B.y=G+8-r;if(B.vy<45)B.vy=0;else bounceOff(0,-1,e);B.vx*=1-dt*(.6+w*.13)}
 if(live){stuck=Math.hypot(B.vx,B.vy)<25?stuck+dt:0;if(stuck>4){B.vy=-600;B.vx=(W/2-B.x)*.8;stuck=0}
  if(B.y>G-GH&&(B.x<GW-6||B.x>W-GW+6))scored(B.x<W/2?1:0)}
 if(live&&cfg.crazy&&(crazyT-=dt)<=0){crazyT=8;const o=Object.keys(BALLS).filter(k=>k!=cfg.skin),n=o[rnd()*o.length|0];setBall(n);if(st=='play')toast('¡Ahora es '+BALLS[n].msg+'!',1.4)}
 if(st=='play'&&!golden){time-=dt;if(time<=0){time=0;if(score[0]==score[1]){golden=true;extra=30;toast('¡Gol de oro!',1.8);whistle()}else finish()}}
 else if(st=='play'&&(extra-=dt)<=0)finish();
 if(st=='goal'||st=='dgoal'){wait-=dt;if(wait<=0){if(st=='dgoal'){st='demo';place()}else if(golden||time<=0)finish();else{st='play';place()}}}
 hud()}
function scored(i){score[i]++;P[i].mood=1;P[1-i].mood=-1;cheer=calm?0:2.2;wait=2;if(!calm)for(let j=0;j<60;j++)parts.push({x:B.x+(rnd()-.5)*160,y:B.y-60,vx:(rnd()-.5)*520,vy:-150-rnd()*330,t:1.4+rnd(),c:[tm(i).c,tm(i).s,'#ffcb3a'][j%3]});
 if(st=='demo'){st='dgoal';return}st='goal';toast('¡GOOOL!',1.8);[523,659,784,1047].forEach((f,n)=>tone(f,.22,.1,'triangle',f,n*.11))}
function finish(){st='end';const w=score[0]>score[1]?0:1;const tie=score[0]==score[1];P[w].mood=tie?0:1;P[1-w].mood=tie?0:-1;toast(tie?'¡Empate!':'¡Gana '+tm(w).n+'!',1e9);whistle();$('go').textContent='Otra vez';$('menu').hidden=false;$('pause').disabled=true}

/* ---- Interfaz ---- */
const txt=(e,t)=>{if(e.textContent!==t)e.textContent=t};
function hud(){txt($('g0'),''+score[0]);txt($('g1'),''+score[1]);const s=Math.ceil(time);txt($('clock'),golden?'ORO':(s/60|0)+':'+String(s%60).padStart(2,'0'))}
function toast(t,s){$('toast').textContent=t;toastT=s}
const K={},T=[{},{}];
function human(p,i){const o=cfg.mode==1,A=['KeyA','KeyD','KeyW','Space'],R=['ArrowLeft','ArrowRight','ArrowUp','Enter'];const Q=['KeyJ','KeyL','KeyI','KeyK'],h=n=>i?K[R[n]]||K[Q[n]]:K[A[n]]||(o&&K[R[n]]);
 p.inp={left:h(0),right:h(1),jump:h(2),kick:h(3)};for(const k in T[i])if(T[i][k])p.inp[k]=true}
const USED=['KeyA','KeyD','KeyW','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','KeyJ','KeyL','KeyI','KeyK'];
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input')||(e.target.closest('button')&&['Space','Enter'].includes(e.code)))return;if(e.code=='KeyP'&&!e.repeat)return setPause(!paused);if((st=='play'||st=='goal')&&!paused&&USED.includes(e.code)){K[e.code]=true;e.preventDefault()}});
addEventListener('keyup',e=>K[e.code]=false);
const clear=()=>{for(const k in K)K[k]=false;T[0]={};T[1]={}};
// Tras un clic en pleno partido, el teclado vuelve al campo
addEventListener('click',e=>{if(e.detail&&(st=='play'||st=='goal')&&!paused)cv.focus({preventScroll:true})});
addEventListener('blur',()=>{clear();setPause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden)setPause(true)});
function setPause(v){if(st!='play'&&st!='goal')return;paused=v;clear();$('pause').textContent=v?'Seguir':'Pausa';toast(v?'Pausa':'',v?1e9:0)}
$('pause').onclick=()=>{setPause(!paused);cv.focus({preventScroll:true})};
$('snd').onclick=()=>{cfg.snd=!cfg.snd;sync()};
for(const b of document.querySelectorAll('#pad button')){const k=b.dataset.k,i=+b.parentNode.dataset.p;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);T[i][k]=true};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>T[i][k]=false;b.oncontextmenu=e=>e.preventDefault()}
$('go').onclick=()=>{try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume()}catch{}
 st='play';score=[0,0];time=DURATION;golden=paused=false;crazyT=8;parts=[];clear();place();toast('¡A jugar!',1);whistle();$('menu').hidden=true;$('pause').disabled=false;$('pause').textContent='Pausa';hud();cv.focus({preventScroll:true});innerHeight<=520?scrollTo(0,0):$('stage').scrollIntoView({block:'nearest'})};
for(const id of['mode','lvl'])$(id).onclick=e=>{const b=e.target.closest('button');if(b){cfg[id]=+b.dataset.v;clear();sync()}};

function thumb(c,f){const q=c.getContext('2d');c.width=c.height=120;q.scale(1.2,1.2);f(q)}
const list=(o,ex)=>Object.entries(o).map(([k,v])=>`<button data-v="${k}"><canvas></canvas>${v.n}</button>`).join('');
$('balls').innerHTML=list(BALLS);$('balls').querySelectorAll('button').forEach(b=>thumb(b.firstChild,q=>ball(q,50,50,20+BALLS[b.dataset.v].size*.55,.3,b.dataset.v,BALLS[b.dataset.v].color)));
$('balls').onclick=e=>{const b=e.target.closest('button');if(b)setBall(b.dataset.v)};
for(const i of[0,1]){const g=$('a'+i);g.innerHTML=list(ANIMALS);g.querySelectorAll('button').forEach(b=>thumb(b.firstChild,q=>{q.translate(50,b.dataset.v=='conejo'?66:55);const z=b.dataset.v=='conejo'?.72:b.dataset.v=='elefante'?.7:.82;q.scale(z,z);HEAD[b.dataset.v](q,i?-1:1,i?-.6:.6,0,1)}));
 g.onclick=e=>{const b=e.target.closest('button');if(b){cfg.animals[i]=b.dataset.v;sync()}}}
function setTeam(i,k){if(cfg.teams[1-i]==k)cfg.teams[1-i]=cfg.teams[i];cfg.teams[i]=k;sync();if(sc&&far){build();draw()}}
for(const i of[0,1]){const g=$('e'+i);g.innerHTML=list(TEAMS);g.querySelectorAll('button').forEach(b=>thumb(b.firstChild,q=>{q.translate(50,88);q.scale(1.2,1.2);shirt(q,TEAMS[b.dataset.v])}));
 g.onclick=e=>{const b=e.target.closest('button');if(b)setTeam(i,b.dataset.v)};
 $('t'+i).onclick=()=>{const o=Object.keys(TEAMS);let n=o.indexOf(cfg.teams[i]);do n=(n+1)%o.length;while(o[n]==cfg.teams[1-i]);setTeam(i,o[n])}}
$('cols').innerHTML=COLORS.map((c,i)=>`<button data-v="${c}" style="background:${c}" aria-label="${['Negro','Rojo','Naranja','Verde','Azul','Morado','Rosa','Marrón'][i]}"></button>`).join('');
$('cols').onclick=e=>{const b=e.target.closest('button');if(b){cfg.color=b.dataset.v;sync()}};
function setBall(k){const{size,bounce,weight,color}=BALLS[k];Object.assign(cfg,{skin:k,size,bounce,weight,color});sync()}
for(const k of['size','bounce','weight']){$(k).oninput=e=>{cfg[k]=+e.target.value;sync()};$(k).onpointerup=e=>{e.target.blur();if(st=='play')cv.focus({preventScroll:true})}}
$('rnd').onclick=()=>{const o=Object.keys(BALLS);Object.assign(cfg,{skin:o[rnd()*o.length|0],size:14+rnd()*33|0,bounce:20+rnd()*79|0,weight:1+rnd()*10|0,color:COLORS[rnd()*COLORS.length|0]});sync()};
$('crazy').onchange=e=>{cfg.crazy=e.target.checked;crazyT=8;sync()};
function sync(){
 for(const[id,v]of[['balls',cfg.skin],['cols',cfg.color],['e0',cfg.teams[0]],['e1',cfg.teams[1]],['a0',cfg.animals[0]],['a1',cfg.animals[1]],['mode',cfg.mode],['lvl',cfg.lvl]])$(id).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==v));
 for(const k of['size','bounce','weight'])$(k).value=cfg[k];txt($('osize'),cfg.size+'');txt($('obounce'),cfg.bounce+' %');txt($('oweight'),cfg.weight+'');$('crazy').checked=cfg.crazy;
 $('pad').className=cfg.mode==2?'duo':'';[0,1].forEach(i=>{const q=$('pad').children[i];q.style.cssText=cfg.mode==2?`background:${tm(i).c};color:${tm(i).t}`:''});$('lvl').style.display=cfg.mode==2?'none':'';txt($('snd'),'Sonido: '+(cfg.snd?'sí':'no'));$('snd').setAttribute('aria-pressed',cfg.snd);
 txt($('keys'),cfg.mode==1?'A y D o flechas para correr, W o ↑ para saltar, espacio o Intro para patear, P para pausa. Con la pelota detrás, la patada es una chilena':'Jugador 1: A, D, W y espacio. Jugador 2: ←, →, ↑ e Intro, o J, L, I y K. Pausa: P');
 for(const i of[0,1]){const a=ANIMALS[cfg.animals[i]],t=tm(i),who=cfg.mode==2?'Jugador '+(i+1):i?'Rival':'Tu equipo';
  txt($('h'+i),who+': '+t.n);txt($('j'+i),cfg.mode==2||!i?'¿Qué animal juega?':'¿Qué animal juega en el rival?');txt($('n'+i),t.ab);$('s'+i).style.cssText=`background:${t.c};color:${t.t}`;
  const b=$('t'+i);b.lastChild.innerHTML=`<small>${who}</small>${t.n}`;b.setAttribute('aria-label',`${who}: ${t.n}. Cambiar equipo`);thumb(b.firstChild,q=>{q.translate(50,88);q.scale(1.2,1.2);shirt(q,t)});
  $('st'+i).innerHTML=[['Velocidad',a.speed],['Salto',a.jump],['Patada',a.kick]].map(([n,v])=>`${n}<i><i style="width:${v*20}%"></i></i>`).join('')}
 try{localStorage.setItem('futbol-animal',JSON.stringify(cfg))}catch{}}
function load(o){if(!o||typeof o!='object')return;if(BALLS[o.skin])cfg.skin=o.skin;for(const[k,a,b]of[['size',14,46],['bounce',20,98],['weight',1,10],['mode',1,2],['lvl',0,2]])if(Number.isFinite(o[k]))cfg[k]=clamp(o[k],a,b);if(COLORS.includes(o.color))cfg.color=o.color;cfg.crazy=!!o.crazy;cfg.snd=o.snd!==false;if(Array.isArray(o.teams)&&o.teams[0]!=o.teams[1]&&TEAMS[o.teams[0]]&&TEAMS[o.teams[1]])cfg.teams=[o.teams[0],o.teams[1]];if(Array.isArray(o.animals))[0,1].forEach(i=>{if(ANIMALS[o.animals[i]])cfg.animals[i]=o.animals[i]})}

/* ---- Prueba de rebote ---- */
const tc=$('test'),tx=tc.getContext('2d'),D={y:60,v:0,t:0,a:0,sq:0,tr:[]};let tw=1,th=1,td=1;
function drawTest(dt){const fl=th-34,r=cfg.size*1.25;
 if(!calm){D.t+=dt;D.v+=(380+cfg.weight*150)*dt;D.y+=D.v*dt;D.a+=dt;D.sq*=1-Math.min(1,dt*11);if(D.y>fl-r){D.y=fl-r;if(D.v>45){D.sq=clamp(D.v/3000,0,.25)*(1.1-cfg.weight*.08);D.v*=-cfg.bounce/100}else D.v=0}if(D.t>4.5)Object.assign(D,{y:r+14,v:0,t:0,tr:[]});D.tr.push(D.y);if(D.tr.length>270)D.tr.shift()}else D.y=fl-r;
 tx.setTransform(td,0,0,td,0,0);tx.fillStyle='#38b0bd';tx.fillRect(0,0,tw,th);el(tx,tw*.8,th*.24,34,34,'#ffdc5c');pa(tx,`M0 ${fl-26}Q${tw*.25} ${fl-80} ${tw*.55} ${fl-28}T${tw} ${fl-40}V${th}H0z`,'#6cb377');tx.fillStyle='#46a83f';tx.fillRect(0,fl,tw,th);
 tx.strokeStyle='#fffc';tx.lineWidth=4;tx.lineCap='round';tx.setLineDash([1,9]);tx.beginPath();const n=D.tr.length;D.tr.forEach((y,i)=>tx.lineTo(tw*.5-(n-i)*tw/560,y));tx.stroke();tx.setLineDash([]);
 el(tx,tw/2,fl+4,r*.8,6,'#0d401f55');ball(tx,tw/2,D.y,r,D.a,cfg.skin,cfg.color,D.sq)}
function size(){const d=Math.min(devicePixelRatio||1,2),b=cv.getBoundingClientRect(),t=tc.getBoundingClientRect();
 if(cv.width!=Math.round(b.width*d)||cv.height!=Math.round(b.height*d)){cv.width=Math.round(b.width*d);cv.height=Math.round(b.height*d);sc=cv.height/H;vw=cv.width/sc;build();cam=vw>=W?(W-vw)/2:clamp(B.x-vw/2,-30,W+30-vw);draw()}
 tw=t.width;th=t.height;td=d;if(tc.width!=Math.round(tw*d)||tc.height!=Math.round(th*d)){tc.width=Math.round(tw*d);tc.height=Math.round(th*d);drawTest(0)}}
let last=0,acc=0;
function frame(t){document.body.classList.toggle('playing',$('menu').hidden);$('stage').classList.toggle('full',cfg.mode==2&&$('menu').hidden);const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(!paused&&!(calm&&(st=='demo'||st=='dgoal'))){acc+=dt;while(acc>=1/120){step(1/120);acc-=1/120}if(toastT>0&&(toastT-=dt)<=0)$('toast').textContent=''}
 draw();drawTest(dt);requestAnimationFrame(frame)}
function start(){try{load(JSON.parse(localStorage.getItem('futbol-animal')))}catch{}
 place();
 sync();hud();size();const ro=new ResizeObserver(size);ro.observe(cv);ro.observe(tc);requestAnimationFrame(frame)}
start();

/* ---- App instalable ---- */
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
let ask;const installed=matchMedia('(display-mode:standalone)').matches||navigator.standalone;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('app').hidden=false});
addEventListener('appinstalled',()=>{$('app').hidden=true});
$('inst').onclick=async()=>{if(!ask)return;const e=ask;ask=null;e.prompt();await e.userChoice;$('app').hidden=true};
if(!installed&&(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1))){$('app').hidden=false;$('inst').hidden=true;$('ios').hidden=false}
}
