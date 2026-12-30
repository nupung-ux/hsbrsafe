# hsbrmap(3D 학교 탐방) -> hsbrsafe(안전 체험) 조립. 학교 탐방이 바뀌면 다시 돌리면 된다.
import re,shutil,os,sys
SRC=os.environ.get('SAFE_SRC','/home/claude/hsbrmap');DST='/home/claude/hsbrsafe';HERE='/home/claude/fire';VER='2.11'
LVER=VER
for n in ['bgm.mp3','rooms.js','rooms-aidream.js','logo.png','trees.js','flowers.js','school-gfx.js','school-gfx-assets.js','gfx-forest.webp','classroom-door.js','CREDITS-GFX.md']:
    shutil.copy(os.path.join(SRC,n),os.path.join(DST,n))
if os.path.isdir(os.path.join(DST,'photos')): shutil.rmtree(os.path.join(DST,'photos'))
shutil.copytree(os.path.join(SRC,'photos'),os.path.join(DST,'photos'))
s=open(os.path.join(SRC,'index.html'),encoding='utf-8').read()
base=re.search(r'버전 ([0-9.]+)',s).group(1)
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
rep('<title>화성바른초 3D 학교 탐방</title>','<title>화성바른초 안전 체험</title>')
rep('<div><b>화성바른초등학교</b><span>3D 학교 탐방</span></div>','<div><b>화성바른초등학교</b><span>안전 체험</span></div>')
rep('<h1>화성바른초<br><em>3D 탐방</em></h1>','<h1>화성바른초 <em>안전 체험</em></h1>')
rep('<p class="lead">정문과 후문에서 교실, 방과후 교실, 돌봄교실까지 <br>가는 길을 미리 걸어 보세요.</p>','<p class="lead">재난이 일어나면 어떻게 대피해야 할까요? <br>우리 학교에서 미리 연습해 보세요.</p>')
# 1.7 첫 화면: 학교 탐방과 다르게. 뒤에서 이야기 영상(intro.js)이 흐르고, 위에는 이야기 단계와 한 줄 설명, 아래에는 제목과 시작 단추
rep('<div id="start" class="panel land"><div class="sheet">','<div id="start" class="panel land"><div id="introFx" aria-hidden="true"></div><div class="sheet">')
rep('<div id="landNow"><i></i>지금 보이는 곳 <b id="landPlace">정문</b></div>','<div id="landNow" hidden><b id="landPlace"></b></div><ol id="landStory" aria-hidden="true"><li>평소</li><li>경보</li><li>낮은 자세로</li><li>계단으로</li><li>운동장</li></ol><p id="landCap" aria-hidden="true"></p>')
rep('id="btnEnter" data-go="1">입장하기 <span','id="btnEnter" data-go="1">체험 시작하기 <span')
rep('</style>','''
/* ===== 안전 체험 첫 화면(1.7) ===== */
#introFx{position:absolute;inset:0;pointer-events:none;z-index:0}
#introFx::before{content:'';position:absolute;inset:0;background:#0b1328;opacity:var(--fd,0)}
#introFx::after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 130px 34px rgba(230,50,30,.6);opacity:0}
#start.alarm #introFx::after{animation:introAlarm .9s ease-in-out infinite}
@keyframes introAlarm{0%,100%{opacity:.15}50%{opacity:.9}}
#start.land .sheet{position:relative;z-index:1}
body.introOn #start.land{background:linear-gradient(0deg,rgba(11,19,40,.93) 0%,rgba(11,19,40,.62) 24%,rgba(11,19,40,0) 50%),linear-gradient(180deg,rgba(11,19,40,.5) 0%,rgba(11,19,40,0) 20%)}
#start.land h1{font-size:clamp(32px,4.6vw,62px)}
#start.land .chips,#start.land .chips.mo{display:none!important}
#landStory{position:absolute;top:clamp(18px,3vw,36px);right:clamp(20px,3.4vw,44px);display:flex;gap:6px;list-style:none;margin:0;padding:0;font-size:13px;font-weight:700}
#landStory li{background:rgba(11,19,40,.62);border:1px solid rgba(255,255,255,.22);color:#aeb8cf;border-radius:999px;padding:5px 12px;white-space:nowrap}
#landStory li.done{color:#eef1f8}
#landStory li.on{background:var(--yellow);border-color:transparent;color:#1f2a37}
#start.alarm #landStory li.on{background:#e5432e;color:#fff}
#landCap{position:absolute;top:clamp(62px,7.4vw,92px);right:clamp(20px,3.4vw,44px);max-width:min(600px,62vw);margin:0;background:rgba(11,19,40,.74);border-radius:12px;padding:8px 16px;font-weight:800;font-size:clamp(15px,1.7vw,22px);line-height:1.35;color:#fff;text-align:right}
#landCap:empty{display:none}
@media (max-width:760px){
  #landStory{top:84px;left:16px;right:16px;flex-wrap:wrap;gap:4px;font-size:12px}#landStory li{padding:3px 9px}
  #landCap{top:118px;left:16px;right:16px;max-width:none;text-align:left;font-size:16px}
}
@media (max-height:480px){#start.land .lead,#start.land .hint{display:none}#start.land h1{font-size:30px}#start.land .step{gap:8px}}
@media (prefers-reduced-motion:reduce){#start.alarm #introFx::after{animation:none;opacity:.5}}
</style>''')
rep('<span id="ver">버전 '+base+'</span>','<span id="ver">안전 체험 '+VER+' (학교 탐방 '+base+' 기반)</span>')
i=s.find('<div class="step" data-step="2" hidden>');j=s.find('</div></div>\n<div id="charPanel"');assert 0<i<j
step='''<div class="step" data-step="2" hidden>
    <h2>무엇을 해 볼까요?</h2>
    <div class="starts">
      <button type="button" data-safe="fire" class="primary"><b>화재 상황 대피하기</b><span>불이 났어요! 알맞게 행동하면서 운동장까지 대피해요</span></button>
      <button type="button" data-safe="anim"><b>비상대피로 확인하기</b><span>우리 교실에서 운동장까지 가는 길을 미리 봐요</span></button>
      <button type="button" id="btnModel"><b>대피로 모형 살펴보기</b><span>층별로 나눈 학교 모형을 손으로 돌려 가며 대피로를 확인해요</span></button>
      <button type="button" id="btnFilm"><b>대피 영상 보기</b><span>층별 모형으로 학교 전체가 대피하는 모습을 보고 영상으로 저장해요</span></button>
      <button type="button" id="btnExt"><b>소화기 사용법 배우기</b><span>소화기를 찾아 안전핀을 뽑고, 불을 향해 뿌리는 순서를 직접 해 봐요</span></button>
      <button type="button" id="btnTruck"><b>소방차 알아보기</b><span>소방차의 칸을 열어 어떤 장비가 들어 있는지 살펴봐요</span></button>
    </div>
    <div class="nav"><button type="button" data-go="1">이전</button><span></span></div>
  </div>
  <div class="step" data-step="3" hidden>
    <h2 id="sfTitle">화재 상황 대피하기</h2>
    <p class="sfLab">① 몇 층에서 시작할까요?</p>
    <div id="sfFloors"></div>
    <p class="sfLab">② 어느 곳에서 시작할까요?</p>
    <div class="seg" id="sfRooms"></div>
    <div id="sfFireRow"><p class="sfLab">불이 나는 곳</p><div class="seg" id="sfFire"><button type="button" data-fire="rand">아무도 몰라요(무작위)</button><button type="button" data-fire="sci">과학실</button><button type="button" data-fire="food">급식실</button><button type="button" data-fire="prac">실과실</button></div></div>
    <p id="sfSel" class="sfLab"></p>
    <div class="nav"><button type="button" data-go="2">이전</button><button type="button" id="sfLink">링크 복사</button><button type="button" class="primary" id="sfGo">시작하기</button></div>
  </div>
'''
s=s[:i]+step+s[j:]
rep('<div id="toast" hidden></div>','''<div id="sfHud" hidden></div>
<div id="sfAct" hidden><button type="button" id="sfTowel" hidden>젖은 수건 잡기</button><button type="button" id="sfCrouch" aria-pressed="false">낮은 자세</button></div>
<div id="sfQuiz" hidden><div class="sfQBox"><p id="sfQ"></p><div id="sfOpts"></div><p id="sfFb"></p></div></div>
<div id="sfResult" class="panel" hidden><div class="sheet"><header><h2>대피 완료! 운동장에 도착했어요</h2></header><div id="sfResBody"></div><div class="nav"><button type="button" id="sfResHome">처음으로</button><button type="button" id="sfSeeRoute">대피로 보기</button><button type="button" class="primary" id="sfRetry">다시 하기</button></div></div></div>
<div id="toast" hidden></div>''')
css='''
/* ===== 안전 체험 ===== */
.sfLab{margin:8px 0 4px;font-weight:700;font-size:14px}
#sfRooms{max-height:28vh;overflow:auto;flex-wrap:wrap}
#sfRooms,#sfFire{display:flex;flex-wrap:wrap;gap:6px}
#sfFloors{display:flex;gap:0;border-bottom:2px dashed #b9c0cc;padding:0 2px 10px;margin-bottom:6px}
#sfFloors button{flex:1;min-height:40px;border:0;border-radius:0;background:#e6eaf1;color:#344054;font:inherit;font-weight:800;font-size:15px;cursor:pointer;border-right:1px solid #fff}
#sfFloors button:first-child{border-radius:999px 0 0 999px}#sfFloors button:last-child{border-radius:0 999px 999px 0;border-right:0}
#sfFloors button[aria-pressed=true]{background:var(--yellow);color:#1e2a44}
/* 고른 시작 위치와 불이 나는 곳은 층 단추처럼 노란색으로 표시한다 */
#start #sfRooms button[aria-pressed=true],#start #sfFire button[aria-pressed=true]{background:var(--yellow);color:#1e2a44;font-weight:800;box-shadow:inset 0 0 0 2px #1e2a44}
#sfQuiz{position:fixed;inset:0;z-index:8;display:grid;place-items:center;background:rgba(10,14,28,.45);padding:14px}
#sfQuiz[hidden]{display:none}
.sfQBox{width:min(520px,100%);background:#fffdf7;border-radius:18px;padding:16px;box-shadow:0 14px 40px rgba(0,0,0,.35);font-family:var(--ui)}
#sfQ{margin:0 0 10px;font-size:18px;font-weight:800;color:#1e2a44;line-height:1.35}
#sfOpts{display:grid;gap:8px}
#sfOpts button{font:inherit;font-size:16px;font-weight:700;text-align:left;padding:12px 14px;border-radius:12px;border:2px solid #1e2a44;background:#fff;color:#1e2a44;cursor:pointer;line-height:1.3}
#sfOpts button.ok{background:#12b76a;border-color:#0e9f5b;color:#fff}#sfOpts button.no{background:#fdecea;border-color:#f04438;color:#b42318;opacity:.8}
#sfFb{margin:10px 0 0;min-height:22px;font-size:15px;font-weight:700}#sfFb.ok{color:#0e7a47}#sfFb.no{color:#b42318}
body.sfAlarm::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:3;animation:sfBlink 1.6s infinite}
@keyframes sfBlink{0%,100%{box-shadow:inset 0 0 0 6px rgba(240,68,56,0)}50%{box-shadow:inset 0 0 26px 8px rgba(240,68,56,.55)}}
#sfAct button#sfTowel{background:#1570ef;border-color:#175cd3;color:#fff}
#start .nav #sfLink{min-width:0;font-size:14px}
#sfHud{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:6;max-width:min(640px,calc(100vw - 150px));background:var(--glass);color:var(--gtext);border:1px solid var(--gline);border-radius:14px;padding:8px 12px;font-family:var(--ui);font-size:14px;display:grid;gap:4px;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 6px 18px rgba(5,10,25,.25)}
#sfHud[hidden]{display:none}
#sfHud b{font-size:15px}#sfHud b.alarm{color:#ffd0c4}
#sfHud div{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#sfHud button{font:inherit;font-weight:700;padding:5px 10px;border-radius:999px;border:1px solid var(--gline);background:rgba(255,255,255,.14);color:inherit;cursor:pointer}
#sfHud button.primary{background:var(--yellow);color:#1e2a44}
#sfTime{font-weight:800;font-variant-numeric:tabular-nums;min-width:44px}
#sfAct{position:fixed;right:14px;bottom:26px;z-index:6;display:grid;gap:8px;justify-items:end}
#sfAct[hidden]{display:none}
#sfAct button{font-family:var(--ui);font-size:14px;font-weight:800;padding:11px 14px;border-radius:14px;background:#fff;color:#b42318;border:2px solid #f04438;box-shadow:0 4px 12px rgba(5,10,25,.25);cursor:pointer;touch-action:manipulation;white-space:nowrap}
#sfAct button[data-done]{background:#12b76a;border-color:#0e9f5b;color:#fff}
#sfAct button[data-done]::before{content:"✔ "}
#sfAct button[aria-pressed="true"]{background:#f79009;border-color:#dc6803;color:#fff}
/* 낮은 자세, 젖은 수건 단추는 크게. 아직 누르지 않은 낮은 자세 단추는 눈에 띄게 깜빡인다 */
#sfAct button{font-size:19px;padding:16px 24px;border-radius:20px;border-width:3px;min-width:140px;min-height:64px}
#sfAct #sfCrouch:not([aria-pressed="true"]){animation:sfPulse .9s ease-in-out infinite alternate}
@keyframes sfPulse{from{box-shadow:0 0 0 0 rgba(240,68,56,.55),0 4px 12px rgba(5,10,25,.25)}to{box-shadow:0 0 0 12px rgba(240,68,56,.12),0 4px 12px rgba(5,10,25,.25);transform:scale(1.06)}}
@media(prefers-reduced-motion:reduce){#sfAct #sfCrouch{animation:none!important}}
body.safeOn :is(#actBox,#btnFind,#btnHome,#btnFloor,#floorBox){display:none!important}
body.sfSmoke::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:3;background:radial-gradient(ellipse at 50% 55%,rgba(60,60,64,.15),rgba(50,50,54,.62))}
#sfResBody ul{list-style:none;margin:8px 0;padding:0;display:grid;gap:6px}
#sfResBody li{display:flex;justify-content:space-between;gap:10px;padding:8px 10px;border-radius:10px;background:#f2f4f7;font-size:15px}
#sfResBody li.ok{background:#e7f8ef}#sfResBody li.no{background:#fdecea}#sfResBody li.mid{background:#fff4e0}
#sfResBody li small{display:block;color:#667085;font-size:12px}
.sfScore{font-size:20px;margin:4px 0;text-align:center}.sfScore b{font-size:54px;color:var(--navy)}
#sfResult .nav{display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap}#sfResult .nav button{min-height:44px;font-size:16px;flex:1}
@media (max-width:640px){#sfHud{left:8px;right:8px;bottom:auto;top:calc(var(--st) + var(--hit) + var(--mini) + 16px);transform:none;max-width:none;font-size:13px}#sfAct{right:10px;bottom:22px;gap:8px}#sfAct button{font-size:17px;padding:14px 18px;min-width:124px;min-height:58px}}
'''
k=s.find('</style>');s=s[:k]+css+s[k:]
rep("].forEach(d=>{plate(gdB,d[0],d[1],d[2],d[3],d[4]||2.4,0,2.7,0.07,[0,0,d[5]||2,1]);plate(gdB,d[0],d[1],-d[2],-d[3],d[4]||2.4,0,2.7,0.03,[0,0,d[5]||2,1]);","].forEach(d=>{if(d[1]===3){plate(gdB,d[0],d[1],d[2],d[3],d[4]||2.4,0,2.7,0.07,[0,0,d[5]||2,1]);plate(gdB,d[0],d[1],-d[2],-d[3],d[4]||2.4,0,2.7,0.03,[0,0,d[5]||2,1]);}")
rep("let y=-0.5*ACT.sitK,p=0;","let y=-0.5*ACT.sitK-(window.SAFE_CROUCH?0.5:0),p=0;")
# 스크립트 주소의 버전 표기는 학교 탐방 쪽 숫자와 상관없이 안전 체험 버전으로 바꾼다(브라우저가 새 파일을 받게)
s,_n=re.subn(r'(rooms|rooms-aidream|school-avatars|school-gfx-assets|school-gfx|school-ui|classroom-door)\.js\?v=[0-9.]+',lambda m:m.group(1)+'.js?v=s'+VER,s);assert _n==7,_n
# 학교 탐방 쪽 뒤로 가기 스크립트는 빼고, 맨 끝(safe, film, learn 뒤)에 다시 넣는다
s,_n=re.subn(r'<script src="nav\.js\?v=[0-9.]+"></script>\n','',s);assert _n==1,_n
# 첫 화면 이야기 영상이 돌아가는 동안에는 학교 탐방의 첫 화면 둘러보기가 보이는 층을 되돌리지 않게 한다(실내 장면에서 벽과 천장이 사라지던 문제)
rep("if(P.f!==S.f||P.y!==S.f*FH){P.f=S.f;P.y=S.f*FH;updVis();}","if(!window.__cam&&(P.f!==S.f||P.y!==S.f*FH)){P.f=S.f;P.y=S.f*FH;updVis();}")
# 우리 반 대피로를 따라 저절로 걸어갈 때도 다리가 움직이게 한다
rep("hero.rotation.y=P.yaw+hOff;if(avatar)avatar.update(dt,moving);","hero.rotation.y=P.yaw+hOff;if(avatar)avatar.update(dt,moving||!!(window.SAFE&&SAFE.state==='anim'));",2)
# 표정을 바꿔 끼울 수 있게 캐릭터를 만든 재료를 적어 둔다
rep("return{g,av,sp,sh,scale,x:0,y:0,z:0,f:0,yaw:0,home:0,mode:'stand',","return{g,av,sp,sh,scale,id,opts,x:0,y:0,z:0,f:0,yaw:0,home:0,mode:'stand',")
# 소화기 체험 중에는 복도의 선생님과 친구 캐릭터를 숨긴다(부딪히지도 않는다)
rep("vis=n.f===P.f&&!skyMode&&(stOn||Math.hypot(P.x-n.x,P.z-n.z)<30);","vis=n.f===P.f&&!skyMode&&!(window.LEARN&&LEARN.world)&&(stOn||Math.hypot(P.x-n.x,P.z-n.z)<30);")
# 소화기 체험 중에는 교실 문이 열리지 않고 안으로 들어가지지 않는다
rep("if($('start').hidden&&!roomBusy)doorsByFloor[P.f].forEach(d=>{","if($('start').hidden&&!roomBusy&&!(window.LEARN&&LEARN.world))doorsByFloor[P.f].forEach(d=>{")
# 소화기, 소방차 학습 화면이 떠 있는 동안에는 학교 배경을 다시 그리지 않는다
rep("function frame(now){requestAnimationFrame(frame);if(!$('charPanel').hidden){last=now;return;}","function frame(now){requestAnimationFrame(frame);if(window.LEARN && window.LEARN.mode){last=now;return;}if(!$('charPanel').hidden){last=now;return;}")
rep('</body>\n</html>','<script src="safe.js?v='+VER+'"></script>\n<script src="film.js?v='+VER+'"></script>\n<script src="intro.js?v='+VER+'"></script>\n<script src="learn.js?v='+LVER+'"></script>\n<script src="nav.js?v='+VER+'"></script>\n</body>\n</html>')
open(os.path.join(DST,'index.html'),'w',encoding='utf-8').write(s)
# 아바타: 낮은 자세(crouch)
a=open(os.path.join(SRC,'school-avatars.js'),encoding='utf-8').read()
def repa(x,y):
    global a
    assert a.count(x)==1,(x[:60],a.count(x)); a=a.replace(x,y)
repa("  let act = null, actT = 0, sit = false, sitK = 0;","  let act = null, actT = 0, sit = false, sitK = 0, crouch = false, crK = 0;")
repa("      body.position.y = by;\n      rig.position.y = ry;","      // 낮은 자세: 허리를 숙이고 몸을 낮춘 채 걷는다(화재 대피)\n      crK += ((crouch ? 1 : 0) - crK) * (1 - Math.exp(-dt * 8));\n      if (crK > .01) { const a = .72 * crK; body.rotation.x += a; body.position.z -= .40 * Math.sin(a); by += .40 * (1 - Math.cos(a)); ry -= .13 * crK; arms[0].rotation.x -= .9 * crK; arms[1].rotation.x -= 1.5 * crK; arms[1].rotation.z -= .5 * crK; }\n      body.position.y = by;\n      rig.position.y = ry;")
repa('    get sitting() { return sit; },','    head,\n    get sitting() { return sit; },')
repa('      if (name === "sit") {','      if (name === "crouch") { crouch = !!on; return crouch; }\n      if (name === "sit") {')
open(os.path.join(DST,'school-avatars.js'),'w',encoding='utf-8').write(a)
# 화면 단추 스크립트: 두 손가락 누름 처리에 안전 체험 단추(낮은 자세, 수건, 상황 선택지)도 넣는다
u=open(os.path.join(SRC,'school-ui.js'),encoding='utf-8').read()
_k="const TAPS='#actBox button,";assert u.count(_k)==1
u=u.replace(_k,"const TAPS='#lnAct button,#lnHud button,#sfAct button,#sfHud button,#sfOpts button,#actBox button,")
open(os.path.join(DST,'school-ui.js'),'w',encoding='utf-8').write(u)
shutil.copy(os.path.join(HERE,'safe.js'),os.path.join(DST,'safe.js'))
for n in ['film.js','intro.js','learn.js','nav.js','mp4-muxer.js','CREDITS-FILM.md']: shutil.copy(os.path.join(HERE,n),os.path.join(DST,n))
shutil.copy(os.path.join(HERE,'alarm.mp3'),os.path.join(DST,'alarm.mp3'))
shutil.copy(os.path.join(HERE,'make.py'),os.path.join(DST,'make.py'))
print('ok',base,len(s))
