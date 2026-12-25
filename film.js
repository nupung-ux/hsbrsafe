/* ===== 대피 영상 모드 =====
   학교를 층별로 나눈 모형(디오라마)으로 보여 주고, 교실마다 선생님과 학생이 줄지어 운동장까지 대피하는 모습을 영상으로 만든다.
   길은 safe.js의 SAFE.roomRoute(지정 대피로)를 그대로 쓰고, 사람은 school-avatars.js의 캐릭터를 같은 모양으로 여러 개 그린다.
   인원(반마다 학생 20명)과 걷는 빠르기는 길을 설명하려고 단순하게 잡은 값이다. 이름이나 얼굴 사진은 쓰지 않는다.
   영상 시간(장면)과 대피 계산 시간은 따로 흐른다: 장면마다 어느 계산을 몇 초 지점부터 몇 배로 보여 줄지 정한다. */
(function(){'use strict';
const F=window.FILM={on:false,ready:false,N:20};
const GAP=10.8,EH=FH+GAP,WALLH=1.15,KS=1.18;   /* 층 사이를 벌리는 높이(벌린 층 높이 14.4m = 실제 계단 4개 층 분량), 모형 벽 높이, 사람 확대 */
const VW=1.35,VST=1.0,DT=0.1;                  /* 걷는 빠르기(평지, 계단), 계산 간격 */
const YX=30,YZ=92;
const lerp=(a,b,k)=>a+(b-a)*k,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);};
function rnd(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
const $=id=>document.getElementById(id);
const G=new THREE.Group();G.name='film';G.visible=false;
const planeW=new THREE.Plane(new THREE.Vector3(0,-1,0),1e4);
let sep=0,cut=0,curSim=null;
const fac=()=>(FH+GAP*sep)/EH,YV=ye=>ye*fac();   /* 벌린 높이(ye)를 지금 벌어진 정도에 맞춘다 */
const FONT='"Pretendard","Noto Sans KR","Noto Sans CJK KR","Malgun Gothic",sans-serif';
const STAIRN=['가운데 계단','서쪽 끝 계단','뒤 건물 가운데 계단','뒤 건물 동쪽 끝 계단'];

/* ---------- 글자 그림 ---------- */
function label(txt,w,h,col,bg,px){const cv=document.createElement('canvas');cv.width=px||512;cv.height=Math.round(cv.width*h/w);const g=cv.getContext('2d');
  if(bg){g.fillStyle=bg;const r=cv.height*0.32,W=cv.width,H=cv.height;g.beginPath();g.moveTo(r,0);g.arcTo(W,0,W,H,r);g.arcTo(W,H,0,H,r);g.arcTo(0,H,0,0,r);g.arcTo(0,0,W,0,r);g.fill();}
  let fs=cv.height*0.64;g.font='800 '+fs+'px '+FONT;const tw=g.measureText(txt).width;if(tw>cv.width*0.9){fs*=cv.width*0.9/tw;g.font='800 '+fs+'px '+FONT;}
  g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,cv.width/2,cv.height*0.53);const t=new THREE.CanvasTexture(cv);t.anisotropy=8;return t;}

/* ---------- 층 모형: 칸 지도와 실 자리로 바닥, 낮은 벽, 이름을 만든다 ---------- */
const DG=[],RCOL={class:[1,0.89,0.62],special:[0.80,0.89,0.98],big:[0.83,0.93,0.80],admin:[0.90,0.86,0.95],care:[1,0.84,0.79],health:[1,0.84,0.79],wc:[0.86,0.88,0.90],room:[0.91,0.91,0.89]};
const shaftHere=(S,f)=>!!grids[f][gj((S.zN+S.z1)/2)*NX+gi(S.xm)];
const stairVoid=(f,x,z)=>f>0&&SHAFTS.some(S=>x>S.x0&&x<S.x1&&z>S.z0&&z<S.zN-0.3&&shaftHere(S,f)&&shaftHere(S,f-1));
function buildDiorama(){
  for(let f=0;f<NF;f++){const g=new THREE.Group();G.add(g);DG.push(g);g.userData.mats=[];
    const Gd=grids[f],L=new Int16Array(NX*NZ),rooms=roomsFlat.filter(o=>o.f===f&&o.r&&o.n!=='엘리베이터');
    for(let k=0;k<L.length;k++){const v=Gd[k];L[k]=v===1?3:(v===2||v===3)?1:v===4?2:0;}
    rooms.forEach((o,ri)=>{const r=o.r,x0=Math.min(r[0],r[2]),x1=Math.max(r[0],r[2]),z0=Math.min(r[1],r[3]),z1=Math.max(r[1],r[3]);
      for(let j=gj(z0+0.01);j<=gj(z1-0.01);j++)for(let i=gi(x0+0.01);i<=gi(x1-0.01);i++){if(i<0||j<0||i>=NX||j>=NZ)continue;const k=j*NX+i;if(Gd[k]===1)L[k]=10+ri;}});
    const colOf=l=>l===1?[0.955,0.94,0.90]:l===2?[0.80,0.83,0.86]:l===3?[0.90,0.90,0.87]:(RCOL[rooms[l-10].k]||RCOL.room);
    const pos=[],col=[],quad=(a,b,c,d,cl)=>{[a,b,c,a,c,d].forEach(p=>{pos.push(p[0],p[1],p[2]);col.push(cl[0],cl[1],cl[2]);});};
    const X=i=>GX0+i*CS,Z=j=>WZ(GZ0+j*CS),y=0.05;
    /* 바닥: 같은 색이 이어지는 칸을 한 줄로 묶는다. 계단이 지나가는 자리는 뚫어 둔다 */
    const FL=new Int16Array(NX*NZ);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const l=L[j*NX+i];FL[j*NX+i]=(l===2&&stairVoid(f,GX0+(i+0.5)*CS,GZ0+(j+0.5)*CS))?0:l;}
    for(let j=0;j<NZ;j++){let i=0;while(i<NX){const l=FL[j*NX+i];if(!l){i++;continue;}let e=i;while(e+1<NX&&FL[j*NX+e+1]===l)e++;const c=colOf(l);quad([X(i),y,Z(j+1)],[X(e+1),y,Z(j+1)],[X(e+1),y,Z(j)],[X(i),y,Z(j)],c);i=e+1;}}
    /* 문 자리는 벽을 비운다 */
    const gaps=[];rooms.forEach(o=>(o.doorsAll||[o.door]).forEach(d=>{if(d)gaps.push(d);}));
    const inGap=(x,z,horiz)=>gaps.some(d=>{const w=Math.min(d.w||1.6,1.9)/2;return horiz?(Math.abs(d.nz)>0.5&&Math.abs(x-d.x)<w&&Math.abs(z-d.z)<1.3):(Math.abs(d.nx)>0.5&&Math.abs(z-d.z)<w&&Math.abs(x-d.x)<1.3);});
    const open=(a,b)=>a===b||((a===1||a===2)&&(b===1||b===2));
    const wall=(xa,za,xb,zb,ext)=>{const t=ext?0.13:0.085,h=ext?WALLH+0.1:WALLH,c=ext?[0.87,0.84,0.79]:[0.975,0.97,0.955],c2=[c[0]*0.86,c[1]*0.86,c[2]*0.86],c3=[c[0]*0.93,c[1]*0.93,c[2]*0.93];
      let x0=xa,x1=xb,z0=WZ(za),z1=WZ(zb);if(xa===xb){x0-=t;x1+=t;}else{z0-=t;z1+=t;}
      quad([x0,h,z1],[x1,h,z1],[x1,h,z0],[x0,h,z0],c);quad([x0,0,z1],[x1,0,z1],[x1,h,z1],[x0,h,z1],c2);quad([x1,0,z0],[x0,0,z0],[x0,h,z0],[x1,h,z0],c2);quad([x1,0,z1],[x1,0,z0],[x1,h,z0],[x1,h,z1],c3);quad([x0,0,z0],[x0,0,z1],[x0,h,z1],[x0,h,z0],c3);
      if(ext){const s=[0.52,0.55,0.59];quad([x0,-0.45,z1],[x1,-0.45,z1],[x1,0,z1],[x0,0,z1],s);quad([x1,-0.45,z0],[x0,-0.45,z0],[x0,0,z0],[x1,0,z0],s);quad([x1,-0.45,z1],[x1,-0.45,z0],[x1,0,z0],[x1,0,z1],s);quad([x0,-0.45,z0],[x0,-0.45,z1],[x0,0,z1],[x0,0,z0],s);}};
    for(let j=0;j<NZ-1;j++){let i=0;while(i<NX){const a=L[j*NX+i],b=L[(j+1)*NX+i];const need=!open(a,b)&&!inGap(GX0+(i+0.5)*CS,GZ0+(j+1)*CS,true);if(!need){i++;continue;}const ext=!a||!b;let e=i;
      while(e+1<NX){const a2=L[j*NX+e+1],b2=L[(j+1)*NX+e+1];if(open(a2,b2)||(!a2||!b2)!==ext||inGap(GX0+(e+1.5)*CS,GZ0+(j+1)*CS,true))break;e++;}
      wall(X(i),GZ0+(j+1)*CS,X(e+1),GZ0+(j+1)*CS,ext);i=e+1;}}
    for(let i=0;i<NX-1;i++){let j=0;while(j<NZ){const a=L[j*NX+i],b=L[j*NX+i+1];const need=!open(a,b)&&!inGap(GX0+(i+1)*CS,GZ0+(j+0.5)*CS,false);if(!need){j++;continue;}const ext=!a||!b;let e=j;
      while(e+1<NZ){const a2=L[(e+1)*NX+i],b2=L[(e+1)*NX+i+1];if(open(a2,b2)||(!a2||!b2)!==ext||inGap(GX0+(i+1)*CS,GZ0+(e+1.5)*CS,false))break;e++;}
      wall(X(i+1),GZ0+j*CS,X(i+1),GZ0+(e+1)*CS,ext);j=e+1;}}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
    const mm=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),m=new THREE.Mesh(geo,mm);m.frustumCulled=false;g.add(m);g.userData.mats.push(mm);
    /* 실 이름 */
    const seen=new Set();rooms.forEach(o=>{const r=o.r,x0=Math.min(r[0],r[2]),x1=Math.max(r[0],r[2]),z0=Math.min(r[1],r[3]),z1=Math.max(r[1],r[3]),key=x0+','+z0;if(seen.has(key))return;seen.add(key);
      const w=x1-x0,dp=WZ(z1)-WZ(z0);if(w<2.6||dp<2||(o.k==='wc'&&w<3))return;const nm=o.k==='wc'?'화장실':o.n.replace(/\(.*\)/,''),lw=Math.min(w-0.7,nm.length*1.5+1.2),lh=lw*0.3;
      const lm=new THREE.MeshBasicMaterial({map:label(nm,lw,lh,o.k==='wc'?'#8a929c':'#2a3340',null,256),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),lb=new THREE.Mesh(new THREE.PlaneGeometry(lw,lh),lm);
      lb.rotation.x=-Math.PI/2;lb.position.set((x0+x1)/2,0.07,WZ(z0)+dp*0.2);g.add(lb);g.userData.mats.push(lm);});
    /* 층 표시 */
    const sm=new THREE.SpriteMaterial({map:label((f+1)+'층',2.4,1.1,'#ffffff','#17324d',256),depthTest:false,transparent:true,sizeAttenuation:false}),sp=new THREE.Sprite(sm);sp.scale.set(0.046,0.021,1);sp.position.set(-7,2,WZ(72));sp.renderOrder=40;g.add(sp);g.userData.tag=sp;g.userData.mats.push(sm);
  }
  buildStairs();}
function floorOpacity(f,op){const g=DG[f];if(g.userData.op===op)return;g.userData.op=op;g.userData.mats.forEach((m,i)=>{m.opacity=op;if(i===0){const tr=op<0.995;if(m.transparent!==tr){m.transparent=tr;m.needsUpdate=true;}m.depthWrite=op>0.6;}});}

/* ---------- 계단: 벌린 층 사이를 실제 계단 기울기 그대로(4개 층 분량) 잇는다. 디딤판과 계단참을 하나씩 만든다 ---------- */
let stairM=null;
function stairPts(S,k){/* k층에서 k-1층으로 내려가는 길(벌린 높이). 디딤판마다 한 점 */
  const base=(k-1)*EH,out=[{x:S.xl,z:S.z1+0.45,ye:k*EH},{x:S.xl,z:S.zN,ye:k*EH}];shaftRoute(S,4,0).forEach(p=>out.push({x:p[0],z:p[1],ye:base+Math.max(0,p[2]-0.16),tr:true}));out.push({x:S.xr,z:S.z1+0.45,ye:base});return out;}
function buildStairs(){const pos=[],col=[],quad=(a,b,c,d,cl)=>{[a,b,c,a,c,d].forEach(p=>{pos.push(p[0],p[1],p[2]);col.push(cl[0],cl[1],cl[2]);});};
  const box=(x0,z0,x1,z1,top,th,ct,cs)=>{const b=top-th;quad([x0,top,z1],[x1,top,z1],[x1,top,z0],[x0,top,z0],ct);quad([x0,b,z1],[x1,b,z1],[x1,top,z1],[x0,top,z1],cs);quad([x1,b,z0],[x0,b,z0],[x0,top,z0],[x1,top,z0],cs);quad([x1,b,z1],[x1,b,z0],[x1,top,z0],[x1,top,z1],cs);quad([x0,b,z0],[x0,b,z1],[x0,top,z1],[x0,top,z0],cs);quad([x0,b,z0],[x1,b,z0],[x1,b,z1],[x0,b,z1],cs);};
  const CT=[0.93,0.94,0.96],CS2=[0.66,0.70,0.75],CL=[0.86,0.88,0.91],CP=[0.74,0.77,0.81];
  SHAFTS.forEach(S=>{let lo=-1,hi=-1;for(let k=1;k<NF;k++){if(!shaftHere(S,k)||!shaftHere(S,k-1))continue;if(lo<0)lo=k-1;hi=k;const P=stairPts(S,k);
      for(let i=2;i<P.length-1;i++){const p=P[i-1],q=P[i];if(Math.abs(q.x-p.x)>1){/* 방향을 바꾸는 계단참 */const far=q.z<(S.zF+S.zN)/2;box(S.x0+0.15,far?WZ(S.z0+0.15):WZ(Math.min(p.z,q.z)-0.05),S.x1-0.15,far?WZ(Math.max(p.z,q.z)+0.05):WZ(S.z1-0.2),q.ye,0.25,CL,CS2);continue;}
        const za=Math.min(WZ(p.z),WZ(q.z)),zb=Math.max(WZ(p.z),WZ(q.z));if(zb-za<0.02)continue;box(q.x-0.62,za,q.x+0.62,zb,Math.min(p.ye,q.ye),0.26,CT,CS2);}}
    /* 네 모서리 기둥: 층과 층을 잇는 계단실 뼈대 */
    if(hi>0)[[S.x0+0.1,S.z0+0.1],[S.x1-0.1,S.z0+0.1],[S.x0+0.1,S.zN-0.2],[S.x1-0.1,S.zN-0.2]].forEach(c=>box(c[0]-0.09,WZ(c[1])-0.09,c[0]+0.09,WZ(c[1])+0.09,hi*EH+WALLH,(hi-lo)*EH+WALLH,CP,CP));});
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
  stairM=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));stairM.frustumCulled=false;G.add(stairM);}

/* ---------- 길 ---------- */
function mkPath(segs){const A=[];segs.forEach(s=>{if(s.stair)stairPts(s.S,s.f).forEach(p=>A.push({x:p.x,z:p.z,ye:p.ye,st:true,tr:!!p.tr,f:s.f}));else s.pts.forEach(p=>A.push({x:p[0],z:p[2],ye:p[1]-s.f*FH+s.f*EH,st:false,f:s.f}));});
  let cutI=A.length;for(let i=0;i<A.length;i++){const a=A[i];if(!a.st&&a.f===0&&Math.hypot(a.x-YX,a.z-YZ)<13){cutI=i+1;break;}}A.length=cutI;return A;}
function leadIn(o,need){const r=o.r,x0=Math.min(r[0],r[2])+0.9,x1=Math.max(r[0],r[2])-0.9,z0=Math.min(r[1],r[3])+0.9,z1=Math.max(r[1],r[3])-0.9,d=o.door,n=[d.nx,d.nz];
  let p=[clamp(d.x-n[0]*0.9,x0,x1),clamp(d.z-n[1]*0.9,z0,z1)];const pts=[p.slice()];let t=[-n[1],n[0]];if(((x0+x1)/2-p[0])*t[0]+((z0+z1)/2-p[1])*t[1]<0)t=[-t[0],-t[1]];
  const room=(q,dv)=>{let m=1e9;if(dv[0]>0)m=Math.min(m,(x1-q[0])/dv[0]);if(dv[0]<0)m=Math.min(m,(x0-q[0])/dv[0]);if(dv[1]>0)m=Math.min(m,(z1-q[1])/dv[1]);if(dv[1]<0)m=Math.min(m,(z0-q[1])/dv[1]);return Math.max(0,m);};
  const dirs=[[-n[0],-n[1]],t,[n[0],n[1]],t];let len=0;for(let k=0;k<12&&len<need;k++){const dv=dirs[k%4];let mx=room(p,dv);if(k%4===1||k%4===3)mx=Math.min(mx,1.5);if(k%4===2)mx=Math.max(0,mx-1.2);if(mx<0.3){if(k%4===1||k%4===3)break;continue;}
    const s=Math.min(mx,need-len);p=[p[0]+dv[0]*s,p[1]+dv[1]*s];pts.push(p.slice());len+=s;}
  return pts.reverse();}
function at(B,s,cur){/* 길 위 s 미터 자리 [x,ye,z,i] */
  if(s<=0)return [B[0].x,B[0].ye,B[0].z,1];if(s>=B.L){const e=B[B.length-1];return [e.x,e.ye,e.z,B.length-1];}
  let i=cur&&cur.i||1;if(i>=B.length||B[i-1].l>s)i=1;while(B[i].l<s)i++;if(cur)cur.i=i;const a=B[i-1],b=B[i],k=(s-a.l)/((b.l-a.l)||1e-6);return [lerp(a.x,b.x,k),lerp(a.ye,b.ye,k),lerp(a.z,b.z,k),i];}
function cell0(x,z){return (window.__origOut&&window.__origOut(x,z))?5:cell(0,x,z);}

/* ---------- 누가 대피하나 ---------- */
function headcount(o){if(o.k==='class')return /일반학급/.test(o.n)?0:(/^\d-\d+반$/.test(o.n)?F.N:5);return 0;}
function staffcount(o){if(o.k==='admin')return 2;if(o.k==='care'||o.k==='health')return 1;return 0;}
F.classes=()=>roomsFlat.filter(o=>o.door&&headcount(o)>0).sort((a,b)=>a.n.localeCompare(b.n,'ko',{numeric:true}));
F.choices=function(){const C=F.classes(),out=[{v:'all',t:'전체'}];const gs=[...new Set(C.map(o=>(/^(\d)-/.exec(o.n)||[])[1]).filter(Boolean))].sort();gs.forEach(g=>out.push({v:'g'+g,t:g+'학년'}));C.forEach(o=>out.push({v:o.n,t:o.n.replace(/^(\d)-(\d+)반$/,'$1학년 $2반')}));return out;};
function pickRooms(sel){const C=F.classes(),sp=o=>({o,ns:headcount(o),staff:staffcount(o)});
  /* 전체를 볼 때는 특별실(놀이체육실, 무용실, 급식실, 도서관, 체육관 등)의 대피로도 화살표로 보여 준다. 사람은 세우지 않는다(학생은 교실에서 출발) */
  if(sel==='all')return C.concat(roomsFlat.filter(o=>o.door&&staffcount(o)>0)).map(sp).concat(roomsFlat.filter(o=>o.door&&(o.k==='special'||o.k==='big')).map(o=>({o,ns:0,staff:0,path:true})));
  if(sel==='rear')return roomsFlat.filter(o=>o.door&&o.f>0&&(o.k==='special'||o.k==='big')&&o.door.z<56).map(o=>({o,ns:10,staff:0}));
  if(/^g\d$/.test(sel))return C.filter(o=>o.n[0]===sel[1]&&o.n[1]==='-').map(sp);return C.filter(o=>o.n===sel).map(sp);}
const SHIRT=[0x79afd3,0xe99b81,0x8fb6a0,0xe6c46a,0xc79bc4,0x9aa9d6,0xf0a3a3,0x7fc4b8],BAG=[0xda7962,0x65a99d,0xab90ce,0xeeb754,0x70aeae],PANTS=[0x536b85,0x897b9f,0x5d6478,0x6b7a5e],HAIRS=[0x493c40,0x684647,0x3a3338],TSH=[0x8fb6a0,0xe2a48e,0x9aa9d6,0xe6c46a,0xc79bc4];
/* 사람 등록부: 어느 장면에서나 같은 자리의 사람은 같은 모습 */
const REG=new Map(),RL=[];let regBuilt=0;
function person(key,t){let r=REG.get(key);if(!r){const rn=rnd(hashStr(key)),girl=rn()<0.5;r={key,t,id:t?(rn()<0.5?'teacherW':'teacherM'):(girl?'girl':'boy'),sc:(t?0.86:0.7+rn()*0.05)*KS,idx:RL.length,
    c:{shirt:t?TSH[Math.floor(rn()*TSH.length)]:SHIRT[Math.floor(rn()*SHIRT.length)],bag:BAG[Math.floor(rn()*BAG.length)],pants:PANTS[Math.floor(rn()*PANTS.length)],hair:HAIRS[Math.floor(rn()*HAIRS.length)]}};REG.set(key,r);RL.push(r);}return r;}

/* ---------- 대피 계산: 반마다 한 줄로 움직이고, 앞이 막히면 줄 전체가 기다린다 ---------- */
function runSim(name,specs){const PL=[],people=[],XL=[];
  specs.forEach(sp=>{const o=sp.o;let segs=null;try{segs=SAFE.roomRoute(o);}catch(e){}if(!segs)return;const A=mkPath(segs),ns=sp.ns,rk=o.f+':'+o.n+':'+Math.round(o.door.x)+':'+Math.round(o.door.z),rn=rnd(hashStr(rk)+7);
    if(sp.path){const lead=leadIn(o,0.6),B=[];lead.forEach(p=>B.push({x:p[0],ye:o.f*EH,z:p[1],st:false,f:o.f}));A.forEach(p=>B.push(p));let Ls=0;B[0].l=0;for(let i=1;i<B.length;i++){const a=B[i-1],b=B[i];Ls+=Math.hypot(b.x-a.x,b.ye-a.ye,b.z-a.z);b.l=Ls;}B.L=Ls;B.L0=B[lead.length-1].l;XL.push({o,B});return;}
    const mem=[];if(ns){mem.push({off:0,lat:0,t:1});for(let k=0;k<ns;k++)mem.push({off:1.05+Math.floor(k/2)*0.8,lat:k%2?0.31:-0.31,t:0});}else for(let k=0;k<sp.staff;k++)mem.push({off:k*0.95,lat:0,t:1});if(!mem.length)return;
    const need=mem[mem.length-1].off+0.6,lead=leadIn(o,need),B=[];lead.forEach(p=>B.push({x:p[0],ye:o.f*EH,z:p[1],st:false,f:o.f}));A.forEach(p=>B.push(p));
    let Ls=0;B[0].l=0;for(let i=1;i<B.length;i++){const a=B[i-1],b=B[i];Ls+=Math.hypot(b.x-a.x,b.ye-a.ye,b.z-a.z);b.l=Ls;}B.L=Ls;B.L0=B[lead.length-1].l;B.iA=lead.length;
    const p={o,B,mem,i:PL.length,s:Math.max(B.L0,need-0.5),t0:0.8+rn()*2.2,S:null,wait:0,cur:{i:1},si:segs.filter(s=>s.stair).map(s=>SHAFTS.indexOf(s.S))};PL.push(p);
    mem.forEach((m,k)=>{m.p=p;m.cur={i:1};m.cur2={i:1};m.r=person(rk+':'+k,m.t);people.push(m);});});
  /* 운동장 자리: 반마다 두 줄 */
  const per=Math.min(PL.length,26),step=PL.length>1?Math.min(4.2,58/(per-1)):0;
  PL.forEach((p,i)=>{const row=Math.floor(i/per),col=i%per,nrow=Math.min(per,PL.length-row*per),gx=YX+(col-(nrow-1)/2)*step-1,gz=98.5+row*11.5;
    p.mem.forEach((m,k)=>{m.slot=m.t&&p.mem.length>3?[gx,gz-1.3]:(p.mem.length>3?[gx+(m.lat>0?0.42:-0.42),gz+Math.floor((k-1)/2)*0.85]:[gx+k*0.9,gz]);const e=p.B[p.B.length-1];m.ds=Math.hypot(m.slot[0]-e.x,m.slot[1]-e.z);});});
  const HC=1.4,key=(x,y,z)=>Math.round(x/HC)+','+Math.round(z/HC)+','+Math.round(y/1.3);let t=0,done=false;PL.forEach(p=>{p.S=[p.s];});
  while(!done&&t<1800){t+=DT;const H=new Map();
    PL.forEach(p=>p.mem.forEach(m=>{const sj=p.s-m.off;if(sj<p.B.L0-0.3||sj>=p.B.L)return;const q=at(p.B,sj,m.cur),k=key(q[0],q[1],q[2]);(H.get(k)||H.set(k,[]).get(k)).push([q[0],q[1],q[2],p.i,m===p.mem[0]]);}));
    done=true;PL.forEach(p=>{const B=p.B,tail=p.mem[p.mem.length-1].off;if(p.s-tail>=B.L){p.S.push(p.s);return;}done=false;if(t<p.t0){p.S.push(p.s);return;}
      let v=VW,blocked=false;const hs=Math.min(p.s,B.L-0.01),a=at(B,hs,p.cur),b=at(B,Math.min(B.L,hs+0.4),{i:p.cur.i});let dx=b[0]-a[0],dz=b[2]-a[2];const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;
      if(B[a[3]].st||p.mem.some(m=>{const sj=p.s-m.off;if(sj<B.L0||sj>=B.L)return false;const q=at(B,sj,m.cur);return B[q[3]].st&&B[q[3]-1].st;}))v=VST;
      if(p.s<B.L&&p.wait<9){const gx=Math.round(a[0]/HC),gz=Math.round(a[2]/HC),gy=Math.round(a[1]/1.3);
        for(let ix=-1;ix<=1&&!blocked;ix++)for(let iz=-1;iz<=1&&!blocked;iz++)for(let iy=-1;iy<=1&&!blocked;iy++){const Lc=H.get((gx+ix)+','+(gz+iz)+','+(gy+iy));if(!Lc)continue;for(const q of Lc){if(q[3]===p.i)continue;const vx=q[0]-a[0],vz=q[2]-a[2],dd=Math.hypot(vx,vz);if(dd>1.35||Math.abs(q[1]-a[1])>1)continue;if(vx*dx+vz*dz<0.15*dd)continue;if(q[4]&&q[3]>p.i&&dd>0.6)continue;blocked=true;break;}}}
      if(blocked){p.wait+=DT;p.blk=(p.blk||0)+DT;v=0;}else if(p.wait>=9){p.wait+=DT;if(p.wait>11)p.wait=0;}else p.wait=0;
      p.s+=v*DT;p.S.push(p.s);});}
  let Tend=0,tSt=1e9,tOut=1e9;const arr=[],stT=[],outT=[];
  PL.forEach(p=>{const B=p.B;p.S=new Float32Array(p.S);p.mem.forEach(m=>{const need=B.L+m.off;let i=0;while(i<p.S.length-1&&p.S[i]<need)i++;m.tc=i*DT;m.ta=m.tc+m.ds/VW;arr.push(m.ta);if(m.ta>Tend)Tend=m.ta;m.cur.i=1;});
    let iSt=-1,iOut=-1,iE=-1;for(let i=B.iA;i<B.length;i++){if(iSt<0&&B[i].tr)iSt=i;if(iOut<0&&B[i].f===0&&!B[i].st&&cell0(B[i].x,B[i].z)===5)iOut=i;}for(let i=B.length-1;i>=0;i--)if(B[i].st){iE=i;break;}
    const tAt=l=>{let i=0;while(i<p.S.length-1&&p.S[i]<l)i++;return i*DT;},tail=p.mem[p.mem.length-1].off;
    if(iSt>=0)tSt=Math.min(tSt,tAt(B[iSt].l));if(iOut>=0)tOut=Math.min(tOut,tAt(B[iOut].l));p.mem.forEach(m=>{if(iSt>=0)stT.push(tAt(B[iSt].l+m.off));if(iOut>=0)outT.push(tAt(B[iOut].l+m.off));});
    p.tOut=iOut>=0?tAt(B[iOut].l):0;p.tSt=iSt>=0?tAt(B[iSt].l):-1;p.tSt2=iE>=0?tAt(B[iE].l+tail):-1;p.iSt=iSt;});
  const srt=a=>a.sort((x,y)=>x-y),pct=(a,q)=>a[Math.min(a.length-1,Math.floor(a.length*q))];srt(arr);srt(stT);srt(outT);
  const stage=PL.length===1?{st:tSt<1e8?tSt:null,out:tOut<1e8?tOut:0,yard:pct(arr,0.6)}:{st:stT.length?pct(stT,0.1):null,out:outT.length?pct(outT,0.3):0,yard:pct(arr,0.6)};
  return {name,PL,XL,people,Tend,stage,stat:PL.map(p=>[p.o.f+':'+p.o.n,Math.round(p.blk||0),Math.round(p.mem[p.mem.length-1].ta)])};}

/* ---------- 사람 그리기: 기존 캐릭터의 부품을 같은 모양으로 여러 개 ---------- */
const TPL={};let PM=null,SH=null;
function tplOf(id){if(TPL[id])return TPL[id];const s={shirt:0x010203,bag:0x040506,pants:0x070809,hair:0x0a0b0c},av=window.SchoolAvatars.createSchoolAvatar(THREE,id,s),root=av.root;root.updateMatrixWorld(true);
  const rig=root.children[0],grp=rig.children.filter(c=>!c.isMesh),body=grp[0],legs=grp.slice(1),head=av.head,arms=body.children.filter(c=>!c.isMesh&&c!==head);
  const J=[body,head,arms[0],arms[1],legs[0],legs[1]],inv=J.map(j=>new THREE.Matrix4().copy(j.matrixWorld).invert()),parts=[],cat={0x010203:'shirt',0x040506:'bag',0x070809:'pants',0x0a0b0c:'hair'};
  root.traverse(m=>{if(!m.isMesh||m.geometry.type!=='SphereGeometry')return;let a=m.parent,ji=0;while(a&&a!==root){const k=J.indexOf(a);if(k>=0){ji=k;break;}a=a.parent;}const hex=m.material.color.getHex();
    parts.push({j:ji,m:new THREE.Matrix4().multiplyMatrices(inv[ji],m.matrixWorld),c:cat[hex]||null,hex,size:Math.max(m.scale.x,m.scale.y,m.scale.z)});});
  const T={parts,arm:arms.map(g=>g.position.clone()),leg:legs.map(g=>g.position.clone()),head:head.position.clone()};av.dispose();return TPL[id]=T;}
const Z0=new THREE.Matrix4().makeScale(0,0,0);
function buildPeople(){if(regBuilt===RL.length&&PM)return;if(PM){G.remove(PM);PM.geometry.dispose();PM.material.dispose();G.remove(SH);}
  const many=RL.length>70,minS=many?0.075:0;let n=0;RL.forEach(r=>{const T=tplOf(r.id);r.parts=T.parts.filter(p=>p.size>=minS);r.T=T;r.i0=n;n+=r.parts.length;r.shown=false;r.dirty=true;});
  PM=new THREE.InstancedMesh(new THREE.SphereGeometry(1,many?7:12,many?5:8),new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.94}),Math.max(1,n));PM.frustumCulled=false;G.add(PM);
  const c=new THREE.Color();RL.forEach(r=>r.parts.forEach((p,k)=>{PM.setColorAt(r.i0+k,c.setHex(p.c?r.c[p.c]:p.hex));PM.setMatrixAt(r.i0+k,Z0);}));if(PM.instanceColor)PM.instanceColor.needsUpdate=true;
  const sg=new THREE.CircleGeometry(0.34,14);sg.rotateX(-Math.PI/2);SH=new THREE.InstancedMesh(sg,new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.2,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}),Math.max(1,RL.length));SH.frustumCulled=false;G.add(SH);
  RL.forEach(r=>SH.setMatrixAt(r.idx,Z0));F.parts=n;regBuilt=RL.length;curSim=null;}
const M0=new THREE.Matrix4(),MJ=[0,1,2,3,4,5].map(()=>new THREE.Matrix4()),MT=new THREE.Matrix4(),MR=new THREE.Matrix4(),MP=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),VS=new THREE.Vector3();
function memberState(m,t,sLead,moving){/* [x,ye,z,dx,dz,걷는 중,걸은 거리] */
  const B=m.p.B,sj=sLead-m.off;
  if(sj<B.L){const a=at(B,sj,m.cur),b=at(B,Math.min(B.L,sj+0.3),{i:m.cur.i}),c0=at(B,Math.max(0,sj-0.3),m.cur2);let dx=b[0]-c0[0],dz=b[2]-c0[2];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
    const pa=B[a[3]-1],pb=B[a[3]],st=pa.st&&pb.st,lt=m.lat*(st?0.8:1);/* 계단에서는 디딤판 높이에 발을 맞춘다 */const y=pa.tr&&pb.tr?Math.min(pa.ye,pb.ye):a[1];return [a[0]-dz*lt,y,a[2]+dx*lt,dx,dz,moving,sj];}
  const e=B[B.length-1],q=m.slot,d=(t-m.tc)*VW;if(d<m.ds){const k=d/m.ds;return [lerp(e.x,q[0],k),0,lerp(e.z,q[1],k),q[0]-e.x,q[1]-e.z,1,B.L+d];}
  return [q[0],0,q[1],0,-1,0,0];}
function drawPeople(sim,t){const fi=t/DT;
  if(curSim!==sim){curSim=sim;RL.forEach(r=>{r.use=false;});sim.people.forEach(m=>{m.r.use=true;m.r.dirty=true;m.cur.i=1;m.cur2.i=1;});sim.PL.forEach(p=>p.cur.i=1);
    RL.forEach(r=>{if(!r.use&&r.shown){for(let q=0;q<r.parts.length;q++)PM.setMatrixAt(r.i0+q,Z0);SH.setMatrixAt(r.idx,Z0);r.shown=false;}});}
  sim.PL.forEach(p=>{const i=Math.min(p.S.length-1,Math.floor(fi)),k=Math.min(1,fi-i),s=i+1<p.S.length?lerp(p.S[i],p.S[i+1],k):p.S[p.S.length-1],mv=i+1<p.S.length&&p.S[i+1]-p.S[i]>0.01?1:0;p.sNow=s;
    p.mem.forEach(m=>{const r=m.r,st=memberState(m,t,s,mv),idle=!st[5],yy=YV(st[1]),zz=WZ(st[2]);
      if(idle&&!r.dirty&&r.lx===st[0]&&r.lz===st[2]&&r.ly===yy)return;r.dirty=!idle;r.lx=st[0];r.lz=st[2];r.ly=yy;r.shown=true;
      const ph=st[6]*Math.PI*2/1.15,sw=idle?0:0.5*Math.sin(ph),by=idle?0:0.011*(1-Math.cos(2*ph));
      Q.setFromEuler(E.set(0,Math.atan2(st[3],st[4]*WS(st[2])),0));V.set(st[0],yy+0.02,zz);VS.set(r.sc,r.sc,r.sc);M0.compose(V,Q,VS);
      const T=r.T;MJ[0].copy(M0).multiply(MT.makeTranslation(0,by,0));MJ[1].copy(MJ[0]).multiply(MT.makeTranslation(T.head.x,T.head.y,T.head.z));
      for(let a=0;a<2;a++){MR.makeRotationX(a?-sw:sw);MR.setPosition(T.arm[a].x,T.arm[a].y,T.arm[a].z);MJ[2+a].copy(MJ[0]).multiply(MR);MR.makeRotationX(a?sw:-sw);MR.setPosition(T.leg[a].x,T.leg[a].y,T.leg[a].z);MJ[4+a].copy(M0).multiply(MR);}
      for(let q=0;q<r.parts.length;q++){const pt=r.parts[q];MP.multiplyMatrices(MJ[pt.j],pt.m);PM.setMatrixAt(r.i0+q,MP);}
      V.set(st[0],yy+0.06,zz);MP.compose(V,Q.set(0,0,0,1),VS.set(r.sc*1.3,1,r.sc*1.3));SH.setMatrixAt(r.idx,MP);});});
  PM.instanceMatrix.needsUpdate=true;SH.instanceMatrix.needsUpdate=true;}

/* ---------- 초록 화살표 ---------- */
let AM=null,AW=null;const ACAP=6000,ASP=2.5;
function buildArrows(){const sh=new THREE.Shape();[[0,0.56],[0.46,0.02],[0.19,0.02],[0.19,-0.52],[-0.19,-0.52],[-0.19,0.02],[-0.46,0.02]].forEach((q,i)=>i?sh.lineTo(q[0],q[1]):sh.moveTo(q[0],q[1]));
  const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);const mat=(c,o)=>new THREE.MeshBasicMaterial({color:c,polygonOffset:true,polygonOffsetFactor:o,polygonOffsetUnits:o,side:THREE.DoubleSide});
  AW=new THREE.InstancedMesh(g,mat(0xffffff,-8),ACAP);AM=new THREE.InstancedMesh(g,mat(0x08a65a,-12),ACAP);[AW,AM].forEach(m=>{m.frustumCulled=false;m.count=0;G.add(m);});}
function drawArrows(sim,ph,amt){let n=0;const grid=new Map(),C2=1.6;
  if(sim&&amt>0.01)for(const p of sim.PL.concat(sim.XL||[])){const B=p.B;let j=B.length-1;
    for(let l=B.L-(1-ph)*ASP;l>B.L0+0.6;l-=ASP){while(j>1&&B[j-1].l>l)j--;const a=B[j-1],b=B[j],k=(l-a.l)/((b.l-a.l)||1e-6),x=lerp(a.x,b.x,k),z=lerp(a.z,b.z,k),y=a.tr&&b.tr?Math.min(a.ye,b.ye):lerp(a.ye,b.ye,k);
      const gx=Math.round(x/C2),gz=Math.round(z/C2),gy=Math.round(y/1.2);let dup=false;
      for(let dx=-1;dx<=1&&!dup;dx++)for(let dz=-1;dz<=1&&!dup;dz++){const Lc=grid.get((gx+dx)+','+(gz+dz)+','+gy);if(Lc)for(const q of Lc)if(Math.hypot(q[0]-x,q[1]-z)<1.6){dup=true;break;}}
      if(dup)continue;const key=gx+','+gz+','+gy;(grid.get(key)||grid.set(key,[]).get(key)).push([x,z]);if(n>=ACAP)break;
      const st=a.st&&b.st,out=!st&&b.f===0&&cell0(x,z)===5,sc=(out?1.7:st?0.85:1.25)*amt,dx=b.x-a.x,dz=(b.z-a.z)*WS(z);if(Math.abs(dx)+Math.abs(dz)<1e-4)continue;Q.setFromEuler(E.set(0,Math.atan2(-dx,-dz),0));
      V.set(x,YV(y)+(st?0.05:0.1),WZ(z));VS.set(sc,1,sc);MP.compose(V,Q,VS);AM.setMatrixAt(n,MP);V.y-=0.02;VS.set(sc*1.3,1,sc*1.22);MP.compose(V,Q,VS);AW.setMatrixAt(n,MP);n++;}}
  AM.count=n;AW.count=n;AM.instanceMatrix.needsUpdate=true;AW.instanceMatrix.needsUpdate=true;}

/* ---------- 운동장 표시 ---------- */
let yardG=null;
function buildYard(){yardG=new THREE.Group();G.add(yardG);const bx0=-4,bx1=62,bz0=WZ(94),bz1=WZ(124),mat=new THREE.MeshBasicMaterial({color:0x08a65a,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  [[bx0,bz0,bx1,bz0+0.5],[bx0,bz1-0.5,bx1,bz1],[bx0,bz0,bx0+0.5,bz1],[bx1-0.5,bz0,bx1,bz1]].forEach(q=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(q[2]-q[0],q[3]-q[1]),mat);m.rotation.x=-Math.PI/2;m.position.set((q[0]+q[2])/2,0.07,(q[1]+q[3])/2);yardG.add(m);});
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:label('운동장 대피 장소',9,1.6,'#ffffff','#08a65a'),depthTest:true,transparent:true}));s.scale.set(24,4.3,1);s.position.set(29,5,WZ(127));s.renderOrder=41;yardG.add(s);}

/* ---------- 화면 글자(영상에도 함께 찍히도록 카메라 앞에 붙인다) ---------- */
let hudM=null,hudC=null,hudKey='';
function buildHud(){hudC=document.createElement('canvas');hudC.width=1920;hudC.height=1080;const t=new THREE.CanvasTexture(hudC);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;
  hudM=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));hudM.renderOrder=9999;hudM.frustumCulled=false;if(!camera.parent)scene.add(camera);camera.add(hudM);}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function drawHud(o){const key=JSON.stringify(o);const d=1,h=2*Math.tan(camera.fov*Math.PI/360)*d;hudM.scale.set(h*camera.aspect,h,1);hudM.position.set(0,0,-d);if(key===hudKey)return;hudKey=key;
  const g=hudC.getContext('2d'),W=1920,H=1080;g.clearRect(0,0,W,H);g.textBaseline='middle';
  /* 왼쪽 위: 학교와 지금 장면의 종류 */
  g.font='700 30px '+FONT;const t1='화성바른초등학교 비상대피로',w1=g.measureText(t1).width;g.fillStyle='rgba(18,38,58,0.86)';rr(g,48,44,w1+56,64,32);g.fill();g.fillStyle='#fff';g.textAlign='left';g.fillText(t1,76,77);
  if(o.who){g.font='800 34px '+FONT;const w2=g.measureText(o.who).width;g.fillStyle='#ffc341';rr(g,48+w1+72,44,w2+52,64,32);g.fill();g.fillStyle='#1b2a3a';g.fillText(o.who,48+w1+98,77);}
  /* 그 아래: 지금 소개하는 학년, 층, 계단 */
  if(o.head&&o.head.length){let x=48;const y=128;o.head.forEach((t,i)=>{g.font='800 '+(i?40:52)+'px '+FONT;const w=g.measureText(t).width,hh=i?72:86,yy=y+(86-hh)/2;g.fillStyle=i===0?'#08a65a':'rgba(255,255,255,0.95)';rr(g,x,yy,w+56,hh,hh/2);g.fill();if(i){g.lineWidth=3;g.strokeStyle='rgba(18,38,58,0.22)';g.stroke();}g.fillStyle=i===0?'#fff':'#17324d';g.textAlign='left';g.fillText(t,x+28,yy+hh/2+2);x+=w+56+14;});}
  /* 오른쪽 위: 단계 */
  if(o.stage>=0){const names=['교실','계단','출구','운동장'],x0=W-640,y=78;g.lineWidth=6;g.strokeStyle='rgba(18,38,58,0.25)';g.beginPath();g.moveTo(x0,y);g.lineTo(x0+3*170,y);g.stroke();g.strokeStyle='#08a65a';g.beginPath();g.moveTo(x0,y);g.lineTo(x0+Math.min(3,o.stage)*170,y);g.stroke();
    names.forEach((nm,i)=>{const x=x0+i*170;g.beginPath();g.arc(x,y,i===o.stage?17:11,0,7);g.fillStyle=i<=o.stage?'#08a65a':'#fff';g.fill();g.lineWidth=5;g.strokeStyle=i<=o.stage?'#08a65a':'rgba(18,38,58,0.35)';g.stroke();g.font=(i===o.stage?'800 ':'600 ')+'28px '+FONT;g.textAlign='center';g.fillStyle='#17324d';g.lineWidth=7;g.strokeStyle='rgba(255,255,255,0.85)';g.strokeText(nm,x,y+48);g.fillText(nm,x,y+48);});}
  /* 가운데 큰 제목 */
  if(o.title){g.textAlign='center';g.font='800 92px '+FONT;g.lineWidth=14;g.strokeStyle='rgba(18,38,58,0.55)';g.strokeText(o.title,W/2,H*0.42);g.fillStyle='#fff';g.fillText(o.title,W/2,H*0.42);if(o.sub){g.font='700 44px '+FONT;g.lineWidth=10;g.strokeText(o.sub,W/2,H*0.42+96);g.fillText(o.sub,W/2,H*0.42+96);}}
  /* 아래: 설명 */
  if(o.cap){g.font='800 46px '+FONT;g.textAlign='center';const w=g.measureText(o.cap).width;g.fillStyle='rgba(255,255,255,0.94)';rr(g,W/2-w/2-48,H-178,w+96,88,44);g.fill();g.fillStyle='#17324d';g.fillText(o.cap,W/2,H-133);}
  g.font='500 24px '+FONT;g.textAlign='center';g.lineWidth=6;g.strokeStyle='rgba(255,255,255,0.8)';g.fillStyle='rgba(23,50,77,0.82)';const nt=o.note||'길을 설명하려고 인원과 걷는 빠르기를 단순하게 나타낸 예시입니다.';g.strokeText(nt,W/2,H-52);g.fillText(nt,W/2,H-52);
  hudM.material.map.needsUpdate=true;}

/* ---------- 카메라 ---------- */
const FOV=24,YAWF=0.3,PITF=0.5;
function camAt(tx,ty,tz,d,yaw,pitch){/* 그림 좌표의 목표점과 거리로 카메라를 놓는다. 사이트의 z 변환을 미리 거꾸로 넣어 둔다 */
  const cp=Math.cos(pitch),px=tx+d*Math.sin(yaw)*cp,py=ty+d*Math.sin(pitch),pz=tz+d*Math.cos(yaw)*cp;let Dx=tx-px,Dy=ty-py,Dz=tz-pz;const l=Math.hypot(Dx,Dy,Dz);Dx/=l;Dy/=l;Dz/=l;
  const pzb=WZi(pz),s=WS(pzb),lam=1/Math.sqrt(Dx*Dx+Dy*Dy+Dz*Dz/(s*s));window.__cam={p:[px,py,pzb],l:[px+lam*Dx*100,py+lam*Dy*100,pzb+lam*Dz/s*100],near:0.1};}
function fitD(box,t,yaw,pitch){/* 상자 [x0,y0,z0,x1,y1,z1](그림 좌표)가 화면에 다 들어오는 거리 */
  const cp=Math.cos(pitch),f=[-Math.sin(yaw)*cp,-Math.sin(pitch),-Math.cos(yaw)*cp],r=[-f[2]/cp,0,f[0]/cp],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
  const th=Math.tan(FOV*Math.PI/360),tw=th*(16/9);let d=10;
  for(const x of [box[0],box[3]])for(const y of [box[1],box[4]])for(const z of [box[2],box[5]]){const v=[x-t[0],y-t[1],z-t[2]],fd=v[0]*f[0]+v[1]*f[1]+v[2]*f[2],rd=Math.abs(v[0]*r[0]+v[2]*r[2]),ud=Math.abs(v[0]*u[0]+v[1]*u[1]+v[2]*u[2]);d=Math.max(d,rd/tw-fd,ud/th-fd);}
  return d;}
const P_=(t,d,yaw,pitch)=>({t,d,yaw,pitch});
const mixP=(a,b,k)=>({t:[lerp(a.t[0],b.t[0],k),lerp(a.t[1],b.t[1],k),lerp(a.t[2],b.t[2],k)],d:lerp(a.d,b.d,k),yaw:lerp(a.yaw,b.yaw,k),pitch:lerp(a.pitch,b.pitch,k)});
function poseBox(box,yaw,pitch,m,down){const t=[(box[0]+box[3])/2,(box[1]+box[4])/2,(box[2]+box[5])/2],d=fitD(box,t,yaw,pitch)*(m||1.04);t[1]-=(down||0)*d*Math.tan(FOV*Math.PI/360)*2;return P_(t,d,yaw,pitch);}
function poseFit(boxes,yaw,pitch,m,down){/* 상자들이 화면 가운데에 꽉 차게: 목표점을 옮겨 가며 맞춘다 */
  const cp=Math.cos(pitch),f=[-Math.sin(yaw)*cp,-Math.sin(pitch),-Math.cos(yaw)*cp],r=[-f[2]/cp,0,f[0]/cp],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],th=Math.tan(FOV*Math.PI/360),tw=th*(16/9);
  const C=[];boxes.forEach(b=>{for(const x of [b[0],b[3]])for(const y of [b[1],b[4]])for(const z of [b[2],b[5]])C.push([x,y,z]);});
  let t=[0,0,0];C.forEach(c=>{t[0]+=c[0]/C.length;t[1]+=c[1]/C.length;t[2]+=c[2]/C.length;});let d=100;
  for(let it=0;it<12;it++){d=10;C.forEach(c=>{const v=[c[0]-t[0],c[1]-t[1],c[2]-t[2]],fd=v[0]*f[0]+v[1]*f[1]+v[2]*f[2];d=Math.max(d,Math.abs(v[0]*r[0]+v[2]*r[2])/tw-fd,Math.abs(v[0]*u[0]+v[1]*u[1]+v[2]*u[2])/th-fd);});
    let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;C.forEach(c=>{const v=[c[0]-t[0],c[1]-t[1],c[2]-t[2]],z=d+v[0]*f[0]+v[1]*f[1]+v[2]*f[2],sx=(v[0]*r[0]+v[2]*r[2])/z,sy=(v[0]*u[0]+v[1]*u[1]+v[2]*u[2])/z;a0=Math.min(a0,sx);a1=Math.max(a1,sx);b0=Math.min(b0,sy);b1=Math.max(b1,sy);});
    const mx=(a0+a1)/2*d,my=(b0+b1)/2*d;t=[t[0]+r[0]*mx+u[0]*my,t[1]+u[1]*my,t[2]+r[2]*mx+u[2]*my];}
  d*=(m||1.04);t=[t[0]-u[0]*(down||0)*d*th*2,t[1]-u[1]*(down||0)*d*th*2,t[2]-u[2]*(down||0)*d*th*2];return P_(t,d,yaw,pitch);}
function poseOverview(yaw,yard){const HT=(NF-1)*EH,bs=[[-2,-0.5,WZ(-1),87,HT+2.5,WZ(79)]];if(yard)bs.push([-4,0,WZ(79),62,1,WZ(110)]);return poseFit(bs,yaw,PITF,1.03,yard?0.04:0.02);}
function poseGroup(sim,yaw,pitch){/* 그 반들의 교실과 복도, 쓰는 계단 입구가 한 화면에 */
  const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9],add=(x,y,z)=>{b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.min(b[2],z);b[3]=Math.max(b[3],x);b[4]=Math.max(b[4],y);b[5]=Math.max(b[5],z);};
  sim.PL.forEach(p=>{const r=p.o.r,y=p.o.f*EH;add(Math.min(r[0],r[2]),y,WZ(Math.min(r[1],r[3])));add(Math.max(r[0],r[2]),y+2.2,WZ(Math.max(r[1],r[3])));const B=p.B,e=p.iSt>=0?p.iSt:B.length-1;for(let i=B.iA;i<=Math.min(e+8,B.length-1);i++)add(B[i].x,Math.max(B[i].ye,y-3),WZ(B[i].z));
    if(p.iSt>=0){const S=SHAFTS[p.si[0]];add(S.x0,y-3,WZ(S.z0));add(S.x1,y+2,WZ(S.z1));}});
  b[0]-=2.5;b[3]+=2.5;b[2]-=1.5;b[5]+=1.5;return poseFit([b],yaw,pitch,1.03,0.04);}

/* ---------- 영상 흐름: 장면을 차례로 잇는다 ---------- */
function stairNames(sim){const s=[];sim.PL.forEach(p=>{if(p.si.length){const n=STAIRN[p.si[0]];if(!s.includes(n))s.push(n);}});return s;}
function smoothCentroid(p,t,sim){let x=0,y=0,z=0,n=0;for(const dt of [-2,-1,0,1,2]){const tt=clamp(t+dt,0,sim.Tend),fi=tt/DT,i=Math.min(p.S.length-1,Math.floor(fi)),s=p.S[i];const m=p.mem[Math.floor(p.mem.length/2)],sj=Math.min(p.B.L,Math.max(0,s-m.off));
    if(s-m.off>=p.B.L){const k=clamp((tt-m.tc)*VW/Math.max(0.1,m.ds),0,1),e=p.B[p.B.length-1];x+=lerp(e.x,m.slot[0],k);z+=WZ(lerp(e.z,m.slot[1],k));}else{const a=at(p.B,sj,null);x+=a[0];y+=a[1];z+=WZ(a[2]);}n++;}return [x/n,y/n,z/n];}
function stageHud(sim,ts,one){const st=sim.stage;let s=ts<(st.st==null?st.out:st.st)?0:ts<st.out?1:ts<st.yard?2:3;if(s===1&&st.st==null)s=2;
  let cap=[st.st==null?'선생님을 따라 줄을 서서 가까운 출구로 가요':'선생님을 따라 줄을 서서 가까운 계단으로 가요','계단에서는 뛰지 않고 차례차례 내려가요','가까운 출구로 나가 운동장으로 가요','운동장에 학급별로 모여 인원을 확인해요'][s];
  if(one&&s===1&&ts>sim.PL[0].tSt2){s=2;cap='1층 복도를 지나 가까운 출구로 나가요';}return {stage:s,cap};}
function buildProgram(sel){const SC=[],one=sel!=='all',main=runSim(sel,pickRooms(sel)),sims={main};F.sims=sims;F.main=main;
  F.who=sel==='all'?'전체':/^g\d$/.test(sel)?sel[1]+'학년':sel.replace(/^(\d)-(\d+)반$/,'$1학년 $2반');
  const ovF=poseOverview(YAWF,true),real0=P_([42,7,46],215,0.95,0.42),real1=P_([42,7,46],190,0.7,0.42);
  const add=s=>{s.sim=s.sim||main;s.rate=s.rate||0;s.ts0=s.ts0||0;s.delay=s.delay||0;SC.push(s);return s;};
  add({id:'intro',dur:4.2,camA:real0,camB:real1,cut:[0,0],sep:[0,0],arrows:[0,0],hud:{title:'우리 학교 비상대피로',sub:'불이 나면 이렇게 대피해요'}});
  add({id:'peel',dur:1.6,camB:mixP(real1,ovF,0.4),cut:[0,1],sep:[0,0],arrows:[0,0],hud:{who:F.who,cap:'학교를 층별로 나누어 살펴볼게요'}});
  add({id:'split',dur:2.6,camB:ovF,cut:[1,1],sep:[0,1],arrows:[0,0],hud:{who:F.who,cap:'학교를 층별로 나누어 살펴볼게요'}});
  add({id:'overview',dur:3.4,camB:ovF,arrows:[0,1],hud:{who:F.who,cap:'초록색 화살표가 우리 학교 비상대피로예요'}});
  if(one){const rate=main.PL.length===1?2.8:3.2,dur=(main.Tend+2)/rate,p0=main.PL.slice().sort((a,b)=>b.o.f-a.o.f)[0],w=main.PL.length>1?14:0;
    const m=add({id:'main',dur,rate,camFn:(u,ts)=>{const c=smoothCentroid(p0,ts,main),zin=ease((u-0.6)/2.2)*(1-0.5*ease((u/dur-0.88)/0.1)),sk=p0.tSt<0?0:ease((ts-p0.tSt+2)/4)*(1-ease((ts-p0.tSt2)/4)),ok=ease((ts-p0.tOut+3)/6);
        return {t:[lerp(ovF.t[0],c[0],zin),lerp(ovF.t[1],YV(c[1])+0.8-5*sk,zin),lerp(ovF.t[2],c[2],zin)],d:lerp(ovF.d,34+w+20*sk+16*ok,zin),yaw:lerp(YAWF,YAWF+(p0.si[0]===1?-1.1:0.5)*sk,zin),pitch:lerp(PITF,0.4-0.14*sk+0.06*ok,zin)};},
      hudFn:(u,ts)=>Object.assign({who:F.who},stageHud(main,ts,main.PL.length===1))});m.camB=m.camFn(dur,main.Tend+2);}
  else{/* 학년별로 처음부터 한 번씩, 이어서 계단, 뒤쪽 건물, 마지막에 전체 */
    const GY=0.22,GP=0.55,grades=[1,2,3,4,5,6].map(g=>'g'+g).filter(k=>pickRooms(k).length);
    grades.forEach(k=>{const sim=sims[k]=runSim(k,pickRooms(k)),f=sim.PL[0].o.f,tE=Math.max.apply(null,sim.PL.map(p=>p.tSt<0?p.tOut:p.tSt)),play=8.6,rate=clamp((tE+7)/play,2,4.5),st=stairNames(sim);
      add({id:k,dur:1.9+play,sim,delay:1.9,rate,move:1.9,camB:poseGroup(sim,GY,GP),focus:[f],hud:{who:'학년별로 살펴보기',head:[k[1]+'학년',(f+1)+'층',(st.join(', ')||'가까운 출구')+'으로'],cap:'교실에서 나와 '+(st.length?st.join(', ')+'으로':'가까운 출구로')+' 가요'}});});
    /* 계단 내려가기: 옆에서 본다 */
    const gs=sims.g3||sims[grades[0]],ps=gs.PL.filter(p=>p.tSt>=0).sort((a,b)=>a.tSt-b.tSt)[0];
    if(ps){const S=SHAFTS[ps.si[0]],f3=ps.o.f,west=S.xm<20,sb=[S.x0-0.3,(f3-1)*EH-0.3,WZ(S.z0-0.2),S.x1+0.3,f3*EH+2.2,WZ(S.z1+1.5)],sp=poseFit([sb],west?-Math.PI/2+0.3:Math.PI/2-0.3,0.16,1.2,-0.01);
      add({id:'stairs',dur:13,sim:gs,ts0:ps.tSt+9,delay:2.2,rate:3,move:2.2,camB:sp,focus:[f3,f3-1],hud:{who:'학년별로 살펴보기',head:['계단 내려가기',STAIRN[ps.si[0]]],cap:'계단에서는 뛰지 않고 차례차례 내려가요'}});}
    /* 뒤쪽 건물로 */
    const rear=sims.rear=runSim('rear',pickRooms('rear')),ovR=poseOverview(YAWF+Math.PI,false);let rb=[1e9,1e9,1e9,-1e9,-1e9,-1e9];rear.PL.forEach(p=>{const r=p.o.r,y=p.o.f*EH;rb=[Math.min(rb[0],r[0],r[2]),Math.min(rb[1],y),Math.min(rb[2],WZ(Math.min(r[1],r[3]))),Math.max(rb[3],r[0],r[2]),Math.max(rb[4],y+2.5),Math.max(rb[5],WZ(Math.max(r[1],r[3])))];});
    rb[0]=Math.max(rb[0],33);rb[3]=Math.min(rb[3],82);rb[5]=Math.min(rb[5],WZ(47));const rp=poseFit([rb],Math.PI+0.5,0.6,0.9,0.03);
    add({id:'out',dur:2.6,camB:ovF,arrows:[1,1],hud:{who:'학교 한 바퀴',cap:'이번에는 뒤쪽 건물로 가 볼까요?'}});
    add({id:'turn',dur:6.5,camB:ovR,arrows:[1,1],hud:{who:'학교 한 바퀴',cap:'이번에는 뒤쪽 건물로 가 볼까요?'}});
    add({id:'rear',dur:12.5,sim:rear,delay:2.4,rate:3.2,move:2.4,camB:rp,hud:{who:'특별실에서 수업 중일 때',head:['뒤쪽 건물 특별실'],cap:'특별실에서도 정해진 계단으로 대피해요'}});
    const ovF2=P_(ovF.t,ovF.d,YAWF+Math.PI*2,PITF);
    add({id:'back',dur:6,camB:ovF2,arrows:[1,1],hud:{who:'전체가 함께 대피',cap:'이제 학교 전체가 함께 대피하는 모습을 볼까요?'}});
    const rate=clamp(main.Tend/78,3.5,7),dur=(main.Tend+2)/rate;
    add({id:'main',dur,rate,camA:ovF2,camB:P_(ovF.t,ovF.d*0.97,YAWF+Math.PI*2,PITF),hudFn:(u,ts)=>Object.assign({who:'전체가 함께 대피'},stageHud(main,ts,false))});}
  const lastB=SC[SC.length-1].camB||ovF;
  add({id:'done',dur:7.7,ts0:main.Tend+2,camB:P_([32,2,78],205,lastB.yaw+0.2,0.5),move:3.4,arrows:[1,0],hud:{who:F.who,stage:3,cap:'모두 안전하게 대피했어요'}});
  let t=0,prev=null;SC.forEach(s=>{s.t0=t;t+=s.dur;s.cut=s.cut||[1,1];s.sep=s.sep||[1,1];s.arrows=s.arrows||[1,1];s.camA=s.camA||(prev&&prev.camB)||s.camB;s.prev=prev;prev=s;});
  F.SC=SC;F.dur=t;F.tYard=SC[3].t0;buildPeople();return {classes:main.PL.length,people:main.people.length,all:RL.length,sim:Math.round(main.Tend),video:Math.round(t),scenes:SC.map(s=>s.id+'@'+s.t0.toFixed(1)).join(' ')};}
const opOf=(s,f)=>!s||!s.focus?1:(s.focus.includes(f)?1:0.22);
function director(tv){let s=F.SC[F.SC.length-1];for(const q of F.SC)if(tv<q.t0+q.dur){s=q;break;}const u=clamp(tv-s.t0,0,s.dur),k=u/s.dur;
  if(s.id==='done'){sep=1-ease(u/2);cut=1-ease((u-1.5)/1.8);}else{cut=lerp(s.cut[0],s.cut[1],ease(k));sep=lerp(s.sep[0],s.sep[1],ease(k));}
  const ts=clamp(s.ts0+Math.max(0,u-s.delay)*s.rate,0,s.sim.Tend+2);
  const pose=s.camFn?s.camFn(u,ts):mixP(s.camA,s.camB,ease(u/(s.move||s.dur)));
  const hud=Object.assign({who:'',stage:-1,cap:'',title:'',sub:'',head:null},s.hudFn?s.hudFn(u,ts):s.hud);
  const ok=ease(u/0.9),op=[];for(let f=0;f<NF;f++)op.push(lerp(opOf(s.prev,f),opOf(s,f),ok));
  return {s,u,ts,pose,hud,op,arrows:lerp(s.arrows[0],s.arrows[1],ease(u/Math.min(1.2,s.dur))),dior:cut>0.001||sep>0.001};}

/* ---------- 한 장 그릴 준비 ---------- */
F.seek=function(tv){tv=clamp(tv,0,F.dur);F.tv=tv;const D=director(tv);
  planeW.constant=cut>0.0005?lerp(21,0.42,cut):1e4;G.visible=true;if(F.plants)F.plants.forEach(c=>c.visible=cut<0.97);if(typeof farApts!=='undefined'&&farApts)farApts.visible=cut<0.5;
  const fk=fac();DG.forEach((g,f)=>{g.visible=D.dior;g.position.y=f*EH*fk;floorOpacity(f,D.op[f]);if(g.userData.tag)g.userData.tag.visible=sep>0.6;});stairM.visible=D.dior;stairM.scale.y=fk;yardG.visible=tv>=F.tYard;
  if(F.lastFk!==fk){F.lastFk=fk;RL.forEach(r=>r.dirty=true);}
  drawPeople(D.s.sim,D.ts);drawArrows(D.s.sim,(tv*0.9)%1,D.arrows);camAt(D.pose.t[0],D.pose.t[1],D.pose.t[2],D.pose.d,D.pose.yaw,D.pose.pitch);drawHud(D.hud);return D;};
F.sceneAt=id=>{const s=F.SC.find(q=>q.id===id);return s?[s.t0,s.t0+s.dur]:null;};

/* ---------- 켜고 끄기 ---------- */
F.open=function(sel){if(!F.ready){if(!window.SAFE||!SAFE.ready||!window.SchoolAvatars)return false;
    scene.add(G);buildDiorama();buildArrows();buildYard();buildHud();
    renderer.localClippingEnabled=true;scene.traverse(o=>{if(!o.material)return;let a=o;while(a){if(a===G||a===hudM)return;a=a.parent;}(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m._fc)return;m._fc=1;if(m.isShaderMaterial||m.isRawShaderMaterial||m.isSpriteMaterial||m.side===THREE.BackSide)return;m.clippingPlanes=[planeW];m.clipShadows=true;m.needsUpdate=true;});});
    /* 나무와 꽃 묶음: 층을 나눠 보는 동안에는 감춘다 */
    F.plants=scene.children.filter(c=>c.isGroup&&c!==G&&!interior.includes(c)).filter(c=>{let big=false,al=false,n=0;c.traverse(x=>{if(x.isMesh){n++;const g=x.geometry,t=(g.index?g.index.count:g.attributes.position.count)/3;if(t>20000&&!x.isInstancedMesh)big=true;const M=Array.isArray(x.material)?x.material[0]:x.material;if(M.alphaTest>0)al=true;}});return !big&&al&&n>=30;});
    F.ready=true;}
  if(!F.on){SAFE.enterWorld();setView(0);hero.visible=false;F.on=true;document.body.classList.add('filmOn');}
  camera.fov=FOV;camera.far=3000;camera.updateProjectionMatrix();scene.fog.near=4000;scene.fog.far=6000;
  P.f=0;P.x=30;P.z=125;P.y=0;updVis();/* 건물에서 멀리 세워 두어 입체 문이 만들어지지 않게 한다 */
  F.sel=sel||'all';const r=buildProgram(F.sel);F.seek(0);F.playing=false;return r;};
F.close=function(){if(window.NAV)NAV.home();else location.href=location.pathname;};

/* ---------- 재생 ---------- */
F.speed=1;F.playing=false;let lastNow=0;
function loop(now){requestAnimationFrame(loop);if(!F.on||F.exporting)return;const dt=Math.min(0.1,(now-lastNow)/1000||0);lastNow=now;
  if(EX.on)exDraw(now,dt);else if(F.playing){let tv=F.tv+dt*F.speed;if(tv>=F.dur){tv=F.dur;F.playing=false;ui();}F.seek(tv);}else F.seek(F.tv);
  scene.fog.near=4000;scene.fog.far=6000;if(camera.fov!==FOV||camera.far!==3000){camera.fov=FOV;camera.far=3000;camera.updateProjectionMatrix();}uiTime();}
requestAnimationFrame(loop);
/* ---------- 직접 살펴보기: 층별로 나눈 모형을 멈춰 두고 손으로 돌려 가며 대피로를 본다 ----------
   끌기: 돌리기 / 휠, 두 손가락 벌리기: 크게 작게 / 층 단추: 그 층만 또렷하게 */
const EX={on:false,pose:null,to:null,home:null,floor:-1,tOv:0,op:[1,1,1,1,1]};
F.explore=function(on){EX.on=!!on;document.body.classList.toggle('fmExplore',EX.on);if(EX.on){F.playing=false;EX.tOv=F.sceneAt('overview')[1]-0.02;const D=director(EX.tOv);
    EX.home={t:D.pose.t.slice(),d:D.pose.d*(camera.aspect<1?Math.min(2.4,1.1/camera.aspect):1),yaw:D.pose.yaw,pitch:D.pose.pitch}; /* 세로 화면에서는 모형이 다 들어오게 더 멀리서 */EX.pose={t:EX.home.t.slice(),d:EX.home.d,yaw:EX.home.yaw,pitch:EX.home.pitch};EX.to={t:EX.home.t.slice(),d:EX.home.d};EX.floor=-1;}else if(PM){PM.visible=SH.visible=true;}ui();};
F.exFloor=function(f){EX.floor=f;EX.zoomed=false;const h=EX.home;if(f<0){EX.to={t:h.t.slice(),d:h.d};}else{EX.to={t:[h.t[0],f*EH+1.5,h.t[2]],d:h.d*0.6};}ui();};
F.exReset=function(){const h=EX.home;EX.pose.yaw=h.yaw;EX.pose.pitch=h.pitch;F.exFloor(-1);};
function exDraw(now,dt){const D=director(EX.tOv),k=Math.min(1,dt*6),p=EX.pose;for(let i=0;i<3;i++)p.t[i]+=(EX.to.t[i]-p.t[i])*k;if(!EX.zoomed)p.d+=(EX.to.d-p.d)*k;
  planeW.constant=cut>0.0005?lerp(21,0.42,cut):1e4;G.visible=true;if(F.plants)F.plants.forEach(c=>c.visible=cut<0.97);if(typeof farApts!=='undefined'&&farApts)farApts.visible=cut<0.5;
  const fk=fac();DG.forEach((g,f)=>{const want=EX.floor<0||f===EX.floor?1:0.13;EX.op[f]+=(want-EX.op[f])*k;g.visible=true;g.position.y=f*EH*fk;floorOpacity(f,Math.round(EX.op[f]*50)/50);if(g.userData.tag)g.userData.tag.visible=true;});stairM.visible=true;stairM.scale.y=fk;yardG.visible=true;
  if(F.lastFk!==fk){F.lastFk=fk;RL.forEach(r=>r.dirty=true);}
  /* 사람은 빼고 길(초록 화살표)만 보여 준다 */
  PM.visible=SH.visible=false;drawArrows(D.s.sim,(now*0.00045)%1,1);camAt(p.t[0],p.t[1],p.t[2],p.d,p.yaw,p.pitch);
  drawHud({who:camera.aspect>1.2?F.who:'',stage:-1,cap:'',title:'',sub:'',head:null}); /* 세로 화면에서는 위쪽 글자 띠가 눌려 보여서 뺀다(누구의 길인지는 아래 고르기 칸에 나온다) */}
(function(){const v=$('view'),pts=new Map();let pd=0;const zoom=k=>{EX.zoomed=true;EX.pose.d=clamp(EX.pose.d*k,EX.home.d*0.18,EX.home.d*1.5);};
  v.addEventListener('pointerdown',e=>{if(EX.on)pts.set(e.pointerId,[e.clientX,e.clientY]);});
  v.addEventListener('pointermove',e=>{if(!EX.on||!pts.has(e.pointerId))return;const q=pts.get(e.pointerId),dx=e.clientX-q[0],dy=e.clientY-q[1];pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===1){EX.pose.yaw-=dx*0.006;EX.pose.pitch=clamp(EX.pose.pitch+dy*0.004,0.1,1.5);}
    else if(pts.size===2){const a=[...pts.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pd)zoom(pd/d);pd=d;}});
  const up=e=>{pts.delete(e.pointerId);pd=0;};v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);
  v.addEventListener('wheel',e=>{if(EX.on)zoom(e.deltaY>0?1.1:1/1.1);},{passive:true});
  addEventListener('keydown',e=>{if(!EX.on||!F.on)return;const m={ArrowLeft:[0.12,0],ArrowRight:[-0.12,0],ArrowUp:[0,0.08],ArrowDown:[0,-0.08]}[e.code];if(m){e.preventDefault();EX.pose.yaw+=m[0];EX.pose.pitch=clamp(EX.pose.pitch+m[1],0.1,1.5);}if(e.code==='Equal'||e.code==='NumpadAdd')zoom(1/1.15);if(e.code==='Minus'||e.code==='NumpadSubtract')zoom(1.15);},true);})();
F.play=()=>{if(F.tv>=F.dur-0.01)F.tv=0;F.playing=true;ui();};F.pause=()=>{F.playing=false;ui();};F.replay=()=>{F.tv=0;F.playing=true;ui();};

/* ---------- 조작 단추 ---------- */
let bar=null;
function ui(){if(!bar)return;$('fmEx').setAttribute('aria-pressed',String(EX.on));$('fmEx').textContent=EX.on?'영상으로 보기':'직접 살펴보기';['fmPlay','fmRe','fmSpeed','fmSeek','fmTime','fmSave'].forEach(id=>{$(id).hidden=EX.on;});$('fmFloors').hidden=!EX.on;$('fmHint').hidden=!EX.on;$('fmHint').textContent=EX.floor<0?'초록색 화살표가 비상대피로예요. 끌면 돌아가고, 휠이나 두 손가락으로 크게 볼 수 있어요':(EX.floor+1)+'층에서 나가는 길이에요. 끌면 돌아가요';document.querySelectorAll('#fmFloors button[data-f]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.f===EX.floor)));$('fmPlay').textContent=F.playing?'일시정지':'재생';$('fmPlay').setAttribute('aria-pressed',String(F.playing));document.querySelectorAll('#fmSpeed button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===F.speed)));}
function uiTime(){if(!bar||F.exporting)return;const r=$('fmSeek');if(document.activeElement!==r)r.value=String(Math.round(F.tv/F.dur*1000));const f=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');$('fmTime').textContent=f(F.tv)+' / '+f(F.dur);}
F.ui=function(){if(bar)return;const st=document.createElement('style');st.textContent=`
body.filmOn #sfHud,body.filmOn #sfAct,body.filmOn #joy,body.filmOn #mini,body.filmOn #topbar,body.filmOn #hud,body.filmOn #floorBox,body.filmOn #actBox,body.filmOn #btnFind,body.filmOn #btnHome,body.filmOn #btnMenu,body.filmOn #menu,body.filmOn #place,body.filmOn #guideBox,body.filmOn #help,body.filmOn #toast,body.filmOn .hudBtn,body.filmOn #recBox,body.filmOn #skyBar{display:none!important}
body.filmOn>*:not(#view):not(#fmBar):not(#fmShow):not(#fmExp):not(#fade):not(script):not(style){visibility:hidden!important}
#fmBar{position:fixed;left:8px;right:8px;margin:0 auto;width:fit-content;bottom:12px;z-index:60;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;max-width:calc(100vw - 16px);background:rgba(16,30,48,.86);color:#fff;border-radius:16px;padding:9px 12px;font:600 14px/1.2 var(--ui,sans-serif);box-shadow:0 8px 24px rgba(0,0,0,.3);visibility:visible!important}
#fmBar *{visibility:visible!important}#fmBar[hidden],#fmBar [hidden]{display:none!important}#fmFloors{display:flex;gap:4px;flex-wrap:wrap;justify-content:center}#fmHint{flex:1 1 100%;text-align:center;font-size:13px;font-weight:600;opacity:.92}body.fmExplore #view{cursor:grab;touch-action:none}
#fmBar button,#fmBar select{font:inherit;color:#fff;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:7px 12px;cursor:pointer;min-height:36px}
#fmBar select option{color:#1b2a3a}#fmBar button[aria-pressed="true"]{background:#ffc341;color:#1b2a3a;border-color:#ffc341}
#fmBar button.go{background:#08a65a;border-color:#08a65a}#fmSpeed{display:flex;gap:4px}#fmSeek{width:min(240px,40vw);accent-color:#ffc341}#fmTime{font-variant-numeric:tabular-nums;min-width:86px;text-align:center}
#fmShow{position:fixed;right:12px;bottom:12px;z-index:60;font:600 13px var(--ui,sans-serif);color:#fff;background:rgba(16,30,48,.6);border:0;border-radius:999px;padding:8px 12px;cursor:pointer;visibility:visible!important}#fmShow[hidden]{display:none}
#fmExp{position:fixed;inset:0;z-index:70;display:grid;place-items:center;background:rgba(10,18,30,.72);color:#fff;font:700 18px/1.5 var(--ui,sans-serif);text-align:center;visibility:visible!important}#fmExp *{visibility:visible!important}#fmExp[hidden]{display:none}
#fmExp div{background:#17324d;border-radius:18px;padding:22px 26px;max-width:min(440px,90vw)}#fmExp progress{width:100%;height:14px;margin:12px 0}#fmExp button{font:inherit;font-size:15px;color:#fff;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:8px 16px;cursor:pointer}#fmExp small{display:block;font-weight:500;font-size:13px;opacity:.85}`;document.head.appendChild(st);
  bar=document.createElement('div');bar.id='fmBar';bar.innerHTML='<select id="fmSel" aria-label="대피할 대상"></select><button type="button" id="fmPlay" aria-pressed="false">재생</button><button type="button" id="fmRe">다시 보기</button><div id="fmSpeed" role="group" aria-label="배속"><button type="button" data-s="1">1배</button><button type="button" data-s="2">2배</button><button type="button" data-s="4">4배</button></div><input type="range" id="fmSeek" min="0" max="1000" value="0" aria-label="영상 위치"><span id="fmTime">0:00</span><small id="fmHint" hidden></small><div id="fmFloors" role="group" aria-label="층 고르기" hidden><button type="button" data-f="-1">전체</button><button type="button" data-f="4">5층</button><button type="button" data-f="3">4층</button><button type="button" data-f="2">3층</button><button type="button" data-f="1">2층</button><button type="button" data-f="0">1층</button><button type="button" id="fmReset">처음 방향</button></div><button type="button" id="fmEx" aria-pressed="false">직접 살펴보기</button><button type="button" id="fmHide">단추 숨기기</button><button type="button" id="fmSave" class="go">영상 저장</button><button type="button" id="fmHome">처음으로</button>';document.body.appendChild(bar);
  const sh=document.createElement('button');sh.id='fmShow';sh.type='button';sh.hidden=true;sh.textContent='단추 보이기';document.body.appendChild(sh);
  const ex=document.createElement('div');ex.id='fmExp';ex.hidden=true;ex.innerHTML='<div><span id="fmExpT">영상을 만드는 중이에요</span><progress id="fmExpP" max="1" value="0"></progress><small id="fmExpS"></small><p><button type="button" id="fmExpX">그만두기</button></p></div>';document.body.appendChild(ex);
  const sel=$('fmSel');F.choices().forEach(c=>{const o=document.createElement('option');o.value=c.v;o.textContent=c.t;sel.appendChild(o);});
  sel.onchange=()=>{F.open(sel.value);if(EX.on)F.explore(true);else F.play();};$('fmEx').onclick=()=>{F.explore(!EX.on);if(!EX.on)F.seek(F.tv);};document.querySelectorAll('#fmFloors button[data-f]').forEach(b=>b.onclick=()=>F.exFloor(+b.dataset.f));$('fmReset').onclick=F.exReset;$('fmPlay').onclick=()=>F.playing?F.pause():F.play();$('fmRe').onclick=F.replay;
  document.querySelectorAll('#fmSpeed button').forEach(b=>b.onclick=()=>{F.speed=+b.dataset.s;ui();});
  $('fmSeek').oninput=e=>{F.tv=+e.target.value/1000*F.dur;};$('fmHide').onclick=()=>{bar.hidden=true;sh.hidden=false;};sh.onclick=()=>{bar.hidden=false;sh.hidden=true;};
  $('fmSave').onclick=()=>F.exportVideo();$('fmHome').onclick=F.close;$('fmExpX').onclick=()=>{F.cancel=true;};
  addEventListener('keydown',e=>{if(!F.on||F.exporting)return;if(e.code==='Space'&&!EX.on){e.preventDefault();F.playing?F.pause():F.play();}if(e.code==='KeyH'){bar.hidden=!bar.hidden;sh.hidden=!bar.hidden;}},true);ui();};
F.start=function(sel,model){const r=F.open(sel||'all');if(!r)return false;F.ui();$('fmSel').value=F.sel;if(model)F.explore(true);else{if(EX.on)F.explore(false);F.play();}return r;};

/* ---------- 영상 저장: 한 장씩 그려서 1920x1080, 1초 30장 MP4로. opt.t0, opt.t1로 일부 구간만 뽑을 수도 있다 ---------- */
function loadMux(){return new Promise((res,rej)=>{if(window.Mp4Muxer)return res();const s=document.createElement('script');s.src='mp4-muxer.js';s.onload=()=>res();s.onerror=()=>rej(new Error('mux'));document.head.appendChild(s);});}
function saveBlob(b,fn){const plain=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},4000);};
  if(window.claude&&window.claude.use){window.claude.use('downloads').then(dl=>{if(!dl)return plain();return b.arrayBuffer().then(buf=>dl.save({filename:fn,data:new Uint8Array(buf)}));}).catch(plain);}else plain();}
F.exportVideo=async function(opt){opt=opt||{};const W=opt.w||1920,H=opt.h||1080,FPS=30;if(F.exporting)return null;
  if(typeof VideoEncoder==='undefined'){alert('이 브라우저에서는 영상 저장을 쓸 수 없어요. 크롬이나 엣지 최신 버전에서 열어 주세요.');return null;}
  F.exporting=true;F.cancel=false;F.playing=false;const ex=$('fmExp');if(ex){ex.hidden=false;$('fmExpT').textContent='영상을 만드는 중이에요';$('fmExpS').textContent='창을 닫거나 다른 탭으로 옮기지 말고 기다려 주세요.';}
  const realRAF=window.requestAnimationFrame,queue=[];let out=null;const css=view.style.cssText,pr=renderer.getPixelRatio();
  try{await loadMux();let codec=null;for(const c of ['avc1.640028','avc1.4D0028','avc1.42E028']){const s=await VideoEncoder.isConfigSupported({codec:c,width:W,height:H,bitrate:10e6,framerate:FPS});if(s.supported){codec=c;break;}}if(!codec)throw new Error('codec');
    const mux=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:'avc',width:W,height:H},fastStart:'in-memory'});let err=null;
    const enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>{err=e;}});enc.configure({codec,width:W,height:H,bitrate:opt.bitrate||10e6,framerate:FPS});
    renderer.setPixelRatio(1);const sc=Math.min(innerWidth/W,innerHeight/H);view.style.cssText=css+';position:fixed;left:0;top:0;width:'+W+'px;height:'+H+'px;transform-origin:0 0;transform:scale('+sc+')';
    window.requestAnimationFrame=cb=>{queue.push(cb);return 0;};let now=performance.now();const step=()=>{now+=1000/FPS;const q=queue.splice(0);q.forEach(cb=>{try{cb(now);}catch(e){}});};
    const T0=opt.t0||0,T1=opt.t1||F.dur;await new Promise(r=>realRAF(r));for(let i=0;i<4;i++){F.seek(T0);step();}
    const n=Math.round((T1-T0)*FPS),t0=performance.now();
    for(let i=0;i<n&&!F.cancel&&!err;i++){F.seek(T0+i/FPS);step();const vf=new VideoFrame(view,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});enc.encode(vf,{keyFrame:i%60===0});vf.close();
      if(enc.encodeQueueSize>4||i%6===0){await new Promise(r=>setTimeout(r,0));while(enc.encodeQueueSize>6)await new Promise(r=>setTimeout(r,4));}
      if(opt.log&&i%150===0)console.log('FILM progress '+i+'/'+n+' '+Math.round((performance.now()-t0)/1000)+'s');if(ex&&i%10===0){$('fmExpP').value=i/n;const el=(performance.now()-t0)/1000,left=el/(i+1)*(n-i);$('fmExpS').textContent=Math.round(i/n*100)+'% 완료, 남은 시간 약 '+(left>90?Math.round(left/60)+'분':Math.round(left)+'초');}}
    if(err)throw err;if(!F.cancel){await enc.flush();mux.finalize();out=new Blob([mux.target.buffer],{type:'video/mp4'});}enc.close();
  }catch(e){console.log('FILM export error '+(e&&e.message));if(ex)alert('영상을 만들지 못했어요. 크롬이나 엣지 최신 버전에서 다시 해 보세요.');}
  window.requestAnimationFrame=realRAF;queue.splice(0).forEach(cb=>realRAF(cb));renderer.setPixelRatio(pr);view.style.cssText=css;F.exporting=false;if(ex)ex.hidden=true;
  if(out&&!opt.noSave)saveBlob(out,'화성바른초_비상대피로_'+F.who.replace(/\s/g,'')+'.mp4');F.seek(0);return out;};

/* 주소로 바로 열기: ?mode=film&sel=3-2반 (또는 g3, all). 모형을 직접 살펴보기는 ?mode=model */
(function boot(){if(!window.SAFE||!SAFE.ready||typeof roomsFlat==='undefined'||!roomsFlat.length||!window.SchoolAvatars){setTimeout(boot,250);return;}
  const q=new URLSearchParams(location.search);F.boot=true;const bf=$('btnFilm');if(bf)bf.onclick=()=>F.start('all');const bm=$('btnModel');if(bm)bm.onclick=()=>F.start('all',true);if(q.get('mode')==='film'||q.get('mode')==='model'){const go=()=>{if($('loading')&&!$('loading').hidden){setTimeout(go,300);return;}F.start(q.get('sel')||'all',q.get('mode')==='model');};setTimeout(go,600);}})();
})();
