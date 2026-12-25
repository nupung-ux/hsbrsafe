/* 화성바른초 안전 체험 | 뒤로 가기(휴대폰 뒤로 단추, 브라우저 뒤로) 처리
 * 화면을 한 단계 들어갈 때마다 방문 기록을 하나씩 쌓고, 뒤로 가면 사이트를 나가지 않고 바로 앞 화면으로 돌아간다.
 * 첫 화면(0단계)에서 뒤로 가면 평소처럼 사이트에서 나간다.
 *   s1 캐릭터 고르기 → s2 메뉴 → s3 시작 위치 고르기 → act 체험(대피, 경로, 모형, 영상, 소화기, 소방차) → ov 그 위에 뜬 창
 * 화면 안의 "이전", "처음으로" 단추로 돌아가면 쌓아 둔 기록도 같이 되돌린다. */
(function(){
'use strict';
const $=id=>document.getElementById(id),st=$('start');
if(!st||!history.pushState)return;
let stack=[],busy=0,pending=null,timer=0;
const steps=p=>p.filter(x=>x[0]==='s');
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const L=()=>window.LEARN||{},F=()=>window.FILM||{};
const inAct=()=>!!(L().mode||L().world||F().on||st.hidden);
/* 체험 위에 떠 있는 창: 뒤로 가면 창만 닫는다 */
const OV=[
 [()=>['findPanel','mapPanel','photoPanel'].some(id=>$(id)&&!$(id).hidden),()=>{if(typeof closePanels==='function')closePanels();}],
 [()=>$('charPanel')&&!$('charPanel').hidden,()=>{const b=$('stX')||$('stCancel');if(b)b.click();}],
 [()=>document.body.classList.contains('mopen'),()=>$('btnMenu').click()],
 [()=>document.body.classList.contains('fopen'),()=>$('btnFloor').click()],
 [()=>L().mode==='truck'&&!!document.querySelector('#hsl .hlModal:not([hidden]) [data-close]'),()=>document.querySelector('#hsl .hlModal [data-close]').click()],
 [()=>L().mode==='truck'&&!!document.querySelector('#hsl .hlCatalog:not([hidden])'),()=>{const b=document.querySelector('#hsl .hlBar [data-list]');if(b)b.click();}]
];
const ovOpen=()=>OV.some(o=>{try{return o[0]();}catch(e){return false;}});
const ovClose=()=>OV.forEach(o=>{try{if(o[0]())o[1]();}catch(e){}});
function ui(){
 let p;
 if(inAct())p=steps(stack).concat('act');
 else{const s=[...st.querySelectorAll('.step')].find(x=>!x.hidden),n=s?+s.dataset.step:0;
  p=['s1','s2','s3:'+(/대피로/.test(($('sfTitle')||{}).textContent||'')?'anim':'fire')].slice(0,n);}
 if(ovOpen())p.push('ov');
 return p;
}
/* 고르는 화면을 p 단계로 맞춘다 */
function show(p){
 p=steps(p);
 if(p.length===3){const m=p[2].split(':')[1],b=st.querySelector('[data-safe="'+m+'"]');startStep(2);if(b)b.click();else startStep(2);}
 else startStep(p.length);
 st.hidden=false;
}
function wait(f){busy++;pending=f||null;clearTimeout(timer);timer=setTimeout(()=>{if(busy){busy=0;const g=pending;pending=null;if(g)g();}},900);}
/* 체험에서 빠져나와 고르는 화면으로 */
function leave(target){
 if(F().on){try{sessionStorage.setItem('hsb_p',JSON.stringify(steps(target)));}catch(e){}location.replace(location.pathname);return false;}
 if(L().mode||L().world){if(L().close)L().close();}
 else{const S=window.SAFE;if(S&&S.goHome&&S.state&&S.state!=='idle')S.goHome();else if($('btnHome'))$('btnHome').click();}
 show(target);return true;
}
function sync(){
 if(busy)return;
 const cur=ui();if(same(cur,stack))return;
 let c=0;while(c<stack.length&&c<cur.length&&stack[c]===cur[c])c++;
 const back=stack.length-c,push=()=>{for(let i=c;i<cur.length;i++)history.pushState({p:cur.slice(0,i+1)},'');};
 stack=cur;
 if(back){wait(push);history.go(-back);}else push();
}
/* 주소에 ?mode= 가 남아 있으면 지운다(바로 가는 주소로 들어왔다가 나온 경우) */
const clean=()=>{if(!inAct()&&/[?&]mode=/.test(location.search))history.replaceState(history.state,'',location.pathname);};
addEventListener('popstate',e=>{
 if(busy){busy--;if(!busy){clearTimeout(timer);const g=pending;pending=null;if(g)g();clean();}return;}
 const target=(e.state&&e.state.p)||[],cur=ui();
 if(cur.includes('ov'))ovClose();
 const tAct=target.includes('act'),cAct=cur.includes('act');
 if(cAct&&!tAct){if(!leave(target))return;stack=steps(target);}
 else if(!cAct&&tAct){/* 앞으로 가기로 이미 끝난 체험에 들어온 경우: 고르는 화면에 머문다 */
  const s=steps(target);show(s);stack=s;wait();history.go(-(target.length-s.length));}
 else if(!cAct){show(target);stack=steps(target);}
 else stack=target.filter(x=>x!=='ov').concat(ovOpen()?['ov']:[]);
 clean();
});
/* 처음으로(새로 불러와야 하는 모드에서 쓴다): 쌓인 기록을 모두 되돌린 뒤 첫 화면을 다시 연다 */
const NAV=window.NAV={
 home(){const k=stack.length,f=()=>location.replace(location.pathname);stack=[];if(k){wait(f);history.go(-k);}else f();},
 back(){if(stack.length)history.back();else if(inAct())leave([]);},
 get depth(){return stack.length;},get path(){return stack.slice();},sync
};
/* 불러올 때: 새로 고침했거나, 뒤로 가기로 영상 모드에서 돌아온 경우 그 단계의 화면을 다시 보여 준다 */
let init=null;try{init=JSON.parse(sessionStorage.getItem('hsb_p')||'null');sessionStorage.removeItem('hsb_p');}catch(e){}
const hs=(history.state&&history.state.p)||null,deep=/[?&]mode=/.test(location.search);
if(init){show(init);stack=steps(init);history.replaceState({p:stack},'');}
else if(hs&&hs.length&&!deep){const s=steps(hs),extra=hs.length-s.length;show(s);stack=s;if(extra){wait();history.go(-extra);}}
else if(hs&&hs.length)stack=hs.filter(x=>x!=='ov');
addEventListener('pageshow',e=>{if(e.persisted){stack=((history.state&&history.state.p)||[]).filter(x=>x!=='ov');sync();}});
document.addEventListener('click',()=>setTimeout(sync,0),true);
setInterval(sync,160);
})();
