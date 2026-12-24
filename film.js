/* ===== 대피 영상 모드 =====
   학교를 층별로 나눈 모형(디오라마)으로 보여 주고, 교실마다 선생님과 학생이 줄지어 운동장까지 대피하는 모습을 영상으로 만든다.
   길은 safe.js의 SAFE.roomRoute(지정 대피로)를 그대로 쓰고, 사람은 school-avatars.js의 캐릭터를 같은 모양으로 여러 개 그린다.
   인원(반마다 학생 20명)과 걷는 빠르기는 길을 설명하려고 단순하게 잡은 값이다. 이름이나 얼굴 사진은 쓰지 않는다. */
(function(){'use strict';
const F=window.FILM={on:false,ready:false,N:20};
const GAP=21,WALLH=1.15,KS=1.18;               /* 층 사이를 벌리는 높이, 모형 벽 높이, 사람 확대 */
const VW=1.35,VST=0.95,DT=0.1;                 /* 걷는 빠르기(평지, 계단), 계산 간격 */
const YX=30,YZ=92;
const lerp=(a,b,k)=>a+(b-a)*k,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);};
function rnd(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
const $=id=>document.getElementById(id);
const G=new THREE.Group();G.name='film';G.visible=false;
const planeW=new THREE.Plane(new THREE.Vector3(0,-1,0),1e4);
let sep=0,cut=0;
const liftF=f=>f*GAP*sep;
function Y(y){const h=y/FH,k=clamp(Math.floor(h+1e-4),0,NF-1),fr=clamp(h-k,0,1);return y+lerp(k,k+1,fr)*GAP*sep;}
const FONT='"Pretendard","Noto Sans KR","Noto Sans CJK KR","Malgun Gothic",sans-serif';

/* ---------- 글자 그림 ---------- */
function label(txt,w,h,col,bg,px){const cv=document.createElement('canvas');cv.width=px||512;cv.height=Math.round(cv.width*h/w);const g=cv.getContext('2d');
  if(bg){g.fillStyle=bg;const r=cv.height*0.32,W=cv.width,H=cv.height;g.beginPath();g.moveTo(r,0);g.arcTo(W,0,W,H,r);g.arcTo(W,H,0,H,r);g.arcTo(0,H,0,0,r);g.arcTo(0,0,W,0,r);g.fill();}
  let fs=cv.height*0.64;g.font='800 '+fs+'px '+FONT;const tw=g.measureText(txt).width;if(tw>cv.width*0.9){fs*=cv.width*0.9/tw;g.font='800 '+fs+'px '+FONT;}
  g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,cv.width/2,cv.height*0.53);const t=new THREE.CanvasTexture(cv);t.anisotropy=8;return t;}

/* ---------- 층 모형: 칸 지도와 실 자리로 바닥, 낮은 벽, 이름을 만든다 ---------- */
const DG=[],RCOL={class:[1,0.89,0.62],special:[0.80,0.89,0.98],big:[0.83,0.93,0.80],admin:[0.90,0.86,0.95],care:[1,0.84,0.79],health:[1,0.84,0.79],wc:[0.86,0.88,0.90],room:[0.91,0.91,0.89]};
function buildDiorama(){
  for(let f=0;f<NF;f++){const g=new THREE.Group();G.add(g);DG.push(g);
    const Gd=grids[f],L=new Int16Array(NX*NZ),rooms=roomsFlat.filter(o=>o.f===f&&o.r&&o.n!=='엘리베이터');
    for(let k=0;k<L.length;k++){const v=Gd[k];L[k]=v===1?3:(v===2||v===3)?1:v===4?2:0;}
    rooms.forEach((o,ri)=>{const r=o.r,x0=Math.min(r[0],r[2]),x1=Math.max(r[0],r[2]),z0=Math.min(r[1],r[3]),z1=Math.max(r[1],r[3]);
      for(let j=gj(z0+0.01);j<=gj(z1-0.01);j++)for(let i=gi(x0+0.01);i<=gi(x1-0.01);i++){if(i<0||j<0||i>=NX||j>=NZ)continue;const k=j*NX+i;if(Gd[k]===1)L[k]=10+ri;}});
    const colOf=l=>l===1?[0.955,0.94,0.90]:l===2?[0.80,0.83,0.86]:l===3?[0.90,0.90,0.87]:(RCOL[rooms[l-10].k]||RCOL.room);
    const pos=[],col=[],quad=(a,b,c,d,cl)=>{[a,b,c,a,c,d].forEach(p=>{pos.push(p[0],p[1],p[2]);col.push(cl[0],cl[1],cl[2]);});};
    const X=i=>GX0+i*CS,Z=j=>WZ(GZ0+j*CS),y=0.05;
    /* 바닥: 같은 색이 이어지는 칸을 한 줄로 묶는다 */
    for(let j=0;j<NZ;j++){let i=0;while(i<NX){const l=L[j*NX+i];if(!l){i++;continue;}let e=i;while(e+1<NX&&L[j*NX+e+1]===l)e++;const c=colOf(l);quad([X(i),y,Z(j+1)],[X(e+1),y,Z(j+1)],[X(e+1),y,Z(j)],[X(i),y,Z(j)],c);i=e+1;}}
    /* 문 자리는 벽을 비운다 */
    const gaps=[];rooms.forEach(o=>(o.doorsAll||[o.door]).forEach(d=>{if(d)gaps.push(d);}));
    const inGap=(x,z,horiz)=>gaps.some(d=>{const w=Math.min(d.w||1.6,1.9)/2;return horiz?(Math.abs(d.nz)>0.5&&Math.abs(x-d.x)<w&&Math.abs(z-d.z)<1.3):(Math.abs(d.nx)>0.5&&Math.abs(z-d.z)<w&&Math.abs(x-d.x)<1.3);});
    const open=(a,b)=>a===b||((a===1||a===2)&&(b===1||b===2));
    const wall=(xa,za,xb,zb,ext)=>{/* za, zb는 배치도 좌표 */const t=ext?0.13:0.085,h=ext?WALLH+0.1:WALLH,c=ext?[0.87,0.84,0.79]:[0.975,0.97,0.955],c2=[c[0]*0.86,c[1]*0.86,c[2]*0.86],c3=[c[0]*0.93,c[1]*0.93,c[2]*0.93];
      let x0=xa,x1=xb,z0=WZ(za),z1=WZ(zb);if(xa===xb){x0-=t;x1+=t;}else{z0-=t;z1+=t;}
      quad([x0,h,z1],[x1,h,z1],[x1,h,z0],[x0,h,z0],c);quad([x0,0,z1],[x1,0,z1],[x1,h,z1],[x0,h,z1],c2);quad([x1,0,z0],[x0,0,z0],[x0,h,z0],[x1,h,z0],c2);quad([x1,0,z1],[x1,0,z0],[x1,h,z0],[x1,h,z1],c3);quad([x0,0,z0],[x0,0,z1],[x0,h,z1],[x0,h,z0],c3);
      if(ext){const s=[0.52,0.55,0.59];quad([x0,-0.45,z1],[x1,-0.45,z1],[x1,0,z1],[x0,0,z1],s);quad([x1,-0.45,z0],[x0,-0.45,z0],[x0,0,z0],[x1,0,z0],s);quad([x1,-0.45,z1],[x1,-0.45,z0],[x1,0,z0],[x1,0,z1],s);quad([x0,-0.45,z0],[x0,-0.45,z1],[x0,0,z1],[x0,0,z0],s);}};
    /* 가로 벽(위아래 칸의 종류가 다를 때)과 세로 벽 */
    for(let j=0;j<NZ-1;j++){let i=0;while(i<NX){const a=L[j*NX+i],b=L[(j+1)*NX+i];const need=!open(a,b)&&!inGap(GX0+(i+0.5)*CS,GZ0+(j+1)*CS,true);if(!need){i++;continue;}const ext=!a||!b;let e=i;
      while(e+1<NX){const a2=L[j*NX+e+1],b2=L[(j+1)*NX+e+1];if(open(a2,b2)||(!a2||!b2)!==ext||inGap(GX0+(e+1.5)*CS,GZ0+(j+1)*CS,true))break;e++;}
      wall(X(i),GZ0+(j+1)*CS,X(e+1),GZ0+(j+1)*CS,ext);i=e+1;}}
    for(let i=0;i<NX-1;i++){let j=0;while(j<NZ){const a=L[j*NX+i],b=L[j*NX+i+1];const need=!open(a,b)&&!inGap(GX0+(i+1)*CS,GZ0+(j+0.5)*CS,false);if(!need){j++;continue;}const ext=!a||!b;let e=j;
      while(e+1<NZ){const a2=L[(e+1)*NX+i],b2=L[(e+1)*NX+i+1];if(open(a2,b2)||(!a2||!b2)!==ext||inGap(GX0+(i+1)*CS,GZ0+(e+1.5)*CS,false))break;e++;}
      wall(X(i+1),GZ0+j*CS,X(i+1),GZ0+(e+1)*CS,ext);j=e+1;}}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));m.frustumCulled=false;g.add(m);
    /* 실 이름 */
    const seen=new Set();rooms.forEach(o=>{const r=o.r,x0=Math.min(r[0],r[2]),x1=Math.max(r[0],r[2]),z0=Math.min(r[1],r[3]),z1=Math.max(r[1],r[3]),key=x0+','+z0;if(seen.has(key))return;seen.add(key);
      const w=x1-x0,dp=WZ(z1)-WZ(z0);if(w<2.6||dp<2||(o.k==='wc'&&w<3))return;const nm=o.k==='wc'?'화장실':o.n.replace(/\(.*\)/,''),lw=Math.min(w-0.7,nm.length*1.5+1.2),lh=lw*0.3;
      const lb=new THREE.Mesh(new THREE.PlaneGeometry(lw,lh),new THREE.MeshBasicMaterial({map:label(nm,lw,lh,o.k==='wc'?'#8a929c':'#2a3340',null,256),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
      lb.rotation.x=-Math.PI/2;lb.position.set((x0+x1)/2,0.07,WZ(z0)+dp*0.2);g.add(lb);});
    /* 층 표시 */
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:label((f+1)+'층',2.4,1.1,'#ffffff','#17324d',256),depthTest:false,transparent:true,sizeAttenuation:false}));sp.scale.set(0.046,0.021,1);sp.position.set(-7,2,WZ(72));sp.renderOrder=40;g.add(sp);g.userData.tag=sp;
  }
  buildStairs();}
/* 계단: 층을 벌린 높이에 맞춰 길 모양 띠로 그린다 */
let stairM=null;const stairPts=[];
function buildStairs(){SHAFTS.forEach(S=>{for(let k=1;k<NF;k++){if(!grids[k][gj((S.z0+S.z1)/2)*NX+gi(S.xm)])continue;const st=shaftRoute(S,k,k-1).map(p=>[p[0],p[2],p[1]]);st.unshift([S.xl,k*FH,S.z1+0.45],[S.xl,k*FH,S.zN]);st.push([S.xr,(k-1)*FH,S.z1+0.45]);stairPts.push(st);}});
  const n=stairPts.reduce((a,s)=>a+(s.length-1)*6,0),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const uv=new Float32Array(n*2);let o=0;stairPts.forEach(st=>{let L=0;for(let i=1;i<st.length;i++){const p=st[i-1],q=st[i],l=Math.hypot(q[0]-p[0],q[2]-p[2]),a=L/0.56,b=(L+l)/0.56;L+=l;[[0,a],[1,a],[1,b],[0,a],[1,b],[0,b]].forEach(v=>{uv[o++]=v[0];uv[o++]=v[1];});}});geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  const cv=document.createElement('canvas');cv.width=32;cv.height=32;const cg=cv.getContext('2d');cg.fillStyle='#d5dbe2';cg.fillRect(0,0,32,32);cg.fillStyle='#9aa5b1';cg.fillRect(0,0,32,7);cg.fillStyle='#8892a0';cg.fillRect(0,0,3,32);cg.fillRect(29,0,3,32);const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
  stairM=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:tx,side:THREE.DoubleSide}));stairM.frustumCulled=false;G.add(stairM);updStairs();}
function updStairs(){const a=stairM.geometry.attributes.position.array;let o=0;const hw=0.62;
  stairPts.forEach(st=>{for(let i=1;i<st.length;i++){const p=st[i-1],q=st[i];let dx=q[0]-p[0],dz=WZ(q[2])-WZ(p[2]);const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const nx=-dz*hw,nz=dx*hw,py=Y(p[1])-0.1,qy=Y(q[1])-0.1,pz=WZ(p[2]),qz=WZ(q[2]);
    const A=[p[0]-nx,py,pz-nz],B=[p[0]+nx,py,pz+nz],C=[q[0]+nx,qy,qz+nz],D=[q[0]-nx,qy,qz-nz];[A,B,C,A,C,D].forEach(v=>{a[o++]=v[0];a[o++]=v[1];a[o++]=v[2];});}});
  stairM.geometry.attributes.position.needsUpdate=true;stairM.geometry.computeVertexNormals();}

/* ---------- 길 ---------- */
function mkPath(segs){const A=[];segs.forEach(s=>s.pts.forEach((p,i)=>A.push({x:p[0],y:p[1]+(s.stair&&i>1&&i<s.pts.length-1?0.16:0),z:p[2],st:!!s.stair,f:s.f})));
  let cutI=A.length;for(let i=0;i<A.length;i++){const a=A[i];if(!a.st&&a.f===0&&Math.hypot(a.x-YX,a.z-YZ)<13){cutI=i+1;break;}}A.length=cutI;return A;}
function leadIn(o,need){const r=o.r,x0=Math.min(r[0],r[2])+0.9,x1=Math.max(r[0],r[2])-0.9,z0=Math.min(r[1],r[3])+0.9,z1=Math.max(r[1],r[3])-0.9,d=o.door,n=[d.nx,d.nz];
  let p=[clamp(d.x-n[0]*0.9,x0,x1),clamp(d.z-n[1]*0.9,z0,z1)];const pts=[p.slice()];let t=[-n[1],n[0]];if(((x0+x1)/2-p[0])*t[0]+((z0+z1)/2-p[1])*t[1]<0)t=[-t[0],-t[1]];
  const room=(q,dv)=>{let m=1e9;if(dv[0]>0)m=Math.min(m,(x1-q[0])/dv[0]);if(dv[0]<0)m=Math.min(m,(x0-q[0])/dv[0]);if(dv[1]>0)m=Math.min(m,(z1-q[1])/dv[1]);if(dv[1]<0)m=Math.min(m,(z0-q[1])/dv[1]);return Math.max(0,m);};
  const dirs=[[-n[0],-n[1]],t,[n[0],n[1]],t];let len=0;for(let k=0;k<12&&len<need;k++){const dv=dirs[k%4];let mx=room(p,dv);if(k%4===1||k%4===3)mx=Math.min(mx,1.5);if(k%4===2)mx=Math.max(0,mx-1.2);if(mx<0.3){if(k%4===1||k%4===3)break;continue;}
    const s=Math.min(mx,need-len);p=[p[0]+dv[0]*s,p[1]+dv[1]*s];pts.push(p.slice());len+=s;}
  return pts.reverse();}
function at(B,s,cur){/* 길 위 s 미터 자리 [x,y,z,i] */
  if(s<=0)return [B[0].x,B[0].y,B[0].z,1];if(s>=B.L){const e=B[B.length-1];return [e.x,e.y,e.z,B.length-1];}
  let i=cur&&cur.i||1;if(i>=B.length||B[i-1].l>s)i=1;while(B[i].l<s)i++;if(cur)cur.i=i;const a=B[i-1],b=B[i],k=(s-a.l)/((b.l-a.l)||1e-6);return [lerp(a.x,b.x,k),lerp(a.y,b.y,k),lerp(a.z,b.z,k),i];}

/* ---------- 누가 대피하나 ---------- */
function headcount(o){if(o.k==='class')return /일반학급/.test(o.n)?0:(/^\d-\d+반$/.test(o.n)?F.N:5);return 0;}
function staffcount(o){if(o.k==='admin')return 2;if(o.k==='care'||o.k==='health')return 1;return 0;}
F.classes=()=>roomsFlat.filter(o=>o.door&&headcount(o)>0).sort((a,b)=>a.n.localeCompare(b.n,'ko',{numeric:true}));
F.choices=function(){const C=F.classes(),out=[{v:'all',t:'전교생'}];const gs=[...new Set(C.map(o=>(/^(\d)-/.exec(o.n)||[])[1]).filter(Boolean))].sort();gs.forEach(g=>out.push({v:'g'+g,t:g+'학년'}));C.forEach(o=>out.push({v:o.n,t:o.n.replace(/^(\d)-(\d+)반$/,'$1학년 $2반')}));return out;};
function pickRooms(sel){const C=F.classes();if(sel==='all')return C.concat(roomsFlat.filter(o=>o.door&&staffcount(o)>0));if(/^g\d$/.test(sel))return C.filter(o=>o.n[0]===sel[1]&&o.n[1]==='-');return C.filter(o=>o.n===sel);}
const SHIRT=[0x79afd3,0xe99b81,0x8fb6a0,0xe6c46a,0xc79bc4,0x9aa9d6,0xf0a3a3,0x7fc4b8],BAG=[0xda7962,0x65a99d,0xab90ce,0xeeb754,0x70aeae],PANTS=[0x536b85,0x897b9f,0x5d6478,0x6b7a5e],HAIRS=[0x493c40,0x684647,0x3a3338],TSH=[0x8fb6a0,0xe2a48e,0x9aa9d6,0xe6c46a,0xc79bc4];

/* ---------- 대피 계산: 반마다 한 줄로 움직이고, 앞이 막히면 줄 전체가 기다린다 ---------- */
F.setup=function(sel){F.sel=sel;const rooms=pickRooms(sel),PL=[],people=[];
  rooms.forEach((o,ri)=>{let segs=null;try{segs=SAFE.roomRoute(o);}catch(e){}if(!segs)return;const A=mkPath(segs),ns=headcount(o),staff=staffcount(o),rn=rnd(ri*7919+o.f*131+17);
    const mem=[];if(ns){mem.push({off:0,lat:0,t:1});for(let k=0;k<ns;k++)mem.push({off:1.05+Math.floor(k/2)*0.8,lat:k%2?0.31:-0.31,t:0});}else for(let k=0;k<staff;k++)mem.push({off:k*0.95,lat:0,t:1});
    const need=mem[mem.length-1].off+0.6,lead=leadIn(o,need),B=[];lead.forEach(p=>B.push({x:p[0],y:o.f*FH,z:p[1],st:false,f:o.f,in:true}));A.forEach(p=>B.push(p));
    let Ls=0;B[0].l=0;for(let i=1;i<B.length;i++){const a=B[i-1],b=B[i];Ls+=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z);b.l=Ls;}B.L=Ls;B.L0=B[lead.length-1].l;B.iA=lead.length;
    const p={o,B,mem,i:PL.length,s:Math.max(B.L0,need-0.5),t0:0.8+rn()*2.2,S:null,wait:0,cur:{i:1}};p.s0=p.s;PL.push(p);
    mem.forEach((m,k)=>{m.p=p;m.cur={i:1};m.cur2={i:1};const girl=rn()<0.5;m.id=m.t?(rn()<0.5?'teacherW':'teacherM'):(girl?'girl':'boy');m.sc=(m.t?0.86:0.7+rn()*0.05)*KS;
      m.idx=people.length;m.c={shirt:m.t?TSH[Math.floor(rn()*TSH.length)]:SHIRT[Math.floor(rn()*SHIRT.length)],bag:BAG[Math.floor(rn()*BAG.length)],pants:PANTS[Math.floor(rn()*PANTS.length)],hair:HAIRS[Math.floor(rn()*HAIRS.length)]};people.push(m);});});
  /* 운동장 자리: 반마다 두 줄 */
  const per=Math.min(PL.length,26),step=PL.length>1?Math.min(4.2,58/(per-1)):0;
  PL.forEach((p,i)=>{const row=Math.floor(i/per),col=i%per,nrow=Math.min(per,PL.length-row*per),gx=YX+(col-(nrow-1)/2)*step-1,gz=98.5+row*11.5;
    p.mem.forEach((m,k)=>{m.slot=m.t&&p.mem.length>3?[gx,gz-1.3]:(p.mem.length>3?[gx+(m.lat>0?0.42:-0.42),gz+Math.floor((k-1)/2)*0.85]:[gx+k*0.9,gz]);const e=p.B[p.B.length-1];m.ds=Math.hypot(m.slot[0]-e.x,m.slot[1]-e.z);});});
  /* 시간 흐름 계산 */
  const HC=1.4,key=(x,y,z)=>Math.round(x/HC)+','+Math.round(z/HC)+','+Math.round(y/1.3);let t=0,done=false;PL.forEach(p=>{p.S=[p.s];});
  while(!done&&t<900){t+=DT;const H=new Map();
    PL.forEach(p=>p.mem.forEach(m=>{const sj=p.s-m.off;if(sj<p.B.L0-0.3||sj>=p.B.L)return;const q=at(p.B,sj,m.cur),k=key(q[0],q[1],q[2]);(H.get(k)||H.set(k,[]).get(k)).push([q[0],q[1],q[2],p.i,m===p.mem[0]]);}));
    done=true;PL.forEach(p=>{const B=p.B,tail=p.mem[p.mem.length-1].off;if(p.s-tail>=B.L){p.S.push(p.s);return;}done=false;if(t<p.t0){p.S.push(p.s);return;}
      let v=VW,blocked=false;const hs=Math.min(p.s,B.L-0.01),a=at(B,hs,p.cur),b=at(B,Math.min(B.L,hs+0.4),{i:p.cur.i});let dx=b[0]-a[0],dz=b[2]-a[2];const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;
      if(B[a[3]].st||p.mem.some(m=>{const sj=p.s-m.off;if(sj<B.L0||sj>=B.L)return false;const q=at(B,sj,m.cur);return B[q[3]].st&&B[q[3]-1].st;}))v=VST;
      if(p.s<B.L&&p.wait<9){const gx=Math.round(a[0]/HC),gz=Math.round(a[2]/HC),gy=Math.round(a[1]/1.3);
        for(let ix=-1;ix<=1&&!blocked;ix++)for(let iz=-1;iz<=1&&!blocked;iz++){const Lc=H.get((gx+ix)+','+(gz+iz)+','+gy);if(!Lc)continue;for(const q of Lc){if(q[3]===p.i)continue;const vx=q[0]-a[0],vz=q[2]-a[2],dd=Math.hypot(vx,vz);if(dd>1.35||Math.abs(q[1]-a[1])>1)continue;if(vx*dx+vz*dz<0.15*dd)continue;if(q[4]&&q[3]>p.i&&dd>0.6)continue;blocked=true;break;}}}
      if(blocked){p.wait+=DT;p.blk=(p.blk||0)+DT;v=0;}else if(p.wait>=9){p.wait+=DT;if(p.wait>11)p.wait=0;}else p.wait=0;
      p.s+=v*DT;p.S.push(p.s);});}
  F.T=t;let Tend=0,tSt=1e9,tOut=1e9;const arr=[],stT=[],outT=[];
  PL.forEach(p=>{const B=p.B;p.S=new Float32Array(p.S);p.mem.forEach(m=>{const need=B.L+m.off;let i=0;while(i<p.S.length-1&&p.S[i]<need)i++;m.tc=i*DT;m.ta=m.tc+m.ds/VW;arr.push(m.ta);if(m.ta>Tend)Tend=m.ta;m.cur.i=1;});
    let iSt=-1,iOut=-1;for(let i=B.iA;i<B.length;i++){if(iSt<0&&B[i].st)iSt=i;if(iOut<0&&B[i].f===0&&!B[i].st&&cell0(B[i].x,B[i].z)===5)iOut=i;}
    const tAt=l=>{let i=0;while(i<p.S.length-1&&p.S[i]<l)i++;return i*DT;};if(iSt>=0)tSt=Math.min(tSt,tAt(B[iSt].l));if(iOut>=0)tOut=Math.min(tOut,tAt(B[iOut].l));p.mem.forEach(m=>{if(iSt>=0)stT.push(tAt(B[iSt].l+m.off));if(iOut>=0)outT.push(tAt(B[iOut].l+m.off));});p.tOut=iOut>=0?tAt(B[iOut].l):0;p.tSt=iSt>=0?tAt(B[iSt].l):-1;let iE=-1;for(let i=B.length-1;i>=0;i--)if(B[i].st){iE=i;break;}p.tSt2=iE>=0?tAt(B[iE].l+p.mem[p.mem.length-1].off):-1;});
  const srt=a=>a.sort((x,y)=>x-y),pct=(a,q)=>a[Math.min(a.length-1,Math.floor(a.length*q))];srt(arr);srt(stT);srt(outT);F.PL=PL;F.people=people;F.Tend=Tend;
  F.stage=PL.length===1?{st:tSt<1e8?tSt:null,out:tOut<1e8?tOut:0,yard:pct(arr,0.6)}:{st:stT.length?pct(stT,0.1):null,out:outT.length?pct(outT,0.3):0,yard:pct(arr,0.6)};F.stat=PL.map(p=>[p.o.f+':'+p.o.n,Math.round(p.blk||0),Math.round(p.mem[p.mem.length-1].ta)]);
  buildPeople();buildTimeline();F.seek(0);
  return {classes:PL.length,people:people.length,sim:Math.round(Tend),video:Math.round(F.dur)};};
function cell0(x,z){return (window.__origOut&&window.__origOut(x,z))?5:cell(0,x,z);}

/* ---------- 사람 그리기: 기존 캐릭터의 부품을 같은 모양으로 여러 개 ---------- */
const TPL={};let PM=null,SH=null;
function tplOf(id){if(TPL[id])return TPL[id];const s={shirt:0x010203,bag:0x040506,pants:0x070809,hair:0x0a0b0c},av=window.SchoolAvatars.createSchoolAvatar(THREE,id,s),root=av.root;root.updateMatrixWorld(true);
  const rig=root.children[0],grp=rig.children.filter(c=>!c.isMesh),body=grp[0],legs=grp.slice(1),head=av.head,arms=body.children.filter(c=>!c.isMesh&&c!==head);
  const J=[body,head,arms[0],arms[1],legs[0],legs[1]],inv=J.map(j=>new THREE.Matrix4().copy(j.matrixWorld).invert()),parts=[],cat={0x010203:'shirt',0x040506:'bag',0x070809:'pants',0x0a0b0c:'hair'};
  root.traverse(m=>{if(!m.isMesh)return;let a=m.parent,ji=0;while(a&&a!==root){const k=J.indexOf(a);if(k>=0){ji=k;break;}a=a.parent;}const hex=m.material.color.getHex();
    parts.push({j:ji,m:new THREE.Matrix4().multiplyMatrices(inv[ji],m.matrixWorld),c:cat[hex]||null,hex,size:Math.max(m.scale.x,m.scale.y,m.scale.z)});});
  const T={parts,arm:arms.map(g=>g.position.clone()),leg:legs.map(g=>g.position.clone()),head:head.position.clone()};av.dispose();return TPL[id]=T;}
function buildPeople(){if(PM){G.remove(PM);PM.geometry.dispose();PM.material.dispose();G.remove(SH);}
  const many=F.people.length>70,minS=many?0.075:0;let n=0;F.people.forEach(m=>{const T=tplOf(m.id);m.parts=T.parts.filter(p=>p.size>=minS);m.T=T;m.i0=n;n+=m.parts.length;m.dirty=true;});
  PM=new THREE.InstancedMesh(new THREE.SphereGeometry(1,many?7:12,many?5:8),new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.94}),Math.max(1,n));PM.frustumCulled=false;G.add(PM);
  const c=new THREE.Color();F.people.forEach(m=>m.parts.forEach((p,k)=>{PM.setColorAt(m.i0+k,c.setHex(p.c?m.c[p.c]:p.hex));}));if(PM.instanceColor)PM.instanceColor.needsUpdate=true;
  const sg=new THREE.CircleGeometry(0.34,14);sg.rotateX(-Math.PI/2);SH=new THREE.InstancedMesh(sg,new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.2,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}),Math.max(1,F.people.length));SH.frustumCulled=false;G.add(SH);F.parts=n;}
const M0=new THREE.Matrix4(),MJ=[0,1,2,3,4,5].map(()=>new THREE.Matrix4()),MT=new THREE.Matrix4(),MR=new THREE.Matrix4(),MP=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),VS=new THREE.Vector3();
function memberState(m,t,sLead,moving){/* [x,y,z,dx,dz,걷는 중,걸은 거리] */
  const B=m.p.B,sj=sLead-m.off;
  if(sj<B.L){const a=at(B,sj,m.cur),b=at(B,Math.min(B.L,sj+0.3),{i:m.cur.i}),c0=at(B,Math.max(0,sj-0.3),m.cur2);let dx=b[0]-c0[0],dz=b[2]-c0[2];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
    const st=B[a[3]].st&&B[a[3]-1].st,lt=m.lat*(st?0.75:1);return [a[0]-dz*lt,a[1],a[2]+dx*lt,dx,dz,moving,sj];}
  const e=B[B.length-1],q=m.slot,d=(t-m.tc)*VW;if(d<m.ds){const k=d/m.ds;return [lerp(e.x,q[0],k),0,lerp(e.z,q[1],k),q[0]-e.x,q[1]-e.z,1,B.L+d];}
  return [q[0],0,q[1],0,-1,0,0];}
function drawPeople(t){const fi=Math.min(t/DT,1e9);F.cx=0;F.cy=0;F.cz=0;let nc=0;
  F.PL.forEach(p=>{const i=Math.min(p.S.length-1,Math.floor(fi)),k=Math.min(1,fi-i),s=i+1<p.S.length?lerp(p.S[i],p.S[i+1],k):p.S[p.S.length-1],mv=i+1<p.S.length&&p.S[i+1]-p.S[i]>0.01?1:0;p.sNow=s;
    p.mem.forEach(m=>{const st=memberState(m,t,s,mv),idle=!st[5];const yy=Y(st[1]),zz=WZ(st[2]);F.cx+=st[0];F.cy+=yy;F.cz+=zz;nc++;m.px=st[0];m.py=yy;m.pz=zz;
      if(idle&&!m.dirty&&m.lx===st[0]&&m.lz===st[2]&&m.ly===yy)return;m.dirty=!idle;m.lx=st[0];m.lz=st[2];m.ly=yy;
      const ph=st[6]*Math.PI*2/1.15,sw=idle?0:0.5*Math.sin(ph),by=idle?0:0.011*(1-Math.cos(2*ph));
      Q.setFromEuler(E.set(0,Math.atan2(st[3],st[4]*WS(st[2])),0));V.set(st[0],yy+0.02,zz);VS.set(m.sc,m.sc,m.sc);M0.compose(V,Q,VS);
      const T=m.T;MJ[0].copy(M0).multiply(MT.makeTranslation(0,by,0));MJ[1].copy(MJ[0]).multiply(MT.makeTranslation(T.head.x,T.head.y,T.head.z));
      for(let a=0;a<2;a++){MR.makeRotationX(a?-sw:sw);MR.setPosition(T.arm[a].x,T.arm[a].y,T.arm[a].z);MJ[2+a].copy(MJ[0]).multiply(MR);MR.makeRotationX(a?sw:-sw);MR.setPosition(T.leg[a].x,T.leg[a].y,T.leg[a].z);MJ[4+a].copy(M0).multiply(MR);}
      for(let q=0;q<m.parts.length;q++){const pt=m.parts[q];MP.multiplyMatrices(MJ[pt.j],pt.m);PM.setMatrixAt(m.i0+q,MP);}
      V.set(st[0],yy+0.06,zz);MP.compose(V,Q.set(0,0,0,1),VS.set(m.sc*1.3,1,m.sc*1.3));SH.setMatrixAt(m.idx,MP);});});
  PM.instanceMatrix.needsUpdate=true;SH.instanceMatrix.needsUpdate=true;if(nc){F.cx/=nc;F.cy/=nc;F.cz/=nc;}}

/* ---------- 초록 화살표 ---------- */
let AM=null,AW=null;const ACAP=6000,ASP=2.5;
function buildArrows(){const sh=new THREE.Shape();[[0,0.56],[0.46,0.02],[0.19,0.02],[0.19,-0.52],[-0.19,-0.52],[-0.19,0.02],[-0.46,0.02]].forEach((q,i)=>i?sh.lineTo(q[0],q[1]):sh.moveTo(q[0],q[1]));
  const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);const mat=(c,o)=>new THREE.MeshBasicMaterial({color:c,polygonOffset:true,polygonOffsetFactor:o,polygonOffsetUnits:o,side:THREE.DoubleSide});
  AW=new THREE.InstancedMesh(g,mat(0xffffff,-8),ACAP);AM=new THREE.InstancedMesh(g,mat(0x08a65a,-12),ACAP);[AW,AM].forEach(m=>{m.frustumCulled=false;m.count=0;G.add(m);});}
function drawArrows(ph,amt){let n=0;const grid=new Map(),C2=1.6;
  if(amt>0.01)for(const p of F.PL){const B=p.B;let j=B.length-1;
    for(let l=B.L-(1-ph)*ASP;l>B.L0+0.6;l-=ASP){while(j>1&&B[j-1].l>l)j--;const a=B[j-1],b=B[j],k=(l-a.l)/((b.l-a.l)||1e-6),x=lerp(a.x,b.x,k),y=lerp(a.y,b.y,k),z=lerp(a.z,b.z,k);
      const gx=Math.round(x/C2),gz=Math.round(z/C2),gy=Math.round(y/1.2);let dup=false;
      for(let dx=-1;dx<=1&&!dup;dx++)for(let dz=-1;dz<=1&&!dup;dz++){const Lc=grid.get((gx+dx)+','+(gz+dz)+','+gy);if(Lc)for(const q of Lc)if(Math.hypot(q[0]-x,q[1]-z)<1.6){dup=true;break;}}
      if(dup)continue;const key=gx+','+gz+','+gy;(grid.get(key)||grid.set(key,[]).get(key)).push([x,z]);if(n>=ACAP)break;
      const st=a.st&&b.st,out=!st&&b.f===0&&cell0(x,z)===5,sc=(out?1.7:1.25)*amt,dx=b.x-a.x,dz=(b.z-a.z)*WS(z);Q.setFromEuler(E.set(0,Math.atan2(-dx,-dz),0));
      V.set(x,Y(y)+(st?0.3:0.1),WZ(z));VS.set(sc,1,sc);MP.compose(V,Q,VS);AM.setMatrixAt(n,MP);V.y-=0.02;VS.set(sc*1.3,1,sc*1.22);MP.compose(V,Q,VS);AW.setMatrixAt(n,MP);n++;}}
  AM.count=n;AW.count=n;AM.instanceMatrix.needsUpdate=true;AW.instanceMatrix.needsUpdate=true;}

/* ---------- 운동장 표시 ---------- */
let yardG=null;
function buildYard(){yardG=new THREE.Group();G.add(yardG);const bx0=-4,bx1=62,bz0=WZ(94),bz1=WZ(124),mat=new THREE.MeshBasicMaterial({color:0x08a65a,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  [[bx0,bz0,bx1,bz0+0.5],[bx0,bz1-0.5,bx1,bz1],[bx0,bz0,bx0+0.5,bz1],[bx1-0.5,bz0,bx1,bz1]].forEach(q=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(q[2]-q[0],q[3]-q[1]),mat);m.rotation.x=-Math.PI/2;m.position.set((q[0]+q[2])/2,0.07,(q[1]+q[3])/2);yardG.add(m);});
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:label('운동장 대피 장소',9,1.6,'#ffffff','#08a65a'),depthTest:false,transparent:true}));s.scale.set(24,4.3,1);s.position.set(29,5,WZ(127));s.renderOrder=41;yardG.add(s);}

/* ---------- 화면 글자(영상에도 함께 찍히도록 카메라 앞에 붙인다) ---------- */
let hudM=null,hudC=null,hudKey='';
function buildHud(){hudC=document.createElement('canvas');hudC.width=1920;hudC.height=1080;const t=new THREE.CanvasTexture(hudC);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;
  hudM=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));hudM.renderOrder=9999;hudM.frustumCulled=false;if(!camera.parent)scene.add(camera);camera.add(hudM);}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function drawHud(o){const key=JSON.stringify(o);const d=1,h=2*Math.tan(camera.fov*Math.PI/360)*d;hudM.scale.set(h*camera.aspect,h,1);hudM.position.set(0,0,-d);if(key===hudKey)return;hudKey=key;
  const g=hudC.getContext('2d'),W=1920,H=1080;g.clearRect(0,0,W,H);g.textBaseline='middle';
  /* 왼쪽 위: 학교와 대상 */
  g.font='700 30px '+FONT;const t1='화성바른초등학교 비상대피로',w1=g.measureText(t1).width;g.fillStyle='rgba(18,38,58,0.86)';rr(g,48,44,w1+56,64,32);g.fill();g.fillStyle='#fff';g.textAlign='left';g.fillText(t1,76,77);
  if(o.who){g.font='800 34px '+FONT;const w2=g.measureText(o.who).width;g.fillStyle='#ffc341';rr(g,48+w1+72,44,w2+52,64,32);g.fill();g.fillStyle='#1b2a3a';g.fillText(o.who,48+w1+98,77);}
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
const YAW=0.56,PITCH=0.34,FOV=24;
function camAt(tx,ty,tz,d,yaw,pitch){/* 그림 좌표의 목표점과 거리로 카메라를 놓는다. 사이트의 z 변환을 미리 거꾸로 넣어 둔다 */
  const cp=Math.cos(pitch),px=tx+d*Math.sin(yaw)*cp,py=ty+d*Math.sin(pitch),pz=tz+d*Math.cos(yaw)*cp;let Dx=tx-px,Dy=ty-py,Dz=tz-pz;const l=Math.hypot(Dx,Dy,Dz);Dx/=l;Dy/=l;Dz/=l;
  const pzb=WZi(pz),s=WS(pzb),lam=1/Math.sqrt(Dx*Dx+Dy*Dy+Dz*Dz/(s*s));window.__cam={p:[px,py,pzb],l:[px+lam*Dx*100,py+lam*Dy*100,pzb+lam*Dz/s*100],near:0.1};}
function fitD(box,tx,ty,tz,yaw,pitch){/* 상자가 화면에 다 들어오는 거리 */
  const cp=Math.cos(pitch),f=[-Math.sin(yaw)*cp,-Math.sin(pitch),-Math.cos(yaw)*cp],r=[-f[2]/cp,0,f[0]/cp],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
  const th=Math.tan(FOV*Math.PI/360),tw=th*camera.aspect;let d=10;
  for(const x of [box[0],box[3]])for(const y of [box[1],box[4]])for(const z of [box[2],box[5]]){const v=[x-tx,y-ty,z-tz],fd=v[0]*f[0]+v[1]*f[1]+v[2]*f[2],rd=Math.abs(v[0]*r[0]+v[2]*r[2]),ud=Math.abs(v[0]*u[0]+v[1]*u[1]+v[2]*u[2]);d=Math.max(d,rd/tw-fd,ud/th-fd);}
  return d*1.05;}

/* ---------- 영상 흐름 ---------- */
const TL={intro:4,peel:1.6,split:2.6,arrows:2.4,out:3.2,hold:4.5};
function buildTimeline(){const one=F.PL.length===1;F.rate=one?2.5:(F.PL.length<=6?3:4);TL.sim=(F.Tend+2)/F.rate;
  F.t1=TL.intro;F.t2=F.t1+TL.peel;F.t3=F.t2+TL.split;F.t4=F.t3+TL.arrows;F.t5=F.t4+TL.sim;F.t6=F.t5+TL.out;F.dur=F.t6+TL.hold;
  const maxF=Math.max.apply(null,F.PL.map(p=>p.o.f));F.maxF=maxF;
  F.who=F.sel==='all'?'전교생':/^g\d$/.test(F.sel)?F.sel[1]+'학년':F.sel.replace(/^(\d)-(\d+)반$/,'$1학년 $2반');
  /* 확대해서 볼 곳(여러 반일 때): 맨 위층 복도, 계단, 1층 출구 */
  const walk=p=>{const i=p.B.findIndex(b=>b.st);return i<0?0:p.B[i].l-p.B.L0;};const p0=F.PL.filter(p=>p.mem.length>5).sort((a,b)=>b.o.f-a.o.f||walk(b)-walk(a))[0]||F.PL[0];F.focus=p0;}
function smoothCentroid(p,t){/* 한 반의 가운데 자리를 앞뒤 시간으로 고르게 */let x=0,y=0,z=0,n=0;for(const dt of [-2,-1,0,1,2]){const tt=clamp(t+dt,0,F.Tend),fi=tt/DT,i=Math.min(p.S.length-1,Math.floor(fi)),s=p.S[i];const m=p.mem[Math.floor(p.mem.length/2)],sj=Math.min(p.B.L,Math.max(0,s-m.off));
    if(s-m.off>=p.B.L){const k=clamp((tt-m.tc)*VW/Math.max(0.1,m.ds),0,1),e=p.B[p.B.length-1];x+=lerp(e.x,m.slot[0],k);z+=WZ(lerp(e.z,m.slot[1],k));}else{const a=at(p.B,sj,null);x+=a[0];y+=Y(a[1]);z+=WZ(a[2]);}n++;}return [x/n,y/n,z/n];}
function director(tv){/* tv: 영상 시간(초). 카메라와 분리 정도, 글자를 정한다 */
  const one=F.PL.length===1,top=F.maxF,Htop=top*(FH+GAP);if(typeof farApts!=='undefined'&&farApts)farApts.visible=!(tv>F.t1+0.4&&tv<F.t6-0.6);
  const kPeel=ease((tv-F.t1)/TL.peel),kSplit=ease((tv-F.t2)/TL.split),kBack=ease((tv-F.t5)/TL.out);
  cut=tv<F.t5?kPeel:1-ease((tv-F.t5-TL.out*0.45)/(TL.out*0.55));sep=tv<F.t5?kSplit:1-ease((tv-F.t5)/(TL.out*0.6));
  const dior=tv>=F.t1&&tv<F.t6-0.02&&(cut>0.001||sep>0.001||tv<F.t5);
  const ts=clamp((tv-F.t4)*F.rate,0,F.Tend+2);
  /* 전체 구도 */
  const Hs=(NF-1)*(FH+GAP*sep),cAll=[40,Hs*0.5,50];
  const dAll=1.09*Math.max(fitD([-10,-1,-2,87,Hs+3,71],cAll[0],cAll[1],cAll[2],YAW,PITCH),fitD([-5,0,71,62,2,WZ(120)],cAll[0],cAll[1],cAll[2],YAW,PITCH));cAll[1]-=0.05*dAll*Math.tan(FOV*Math.PI/360)*2;
  let tgt=cAll.slice(),d=dAll,yaw=YAW,pitch=PITCH;
  if(tv<F.t1){const k=tv/TL.intro;tgt=[42,7,46];d=lerp(215,190,ease(k));yaw=lerp(0.95,0.7,ease(k));pitch=0.42;}
  else if(tv<F.t3){const k=ease((tv-F.t1)/(TL.peel+TL.split));tgt=[lerp(42,cAll[0],k),lerp(7,cAll[1],k),lerp(46,cAll[2],k)];d=lerp(190,dAll,k);yaw=lerp(0.7,YAW,k);pitch=lerp(0.42,PITCH,k);}
  else if(tv<F.t5){const u=(tv-F.t4)/TL.sim;/* 0~1 */
    if(one){const p=F.PL[0],c=smoothCentroid(p,ts),zin=ease((tv-F.t4-0.6)/2.2)*(1-0.5*ease((u-0.86)/0.12)),sk=p.tSt<0?0:ease((ts-p.tSt+2)/4)*(1-ease((ts-p.tSt2)/4)),ok=ease((ts-p.tOut+3)/6);
      tgt=[lerp(cAll[0],c[0],zin),lerp(cAll[1],c[1]+0.8,zin),lerp(cAll[2],c[2],zin)];d=lerp(dAll,34+30*sk+16*ok,zin);pitch=lerp(PITCH,0.36+0.06*ok,zin);}
    else{const fp=F.focus,key=(a,b,w)=>ease((u-a)/w)*(1-ease((u-b)/w));const c1=smoothCentroid(fp,ts),z1=key(0.012,0.11,0.035),z2=key(0.2,0.36,0.05),z3=key(0.5,0.78,0.06);
      const S=fp.B.find(b=>b.st)||{x:48,z:63},c2=[S.x+2,Htop*0.5,WZ(S.z)],c3=[38,1,WZ(84)];
      const mix=(c,dz,k)=>{tgt=[lerp(tgt[0],c[0],k),lerp(tgt[1],c[1],k),lerp(tgt[2],c[2],k)];d=lerp(d,dz,k);};
      mix([c1[0],c1[1]+1,c1[2]],46,z1);mix(c2,dAll*0.55,z2);mix(c3,84,z3);pitch=lerp(PITCH,0.38,Math.max(z1,z3));}}
  else{const k=kBack;tgt=[lerp(cAll[0],32,k),lerp(cAll[1],2,k),lerp(cAll[2],78,k)];d=lerp(dAll,205,k);yaw=lerp(YAW,0.5,k);pitch=lerp(PITCH,0.5,k);}
  /* 글자 */
  const h={who:tv>=F.t1?F.who:'',stage:-1,cap:'',title:'',sub:''};
  if(tv<F.t1-0.3){h.title='화재 대피, 이렇게 해요';h.sub=F.who+' 비상대피로';}
  else if(tv<F.t3)h.cap='학교를 층별로 나누어 살펴볼게요';
  else if(tv<F.t4)h.cap='초록색 화살표가 우리 학교 비상대피로예요';
  else if(tv<F.t5){const st=F.stage;h.stage=ts<(st.st==null?st.out:st.st)?0:ts<st.out?1:ts<st.yard?2:3;if(h.stage===1&&st.st==null)h.stage=2;h.cap=[st.st==null?'선생님을 따라 줄을 서서 가까운 출구로 가요':'선생님을 따라 줄을 서서 가까운 계단으로 가요','앞사람과 간격을 두고 계단으로 내려가요','가까운 출구로 나가 운동장으로 가요','운동장에 학급별로 모여 인원을 확인해요'][h.stage];if(one&&h.stage===1&&ts>F.PL[0].tSt2){h.stage=2;h.cap='1층 복도를 지나 가까운 출구로 나가요';}}
  else{h.stage=3;h.cap='모두 안전하게 대피했어요';}
  return {ts,tgt,d,yaw,pitch,dior,hud:h,arrows:tv<F.t3?0:tv<F.t4?ease((tv-F.t3)/1.2):tv<F.t5?1:1-kBack};}

/* ---------- 한 장 그릴 준비 ---------- */
let lastSep=-1;
F.seek=function(tv){tv=clamp(tv,0,F.dur);F.tv=tv;const D=director(tv);
  planeW.constant=cut>0.0005?lerp(21,0.42,cut):1e4;G.visible=true;if(F.plants)F.plants.forEach(c=>c.visible=cut<0.97);
  DG.forEach((g,f)=>{g.visible=D.dior;g.position.y=f*FH+liftF(f);if(g.userData.tag)g.userData.tag.visible=sep>0.6;});stairM.visible=D.dior&&sep>0.02;yardG.visible=tv>=F.t3;
  if(sep!==lastSep){lastSep=sep;updStairs();F.people.forEach(m=>m.dirty=true);}
  drawPeople(D.ts);drawArrows((tv*0.9)%1,D.arrows);camAt(D.tgt[0],D.tgt[1],D.tgt[2],D.d,D.yaw,D.pitch);drawHud(D.hud);return D;};

/* ---------- 켜고 끄기 ---------- */
const saved={};
F.open=function(sel){if(!F.ready){if(!window.SAFE||!SAFE.ready||!window.SchoolAvatars)return false;
    scene.add(G);buildDiorama();buildArrows();buildYard();buildHud();
    renderer.localClippingEnabled=true;scene.traverse(o=>{if(!o.material||G===o)return;let a=o;while(a){if(a===G||a===hudM)return;a=a.parent;}(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m._fc)return;m._fc=1;if(m.isShaderMaterial||m.isRawShaderMaterial||m.isSpriteMaterial||m.side===THREE.BackSide)return;m.clippingPlanes=[planeW];m.clipShadows=true;m.needsUpdate=true;});});
    /* 나무와 꽃 묶음: 층을 나눠 보는 동안에는 감춘다 */
    F.plants=scene.children.filter(c=>c.isGroup&&c!==G&&!interior.includes(c)).filter(c=>{let big=false,al=false,n=0;c.traverse(x=>{if(x.isMesh){n++;const g=x.geometry,t=(g.index?g.index.count:g.attributes.position.count)/3;if(t>20000&&!x.isInstancedMesh)big=true;const M=Array.isArray(x.material)?x.material[0]:x.material;if(M.alphaTest>0)al=true;}});return !big&&al&&n>=30;});
    F.ready=true;}
  if(!F.on){SAFE.enterWorld();setView(0);hero.visible=false;saved.fov=camera.fov;saved.far=camera.far;saved.fn=scene.fog.near;saved.ff=scene.fog.far;F.on=true;document.body.classList.add('filmOn');}
  camera.fov=FOV;camera.far=3000;camera.updateProjectionMatrix();scene.fog.near=4000;scene.fog.far=6000;
  P.f=0;P.x=30;P.z=125;P.y=0;updVis();/* 건물에서 멀리 세워 두어 입체 문이 만들어지지 않게 한다 */const r=F.setup(sel||'all');F.playing=false;return r;};
F.close=function(){location.href=location.pathname;};

/* ---------- 재생 ---------- */
F.speed=1;F.playing=false;let lastNow=0;
function loop(now){requestAnimationFrame(loop);if(!F.on||F.exporting)return;const dt=Math.min(0.1,(now-lastNow)/1000||0);lastNow=now;
  if(F.playing){let tv=F.tv+dt*F.speed;if(tv>=F.dur){tv=F.dur;F.playing=false;ui();}F.seek(tv);}else F.seek(F.tv);
  scene.fog.near=4000;scene.fog.far=6000;if(camera.fov!==FOV||camera.far!==3000){camera.fov=FOV;camera.far=3000;camera.updateProjectionMatrix();}uiTime();}
requestAnimationFrame(loop);
F.play=()=>{if(F.tv>=F.dur-0.01)F.tv=0;F.playing=true;ui();};F.pause=()=>{F.playing=false;ui();};F.replay=()=>{F.tv=0;F.playing=true;ui();};

/* ---------- 조작 단추 ---------- */
let bar=null;
function ui(){if(!bar)return;$('fmPlay').textContent=F.playing?'일시정지':'재생';$('fmPlay').setAttribute('aria-pressed',String(F.playing));document.querySelectorAll('#fmSpeed button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===F.speed)));}
function uiTime(){if(!bar||F.exporting)return;const r=$('fmSeek');if(document.activeElement!==r)r.value=String(Math.round(F.tv/F.dur*1000));const f=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');$('fmTime').textContent=f(F.tv)+' / '+f(F.dur);}
F.ui=function(){if(bar)return;const st=document.createElement('style');st.textContent=`
body.filmOn #sfHud,body.filmOn #sfAct,body.filmOn #joy,body.filmOn #mini,body.filmOn #topbar,body.filmOn #hud,body.filmOn #floorBox,body.filmOn #actBox,body.filmOn #btnFind,body.filmOn #btnHome,body.filmOn #btnMenu,body.filmOn #menu,body.filmOn #place,body.filmOn #guideBox,body.filmOn #help,body.filmOn #toast,body.filmOn .hudBtn,body.filmOn #recBox,body.filmOn #skyBar{display:none!important}
body.filmOn>*:not(#view):not(#fmBar):not(#fmShow):not(#fmExp):not(#fade):not(script):not(style){visibility:hidden!important}
#fmBar{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:60;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;max-width:calc(100vw - 16px);background:rgba(16,30,48,.86);color:#fff;border-radius:16px;padding:9px 12px;font:600 14px/1.2 var(--ui,sans-serif);box-shadow:0 8px 24px rgba(0,0,0,.3);visibility:visible!important}
#fmBar *{visibility:visible!important}#fmBar[hidden]{display:none}
#fmBar button,#fmBar select{font:inherit;color:#fff;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:7px 12px;cursor:pointer;min-height:36px}
#fmBar select option{color:#1b2a3a}#fmBar button[aria-pressed="true"]{background:#ffc341;color:#1b2a3a;border-color:#ffc341}
#fmBar button.go{background:#08a65a;border-color:#08a65a}#fmSpeed{display:flex;gap:4px}#fmSeek{width:min(240px,40vw);accent-color:#ffc341}#fmTime{font-variant-numeric:tabular-nums;min-width:86px;text-align:center}
#fmShow{position:fixed;right:12px;bottom:12px;z-index:60;font:600 13px var(--ui,sans-serif);color:#fff;background:rgba(16,30,48,.6);border:0;border-radius:999px;padding:8px 12px;cursor:pointer;visibility:visible!important}#fmShow[hidden]{display:none}
#fmExp{position:fixed;inset:0;z-index:70;display:grid;place-items:center;background:rgba(10,18,30,.72);color:#fff;font:700 18px/1.5 var(--ui,sans-serif);text-align:center;visibility:visible!important}#fmExp *{visibility:visible!important}#fmExp[hidden]{display:none}
#fmExp div{background:#17324d;border-radius:18px;padding:22px 26px;max-width:min(440px,90vw)}#fmExp progress{width:100%;height:14px;margin:12px 0}#fmExp button{font:inherit;font-size:15px;color:#fff;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:8px 16px;cursor:pointer}#fmExp small{display:block;font-weight:500;font-size:13px;opacity:.85}`;document.head.appendChild(st);
  bar=document.createElement('div');bar.id='fmBar';bar.innerHTML='<select id="fmSel" aria-label="대피할 대상"></select><button type="button" id="fmPlay" aria-pressed="false">재생</button><button type="button" id="fmRe">다시 보기</button><div id="fmSpeed" role="group" aria-label="배속"><button type="button" data-s="1">1배</button><button type="button" data-s="2">2배</button><button type="button" data-s="4">4배</button></div><input type="range" id="fmSeek" min="0" max="1000" value="0" aria-label="영상 위치"><span id="fmTime">0:00</span><button type="button" id="fmHide">단추 숨기기</button><button type="button" id="fmSave" class="go">영상 저장</button><button type="button" id="fmHome">처음으로</button>';document.body.appendChild(bar);
  const sh=document.createElement('button');sh.id='fmShow';sh.type='button';sh.hidden=true;sh.textContent='단추 보이기';document.body.appendChild(sh);
  const ex=document.createElement('div');ex.id='fmExp';ex.hidden=true;ex.innerHTML='<div><span id="fmExpT">영상을 만드는 중이에요</span><progress id="fmExpP" max="1" value="0"></progress><small id="fmExpS"></small><p><button type="button" id="fmExpX">그만두기</button></p></div>';document.body.appendChild(ex);
  const sel=$('fmSel');F.choices().forEach(c=>{const o=document.createElement('option');o.value=c.v;o.textContent=c.t;sel.appendChild(o);});
  sel.onchange=()=>{F.open(sel.value);F.play();};$('fmPlay').onclick=()=>F.playing?F.pause():F.play();$('fmRe').onclick=F.replay;
  document.querySelectorAll('#fmSpeed button').forEach(b=>b.onclick=()=>{F.speed=+b.dataset.s;ui();});
  $('fmSeek').oninput=e=>{F.tv=+e.target.value/1000*F.dur;};$('fmHide').onclick=()=>{bar.hidden=true;sh.hidden=false;};sh.onclick=()=>{bar.hidden=false;sh.hidden=true;};
  $('fmSave').onclick=()=>F.exportVideo();$('fmHome').onclick=F.close;$('fmExpX').onclick=()=>{F.cancel=true;};
  addEventListener('keydown',e=>{if(!F.on||F.exporting)return;if(e.code==='Space'){e.preventDefault();F.playing?F.pause():F.play();}if(e.code==='KeyH'){bar.hidden=!bar.hidden;sh.hidden=!bar.hidden;}},true);ui();};
F.start=function(sel){const r=F.open(sel||'all');if(!r)return false;F.ui();$('fmSel').value=F.sel;F.play();return r;};

/* ---------- 영상 저장: 한 장씩 그려서 1920x1080, 1초에 30장 MP4로 ---------- */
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
    /* 그리는 크기를 영상 크기에 맞추고, 화면에는 줄여서 보여 준다 */
    renderer.setPixelRatio(1);const sc=Math.min(innerWidth/W,innerHeight/H);view.style.cssText=css+';position:fixed;left:0;top:0;width:'+W+'px;height:'+H+'px;transform-origin:0 0;transform:scale('+sc+')';
    window.requestAnimationFrame=cb=>{queue.push(cb);return 0;};let now=performance.now();const step=()=>{now+=1000/FPS;const q=queue.splice(0);q.forEach(cb=>{try{cb(now);}catch(e){}});};
    await new Promise(r=>realRAF(r));for(let i=0;i<4;i++){F.seek(0);step();}
    const n=Math.round((opt.dur||F.dur)*FPS),t0=performance.now();
    for(let i=0;i<n&&!F.cancel&&!err;i++){F.seek(i/FPS);step();const vf=new VideoFrame(view,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});enc.encode(vf,{keyFrame:i%60===0});vf.close();
      if(enc.encodeQueueSize>4||i%6===0){await new Promise(r=>setTimeout(r,0));while(enc.encodeQueueSize>6)await new Promise(r=>setTimeout(r,4));}
      if(opt.log&&i%150===0)console.log('FILM progress '+i+'/'+n+' '+Math.round((performance.now()-t0)/1000)+'s');if(ex&&i%10===0){$('fmExpP').value=i/n;const el=(performance.now()-t0)/1000,left=el/(i+1)*(n-i);$('fmExpS').textContent=Math.round(i/n*100)+'% 완료, 남은 시간 약 '+(left>90?Math.round(left/60)+'분':Math.round(left)+'초');}}
    if(err)throw err;if(!F.cancel){await enc.flush();mux.finalize();out=new Blob([mux.target.buffer],{type:'video/mp4'});}enc.close();
  }catch(e){console.log('FILM export error '+(e&&e.message));if(ex)alert('영상을 만들지 못했어요. 크롬이나 엣지 최신 버전에서 다시 해 보세요.');}
  window.requestAnimationFrame=realRAF;queue.splice(0).forEach(cb=>realRAF(cb));renderer.setPixelRatio(pr);view.style.cssText=css;F.exporting=false;if(ex)ex.hidden=true;
  if(out&&!opt.noSave)saveBlob(out,'화성바른초_비상대피로_'+F.who.replace(/\s/g,'')+'.mp4');F.seek(0);return out;};

/* 주소로 바로 열기: ?mode=film&sel=3-2반 (또는 g3, all) */
(function boot(){if(!window.SAFE||!SAFE.ready||typeof roomsFlat==='undefined'||!roomsFlat.length||!window.SchoolAvatars){setTimeout(boot,250);return;}
  const q=new URLSearchParams(location.search);F.boot=true;const bf=$('btnFilm');if(bf)bf.onclick=()=>F.start('all');if(q.get('mode')==='film'){const go=()=>{if($('loading')&&!$('loading').hidden){setTimeout(go,300);return;}F.start(q.get('sel')||'all');};setTimeout(go,600);}})();
})();
