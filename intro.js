/* 안전 체험 첫 화면의 이야기 영상: 평소 학교 → 화재 경보 → 낮은 자세로 대피 → 계단 → 운동장.
   미리 찍어 둔 동영상 파일이 아니라 학교 3D 장면을 그 자리에서 움직여 보여 준다. 그래서 전화기 세로 화면에서도 잘리지 않고, 따로 내려받을 큰 파일도 없다.
   본문의 P, FH, WZ, WS, scene, window.__cam, SchoolAvatars 와 safe.js 의 SAFE.roomRoute, SAFE.resample, SAFE.mkTex 를 쓴다.
   아이들이 걷는 길은 3층 2-2반의 정해진 대피로를 그대로 따른다. */
(function(){'use strict';
const $=id=>document.getElementById(id),S=window.SAFE;
if(!S||!$('landStory'))return;
const step0=()=>!$('start').hidden&&!$('start').querySelector('.step[data-step="0"]').hidden&&!document.hidden;
const ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);},mix=(a,b,u)=>a+(b-a)*u,mix3=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)];

let A=null,FX=null,PATH=null,K={},T=0,shotI=-1,last=0,run=false,Y3=0;

/* ---------- 등장인물 ---------- */
const CAST=[['girl',{hairStyle:'buns'}],['boy',{}],['girl',{hairStyle:'bob',glasses:true,shirt:0xb59bd6,hair:0x2b2730,bag:0xeeb754}],['boy',{headAcc:'none',shirt:0x9bc27a,skin:0xd9a27a,hair:0x2b2730}],['bunny',{}]];
const EXTRA=[['bear',0],['girl',{hairStyle:'pony',shirt:0xf0c75e}],['frog',0],['boy',{shirt:0xda7962,headAcc:'none'}],['penguin',0],['girl',{hairStyle:'long',shirt:0x79afd3}]];
function build(){const SA=window.SchoolAvatars,maskG=new THREE.BoxGeometry(0.36,0.2,0.07),maskM=new THREE.MeshLambertMaterial({color:0xf4fbff}),shG=new THREE.CircleGeometry(0.5,20),shM=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.22,depthWrite:false});
  const one=(g,id,o,scale,lite)=>{const av=SA.createSchoolAvatar(THREE,id,Object.assign({lite:!!lite},o||{}));av.root.scale.setScalar(scale);g.add(av.root);
    const m=new THREE.Mesh(maskG,maskM);m.position.set(0,av.head?-0.09:1.13,0.33);(av.head||av.root).add(m);m.visible=false;return {av,mask:m};};
  /* faces 를 주면 가벼운 모형을 얼굴별로 한 벌씩 만든다. 가벼운 모형은 입 모양이 한 덩어리로 구워져 표정을 바꿀 수 없기 때문 */
  const mk=(id,o,scale,lite,faces)=>{const g=new THREE.Group(),vs=(faces||[null]).map(f=>one(g,id,f?Object.assign({},o||{},{face:f}):o,scale,lite));vs.forEach((v,i)=>{v.av.root.visible=i===0;});
    const sh=new THREE.Mesh(shG,shM);sh.rotation.x=-Math.PI/2;sh.position.y=0.025;sh.scale.setScalar(scale);g.add(sh);g.visible=false;scene.add(g);return {g,vs,vi:0,av:vs[0].av,mask:vs[0].mask,sh,lite:!!lite,crouch:false};};
  A={hero:CAST.map((c,i)=>(i===2||i===3)?mk(c[0],c[1],0.62,true,['smile','worry']):mk(c[0],c[1],0.62,false)),teacher:mk('teacherW',{},0.86,true,['smile','worry']),
     extra:EXTRA.map(c=>mk(c[0],c[1]||{},0.6,true,['smile','worry'])),yard:[['girl',{hairStyle:'pony'}],['boy',{}],['bear',0],['frog',0]].map(c=>mk(c[0],Object.assign({face:'smile'},c[1]||{}),0.6,true)),geo:[maskG,shG],mat:[maskM,shM]};
  A.all=A.hero.concat([A.teacher],A.extra,A.yard);
  /* 줄 서서 걷는 차례: 주인공 다섯, 다른 친구들, 맨 뒤에 선생님 */
  A.line=A.hero.concat(A.extra,[A.teacher]);A.line.forEach((a,i)=>{a.lag=i*1.05+(i>=A.hero.length?0.5:0);a.lat=(i%2?0.42:-0.42);a.ph=i*1.7;});A.teacher.lag+=0.8;A.teacher.lat=0;
  /* 길: 2-2반의 정해진 대피로 */
  const room=S.startRooms().find(o=>o.n==='2-2반')||S.startRooms().find(o=>o.f===2&&o.door.z>62&&o.door.x>50);PATH=S.resample(S.roomRoute(room));Y3=room.f*FH;
  K.st=PATH.findIndex(p=>p[1]<Y3-0.05);K.f1=PATH.findIndex((p,i)=>i>K.st&&p[1]<=0.4);K.out=PATH.findIndex((p,i)=>i>K.f1&&p[2]>71.3);K.end=PATH.length-1;K.mid=PATH.findIndex((p,i)=>i>K.st&&p[1]<=Y3-FH/2+0.05);
  /* 불과 연기: 3층 복도 동쪽 */
  const G=new THREE.Group(),ft=S.mkTex('flame'),st=S.mkTex('smoke');
  for(let k=0;k<4;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ft,transparent:true,depthWrite:false}));s.position.set(69.6+(k-1.5)*0.5,Y3+0.8,WZ(66.9+(k%2)*0.5));s.userData={flame:1,ph:k*2.1,b:1.6+k*0.15};G.add(s);}
  for(let k=0;k<16;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:st,transparent:true,depthWrite:false,opacity:0.6}));const x=66.2+k*0.95,z=66.6+((k*7)%5)*0.5;s.position.set(x,Y3+1.5+((k*13)%7)*0.14,WZ(z));s.userData={smoke:1,ph:k%7,x,y:s.position.y};s.scale.setScalar(3.2);G.add(s);}
  const L=new THREE.PointLight(0xff7a2a,1.3,22);L.position.set(67.5,Y3+1.5,WZ(67.4));L.userData={light:1};G.add(L);G.visible=false;scene.add(G);FX=G;}
function dispose(){if(!A)return;A.all.forEach(a=>{scene.remove(a.g);a.vs.forEach(v=>{try{v.av.dispose();}catch(e){}});});A.geo.forEach(g=>g.dispose());A.mat.forEach(m=>m.dispose());A=null;
  if(FX){scene.remove(FX);FX.children.forEach(o=>{if(o.material)o.material.dispose();});FX=null;}}
/* 놓기: (x,y,z) 자리에 (dx,dz) 쪽을 보고 선다. 화면용 좌표에서는 z 를 WZ 로 옮긴다 */
function put(a,x,y,z,dx,dz){a.g.visible=true;a.g.position.set(x,y,WZ(z));if(dx||dz)a.g.rotation.y=Math.atan2(dx,dz*WS(z));}
function state(a,crouch,mask,mood){if(mood&&a.vs.length>1){const vi=/worry|surprise/.test(mood)?1:0;if(vi!==a.vi){a.vi=vi;a.vs.forEach((v,i)=>{v.av.root.visible=i===vi;});a.av=a.vs[vi].av;a.mask=a.vs[vi].mask;a.av.act('crouch',a.crouch);}}
  if(a.crouch!==crouch){a.crouch=crouch;a.av.act('crouch',crouch);}a.mask.visible=mask;if(mood&&!a.lite)a.av.mood(mood);}
function at(s){s=Math.max(0,Math.min((PATH.length-1)*0.8-0.01,s));const i=Math.floor(s/0.8),t=s/0.8-i,a=PATH[i],b=PATH[i+1];return {p:[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)],d:[b[0]-a[0],b[2]-a[2]]};}
/* 길 위에 줄지어 걷기 */
function march(sLead,dt,mood,outI){A.line.forEach(a=>{const s=sLead-a.lag;if(s<0){a.g.visible=false;return;}const q=at(s),l=Math.hypot(q.d[0],q.d[1])||1,out=outI!==undefined&&s/0.8>outI;
    state(a,!out&&a!==A.teacher,true,mood);put(a,q.p[0]-q.d[1]/l*a.lat,q.p[1]+Math.abs(Math.sin(T*9+a.ph))*0.03,q.p[2]+q.d[0]/l*a.lat,q.d[0],q.d[1]);a.av.update(dt*1.9,true);});}
function hideAll(){A.all.forEach(a=>{a.g.visible=false;});}
/* 카메라가 벽 속이나 건물 밖으로 나가지 않게 한다: 둘레 0.55m 가 모두 걸을 수 있는 자리 가운데, 바라던 자리에서 가장 가까운 곳 */
const RING=[[0.55,0],[-0.55,0],[0,0.55],[0,-0.55],[0.39,0.39],[-0.39,0.39],[0.39,-0.39],[-0.39,-0.39]];
function roomy(f,x,z){if(!canStand(f,x,z))return false;for(const q of RING)if(!canStand(f,x+q[0],z+q[1]))return false;return true;}
function inside(p){const f=Math.max(0,Math.min(4,Math.round((p[1]-0.6)/FH)));if(roomy(f,p[0],p[2]))return p;let best=null,bd=1e9;
  for(let dz=-2.4;dz<=2.4;dz+=0.2)for(let dx=-2.4;dx<=2.4;dx+=0.2){const d=dx*dx+dz*dz;if(d<bd&&roomy(f,p[0]+dx,p[2]+dz)){bd=d;best=[p[0]+dx,p[1],p[2]+dz];}}return best||p;}
/* 경보가 울린 순간: 모두 동쪽(연기 나는 쪽)을 돌아본다 */
function alarmPose(){const y=Y3,H=A.hero;A.extra.concat(A.yard).forEach(a=>{a.g.visible=false;});put(H[0],60.2,y,67.6,1,0.06);put(H[1],60.55,y,68.5,1,-0.1);put(H[4],60.9,y,66.98,1,0.16);put(H[2],59.1,y,69.0,1,-0.12);put(H[3],59.0,y,68.05,1,-0.04);put(A.teacher,58.3,y,67.25,1,0.06);}

/* ---------- 장면 ---------- */
const SHOTS=[
 {d:4.2,st:0,cap:'평화로운 화성바른초의 하루',f:0,foc:[32,0,90],
  tick(u,k,dt){hideAll();A.yard.forEach((a,i)=>{const w=T*0.9+i*1.6,x=27+i*2.6+Math.sin(w)*1.5,z=88.5+(i%2)*3+Math.cos(w)*1.0;put(a,x,0,z,Math.cos(w)*1.5,-Math.sin(w));a.av.update(dt,true);});
   return {p:mix3([13,11,112],[20,8.5,106],ease(k)),l:[44,9,66],near:0.5,fov:58};}},
 {d:4.6,st:0,cap:'쉬는 시간, 친구들과 이야기해요',f:2,foc:[59,0,67.5],in:1,
  setup(){hideAll();A.hero.forEach(a=>state(a,false,false,'smile'));state(A.teacher,false,false,'smile');A.hero[0].av.mood('happy');},
  tick(u,k,dt){const y=Y3,H=A.hero;put(H[0],59.7,y,67.0,1,0.9);put(H[1],60.6,y,67.8,-1,-0.9);put(H[3],62.4,y,68.6,-1,-0.3);
   put(H[2],57.4+u*0.8,y,68.4,1,0);put(H[4],66.4-u*0.85,y,66.9,-1,0);put(A.teacher,64.6,y,67.9,-1,-0.1);
   if(u>1.2&&!this.w){this.w=1;H[3].av.act('wave');}if(u>2.4&&!this.j){this.j=1;H[1].av.act('jump');}
   H.forEach((a,i)=>a.av.update(dt,i===2||i===4));A.teacher.av.update(dt,false);
   return {p:mix3([54.6,y+1.1,67.3],[55.9,y+0.98,67.4],ease(k)),l:[60.6,y+0.66,67.7],near:0.15,fov:46};}},
 {d:2.4,st:1,cap:'따르릉! 화재 경보가 울려요',f:2,foc:[60,0,67.5],fx:1,alarm:1,in:1,
  setup(){A.hero.forEach((a,i)=>state(a,false,false,i%2?'worry':'surprise'));state(A.teacher,false,false,'surprise');},
  tick(u,k,dt){const y=Y3,H=A.hero;alarmPose();
   H.forEach(a=>a.av.update(dt,false));A.teacher.av.update(dt,false);
   /* 놀란 얼굴을 가까이에서: 불빛은 카메라 뒤(동쪽)에 있다 */
   return {p:mix3([63.5,y+0.86,67.8],[62.9,y+0.82,67.75],ease(k)),l:[60.5,y+0.7,67.7],near:0.1,tight:1,fov:40};}},
 {d:2.0,st:1,cap:'복도 끝에서 연기가 나요. 불이야!',f:2,foc:[62,0,67.5],fx:1,alarm:1,in:1,
  setup(){A.hero.forEach((a,i)=>state(a,false,false,i%2?'worry':'surprise'));state(A.teacher,false,false,'worry');},
  tick(u,k,dt){const y=Y3,H=A.hero;alarmPose();H.forEach(a=>a.av.update(dt,false));A.teacher.av.update(dt,false);if(u>0.5&&!this.w){this.w=1;A.teacher.av.act('wave');}
   return {p:mix3([55.9,y+1.3,68.35],[56.6,y+1.22,68.3],ease(k)),l:[69,y+0.75,67.1],near:0.15,fov:44};}},
 {d:4.6,st:2,cap:'수건으로 코와 입을 막고, 낮은 자세로',f:2,fx:1,alarm:1,in:1,
  tick(u,k,dt){const s=4.2+u*1.9;march(s,dt,'worry');const c=at(s+2.5),t=at(s-1.2),l=Math.hypot(c.d[0],c.d[1])||1;this.foc2=t.p;
   return {p:[c.p[0]-c.d[1]/l*0.7,c.p[1]+0.62,c.p[2]+c.d[0]/l*0.7],l:[t.p[0],t.p[1]+0.5,t.p[2]],near:0.1,tight:1,fov:44};}},
 {d:4.2,st:3,cap:'엘리베이터 말고 계단으로, 뛰지 않고 차례차례',f:2,alarm:1,in:1,
  tick(u,k,dt){const s=K.st*0.8+0.4+u*1.35;march(s,dt,'worry');const a=PATH[K.st],m=PATH[K.mid],dx=m[0]-a[0],dz=m[2]-a[2],l=Math.hypot(dx,dz)||1;this.foc2=at(s).p;
   return {p:[m[0]+dx/l*0.9,m[1]+1.5,m[2]+dz/l*0.9],l:mix3([a[0],a[1]+0.35,a[2]],[m[0],m[1]+0.5,m[2]],ease(k)*0.6),near:0.1,fov:52};}},
 {d:4.0,st:4,cap:'가까운 출구로 나가 운동장으로',f:0,door:1,
  tick(u,k,dt){const s=K.out*0.8-2.5+u*2.4;march(s,dt,'worry',K.out);const o=PATH[K.out];this.foc2=[o[0],0,o[2]+1];
   return {p:mix3([o[0]-2.6,1.25,o[2]+5.2],[o[0]-2.2,1.15,o[2]+4.8],ease(k)),l:[o[0]-0.1,0.7,o[2]+1.0],near:0.2,fov:46};}},
 {d:5.4,st:4,cap:'운동장에 모여 인원을 확인해요. 모두 안전!',f:0,foc:[30,0,91],
  setup(){A.line.forEach(a=>state(a,false,false,'smile'));A.hero[0].av.mood('happy');A.hero[4].av.mood('happy');},
  tick(u,k,dt){A.hero.forEach((a,i)=>put(a,27.4+i*1.15,0,91.2,0.1,1));A.extra.forEach((a,i)=>put(a,26.9+i*1.15,0,90.0,0.1,1));put(A.teacher,33.9,0,92.6,-1,-0.45);A.yard.forEach((a,i)=>put(a,27.9+i*1.3,0,88.8,0.1,1));
   if(u>0.9&&!this.w){this.w=1;A.hero[0].av.act('wave');A.teacher.av.act('wave');}if(u>2.2&&!this.j){this.j=1;A.hero[4].av.act('jump');A.hero[1].av.act('wave');}
   A.all.forEach(a=>a.av.update(dt,false));
   return {p:mix3([30.4,0.95,93.8],[31.3,2.3,96.6],ease(k)),l:mix3([29.9,0.7,91],[30.4,1.5,88],ease(k)),near:0.15,fov:46};}}
];
const TOTAL=SHOTS.reduce((s,h)=>s+h.d,0);

/* ---------- 재생 ---------- */
function ui(sh){const li=$('landStory').children;for(let i=0;i<li.length;i++)li[i].className=i===sh.st?'on':i<sh.st?'done':'';$('landCap').textContent=sh.cap;$('start').classList.toggle('alarm',!!sh.alarm);}
function frame(now){if(!run)return;requestAnimationFrame(frame);const real=Math.min(0.2,(now-last)/1000||0),dt=Math.min(0.05,real);last=now;T=(T+real)%TOTAL; /* 느린 기기에서도 이야기는 제 속도로 흐른다 */
  let i=0,t0=0;while(i<SHOTS.length-1&&T>=t0+SHOTS[i].d){t0+=SHOTS[i].d;i++;}const sh=SHOTS[i],u=T-t0;
  if(i!==shotI){shotI=i;SHOTS.forEach(s=>{s.w=0;s.j=0;});if(i===0)hideAll();if(sh.setup)sh.setup();ui(sh);}
  const c=sh.tick(u,u/sh.d,dt),foc=sh.foc2||sh.foc||c.l;sh.foc2=null;if(sh.in)c.p=inside(c.p);
  /* 본문이 그 층의 안쪽을 보여 주도록 내 자리를 장면 한가운데로 옮겨 둔다 */
  P.x=foc[0];P.z=foc[2];P.y=foc[1]>0.5?foc[1]:(sh.f?sh.f*FH:0);P.f=Math.max(0,Math.min(4,Math.round(P.y/FH)));if(typeof updVis==='function')updVis();
  FX.visible=!!sh.fx;if(FX.visible)FX.children.forEach(o=>{const q=o.userData;if(q.flame){const s=q.b*(0.85+0.2*Math.sin(now*0.011+q.ph));o.scale.set(s*0.9,s*1.25,1);}else if(q.smoke){o.position.y=q.y+0.18*Math.sin(now*0.0012+q.ph);o.position.x=q.x+0.25*Math.sin(now*0.0008+q.ph*2);o.material.opacity=0.5+0.15*Math.sin(now*0.0015+q.ph);}else if(q.light)o.intensity=1.1+0.4*Math.sin(now*0.017);});
  /* 제목 글자가 화면 아래(넓은 화면은 왼쪽 아래)를 차지하므로 인물이 그 반대쪽에 오도록 카메라를 살짝 돌린다 */
  const wide=innerWidth>innerHeight*1.15,dx=c.l[0]-c.p[0],dy=c.l[1]-c.p[1],dz=c.l[2]-c.p[2],dist=Math.hypot(dx,dz)||1;let l=c.l.slice();
  const fov=(c.fov||48)*(wide?1:1.22),hf=fov*Math.PI/360;
  if(wide){const a=-0.4*Math.atan(Math.tan(hf)*innerWidth/innerHeight)*0.45,ca=Math.cos(a),sa=Math.sin(a);l=[c.p[0]+dx*ca-dz*sa,c.l[1]-dist*Math.tan(hf)*0.34,c.p[2]+dx*sa+dz*ca];}else l[1]-=dist*Math.tan(hf)*0.5;
  if(Math.abs(camera.fov-fov)>0.01){camera.fov=fov;camera.updateProjectionMatrix();}
  window.__cam={p:c.p,l,near:c.near};S.doorPts=sh.door?A.line.filter(a=>a.g.visible).map(a=>[a.g.position.x,PATH[K.out][2]]).concat([[PATH[K.out][0],PATH[K.out][2]]]):null;
  /* 장면이 바뀔 때 잠깐 어두워졌다 밝아진다 */
  const e=Math.min(u,sh.d-u);$('introFx').style.setProperty('--fd',String(Math.max(0,1-e/0.28)));}
function start(){if(run||!step0()||!window.SchoolAvatars||!S.ready)return;if(S.mode||(window.FILM&&window.FILM.on))return;try{if(!A)build();}catch(e){console.error('intro',e);dispose();return;}
  run=true;shotI=-1;last=performance.now();document.body.classList.add('introOn');requestAnimationFrame(frame);}
function stop(){if(!run&&!A)return;run=false;window.__cam=null;S.doorPts=null;if(camera.fov!==70){camera.fov=70;camera.updateProjectionMatrix();}$('start').classList.remove('alarm');document.body.classList.remove('introOn');$('introFx').style.setProperty('--fd','0');
  /* 체험을 시작하면 등장인물을 치워 메모리를 비운다. 첫 화면으로 돌아오면 다시 만든다 */
  if($('start').hidden||$('start').querySelector('.step[data-step="0"]').hidden){dispose();}}
/* 첫 화면을 벗어나면 멈춘다. 이미 멈춘 뒤라도 등장인물이 남아 있으면(바로가기로 체험에 들어간 경우) 마저 치운다 */
const watch=()=>{if(step0())start();else if(run||A)stop();};
new MutationObserver(watch).observe($('start'),{attributes:true,subtree:true,attributeFilter:['hidden']});
document.addEventListener('visibilitychange',watch);addEventListener('schoolavatars',()=>setTimeout(watch,50));
let tries=0;const iv=setInterval(()=>{watch();if(run||++tries>40)clearInterval(iv);},250);
window.INTRO={roomy,get cam(){return window.__cam;},get shot(){return shotI;},get doors(){return S.doorPts;},get on(){return run;},get t(){return T;},seek(t){T=t;},total:TOTAL,shots:SHOTS,stop,start};
})();
