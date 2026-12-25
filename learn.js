/* 화성바른초 안전 체험 2.2 | 직접 조작형 학습 화면
 * 기존 메뉴의 DOM과 이벤트 연결을 유지한다. 아래 두 모드는 일반 웹 페이지에서도 미리 볼 수 있다. */
(function(){
'use strict';
const $=id=>document.getElementById(id),demo=!!window.HSBR_PREVIEW;
const S=window.SAFE, LN=window.LEARN={mode:null};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const styles=document.createElement('style');
styles.textContent=`
#start .sheet:has(.step[data-step="2"]:not([hidden])){width:min(94vw,906px);background:#f6f8fa;border:0;border-radius:26px;padding:clamp(14px,3vw,32px);color:#112d49;box-shadow:0 14px 48px #0b274244;max-height:94dvh;overflow:auto}
#start .step[data-step="2"]{gap:14px;font-family:var(--ui,'Noto Sans KR',sans-serif)}
#start .step[data-step="2"] h2{font:900 clamp(22px,3vw,31px)/1.3 var(--ui,sans-serif);letter-spacing:-.045em;margin:0;color:#142d46}
#start .step[data-step="2"] .nav{background:transparent;position:static;margin:0;padding:0}
#start .step[data-step="2"] .nav button,#hsl button{min-width:0;min-height:44px;box-shadow:none;border:1px solid #c8d5de;background:#fff;color:#193854;border-radius:13px;font:700 15px/1.2 var(--ui,sans-serif);padding:10px 16px;touch-action:manipulation;cursor:pointer}
#start .step[data-step="2"] .starts{display:grid;grid-template-columns:repeat(3,1fr);gap:13px}
#start .starts button{position:relative;display:flex;flex-flow:column;align-items:start;justify-content:start;gap:5px;padding:18px 17px 20px;background:white;color:#112e4a;border:1px solid #d8e1e9;border-radius:18px;box-shadow:0 3px 0 #1023490b;transition:transform .15s;word-break:keep-all;text-align:left}
#start .starts button:hover,#start .starts button:focus-visible{border-color:#167160;transform:translateY(-2px);box-shadow:0 5px 10px #162c4e13}
#start .starts button:after{content:'↗';position:absolute;right:16px;top:14px;color:#47708e;font:normal 20px sans-serif}
#start .starts button b{font:800 clamp(17px,1.9vw,21px)/1.35 var(--ui,sans-serif);letter-spacing:-.045em}
#start .starts button span{font:500 14px/1.5 var(--ui,sans-serif);color:#4a6579;letter-spacing:-.02em}
#start .starts button svg{height:65px;width:88px;margin-bottom:6px}
#start .starts [data-safe=fire]{background:#123754;color:white;border-color:transparent}
#start .starts [data-safe=fire] span,#start .starts [data-safe=fire]:after{color:#d7edf4}
#start .starts #btnExt,#start .starts #btnTruck{background:#fff5e6;border-color:#f2dfbf}
#start.land .eyebrow{display:none}#start.land .step #btnEnter{border-radius:16px;padding:14px 24px}
#start.land .step .lead{line-height:1.45}#start.land .step .hint{max-width:90vw}
#start.land .step .hsFast{display:flex;flex-wrap:wrap;gap:8px}
#start.land .step .hsFast button{background:#142f49ed;color:#fff;box-shadow:none;border:1px solid #ffffff70;border-radius:14px;padding:8px 15px;font:700 15px var(--ui,sans-serif);min-height:44px}
@media(max-width:710px){
#start .step[data-step="2"] .starts{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
#start .starts button{padding:12px;gap:3px;border-radius:14px}
#start .starts button svg{height:48px;width:63px;margin:0}
#start .starts button b{font-size:clamp(14px,4vw,17px)}
#start .starts button span{font-size:12px}
#start .starts button:after{right:10px;top:9px;font-size:16px}
}
@media(max-height:560px){
#start.land .step .hsFast,#start.land .lead,#start.land .hint{display:none}
#start .starts button span{display:none}#start .starts button svg{height:40px;width:58px}
#start .starts button{padding:9px}
}
#hsl{position:fixed;inset:0;z-index:4000;display:flex;flex-direction:column;color:#102e46;font:500 16px/1.45 var(--ui,'Noto Sans KR',sans-serif);background:#edf4f8;isolation:isolate;word-break:keep-all;user-select:none;-webkit-user-select:none}
#hsl *{box-sizing:border-box}#hsl [hidden]{display:none!important}
#hsl .hlTop{display:flex;align-items:center;gap:10px;justify-content:space-between;background:#fff;border-bottom:1px solid #d8e3eb;padding: max(10px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) 10px max(16px,env(safe-area-inset-left))}
#hsl .hlTop strong{font-size:clamp(16px,2.2vw,23px);letter-spacing:-.045em}
#hsl .hlTop span{font-weight:800;color:#0d6c61;font-size:14px}
#hsl .hlMain{flex:1;position:relative;min-height:0;overflow:hidden;touch-action:none}
#hsl .hlMsg{color:white;background:#123452;text-align:center;padding:12px 14px max(12px,env(safe-area-inset-bottom));font-size:clamp(15px,2vw,21px);font-weight:800;letter-spacing:-.025em}
#hsl .hlMsg small{display:block;font-size:clamp(12px,1.45vw,15px);font-weight:500;color:#c8e2ee;margin-top:4px}
#hsl button:focus-visible,#hsl [tabindex]:focus-visible{outline:3px solid #ffad00;outline-offset:2px}
#hsl button[aria-pressed=true],#hsl .hlGo{background:#0d665b;color:#fff;border-color:#0d665b}
#hsl .hlModal{position:absolute;inset:0;display:grid;place-items:center;background:#142c4377;z-index:5;padding:16px}
#hsl .hlModal article{width:min(100%,430px);max-height:100%;overflow:auto;box-shadow:0 12px 46px #203b5225;background:white;padding:23px;border-radius:22px}
#hsl .hlModal h2{margin:0;font-size:23px}#hsl .hlModal p{margin:12px 0 18px}
#hsl .hlModal button{margin:2px 5px 2px 0}
#hsl canvas{display:block;width:100%;height:100%;touch-action:none}
@media(max-height:510px),(max-width:520px){
#hsl .hlTop{padding:5px 9px;gap:6px}#hsl button{font-size:13px;padding:7px 10px}
#hsl .hlTop span{font-size:12px}#hsl .hlMsg{padding:8px;font-size:15px}
}
`;
document.head.append(styles);
const icons=[
'<path fill="#ff9255" d="M45 2C46 20 14 23 17 45Q20 69 46 69Q76 66 74 41Q73 28 61 19L58 33Q60 17 45 2"/> <path fill="#ffe281" d="M46 33Q43 40 34 47Q24 66 45 68Q67 65 54 48Z"/>',
'<path d="M5 19L32 8L59 17L84 8V54L59 65L32 55L5 66Z" fill="#b1e3d6"/><path d="M32 8V55M59 16V64" stroke="#fff" stroke-width="3"/><path d="M16 48Q23 22 38 37T66 30" stroke="#147262" stroke-width="4" fill="none" stroke-dasharray="5 3"/><path d="M65 40Q37 9 65 6Q93 9 65 40" fill="#ee4d38"/><circle cx="65" cy="18" r="5" fill="white"/>',
[37,23,9].map((y,i)=>'<path d="M3 '+(y+13)+'l40 -14 42 14v6l-42 14-40 -14z" fill="#3f7193"/><path d="M3 '+(y+13)+'l40 -14 42 14-42 14z" fill="'+['#9acfe5','#b3dfda','#ffd064'][i]+'"/>').join(''),
'<rect x="5" y="9" width="78" height="53" rx="10" fill="#35547b"/><rect x="11" y="15" width="66" height="41" rx="6" fill="#a5d4eb"/><path d="M37 23V49L58 36Z" fill="#173854"/>',
'<rect x="28" y="23" width="31" height="46" rx="10" fill="#de3727"/><path d="M35 25V14L65 6M36 14L65 17M37 16Q15 12 17 54" fill="none" stroke="#253b4d" stroke-width="6"/><rect x="33" y="36" width="21" height="19" fill="white"/><circle cx="36" cy="17" r="6" fill="#ffc23e"/>',
'<path d="M2 21H60V15H75L88 36V56H2Z" fill="#df3829"/><path d="M63 21H73L82 36H63Z" fill="#183951"/><path d="M6 26H55V47H6Z" fill="#d7dfe4"/><path d="M8 31H53M8 36H53M8 41H53" stroke="#7795a4" stroke-width="2"/><rect x="59" y="9" width="15" height="5" rx="2" fill="#ff5426"/><path d="M4 16H54" stroke="#324d67" stroke-width="4"/>'+[19,69].map(x=>'<circle cx="'+x+'" cy="56" r="11" fill="#193346"/><circle cx="'+x+'" cy="56" r="5" fill="#e7edf2"/>').join('')
];
const menu=document.querySelector('#start .step[data-step="2"]');
if(menu){
 const selectors=['[data-safe=fire]','[data-safe=anim]','#btnModel','#btnFilm','#btnExt','#btnTruck'];
 const titles=['화재 대피 체험','우리 반 대피로','학교 모형','대피 영상','소화기 사용법','소방차 알아보기'];
 const copy=['불이 나면 어떻게 할까요?','교실에서 운동장까지 따라가요','층마다 다른 길을 살펴봐요','친구들의 대피 모습을 봐요','안전핀과 호스를 직접 만져요','장비함을 열고 도구를 찾아요'];
 selectors.forEach((sel,i)=>{const b=menu.querySelector(sel);if(b)b.innerHTML='<svg viewBox="0 0 90 72" aria-hidden="true">'+icons[i]+'</svg><b>'+titles[i]+'</b><span>'+copy[i]+'</span>';});
 if(!demo){
  const row=document.createElement('div');row.className='hsFast';
  row.innerHTML='<button type="button">소화기 사용법</button><button type="button">소방차 알아보기</button>';
  $('btnEnter').after(row);row.children[0].onclick=()=>launch('ext');row.children[1].onclick=()=>launch('truck');
  menu.querySelector('[data-go="1"]').textContent='← 캐릭터 선택';
 }
}
let root,main,msg,count,modal;
const home=()=>{const url=new URL(location.href);url.searchParams.delete('mode');url.searchParams.delete('room');url.searchParams.delete('fire');url.searchParams.delete('sel');location.href=url.href;};
function tell(t,sub=''){msg.innerHTML=t+(sub?'<small>'+sub+'</small>':'')}
function show(title,html,action,cb){
 const prev=document.activeElement;
 modal.hidden=false;modal.innerHTML='<article role="dialog" aria-modal="true" aria-labelledby="hlTitle"><h2 id="hlTitle">'+title+'</h2><p>'+html+'</p><button type="button" class="hlGo">'+action+'</button></article>';
 const ok=modal.querySelector('button');ok.focus();ok.onclick=()=>{modal.hidden=true;prev?.focus?.();if(cb)cb()};
}
function launch(mode){
 if(LN.mode)return;LN.mode=mode;
 $('start').hidden=true;
 if(!demo){window.INTRO?.stop();document.body.classList.add('landing');}
 root=document.createElement('section');root.id='hsl';root.lang='ko';
 root.innerHTML='<div class="hlTop"><button type="button" id="hlHome">← 처음</button><strong>'+(mode==='ext'?'소화기 사용법':'119 소방펌프차')+'</strong><span id="hlCount"></span></div><div class="hlMain"></div><div class="hlMsg" aria-live="polite"></div><div class="hlModal" hidden></div>';
 document.body.append(root);main=root.querySelector('.hlMain');msg=root.querySelector('.hlMsg');count=$('hlCount');modal=root.querySelector('.hlModal');$('hlHome').onclick=home;
 window.addEventListener('keydown',e=>{
  if(!modal.hidden){if(e.key==='Tab'){e.preventDefault();modal.querySelector('button').focus()}if(e.key==='Escape')modal.querySelector('button').click();e.stopImmediatePropagation();return}
  if(e.key==='Escape'){home();return}
  if(e.target.closest?.('#hsl')||e.target===document.body){
   if(LN.key&&(e.target.tagName!=='BUTTON'||e.code.startsWith('Arrow')))LN.key(e);e.stopImmediatePropagation();
  }
 },true);
 main.addEventListener('contextmenu',e=>e.preventDefault());
 if(!demo)document.getElementById('start').inert=true;
 if(mode==='ext')ext();else truck();
}

function ext(){
 const X=LN.X={step:0,hp:[1,1,1],charge:1,hold:false,done:false};
 const warning='실제 불이 나면 “불이야!” 하고 알린 뒤 먼저 대피해요. 안전한 곳에서 119에 신고해요.';
 const hints=['빨간 소화기를 직접 눌러 보세요.','노란 안전핀 고리를 왼쪽으로 당겨요.','호스 끝을 잡고 불의 아랫부분까지 끌어 보세요.','검은색 위 손잡이를 꾹 누르세요.','손잡이를 누른 채 좌우로 쓸듯이 움직여요.'];
 const subs=[warning,'손잡이를 쥐지 않은 상태에서 안전핀을 빼요.','나갈 문을 등지고 서서 불이 시작된 곳을 겨눠요.','손을 떼면 분사가 멈춰요.','두 손가락을 쓸 때는 다른 손으로 호스 끝을 움직여도 돼요.'];
 const svgNS='http://www.w3.org/2000/svg';
 main.style.background='linear-gradient(165deg,#e1eef4,#c6d9e5 68%,#b9ccd8 68%)';
 main.innerHTML=`<style>
 #hlExt{width:100%;height:100%;display:block;touch-action:none;overflow:visible}
 #hlExt text{font-family:'Noto Sans KR',sans-serif;font-weight:800}
 #hlExt [data-part]{cursor:grab;touch-action:none;outline:none}
 #hlExt [data-part]:focus-visible{filter:drop-shadow(0 0 5px #188de6)}
 #hlExt .beacon{stroke:#087664;stroke-dasharray:10 6;stroke-width:4;fill:#fff3;pointer-events:none}
 #hlExt .hot{filter:drop-shadow(0 0 5px #fabc22)}
 #hlExt .hit{fill:transparent;stroke:transparent;stroke-width:14;pointer-events:all}
 #hlExt .flame{transform-origin:bottom center;transform-box:fill-box;animation:hlFire .65s ease-in-out infinite alternate}
 @keyframes hlFire{to{transform:scale(.92,.85) skewX(3deg)}}
 @media(prefers-reduced-motion:reduce){#hlExt .flame{animation:none}}
 </style><svg id="hlExt" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="분말 소화기 조작 연습">
 <defs>
 <linearGradient id="hlRed"><stop stop-color="#8a181a"/><stop offset=".12" stop-color="#eb3121"/><stop offset=".25" stop-color="#ff5944"/><stop offset=".43" stop-color="#ed2418"/><stop offset=".79" stop-color="#bf1712"/><stop offset="1" stop-color="#781116"/></linearGradient>
 <linearGradient id="hlMetal"><stop stop-color="#455665"/><stop offset=".24" stop-color="#edf5fd"/><stop offset=".46" stop-color="#97abbd"/><stop offset=".78" stop-color="#ecf6ff"/><stop offset="1" stop-color="#485e72"/></linearGradient>
 <linearGradient id="hlRubber" x2="0" y2="1"><stop stop-color="#425164"/><stop offset=".5" stop-color="#212f3b"/><stop offset="1" stop-color="#0c1721"/></linearGradient>
 <linearGradient id="hlOrange" x2="0" y2="1"><stop stop-color="#ffb32b"/><stop offset="1" stop-color="#ec4216"/></linearGradient>
 </defs>
 <g id="hlFireplace">
 <ellipse cx="735" cy="381" rx="202" ry="20" fill="#43607a" opacity=".22"/>
 <rect x="563" y="322" width="344" height="60" rx="14" fill="#455867"/>
 <rect x="551" y="315" width="368" height="18" rx="8" fill="#2c3b47"/>
 <text x="735" y="364" text-anchor="middle" fill="white" font-size="20" letter-spacing="3">훈련용 모형</text>
 ${[630,735,840].map((x,i)=>`<g transform="translate(${x} 316)"><g id="hlF${i}"><g class="flame" style="animation-delay:-${i*.21}s"><path d="M0 4C-64 4 -76 -44 -46 -96Q-46 -68 -28 -69C-11 -80 -18 -144 7 -170Q6 -140 44 -94Q85 -13 0 4" fill="url(#hlOrange)"/><path d="M5 -2Q-44 -8 -20 -73Q-13 -53 0 -61Q15 -77 9 -104Q69 -15 5 -2" fill="#ffe359"/></g></g></g>`).join('')}
 <g id="hlTarget"><rect x="577" y="285" width="316" height="43" rx="20" fill="#fff3" stroke="white" stroke-width="4" stroke-dasharray="10 6"/><circle id="hlCross" cx="735" cy="306" r="16" stroke="#15374c" fill="#ffffffe0" stroke-width="4"/><circle id="hlDot" cx="735" cy="306" r="6" fill="#007c62"/></g></g>
 <g id="hlBody">
 <ellipse cx="215" cy="562" rx="150" ry="15" fill="#334b61" opacity=".23"/>
 <g id="hlTank" data-part="tank" role="button" aria-label="소화기 들기" tabindex="0">
 <path d="M108 278 Q108 214 185 193 L245 193 Q320 214 320 278V521Q320 562 285 562H143Q108 562 108 521Z" fill="url(#hlRed)" stroke="#9a1915" stroke-width="2"/>
 <rect x="108" y="534" width="212" height="29" rx="10" fill="url(#hlRubber)"/>
 <path d="M116 283V511M113 294H316" stroke="#530d0c" stroke-width="3" opacity=".26"/>
 <rect x="140" y="308" width="148" height="190" rx="8" fill="#fffaf0"/>
 <rect x="149" y="317" width="130" height="42" rx="4" fill="#cb251c"/>
 <text x="214" y="346" text-anchor="middle" font-size="25" fill="white">소화기</text>
 <text x="214" y="386" text-anchor="middle" font-size="17" fill="#26394e">분말 소화기</text>
 ${['A','B','C'].map((s,i)=>`<circle cx="${173+i*41}" cy="416" r="18" fill="${['#325e9a','#d73b2d','#dd951c'][i]}"/><text x="${173+i*41}" y="423" text-anchor="middle" font-size="20" fill="white">${s}</text>`).join('')}
 <path d="M155 447H273M155 456H268M155 465H250" stroke="#94a3b1" stroke-width="3"/>
 <text x="214" y="489" text-anchor="middle" font-size="14" fill="#394f61">안전 체험용</text>
 <path d="M137 264Q138 227 185 215" stroke="#fff9" stroke-width="10" fill="none" stroke-linecap="round"/>
 </g>
 <rect x="173" y="173" width="82" height="36" rx="8" fill="url(#hlMetal)"/>
 <rect x="186" y="126" width="58" height="60" rx="8" fill="url(#hlMetal)"/>
 <path d="M218 130L396 142Q410 142 407 160L239 156Z" fill="url(#hlRubber)" stroke="#172331" stroke-width="4"/>
 <g id="hlLever" data-part="lever" tabindex="0" role="button" aria-label="손잡이 누르기">
 <path d="M200 130L203 104L253 101L392 62Q408 59 411 76L260 125L230 134Z" stroke="#112337" stroke-width="3" fill="url(#hlRubber)"/>
 <path d="M267 102L394 68" stroke="#6a7b85" stroke-width="3"/>
 <circle cx="220" cy="117" r="10" fill="url(#hlMetal)"/>
 <rect class="hit" x="264" y="38" width="162" height="96" rx="30"/>
 </g>
 <g transform="translate(195 182)"><circle r="35" fill="url(#hlMetal)" stroke="#455560" stroke-width="2"/><circle r="26" fill="#fffcf8"/><path d="M-18 9A20 20 0 1 1 18 9" fill="none" stroke="#e64328" stroke-width="6"/><path d="M-11 -16Q0 -24 11 -16" stroke="#1ca572" fill="none" stroke-width="7"/><path d="M0 8L2 -18" stroke="#152234" stroke-width="3"/><circle r="4" fill="#142132"/></g>
 <g id="hlPin" data-part="pin" tabindex="0" role="button" aria-label="안전핀 고리 왼쪽으로 당기기">
 <path d="M174 118H264" stroke="#785424" stroke-width="12"/><path d="M174 116H264" stroke="#ffd55e" stroke-width="7"/>
 <circle cx="145" cy="117" r="30" fill="none" stroke="#714414" stroke-width="14"/><circle cx="145" cy="115" r="30" stroke="#ffc12c" fill="none" stroke-width="9"/>
 <circle class="hit" cx="145" cy="116" r="47"/>
 </g>
 <g id="hlPinHint" stroke="#0b7969" fill="none" stroke-width="7" stroke-linecap="round"><path d="M88 117H22M45 99L22 117L45 135"/></g>
 <path id="hlTube" stroke="#12222c" stroke-width="22" fill="none"/><path id="hlShine" stroke="#50606b" stroke-width="4" fill="none"/>
 <rect x="227" y="168" width="51" height="30" rx="4" fill="url(#hlMetal)"/>
 <g id="hlTip" data-part="nozzle" role="button" tabindex="0" aria-label="호스 끝 겨누기">
 <rect x="-67" y="-15" width="36" height="30" rx="3" fill="url(#hlMetal)"/>
 <path d="M-40 -15L42 -24V24L-40 15Z" fill="url(#hlRubber)"/>
 <rect x="27" y="-25" width="16" height="50" rx="4" fill="#111a23"/>
 <path d="M-26 -14V14M-17 -15V15M-8 -16V16" stroke="#607485" stroke-width="4"/>
 <rect x="-65" y="-47" rx="22" width="120" height="94" class="hit"/></g>
 <rect id="hlFocus" class="beacon" rx="38"/>
 </g>
 <g id="hlPowder" pointer-events="none"></g>
 </svg>`;
 const svg=$('hlExt'),B=$('hlBody'),F=$('hlFireplace'),pin=$('hlPin'),lever=$('hlLever'),tip=$('hlTip'),focus=$('hlFocus');
 const cloud=Array.from({length:64},(_,i)=>{const dot=document.createElementNS(svgNS,'circle');dot.setAttribute('fill','#fff');$('hlPowder').append(dot);return dot});
 let ox=0,oy=0,fx=0,fy=0,goal=735,pull=0,moving=null;
 const toBody=(x,y)=>[x+fx-ox,y+fy-oy];
 const xy=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
 function layout(){
  const portrait=main.clientWidth/main.clientHeight<1.1;
  [ox,oy,fx,fy]=portrait?[22,288,-442,-110]:[0,0,0,0];
  svg.setAttribute('viewBox',portrait?'0 0 570 876':'-10 0 970 600');
  B.setAttribute('transform','translate('+ox+' '+oy+')');F.setAttribute('transform','translate('+fx+' '+fy+')');
  place();
 }
 function place(){
  pin.style.display=X.step>1?'none':'';
  pin.setAttribute('transform','translate('+(-pull)+' 0)');
  $('hlPinHint').style.display=X.step===1&&!pull?'':'none';
  $('hlTarget').style.display=X.step>=2?'':'none';
  const [tx,ty]=toBody(goal,306);
  const aimed=X.step>=3||moving;
  let [nx,ny]=moving||(!aimed?[364,405]:oy?[481,134]:[450,266+(goal-735)*.28]);
  const angle=aimed?Math.atan2(ty-ny,tx-nx):1.58;
  const ex=nx-58*Math.cos(angle),ey=ny-58*Math.sin(angle);
  const d='M264 183C'+(ex+94)+' 180 '+(ex-52*Math.cos(angle))+' '+(ey-72*Math.sin(angle))+' '+ex+' '+ey;
  $('hlTube').setAttribute('d',d);$('hlShine').setAttribute('d',d);
  tip.setAttribute('transform','translate('+nx+' '+ny+') rotate('+angle*180/Math.PI+')');
  lever.setAttribute('transform','rotate('+(X.hold?15:0)+' 220 117)');
  const r=[[96,209,235,356],[94,65,103,105],[nx-54,ny-57,108,114],[267,41,164,95]][Math.min(3,X.step)];
  ['x','y','width','height'].forEach((k,i)=>focus.setAttribute(k,r[i]));
  focus.style.display=X.hold||moving||pull?'none':'';
  for(const id of ['hlDot','hlCross'])$(id).setAttribute('cx',goal);
  X.jet=[ox+nx+44*Math.cos(angle),oy+ny+44*Math.sin(angle),tx+ox,ty+oy];
 }
 function step(n){X.step=n;count.textContent=(n+1)+' / 5';tell(hints[n],subs[n]);place()}
 const hands=new Map();
 const release=()=>{X.hold=false;pull=0;moving=null;hands.clear();place()};
 function finish(won){X.done=true;release();$('hlPowder').style.display='none';show(won?'순서를 익혔어요!':'분말을 다 썼어요',won?'안전핀을 뽑고 호스를 불 아래로 향해요. 손잡이를 쥐고 좌우로 골고루 뿌려요.<br><br>'+warning:'불이 꺼지지 않으면 즉시 대피해야 해요. '+warning,'다시 연습하기',()=>{X.hp=[1,1,1];X.done=false;X.charge=1;goal=735;step(0)})}
 function spray(){if(X.step<3)return;X.hold=true;step(4)}
 svg.onpointerdown=e=>{
  if(X.done||!modal.hidden)return;
  const part=e.target.closest('[data-part]')?.dataset.part;if(!part)return;
  e.preventDefault();const p=xy(e);
  if(X.step===0){if(part==='tank')step(1);else tell(hints[0],warning);return}
  if((part==='pin'&&X.step===1)||(part==='nozzle'&&X.step>=2)||(part==='lever'&&X.step>=3)){
   if([...hands.values()].some(h=>h.part===part))return;
   svg.setPointerCapture(e.pointerId);hands.set(e.pointerId,{part,p,goal,aimed:X.step>=3});
   if(part==='lever')spray();
  }else tell(hints[X.step],subs[X.step]);
 };
 function drag(e,up=false){
  const h=hands.get(e.pointerId);if(!h)return;
  const p=xy(e),dx=p.x-h.p.x;
  if(h.part==='pin'){
   pull=clamp(-dx,0,100);
   if(pull>=62){hands.delete(e.pointerId);pull=0;step(2)}
  }else if(h.part==='nozzle'){
   goal=clamp(h.aimed?h.goal+dx*1.35:p.x-fx,608,862);
   if(X.step===2){
    moving=[clamp(p.x-ox,300,oy?505:555),clamp(p.y-oy,90,450)];
    if(p.x-fx>=544&&p.x-fx<=935&&Math.abs(p.y-fy-306)<86){
     moving=null;step(3)
    }
   }
  }else if(![...hands.values()].some(v=>v.part==='nozzle')){
   goal=clamp(h.goal+dx*(oy?1.85:1.43),598,872);
  }
  place()
 }
 // 병합 추가: 손잡이를 누른 손이나 마우스가 화면 밖으로 나가면 놓은 것으로 보고 분사를 멈춘다
 const outside=e=>{const q=root.getBoundingClientRect();return e.clientX<q.left||e.clientX>q.right||e.clientY<q.top||e.clientY>q.bottom};
 svg.onpointermove=e=>{
  const h=hands.get(e.pointerId);
  if(h&&h.part==='lever'&&outside(e)){up(e);try{svg.releasePointerCapture(e.pointerId)}catch(_){}return}
  drag(e)
 };
 function up(e){
  const h=hands.get(e.pointerId);if(!h)return;
  if(e.type==='pointerup' && (h.part!=='nozzle'||X.step===2||Math.abs(xy(e).x-h.p.x)>6))drag(e,true);
  hands.delete(e.pointerId);
  if(h.part==='lever'){X.hold=false;tell('손잡이를 다시 누르면 분사가 이어져요.',subs[4])}
  if(h.part==='pin')pull=0;
  if(h.part==='nozzle')moving=null;
  place()
 }
 svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=up;
 window.addEventListener('blur',release);document.addEventListener('visibilitychange',release);
 LN.key=e=>{
  if(X.done)return;
  if(['Space','Enter','ArrowRight','ArrowLeft'].includes(e.code))e.preventDefault();
  if(['Space','Enter'].includes(e.code)&&!e.repeat){if(X.step<3)step(X.step+1);else spray()}
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){goal=clamp(goal+(e.code==='ArrowLeft'?-18:18),598,872);place()}
 };
 window.addEventListener('keyup',e=>{if(['Enter','Space'].includes(e.code)){X.hold=false;place()}},true);
 let prev=performance.now();
 function tick(t){
  const dt=clamp((t-prev)/1000,0,.075);prev=t;
  if(!X.done){
   $('hlPowder').style.display=X.hold?'':'none';
   if(X.hold){
    X.charge=Math.max(0,X.charge-dt/13);
    count.textContent='잔량 '+Math.round(X.charge*100)+'%';
    const [x,y,u,v]=X.jet;
    cloud.forEach((dot,i)=>{
     const a=(i*.618+t*.003)%1,j=a*(12+18*a);
     dot.setAttribute('cx',x+(u-x)*a+Math.cos(i*22)*j);
     dot.setAttribute('cy',y+(v-y)*a+Math.sin(i*12)*j);
     dot.setAttribute('opacity',.88-.5*a);dot.setAttribute('r',3+11*a)
    });
    X.hp=X.hp.map((hp,i)=>Math.max(0,hp-dt*Math.max(0,1-Math.abs(goal-(630+i*105))/95)*1.25));
    if(X.hp.every(h=>h===0))finish(true);else if(!X.charge)finish(false)
   }
   X.hp.forEach((h,i)=>$('hlF'+i).setAttribute('transform','scale('+Math.sqrt(h)+')'));
  }
  requestAnimationFrame(tick)
 }
 layout();step(0);new ResizeObserver(layout).observe(main);requestAnimationFrame(tick);
}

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
function truck(){
 const T=LN.T={bays:[],found:new Set(),yaw:.68,pitch:.255,zoom:1};
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(31,1,.06,100);
 let gl;
 try{gl=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})}
 catch(error){tell('이 기기에서 3D 화면을 열지 못했어요.','WebGL을 지원하는 브라우저에서 다시 열어 주세요.');return}
 gl.setPixelRatio(Math.min(2,devicePixelRatio||1));
 main.style.background='radial-gradient(ellipse at 50% 38%,#fafdfd,#dbe7ed 78%,#c8d9e3)';
 const cv=gl.domElement;cv.tabIndex=0;cv.setAttribute('aria-label','소방차를 끌어서 회전하고 장비함을 눌러 보세요');main.append(cv);
 const group=(g,x=0,y=0,z=0)=>{let b=new THREE.Group();g.add(b);b.position.set(x,y,z);return b};
 const G=group(scene);T.G=G;
 const V=THREE.Vector3,materials=new Map(),shapes=new Map();
 const lit=(col,s=30)=>new THREE.MeshPhongMaterial({color:col,shininess:s,specular:s>50?0x58585a:0x21272b});
 const material=a=>{if(a.isMaterial)return a;if(!materials.has(a))materials.set(a,lit(a));return materials.get(a)};
 function mesh(g,geo,m,x,y,z){const a=new THREE.Mesh(geo,material(m));g.add(a);a.position.set(x,y,z);return a}
 function shape(key,make){if(!shapes.has(key))shapes.set(key,make());return shapes.get(key)}
 const box=(g,m,w,h,d,x,y,z)=>mesh(g,shape('b'+[w,h,d],()=>new THREE.BoxGeometry(w,h,d)),m,x,y,z);
 function cyl(g,m,r,h,x,y,z,ax='y',r2=r){
  let a=mesh(g,shape('c'+[r,r2,h],()=>new THREE.CylinderGeometry(r,r2,h,r>.12?48:20)),m,x,y,z);
  if(ax==='x')a.rotation.z=-Math.PI/2;if(ax==='z')a.rotation.x=Math.PI/2;return a
 }
 function ring(g,m,x,y,z,r,t,ax='z'){
  const a=mesh(g,shape('t'+[r,t],()=>new THREE.TorusGeometry(r,t,8,48)),m,x,y,z);
  if(ax==='x')a.rotation.y=Math.PI/2;if(ax==='y')a.rotation.x=Math.PI/2;return a
 }
 function rod(g,m,r,a,b){
  const v=new V(...a),w=new V(...b),u=v.clone().add(w).multiplyScalar(.5);
  const k=cyl(g,m,r,w.distanceTo(v),...u.toArray());
  k.quaternion.setFromUnitVectors(new V(0,1,0),w.sub(v).normalize());return k
 }
 function curve(g,m,r,pts){
  const geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),26,r,10,false);return mesh(g,geo,m,0,0,0)
 }
 function bevel(g,m,w,h,d,x,y,z,r=.045){
  let a=shape('v'+[w,h,d,r],()=>{
   const p=new THREE.Shape(),u=w/2-r,v=h/2-r;
   p.moveTo(-u,-v);p.lineTo(u,-v);p.lineTo(u,v);p.lineTo(-u,v);p.closePath();
   const geo=new THREE.ExtrudeGeometry(p,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:4});geo.center();return geo
  });return mesh(g,a,m,x,y,z)
 }
 function mark(g,text,w,h,x,y,z,ang=0,color='#ffffff',bg=null){
  const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const k=c.getContext('2d');
  if(bg){k.fillStyle=bg;k.fillRect(0,0,c.width,c.height)}
  k.fillStyle=color;k.font='900 '+Math.round(c.height*.84)+'px "Noto Sans KR",sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(text,256,c.height*.52,491);
  const map=new THREE.CanvasTexture(c);map.anisotropy=4;
  const o=mesh(g,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z);o.rotation.y=ang;return o
 }
 const red=lit(0xcb160f,68),trim=lit(0x920907),dk=lit(0x1e2930),black=lit(0x0c1116),rubber=lit(0x181d21,8),sv=lit(0x96a3ae,74),wh=lit(0xe4e9eb,55),gold=lit(0xffbd13),yellow=lit(0xffdd36),glass=lit(0x162c3b,88),orange=lit(0xf58812),hose=lit(0xe6d8af);
 const PI=Math.PI;
 const item=(g,id)=>{const o=group(g);o.userData.item=id;return o};
 const hemi=new THREE.HemisphereLight(0xfffdf9,0x8f9ca9,.71);scene.add(hemi);
 for(const [x,y,z,i] of [[6,9,4,.65],[-4,6,-5,.49],[-7,2,4,.16]]){
  const l=new THREE.DirectionalLight(0xfffbf5,i);l.position.set(x,y,z);scene.add(l)
 }
 function shadow(x,z,w,d,alpha){
  const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d'),r=ctx.createRadialGradient(64,64,0,64,64,64);
  r.addColorStop(0,'rgba(13,24,33,'+alpha+')');r.addColorStop(.6,'rgba(19,32,42,'+alpha*.65+')');r.addColorStop(1,'rgba(28,49,66,0)');ctx.fillStyle=r;ctx.fillRect(0,0,128,128);
  const a=mesh(scene,new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}),x,.003,z);a.rotation.x=-PI/2
 }
 shadow(0,0,12.3,4.9,.45);shadow(0,0,10,3.2,.54);
 // 반사 유리와 도장면의 부드러운 하늘 반사
 const sky=document.createElement('canvas');sky.width=512;sky.height=256;
 const c=sky.getContext('2d'),gradient=c.createLinearGradient(0,0,0,256);
 for(let [t,s] of [[0,'#344554'],[.33,'#537595'],[.42,'#abc3d2'],[.485,'#d6ebff'],[.50,'#314959'],[.55,'#122338'],[.7,'#364757'],[1,'#788799']])gradient.addColorStop(t,s);
 c.fillStyle=gradient;c.fillRect(0,0,512,256);
 c.fillStyle='#425768';for(let i=0;i<41;i++)c.fillRect(i*13,118+Math.cos(i*7)*6,10,19);
 const skyTex=new THREE.CanvasTexture(sky);skyTex.mapping=THREE.EquirectangularReflectionMapping;
 for(let [m,r] of [[glass,.39],[red,.052],[sv,.28],[wh,.18]]){
   m.envMap=skyTex;m.combine=THREE.MixOperation;m.reflectivity=r
 }
 // 창 위의 하늘과 도로 반사. 좌우 창은 빛이 들어오는 방향이 다르다.
 function windowPane(w,h,x,y,z,yaw,lean=0){
  const surface=document.createElement('canvas');surface.width=512;surface.height=256;
  const pen=surface.getContext('2d'),grad=pen.createLinearGradient(0,0,0,256);
  for(let [t,color] of [[0,'#54778b'],[.33,'#344d62'],[.58,'#182d42'],[1,'#0f202f']])grad.addColorStop(t,color);
  pen.fillStyle=grad;pen.fillRect(0,0,512,256);
  pen.fillStyle='#dbfafe14';pen.beginPath();pen.moveTo(0,0);pen.lineTo(512,0);pen.lineTo(512,28);pen.lineTo(0,164);pen.fill();
  pen.fillStyle='#06182959';
  for(let i=0;i<15;i++){let v=130+32*Math.sin(i*6.7);pen.fillRect(i*36,v,37,256-v)}
  pen.fillStyle='#0b1d29';pen.fillRect(0,224,512,32);
  const a=mesh(G,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(surface)}),x,y,z);
  a.rotation.order='ZYX';a.rotation.y=yaw;a.rotation.z=lean
 }
 box(G,black,7.88,.36,1.9,0,.69,0);
 for(const x of [-2.19,2.88]){
  cyl(G,black,.16,2.3,x,.545,0,'z');
  for(const s of [-1,1]){
   const w=group(G,x,.54,s*1.02);if(s<0)w.rotation.y=PI;
   shadow(x,s*1.03,1.69,.98,.95);
   cyl(w,rubber,.535,.39,0,0,0,'z');
   ring(w,rubber,0,0,.142,.446,.092);
   for(let r of [.359,.39,.487])ring(w,dk,0,0,.224,r,.008);
   for(let j=0;j<3;j++)ring(w,black,0,0,(j-1)*.095,.531,.008);
   cyl(w,sv,.334,.06,0,0,.205,'z');ring(w,wh,0,0,.245,.307,.019);
   cyl(w,dk,.289,.03,0,0,.237,'z');cyl(w,sv,.212,.064,0,0,.252,'z');cyl(w,sv,.128,.085,0,0,.28,'z');
   for(let j=0;j<10;j++){
    const a=j*PI/5,b=Math.cos(a),c=Math.sin(a);
    cyl(w,wh,.021,.05,.168*b,.168*c,.291,'z');cyl(w,black,.037,.012,.255*b,.255*c,.254,'z')
   }
   box(w,rubber,.07,.54,.4,s*-.632,-.035,0);
   mesh(w,new THREE.TorusGeometry(.603,.045,8,42,PI),dk,0,0,.194)
  }
 }
 // 이중 캡과 앞 유리, 와이퍼, 라디에이터, 반사띠, 출동등
 bevel(G,red,2.68,1.79,2.41,2.617,2.018,0,.107);
 bevel(G,red,2.64,.143,2.4,2.603,2.893,0,.06);
 bevel(G,trim,2.39,.144,2.24,2.576,1.16,0,.05);
 box(G,red,.67,.59,2.35,3.603,.902,0);
 box(G,red,.855,.51,2.36,1.73,.9,0);
 bevel(G,black,.135,1.006,2.285,3.917,2.283,0,.06).rotation.z=.069;
 bevel(G,glass,.106,.912,2.211,3.961,2.293,0,.047).rotation.z=.069;
 windowPane(2.1,.796,4.019,2.292,0,PI/2,.069);
 box(G,0x385366,.024,.119,2.118,3.999,2.659,0).rotation.z=.069;
 bevel(G,dk,.17,.524,1.49,3.966,1.103,0,.065);
 for(let i=0;i<5;i++)box(G,sv,.022,.026,1.35,4.059,.934+i*.085,0);
 mark(G,'119',.615,.318,3.966,1.558,0,PI/2);
 bevel(G,sv,.282,.282,2.39,4.001,.627,0,.063);
 box(G,dk,.064,.155,.805,4.14,.607,0);
 mark(G,'소방 119',.592,.142,4.178,.623,0,PI/2,'#102635','#f5f6ea');
 const lights=item(G,'siren');
 box(lights,dk,.346,.087,1.944,3.521,3.004,0);
 for(let s of [-1,1]){
  const z=s*1.207,ang=s<0?PI:0;
  bevel(lights,lit(0xea170f,85),.306,.208,.658,3.524,3.133,s*.628,.065);
  for(let j=0;j<4;j++)box(lights,0xff7260,.014,.066,.083,3.68,3.152,s*(.419+j*.14));
  box(lights,sv,.284,.155,.299,3.52,3.102,s*.146);
  for(let j=0;j<5;j++)box(lights,black,.02,.012,.263,3.67,3.05+j*.024,s*.147);
  bevel(G,dk,.126,.37,.383,3.951,1.113,s*.95,.044);
  bevel(G,wh,.069,.229,.32,4.007,1.071,s*.95,.03);
  box(G,orange,.05,.066,.32,4.01,1.243,s*.95);
  box(G,wh,.026,.089,.301,4.147,.633,s*.913);
  rod(G,dk,.019,[4.071,1.827,s*.202],[4.07,2.018,s*.575]);
  rod(G,black,.024,[4.07,1.904,s*.099],[4.07,2.097,s*.97]);
  for(const [x,w] of [[3.216,1.126],[1.989,.968]]){
   box(G,trim,w+.084,1.464,.014,x,1.984,z);
   box(G,red,w+.046,1.437,.017,x,1.981,z+s*.009);
   bevel(G,black,w,.859,.069,x,2.291,z+s*.024,.032);
   bevel(G,glass,w-.079,.783,.064,x,2.293,z+s*.038,.026);
   windowPane(w-.125,.714,x,2.293,z+s*.071,ang);
   box(G,0x354c5a,w-.152,.068,.012,x,2.614,z+s*.076);
   box(G,dk,.222,.062,.037,x-w/2+.157,1.692,z+s*.041);
   box(G,sv,.191,.022,.042,x-w/2+.157,1.709,z+s*.048);
  }
  box(G,wh,2.48,.137,.019,2.618,1.353,z+s*.046);
  box(G,gold,2.48,.043,.019,2.618,1.226,z+s*.046);
  mark(G,'119',.69,.347,3.298,1.625,z+s*.046,ang);
  mark(G,'소 방',.67,.252,2.061,1.566,z+s*.047,ang);
  for(let i=0;i<2;i++){box(G,dk,.777,.105,.247,1.774,.58+i*.254,s*1.113);box(G,sv,.768,.041,.259,1.774,.64+i*.254,s*1.114)}
  curve(G,dk,.028,[[3.697,2.73,z],[3.937,2.611,s*1.462],[3.943,1.922,s*1.462],[3.752,1.873,z]]);
  bevel(G,black,.135,.417,.204,3.91,2.376,s*1.477,.055);
  box(G,sv,.029,.33,.157,3.838,2.38,s*1.477);
  bevel(G,black,.149,.161,.213,3.917,2.055,s*1.477,.04);
 }
 // 탱크와 양쪽 장비함
 const tank=item(G,'tank');
 box(tank,dk,5.18,2.09,1.46,-1.43,1.891,0);
 box(tank,red,5.2,.191,2.47,-1.43,2.952,0);
 box(tank,sv,5.19,.063,2.43,-1.43,3.078,0);
 cyl(tank,dk,.327,.075,-1.082,3.138,0);cyl(tank,sv,.302,.067,-1.082,3.192,0);
 for(let x of [-3.971,-2.274,-.585,1.109])box(G,red,.137,1.891,2.442,x,1.983,0);
 box(G,red,5.2,.093,2.455,-1.43,1.131,0);
 for(let sd of [1,-1]){
  const z=sd*1.24;
  for(const [x,w] of [[-3.438,1.119],[-.24,2.785]]){
   box(G,red,w,.5,2.348,x,.83,0);
   box(G,sv,w,.104,.247,x,.56,sd*1.132);
   box(G,gold,w,.089,.027,x,.846,sd*1.184)
  }
  box(G,gold,5.11,.063,.022,-1.43,2.959,z);
  for(let x of [-3.8,-2.39,-.59,.986])box(G,wh,.234,.083,.032,x,2.968,z+sd*.022);
  mark(G,'화성바른초  •  안전 체험',1.959,.244,-.26,.846,sd*1.205,sd>0?0:PI,'#ffffff','#ab1511');
  for(let x of [-3.117,-1.425,.265]){
   const i=T.bays.length%3;
   const mount=group(G,x,1.175,sd*.792);
   if(sd<0)mount.rotation.y=PI;
   const items=group(mount);
   const sh=group(mount,0,1.668,.394);
   const bay={sh,items,i,sd,x,open:false,k:0,mount};T.bays.push(bay);
   sh.userData.bay=bay;
   box(sh,sv,1.525,1.664,.062,0,-.832,0);
   for(let j=0;j<18;j++){
    const y=-.024-j*.09;
    box(sh,0x63757d,1.527,.012,.014,0,y,.033);
    box(sh,0xd2dce1,1.527,.01,.015,0,y-.014,.032)
   }
   box(sh,dk,.539,.1,.07,0,-1.509,.058);
   box(sh,wh,.453,.048,.105,0,-1.502,.091);
   for(let s of [-1,1])box(mount,sv,.038,1.66,.083,s*.764,.832,.376);
   box(mount,dk,1.53,1.681,.032,0,.835,-.042);
   const latch=box(mount,black,1.511,.076,.064,0,1.642,.418);latch.userData.bay=bay;
   if([0,1].includes(i)||sd<0)box(items,sv,1.482,.066,.408,0,.797,.148);
   items.visible=false
  }
 }
 const bay=(s,i)=>T.bays.find(b=>b.sd===s&&b.i===i).items;
 for(const b of T.bays)box(b.items,0x465866,1.50,1.64,.012,0,.82,-.021);
 let g=item(bay(1,0),'hose');
 for(let j=0;j<2;j++)for(let x of [-.371,.371]){
  let y=.382+j*.802;cyl(g,hose,.351,.244,x,y,.168,'z');
  for(let i=0;i<8;i++)ring(g,0xbba881,x,y,.29,.08+i*.034,.008);
  cyl(g,dk,.075,.266,x,y,.175,'z');box(g,sv,.132,.07,.16,x+.141,y-.278,.237)
 }
 g=item(bay(1,1),'nozzle');
 for(let x of [-.43,0,.43]){
  cyl(g,dk,.096,.563,x,1.17,.156);cyl(g,sv,.13,.097,x,.9,.156);cyl(g,red,.117,.096,x,1.389,.156);cyl(g,sv,.058,.115,x,1.487,.156);
  box(g,dk,.092,.238,.082,x+.088,1.094,.163).rotation.z=.48
 }
 g=item(bay(1,1),'axe');rod(g,orange,.054,[-.541,.083,.17],[.303,.627,.17]);box(g,red,.21,.324,.16,.354,.645,.172).rotation.z=.55;rod(g,wh,.034,[.001,.079,.15],[.673,.474,.15]);
 g=item(bay(1,2),'reel');cyl(g,red,.69,.305,0,.813,.132,'z');
 for(let j=0;j<9;j++)ring(g,rubber,0,.813,.297,.171+j*.055,.03);
 cyl(g,sv,.148,.244,0,.813,.215,'z');
 for(let a=0;a<6;a++)rod(g,red,.024,[0,.813,.342],[Math.cos(a*PI/3)*.64,.813+Math.sin(a*PI/3)*.64,.342]);
 g=item(bay(-1,0),'scba');
 for(let x of [-.444,0,.444]){box(g,black,.336,.656,.072,x,1.179,.033);cyl(g,gold,.128,.58,x,1.173,.207);for(let y of [1,1.31])cyl(g,dk,.133,.051,x,y,.207);cyl(g,sv,.058,.083,x,1.5,.207)}
 g=item(bay(-1,0),'suit');
 for(let x of [-.343,.343]){bevel(g,0xb99451,.62,.315,.337,x,.205,.137,.057);box(g,yellow,.621,.058,.342,x,.246,.137);cyl(g,gold,.245,.054,x,.428,.171);mesh(g,new THREE.SphereGeometry(.21,20,12,0,PI*2,0,PI/2),gold,x,.445,.157)}
 g=item(bay(-1,1),'gen');bevel(g,gold,1.21,.526,.325,0,.365,.158,.069);box(g,black,.961,.368,.08,0,.369,.307);cyl(g,sv,.144,.064,-.236,.368,.355,'z');box(g,wh,.334,.182,.02,.25,.39,.358);
 g=item(bay(-1,1),'rescue');cyl(g,orange,.145,.841,-.172,1.23,.16,'x');for(let s of [1,-1])rod(g,sv,.064,[.19,1.23,.16],[.643,1.23+s*.232,.16]);
 g=item(bay(-1,2),'suction');
 for(let y of [.23,.57]){cyl(g,rubber,.149,1.359,0,y,.173,'x');for(let x of [-.628,.628])cyl(g,sv,.168,.106,x,y,.173,'x');for(let j=0;j<11;j++)ring(g,dk,-.526+j*.101,y,.173,.145,.013,'x')}
 g=item(bay(-1,2),'key');for(let x of [-.333,.333]){cyl(g,sv,.042,.62,x,1.178,.154);cyl(g,sv,.044,.513,x,1.488,.16,'x');box(g,sv,.164,.127,.136,x,.913,.154)}
 // 후면 펌프 조작판과 유량계, 방수구
 g=item(G,'pump');box(g,sv,.12,1.646,1.939,-4.029,2.008,0);
 box(g,dk,.065,.551,1.653,-4.111,2.455,0);
 for(let z of [-.587,-.212,.212,.587]){
  cyl(g,black,.171,.116,-4.16,2.45,z,'x');cyl(g,wh,.138,.118,-4.169,2.45,z,'x');
  for(let j=0;j<11;j++){
   let a=(j-5)*.43,b=Math.cos(a),s=Math.sin(a);rod(g,black,.005,[-4.234,2.45+b*.096,z+s*.096],[-4.234,2.45+b*.125,z+s*.125])
  }
  const ang=z*1.82;
  rod(g,red,.009,[-4.239,2.45,z],[-4.239,2.45+Math.cos(ang)*.103,z+Math.sin(ang)*.103]);
  cyl(g,black,.021,.021,-4.242,2.45,z,'x')
 }
 for(let z of [-.585,0,.585]){
  cyl(g,dk,.215,.282,-4.186,1.536,z,'x');cyl(g,sv,.171,.316,-4.213,1.536,z,'x');
  cyl(g,black,.125,.329,-4.23,1.536,z,'x');ring(g,red,-4.219,1.963,z,.131,.025,'x');
  for(let a=0;a<3;a++)rod(g,red,.018,[-4.219,1.963,z],[-4.219,1.963+.131*Math.cos(2*a*PI/3),z+.131*Math.sin(2*a*PI/3)])
 }
 for(let s of [-1,1]){box(G,trim,.071,1.61,.202,-4.073,2.021,1.068*s);[orange,red,wh].forEach((m,i)=>box(G,m,.044,.147,.169,-4.126,1.42+i*.18,s*1.068))}
 box(G,sv,.378,.143,2.36,-4.093,.813,0);
 box(G,red,.091,.29,2.246,-4.054,1.034,0);
 for(let s of [-1,1])for(let j=0;j<4;j++)box(G,yellow,.014,.266,.097,-4.109,1.034,s*(.425+.196*j)).rotation.x=s*.58;
 mark(G,'펌프 조작부',.958,.13,-4.132,2.805,0,-PI/2,'#ffffff','#293337');
 mark(G,'119',.607,.266,-4.113,1.037,0,-PI/2);
 g=item(G,'ladder');
 for(let j=0;j<2;j++){
  for(let z of [.485,1.021])box(g,sv,4.835,.09,.065,-1.393,3.207+.114*j,z);
  for(let i=0;i<15;i++)cyl(g,wh,.03,.505,-3.61+i*.32,3.218+.114*j,.749,'z')
 }
 g=item(G,'cannon');cyl(g,dk,.241,.234,.131,3.195,-.481);
 curve(g,red,.102,[[.131,3.181,-.481],[.131,3.51,-.481],[.265,3.599,-.481],[.66,3.693,-.481]]);
 rod(g,sv,.087,[.6,3.681,-.481],[1.301,3.887,-.481]);rod(g,dk,.108,[1.131,3.834,-.481],[1.345,3.899,-.481]);
 for(let s of [-1,1]){rod(g,red,.025,[.259,3.592,-.481+s*.119],[-.254,3.631,-.481+s*.119])}
 for(let z of [-.967,-.522]){
  g=item(G,'suction');cyl(g,rubber,.124,3.337,-2.137,3.269,z,'x');for(let x of [-3.748,-.52])cyl(g,sv,.146,.114,x,3.269,z,'x')
 }
 const bar=document.createElement('div');bar.className='hlBar';main.before(bar);
 styles.textContent+=`
 #hsl .hlBar{display:flex;justify-content:center;gap:6px;padding:8px;flex-wrap:wrap;background:#f4f8fa}
 #hsl .hlBar button{font-size:14px;padding:6px 12px}
 #hsl .hlCatalog{position:absolute;inset:0;background:#f7fafc;padding:14px;z-index:2;overflow:auto}
 #hsl .hlCatalog>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;max-width:790px;margin:12px auto}
 #hsl .hlCatalog h3{text-align:center;margin:5px}
 @media(max-width:590px),(max-height:480px){#hsl .hlBar{gap:4px;padding:5px}#hsl .hlBar button{font-size:13px;padding:5px 9px;min-height:40px}}
 `;
 const btn=(p,t,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=f;p.append(b);return b};
 let dirty=true,focus=new V(0,1.86,0),target=focus.clone(),toYaw=T.yaw,toPitch=T.pitch,toZoom=1;
 function pose(y,p,z=1,point=new V(0,1.86,0)){
  toYaw=T.yaw+Math.atan2(Math.sin(y-T.yaw),Math.cos(y-T.yaw));toPitch=p;toZoom=z;target.copy(point);dirty=true
 }
 function describe(id){
  T.found.add(id);count.textContent=T.found.size+' / 15 발견';
  const it=ITEMS[id];show(it[0],it[1]+(T.found.size===15?'<br><br>장비 15가지를 모두 살펴봤어요!':''),'계속 살펴보기');
 }
 function normal(){tell('은색 셔터를 눌러 장비함을 열어 보세요.','끌어서 회전 · 두 손가락이나 휠로 확대 · 실제 장비 배치는 차량마다 달라요.')}
 function setBay(b){
  b.open=!b.open;
  if(b.open){
   pose(b.sd>0?0:PI,.084,(cam.aspect<1?2.38:1.83),new V(b.x,1.94,b.sd*.86));
   tell('장비를 눌러 쓰임새를 알아보세요.','위쪽 검은 손잡이를 누르면 칸이 닫혀요. 전체 모습은 ‘전체’를 눌러요.')
  }else{pose(b.sd>0?0:PI,.16);normal()}
  dirty=true
 }
 [['전체',.68,.255],['왼쪽',0,.13],['오른쪽',PI,.13],['뒤',-PI/2,.13],['위',.14,1.18]].forEach(([t,y,p])=>btn(bar,t,()=>{pose(y,p,t==='뒤'?1.01:1);normal()}));
 const all=btn(bar,'모두 열기',()=>{
  const open=T.bays.some(b=>!b.open);T.bays.forEach(b=>b.open=open);
  pose(Math.cos(T.yaw)>0?0:PI,.15);
  if(open)tell('열린 칸의 장비를 눌러 보세요.','반대쪽으로 돌리면 다른 장비가 보여요.');else normal()
 });
 const catalog=document.createElement('div');catalog.className='hlCatalog';catalog.hidden=true;main.append(catalog);
 const list=btn(bar,'장비 목록',()=>{
  catalog.hidden=!catalog.hidden;list.textContent=catalog.hidden?'장비 목록':'목록 닫기';
  if(catalog.hidden){normal();return}
  tell('살펴보고 싶은 장비를 골라 보세요.','확인한 장비는 이름 앞에 표시가 생겨요.')
  catalog.innerHTML='<h3>소방 장비 15가지</h3><div></div>';
  Object.entries(ITEMS).forEach(([id,it],i)=>btn(catalog.lastChild,(T.found.has(id)?'✓ ':'')+it[0],()=>{
   catalog.hidden=true;list.textContent='장비 목록';
   if(i<10){const b=T.bays[[0,1,1,2,3,3,4,4,5,5][i]];b.open=false;setBay(b)}
   else if(i===10)pose(-PI/2,.12,1.18,new V(-3.6,1.98,0));
   else pose(.32,i===14?.55:1.12,1);
   describe(id)
  }))
 });
 const ray=new THREE.Raycaster(),pts=new Map();let pinch=0,tap=null;
 function pick(e){
  const q=cv.getBoundingClientRect();
  ray.setFromCamera({x:2*(e.clientX-q.left)/q.width-1,y:1-2*(e.clientY-q.top)/q.height},cam);
  const hit=ray.intersectObject(G,true).find(h=>{for(let a=h.object;a;a=a.parent)if(!a.visible)return false;return true});
  if(!hit)return;
  for(let o=hit.object;o;o=o.parent){
   if(o.userData.bay){setBay(o.userData.bay);return}
   if(o.userData.item){describe(o.userData.item);return}
  }
  tell('은색 장비함과 지붕, 뒤쪽 펌프를 찾아보세요.','장비 목록에서도 원하는 도구를 골라 살펴볼 수 있어요.')
 }
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);tap=pts.size===1?[e.clientX,e.clientY]:null;pinch=0};
 cv.onpointermove=e=>{
  if(!pts.has(e.pointerId))return;
  let [x,y]=pts.get(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(tap&&Math.hypot(tap[0]-e.clientX,tap[1]-e.clientY)>6)tap=null;
  if(pts.size===1&&!tap){
   toYaw-=.008*(e.clientX-x);toPitch=clamp(toPitch+.007*(e.clientY-y),.035,1.47)
  }else if(pts.size===2){
   let [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);
   if(pinch)toZoom=clamp(toZoom*d/pinch,.69,2.45);pinch=d
  }dirty=true
 };
 cv.onpointerup=e=>{if(tap&&pts.has(e.pointerId))pick(e);tap=null;pts.delete(e.pointerId);pinch=0};
 cv.onpointercancel=cv.onlostpointercapture=e=>{pts.delete(e.pointerId);pinch=0;tap=null};
 cv.onwheel=e=>{e.preventDefault();toZoom=clamp(toZoom*Math.exp(-.001*e.deltaY),.69,2.45);dirty=true};
 LN.key=e=>{if(e.code==='ArrowLeft')toYaw+=.19;if(e.code==='ArrowRight')toYaw-=.19;if(e.code==='ArrowUp')toPitch=clamp(toPitch+.14,.04,1.46);if(e.code==='ArrowDown')toPitch=clamp(toPitch-.14,.04,1.46);dirty=true};
 function resize(){
  let w=main.clientWidth,h=main.clientHeight;
  cam.aspect=w/Math.max(h,1);cam.updateProjectionMatrix();gl.setSize(w,h,false);dirty=true
 }
 const observer=new ResizeObserver(resize);observer.observe(main);
 resize();normal();count.textContent='0 / 15 발견';
 let last=0;
 function frame(now){
  requestAnimationFrame(frame);
  const m=1-Math.exp(-Math.min(60,now-last)*.013);last=now;
  if(!dirty||document.hidden)return;dirty=false;
  all.textContent=T.bays.some(b=>!b.open)?'모두 열기':'모두 닫기';
  for(let b of T.bays){
   const target=+b.open;
   b.k+=(target-b.k)*m;if(Math.abs(b.k-target)<.001)b.k=target;else dirty=true;
   b.sh.scale.y=1-b.k*.935;b.items.visible=b.k>0
  }
  for(let [k,a] of [['yaw',toYaw],['pitch',toPitch],['zoom',toZoom]]){
   T[k]+=(a-T[k])*m;if(Math.abs(a-T[k])>.0005)dirty=true;else T[k]=a
  }
  focus.lerp(target,m);if(focus.distanceTo(target)>.001)dirty=true;
  const cp=Math.cos(T.pitch),sp=Math.sin(T.pitch),sy=Math.sin(T.yaw),cy=Math.cos(T.yaw);
  const fit=Math.max((4.58*Math.abs(cy)+1.67*Math.abs(sy))/cam.aspect,2.16*cp+sp*(4.32*Math.abs(sy)+1.42*Math.abs(cy)));
  const d=(fit/Math.tan(cam.fov*PI/360)+1.96+Math.abs(sy)*1.3)/T.zoom;
  cam.position.set(sy*cp*d,sp*d,cy*cp*d).add(focus);cam.lookAt(focus);gl.render(scene,cam)
 }
 requestAnimationFrame(frame)
}
LN.ext=()=>launch('ext');LN.truck=()=>launch('truck');
if($('btnExt'))$('btnExt').onclick=LN.ext;
if($('btnTruck'))$('btnTruck').onclick=LN.truck;
const param=new URLSearchParams(location.search).get('mode');
if(['ext','truck'].includes(param))launch(param);
})();
