/* 안전 체험의 배우기 메뉴: 소화기 사용법 배우기(EXT), 소방차 알아보기(TRK)
   본문의 P, EYE, WZ, scene, camera, teleport, setView, toast 와 safe.js 의 SAFE.enterWorld, SAFE.mkTex 를 쓴다.
   모형은 모두 여기서 상자와 원통으로 직접 만든다(바깥 그림이나 모형 파일을 쓰지 않는다).
   소화기 사용 순서와 어린이 안내 문구는 소방청, 행정안전부 어린이 안전 배움터의 안내를 따른다. */
(function(){'use strict';
const $=id=>document.getElementById(id),S=window.SAFE;if(!S)return;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const LN={mode:null};window.LEARN=LN;
const M=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
const box=(g,m,w,h,d,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;};
const cyl=(g,m,r,h,x,y,z,ax)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,18),m);o.position.set(x,y,z);if(ax==='x')o.rotation.z=Math.PI/2;if(ax==='z')o.rotation.x=Math.PI/2;g.add(o);return o;};
function textTex(txt,w,h,fg,bg,px){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h);}g.fillStyle=fg;g.font='900 '+px+'px "Noto Sans KR",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2+px*0.04);return new THREE.CanvasTexture(c);}

/* ---------- 화면 틀: 위 안내판, 오른쪽 아래 단추, 가운데 카드 ---------- */
function ui(){if($('lnHud'))return;const st=document.createElement('style');st.textContent=`
#lnHud{position:fixed;left:8px;right:8px;margin:0 auto;width:fit-content;max-width:min(640px,calc(100vw - 16px));top:calc(var(--st,12px) + var(--hit,44px) + 8px);z-index:6;background:var(--glass2,rgba(13,22,44,.8));color:#fff;border:1px solid var(--gline,rgba(255,255,255,.2));border-radius:14px;padding:8px 12px;font-family:var(--ui,sans-serif);font-size:14px;display:grid;gap:6px;box-shadow:0 6px 18px rgba(5,10,25,.25)}
#lnHud b{font-size:15px}#lnHud ol{display:flex;flex-wrap:wrap;gap:4px;list-style:none;margin:0;padding:0;font-size:12px;font-weight:700}
#lnHud li{border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:2px 9px;color:#b9c2d6}#lnHud li.on{background:var(--yellow,#f3c22f);color:#1f2a37;border-color:transparent}#lnHud li.ok{background:#12b76a;color:#fff;border-color:transparent}
#lnHud p{margin:0;line-height:1.4;font-weight:600}#lnHud .bar{height:8px;border-radius:99px;background:rgba(255,255,255,.2);overflow:hidden}#lnHud .bar i{display:block;height:100%;background:#12b76a;width:100%}
#lnHud .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
#lnHud button,#lnAct button,#lnCard button{font-family:var(--ui,sans-serif);font-weight:800;border-radius:999px;cursor:pointer;touch-action:manipulation}
#lnHud button{font-size:13px;min-height:36px;padding:4px 12px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.14);color:#fff}
#lnHud button[aria-pressed=true]{background:var(--yellow,#f3c22f);color:#1f2a37;border-color:transparent}
#lnAct{position:fixed;right:var(--sr,12px);bottom:var(--sb,14px);z-index:6;display:grid;gap:8px;justify-items:end}
#lnAct button{font-size:16px;min-height:56px;padding:10px 18px;background:#fff;color:#b42318;border:3px solid #f04438;box-shadow:0 4px 12px rgba(5,10,25,.3);touch-action:none;user-select:none;-webkit-user-select:none}
#lnAct button.hold{background:#f04438;color:#fff}
#lnCard{position:fixed;inset:0;z-index:50;display:grid;place-items:center;background:rgba(10,14,28,.5);padding:14px}
#lnCard[hidden],#lnHud[hidden],#lnHud [hidden],#lnAct[hidden],#lnAct [hidden]{display:none!important}
#lnCard>div{width:min(520px,100%);max-height:100%;overflow:auto;background:#fffdf7;color:#1e2a44;border-radius:18px;padding:18px;font-family:var(--ui,sans-serif);box-shadow:0 14px 40px rgba(0,0,0,.35)}
#lnCard h2{margin:0 0 8px;font-size:21px}#lnCard p{margin:6px 0;line-height:1.55;font-size:15px}#lnCard ol{margin:6px 0;padding-left:22px;line-height:1.7;font-weight:700}#lnCard small{color:#667085}
#lnCard .nav{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:12px}#lnCard button{font-size:16px;min-height:44px;padding:6px 18px;border:2px solid #1e2a44;background:#fff;color:#1e2a44}#lnCard button.primary{background:var(--yellow,#f3c22f);border-color:transparent}
#lnAim{position:fixed;left:50%;top:50%;width:26px;height:26px;margin:-13px;border:3px solid #fff;border-radius:50%;z-index:5;pointer-events:none;box-shadow:0 0 0 2px rgba(0,0,0,.35)}#lnAim.ok{border-color:#12b76a}#lnAim[hidden]{display:none}
.lnDot.open{z-index:4}
@media (max-height:480px) and (orientation:landscape){
body.lnOn #lnHud{top:var(--st,8px);left:132px;right:104px;padding:6px 10px;gap:4px;font-size:13px}
body.lnOn #lnHud>b{display:none}
body.lnTruck #lnHud{left:var(--sl,8px);right:auto;margin:0;max-width:218px}
body.lnTruck #lnHud>p:not(#lnMsg){display:none}
body.lnTruck #lnHud>b{display:block}
}
@media (max-width:520px){.lnDot:not(.open){width:30px;height:30px;margin:-15px;border-width:2px;font-size:14px}.lnDot:not(.open)::after{content:'';position:absolute;inset:-7px}}
.lnDot{position:fixed;left:0;top:0;z-index:5;width:40px;height:40px;margin:-20px;border-radius:50%;border:3px solid #fff;background:var(--yellow,#f3c22f);color:#1f2a37;font:900 18px/1 var(--ui,sans-serif);cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.4);padding:0}
.lnDot.open{width:auto;height:36px;margin:-18px -34px;padding:0 12px;border-radius:999px;font-size:14px;background:#fff}.lnDot.ok{background:#12b76a;color:#fff}.lnDot[hidden]{display:none}
body.lnOn :is(#actBox,#btnFind,#btnHome,#btnFloor,#floorBox,#mini,#near,#btnView2){display:none!important}
body.lnTruck :is(#joy,#info,#right){display:none!important}body.lnTruck #view{cursor:grab;touch-action:none}`;document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend','<div id="lnHud" hidden></div><div id="lnAct" hidden></div><div id="lnAim" hidden></div><div id="lnCard" hidden><div></div></div>');}
function card(html){$('lnCard').firstChild.innerHTML=html;$('lnCard').hidden=!html;if(html){const b=$('lnCard').querySelector('button.primary')||$('lnCard').querySelector('button');if(b)b.focus({preventScroll:true});}}
const home=()=>{location.href=location.pathname;};
function begin(mode){ui();LN.mode=mode;S.enterWorld();document.body.classList.add('lnOn');setView(0);hero.visible=false;if(camera.parent!==scene)scene.add(camera);}

/* ====================================================================
   소화기 사용법 배우기: 1인칭으로 소화기를 찾아 들고, 안전핀을 뽑고, 호스를 불 쪽으로 향하고, 손잡이를 쥐어 빗자루로 쓸듯이 뿌린다
   ==================================================================== */
const X={step:0,pin:false,hold:false,charge:1,fires:[],parts:[],t:0,msg:'',done:false};
const STEPS=['소화기 찾기','① 안전핀 뽑기','② 호스를 불 쪽으로','③ 손잡이 꽉 쥐기','④ 빗자루로 쓸듯이'];
const FX0=71,FY=2*FH,EXT=[61.4,66.95];
function mkExtinguisher(held){const g=new THREE.Group(),red=M(0xd92d20),dk=M(0x2b2f38),sv=M(0xc9ced6);
  cyl(g,red,0.075,0.36,0,0.2,0);const top=new THREE.Mesh(new THREE.SphereGeometry(0.075,16,10,0,Math.PI*2,0,Math.PI/2),red);top.position.y=0.38;g.add(top);
  cyl(g,sv,0.03,0.06,0,0.47,0);box(g,dk,0.03,0.02,0.2,0,0.5,-0.06);const lever=box(g,dk,0.03,0.02,0.22,0,0.545,-0.07);lever.rotation.x=0.22;
  cyl(g,M(0xffffff),0.028,0.012,0.05,0.47,0,'x');let noz;
  if(held){cyl(g,dk,0.016,0.26,-0.06,0.46,-0.16,'z');noz=new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.02,0.14,14),dk);noz.rotation.x=Math.PI/2;noz.position.set(-0.06,0.46,-0.36);g.add(noz);}
  else{const hose=cyl(g,dk,0.014,0.3,-0.085,0.33,0.02);hose.rotation.z=0.12;noz=cyl(g,dk,0.024,0.1,-0.1,0.2,0.06,'z');}
  const pin=new THREE.Mesh(new THREE.TorusGeometry(0.03,0.008,8,18),M(0xfdb022));pin.position.set(0.055,0.52,-0.02);pin.rotation.y=Math.PI/2;g.add(pin);
  const lab=new THREE.Mesh(new THREE.PlaneGeometry(0.11,0.1),new THREE.MeshBasicMaterial({map:textTex('소화기',128,112,'#d92d20','#ffffff',38)}));lab.position.set(0,0.22,0.0765);g.add(lab);
  g.userData={pin,lever,noz};return g;}
function extBuild(){const G=new THREE.Group();scene.add(G);X.G=G;
  /* 벽에 걸린 표지와 바닥의 소화기 */
  const prop=mkExtinguisher();prop.position.set(EXT[0],FY,WZ(EXT[1]));G.add(prop);X.prop=prop;
  const sm=new THREE.MeshBasicMaterial({map:textTex('소화기',256,128,'#ffffff','#d92d20',76)});cyl(G,M(0xd92d20),0.018,1.25,EXT[0]+0.16,FY+0.62,WZ(EXT[1]-0.12));
  [1,-1].forEach(s=>{const sign=new THREE.Mesh(new THREE.PlaneGeometry(0.46,0.24),sm);sign.position.set(EXT[0]+0.16+s*0.012,FY+1.36,WZ(EXT[1]-0.12));sign.rotation.y=-s*Math.PI/2;G.add(sign);});
  const mark=new THREE.Mesh(new THREE.ConeGeometry(0.1,0.22,4),new THREE.MeshBasicMaterial({color:0xfdb022}));mark.rotation.x=Math.PI;mark.position.set(EXT[0],FY+1.75,WZ(EXT[1]));G.add(mark);X.mark=mark;
  /* 불: 복도를 가로질러 세 군데(왼쪽, 가운데, 오른쪽). 휴지통에서 번진 작은 불 */
  const ft=S.mkTex('flame'),bin=M(0x475467);
  [66.9,67.6,68.3].forEach((z,i)=>{const sp=[];for(let k=0;k<2;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ft,transparent:true,depthWrite:false}));s.position.set(FX0+k*0.25,FY+0.55,WZ(z+(k?0.18:-0.12)));G.add(s);sp.push(s);}
    const b=cyl(G,bin,0.2,0.3,FX0+0.1,FY+0.15,WZ(z));X.fires.push({z,hp:1,sp,ph:i*2.1,b});});
  const L=new THREE.PointLight(0xff7a2a,1.2,12);L.position.set(FX0-0.5,FY+1.2,WZ(67.6));G.add(L);X.light=L;
  /* 손에 든 소화기(카메라에 붙인다) */
  const held=mkExtinguisher(true);held.scale.setScalar(1.2);held.position.set(0.34,-0.74,-0.66);held.rotation.set(0.06,0.18,0);held.visible=false;camera.add(held);X.held=held;
  /* 뿜어 나오는 가루 */
  const pc=document.createElement('canvas');pc.width=pc.height=64;const pg=pc.getContext('2d'),gr=pg.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.5,'rgba(255,255,255,0.7)');gr.addColorStop(1,'rgba(255,255,255,0)');pg.fillStyle=gr;pg.fillRect(0,0,64,64);const pt=new THREE.CanvasTexture(pc);for(let i=0;i<40;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:pt,color:0xffffff,transparent:true,depthWrite:false,opacity:0}));s.visible=false;G.add(s);X.parts.push({s,life:0,p:[0,0,0],v:[0,0,0]});}}
function extHud(){const h=$('lnHud');let ol='';STEPS.forEach((t,i)=>{ol+='<li class="'+(i<X.step?'ok':i===X.step?'on':'')+'">'+t+'</li>';});
  h.innerHTML='<b>소화기 사용법 배우기</b><ol>'+ol+'</ol><p id="lnMsg"></p><div class="bar" id="lnBar" '+(X.step>=3?'':'hidden')+'><i></i></div><div class="row"><button type="button" id="lnQuit">그만하기</button></div>';h.hidden=false;$('lnQuit').onclick=home;X.msg='';}
function extAct(){const a=$('lnAct');a.innerHTML='<button type="button" id="lnPick" hidden>소화기 들기</button><button type="button" id="lnPin" hidden>안전핀 뽑기</button><button type="button" id="lnSq" hidden>손잡이 쥐기<br><small>누르고 있어요</small></button>';a.hidden=false;
  $('lnPick').onclick=extPick;$('lnPin').onclick=extPin;const sq=$('lnSq'),on=e=>{e.preventDefault();X.hold=true;sq.classList.add('hold');},off=()=>{X.hold=false;sq.classList.remove('hold');};
  sq.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(t=>sq.addEventListener(t,off));}
function say(t){if(X.msg===t)return;X.msg=t;const m=$('lnMsg');if(m)m.textContent=t;}
function extPick(){if(X.step!==0)return;X.step=1;X.prop.visible=false;X.mark.visible=false;X.held.visible=true;extHud();toast('소화기를 들었어요. 불이 난 쪽으로 가요');}
function extPin(){if(X.step!==1)return;X.pin=true;X.pinT=0;X.step=2;extHud();toast('안전핀을 뽑았어요');}
function extStart(){begin('ext');extBuild();teleport(56.5,67.6,2,-Math.PI/2);X.step=0;X.t=0;extHud();extAct();$('lnAim').hidden=false;
  card('<h2>소화기 사용법 배우기</h2><p><b>어린이는 실제로 불이 나면 소화기를 쓰지 않아요.</b> "불이야!" 하고 크게 외치고, 안전한 곳으로 대피하는 것이 먼저예요.</p><p>여기서는 소화기를 어떻게 쓰는지 미리 알아 두는 연습을 해요. 복도 끝 휴지통에 작은 불이 났어요.</p><ol><li>안전핀을 뽑아요</li><li>나갈 문을 등지고 서서 호스를 불 쪽으로 향해요</li><li>손잡이를 힘껏 움켜쥐어요</li><li>빗자루로 쓸듯이 골고루 뿌려요</li></ol><small>소방청, 행정안전부 어린이 안전 배움터의 소화기 사용법을 따랐어요.</small><div class="nav"><button type="button" id="lnHome">처음으로</button><button type="button" class="primary" id="lnGo">시작하기</button></div>');
  $('lnGo').onclick=()=>card('');$('lnHome').onclick=home;requestAnimationFrame(extTick);}
function extDone(ok){X.done=true;X.hold=false;$('lnAct').hidden=true;$('lnAim').hidden=true;
  card(ok?'<h2>불을 껐어요!</h2><p>소화기 사용 순서를 다시 떠올려 볼까요?</p><ol><li>안전핀을 뽑아요</li><li>나갈 문을 등지고 서서 호스를 불 쪽으로 향해요</li><li>손잡이를 힘껏 움켜쥐어요</li><li>빗자루로 쓸듯이 골고루 뿌려요</li></ol><p><b>기억해요.</b> 어린이는 실제로 불이 나면 소화기를 쓰지 말고 대피해요. 어른도 불이 커지거나 연기가 많으면 바로 대피하고 119에 신고해요.</p><div class="nav"><button type="button" id="lnHome">처음으로</button><button type="button" class="primary" id="lnAgain">다시 해 보기</button></div>'
    :'<h2>소화기가 다 떨어졌어요</h2><p>소화기는 십여 초만 뿜어져 나와요. 불의 아래쪽을 향해, 왼쪽과 오른쪽으로 쓸듯이 골고루 뿌려야 해요.</p><p>실제로 이렇게 불이 꺼지지 않으면 바로 대피해야 해요.</p><div class="nav"><button type="button" id="lnHome">처음으로</button><button type="button" class="primary" id="lnAgain">다시 해 보기</button></div>');
  $('lnHome').onclick=home;$('lnAgain').onclick=()=>{location.href=location.pathname+'?mode=ext';};}
let exLast=0;
function extTick(now){if(LN.mode!=='ext')return;requestAnimationFrame(extTick);const dt=Math.min(0.05,(now-exLast)/1000||0);exLast=now;X.t+=dt;if(X.done)return;
  X.mark.position.y=FY+1.75+Math.sin(X.t*4)*0.06;X.mark.rotation.y=X.t*2;
  const dExt=Math.hypot(P.x-EXT[0],P.z-EXT[1]),dist=FX0-P.x,alive=X.fires.filter(f=>f.hp>0);
  $('lnPick').hidden=!(X.step===0&&dExt<2.2);$('lnPin').hidden=X.step!==1;$('lnSq').hidden=X.step<2;
  /* 겨눔: 어느 불을 보고 있는지, 높이가 불의 아래쪽을 향하는지 */
  let hit=null,bd=0.16;alive.forEach(f=>{const yw=Math.atan2(-(FX0-P.x),-(f.z-P.z)),d=Math.abs(wrap(P.yaw-yw));if(d<bd){bd=d;hit=f;}});
  const want=Math.atan2(0.3-EYE,Math.max(0.5,dist)),low=P.pitch<want+0.24&&P.pitch>want-0.42,near=dist<=4.6,far=dist<1.5,aimed=!!hit&&low&&near&&!far&&P.f===2;
  $('lnAim').classList.toggle('ok',X.step>=2&&aimed);
  if(X.step===0)say(dExt<2.2?'"소화기 들기"를 눌러요':'먼저 소화기를 찾아요. 복도 벽의 빨간 "소화기" 표지 아래에 있어요');
  else if(X.step===1)say('"안전핀 뽑기"를 눌러 손잡이의 노란 안전핀을 뽑아요');
  else if(!near)say('불 쪽으로 조금 더 가까이 가요. 소화기는 3~4m쯤 떨어진 곳에서 뿌려요');
  else if(far)say('너무 가까워요. 조금 뒤로 물러나요');
  else if(!hit)say('화면을 끌어 가운데 동그라미가 불을 향하게 해요');
  else if(!low)say('불꽃이 아니라 불의 아래쪽을 향해요');
  else if(X.step===2){say('잘 겨눴어요. 이제 "손잡이 쥐기"를 꾹 누르고 있어요');}
  else say(alive.length>1?'좋아요! 빗자루로 쓸듯이 옆의 불에도 골고루 뿌려요':'조금만 더! 남은 불을 향해 뿌려요');
  if(X.step===2&&aimed&&X.hold){X.step=3;extHud();}
  /* 안전핀이 빠지는 모습 */
  X.held.position.x=clamp(0.25*camera.aspect,0.1,0.34);
  const hp=X.held.userData;if(X.pin&&hp.pin.visible){X.pinT+=dt;hp.pin.position.x+=dt*0.9;hp.pin.position.y-=dt*X.pinT*2.4;if(X.pinT>0.7)hp.pin.visible=false;}
  hp.lever.rotation.x=X.hold&&X.pin?0.05:0.22;
  /* 뿌리기 */
  const spray=X.hold&&X.pin&&X.charge>0&&X.step>=2;
  if(X.hold&&!X.pin&&X.step>=1&&X.t-(X.warn||-9)>2.5){X.warn=X.t;toast('안전핀을 먼저 뽑아야 해요');}
  if(spray){X.charge=Math.max(0,X.charge-dt/13);const fw=[-Math.sin(P.yaw)*Math.cos(P.pitch),Math.sin(P.pitch),-Math.cos(P.yaw)*Math.cos(P.pitch)],rt=[Math.cos(P.yaw),0,-Math.sin(P.yaw)];
    for(let k=0;k<2;k++){const q=X.parts.find(o=>o.life<=0);if(!q)break;q.life=0.62;q.p=[P.x+fw[0]*0.7+rt[0]*0.22,P.y+EYE-0.34,P.z+fw[2]*0.7+rt[2]*0.22];const j=()=>(Math.random()-0.5)*0.9;q.v=[fw[0]*7.5+j(),fw[1]*7.5+0.9+j()*0.5,fw[2]*7.5+j()];q.s.visible=true;}
    if(aimed&&hit){hit.hp=Math.max(0,hit.hp-dt*0.62);if(X.step===3&&X.fires.some(f=>f.hp<=0))X.step=4,extHud();}}
  X.parts.forEach(q=>{if(q.life<=0)return;q.life-=dt;for(let i=0;i<3;i++)q.p[i]+=q.v[i]*dt;q.v[1]-=dt*3;const u=1-q.life/0.62;q.s.position.set(q.p[0],q.p[1],WZ(q.p[2]));q.s.scale.setScalar(0.25+u*1.3);q.s.material.opacity=0.75*(1-u);if(q.life<=0)q.s.visible=false;});
  /* 불: 꺼진 불은 그대로, 남은 불은 뿌리지 않으면 아주 조금씩 되살아난다 */
  X.fires.forEach(f=>{if(f.hp>0&&f.hp<1&&!(spray&&hit===f))f.hp=Math.min(1,f.hp+dt*0.05);f.sp.forEach((s,k)=>{const a=f.hp*(0.9+0.2*Math.sin(now*0.011+f.ph+k));s.visible=f.hp>0.02;s.scale.set(a*1.0,a*1.5,1);s.position.y=FY+0.3+a*0.55;});});
  X.light.intensity=alive.length?0.5+alive.length*0.3+0.2*Math.sin(now*0.017):0;
  const bar=$('lnBar');if(bar&&!bar.hidden)bar.firstChild.style.width=(X.charge*100).toFixed(0)+'%';
  if(!alive.length)extDone(true);else if(X.charge<=0&&!X.parts.some(q=>q.life>0))extDone(false);}
addEventListener('keydown',e=>{if(LN.mode!=='ext'||e.repeat||!$('lnCard').hidden)return;if(e.code==='Enter'){if(X.step===0&&!$('lnPick').hidden)extPick();else if(X.step===1)extPin();}if(e.code==='KeyF'){X.hold=true;}});
addEventListener('keyup',e=>{if(e.code==='KeyF')X.hold=false;});

/* ====================================================================
   소방차 알아보기: 운동장에 온 펌프차를 돌려 보며 옆 칸을 열고 장비를 눌러 설명을 본다
   ==================================================================== */
const ITEMS={
 hose:['소방호스','물을 불이 난 곳까지 보내는 길고 튼튼한 관이에요. 굵은 것과 가는 것이 있고, 여러 개를 이어서 길게 만들어요.'],
 nozzle:['관창(노즐)','호스 끝에 끼우는 물뿌리개예요. 물줄기를 곧게 멀리 쏘거나 넓게 퍼지게 바꿀 수 있어요.'],
 axe:['도끼와 지렛대','잠긴 문이나 창을 열고 들어가 사람을 구할 때 써요.'],
 reel:['호스 릴','호스를 둥글게 감아 둔 장치예요. 잡아당기면 바로 풀려서 빨리 물을 뿌릴 수 있어요.'],
 scba:['공기호흡기','연기 속에서도 숨 쉴 수 있게 깨끗한 공기를 담은 통이에요. 등에 메고 얼굴에 마스크를 써요.'],
 suit:['방화복과 헬멧','뜨거운 열과 떨어지는 물건으로부터 소방관의 몸과 머리를 지켜 줘요.'],
 gen:['발전기와 조명','전기를 만들어 밤이나 어두운 곳을 환하게 밝혀요.'],
 rescue:['구조 장비','찌그러진 문을 벌리거나 쇠를 잘라서 갇힌 사람을 구해요. 힘이 아주 센 기계예요.'],
 suction:['흡수관','소화전이나 강, 저수지의 물을 소방차로 빨아들이는 굵은 관이에요.'],
 key:['소화전 여는 도구','길가에 있는 소화전의 뚜껑과 밸브를 여는 도구예요. 소방차의 물이 모자라면 소화전에서 물을 받아요.'],
 pump:['펌프 조작판','물을 세게 밀어 내는 펌프를 움직이는 곳이에요. 계기판을 보면서 물의 세기를 맞춰요.'],
 ladder:['사다리','높은 곳에 올라가거나 창문으로 사람을 구할 때 써요.'],
 cannon:['방수포','차 위에서 많은 물을 멀리 쏘는 물대포예요.'],
 tank:['물탱크','차 안에 물을 싣고 다녀요. 그래서 도착하자마자 물을 뿌릴 수 있어요.'],
 siren:['경광등과 사이렌','"소방차가 지나가요, 길을 비켜 주세요" 하고 알리는 불빛과 소리예요. 소리가 들리면 길을 비켜 줘요.']};
const fitD=()=>clamp(6.2/camera.aspect,6.2,13.5);
const T={yaw:0.55,pitch:0.22,d:13,dTo:13,t:[30,1.5,95],bays:[],dots:[],found:new Set(),last:0};
function truckBuild(){const G=new THREE.Group();G.position.set(T.t[0],0,WZ(T.t[2]));scene.add(G);T.G=G;
  const red=M(0xd92d20),dk=M(0x23272f),sv=M(0xc9ced6),wh=M(0xf4f4f0),gl=M(0x26374d),yl=M(0xfdb022),cream=M(0xf1e3c3),bk=M(0x15181d),or=M(0xf79009),inner=M(0x565d6a);
  box(G,dk,7.8,0.3,2.1,0,0.72,0);[[2.75,1.12],[2.75,-1.12],[-2.1,1.12],[-2.1,-1.12]].forEach(q=>{cyl(G,bk,0.52,0.34,q[0],0.52,q[1],'z');cyl(G,sv,0.24,0.36,q[0],0.52,q[1],'z');});
  /* 운전석 */
  box(G,red,2.0,1.95,2.4,2.9,1.86,0);box(G,gl,0.06,0.85,2.1,3.92,2.2,0);[1.21,-1.21].forEach(z=>{box(G,gl,1.0,0.7,0.04,3.1,2.3,z);box(G,wh,2.0,0.22,0.04,2.9,1.35,z);
    const t=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.42),new THREE.MeshBasicMaterial({map:textTex('119',256,120,'#ffffff','#d92d20',96)}));t.position.set(2.75,1.72,z+(z>0?0.03:-0.03));if(z<0)t.rotation.y=Math.PI;G.add(t);});
  box(G,sv,0.25,0.3,2.4,3.95,0.85,0);box(G,M(0x2f6fed),1.2,0.16,0.3,2.9,2.93,0.5);box(G,red,1.2,0.16,0.3,2.9,2.93,-0.5);box(G,sv,1.3,0.06,1.5,2.9,2.86,0);
  /* 짐칸: 가운데 몸통과 지붕, 양옆으로 세 칸씩 */
  box(G,inner,5.3,2.1,1.5,-1.0,1.95,0);box(G,red,5.4,0.14,2.4,-1.0,3.03,0);box(G,red,5.4,0.3,2.4,-1.0,0.98,0);box(G,red,0.12,2.1,2.4,-3.64,1.95,0);box(G,red,0.12,2.1,2.4,1.62,1.95,0);
  [-1.9,-0.15].forEach(x=>box(G,red,0.1,1.9,2.4,x,2.0,0));
  const bayX=[-2.77,-1.02,0.73],bw=1.6,bh=1.75;
  [1,-1].forEach(sd=>bayX.forEach((x,i)=>{const sh=box(G,sv,bw,bh,0.05,x,2.02,sd*1.19);const slat=new THREE.Group();for(let k=0;k<7;k++)box(slat,M(0xaab1bb),bw,0.03,0.06,0,-bh/2+0.2+k*0.24,0);sh.add(slat);
    const items=new THREE.Group();items.position.set(x,1.15,sd*0.78);items.visible=false;G.add(items);T.bays.push({sh,items,k:0,open:false,x,sd,i});}));
  const bay=(sd,i)=>T.bays.find(b=>b.sd===sd&&b.i===i).items;
  /* 왼쪽(+z) 1: 소방호스, 2: 관창과 도끼, 3: 호스 릴 */
  let g=bay(1,0);for(let k=0;k<4;k++){cyl(g,cream,0.26,0.1,-0.5+k*0.33,0.3,0.1,'z');cyl(g,red,0.05,0.12,-0.5+k*0.33,0.3,0.1,'z');}for(let k=0;k<3;k++)cyl(g,M(0xe8d28f),0.2,0.09,-0.4+k*0.38,1.05,0.1,'z');box(g,sv,1.5,0.04,0.7,0,0.72,0);
  g=bay(1,1);box(g,sv,1.5,0.04,0.7,0,0.72,0);[-0.4,0,0.4].forEach(x=>{cyl(g,sv,0.045,0.34,x,0.95,0.12);cyl(g,red,0.06,0.12,x,1.14,0.12);});box(g,M(0x8a5a2b),0.05,0.75,0.05,-0.45,0.36,0.22).rotation.z=0.2;box(g,sv,0.2,0.14,0.04,-0.52,0.66,0.22);box(g,bk,0.04,0.7,0.04,0.3,0.36,0.22).rotation.z=-0.15;
  g=bay(1,2);cyl(g,red,0.52,0.36,0,0.62,0,'z');cyl(g,bk,0.42,0.4,0,0.62,0,'z');cyl(g,sv,0.1,0.44,0,0.62,0,'z');box(g,sv,1.4,0.05,0.6,0,0.05,0);
  /* 오른쪽(-z) 1: 공기호흡기와 방화복, 2: 발전기와 구조 장비, 3: 흡수관과 소화전 도구 */
  g=bay(-1,0);[-0.45,-0.1].forEach(x=>{cyl(g,yl,0.1,0.55,x,0.95,-0.1);box(g,bk,0.26,0.5,0.06,x,0.9,0.02);});box(g,M(0xd6c08a),0.55,0.3,0.4,0.4,0.2,-0.1);box(g,M(0xe5e7eb),0.56,0.04,0.41,0.4,0.24,-0.1);const hm=new THREE.Mesh(new THREE.SphereGeometry(0.17,16,10,0,Math.PI*2,0,Math.PI/2),yl);hm.position.set(0.4,0.75,-0.1);g.add(hm);box(g,sv,1.5,0.04,0.7,0,0.7,0);
  g=bay(-1,1);box(g,yl,0.7,0.5,0.5,-0.35,0.3,-0.05);box(g,bk,0.5,0.3,0.4,-0.35,0.3,-0.05);cyl(g,sv,0.12,0.1,-0.35,0.95,-0.12,'z');cyl(g,yl,0.03,0.3,-0.35,0.78,-0.05);box(g,or,0.6,0.14,0.14,0.4,0.2,-0.1);box(g,dk,0.22,0.05,0.3,0.74,0.2,-0.1);box(g,or,0.5,0.12,0.12,0.4,0.95,-0.1);box(g,sv,1.5,0.04,0.7,0,0.7,0);
  g=bay(-1,2);[0.25,0.6].forEach(y=>{cyl(g,bk,0.13,1.4,0,y,-0.05,'x');cyl(g,sv,0.15,0.08,0.68,y,-0.05,'x');});box(g,sv,0.04,0.6,0.04,-0.3,1.15,-0.1);box(g,sv,0.34,0.04,0.04,-0.3,1.44,-0.1);box(g,sv,1.5,0.04,0.7,0,0.9,0);
  /* 뒤: 펌프 조작판 / 지붕: 사다리, 방수포 */
  box(G,sv,0.05,1.5,1.8,-3.72,2.0,0);[[2.35,0.5],[2.35,0],[2.35,-0.5],[1.85,0.3],[1.85,-0.3]].forEach(q=>cyl(G,wh,0.14,0.04,-3.76,q[0],q[1],'x'));[[1.4,0.55],[1.4,0],[1.4,-0.55]].forEach((q,i)=>cyl(G,i===1?yl:red,0.12,0.14,-3.8,q[0],q[1],'x'));
  [0.45,0.85].forEach(z=>box(G,sv,4.6,0.06,0.06,-1.2,3.2,z));for(let k=0;k<10;k++)box(G,sv,0.05,0.05,0.4,-3.3+k*0.47,3.2,0.65);
  cyl(G,dk,0.16,0.3,0.6,3.25,-0.55);const cn=cyl(G,sv,0.07,0.9,0.95,3.5,-0.55,'x');cn.rotation.z=Math.PI/2-0.25;
  /* 누르는 점: [이름표, 차 기준 자리, 보이는 쪽(바깥 방향), 속한 칸] */
  const D=(id,p,n,b)=>T.dots.push({id,p:new THREE.Vector3(p[0],p[1],p[2]),n:new THREE.Vector3(n[0],n[1],n[2]),bay:b});
  D('hose',[-2.77,1.55,1.22],[0,0,1],T.bays.find(b=>b.sd===1&&b.i===0));D('nozzle',[-0.8,2.2,1.22],[0,0,1],T.bays.find(b=>b.sd===1&&b.i===1));D('axe',[-1.45,1.55,1.22],[0,0,1],T.bays.find(b=>b.sd===1&&b.i===1));D('reel',[0.73,1.8,1.22],[0,0,1],T.bays.find(b=>b.sd===1&&b.i===2));
  D('scba',[-3.05,2.1,-1.22],[0,0,-1],T.bays.find(b=>b.sd===-1&&b.i===0));D('suit',[-2.35,1.6,-1.22],[0,0,-1],T.bays.find(b=>b.sd===-1&&b.i===0));D('gen',[-1.4,1.5,-1.22],[0,0,-1],T.bays.find(b=>b.sd===-1&&b.i===1));D('rescue',[-0.6,2.1,-1.22],[0,0,-1],T.bays.find(b=>b.sd===-1&&b.i===1));
  D('suction',[0.73,1.6,-1.22],[0,0,-1],T.bays.find(b=>b.sd===-1&&b.i===2));D('key',[0.43,2.45,-1.22],[0,0,-1],T.bays.find(b=>b.sd===-1&&b.i===2));
  D('pump',[-3.8,2.0,0],[-1,0,0]);D('ladder',[-1.6,3.3,0.65],[0,1,0]);D('cannon',[0.75,3.5,-0.55],[0,1,0]);D('tank',[-1.0,3.15,-0.1],[0,1,0]);D('siren',[2.9,3.05,0],[0,1,0]);
  T.bays.forEach(b=>T.dots.push({bayBtn:b,p:new THREE.Vector3(b.x,0.86,b.sd*1.24),n:new THREE.Vector3(0,0,b.sd)}));
  T.dots.forEach(d=>{const e=document.createElement('button');e.type='button';e.className='lnDot'+(d.bayBtn?' open':'');e.hidden=true;if(d.bayBtn){e.textContent='열기';e.onclick=()=>{d.bayBtn.open=!d.bayBtn.open;};}else{e.textContent='?';e.setAttribute('aria-label',ITEMS[d.id][0]);e.onclick=()=>truckShow(d);}document.body.appendChild(e);d.e=e;});}
function truckHud(){const h=$('lnHud');h.innerHTML='<b>소방차 알아보기</b><p>"열기"로 칸을 열고 노란 물음표를 눌러요. 끌면 돌아가요.</p><p id="lnMsg">찾은 장비 '+T.found.size+' / '+Object.keys(ITEMS).length+'</p><div class="row"><button type="button" data-v="0.55">왼쪽</button><button type="button" data-v="3.7">오른쪽</button><button type="button" data-v="-1.57">뒤</button><button type="button" data-v="top">위</button><button type="button" id="lnAll">모두 열기</button><button type="button" id="lnQuit">그만하기</button></div>';h.hidden=false;
  h.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{if(b.dataset.v==='top'){T.pitch=1.15;}else{T.yaw=+b.dataset.v;T.pitch=0.22;}});$('lnQuit').onclick=home;$('lnAll').onclick=()=>{const on=T.bays.some(b=>!b.open);T.bays.forEach(b=>b.open=on);};}
function truckShow(d){T.found.add(d.id);d.e.classList.add('ok');d.e.textContent='✓';const it=ITEMS[d.id];$('lnMsg').textContent='찾은 장비 '+T.found.size+' / '+Object.keys(ITEMS).length;
  card('<h2>'+it[0]+'</h2><p>'+it[1]+'</p>'+(T.found.size===Object.keys(ITEMS).length?'<p><b>장비를 모두 찾았어요! 소방차 박사예요.</b></p>':'')+'<div class="nav"><button type="button" class="primary" id="lnOk">알겠어요</button></div>');$('lnOk').onclick=()=>card('');}
const PC=new THREE.PerspectiveCamera(),v3=new THREE.Vector3(),v4=new THREE.Vector3();
function truckTick(now){if(LN.mode!=='truck')return;requestAnimationFrame(truckTick);const dt=Math.min(0.05,(now-T.last)/1000||0);T.last=now;T.d+=(T.dTo-T.d)*Math.min(1,dt*8);
  const cp=Math.cos(T.pitch),p=[T.t[0]+T.d*Math.sin(T.yaw)*cp,T.t[1]+T.d*Math.sin(T.pitch),T.t[2]+T.d*Math.cos(T.yaw)*cp];const sh=(innerHeight<=480&&innerWidth>innerHeight)?T.d*0.2:0;p[0]-=Math.cos(T.yaw)*sh;p[2]+=Math.sin(T.yaw)*sh;const lk=[T.t[0]-Math.cos(T.yaw)*sh,T.t[1]+T.d*0.07*Math.min(1,camera.aspect),T.t[2]+Math.sin(T.yaw)*sh];window.__cam={p,l:lk,near:0.3};P.x=30;P.z=118;P.f=0;P.y=0;hero.visible=false;
  T.bays.forEach(b=>{b.k+=((b.open?1:0)-b.k)*Math.min(1,dt*6);b.sh.scale.y=1-0.9*b.k;b.sh.position.y=2.02+1.75*0.45*b.k;b.items.visible=b.k>0.05;});
  if($('lnAll'))$('lnAll').textContent=T.bays.some(b=>!b.open)?'모두 열기':'모두 닫기';
  /* 누르는 점을 화면 자리에 놓는다. 본문이 그릴 때 쓰는 카메라(앞뒤 방향을 눌러 놓은 좌표)를 똑같이 만들어 계산한다 */
  const dx=lk[0]-p[0],dy=lk[1]-p[1],dz=lk[2]-p[2],l=Math.hypot(dx,dy,dz);PC.fov=camera.fov;PC.aspect=camera.aspect;PC.near=0.3;PC.far=700;PC.updateProjectionMatrix();
  PC.position.set(p[0],p[1],WZ(p[2]));PC.lookAt(p[0]+dx/l*6,p[1]+dy/l*6,WZ(p[2]+dz/l*6));PC.updateMatrixWorld();PC.matrixWorldInverse.copy(PC.matrixWorld).invert();
  const modal=!$('lnCard').hidden,W=innerWidth,H=innerHeight;T.G.updateMatrixWorld();
  T.dots.forEach(d=>{v3.copy(d.p).applyMatrix4(T.G.matrixWorld);v4.copy(PC.position).sub(v3);const facing=v4.dot(d.n)>0.5;let show=!modal&&facing;
    if(d.bay)show=show&&d.bay.k>0.8;if(d.bayBtn){d.e.textContent=d.bayBtn.open?'닫기':'열기';}
    if(show){v3.project(PC);show=v3.z<1&&Math.abs(v3.x)<0.98&&Math.abs(v3.y)<0.96;if(show)d.e.style.transform='translate('+((v3.x+1)/2*W).toFixed(1)+'px,'+((1-v3.y)/2*H).toFixed(1)+'px)';}
    d.e.hidden=!show;});}
function truckStart(){begin('truck');document.body.classList.add('lnTruck');truckBuild();teleport(30,118,0,0);truckHud();T.d=T.dTo=fitD();
  const v=$('view'),pts=new Map();let pd=0;const zoom=k=>{T.dTo=clamp(T.dTo*k,3.6,22);};
  v.addEventListener('pointerdown',e=>pts.set(e.pointerId,[e.clientX,e.clientY]));
  v.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const q=pts.get(e.pointerId),dx=e.clientX-q[0],dy=e.clientY-q[1];pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===1){T.yaw-=dx*0.008;T.pitch=clamp(T.pitch+dy*0.005,0.04,1.3);}else if(pts.size===2){const a=[...pts.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pd)zoom(pd/d);pd=d;}});
  const up=e=>{pts.delete(e.pointerId);pd=0;};v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);v.addEventListener('wheel',e=>zoom(e.deltaY>0?1.1:1/1.1),{passive:true});
  addEventListener('keydown',e=>{if(e.code==='ArrowLeft')T.yaw+=0.15;if(e.code==='ArrowRight')T.yaw-=0.15;if(e.code==='ArrowUp')T.pitch=clamp(T.pitch+0.08,0.04,1.3);if(e.code==='ArrowDown')T.pitch=clamp(T.pitch-0.08,0.04,1.3);if(e.code==='Escape')card('');});
  card('<h2>소방차 알아보기</h2><p>운동장에 소방차(펌프차)가 왔어요. 펌프차는 물을 싣고 가장 먼저 달려와 불을 끄는 차예요.</p><p>차를 이리저리 돌려 보면서 옆 칸의 문을 열고, 어떤 장비가 들어 있는지 찾아보세요. 모두 '+Object.keys(ITEMS).length+'가지예요.</p><small>차와 장비는 알아보기 쉽게 단순하게 만든 모형이에요. 실제 소방차는 소방서마다 싣는 장비가 조금씩 달라요.</small><div class="nav"><button type="button" id="lnHome">처음으로</button><button type="button" class="primary" id="lnGo">살펴보기</button></div>');
  $('lnGo').onclick=()=>card('');$('lnHome').onclick=home;requestAnimationFrame(truckTick);}

LN.ext=extStart;LN.truck=truckStart;LN.X=X;LN.T=T;
const be=$('btnExt'),bt=$('btnTruck');if(be)be.onclick=extStart;if(bt)bt.onclick=truckStart;
const q=new URLSearchParams(location.search).get('mode');if(q==='ext'||q==='truck'){const go=()=>{if(($('loading')&&!$('loading').hidden)||!S.ready||!window.SchoolAvatars){setTimeout(go,300);return;}(q==='ext'?extStart:truckStart)();};setTimeout(go,700);}
})();
