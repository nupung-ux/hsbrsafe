/* 화성바른초 안전 체험: 비상대피로 확인(애니메이션) + 화재 상황 대피하기
   3D 학교 탐방(hsbrmap) 본문 뒤에 얹는다. 본문의 P, grids, cell, canStand, SHAFTS, doorsByFloor, enterRoom 등을 그대로 쓴다.
   재난 종류는 HAZ 에 하나씩 추가한다(지금은 fire 하나). */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const N=NX*NZ,YARD=[30,92];
const SF={mode:null,room:null,fireKey:'rand',fire:null,state:'idle',t:0,path:null,segs:[],dotsG:null,fxG:null,zone:null,zoneSave:null,
  did:{shout:-1,tell:-1,mask:-1},crouch:false,crouchT:0,inT:0,zoneHit:0,elev:false,par:0,sound:true,animI:0,animS:0};
window.SAFE=SF;

/* ---------- 1층 출구 모두 열기: 닫아 둔 문 자리의 벽 칸을 복도로 바꾼다 ---------- */
function openExits(){const G=grids[0],set=(x,z,v)=>{const i=gi(x),j=gj(z);if(i>=0&&j>=0&&i<NX&&j<NZ)G[j*NX+i]=v;};
  CLOSED.forEach(c=>{let best=null;
    [[1,0],[0,1]].forEach(d=>{for(let a=0.5;a<=3;a+=0.5)for(let b=0.5;b<=3;b+=0.5){const p=cell(0,c[0]+d[0]*a,c[1]+d[1]*a),q=cell(0,c[0]-d[0]*b,c[1]-d[1]*b);
      if(isWalk(p)&&isWalk(q)&&(p===5)!==(q===5)){if(!best||a+b<best.a+best.b)best={d,a,b};}}});
    if(!best)return;const d=best.d,px=-d[1],pz=d[0];
    for(let t=-best.b;t<=best.a;t+=0.25)for(let w=-0.8;w<=0.8;w+=0.25){const x=c[0]+d[0]*t+px*w,z=c[1]+d[1]*t+pz*w;if(!isWalk(cell(0,x,z)))set(x,z,2);}});}

/* ---------- 길 찾기: 층마다 거리 지도를 만들고 계단으로 잇는다 ---------- */
function heapPush(h,d,i){h.push([d,i]);let k=h.length-1;while(k>0){const p=(k-1)>>1;if(h[p][0]<=h[k][0])break;const t=h[p];h[p]=h[k];h[k]=t;k=p;}}
function heapPop(h){const top=h[0],last=h.pop();if(h.length){h[0]=last;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<h.length&&h[l][0]<h[m][0])m=l;if(r<h.length&&h[r][0]<h[m][0])m=r;if(m===k)break;const t=h[m];h[m]=h[k];h[k]=t;k=m;}}return top;}
const cx=i=>GX0+(i+0.5)*CS,cz=j=>GZ0+(j+0.5)*CS;
function okCell(f,i,j){const x=cx(i),z=cz(j);return canStand(f,x,z)&&!shaftAt(x,z);}
function field(f,srcs){const D=new Float32Array(N).fill(1e9),h=[];
  srcs.forEach(s=>{const i=gi(s[0]),j=gj(s[1]);if(i<0||j<0||i>=NX||j>=NZ)return;const k=j*NX+i,v=Math.fround(s[2]);if(v<D[k]){D[k]=v;heapPush(h,v,k);}});
  const H=f===0?new Float32Array(N).fill(NaN):null,gh=k=>{if(!H)return 0;if(H[k]!==H[k])H[k]=groundH(cx(k%NX),cz((k/NX)|0),0);return H[k];};
  const OK=new Int8Array(N),ok=(i,j)=>{const k=j*NX+i;if(!OK[k])OK[k]=okCell(f,i,j)?1:2;return OK[k]===1;};
  while(h.length){const [d,k]=heapPop(h);if(d>D[k])continue;const i=k%NX,j=(k/NX)|0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=NX||nj>=NZ||!ok(ni,nj))continue;
      if(di&&dj&&(!ok(i+di,j)||!ok(i,j+dj)))continue;const nk=nj*NX+ni;if(H&&Math.abs(gh(nk)-gh(k))>0.45)continue;
      const nd=Math.fround(d+CS*(di&&dj?1.414:1));if(nd<D[nk]){D[nk]=nd;heapPush(h,nd,nk);}}}
  return D;}
const landing=(S,side)=>[side==='dn'?S.xl:S.xr,S.z1+0.45];
const flightLen=S=>2*Math.abs(S.zN-S.zF)+3;
let FLD=null;
function buildFields(){const F=[];F[0]=field(0,[[YARD[0],YARD[1],0]]);
  for(let k=1;k<NF;k++){const srcs=[];SHAFTS.forEach((S,si)=>{const a=landing(S,'up'),d=F[k-1][gj(a[1])*NX+gi(a[0])];if(d<1e8){const b=landing(S,'dn');srcs.push([b[0],b[1],d+flightLen(S)+1.2,si]);}});F[k]=field(k,srcs);F[k].srcs=srcs;}
  FLD=F;return F;}
function trace(f,x,z){const D=FLD[f],out=[];let i=gi(x),j=gj(z),guard=0;
  if(D[j*NX+i]>1e8){let b=null,bd=1e9;for(let dj=-6;dj<=6;dj++)for(let di=-6;di<=6;di++){const k=(j+dj)*NX+i+di;if(D[k]<1e8){const d=Math.hypot(di,dj);if(d<bd){bd=d;b=[i+di,j+dj];}}}if(!b)return null;i=b[0];j=b[1];}
  out.push([cx(i),cz(j)]);
  while(guard++<4000){const k=j*NX+i;let best=-1,bv=D[k],bi=0,bj=0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=NX||nj>=NZ)continue;const v=D[nj*NX+ni];
      if(v<bv-1e-4){if(di&&dj&&(D[j*NX+ni]>1e8||D[nj*NX+i]>1e8))continue;bv=v;best=1;bi=ni;bj=nj;}}
    if(best<0)break;i=bi;j=bj;out.push([cx(i),cz(j)]);}
  return out;}
function losF(f,a,b){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/0.2);let y0=f===0?groundH(a[0],a[1],0):0;
  for(let s=1;s<=n;s++){const x=a[0]+(b[0]-a[0])*s/n,z=a[1]+(b[1]-a[1])*s/n;if(!canStand(f,x,z)||shaftAt(x,z))return false;
    for(const o of [-0.3,0.3]){const ox=x-(b[1]-a[1])/l*o,oz=z+(b[0]-a[0])/l*o;if(!canStand(f,ox,oz))return false;}
    if(f===0){const y=groundH(x,z,0);if(Math.abs(y-y0)>0.3)return false;y0=y;}}
  return true;}
function smooth(f,pts){if(pts.length<3)return pts;const out=[pts[0]];let a=0;while(a<pts.length-1){let b=Math.min(pts.length-1,a+40);while(b>a+1&&!losF(f,pts[a],pts[b]))b--;out.push(pts[b]);a=b;}return out;}
/* 길: [{f, pts:[[x,y,z]...], stair:true/false, S}] 순서대로 */
/* 정해진 대피로(비상대피로 그림): 앞 건물 서쪽 교실은 서쪽 끝 계단(1), 동쪽은 가운데 계단(0), 뒤 건물과 과학실, 실과실, 체육관, 시청각실은 뒤 건물 서쪽 계단(2) */
function desig(o){if(!o||o.f===0)return -1;if(/체육관|시청각실|과학실|실과실/.test(o.n))return 2;if(/컴퓨터실|음악실|도서관/.test(o.n))return 0;const d=o.door;if(d.z>58)return d.x<38?1:0;return d.z>40?0:2;}
const LF={};
function traceTo(D,f,x,z){const save=FLD[f];FLD[f]=D;const t=trace(f,x,z);FLD[f]=save;return t;}
function routeVia(f,x,z,si){if(!FLD)buildFields();const S=SHAFTS[si];if(!S||f===0)return null;const up=landing(S,'up'),dn=landing(S,'dn');
  for(let k=f;k>=1;k--){if(!canStand(k,dn[0],dn[1])||!canStand(k,up[0],up[1]))return null;}
  if(FLD[0][gj(up[1])*NX+gi(up[0])]>1e8)return null;
  const key=f+'_'+si+'_'+(SF.zone?SF.zone.f+'z'+SF.zone.R:'n');const D=LF[key]||(LF[key]=field(f,[[dn[0],dn[1],0]]));if(D[gj(z)*NX+gi(x)]>1e8)return null;
  const tr=traceTo(D,f,x,z);if(!tr)return null;const segs=[{f,pts:smooth(f,tr).map(p=>[p[0],f*FH,p[1]])}];
  for(let k=f;k>=1;k--){const st=shaftRoute(S,k,k-1).map(p=>[p[0],p[2]-0.16,p[1]]);st.unshift([S.xl,k*FH,S.z1+0.45],[S.xl,k*FH,S.zN]);st.push([S.xr,(k-1)*FH,S.z1+0.45]);segs.push({f:k,stair:true,S,pts:st});}
  const t0=trace(0,up[0],up[1]);if(!t0)return null;segs.push({f:0,pts:smooth(0,t0).map(p=>[p[0],groundH(p[0],p[1],0),p[1]])});
  let len=0;segs.forEach(s=>{for(let i=1;i<s.pts.length;i++)len+=Math.hypot(s.pts[i][0]-s.pts[i-1][0],s.pts[i][2]-s.pts[i-1][2]);});segs.len=len;return segs;}
/* 실에서 나가는 길: 정해진 계단이 안전하면 그 길, 막혔으면 가장 가까운 안전한 길(우회) */
function roomRoute(o){const s=doorSpotOut(o);if(!canStand(o.f,s[0],s[1]))return null;const si=desig(o);let r=si>=0?routeVia(o.f,s[0],s[1],si):null;if(r){r.desig=true;return r;}r=route(o.f,s[0],s[1]);if(r)r.desig=si<0;return r;}
SF.roomRoute=roomRoute;SF.desig=desig;
function route(f,x,z){if(!FLD)buildFields();const segs=[];let cf=f,cx0=x,cz0=z,guard=0;
  while(guard++<8){const tr=trace(cf,cx0,cz0);if(!tr)return null;const sm=smooth(cf,tr);
    segs.push({f:cf,pts:sm.map(p=>[p[0],groundH(p[0],p[1],cf),p[1]])});
    if(cf===0)break;const e=tr[tr.length-1];let S=null,bd=3;SHAFTS.forEach(s=>{const b=landing(s,'dn'),d=Math.hypot(b[0]-e[0],b[1]-e[1]);if(d<bd){bd=d;S=s;}});if(!S)return null;
    const st=shaftRoute(S,cf,cf-1).map(p=>[p[0],p[2]-0.16,p[1]]);st.unshift([S.xl,cf*FH,S.z1+0.45],[S.xl,cf*FH,S.zN]);st.push([S.xr,(cf-1)*FH,S.z1+0.45]);
    segs.push({f:cf,stair:true,S,pts:st});cf--;const a=landing(S,'up');cx0=a[0];cz0=a[1];}
  let len=0;segs.forEach(s=>{for(let i=1;i<s.pts.length;i++)len+=Math.hypot(s.pts[i][0]-s.pts[i-1][0],s.pts[i][2]-s.pts[i-1][2]);});segs.len=len;return segs;}
SF.route=route;SF.buildFields=buildFields;

/* ---------- 출발할 수 있는 실 ---------- */
function startRooms(){const out=[];roomsFlat.forEach(o=>{if(!o.door||!roomIdOf(o))return;if(o.n==='엘리베이터')return;out.push(o);});return out;}
const roomLabel=o=>{const m=/^(\d)-(\d+)반$/.exec(o.n);return m?m[1]+'학년 '+m[2]+'반':o.n;};
const roomKey=o=>(o.f+1)+':'+o.n;
function findRoom(key){if(!key)return null;const L=startRooms();return L.find(o=>roomKey(o)===key)||L.find(o=>o.n===key)||null;}
const doorOut=o=>{const d=o.door;return [d.x+d.nx*0.9,d.z+d.nz*0.9];};
function doorSpotOut(o){const d=o.door;for(const s of [0.9,1.3,-0.9,-1.3,0.5,-0.5]){const x=d.x+d.nx*s,z=d.z+d.nz*s;if(canStand(o.f,x,z)&&cell(o.f,x,z)!==1&&isIn(cell(o.f,x,z)))return [x,z];}return nearestWalk(o.f,d.x,d.z,true);}

/* ---------- 재난 종류 ---------- */
const HAZ={fire:{name:'화재',places:[{key:'sci',label:'과학실',match:o=>/^과학실/.test(o.n)},{key:'food',label:'급식실',match:o=>o.n==='급식실'},{key:'prac',label:'실과실',match:o=>o.n==='실과실'}]}};
function firePlace(key){const pl=HAZ.fire.places.find(p=>p.key===key);if(!pl)return null;const rooms=roomsFlat.filter(o=>pl.match(o)&&o.door);if(!rooms.length)return null;
  const o=rooms[0],doors=[];rooms.forEach(r=>(r.doorsAll||[r.door]).forEach(d=>{if(d)doors.push(d);}));return {key,label:pl.label,f:o.f,rooms,doors};}
/* 연기로 막히는 칸: 불난 실의 문에서 R 미터 안의 복도 */
function zoneCells(fp,R,room){const Z=[],keep=room?(room.doorsAll||[room.door]).filter(Boolean):[];const G=grids[fp.f];for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const v=G[j*NX+i];if(!(v===2||v===3||v===4))continue;const x=cx(i),z=cz(j);
    if(room&&room.f===fp.f&&keep.some(d=>Math.hypot(d.x-x,d.z-z)<2.6))continue;for(const d of fp.doors){if(Math.hypot(d.x-x,d.z-z)<R){Z.push(j*NX+i);break;}}}return Z;}
function applyZone(fp,R,room){clearZone();const Z=zoneCells(fp,R,room),G=grids[fp.f];SF.zoneSave=Z.map(k=>G[k]);Z.forEach(k=>{G[k]=0;});SF.zone={f:fp.f,cells:Z,R,set:new Set(Z)};FLD=null;}
function clearZone(){if(SF.zone){const G=grids[SF.zone.f];SF.zone.cells.forEach((k,n)=>{G[k]=SF.zoneSave[n];});SF.zone=null;SF.zoneSave=null;FLD=null;}}
/* 출발 실에서 빠져나올 길이 남도록 연기 범위를 정한다 */
function setupFire(key,room){const keys=key==='rand'?HAZ.fire.places.map(p=>p.key).sort(()=>Math.random()-0.5):[key];
  for(const k of keys){const fp=firePlace(k);if(!fp)continue;if(fp.rooms.includes(room)&&keys.length>1)continue;
    for(const R of [15,12,9,6,4.5,3]){applyZone(fp,R,room);const r=roomRoute(room);if(r){SF.fire=fp;return r;}}
    clearZone();}
  SF.fire=null;return null;}
SF.setupFire=setupFire;SF.clearZone=clearZone;SF.startRooms=startRooms;SF.firePlace=firePlace;

/* ---------- 대피로 표시(초록 점) ---------- */
let dotGeo=null,dotMat=null;
function showRoute(segs){hideRoute();if(!segs)return;const G=new THREE.Group();if(!dotGeo){dotGeo=new THREE.CircleGeometry(0.2,12);dotGeo.rotateX(-Math.PI/2);dotMat=new THREE.MeshBasicMaterial({color:0x12b76a,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});}
  segs.forEach(s=>{const P3=[];for(let i=1;i<s.pts.length;i++){const a=s.pts[i-1],b=s.pts[i],l=Math.hypot(b[0]-a[0],b[2]-a[2],b[1]-a[1]),n=Math.max(1,Math.round(l/0.75));for(let k=0;k<n;k++){const t=k/n;P3.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);}}
    const m=new THREE.InstancedMesh(dotGeo,dotMat,Math.max(1,P3.length)),M=new THREE.Matrix4();P3.forEach((p,i)=>{M.makeTranslation(p[0],p[1]+0.07,WZ(p[2]));m.setMatrixAt(i,M);});m.frustumCulled=false;m.userData={f:s.f,stair:!!s.stair};G.add(m);});
  scene.add(G);SF.dotsG=G;}
function hideRoute(){if(SF.dotsG){scene.remove(SF.dotsG);SF.dotsG.children.forEach(m=>m.dispose&&m.dispose());SF.dotsG=null;}}
function updRouteVis(){if(!SF.dotsG)return;const inSh=!!shaftAt(P.x,P.z);SF.dotsG.visible=!inRoom;SF.dotsG.children.forEach(m=>{const u=m.userData;m.visible=u.f===P.f||(u.stair&&(u.f===P.f+1||inSh&&Math.abs(u.f-P.f)<=1));});}

/* ---------- 화면 조립 ---------- */
function enterWorld(){scene.fog.near=140;scene.fog.far=460;if(farApts)farApts.visible=true;camNear(0.1);$('start').hidden=true;$('view').style.opacity=1;started=true;document.body.classList.add('safeOn');
  try{if(window.__npc){window.__npc.list.forEach(n=>{npcG.remove(n.g);});NPCS.length=0;}}catch(e){}}
function hud(html){$('sfHud').innerHTML=html;$('sfHud').hidden=!html;}
function describe(segs){const names=['가운데 계단','서쪽 끝 계단','뒤 건물 서쪽 계단','뒤 건물 동쪽 계단'],st=[];segs.forEach(s=>{if(s.stair){const n=names[SHAFTS.indexOf(s.S)];if(st[st.length-1]!==n)st.push(n);}});return st.length?st.join(' → ')+'으로 내려가 운동장으로':'바로 밖으로 나가 운동장으로';}

/* ---------- 비상대피로 확인(애니메이션) ---------- */
function flat(segs){const A=[];segs.forEach(s=>s.pts.forEach((p,i)=>{const fl=s.stair?(i<2?s.f:(i===s.pts.length-1?s.f-1:-1)):s.f;A.push({x:p[0],y:p[1],z:p[2],f:fl,stair:!!s.stair});}));return A;}
function startAnim(room){clearZone();SF.fire=null;SF.mode='anim';SF.room=room;const s=doorSpotOut(room);const segs=roomRoute(room);if(!segs){toast('이 방에서 나가는 길을 찾지 못했어요');return;}
  enterWorld();if(viewMode===0&&window.SchoolAvatars)setView(1);teleport(s[0],s[1],room.f,Math.atan2(-room.door.nx,-room.door.nz));P.x=s[0];P.z=s[1];
  SF.segs=segs;SF.path=flat(segs);SF.animI=0;SF.animS=0;SF.state='anim';SF.t=0;showRoute(segs);
  hud('<b>비상대피로</b><span>'+(room.f+1)+'층 '+roomLabel(room)+' → '+describe(segs)+'</span><div><button type="button" id="sfAgain">다시 보기</button><button type="button" id="sfWalk">직접 걸어 보기</button><button type="button" id="sfHome" class="primary">처음으로</button></div>');
  $('sfAgain').onclick=()=>startAnim(room);$('sfHome').onclick=goHome;$('sfWalk').onclick=()=>{SF.state='free';teleport(s[0],s[1],room.f,Math.atan2(-room.door.nx,-room.door.nz));toast('초록 점을 따라 운동장까지 걸어 보세요');};}
function animTick(dt){const A=SF.path;if(!A||SF.animI>=A.length-1){if(SF.state==='anim'){SF.state='animEnd';toast('운동장에 도착했어요. 이 길이 비상대피로예요');}return;}
  doorCool=1;let move=(A[SF.animI].stair&&A[SF.animI+1].stair?2.6:4.2)*dt;
  while(move>0&&SF.animI<A.length-1){const a=A[SF.animI],b=A[SF.animI+1],l=Math.hypot(b.x-a.x,b.z-a.z,b.y-a.y)||1e-6,left=l-SF.animS;
    if(move>=left){move-=left;SF.animI++;SF.animS=0;}else{SF.animS+=move;move=0;}}
  const a=A[SF.animI],b=A[Math.min(A.length-1,SF.animI+1)],l=Math.hypot(b.x-a.x,b.z-a.z,b.y-a.y)||1e-6,t=SF.animS/l;
  P.x=a.x+(b.x-a.x)*t;P.z=a.z+(b.z-a.z)*t;P.y=a.y+(b.y-a.y)*t;
  const nf=Math.max(0,Math.min(NF-1,Math.round(P.y/FH-0.02)));if(nf!==P.f)setFloor(nf);
  const dx=b.x-a.x,dz=(b.z-a.z)*WS(P.z);if(Math.hypot(dx,dz)>0.01){let ty=Math.atan2(-dx,-dz),d=ty-P.yaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;P.yaw+=d*Math.min(1,dt*5);}
  P.pitch=0;moving=true;}

/* ---------- 화재 상황 대피하기 ---------- */
const TXT={shout:'"불이야!" 외치기',tell:'선생님께 알리기',mask:'코와 입 막기',crouch:'낮은 자세'};
let audio=null,sirenT=0;
function beep(){if(!SF.sound)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type='square';o.frequency.setValueAtTime(880,t);o.frequency.linearRampToValueAtTime(660,t+0.45);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.05,t+0.03);g.gain.linearRampToValueAtTime(0.0001,t+0.5);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+0.55);}catch(e){}}
let flameTex=null,smokeTex=null;
function mkTex(kind){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  if(kind==='smoke'){const r=g.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'rgba(70,70,74,0.85)');r.addColorStop(0.6,'rgba(80,80,84,0.4)');r.addColorStop(1,'rgba(90,90,94,0)');g.fillStyle=r;g.fillRect(0,0,128,128);}
  else{const r=g.createRadialGradient(64,84,4,64,74,58);r.addColorStop(0,'rgba(255,244,170,1)');r.addColorStop(0.35,'rgba(255,170,40,0.95)');r.addColorStop(0.75,'rgba(235,70,20,0.55)');r.addColorStop(1,'rgba(200,40,10,0)');g.fillStyle=r;g.beginPath();g.moveTo(64,6);g.bezierCurveTo(104,50,118,84,96,112);g.bezierCurveTo(84,126,44,126,32,112);g.bezierCurveTo(10,84,24,50,64,6);g.fill();}
  return new THREE.CanvasTexture(c);}
function buildFx(){clearFx();const fp=SF.fire;if(!fp||!SF.zone)return;const G=new THREE.Group();flameTex=flameTex||mkTex('flame');smokeTex=smokeTex||mkTex('smoke');const y0=fp.f*FH;
  fp.doors.forEach(d=>{for(let k=0;k<3;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex,transparent:true,depthWrite:false}));s.position.set(d.x-d.nx*0.4+(k-1)*0.45*d.nz,y0+0.75,WZ(d.z-d.nz*0.4+(k-1)*0.45*d.nx));s.userData={flame:1,ph:k*2.1,b:1.5+k*0.2};G.add(s);}
    const L=new THREE.PointLight(0xff7a2a,1.1,14);L.position.set(d.x+d.nx*0.6,y0+1.4,WZ(d.z+d.nz*0.6));L.userData={light:1};G.add(L);});
  const C=SF.zone.cells;let n=0;for(let q=0;q<C.length;q+=1){const k=C[q],i=k%NX,j=(k/NX)|0;if((i%4)||(j%4))continue;if(n++>90)break;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,transparent:true,depthWrite:false,opacity:0.7}));
    const x=cx(i),z=cz(j);s.position.set(x,y0+1.5+((i*7+j*13)%10)*0.11,WZ(z));s.userData={smoke:1,ph:(i*3+j*5)%7,x,y:s.position.y};s.scale.setScalar(3.4);G.add(s);}
  scene.add(G);SF.fxG=G;}
function clearFx(){if(SF.fxG){scene.remove(SF.fxG);SF.fxG.children.forEach(o=>{if(o.material)o.material.dispose();});SF.fxG=null;}}
function fxTick(dt,now){if(!SF.fxG)return;SF.fxG.visible=!inRoom&&Math.abs(P.f-SF.fire.f)<=1;if(!SF.fxG.visible)return;SF.fxG.children.forEach(o=>{const u=o.userData;
    if(u.flame){const s=u.b*(0.85+0.2*Math.sin(now*0.011+u.ph));o.scale.set(s*0.9,s*1.25,1);}else if(u.smoke){o.position.y=u.y+0.18*Math.sin(now*0.0012+u.ph);o.position.x=u.x+0.25*Math.sin(now*0.0008+u.ph*2);o.material.opacity=0.55+0.15*Math.sin(now*0.0015+u.ph);}
    else if(u.light)o.intensity=1+0.35*Math.sin(now*0.017);});}
function setCrouch(on){SF.crouch=on;window.SAFE_CROUCH=on?1:0;if(typeof avatar!=='undefined'&&avatar&&avatar.act)avatar.act('crouch',on);const b=$('sfCrouch');if(b){b.setAttribute('aria-pressed',String(on));b.textContent=on?'낮은 자세 (하는 중)':'낮은 자세';}speedMul=SF.baseSpeed*(on?0.8:1);}
function startFire(room,fireKey){clearZone();SF.mode='fire';SF.room=room;SF.fireKey=fireKey;const segs=setupFire(fireKey,room);if(!segs){toast('이 방은 불난 곳과 너무 가까워요. 다른 곳을 골라 주세요');return;}
  enterWorld();SF.segs=segs;SF.par=Math.round(segs.len/1.7+50);SF.did={shout:-1,tell:-1,mask:-1};SF.crouchT=0;SF.inT=0;SF.tSaid=false;SF.zoneHit=0;SF.elev=false;SF.t=0;SF.state='fireWait';SF.baseSpeed=1;speedMul=1;
  buildFx();hideRoute();const s=doorSpotOut(room);teleport(s[0],s[1],room.f,Math.atan2(room.door.nx,room.door.nz));
  setTimeout(()=>{try{enterRoom(room.door);}catch(e){}},60);
  $('sfAct').hidden=false;setCrouch(false);['Shout','Tell','Mask'].forEach(k=>{const b=$('sf'+k);b.disabled=false;b.removeAttribute('data-done');});
  hud('<b class="alarm">🔔 화재 경보!</b><span id="sfMsg">불이 났어요. 알맞게 행동하고 운동장으로 대피하세요.</span><div><span id="sfTime">0초</span><button type="button" id="sfSnd">소리 '+(SF.sound?'켜짐':'꺼짐')+'</button><button type="button" id="sfHome">그만하기</button></div>');
  $('sfHome').onclick=goHome;$('sfSnd').onclick=()=>{SF.sound=!SF.sound;$('sfSnd').textContent='소리 '+(SF.sound?'켜짐':'꺼짐');};
  setTimeout(()=>{if(SF.state==='fireWait'){SF.state='fire';SF.t=0;toast('따르릉! 화재 경보가 울려요');}},1600);}
function act(k){if(SF.state!=='fire')return;if(k==='crouch'){setCrouch(!SF.crouch);return;}if(SF.did[k]>=0)return;SF.did[k]=SF.t;const b=$('sf'+k[0].toUpperCase()+k.slice(1));b.setAttribute('data-done','1');
  toast(k==='shout'?'"불이야!" 크게 외쳤어요':k==='tell'?'선생님께 불이 났다고 알렸어요':'젖은 수건으로 코와 입을 막았어요');}
function fireTick(dt,now){SF.t+=dt;$('sfTime').textContent=Math.floor(SF.t)+'초';sirenT-=dt;if(sirenT<=0){beep();sirenT=1.1;}
  if(inRoom&&!SF.tSaid){const T=(inRoom.rm._npcs||[]).find(n=>n.teacher);if(T){SF.tSaid=true;T.first=false;T.sayT=0;T.hello=['불이 났어요!','침착하게 운동장으로 대피해요'];try{npcSay(T,T.hello,7);}catch(e){}}}
  const indoor=inRoom||P.f>0||isIn(cell(0,P.x,P.z));if(indoor){SF.inT+=dt;if(SF.crouch)SF.crouchT+=dt;}
  document.body.classList.toggle('sfSmoke',!inRoom&&P.f===SF.fire.f&&nearZone(9));
  if(!inRoom){/* 연기 쪽으로 가려 하면 알려 준다 */
    if(P.f===SF.fire.f&&nearZone(1.3)&&now-SF.warn>2600){SF.warn=now;SF.zoneHit++;toast('연기가 가득해요! 불난 곳을 피해 다른 길로 가요');}
    if(Math.abs(P.x-36.25)<1.6&&P.z>66.4&&P.z<67.75&&now-SF.warnE>3000){SF.warnE=now;SF.elev=true;toast('불이 나면 엘리베이터는 타지 않아요. 계단으로!');}
    if(P.f===0&&cell(0,P.x,P.z)===5&&P.z>81&&P.x>-4&&P.x<62)finish();}
  const m=$('sfMsg');if(m){const todo=['shout','tell','mask'].filter(k=>SF.did[k]<0).map(k=>TXT[k]);m.textContent=todo.length?'할 일: '+todo.join(', ')+(SF.crouch?'':', 낮은 자세'):(SF.crouch?'잘하고 있어요. 계단으로 내려가 운동장으로!':'자세를 낮추고 계단으로 내려가 운동장으로!');}}
function nearZone(r){const Z=SF.zone;if(!Z)return false;const i0=gi(P.x),j0=gj(P.z),n=Math.ceil(r/CS);for(let dj=-n;dj<=n;dj++)for(let di=-n;di<=n;di++){if(di*di+dj*dj>n*n)continue;if(Z.set.has((j0+dj)*NX+i0+di))return true;}return false;}
function finish(){SF.state='done';document.body.classList.remove('sfSmoke');$('sfAct').hidden=true;setCrouch(false);const T=SF.t,d=SF.did,items=[];
  const add=(name,pts,max,note)=>items.push({name,pts,max,note});
  add('"불이야!" 크게 외치기',d.shout>=0&&d.shout<=20?15:d.shout>=0?8:0,15,d.shout<0?'하지 않았어요':d.shout>20?'조금 늦었어요':'');
  add('선생님께 알리기',d.tell>=0&&d.tell<=30?15:d.tell>=0?8:0,15,d.tell<0?'하지 않았어요':d.tell>30?'조금 늦었어요':'');
  add('젖은 수건으로 코와 입 막기',d.mask>=0&&d.mask<=30?15:d.mask>=0?8:0,15,d.mask<0?'하지 않았어요':d.mask>30?'조금 늦었어요':'');
  const cr=SF.inT>1?SF.crouchT/SF.inT:1;add('낮은 자세로 이동하기',cr>=0.6?15:Math.round(15*cr/0.6),15,cr>=0.6?'':'건물 안에서는 자세를 낮춰요');
  add('엘리베이터 타지 않고 계단 이용',SF.elev?0:10,10,SF.elev?'엘리베이터 쪽으로 갔어요':'');
  add('불난 곳 피해서 가기',Math.max(0,15-5*SF.zoneHit),15,SF.zoneHit?'연기 쪽으로 '+SF.zoneHit+'번 갔어요':'');
  const tp=T<=SF.par?15:Math.max(0,Math.round(15*(1-(T-SF.par)/SF.par)));add('침착하게 제때 대피하기',tp,15,Math.floor(T)+'초 걸렸어요 (기준 '+SF.par+'초)');
  const tot=items.reduce((a,b)=>a+b.pts,0);
  $('sfResBody').innerHTML='<p class="sfScore"><b>'+tot+'</b>점</p><p class="hint">불난 곳: '+(SF.fire.f+1)+'층 '+SF.fire.label+' / 출발: '+(SF.room.f+1)+'층 '+roomLabel(SF.room)+'</p><ul>'+items.map(i=>'<li class="'+(i.pts>=i.max?'ok':i.pts>0?'mid':'no')+'"><span>'+(i.pts>=i.max?'✔':i.pts>0?'△':'✘')+' '+i.name+(i.note?'<small>'+i.note+'</small>':'')+'</span><b>'+i.pts+'/'+i.max+'</b></li>').join('')+'</ul>';
  $('sfResult').hidden=false;hud('');}
function goHome(){SF.state='idle';clearZone();clearFx();hideRoute();document.body.classList.remove('sfSmoke','safeOn');$('sfAct').hidden=true;$('sfResult').hidden=true;hud('');setCrouch(false);if(inRoom)leaveRoom(true);
  $('start').hidden=false;startStep(2);started=false;$('view').style.opacity='';}
SF.startAnim=startAnim;SF.startFire=startFire;SF.finish=finish;

/* ---------- 시작 화면 ---------- */
let pick={mode:'fire',room:null,fire:'rand',f:1};
function linkOf(){const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('mode',pick.mode);if(pick.room)u.searchParams.set('room',roomKey(pick.room));if(pick.mode==='fire')u.searchParams.set('fire',pick.fire);return u.toString();}
function drawPick(){const L=startRooms();$('sfTitle').textContent=pick.mode==='fire'?'화재 상황 대피하기':'비상대피로 확인하기';
  $('sfFloors').innerHTML='';for(let f=0;f<NF;f++){const b=document.createElement('button');b.type='button';b.textContent=(f+1)+'층';b.setAttribute('aria-pressed',String(f===pick.f));b.onclick=()=>{pick.f=f;drawPick();};$('sfFloors').appendChild(b);}
  $('sfRooms').innerHTML='';const seen=new Set();L.filter(o=>o.f===pick.f).sort((a,b)=>a.n.localeCompare(b.n,'ko',{numeric:true})).forEach(o=>{if(seen.has(o.n))return;seen.add(o.n);const b=document.createElement('button');b.type='button';b.textContent=o.n;b.setAttribute('aria-pressed',String(pick.room===o));b.onclick=()=>{pick.room=o;drawPick();};$('sfRooms').appendChild(b);});
  $('sfFireRow').hidden=pick.mode!=='fire';document.querySelectorAll('#sfFire button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fire===pick.fire)));
  $('sfSel').textContent=pick.room?'출발: '+(pick.room.f+1)+'층 '+roomLabel(pick.room):'출발할 곳을 골라 주세요';$('sfGo').disabled=!pick.room;$('sfLink').disabled=!pick.room;}
function go(){if(!pick.room)return;if(pick.mode==='fire')startFire(pick.room,pick.fire);else startAnim(pick.room);}
function initUI(){document.querySelectorAll('[data-safe]').forEach(b=>b.onclick=()=>{pick.mode=b.dataset.safe;startStep(3);drawPick();});
  document.querySelectorAll('#sfFire button').forEach(b=>b.onclick=()=>{pick.fire=b.dataset.fire;drawPick();});
  $('sfGo').onclick=go;$('sfLink').onclick=()=>{const u=linkOf();(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast('링크를 복사했어요. 학생들에게 보내 주세요'),()=>{prompt('이 링크를 복사해 주세요',u);});};
  $('sfShout').onclick=()=>act('shout');$('sfTell').onclick=()=>act('tell');$('sfMask').onclick=()=>act('mask');$('sfCrouch').onclick=()=>act('crouch');
  $('sfRetry').onclick=()=>{$('sfResult').hidden=true;startFire(SF.room,SF.fireKey);};$('sfSeeRoute').onclick=()=>{$('sfResult').hidden=true;const r=SF.room;clearFx();startAnim(r);};$('sfResHome').onclick=goHome;
  /* 링크로 들어온 경우: 출발 실과 화재 장소를 미리 골라 둔다 */
  const q=new URLSearchParams(location.search),m=q.get('mode');if(m==='fire'||m==='anim'){pick.mode=m;const r=findRoom(q.get('room'));if(r){pick.room=r;pick.f=r.f;}const fk=q.get('fire');if(fk&&(fk==='rand'||HAZ.fire.places.some(p=>p.key===fk)))pick.fire=fk;SF.fromLink=true;
    const b=$('btnEnter');if(b&&r)b.innerHTML=(m==='fire'?'화재 대피 훈련 시작':'비상대피로 보기')+' <span aria-hidden="true">→</span>';
    const go3=$('start').querySelector('[data-step="1"] [data-go="2"]');if(go3)go3.onclick=()=>{startStep(3);drawPick();};}
  addEventListener('keydown',e=>{if(SF.state!=='fire'||e.repeat)return;const k={Digit1:'shout',Digit2:'tell',Digit3:'mask',KeyC:'crouch'}[e.code];if(k)act(k);});}

/* ---------- 매 프레임 ---------- */
let last=performance.now();SF.warn=0;SF.warnE=0;
function tick(now){requestAnimationFrame(tick);const dt=Math.min(0.05,(now-last)/1000);last=now;
  if(SF.state==='anim')animTick(dt);else if(SF.state==='fire')fireTick(dt,now);
  if(SF.state!=='idle'){updRouteVis();fxTick(dt,now);}}
function boot(){if(typeof doorsByFloor==='undefined'||!doorsByFloor.length||typeof roomsFlat==='undefined'||!roomsFlat.length){setTimeout(boot,200);return;}
  openExits();initUI();requestAnimationFrame(tick);SF.ready=true;}
boot();
})();
