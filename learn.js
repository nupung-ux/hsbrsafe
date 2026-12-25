/* 화성바른초 안전 체험 2.2 | 직접 조작형 학습 화면
 * 기존 메뉴의 DOM과 이벤트 연결을 유지한다. 아래 두 모드는 일반 웹 페이지에서도 미리 볼 수 있다. */
(function(){
'use strict';
const $=id=>document.getElementById(id),demo=!!window.HSBR_PREVIEW;
const S=window.SAFE, LN=window.LEARN={mode:null};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
/* 화면을 닫을 때 떼어 낼 것들 */
let offs=[];const on=(t,ev,f,o)=>{t.addEventListener(ev,f,o);offs.push(()=>t.removeEventListener(ev,f,o))};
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
  $('btnEnter').after(row);row.children[0].onclick=()=>LN.ext();row.children[1].onclick=()=>LN.truck();
  menu.querySelector('[data-go="1"]').textContent='← 캐릭터 선택';
 }
}
let root,main,msg,count,modal;
const home=()=>{if(!demo){LN.close();if(typeof startStep==='function')startStep(0);return}const url=new URL(location.href);url.searchParams.delete('mode');url.searchParams.delete('room');url.searchParams.delete('fire');url.searchParams.delete('sel');location.href=url.href;};
function tell(t,sub=''){msg.innerHTML=t+(sub?'<small>'+sub+'</small>':'')}
function show(title,html,action,cb,extra){
 const prev=document.activeElement;
 modal.hidden=false;modal.innerHTML='<article role="dialog" aria-modal="true" aria-labelledby="hlTitle"><h2 id="hlTitle">'+title+'</h2><p>'+html+'</p>'+(extra?'<button type="button" class="hlGo" data-op>'+extra[0]+'</button>':'')+'<button type="button" data-close'+(extra?'':' class="hlGo"')+'>'+action+'</button></article>';
 const ok=modal.querySelector('[data-close]'),op=modal.querySelector('[data-op]'),shut=()=>{modal.hidden=true;prev?.focus?.()};
 /* 장비를 누른 손가락이 떨어지면서 방금 뜬 단추까지 눌리는 일을 막는다 */
 const t0=performance.now(),late=()=>performance.now()-t0>380;
 (op||ok).focus();ok.onclick=()=>{if(!late())return;shut();if(cb)cb()};if(op)op.onclick=()=>{if(!late())return;shut();extra[1]()};
}
function launch(mode){
 if(LN.mode||LN.world)return;LN.mode=mode;
 $('start').hidden=true;
 if(!demo){window.INTRO?.stop();document.body.classList.add('landing');}
 root=document.createElement('section');root.id='hsl';root.lang='ko';
 root.innerHTML='<div class="hlTop"><button type="button" id="hlHome">← 처음</button><strong>'+(mode==='ext'?'소화기 사용법':'119 소방펌프차')+'</strong><span id="hlCount"></span></div><div class="hlMain"></div><div class="hlMsg" aria-live="polite"></div><div class="hlModal" hidden></div>';
 document.body.append(root);main=root.querySelector('.hlMain');msg=root.querySelector('.hlMsg');count=$('hlCount');modal=root.querySelector('.hlModal');$('hlHome').onclick=home;
 on(window,'keydown',e=>{
  if(!modal.hidden){if(e.key==='Tab'){e.preventDefault();const b=[...modal.querySelectorAll('button')];b[(b.indexOf(document.activeElement)+1)%b.length].focus()}if(e.key==='Escape')modal.querySelector('[data-close]').click();e.stopImmediatePropagation();return}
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
 on(window,'blur',release);on(document,'visibilitychange',release);
 LN.key=e=>{
  if(X.done)return;
  if(['Space','Enter','ArrowRight','ArrowLeft'].includes(e.code))e.preventDefault();
  if(['Space','Enter'].includes(e.code)&&!e.repeat){if(X.step<3)step(X.step+1);else spray()}
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){goal=clamp(goal+(e.code==='ArrowLeft'?-18:18),598,872);place()}
 };
 on(window,'keyup',e=>{if(['Enter','Space'].includes(e.code)){X.hold=false;place()}},true);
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
  if(svg.isConnected)requestAnimationFrame(tick)
 }
 layout();step(0);const ro=new ResizeObserver(layout);ro.observe(main);offs.push(()=>ro.disconnect());requestAnimationFrame(tick);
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
  const it=ITEMS[id];stopOp();show(it[0],it[1]+(T.found.size===15?'<br><br>장비 15가지를 모두 살펴봤어요!':''),'계속 살펴보기',null,OPS[id]?['작동해 보기',()=>runOp(id)]:null);
 }
 function normal(){tell('은색 셔터를 눌러 장비함을 열어 보세요.','장비를 누르면 설명이 나오고, 작동해 볼 수 있어요. 끌면 돌아가요. 실제 장비 배치는 차량마다 달라요.')}
 function setBay(b){
  b.open=!b.open;
  if(b.open){
   pose(b.sd>0?0:PI,.084,(cam.aspect<1?2.38:1.83),new V(b.x,1.94,b.sd*.86));
   tell('장비를 눌러 쓰임새를 알아보세요.','위쪽 검은 손잡이를 누르면 칸이 닫혀요. 전체 모습은 ‘전체’를 눌러요.')
  }else{pose(b.sd>0?0:PI,.16);normal()}
  dirty=true
 }
 [['전체',.68,.255],['왼쪽',0,.13],['오른쪽',PI,.13],['뒤',-PI/2,.13],['위',.14,1.18]].forEach(([t,y,p])=>btn(bar,t,()=>{stopOp();pose(y,p,t==='뒤'?1.01:1);normal()}));
 const all=btn(bar,'모두 열기',()=>{
  const open=T.bays.some(b=>!b.open);T.bays.forEach(b=>b.open=open);
  pose(Math.cos(T.yaw)>0?0:PI,.15);
  if(open)tell('열린 칸의 장비를 눌러 보세요.','반대쪽으로 돌리면 다른 장비가 보여요.');else normal()
 });
 const catalog=document.createElement('div');catalog.className='hlCatalog';catalog.hidden=true;main.append(catalog);
 const list=btn(bar,'장비 목록',()=>{stopOp();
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
 list.dataset.list=1;
 /* ---------- 장비 작동해 보기: 설명 카드의 "작동해 보기"를 누르면 그 장비가 몇 초 동안 움직인다 ---------- */
 const WN=1600,wpos=new Float32Array(WN*3),wvel=new Float32Array(WN*3),wlife=new Float32Array(WN),wgrav=new Float32Array(WN);
 for(let i=0;i<WN;i++)wpos[i*3+1]=-99;
 const wgeo=new THREE.BufferGeometry();wgeo.setAttribute('position',new THREE.BufferAttribute(wpos,3));
 const dotTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const k=c.getContext('2d'),r=k.createRadialGradient(16,16,1,16,16,15);r.addColorStop(0,'rgba(235,248,255,1)');r.addColorStop(.35,'rgba(96,176,255,.95)');r.addColorStop(1,'rgba(40,128,240,0)');k.fillStyle=r;k.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)})();
 const wmat=new THREE.PointsMaterial({map:dotTex,color:0xffffff,size:.3,transparent:true,depthWrite:false,opacity:.95});
 const water=new THREE.Points(wgeo,wmat);water.frustumCulled=false;scene.add(water);
 let wi=0,acc=0;
 function emit(o,d,speed,spread,n,life=1.1,grav=6){
  for(let k=0;k<n;k++){
   const i=wi=(wi+1)%WN,j=()=>(Math.random()-.5)*2*spread;
   wpos[i*3]=o.x;wpos[i*3+1]=o.y;wpos[i*3+2]=o.z;
   wvel[i*3]=(d.x+j())*speed;wvel[i*3+1]=(d.y+j())*speed;wvel[i*3+2]=(d.z+j())*speed;
   wlife[i]=life*(.7+Math.random()*.5);wgrav[i]=grav
  }
 }
 function stepWater(dt){
  for(let i=0;i<WN;i++){
   if(wlife[i]<=0)continue;
   wlife[i]-=dt;wvel[i*3+1]-=wgrav[i]*dt;
   wpos[i*3]+=wvel[i*3]*dt;wpos[i*3+1]+=wvel[i*3+1]*dt;wpos[i*3+2]+=wvel[i*3+2]*dt;
   if(wlife[i]<=0||wpos[i*3+1]<.01){wlife[i]=0;wpos[i*3+1]=-99}
  }
  wgeo.attributes.position.needsUpdate=true
 }
 const rate=(perSec,dt)=>{acc+=perSec*dt;const n=Math.floor(acc);acc-=n;return n};
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 const FX=group(scene);let OP=null,saved=[],au=null;
 const keep=o=>{saved.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone(),o.visible]);return o};
 const itemOf=id=>{let f=null;G.traverse(o=>{if(!f&&o.userData.item===id)f=o});return f};
 const bayOf=id=>T.bays.find(b=>{let f=false;b.items.traverse(o=>{if(o.userData.item===id)f=true});return f});
 const wp=(o,x,y,z)=>{o.updateWorldMatrix(true,false);return o.localToWorld(new V(x,y,z))};
 /* 부모의 XY 평면에서 (cx,cy)를 축으로 돌리기 */
 function spinZ(g,cx,cy,a){g.rotation.z=a;g.position.x=cx-(cx*Math.cos(a)-cy*Math.sin(a));g.position.y=cy-(cx*Math.sin(a)+cy*Math.cos(a))}
 /* a에서 b까지 자라나는 관(호스) */
 function grow(a,b,r,m){
  const dir=b.clone().sub(a),len=dir.length();dir.normalize();
  const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,12),material(m));o.quaternion.setFromUnitVectors(new V(0,1,0),dir);FX.add(o);
  const tip=new THREE.Mesh(new THREE.CylinderGeometry(r*1.5,r*1.1,r*4,12),material(sv));tip.quaternion.copy(o.quaternion);FX.add(tip);
  return k=>{k=Math.max(.001,k);o.scale.y=len*k;o.position.copy(a).addScaledVector(dir,len*k/2);tip.position.copy(a).addScaledVector(dir,len*k)}
 }
 function siren(go){
  try{
   if(go){
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    const a=new C(),o=a.createOscillator(),g=a.createGain();o.type='triangle';g.gain.value=.045;o.connect(g);g.connect(a.destination);
    for(let i=0;i<12;i++)o.frequency.setValueAtTime(i%2?660:880,a.currentTime+i*.5);
    o.start();au={a,o}
   }else if(au){au.o.stop();au.a.close();au=null}
  }catch(e){au=null}
 }
 /* 장비함 안의 장비: 그 칸을 열고 비스듬히 바라본다 */
 function openBay(id,zoom=1.25){
  const b=bayOf(id);b.open=true;
  pose((b.sd>0?0:PI)+b.sd*.62,.2,cam.aspect<1?zoom*1.15:zoom,new V(b.x-.9,1.3,b.sd*1.7));return b
 }
 const outOf=b=>new V(0,0,b.sd);
 const OPS={
  hose:{say:['호스를 길게 펴고 물을 뿌려요','호스를 여러 개 이어서 불이 난 곳까지 물을 보내요.'],start(){
   const b=openBay('hose'),a=wp(b.items,-.37,.2,.55);a.y=.07;
   const e=a.clone().add(new V(-1.5,0,b.sd*2.3)),ln=grow(a,e,.055,hose),d=new V(-.45,.5,b.sd*.75).normalize(),o=e.clone().setY(.2);
   return (t,dt)=>{const k=ease(t/1.3);ln(k);if(k>=1)emit(o,d,6.5,.05,rate(520,dt))}}},
  nozzle:{say:['관창으로 물줄기를 바꿔요','곧게 멀리 쏘다가, 넓게 퍼지는 물로 바꿀 수 있어요.'],start(){
   const b=openBay('nozzle'),g=keep(itemOf('nozzle')),o=wp(b.items,0,1.2,.95),d=new V(-.5,.32,b.sd*.8).normalize();
   return (t,dt)=>{g.position.z=.5*ease(t/.6);const wide=Math.floor(t/1.5)%2===1;
    if(t>.6)emit(o,d,wide?4.5:7,wide?.3:.03,rate(wide?620:480,dt),wide?.8:1.1);
    tell(wide?'넓게 퍼지는 물: 뜨거운 열을 막아요':'곧은 물줄기: 멀리까지 닿아요','관창 끝을 돌려서 물 모양을 바꿔요.')}}},
  axe:{say:['도끼로 문을 열어요','잠긴 문이나 창을 열고 들어가 사람을 구해요.'],start(){
   openBay('axe',1.5);const g=keep(itemOf('axe'));
   return t=>{const k=ease(t/.6);spinZ(g,-.54,.08,k*(-.15+.55*Math.abs(Math.sin(Math.max(0,t-.6)*3.4))));g.position.z=.6*k}}},
  reel:{say:['호스 릴이 빙글빙글 풀려요','잡아당기면 바로 풀려서 빨리 물을 뿌릴 수 있어요.'],start(){
   const b=openBay('reel'),g=keep(itemOf('reel')),a=wp(b.items,0,.2,.5);
   const e=a.clone().add(new V(-1.2,-.1,b.sd*2.1)),ln=grow(a,e,.035,rubber),d=new V(-.5,.45,b.sd*.75).normalize();
   return (t,dt)=>{const k=ease(t/1.6);spinZ(g,0,.813,-t*5*(k<1?1:.25));ln(k);if(k>=1)emit(e,d,5.5,.05,rate(420,dt))}}},
  scba:{say:['공기통에서 깨끗한 공기가 나와요','연기 속에서도 마스크로 숨을 쉴 수 있어요.'],start(){
   const b=openBay('scba',1.5),g=keep(itemOf('scba')),up=new V(0,1,0);
   return (t,dt)=>{g.position.z=.45*ease(t/.6);g.position.y=.03*Math.sin(t*9);
    if(t>.6)for(const x of [-.444,0,.444])emit(wp(g,x,1.56,.21),up,1.3,.45,rate(34,dt),.75,-.6)}}},
  suit:{say:['방화복과 헬멧을 입어요','뜨거운 열과 떨어지는 물건으로부터 몸과 머리를 지켜 줘요.'],start(){
   openBay('suit',1.5);const g=keep(itemOf('suit'));
   return t=>{g.position.z=.5*ease(t/.6);g.position.y=.22*Math.abs(Math.sin(Math.max(0,t-.6)*3.2))}}},
  gen:{say:['발전기를 켜서 조명을 밝혀요','밤이나 어두운 곳을 환하게 비춰요.'],start(){
   const b=openBay('gen',1.35),g=keep(itemOf('gen')),o=wp(b.items,.25,.42,.4);
   const cone=new THREE.Mesh(new THREE.ConeGeometry(1.5,3.4,28,1,true),new THREE.MeshBasicMaterial({color:0xfff1a8,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));
   const d=new V(-.35,-.28,b.sd*.9).normalize();cone.quaternion.setFromUnitVectors(new V(0,-1,0),d);cone.position.copy(o).addScaledVector(d,1.7);FX.add(cone);
   const lamp=new THREE.PointLight(0xfff0b0,0,9);lamp.position.copy(o).addScaledVector(d,.6);FX.add(lamp);
   const pool=new THREE.Mesh(new THREE.CircleGeometry(1.5,32),new THREE.MeshBasicMaterial({color:0xfff3b5,transparent:true,opacity:0,depthWrite:false}));pool.rotation.x=-PI/2;pool.position.set(o.x+d.x*3,.02,o.z+d.z*3);FX.add(pool);
   return t=>{const k=ease((t-.7)/.5);g.position.x=.006*Math.sin(t*70);hemi.intensity=.71-.4*k;main.style.background=k>.5?'radial-gradient(ellipse at 50% 38%,#8d9aa6,#5e6c79 78%,#4a5865)':'';
    cone.material.opacity=.26*k;pool.material.opacity=.5*k;lamp.intensity=1.6*k}}},
  rescue:{say:['구조 장비가 벌어졌다 오므려져요','찌그러진 문을 벌리거나 쇠를 잘라 갇힌 사람을 구해요.'],start(){
   openBay('rescue',1.5);const g=keep(itemOf('rescue')),arms=g.children.slice(1,3).map(keep),pv=new V(.19,1.23,.16),zq=new THREE.Quaternion(),az=new V(0,0,1);
   const base=arms.map(o=>[o.position.clone().sub(pv),o.quaternion.clone()]);
   return t=>{g.position.z=.5*ease(t/.6);const a=.38*Math.sin(Math.max(0,t-.6)*2.6);
    arms.forEach((o,i)=>{zq.setFromAxisAngle(az,(i?-1:1)*a);o.position.copy(base[i][0]).applyQuaternion(zq).add(pv);o.quaternion.copy(zq).multiply(base[i][1])})}}},
  suction:{say:['흡수관으로 물을 빨아들여요','소화전이나 저수지의 물을 소방차로 끌어와요.'],start(){
   const b=openBay('suction'),g=keep(itemOf('suction'));
   return (t,dt)=>{g.position.z=.55*ease(t/.6);if(t<.6)return;
    for(const y of [.23,.57]){const o=wp(g,.72,y+.2,.36),e=wp(g,-.72,y+.2,.36),d=e.sub(o).normalize();emit(o.setZ(o.z),d,2.6,.05,rate(140,dt),.5,0)}}}},
  key:{say:['도구로 소화전을 열어요','소방차의 물이 모자라면 소화전에서 물을 받아요.'],start(){
   const b=openBay('key',1.4),g=keep(itemOf('key')),o=wp(b.items,-.5,.06,1.5),up=new V(0,1,0);o.y=.05;
   return (t,dt)=>{const k=ease(t/.6);g.position.z=.55*k;spinZ(g,0,1.2,k*.8*Math.sin(Math.max(0,t-.6)*4));g.position.z=.55*k;if(t>1.3)emit(o,up,4.2,.2,rate(380,dt),.9)}}},
  pump:{say:['펌프가 물을 세게 밀어 내요','계기판 바늘이 올라가면 물이 세게 나와요.'],start(){
   pose(-PI/2+.55,.22,1.45,new V(-5.2,1.6,0));
   const g=itemOf('pump'),nd=g.children.filter(o=>o.geometry&&o.geometry.parameters&&o.geometry.parameters.radiusTop===.009).map(keep),xq=new THREE.Quaternion(),ax=new V(1,0,0);
   const base=nd.map((o,i)=>{const c=new V(-4.239,2.45,[-.587,-.212,.212,.587][i]);return [c,o.position.clone().sub(c),o.quaternion.clone()]}),d=new V(-1,.22,0).normalize();
   return (t,dt)=>{const a=1.5*ease(t/1.4)+.06*Math.sin(t*14);
    nd.forEach((o,i)=>{xq.setFromAxisAngle(ax,(i%2?1:-1)*a);o.position.copy(base[i][1]).applyQuaternion(xq).add(base[i][0]);o.quaternion.copy(xq).multiply(base[i][2])});
    if(t>1)for(const z of [-.585,0,.585])emit(new V(-4.42,1.536,z),d,5.5,.05,rate(230,dt),1)}}},
  ladder:{say:['사다리를 세워요','높은 곳에 올라가거나 창문으로 사람을 구할 때 써요.'],start(){
   pose(.62,.26,1.05,new V(-1.2,3.3,0));const g=keep(itemOf('ladder'));
   return t=>{const k=ease(t/2.2);spinZ(g,-3.81,3.21,.95*k);g.position.x+=1.1*ease((t-1)/2)}}},
  cannon:{say:['방수포가 물을 멀리 쏘아요','차 위에서 많은 물을 한꺼번에 멀리 보내요.'],start(){
   pose(.95,.3,.95,new V(3.2,3.1,0));const g=keep(itemOf('cannon')),c=new V(.131,0,-.481),lo=new V(.93,.37,0).normalize(),d=new V();
   return (t,dt)=>{const a=.45*Math.sin(t*1.3);g.rotation.y=a;g.position.x=c.x-(c.x*Math.cos(a)+c.z*Math.sin(a));g.position.z=c.z-(-c.x*Math.sin(a)+c.z*Math.cos(a));
    if(t>.5){g.updateWorldMatrix(true,false);d.copy(lo).transformDirection(g.matrixWorld);emit(wp(g,1.36,3.91,-.481),d,9.5,.035,rate(700,dt),1.5)}}}},
  tank:{say:['물탱크에 물을 가득 채워요','불을 끄고 돌아오면 다음 출동을 위해 다시 채워 둬요.'],start(){
   pose(.5,.5,1.25,new V(-1.1,3.6,0));const t0=itemOf('tank'),lid=keep(t0.children[4]),dn=new V(0,-1,0),o=new V(-1.08,4.7,0);
   const gauge=new THREE.Mesh(new THREE.BoxGeometry(.5,1,.06),new THREE.MeshBasicMaterial({color:0x3aa7ff,transparent:true,opacity:.85}));FX.add(gauge);
   const frame=new THREE.Mesh(new THREE.BoxGeometry(.6,1.9,.04),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9}));frame.position.set(-1.08,4.2,-1.4);FX.add(frame);
   mark(FX,'물',.42,.42,-1.08,5.38,-1.4,0,'#1c6fb8');
   return (t,dt)=>{lid.position.x=-1.082+.75*ease(t/.6);if(t>.6)emit(o,dn,3.2,.05,rate(420,dt),.6);
    const k=ease((t-.6)/4.5);gauge.scale.y=Math.max(.02,1.8*k);gauge.position.set(-1.08,3.3+.9*k,-1.37)}}},
  siren:{say:['경광등이 번쩍이고 사이렌이 울려요','소리가 들리면 소방차가 지나가도록 길을 비켜 줘요.'],start(){
   pose(.95,.3,1.7,new V(3.3,2.6,0));siren(true);
   const gl2=[-1,1].map(s=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.42,18,12),new THREE.MeshBasicMaterial({color:0xff2a1a,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.set(3.524,3.17,s*.63);FX.add(m);return m});
   const lamp=new THREE.PointLight(0xff3020,0,8);lamp.position.set(3.5,3.6,0);FX.add(lamp);
   return t=>{const f=Math.floor(t*6)%2;gl2[0].material.opacity=f?.75:.08;gl2[1].material.opacity=f?.08:.75;lamp.intensity=1.2+.6*Math.sin(t*38);lamp.position.z=f?-.6:.6}}}
 };
 function stopOp(){
  if(!OP)return;OP=null;siren(false);
  saved.forEach(([o,p,q,s,v])=>{o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s);o.visible=v});saved=[];
  while(FX.children.length){const o=FX.children.pop();if(o.geometry)o.geometry.dispose();if(o.material&&[hose,rubber,sv].indexOf(o.material)<0){if(o.material.map&&o.material.map!==dotTex)o.material.map.dispose();o.material.dispose()}}
  wlife.fill(0);for(let i=0;i<WN;i++)wpos[i*3+1]=-99;wgeo.attributes.position.needsUpdate=true;
  hemi.intensity=.71;main.style.background='radial-gradient(ellipse at 50% 38%,#fafdfd,#dbe7ed 78%,#c8d9e3)';dirty=true
 }
 function runOp(id){
  stopOp();G.updateMatrixWorld(true);acc=0;
  const o=OPS[id];OP={id,t:0,dur:o.dur||6.5,tick:o.start()};tell(o.say[0],o.say[1]);dirty=true
 }
 function opTick(dt){
  OP.t+=dt;OP.tick(OP.t,dt);stepWater(dt);
  if(OP.t>OP.dur){stopOp();tell('다른 장비도 눌러 작동해 보세요.','은색 셔터를 열거나 장비 목록에서 고를 수 있어요.')}
 }
 T.runOp=runOp;T.stopOp=stopOp;T.ops=Object.keys(OPS);Object.defineProperty(T,'op',{get:()=>OP&&OP.id});

 const ray=new THREE.Raycaster(),pts=new Map();let pinch=0,tap=null;
 function pick(e){
  const q=cv.getBoundingClientRect();
  ray.setFromCamera({x:2*(e.clientX-q.left)/q.width-1,y:1-2*(e.clientY-q.top)/q.height},cam);
  const hit=ray.intersectObject(G,true).find(h=>{for(let a=h.object;a;a=a.parent)if(!a.visible)return false;return true});
  if(!hit)return;
  if(OP){stopOp();normal()}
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
 const observer=new ResizeObserver(resize);observer.observe(main);offs.push(()=>observer.disconnect());
 resize();normal();count.textContent='0 / 15 발견';
 let last=0;
 function frame(now){
  if(!cv.isConnected){stopOp();gl.dispose();return}
  requestAnimationFrame(frame);
  const ds=Math.min(.06,(now-last)/1000||0),m=1-Math.exp(-Math.min(60,now-last)*.013);last=now;
  if(OP){opTick(ds);dirty=true}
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
/* ---------- 닫기: 새로 불러오지 않고 학습 화면을 치운다(뒤로 가기에서도 쓴다) ---------- */
LN.close=()=>{
 if(LN.world)quit3d();
 offs.forEach(f=>{try{f()}catch(e){}});offs=[];
 if(root){root.remove();root=null}
 LN.mode=null;LN.key=null;
 const st=$('start');if(st){st.inert=false;st.hidden=false}
 if(!demo&&/[?&]mode=/.test(location.search)){const u=new URL(location.href);['mode','room','fire','sel'].forEach(k=>u.searchParams.delete(k));history.replaceState(history.state,'',u.href)}
};

/* ====================================================================
   1인칭 소화기 체험: 복도에 불이 나면 소화기를 찾아 들고, 안전핀을 뽑고, 호스를 불 쪽으로 향하고,
   손잡이를 쥔 채 빗자루로 쓸듯이 뿌린다. 단추 대신 화면 속 소화기의 그 부분을 직접 만진다.
   ==================================================================== */
const E={};
const STEP3=['소화기함 열고 꺼내기','안전핀 뽑기','호스 잡고 겨누기','손잡이 쥐기','쓸듯이 뿌리기'];
const SAFE_MSG='실제로 불이 나면 어린이는 소화기를 찾으러 가지 않아요. "불이야!" 하고 알린 뒤 먼저 대피하고, 안전한 곳에서 119에 신고해요.';
function css3d(){
 if($('ln3css'))return;const s=document.createElement('style');s.id='ln3css';s.textContent=`
#lnHud{position:fixed;left:8px;right:8px;margin:0 auto;width:fit-content;max-width:min(620px,calc(100vw - 16px));top:calc(var(--st,12px) + var(--hit,44px) + 8px);z-index:6;background:rgba(13,22,44,.82);color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:14px;padding:8px 12px;font:600 14px/1.4 var(--ui,'Noto Sans KR',sans-serif);display:grid;gap:6px;box-shadow:0 6px 18px rgba(5,10,25,.25);word-break:keep-all}
#lnHud ol{display:flex;flex-wrap:wrap;gap:4px;list-style:none;margin:0;padding:0;font-size:12px;font-weight:700}
#lnHud li{border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:2px 9px;color:#b9c2d6}#lnHud li.on{background:#f3c22f;color:#1f2a37;border-color:transparent}#lnHud li.ok{background:#12b76a;color:#fff;border-color:transparent}
#lnHud p{margin:0}#lnHud .bar{height:8px;border-radius:99px;background:rgba(255,255,255,.2);overflow:hidden}#lnHud .bar i{display:block;height:100%;background:#12b76a;width:100%}
#lnHud .row{display:flex;gap:8px;align-items:center;justify-content:space-between}#lnHud small{color:#c8d4ea;font-weight:500}
#lnHud button{font:800 13px var(--ui,sans-serif);min-height:36px;padding:4px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.14);color:#fff;cursor:pointer;touch-action:manipulation}
#lnHud[hidden],#lnHud [hidden],#lnCard[hidden],#lnAim[hidden],.lnZone[hidden]{display:none!important}
#lnCard{position:fixed;inset:0;z-index:50;display:grid;place-items:center;background:rgba(10,14,28,.5);padding:14px}
#lnCard>div{width:min(520px,100%);max-height:100%;overflow:auto;background:#fffdf7;color:#1e2a44;border-radius:18px;padding:18px;font-family:var(--ui,'Noto Sans KR',sans-serif);box-shadow:0 14px 40px rgba(0,0,0,.35);word-break:keep-all}
#lnCard h2{margin:0 0 8px;font-size:21px}#lnCard p{margin:6px 0;line-height:1.55;font-size:15px}#lnCard ol{margin:6px 0;padding-left:22px;line-height:1.7;font-weight:700}
#lnCard .nav{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:12px}
#lnCard button{font:800 15px var(--ui,sans-serif);min-height:44px;padding:6px 16px;border-radius:999px;border:2px solid #1e2a44;background:#fff;color:#1e2a44;cursor:pointer;touch-action:manipulation}#lnCard button.primary{background:#f3c22f;border-color:transparent}
#lnAim{position:fixed;left:50%;top:50%;width:26px;height:26px;margin:-13px;border:3px solid #fff;border-radius:50%;z-index:5;pointer-events:none;box-shadow:0 0 0 2px rgba(0,0,0,.35)}#lnAim.ok{border-color:#12b76a;background:rgba(18,183,106,.25)}
.lnZone{position:fixed;left:0;top:0;z-index:6;border:4px dashed #12b76a;border-radius:999px;background:rgba(255,255,255,.14);box-shadow:0 0 0 3px rgba(255,255,255,.55);touch-action:none;cursor:grab;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;animation:lnPulse 1.1s ease-in-out infinite alternate}
.lnZone.dim{border-color:rgba(255,255,255,.55);box-shadow:none;background:transparent;animation:none}
.lnZone.hold{border-style:solid;border-color:#f04438;background:rgba(240,68,56,.18);animation:none}
.lnZone[data-z=pin]::before{content:'←';position:absolute;right:100%;top:50%;transform:translateY(-50%);margin-right:6px;font:900 34px/1 sans-serif;color:#12b76a;text-shadow:0 0 4px #fff,0 0 4px #fff}
.lnZone:focus-visible{outline:3px solid #ffad00;outline-offset:2px}
@keyframes lnPulse{to{box-shadow:0 0 0 9px rgba(255,255,255,.15)}}
@media(prefers-reduced-motion:reduce){.lnZone{animation:none}}
body.lnOn :is(#actBox,#btnFind,#btnHome,#btnFloor,#floorBox,#mini,#near,#btnView2){display:none!important}
@media (max-height:480px) and (orientation:landscape){#lnHud{top:var(--st,8px);left:132px;right:104px;padding:6px 10px;gap:4px;font-size:13px}#lnHud small{display:none}}
`;document.head.append(s);
}
const P3=(c,s)=>new THREE.MeshPhongMaterial({color:c,shininess:s||30,specular:0x333333});
function cv2d(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return new THREE.CanvasTexture(c)}
/* 분말 소화기 모형. 옆에서 본 모습이 되도록 손잡이는 오른쪽, 안전핀 고리는 왼쪽, 호스는 오른쪽에 둔다 */
function mkExt(){
 const g=new THREE.Group(),red=P3(0xd92518,70),dk=P3(0x1c232b,18),sv=P3(0xc7ced6,90),gold=P3(0xffc12c,70);
 const add=(geo,m,x,y,z,p)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);(p||g).add(o);return o};
 add(new THREE.CylinderGeometry(.075,.075,.36,32),red,0,.2,0);
 add(new THREE.SphereGeometry(.075,28,14,0,Math.PI*2,0,Math.PI/2),red,0,.38,0);
 add(new THREE.CylinderGeometry(.079,.079,.032,32),dk,0,.016,0);
 const lab=cv2d(256,320,(k,w,h)=>{k.fillStyle='#fffaf0';k.fillRect(0,0,w,h);k.fillStyle='#cb251c';k.fillRect(14,14,w-28,74);k.fillStyle='#fff';k.font='900 52px "Noto Sans KR",sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText('소화기',w/2,53);
  k.fillStyle='#26394e';k.font='800 30px "Noto Sans KR",sans-serif';k.fillText('분말 소화기',w/2,124);['#325e9a','#d73b2d','#dd951c'].forEach((c,i)=>{k.fillStyle=c;k.beginPath();k.arc(60+i*68,186,28,0,7);k.fill();k.fillStyle='#fff';k.font='900 34px sans-serif';k.fillText('ABC'[i],60+i*68,188)});
  k.fillStyle='#94a3b1';[236,254,272].forEach(y=>k.fillRect(30,y,w-60-(y-236),6));k.fillStyle='#394f61';k.font='700 22px "Noto Sans KR",sans-serif';k.fillText('안전 체험용',w/2,300)});
 const lb=new THREE.Mesh(new THREE.CylinderGeometry(.0757,.0757,.19,24,1,true,-.62,1.24),new THREE.MeshBasicMaterial({map:lab}));lb.position.set(0,.2,0);g.add(lb);
 add(new THREE.CylinderGeometry(.03,.034,.075,20),sv,0,.455,0);
 const ga=add(new THREE.CylinderGeometry(.03,.03,.014,24),P3(0xfffcf8,40),-.012,.455,.036);ga.rotation.x=Math.PI/2;
 const gr=add(new THREE.TorusGeometry(.03,.005,8,24),sv,-.012,.455,.043);
 add(new THREE.BoxGeometry(.006,.02,.004),P3(0x1ca572),-.012,.468,.044);
 /* 아래 손잡이(고정)와 위 손잡이(누르는 레버) */
 const h1=add(new THREE.BoxGeometry(.2,.016,.034),dk,.1,.497,0);h1.rotation.z=-.05;
 const lever=new THREE.Group();lever.position.set(-.01,.52,0);g.add(lever);add(new THREE.BoxGeometry(.24,.016,.036),dk,.12,0,0,lever);add(new THREE.BoxGeometry(.05,.03,.04),dk,.0,-.008,0,lever);lever.rotation.z=.2;
 /* 안전핀: 밸브를 가로지르는 핀과 왼쪽의 고리 */
 const pin=new THREE.Group();pin.position.set(-.03,.512,.012);g.add(pin);
 const rod=add(new THREE.CylinderGeometry(.005,.005,.09,10),gold,.0,0,0,pin);rod.rotation.z=Math.PI/2;
 add(new THREE.TorusGeometry(.034,.007,10,28),gold,-.078,0,0,pin);
 /* 호스: 몸통 옆에 걸린 모습과 손에 든 모습 */
 const tube=pts=>new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),28,.012,10,false),dk);
 const clip=new THREE.Group(),hand=new THREE.Group();g.add(clip,hand);
 clip.add(tube([[.02,.47,.02],[.1,.455,.03],[.128,.38,.03],[.118,.2,.03],[.115,.14,.03]]));
 const hc=new THREE.Mesh(new THREE.CylinderGeometry(.014,.03,.1,16),dk);hc.position.set(.115,.09,.03);clip.add(hc);
 const cl=new THREE.Mesh(new THREE.BoxGeometry(.03,.02,.05),sv);cl.position.set(.09,.2,.03);clip.add(cl);
 hand.add(tube([[.02,.47,.02],[.12,.44,.0],[.14,.28,-.05],[.02,.2,-.12],[-.12,.27,-.2],[-.17,.31,-.27]]));
 const hh=new THREE.Mesh(new THREE.CylinderGeometry(.034,.015,.13,18),dk);hh.rotation.x=-Math.PI/2+.12;hh.position.set(-.18,.318,-.33);hand.add(hh);hand.visible=false;
 g.userData={pin,lever,clip,hand,tip:new THREE.Vector3(-.19,.327,-.4)};return g;
}
function hud3d(){
 const h=$('lnHud');let ol='';STEP3.forEach((t,i)=>{ol+='<li class="'+(i<E.step?'ok':i===E.step?'on':'')+'">'+t+'</li>'});
 h.innerHTML='<ol>'+ol+'</ol><p id="lnMsg" aria-live="polite"></p><div class="bar" id="lnBar"'+(E.step>=3?'':' hidden')+'><i></i></div><div class="row"><small>'+(E.step>=3?'남은 분말':'화면 속 소화기를 직접 만져요')+'</small><button type="button" id="lnQuit">그만하기</button></div>';
 h.hidden=false;$('lnQuit').onclick=leave3d;E.msg='';
}
function say3(t){if(E.msg===t)return;E.msg=t;const m=$('lnMsg');if(m)m.textContent=t}
function card3(html){const c=$('lnCard');c.firstChild.innerHTML=html;c.hidden=!html;if(html){const b=c.querySelector('button.primary')||c.querySelector('button');if(b)b.focus({preventScroll:true})}}
const leave3d=()=>{if(window.NAV&&NAV.depth)NAV.back();else{LN.close();if(typeof startStep==='function')startStep(0)}};
function quit3d(){
 if(!LN.world)return;LN.world=null;E.on=false;
 if(E.G){scene.remove(E.G);E.G.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
 if(E.held)camera.remove(E.held);
 ['lnHud','lnCard','lnAim','lnZones'].forEach(id=>{const e=$(id);if(e)e.remove()});
 document.body.classList.remove('lnOn');if(typeof hero!=='undefined')hero.visible=true;
 if(S&&S.goHome)S.goHome();
}
function reset3d(){
 const FY=2*FH;
 Object.assign(E,{open:false,doorA:0,step:0,pin:false,pull:0,hose:false,hold:false,charge:1,t:0,done:false,grow:0,pose:0,pinT:0,warn:-9,key:false});
 E.fires.forEach(f=>{f.hp=1});E.parts.forEach(q=>{q.life=0;q.s.visible=false});
 E.prop.visible=false;E.mark.visible=true;E.held.visible=false;
 const u=E.held.userData;u.pin.visible=true;u.pin.position.set(-.03,.512,.012);u.pin.rotation.set(0,0,0);u.clip.visible=true;u.hand.visible=false;u.lever.rotation.z=.2;
 if(E.door)E.door.rotation.y=0;teleport(52.4,68.1,2,-Math.PI/2);P.pitch=0;hud3d();$('lnAim').hidden=true;
}
function ext3d(){
 if(LN.mode||LN.world)return;
 if(demo||!S||typeof teleport!=='function'){launch('ext');return}
 if(!S.ready){setTimeout(ext3d,250);return}
 LN.world='ext';css3d();if(window.INTRO&&INTRO.stop)INTRO.stop();
 S.enterWorld();document.body.classList.add('lnOn');setView(0);hero.visible=false;if(camera.parent!==scene)scene.add(camera);
 document.body.insertAdjacentHTML('beforeend','<div id="lnHud" hidden></div><div id="lnAim" hidden></div><div id="lnZones"><div class="lnZone" data-z="door" role="button" tabindex="0" aria-label="소화기함 손잡이를 당겨 문 열기" hidden></div><div class="lnZone" data-z="prop" role="button" tabindex="0" aria-label="소화기 꺼내 들기" hidden></div><div class="lnZone" data-z="pin" role="button" tabindex="0" aria-label="안전핀 고리를 왼쪽으로 당기기" hidden></div><div class="lnZone" data-z="hose" role="button" tabindex="0" aria-label="호스 끝 잡기" hidden></div><div class="lnZone" data-z="lever" role="button" tabindex="0" aria-label="손잡이 누르고 있기" hidden></div></div><div id="lnCard" hidden><div></div></div>');
 const FY=2*FH,FX0=67,EXT=[55.75,66.9],G=new THREE.Group();scene.add(G);E.G=G;E.on=true;
 const M=c=>new THREE.MeshLambertMaterial({color:c});
 /* 교실 맞은편(창 쪽) 벽의 소화기함: 학교 모형에 그려져 있던 소화기함 자리에 그대로 겹쳐, 열 수 있는 함으로 만든다.
    스테인리스 틀과 문, 세로로 쓴 "소화기", 왼쪽의 오목한 손잡이. 문을 열어야 소화기가 보인다 */
 const V3=THREE.Vector3,steel=P3(0x9da3a9,85),steel2=P3(0xcdd1d5,70),dark=P3(0x24272b,10);
 /* 벽이 실제로 그려지는 자리를 찾아 그 앞에 붙인다 */
 let wz=WZ(66.53);try{const rc=new THREE.Raycaster(new V3(EXT[0],FY+.85,WZ(68)),new V3(0,0,-1),0,5);rc.camera=camera;const h=rc.intersectObjects(scene.children,true).find(q=>q.object.visible&&q.object.isMesh&&q.distance>.2);if(h)wz=h.point.z}catch(e){}
 const cab=new THREE.Group();cab.position.set(EXT[0],FY+.33,wz+.006);cab.scale.setScalar(.8);G.add(cab);
 const CW=.44,CH=.98,BW=.046,add=(geo,m,x,y,z,p)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);(p||cab).add(o);return o};
 add(new THREE.BoxGeometry(CW,BW,.03),steel,0,CH-BW/2,.015);add(new THREE.BoxGeometry(CW,BW,.03),steel,0,BW/2,.015);
 add(new THREE.BoxGeometry(BW,CH,.03),steel,-CW/2+BW/2,CH/2,.015);add(new THREE.BoxGeometry(BW,CH,.03),steel,CW/2-BW/2,CH/2,.015);
 const inTex=cv2d(128,256,(k,w,h)=>{const g=k.createLinearGradient(0,0,w,0);g.addColorStop(0,'#101214');g.addColorStop(.18,'#2c3035');g.addColorStop(.82,'#2c3035');g.addColorStop(1,'#101214');k.fillStyle=g;k.fillRect(0,0,w,h);k.fillStyle='#0b0c0e';k.fillRect(0,0,w,26);k.fillStyle='#3b4046';k.fillRect(0,h-22,w,22)});
 add(new THREE.PlaneGeometry(CW-2*BW,CH-2*BW),new THREE.MeshBasicMaterial({map:inTex}),0,CH/2,.003);
 const prop=mkExt();prop.scale.set(.78,.78,.14);prop.position.set(-.02,BW+.012,.012);prop.visible=false;cab.add(prop);E.prop=prop;
 const DW=CW-2*BW-.01,DH=CH-2*BW-.01,door=new THREE.Group();door.position.set(DW/2,CH/2,.02);cab.add(door);E.door=door;
 add(new THREE.BoxGeometry(DW,DH,.012),steel2,-DW/2,0,0,door);
 const tx=cv2d(128,512,(k,w,h)=>{k.clearRect(0,0,w,h);k.textAlign='center';k.textBaseline='middle';k.font='900 96px "Nanum Myeongjo","Noto Serif KR","Noto Sans KR",serif';['소','화','기'].forEach((s,i)=>{k.fillStyle='#4f3b0c';k.fillText(s,w/2+4,96+i*160+4);k.fillStyle='#b98a1c';k.fillText(s,w/2,96+i*160)})});
 add(new THREE.PlaneGeometry(.14,.56),new THREE.MeshBasicMaterial({map:tx,transparent:true}),-DW/2+.04,.0,.0068,door);
 add(new THREE.BoxGeometry(.038,.16,.004),P3(0xdfe3e7,95),-DW+.07,.0,.0065,door);const slot=add(new THREE.BoxGeometry(.022,.12,.005),dark,-DW+.07,.006,.0072,door);E.handle=slot;
 const mark=new THREE.Mesh(new THREE.ConeGeometry(.09,.2,4),new THREE.MeshBasicMaterial({color:0xfdb022}));mark.rotation.x=Math.PI;mark.position.set(EXT[0],FY+1.98,wz+.2);G.add(mark);E.mark=mark;
 /* 불: 복도 끝 휴지통 세 곳. 연기가 함께 올라온다 */
 const ft=S.mkTex('flame'),st=S.mkTex('smoke'),bin=M(0x475467);E.fires=[];E.smoke=[];
 [67.2,68.1,69.0].forEach((z,i)=>{
  const sp=[];for(let k=0;k<3;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ft,transparent:true,depthWrite:false}));s.position.set(FX0+k*.16,FY+.55,WZ(z+(k-1)*.16));G.add(s);sp.push(s)}
  const b=new THREE.Mesh(new THREE.CylinderGeometry(.2,.17,.32,18),bin);b.position.set(FX0+.1,FY+.16,WZ(z));G.add(b);
  E.fires.push({z,hp:1,sp,ph:i*2.1});
  for(let k=0;k<3;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:st,transparent:true,depthWrite:false,opacity:0,color:0x55575c}));G.add(s);E.smoke.push({s,z,ph:Math.random()})}
 });
 const L=new THREE.PointLight(0xff7a2a,1.2,12);L.position.set(FX0-.5,FY+1.2,WZ(68.1));G.add(L);E.light=L;
 /* 손에 든 소화기(카메라에 붙인다) */
 const held=mkExt();held.visible=false;camera.add(held);E.held=held;
 /* 분말 */
 const pt=cv2d(64,64,k=>{const r=k.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.5,'rgba(255,255,255,.7)');r.addColorStop(1,'rgba(255,255,255,0)');k.fillStyle=r;k.fillRect(0,0,64,64)});
 E.parts=[];for(let i=0;i<56;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:pt,transparent:true,depthWrite:false,opacity:0}));s.visible=false;G.add(s);E.parts.push({s,life:0,p:[0,0,0],v:[0,0,0]})}
 reset3d();
 /* 화면 속 물체의 자리 계산 */
 const PC=new THREE.PerspectiveCamera(),v3=new THREE.Vector3(),v4=new THREE.Vector3();
 const basis=()=>{const cp=Math.cos(P.pitch),sp=Math.sin(P.pitch),sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);return {fw:[-sy*cp,sp,-cy*cp],rt:[cy,0,-sy],up:[sy*sp,cp,cy*sp],eye:[P.x,P.y+EYE,P.z]}};
 function w2s(x,y,z){const b=basis();PC.fov=camera.fov;PC.aspect=camera.aspect;PC.near=.1;PC.far=700;PC.updateProjectionMatrix();PC.position.set(b.eye[0],b.eye[1],WZ(b.eye[2]));PC.lookAt(b.eye[0]+b.fw[0]*6,b.eye[1]+b.fw[1]*6,WZ(b.eye[2]+b.fw[2]*6));PC.updateMatrixWorld();v3.set(x,y,WZ(z)).project(PC);return v3.z<1&&Math.abs(v3.x)<1.1&&Math.abs(v3.y)<1.1?[(v3.x+1)/2*innerWidth,(1-v3.y)/2*innerHeight]:null}
 const vo=new THREE.Vector3();function o2s(o){const b=basis();PC.fov=camera.fov;PC.aspect=camera.aspect;PC.near=.1;PC.far=700;PC.updateProjectionMatrix();PC.position.set(b.eye[0],b.eye[1],WZ(b.eye[2]));PC.lookAt(b.eye[0]+b.fw[0]*6,b.eye[1]+b.fw[1]*6,WZ(b.eye[2]+b.fw[2]*6));PC.updateMatrixWorld();o.updateWorldMatrix(true,false);vo.setFromMatrixPosition(o.matrixWorld).project(PC);return vo.z<1&&Math.abs(vo.x)<1.05&&Math.abs(vo.y)<1.05?[(vo.x+1)/2*innerWidth,(1-vo.y)/2*innerHeight]:null}
 function h2s(x,y,z){held.updateMatrix();v4.set(x,y,z).applyMatrix4(held.matrix).applyMatrix4(camera.projectionMatrix);return [(v4.x+1)/2*innerWidth,(1-v4.y)/2*innerHeight]}
 const Z={};document.querySelectorAll('#lnZones .lnZone').forEach(e=>Z[e.dataset.z]=e);
 function zone(e,c,w,h){if(!c){e.hidden=true;return}e.hidden=false;e.style.width=w+'px';e.style.height=h+'px';e.style.transform='translate('+(c[0]-w/2).toFixed(1)+'px,'+(c[1]-h/2).toFixed(1)+'px)'}
 /* 단계 진행 */
 const go=n=>{E.step=n;hud3d()};
 const nearCab=()=>Math.hypot(P.x-EXT[0],P.z-EXT[1])<2.7;
 function openDoor3(){if(E.step!==0||E.open||E.done)return;if(!nearCab()){toast('소화기함 가까이 가요');return}E.open=true;E.mark.visible=false}
 function pick(){if(E.step!==0||E.done)return;if(!E.open){openDoor3();return}if(E.doorA<1.2)return;if(!nearCab()){toast('소화기함 가까이 가요');return}E.prop.visible=false;held.visible=true;E.pose=1;go(1)}
 function pinOut(){if(E.step!==1)return;E.pin=true;E.pinT=0;E.pull=0;go(2);toast('안전핀을 뽑았어요')}
 function takeHose(){if(E.step!==2||E.hose)return;E.hose=true;const u=held.userData;u.clip.visible=false;u.hand.visible=true;$('lnAim').hidden=false;toast('호스 끝을 잡았어요. 불의 아래쪽을 향해요')}
 function press(v){
  if(v){if(E.done)return false;if(!E.pin){if(E.t-E.warn>1.5){E.warn=E.t;toast('안전핀을 먼저 뽑아야 손잡이가 눌려요')}return false}
   if(!E.hose){if(E.t-E.warn>1.5){E.warn=E.t;toast('호스 끝을 먼저 잡아요')}return false}
   E.hold=true;if(E.step===3)go(4);return true}
  E.hold=false;return true}
 /* 만지기 */
 Z.prop.onclick=pick;
 let doorP=null;
 Z.door.onpointerdown=e=>{if(E.open)return;e.preventDefault();doorP=[e.clientX,e.clientY];try{Z.door.setPointerCapture(e.pointerId)}catch(_){}};
 Z.door.onpointermove=e=>{if(doorP&&Math.hypot(e.clientX-doorP[0],e.clientY-doorP[1])>22){doorP=null;openDoor3()}};
 Z.door.onpointerup=()=>{if(doorP){doorP=null;openDoor3()}};Z.door.onpointercancel=()=>{doorP=null};
 let pinP=null;
 Z.pin.onpointerdown=e=>{if(E.step!==1)return;e.preventDefault();Z.pin.setPointerCapture(e.pointerId);pinP={id:e.pointerId,x:e.clientX}};
 Z.pin.onpointermove=e=>{if(!pinP||pinP.id!==e.pointerId)return;E.pull=clamp(pinP.x-e.clientX,0,120);if(E.pull>=72){pinP=null;pinOut()}};
 Z.pin.onpointerup=Z.pin.onpointercancel=Z.pin.onlostpointercapture=()=>{pinP=null;if(E.step===1)E.pull=0};
 let hoseP=null;
 Z.hose.onpointerdown=e=>{if(E.step!==2||E.hose)return;e.preventDefault();hoseP=[e.clientX,e.clientY];Z.hose.setPointerCapture(e.pointerId)};
 Z.hose.onpointermove=e=>{if(hoseP&&Math.hypot(e.clientX-hoseP[0],e.clientY-hoseP[1])>18){hoseP=null;takeHose()}};
 Z.hose.onpointerup=()=>{if(hoseP){hoseP=null;takeHose()}};
 let levP=null;const out=e=>e.clientX<0||e.clientY<0||e.clientX>innerWidth||e.clientY>innerHeight;
 const levUp=e=>{if(levP&&(!e||e.pointerId===levP.id)){levP=null;press(false)}};
 Z.lever.onpointerdown=e=>{e.preventDefault();if(!press(true))return;Z.lever.setPointerCapture(e.pointerId);levP={id:e.pointerId,x:e.clientX}};
 Z.lever.onpointermove=e=>{if(!levP||levP.id!==e.pointerId)return;if(out(e)){levUp(e);try{Z.lever.releasePointerCapture(e.pointerId)}catch(_){}return}P.yaw-=(e.clientX-levP.x)*.0042;levP.x=e.clientX};
 Z.lever.onpointerup=Z.lever.onpointercancel=Z.lever.onlostpointercapture=levUp;
 const stopAll=()=>{levP=null;pinP=null;E.key=false;press(false);if(E.step===1)E.pull=0};
 on(window,'blur',stopAll);on(document,'visibilitychange',stopAll);
 /* 글쇠: Enter나 스페이스로 한 단계씩, 뿌릴 때는 누르고 있기 */
 on(window,'keydown',e=>{if(!E.on||!$('lnCard').hidden||!['Enter','Space'].includes(e.code))return;if(e.target.tagName==='BUTTON')return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  if(E.step===0){if(E.open)pick();else openDoor3()}else if(E.step===1)pinOut();else if(!E.hose)takeHose();else{E.key=true;press(true)}},true);
 on(window,'keyup',e=>{if(E.key&&['Enter','Space'].includes(e.code)){E.key=false;press(false)}},true);
 function done3(ok){
  /* 손잡이를 누르던 손을 뗄 때 결과 카드의 단추가 잘못 눌리지 않게 잠깐 잠근다 */
  const down=!!levP||E.key;E.lock=true;const un=()=>setTimeout(()=>{E.lock=false},400);if(down){addEventListener('pointerup',un,{once:true,capture:true});addEventListener('keyup',un,{once:true,capture:true});setTimeout(()=>{E.lock=false},3000)}else un();
  E.done=true;stopAll();Object.values(Z).forEach(z=>z.hidden=true);$('lnAim').hidden=true;
  card3((ok?'<h2>불을 껐어요!</h2><ol><li>안전핀을 뽑아요</li><li>나갈 문을 등지고 서서 호스를 불의 아래쪽으로 향해요</li><li>손잡이를 힘껏 움켜쥐어요</li><li>빗자루로 쓸듯이 골고루 뿌려요</li></ol>':'<h2>분말을 다 썼어요</h2><p>소화기는 십여 초만 나와요. 불의 아래쪽을 향해 왼쪽과 오른쪽으로 쓸듯이 뿌려야 해요. 불이 꺼지지 않으면 바로 대피해요.</p>')
   +'<p><b>기억해요.</b> '+SAFE_MSG+'</p><div class="nav"><button type="button" id="lnOut">그만하기</button><button type="button" class="primary" id="lnAgain">다시 해 보기</button></div>');
  $('lnOut').onclick=()=>{if(!E.lock)leave3d()};$('lnAgain').onclick=()=>{if(E.lock)return;card3('');reset3d()};
 }
 card3('<h2>소화기 사용법</h2><p><b>'+SAFE_MSG+'</b></p><p>여기서는 소화기를 어떻게 쓰는지 미리 알아 두는 연습을 해요. 곧 복도 휴지통에서 작은 불이 나요. 복도 벽의 소화기함을 열어 소화기를 꺼내고, 화면 속 소화기를 직접 만져서 순서대로 써 보세요.</p><ol><li>안전핀 고리를 당겨 뽑아요</li><li>호스 끝을 잡고 불의 아래쪽을 향해요</li><li>손잡이를 꾹 누르고 있어요</li><li>빗자루로 쓸듯이 좌우로 뿌려요</li></ol><div class="nav"><button type="button" id="lnOut">그만하기</button><button type="button" id="lnSvg">가까이서 순서만 연습</button><button type="button" class="primary" id="lnGo">시작하기</button></div>');
 $('lnGo').onclick=()=>{card3('');toast('앗! 복도 휴지통에서 불이 났어요')};$('lnOut').onclick=leave3d;
 $('lnSvg').onclick=()=>{quit3d();offs.forEach(f=>{try{f()}catch(e){}});offs=[];launch('ext')};
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));let last=0;
 function tick(now){
  if(!E.on)return;requestAnimationFrame(tick);
  const dt=Math.min(.05,(now-last)/1000||0);last=now;if(!$('lnCard').hidden&&!E.done)return;E.t+=dt;
  const u=held.userData,asp=camera.aspect;
  /* 불과 연기 */
  E.grow=Math.min(1,E.grow+dt/2.5);
  E.fires.forEach(f=>{const a=f.hp>0?Math.min(E.grow,.35+.65*f.hp):0;f.sp.forEach((s,k)=>{const fl=.85+.15*Math.sin(E.t*(9+k*3)+f.ph+k);s.visible=a>0;s.scale.set(.78*a*fl,1.25*a*fl,1);s.position.y=FY+.3+.62*a*fl*.5});
   if(!E.done&&f.hp>0&&f.hp<1&&!(E.hit===f&&E.spray))f.hp=Math.min(1,f.hp+dt*.05)});
  E.smoke.forEach(q=>{const f=E.fires.find(x=>x.z===q.z),a=f.hp>0?Math.min(E.grow,f.hp):0;q.ph=(q.ph+dt*.32)%1;q.s.position.set(FX0+.1+Math.sin(q.ph*9+q.z)*.12,FY+.9+q.ph*1.7,WZ(q.z));q.s.scale.setScalar(.5+q.ph*1.1);q.s.material.opacity=.38*a*(1-q.ph)});
  const alive=E.fires.filter(f=>f.hp>0);E.light.intensity=(.25+.32*alive.length)*(.85+.15*Math.sin(E.t*11))*E.grow;
  if(E.done){step3parts(dt);return}
  E.mark.position.y=FY+1.98+Math.sin(E.t*4)*.05;E.mark.rotation.y=E.t*2;
  /* 소화기함 문 */
  E.doorA+=((E.open?1.95:0)-E.doorA)*Math.min(1,dt*5);E.door.rotation.y=E.doorA;if(E.step===0)E.prop.visible=E.doorA>.12;
  /* 손에 든 소화기의 자세: 안전핀을 볼 때는 눈앞으로 들어 올린다 */
  const want=E.step===1?(asp<1?[.07,-.47,-.78]:[.05,-.44,-.5]):E.step===2&&!E.hose?(asp<1?[0,-.5,-.75]:[.12,-.4,-.72]):(asp<1?[.03,-.66,-.7]:[.2,-.66,-.7]),k=Math.min(1,dt*7);
  held.position.x+=(want[0]-held.position.x)*k;held.position.y+=(want[1]-held.position.y)*k;held.position.z+=(want[2]-held.position.z)*k;held.rotation.set(E.step===1?.1:.04,E.step===1?0:-.12,0);
  const ppu=Math.abs(h2s(.1,.5,0)[0]-h2s(0,.5,0)[0])/.1;
  /* 안전핀 */
  if(!E.pin){u.pin.position.x=-.03-E.pull/Math.max(60,ppu)}else if(u.pin.visible){E.pinT+=dt;u.pin.position.x-=dt*.6;u.pin.position.y-=dt*E.pinT*1.6;u.pin.rotation.z+=dt*5;if(E.pinT>.8)u.pin.visible=false}
  u.lever.rotation.z=E.hold?.03:.2;
  /* 만질 곳 표시 */
  const dExt=Math.hypot(P.x-EXT[0],P.z-EXT[1]);
  const near0=E.step===0&&dExt<2.7;
  zone(Z.door,near0&&!E.open?o2s(E.handle):null,84,112);
  zone(Z.prop,near0&&E.open&&E.doorA>1.2?o2s(E.prop.children[0]):null,92,128);
  zone(Z.pin,E.step===1?h2s(-.108-E.pull/Math.max(60,ppu),.512,.012):null,Math.max(76,.11*ppu),Math.max(76,.11*ppu));
  zone(Z.hose,E.step===2&&!E.hose?h2s(.115,.1,.03):null,Math.max(76,.1*ppu),Math.max(84,.16*ppu));
  const lc=h2s(.11,.535,0);zone(Z.lever,E.step>=2&&E.hose?lc:null,clamp(Math.min(.26*ppu,2*Math.min(lc[0],innerWidth-lc[0])-10),84,320),Math.max(76,.11*ppu));Z.lever.classList.toggle('hold',E.hold);Z.lever.classList.toggle('dim',E.step<3&&!E.hold);
  /* 겨눔 */
  const dist=FX0-P.x;let hit=null,bd=.17;alive.forEach(f=>{const yw=Math.atan2(-(FX0-P.x),-(f.z-P.z)),d=Math.abs(wrap(P.yaw-yw));if(d<bd){bd=d;hit=f}});
  const wantP=Math.atan2(.3-EYE,Math.max(.5,dist)),low=P.pitch<wantP+.24&&P.pitch>wantP-.42,near=dist<=4.6,far=dist<1.5,aimed=!!hit&&low&&near&&!far&&P.f===2;
  E.hit=aimed?hit:null;$('lnAim').classList.toggle('ok',E.hose&&aimed);
  if(E.step===2&&E.hose&&aimed)go(3);
  if(E.step===0)say3(dExt>=2.7?'불이야! 창 쪽 벽의 빨간 "소화기" 표지 아래에 있는 소화기함을 찾아요':!E.open?'소화기함의 손잡이를 잡고 당겨서 문을 열어요':'안에 있는 빨간 소화기를 눌러서 꺼내요');
  else if(E.step===1)say3('노란 안전핀 고리를 잡고 왼쪽으로 당겨요');
  else if(!E.hose)say3('몸통 옆에 걸린 호스 끝을 잡아요');
  else if(!near)say3('불 쪽으로 조금 더 가까이 가요. 3~4m쯤 떨어진 곳에서 뿌려요');
  else if(far)say3('너무 가까워요. 조금 뒤로 물러나요');
  else if(!hit)say3('화면을 밀어서 가운데 동그라미가 불을 향하게 해요');
  else if(!low)say3('불꽃이 아니라 불의 아래쪽을 향해요');
  else if(!E.hold)say3(E.step>=4?'손잡이를 다시 누르면 분말이 이어서 나와요':'잘 겨눴어요. 위 손잡이를 꾹 누르고 있어요');
  else say3(alive.length>1?'누른 채 좌우로 움직여 옆의 불에도 쓸듯이 뿌려요':'조금만 더! 남은 불을 향해 뿌려요');
  /* 뿌리기 */
  E.spray=E.hold&&E.pin&&E.hose&&E.charge>0;
  if(E.spray){
   E.charge=Math.max(0,E.charge-dt/13);const b=basis(),t=u.tip,lp=[held.position.x+t.x,held.position.y+t.y,held.position.z+t.z];
   const o=[0,1,2].map(i=>b.eye[i]+b.rt[i]*lp[0]+b.up[i]*lp[1]+b.fw[i]*(-lp[2])),tg=[0,1,2].map(i=>b.eye[i]+b.fw[i]*Math.max(2,Math.min(5,dist))),d=[0,1,2].map(i=>tg[i]-o[i]),dl=Math.hypot(...d);
   for(let n=0;n<3;n++){const q=E.parts.find(x=>x.life<=0);if(!q)break;q.life=.6;q.p=o.slice();const j=()=>(Math.random()-.5)*.8;q.v=[d[0]/dl*7.5+j(),d[1]/dl*7.5+.7+j()*.5,d[2]/dl*7.5+j()];q.s.visible=true}
   if(aimed&&hit){hit.hp=Math.max(0,hit.hp-dt*.62)}
  }
  const bar=$('lnBar');if(bar&&!bar.hidden)bar.firstChild.style.width=(E.charge*100).toFixed(0)+'%';
  step3parts(dt);
  if(!alive.length)done3(true);else if(E.charge<=0&&!E.parts.some(q=>q.life>0))done3(false);
 }
 function step3parts(dt){E.parts.forEach(q=>{if(q.life<=0)return;q.life-=dt;for(let i=0;i<3;i++)q.p[i]+=q.v[i]*dt;q.v[1]-=dt*3;const a=1-q.life/.6;q.s.position.set(q.p[0],q.p[1],WZ(q.p[2]));q.s.scale.setScalar(.2+a*1.35);q.s.material.opacity=.78*(1-a);if(q.life<=0)q.s.visible=false})}
 E.state=()=>({step:E.step,pin:E.pin,hose:E.hose,hold:E.hold,charge:+E.charge.toFixed(3),hp:E.fires.map(f=>+f.hp.toFixed(2)),done:E.done,msg:E.msg,aim:$('lnAim')&&$('lnAim').className});
 requestAnimationFrame(tick);
}
LN.E=E;LN.ext=()=>ext3d();LN.ext2d=()=>launch('ext');LN.truck=()=>launch('truck');
if($('btnExt'))$('btnExt').onclick=LN.ext;
if($('btnTruck'))$('btnTruck').onclick=LN.truck;
const param=new URLSearchParams(location.search).get('mode');
if(param==='ext')ext3d();else if(param==='ext2d')launch('ext');else if(param==='truck')launch('truck');

})();
