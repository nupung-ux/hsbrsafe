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
function openExits(){const G0=grids[0].slice();window.__origOut=(x,z)=>{const i=gi(x),j=gj(z);return i>=0&&j>=0&&i<NX&&j<NZ&&G0[j*NX+i]===5;};const G=grids[0],set=(x,z,v)=>{const i=gi(x),j=gj(z);if(i>=0&&j>=0&&i<NX&&j<NZ)G[j*NX+i]=v;};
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
function field(f,srcs,only){const D=new Float32Array(N).fill(1e9),h=[];
  srcs.forEach(s=>{const i=gi(s[0]),j=gj(s[1]);if(i<0||j<0||i>=NX||j>=NZ)return;const k=j*NX+i,v=Math.fround(s[2]);if(v<D[k]){D[k]=v;heapPush(h,v,k);}});
  const H=f===0?new Float32Array(N).fill(NaN):null,gh=k=>{if(!H)return 0;if(H[k]!==H[k])H[k]=groundH(cx(k%NX),cz((k/NX)|0),0);return H[k];};
  const OK=new Int8Array(N),ok=(i,j)=>{const k=j*NX+i;if(!OK[k])OK[k]=(okCell(f,i,j)&&(!only||only(i,j)))?1:2;return OK[k]===1;};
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
/* 정해진 대피로(2026.12.25 고침)
   앞 건물(전관): 서쪽 교실은 서쪽 끝 계단(1), 동쪽 교실은 가운데 계단(0)
   가운데 통로에 문이 난 실(과학실, 컴퓨터실, 음악실, 도서관, 다목적실 등)과 체육관, 시청각실: 뒤 건물 가운데 계단(2)으로 내려가 1층 뒤 건물 복도를 따라 동쪽 끝 출입문으로
   뒤 건물(후관) 복도의 교실: 뒤 건물 동쪽 끝 계단(3)으로 내려가 바로 옆 동쪽 끝 출입문으로
   1층 다목적실, 무용실: 주출입구로 나가 운동장으로. 1층 뒤 건물 복도의 실: 동쪽 끝 출입문으로 */
function desig(o){if(!o||o.f===0)return -1;const d=o.door;if(d.z>62)return d.x<38?1:0;if(d.z<=19.6&&d.x>=47.5)return 3;return 2;}
/* 1층에서 꼭 거쳐 나가는 문: in 은 문 안쪽, out 은 문 바로 바깥 */
const GATE={main:{in:[50.3,50.5],out:[52.3,50.5]},rearE:{in:[82.5,18.8],out:[82.5,21.3]}};
const gateOfShaft=si=>(si===2||si===3)?GATE.rearE:null;
const gateOfRoom=o=>{if(!o||o.f!==0)return null;if(/다목적실|무용실/.test(o.n))return GATE.main;const d=o.door;return(d.z<=19.6&&d.x>=60)?GATE.rearE:null;}; /* 1층 뒤 건물 복도 동쪽의 실(교통안전 휴게실, 학부모회 운영실)도 동쪽 끝 출입문으로 */
let FOUT=null;const GIN={};
/* 문을 거쳐 운동장까지: 건물 안에서는 문 안쪽까지, 문을 나선 뒤에는 바깥 땅으로만 걷는다(다른 문으로 다시 들어가 가로지르지 않게) */
function gateRoute0(x,z,g){if(!FLD)buildFields();const zk=SF.zone?SF.zone.f+'z'+SF.zone.R:'n',key=g.in.join('_')+zk;
  const D=GIN[key]||(GIN[key]=field(0,[[g.in[0],g.in[1],0]]));if(D[gj(z)*NX+gi(x)]>1e8)return null;
  if(!FOUT)FOUT=field(0,[[YARD[0],YARD[1],0]],(i,j)=>window.__origOut(cx(i),cz(j)));if(FOUT[gj(g.out[1])*NX+gi(g.out[0])]>1e8)return null;
  const a=traceTo(D,0,x,z),b=traceTo(FOUT,0,g.out[0],g.out[1]);if(!a||!b)return null;
  return smooth(0,a).concat([g.in.slice(),g.out.slice()],smooth(0,b)).map(p=>[p[0],groundH(p[0],p[1],0),p[1]]);}
const segLen=segs=>{let len=0;segs.forEach(s=>{for(let i=1;i<s.pts.length;i++)len+=Math.hypot(s.pts[i][0]-s.pts[i-1][0],s.pts[i][2]-s.pts[i-1][2]);});return len;};
const LF={};
function traceTo(D,f,x,z){const save=FLD[f];FLD[f]=D;const t=trace(f,x,z);FLD[f]=save;return t;}
function routeVia(f,x,z,si){if(!FLD)buildFields();const S=SHAFTS[si];if(!S||f===0)return null;const up=landing(S,'up'),dn=landing(S,'dn');
  for(let k=f;k>=1;k--){if(!canStand(k,dn[0],dn[1])||!canStand(k,up[0],up[1]))return null;}
  if(FLD[0][gj(up[1])*NX+gi(up[0])]>1e8)return null;
  const key=f+'_'+si+'_'+(SF.zone?SF.zone.f+'z'+SF.zone.R:'n');const D=LF[key]||(LF[key]=field(f,[[dn[0],dn[1],0]]));if(D[gj(z)*NX+gi(x)]>1e8)return null;
  const tr=traceTo(D,f,x,z);if(!tr)return null;const segs=[{f,pts:smooth(f,tr).map(p=>[p[0],f*FH,p[1]])}];
  for(let k=f;k>=1;k--){const st=shaftRoute(S,k,k-1).map(p=>[p[0],p[2]-0.16,p[1]]);st.unshift([S.xl,k*FH,S.z1+0.45],[S.xl,k*FH,S.zN]);st.push([S.xr,(k-1)*FH,S.z1+0.45]);segs.push({f:k,stair:true,S,pts:st});}
  const g=gateOfShaft(si);let p0=g?gateRoute0(up[0],up[1],g):null;
  if(!p0){const t0=trace(0,up[0],up[1]);if(!t0)return null;p0=smooth(0,t0).map(p=>[p[0],groundH(p[0],p[1],0),p[1]]);}
  segs.push({f:0,pts:p0});segs.len=segLen(segs);return segs;}
/* 실에서 나가는 길: 정해진 계단이 안전하면 그 길, 막혔으면 가장 가까운 안전한 길(우회) */
function roomRoute(o){const s=doorSpotOut(o);if(!canStand(o.f,s[0],s[1]))return null;const si=desig(o),g0=gateOfRoom(o);let r=si>=0?routeVia(o.f,s[0],s[1],si):null;if(r){r.desig=true;return r;}
  if(g0){const p0=gateRoute0(s[0],s[1],g0);if(p0){r=[{f:0,pts:p0}];r.len=segLen(r);r.desig=true;return r;}}
  r=route(o.f,s[0],s[1]);if(r)r.desig=si<0&&!g0;return r;}
SF.roomRoute=roomRoute;SF.desig=desig;SF.mkTex=k=>mkTex(k);SF.resample=s=>resample(s);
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
function zoneCells(fp,R,room){const Z=[],keep=room?(room.doorsAll||[room.door]).filter(Boolean):[],G=grids[fp.f];
  /* 연기는 복도를 따라 퍼진다: 불난 실의 문에서 걸어서 R 미터 안의 복도 칸. 벽 너머나 먼 계단실은 막지 않는다 */
  const src=[];fp.doors.forEach(d=>{for(const k of [0.9,0.5,1.4,-0.9]){const x=d.x+d.nx*k,z=d.z+d.nz*k;if(canStand(fp.f,x,z)&&!shaftAt(x,z)){src.push([x,z,0]);break;}}});
  const D=field(fp.f,src);
  for(let j=1;j<NZ-1;j++)for(let i=1;i<NX-1;i++){const v=G[j*NX+i];if(!(v===2||v===3))continue;const x=cx(i),z=cz(j);if(shaftAt(x,z))continue;
    let m=1e9;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const q=D[(j+dj)*NX+i+di];if(q<m)m=q;}if(m>=R)continue;
    if(room&&room.f===fp.f&&keep.some(d=>Math.hypot(d.x-x,d.z-z)<2.6))continue;Z.push(j*NX+i);}
  return Z;}
function applyZone(fp,R,room){clearZone();const Z=zoneCells(fp,R,room),G=grids[fp.f];SF.zoneSave=Z.map(k=>G[k]);Z.forEach(k=>{G[k]=0;});SF.zone={f:fp.f,cells:Z,R,set:new Set(Z)};FLD=null;}
function clearZone(){if(SF.zone){const G=grids[SF.zone.f];SF.zone.cells.forEach((k,n)=>{G[k]=SF.zoneSave[n];});SF.zone=null;SF.zoneSave=null;FLD=null;}}
/* 출발 실에서 빠져나올 길이 남도록 연기 범위를 정한다 */
function setupFire(key,room){const keys=key==='rand'?HAZ.fire.places.map(p=>p.key).sort(()=>Math.random()-0.5):[key];
  for(const k of keys){const fp=firePlace(k);if(!fp)continue;if(fp.rooms.includes(room)&&keys.length>1)continue;
    for(const R of [18,14,10,7,4.5,3]){applyZone(fp,R,room);const r=roomRoute(room);if(r){SF.fire=fp;return r;}}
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
function describe(segs){const names=['가운데 계단','서쪽 끝 계단','뒤 건물 가운데 계단','뒤 건물 동쪽 끝 계단'],st=[];segs.forEach(s=>{if(s.stair){const n=names[SHAFTS.indexOf(s.S)];if(st[st.length-1]!==n)st.push(n);}});return st.length?st.join(' → ')+'으로 내려가 운동장으로':'바로 밖으로 나가 운동장으로';}

/* ---------- 비상대피로 확인(애니메이션) ---------- */
function flat(segs){const A=[];segs.forEach(s=>s.pts.forEach((p,i)=>{const fl=s.stair?(i<2?s.f:(i===s.pts.length-1?s.f-1:-1)):s.f;A.push({x:p[0],y:p[1],z:p[2],f:fl,stair:!!s.stair});}));return A;}
function startAnim(room){sirenSet(false);clearZone();clearEvac();SF.alarm=false;SF.fire=null;SF.mode='anim';SF.room=room;const s=doorSpotOut(room);const segs=roomRoute(room);if(!segs){toast('이 방에서 나가는 길을 찾지 못했어요');return;}
  enterWorld();if(viewMode===0&&window.SchoolAvatars)setView(typeof avSel!=='undefined'?avSel:1);teleport(s[0],s[1],room.f,Math.atan2(-room.door.nx,-room.door.nz));P.x=s[0];P.z=s[1];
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
/* 상황마다 네 가지 가운데 알맞은 행동을 고른다. 첫 번째가 정답이고, 화면에는 섞어서 보여 준다 */
const QUIZ={
 first:{q:'따르릉! 화재 경보가 울려요. 가장 먼저 무엇을 할까요?',a:[['"불이야!" 크게 외치고 선생님께 알린다','맞아요! 주변에 빨리 알려야 모두 대피할 수 있어요.'],['가방과 소지품을 챙긴다','물건을 챙기다가 대피가 늦어져요. 몸만 빨리 나가요.'],['불난 곳을 구경하러 간다','불과 연기 쪽으로 가면 아주 위험해요.'],['책상 밑에 숨어서 기다린다','책상 밑은 지진 때예요. 불이 나면 밖으로 대피해요.']]},
 move:{q:'복도에 연기가 퍼지고 있어요. 어떻게 이동할까요?',a:[['젖은 수건으로 코와 입을 막고 자세를 낮춰 이동한다','맞아요! 연기는 위로 올라가니 낮은 자세로 이동해요.'],['숨을 크게 쉬면서 힘껏 뛰어간다','연기를 많이 마시고 넘어질 수 있어요.'],['똑바로 서서 천천히 걸어간다','서 있으면 연기를 마시기 쉬워요. 자세를 낮춰요.'],['교실 문을 닫고 안에서 기다린다','대피할 수 있을 때는 빨리 밖으로 나가야 해요.']]},
 down:{q:'아래층으로 내려가야 해요. 어떻게 내려갈까요?',a:[['계단으로 차례차례 내려간다','맞아요! 불이 나면 꼭 계단으로 내려가요.'],['엘리베이터를 타고 내려간다','불이 나면 엘리베이터가 멈춰서 갇힐 수 있어요.'],['창문으로 뛰어내린다','크게 다쳐요. 절대 안 돼요.'],['옥상으로 올라가 기다린다','아래로 내려갈 수 있으면 계단으로 내려가요.']]},
 smoke:{q:'앞쪽 복도에 연기가 가득해요. 어떻게 할까요?',a:[['불난 곳을 피해 다른 계단으로 돌아간다','맞아요! 불과 연기를 피해 다른 길로 가요.'],['숨을 참고 연기 속을 뚫고 지나간다','연기 속에서는 앞이 안 보이고 숨을 쉴 수 없어요.'],['그 자리에 앉아서 기다린다','연기가 점점 퍼져요. 다른 길로 대피해요.'],['교실로 돌아가 물건을 가져온다','다시 돌아가면 위험해요.']]},
 out:{q:'건물 밖으로 나왔어요. 이제 어떻게 할까요?',a:[['운동장으로 가서 선생님, 친구들과 모인다','맞아요! 모두 모여야 빠진 친구가 없는지 알 수 있어요.'],['두고 온 물건을 가지러 다시 들어간다','한번 나오면 절대 다시 들어가지 않아요.'],['건물 바로 앞에서 불을 구경한다','건물 가까이는 위험해요. 멀리 떨어져요.'],['혼자 집으로 간다','선생님이 찾을 수 없어요. 정해진 곳에 모여요.']]}};
let audio=null,sirenT=0;
/* 화재 경보 소리: alarm.mp3 를 되풀이해 튼다. 파일을 못 틀면 만들어 낸 소리(beep)로 대신한다 */
const SIREN={el:null,ok:true,on:false};
function sirenSet(on){on=on&&SF.sound;if(on===SIREN.on)return;SIREN.on=on;
  if(!SIREN.el&&on){try{SIREN.el=new Audio('alarm.mp3?v=1');SIREN.el.loop=true;SIREN.el.volume=0.4;SIREN.el.addEventListener('error',()=>{SIREN.ok=false;});}catch(e){SIREN.ok=false;}}
  if(!SIREN.el)return;if(on){try{const pr=SIREN.el.play();if(pr&&pr.catch)pr.catch(()=>{SIREN.ok=false;});}catch(e){SIREN.ok=false;}}else{try{SIREN.el.pause();SIREN.el.currentTime=0;}catch(e){}}}
function beep(){if(!SF.sound)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type='sawtooth';o.frequency.setValueAtTime(620,t);o.frequency.linearRampToValueAtTime(980,t+0.55);o.frequency.linearRampToValueAtTime(620,t+1.1);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.045,t+0.05);g.gain.setValueAtTime(0.045,t+1.0);g.gain.linearRampToValueAtTime(0.0001,t+1.12);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+1.15);}catch(e){}}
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
  G.visible=false;scene.add(G);SF.fxG=G;}
function clearFx(){if(SF.fxG){scene.remove(SF.fxG);SF.fxG.children.forEach(o=>{if(o.material)o.material.dispose();});SF.fxG=null;}}
function fxTick(dt,now){if(!SF.fxG)return;SF.fxG.visible=SF.alarm&&!inRoom&&Math.abs(P.f-SF.fire.f)<=1;if(!SF.fxG.visible)return;SF.fxG.children.forEach(o=>{const u=o.userData;
    if(u.flame){const s=u.b*(0.85+0.2*Math.sin(now*0.011+u.ph));o.scale.set(s*0.9,s*1.25,1);}else if(u.smoke){o.position.y=u.y+0.18*Math.sin(now*0.0012+u.ph);o.position.x=u.x+0.25*Math.sin(now*0.0008+u.ph*2);o.material.opacity=0.55+0.15*Math.sin(now*0.0015+u.ph);}
    else if(u.light)o.intensity=1+0.35*Math.sin(now*0.017);});}
function setCrouch(on){SF.crouch=on;window.SAFE_CROUCH=on?1:0;if(typeof avatar!=='undefined'&&avatar&&avatar.act)avatar.act('crouch',on);const b=$('sfCrouch');if(b){b.setAttribute('aria-pressed',String(on));b.textContent=on?'낮은 자세 (하는 중)':'낮은 자세';}applySpeed();}
function applySpeed(){speedMul=SF.quizOpen?0.0001:(SF.crouch?0.8:1);}
/* 상황 선택지 */
function ask(key,then){if(SF.asked[key]||SF.quizOpen)return;const Q=QUIZ[key];SF.asked[key]={tries:0,ok:false};SF.quizOpen=key;applySpeed();
  const ord=[0,1,2,3].sort(()=>Math.random()-0.5);$('sfQ').textContent=Q.q;$('sfFb').textContent='';$('sfFb').className='';const box=$('sfOpts');box.innerHTML='';
  ord.forEach(ix=>{const b=document.createElement('button');b.type='button';b.textContent=Q.a[ix][0];b.onclick=()=>{const R=SF.asked[key];if(R.ok)return;R.tries++;
      if(ix===0){R.ok=true;b.className='ok';$('sfFb').textContent=Q.a[0][1];$('sfFb').className='ok';setTimeout(()=>{$('sfQuiz').hidden=true;SF.quizOpen=null;applySpeed();if(then)then();},1500);}
      else{b.className='no';b.disabled=true;$('sfFb').textContent=Q.a[ix][1]+' 다시 골라 보세요.';$('sfFb').className='no';}};box.appendChild(b);});
  $('sfQuiz').hidden=false;}
/* 젖은 수건: 출발하는 실 문 가까이에 놓아 둔다 */
function placeTowel(){removeTowel();const R=inRoom;if(!R)return;const rm=R.rm,W=rm.size.w,D=rm.size.d,B=rm.blocks||[],fy=rm.floorY||(()=>0);
  const free=(x,z)=>{if(x<0.5||z<0.5||x>W-0.5||z>D-0.5)return false;for(const b of B)if(x>b[0]-0.35&&x<b[2]+0.35&&z>b[1]-0.35&&z<b[3]+0.35)return false;return true;};
  const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),rx=Math.cos(P.yaw),rz=-Math.sin(P.yaw);let spot=null;
  for(const c of [[1.2,1.3],[1.2,-1.3],[2,1.2],[2,-1.2],[0.6,1.5],[0.6,-1.5],[2.8,1],[2.8,-1],[3.5,0.8],[1.5,0]]){const x=R.x+fx*c[0]+rx*c[1],z=R.z+fz*c[0]+rz*c[1];if(free(x,z)){spot=[x,z];break;}}
  if(!spot)spot=[R.x+fx*1.2,R.z+fz*1.2];
  const G=new THREE.Group(),L=c=>new THREE.MeshLambertMaterial({color:c});
  const st=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.55,0.5),L(0xc9a06a));st.position.y=0.275;G.add(st);
  const bs=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.16,0.14,16),L(0x4f9bd9));bs.position.y=0.62;G.add(bs);
  const tw=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.06,0.24),L(0xf4fbff));tw.position.y=0.71;tw.rotation.y=0.3;G.add(tw);
  const tw2=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.22,0.24),L(0xe3f1fb));tw2.position.set(0.2,0.6,0);tw2.rotation.y=0.3;G.add(tw2);
  try{const t=bubbleTex(['젖은 수건']),sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));sp.scale.set(0.42*t.userData.w/t.userData.h,0.42,1);sp.position.y=1.25;sp.renderOrder=20;sp.userData.lab=1;G.add(sp);}catch(e){}
  G.position.set(spot[0],fy(spot[0],spot[1]),spot[1]);rm.group.add(G);SF.towel={G,rm,x:spot[0],z:spot[1]};}
function removeTowel(){if(SF.towel){SF.towel.rm.group.remove(SF.towel.G);SF.towel=null;}}
function takeTowel(){if(SF.hasTowel||!SF.alarm)return;SF.hasTowel=true;SF.towelT=SF.t;removeTowel();$('sfTowel').hidden=true;toast('젖은 수건으로 코와 입을 막았어요');
  SF.mask=null;putMask();}
/* 수건은 캐릭터 얼굴(모델의 +Z 쪽) 앞에 붙인다. 캐릭터를 바꾸면 다시 붙인다 */
function putMask(){try{if(typeof avatar==='undefined'||!avatar)return;const hd=avatar.head||avatar.root;if(SF.mask&&SF.mask.parent===hd)return;const m=new THREE.Mesh(new THREE.BoxGeometry(0.36,0.2,0.07),new THREE.MeshLambertMaterial({color:0xf4fbff}));m.position.set(0,avatar.head?-0.09:1.13,0.33);hd.add(m);SF.mask=m; /* 머리에 붙여야 허리를 숙여도 얼굴 앞에 있다 */}catch(e){}}
/* 수건을 직접 눌러 잡기: 태블릿과 휴대폰은 손가락으로, 컴퓨터는 마우스로 */
function towelAt(cxp,cyp){const T=SF.towel;if(!T||!inRoom||!SF.alarm||SF.quizOpen||SF.hasTowel)return false;const r=$('view').getBoundingClientRect(),v=new THREE.Vector3();let best=1e9;
  for(const h of [0.35,0.7,1.25]){v.set(T.G.position.x,T.G.position.y+h,T.G.position.z).project(camera);if(v.z>1||v.z<-1)continue;const sx=r.left+(v.x+1)/2*r.width,sy=r.top+(1-v.y)/2*r.height;best=Math.min(best,Math.hypot(sx-cxp,sy-cyp));}
  const d=Math.hypot(inRoom.x-T.x,inRoom.z-T.z);return best<Math.max(46,Math.min(110,r.height*0.5/Math.max(1,d)));}
function towelPointer(){const c=$('view');let dn=null;
  c.addEventListener('pointerdown',e=>{dn={x:e.clientX,y:e.clientY,t:performance.now()};});
  c.addEventListener('pointerup',e=>{if(!dn)return;const moved=Math.hypot(e.clientX-dn.x,e.clientY-dn.y),dt=performance.now()-dn.t;dn=null;if(moved>12||dt>600)return;if(!towelAt(e.clientX,e.clientY))return;
    const T=SF.towel,d=Math.hypot(inRoom.x-T.x,inRoom.z-T.z);if(d>4.5)toast('조금 더 가까이 가서 잡아요');else takeTowel();});
  c.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;c.style.cursor=towelAt(e.clientX,e.clientY)?'pointer':'';});}
/* 함께 대피하는 선생님과 친구들: 대피로를 따라 줄지어 걷는다 */
function resample(segs){const A=flat(segs),out=[];for(let i=1;i<A.length;i++){const a=A[i-1],b=A[i],l=Math.hypot(b.x-a.x,b.z-a.z,b.y-a.y),n=Math.max(1,Math.ceil(l/0.8));for(let k=0;k<n;k++){const t=k/n;out.push([a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t]);}}const e=A[A.length-1];out.push([e.x,e.y,e.z]);return out;}
function spawnGroup(segs,n,teacher,lead){if(!segs||!window.SchoolAvatars)return;const path=resample(segs);for(let i=0;i<n;i++){let N;try{N=(teacher&&i===0)?mkNpc(Math.random()<0.5?'teacherW':'teacherM',0.86,{}):npcKid();}catch(e){return;}
    N.av.act('crouch',!(teacher&&i===0));N.sp.visible=false;scene.add(N.g);try{N.av.update(Math.random()*0.04,true);for(let q=0,m=Math.floor(Math.random()*9);q<m;q++)N.av.update(0.045,true);}catch(e){}SF.evac.push({N,path,bob:Math.random()*6,s:(lead||0)+(n-i)*1.5,sp:1.75+Math.random()*0.3,off:(i%2?0.45:-0.45),end:[(Math.random()-0.5)*7,(Math.random()-0.5)*4]});}}
function spawnEvac(){SF.evac=[];if(SF.segs)spawnGroup(SF.segs,4,true,1.5);
  const others=startRooms().filter(o=>o.f===SF.room.f&&o!==SF.room).map(o=>[Math.hypot(o.door.x-SF.room.door.x,o.door.z-SF.room.door.z),o]).sort((a,b)=>a[0]-b[0]).slice(0,3);
  others.forEach(q=>{const r=roomRoute(q[1]);if(r)spawnGroup(r,3,false,0);});}
function clearEvac(){(SF.evac||[]).forEach(e=>{scene.remove(e.N.g);try{e.N.av.dispose();}catch(x){}});SF.evac=[];}
function evacTick(dt){const E=SF.evac;if(!E||!E.length)return;for(const e of E){const P3=e.path,max=(P3.length-1)*0.8;const g=e.N.g;let walking=false;
    if(e.s<max){e.s=Math.min(max,e.s+e.sp*dt);walking=true;}
    const fi=Math.min(P3.length-2,Math.floor(e.s/0.8)),t=Math.min(1,e.s/0.8-fi),a=P3[fi],b=P3[fi+1];let x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,z=a[2]+(b[2]-a[2])*t;
    const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;x+=-dz/l*e.off;z+=dx/l*e.off;
    if(!walking){x=P3[P3.length-1][0]+e.end[0];z=P3[P3.length-1][2]+e.end[1];y=0;if(!e.arr){e.arr=true;e.N.av.act('crouch',false);}}
    if(walking){e.bob+=dt*15;y+=Math.abs(Math.sin(e.bob))*0.035;}g.position.set(x,y,WZ(z));if(walking)g.rotation.y=Math.atan2(dx,dz*WS(z));g.visible=!inRoom&&Math.abs(y-P.y)<2.4&&Math.hypot(x-P.x,z-P.z)<45;if(g.visible)e.N.av.update(walking?dt*2.1:dt,walking);}}
function startFire(room,fireKey){sirenSet(false);clearZone();clearEvac();SF.mode='fire';SF.room=room;SF.fireKey=fireKey;const segs=setupFire(fireKey,room);if(!segs){toast('이 방은 불난 곳과 너무 가까워요. 다른 곳을 골라 주세요');return;}
  enterWorld();SF.segs=segs;SF.par=Math.round(segs.len/1.5+70);SF.asked={};SF.quizOpen=null;SF.crouchT=0;SF.inT=0;SF.zoneHit=0;SF.elev=false;SF.t=0;SF.alarm=false;SF.hasTowel=false;SF.towelT=-1;SF.left=false;SF.tSaid=false;SF.calm=5+Math.random()*4;SF.state='fire';
  buildFx();hideRoute();const s=doorSpotOut(room);teleport(s[0],s[1],room.f,Math.atan2(room.door.nx,room.door.nz));
  setTimeout(()=>{try{enterRoom(room.door);}catch(e){}},60);
  $('sfAct').hidden=true;$('sfTowel').hidden=true;setCrouch(false);
  hud('<b id="sfHead">'+(room.f+1)+'층 '+roomLabel(room)+'</b><span id="sfMsg">즐거운 학교생활 중이에요. 교실을 둘러보세요.</span><div><span id="sfTime"></span><button type="button" id="sfSnd">소리 '+(SF.sound?'켜짐':'꺼짐')+'</button><button type="button" id="sfHome">그만하기</button></div>');
  $('sfHome').onclick=goHome;$('sfSnd').onclick=()=>{SF.sound=!SF.sound;$('sfSnd').textContent='소리 '+(SF.sound?'켜짐':'꺼짐');if(!SF.sound)sirenSet(false);};}
/* 불이 나면 교실의 선생님과 친구들 표정을 걱정하는 얼굴로 바꾼다. 가벼운 모형은 입 모양이 구워져 있어 새로 만들어 바꿔 끼운다 */
function worryFace(n){try{if(n.worried||!n.id||!window.SchoolAvatars)return;const nv=window.SchoolAvatars.createSchoolAvatar(THREE,n.id,Object.assign({lite:true},n.opts||{},{face:'worry'}));nv.root.scale.setScalar(n.scale);if(typeof castAll==='function')castAll(nv.root);n.g.remove(n.av.root);n.av.dispose();n.g.add(nv.root);n.av=nv;n.worried=true;}catch(e){}}
function alarmOn(){SF.alarm=true;SF.t=0;$('sfHead').innerHTML='🔔 화재 경보!';$('sfHead').className='alarm';$('sfAct').hidden=false;document.body.classList.add('sfAlarm');
  if(inRoom){placeTowel();{const kids=(inRoom.rm._npcs||[]).filter(n=>!n.teacher);kids.forEach((n,i)=>setTimeout(()=>{if(SF.alarm)worryFace(n);},60+i*35));}(inRoom.rm._npcs||[]).forEach(n=>{n.cool=1e9;n.resp=null;n.bt=0;if(n.teacher){worryFace(n);n.first=false;n.sayT=0;try{npcSay(n,['불이 났어요!','침착하게 운동장으로 대피해요'],8);n.av.act('wave');}catch(e){}}else{n.flee=true;n.av.act('sit',false);n.mode='stand';}});SF.fleeTo=[inRoom.x,inRoom.z];}
  ask('first');}
function fireTick(dt,now){
  if(!SF.alarm){if(inRoom&&!roomBusy){SF.calm-=dt;if(SF.calm<=0)alarmOn();}return;}
  if(!SF.quizOpen)SF.t+=dt;$('sfTime').textContent=Math.floor(SF.t)+'초';sirenSet(true);if(!SIREN.ok){sirenT-=dt;if(sirenT<=0){beep();sirenT=1.6;}}
  /* 교실 안: 친구들은 문으로 나가고, 인사는 하지 않는다 */
  if(inRoom){const L=inRoom.rm._npcs||[];for(let i=L.length-1;i>=0;i--){const n=L[i];n.cool=1e9;if(!n.flee)continue;const dx=SF.fleeTo[0]-n.x,dz=SF.fleeTo[1]-n.z,d=Math.hypot(dx,dz);if(d<0.7){inRoom.rm.group.remove(n.g);L.splice(i,1);continue;}n.x+=dx/d*2.2*dt;n.z+=dz/d*2.2*dt;n.yaw=n.home=Math.atan2(dx,dz);n.av.update(dt*0.5,true);}
    const T=SF.towel;if(T){const near=Math.hypot(inRoom.x-T.x,inRoom.z-T.z)<1.9;$('sfTowel').hidden=!near||!!SF.quizOpen;T.G.children.forEach(o=>{if(o.userData.lab)o.position.y=1.25+0.06*Math.sin(now*0.005);});}}
  else $('sfTowel').hidden=true;
  if(SF.hasTowel)putMask();
  const indoor=inRoom||P.f>0||isIn(cell(0,P.x,P.z));if(indoor&&SF.left&&!SF.quizOpen){SF.inT+=dt;if(SF.crouch)SF.crouchT+=dt;}
  document.body.classList.toggle('sfSmoke',!inRoom&&P.f===SF.fire.f&&nearZone(9));
  if(!inRoom&&!roomBusy){
    if(!SF.left){SF.left=true;if(!SF.hasTowel)toast('젖은 수건을 두고 나왔어요');spawnEvac();ask('move');}
    if(P.f===SF.fire.f&&nearZone(1.3)&&now-SF.warn>2600){SF.warn=now;SF.zoneHit++;if(!SF.asked.smoke)ask('smoke');else toast('연기가 가득해요! 불난 곳을 피해 다른 길로 가요');}
    if(Math.abs(P.x-36.25)<1.6&&P.z>66.4&&P.z<67.75&&now-SF.warnE>3000){SF.warnE=now;SF.elev=true;toast('불이 나면 엘리베이터는 타지 않아요. 계단으로!');}
    if(P.f>0&&!SF.asked.down&&!shaftAt(P.x,P.z)){for(const S of SHAFTS){if(Math.hypot(S.xm-P.x,S.z1+1.5-P.z)<5.5){ask('down');break;}}if(!SF.asked.down&&Math.hypot(36.25-P.x,68-P.z)<4)ask('down');}
    const outside=P.f===0&&cell(0,P.x,P.z)===5;if(outside&&!SF.asked.out)ask('out');
    if(outside&&P.z>81&&P.x>-4&&P.x<62&&!SF.quizOpen)finish();}
  const m=$('sfMsg');if(m)m.textContent=inRoom?(SF.hasTowel?'문으로 나가 대피해요.':'젖은 수건을 눌러서 잡고, 문으로 나가요.'):(P.f>0?(SF.crouch?'잘하고 있어요. 계단으로 내려가요.':'"낮은 자세" 단추를 눌러 자세를 낮추고 계단으로!'):'밖으로 나가 운동장으로 가요.');}
function nearZone(r){const Z=SF.zone;if(!Z)return false;const i0=gi(P.x),j0=gj(P.z),n=Math.ceil(r/CS);for(let dj=-n;dj<=n;dj++)for(let di=-n;di<=n;di++){if(di*di+dj*dj>n*n)continue;if(Z.set.has((j0+dj)*NX+i0+di))return true;}return false;}
function finish(){sirenSet(false);SF.state='done';document.body.classList.remove('sfSmoke','sfAlarm');$('sfAct').hidden=true;$('sfQuiz').hidden=true;setCrouch(false);if(SF.mask){if(SF.mask.parent)SF.mask.parent.remove(SF.mask);SF.mask=null;}const T=SF.t,items=[];
  const add=(name,pts,max,note)=>items.push({name,pts,max,note});
  [['first','불이 난 것을 알리기'],['move','연기 속 이동 방법 고르기'],['down','내려가는 방법 고르기'],['smoke','연기를 만났을 때'],['out','밖으로 나온 뒤']].forEach(q=>{const R=SF.asked[q[0]];if(!R)return;add(q[1],R.tries<=1?15:R.tries===2?8:0,15,R.tries<=1?'':R.tries+'번 만에 맞혔어요');});
  add('젖은 수건으로 코와 입 막기',SF.hasTowel?10:0,10,SF.hasTowel?'':'수건을 잡지 않았어요');
  const cr=SF.inT>1?SF.crouchT/SF.inT:1;add('낮은 자세로 이동하기',cr>=0.6?10:Math.round(10*cr/0.6),10,cr>=0.6?'':'건물 안에서는 자세를 낮춰요');
  add('엘리베이터를 타지 않기',SF.elev?0:5,5,SF.elev?'엘리베이터 쪽으로 갔어요':'');
  add('불난 곳 피해서 가기',Math.max(0,10-4*SF.zoneHit),10,SF.zoneHit?'연기 쪽으로 '+SF.zoneHit+'번 갔어요':'');
  const tp=T<=SF.par?10:Math.max(0,Math.round(10*(1-(T-SF.par)/SF.par)));add('침착하게 제때 대피하기',tp,10,Math.floor(T)+'초 걸렸어요 (기준 '+SF.par+'초)');
  const got=items.reduce((a,b)=>a+b.pts,0),max=items.reduce((a,b)=>a+b.max,0),tot=Math.round(got/max*100);
  $('sfResBody').innerHTML='<p class="sfScore"><b>'+tot+'</b>점</p><p class="hint">불난 곳: '+(SF.fire.f+1)+'층 '+SF.fire.label+' / 출발: '+(SF.room.f+1)+'층 '+roomLabel(SF.room)+'</p><ul>'+items.map(i=>'<li class="'+(i.pts>=i.max?'ok':i.pts>0?'mid':'no')+'"><span>'+(i.pts>=i.max?'✔':i.pts>0?'△':'✘')+' '+i.name+(i.note?'<small>'+i.note+'</small>':'')+'</span><b>'+i.pts+'/'+i.max+'</b></li>').join('')+'</ul>';
  $('sfResult').hidden=false;hud('');}
function goHome(){sirenSet(false);SF.state='idle';SF.alarm=false;SF.quizOpen=null;clearZone();clearFx();clearEvac();removeTowel();hideRoute();document.body.classList.remove('sfSmoke','safeOn','sfAlarm');$('sfAct').hidden=true;$('sfResult').hidden=true;$('sfQuiz').hidden=true;hud('');setCrouch(false);if(SF.mask){if(SF.mask.parent)SF.mask.parent.remove(SF.mask);SF.mask=null;}if(inRoom)leaveRoom(true);
  $('start').hidden=false;startStep(2);started=false;$('view').style.opacity='';}
SF.siren=SIREN;SF.enterWorld=enterWorld;SF.goHome=goHome;SF.startAnim=startAnim;SF.startFire=startFire;SF.finish=finish;SF.alarmOn=alarmOn;SF.ask=ask;SF.takeTowel=takeTowel;

/* ---------- 비상시에 열리는 1층 출구 문 ---------- */
const XD=[];
function buildExitDoors(){const list=XDOORS.filter(d=>d[1]!==3).map(d=>[d[0],d[1],d[2],d[3],d[4]||2.4]);
  CLOSED.forEach(c=>{if(list.some(d=>Math.hypot(d[0]-c[0],d[1]-c[1])<1.5))return;let n=null;for(const q of [[0,1],[0,-1],[1,0],[-1,0]]){for(let a=0.5;a<=3&&!n;a+=0.5)if(window.__origOut&&window.__origOut(c[0]+q[0]*a,c[1]+q[1]*a))n=q;if(n)break;}if(n)list.push([c[0],c[1],n[0],n[1],2.4]);});
  /* 문이 열리면 보이는 바깥 풍경: 하늘, 먼 나무와 건물, 초록 울타리, 흰 줄이 그려진 운동장과 축구 골대, 문 앞 보도 */
  const cv=document.createElement('canvas');cv.width=384;cv.height=416;const g=cv.getContext('2d'),W=384,Hc=416,hz=196;
  let gr=g.createLinearGradient(0,0,0,hz);gr.addColorStop(0,'#bfe0fb');gr.addColorStop(1,'#eaf6ff');g.fillStyle=gr;g.fillRect(0,0,W,hz);
  g.fillStyle='#ffffff';[[70,52,26],[100,46,32],[132,54,24],[268,78,22],[294,72,28],[320,80,20]].forEach(c=>{g.beginPath();g.arc(c[0],c[1],c[2],0,7);g.fill();});
  g.fillStyle='#cdd6e0';[[18,120,46],[70,134,38],[228,128,44],[280,112,52],[338,138,40]].forEach(b=>{g.fillRect(b[0],b[1],b[2],hz-b[1]);});
  g.fillStyle='#b9c4d1';for(let x=24;x<370;x+=9)for(let y=126;y<hz-8;y+=10)if((x*7+y*3)%5<3)g.fillRect(x,y,4,5);
  g.fillStyle='#7fb56c';for(let x=-10;x<W+20;x+=26){g.beginPath();g.arc(x,hz-8,19+(x*13%9),0,7);g.fill();}
  g.fillStyle='#69a45a';for(let x=4;x<W+20;x+=31){g.beginPath();g.arc(x,hz-2,13+(x*7%6),0,7);g.fill();}
  gr=g.createLinearGradient(0,hz,0,Hc);gr.addColorStop(0,'#e6cfa2');gr.addColorStop(1,'#d8b982');g.fillStyle=gr;g.fillRect(0,hz,W,Hc-hz);
  g.strokeStyle='#2f8f57';g.lineWidth=3;g.beginPath();g.moveTo(0,hz+3);g.lineTo(W,hz+3);g.stroke();g.lineWidth=2;for(let x=6;x<W;x+=22){g.beginPath();g.moveTo(x,hz-14);g.lineTo(x,hz+4);g.stroke();}g.lineWidth=1;g.beginPath();g.moveTo(0,hz-13);g.lineTo(W,hz-13);g.stroke();
  g.strokeStyle='rgba(255,255,255,.92)';g.lineWidth=4;g.beginPath();g.ellipse(W/2,hz+86,168,44,0,0,7);g.stroke();g.lineWidth=3;g.beginPath();g.ellipse(W/2,hz+86,128,30,0,0,7);g.stroke();
  g.lineWidth=4;g.beginPath();g.moveTo(256,hz+40);g.lineTo(256,hz+12);g.lineTo(312,hz+12);g.lineTo(312,hz+40);g.stroke();g.lineWidth=1;g.strokeStyle='rgba(255,255,255,.7)';for(let x=262;x<312;x+=7){g.beginPath();g.moveTo(x,hz+12);g.lineTo(x,hz+40);g.stroke();}
  g.fillStyle='#12a15b';g.fillRect(58,hz+8,5,34);g.fillRect(63,hz+8,58,24);g.fillStyle='#fff';g.font='900 17px "Noto Sans KR",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('운동장',92,hz+21);
  g.fillStyle='#c98f72';g.beginPath();g.moveTo(132,Hc);g.lineTo(168,Hc-56);g.lineTo(216,Hc-56);g.lineTo(252,Hc);g.closePath();g.fill();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1;for(let y=Hc-50;y<Hc;y+=10){g.beginPath();g.moveTo(140,y);g.lineTo(244,y);g.stroke();}
  const lightT=new THREE.CanvasTexture(cv);
  list.forEach(d=>{const G=new THREE.Group(),w=d[4],H=2.6;G.position.set(d[0],0,WZ(d[1]));G.rotation.y=Math.atan2(d[2],d[3]);if(d[2])G.scale.x=WS(d[1]);
    const inM=new THREE.MeshBasicMaterial({map:lightT,color:0x8f9bab}),inP=new THREE.Mesh(new THREE.PlaneGeometry(w,H),inM);inP.rotation.y=Math.PI;inP.position.set(0,H/2,-0.06);G.add(inP);
    const outP=new THREE.Mesh(new THREE.PlaneGeometry(w,H),new THREE.MeshBasicMaterial({color:0x2a2f38}));outP.position.set(0,H/2,0.085);G.add(outP);
    const fr=new THREE.MeshLambertMaterial({color:0x5b6573}),gl=new THREE.MeshLambertMaterial({color:0xa9c4dc}),leaves=[];
    [-1,1].forEach(sd=>{const piv=new THREE.Group();piv.position.set(sd*w/2,0,0.11);const lw=w/2-0.02;const a=new THREE.Mesh(new THREE.BoxGeometry(lw,H,0.05),fr);a.position.set(-sd*lw/2,H/2,0);piv.add(a);const b=new THREE.Mesh(new THREE.BoxGeometry(lw-0.24,H-0.9,0.06),gl);b.position.set(-sd*lw/2,H/2+0.25,0);piv.add(b);G.add(piv);leaves.push([piv,sd]);});
    [-1,1].forEach(sd=>{const j=new THREE.Mesh(new THREE.BoxGeometry(0.08,H+0.08,0.22),fr);j.position.set(sd*(w/2+0.04),H/2,0.02);G.add(j);});const top=new THREE.Mesh(new THREE.BoxGeometry(w+0.16,0.08,0.22),fr);top.position.set(0,H+0.04,0.02);G.add(top);
    scene.add(G);XD.push({G,x:d[0],z:d[1],k:0,leaves,inM});});}
const cA=new THREE.Color(0x8f9bab),cB=new THREE.Color(0xffffff);
function doorsTick(dt){const on=SF.state!=='idle'&&(SF.mode!=='fire'||SF.alarm);for(const D of XD){const near=on&&!inRoom&&P.f===0&&Math.hypot(P.x-D.x,P.z-D.z)<7||(SF.evac||[]).some(e=>e.N.g.visible&&Math.hypot(e.N.g.position.x-D.x,e.N.g.position.z-WZ(D.z))<4)||(SF.doorPts||[]).some(q=>Math.hypot(q[0]-D.x,q[1]-D.z)<4); /* doorPts: 첫 화면 이야기 영상에서 문 앞을 지나는 아이들 자리 */
    D.k+=((near?1:0)-D.k)*Math.min(1,dt*3.5);D.leaves.forEach(l=>{l[0].rotation.y=l[1]*D.k*1.75;});D.inM.color.copy(cA).lerp(cB,D.k);D.G.visible=P.f===0;}}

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
  $('sfTowel').onclick=takeTowel;towelPointer();$('sfCrouch').onclick=()=>{if(SF.state==='fire'&&SF.alarm)setCrouch(!SF.crouch);};
  $('sfRetry').onclick=()=>{$('sfResult').hidden=true;startFire(SF.room,SF.fireKey);};$('sfSeeRoute').onclick=()=>{$('sfResult').hidden=true;const r=SF.room;clearFx();startAnim(r);};$('sfResHome').onclick=goHome;
  /* 링크로 들어온 경우: 출발 실과 화재 장소를 미리 골라 둔다 */
  const q=new URLSearchParams(location.search),m=q.get('mode');if(m==='fire'||m==='anim'){pick.mode=m;const r=findRoom(q.get('room'));if(r){pick.room=r;pick.f=r.f;}const fk=q.get('fire');if(fk&&(fk==='rand'||HAZ.fire.places.some(p=>p.key===fk)))pick.fire=fk;SF.fromLink=true;
    const b=$('btnEnter');if(b&&r)b.innerHTML=(m==='fire'?'화재 대피 훈련 시작':'비상대피로 보기')+' <span aria-hidden="true">→</span>';
    const go3=$('start').querySelector('[data-step="1"] [data-go="2"]');if(go3){if(r){go3.textContent='시작하기';go3.onclick=()=>go();}else go3.onclick=()=>{startStep(3);drawPick();};}}
  addEventListener('keydown',e=>{if(SF.state!=='fire'||!SF.alarm||e.repeat||SF.quizOpen)return;if(e.code==='KeyC')setCrouch(!SF.crouch);if(e.code==='KeyF'&&!$('sfTowel').hidden)takeTowel();});}

/* ---------- 매 프레임 ---------- */
let last=performance.now();SF.warn=0;SF.warnE=0;
function tick(now){/* 표정: 불이 났을 때는 걱정스러운 얼굴, 대피를 마치면 웃는 얼굴 */if(typeof avatar!=='undefined'&&avatar&&avatar.mood)avatar.mood(SF.state==='fire'?'worry':SF.state==='done'?'happy':'normal');requestAnimationFrame(tick);const dt=Math.min(0.05,(now-last)/1000);last=now;
  if(SF.state==='anim')animTick(dt);else if(SF.state==='fire')fireTick(dt,now);
  if(SF.state!=='idle'){updRouteVis();fxTick(dt,now);evacTick(dt);}doorsTick(dt);}
function boot(){if(typeof doorsByFloor==='undefined'||!doorsByFloor.length||typeof roomsFlat==='undefined'||!roomsFlat.length){setTimeout(boot,200);return;}
  openExits();try{buildExitDoors();}catch(e){console.error('exit doors',e);}initUI();requestAnimationFrame(tick);SF.ready=true;}
boot();
})();
