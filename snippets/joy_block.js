const joy={id:null,x:0,y:0,cx:0,cy:0},lk={id:null,x:0,y:0};let touchRun=false;const jEl=$('joy'),kEl=$('knob');
let joySize=clamp(+localStorage.getItem('haveliJoySize')||130,90,190),joyOpacity=clamp(+localStorage.getItem('haveliJoyOpacity')||1,.3,1),joySide=localStorage.getItem('haveliJoySide')||'left';
if(!['left','right','float'].includes(joySide))joySide='left';
function applyJoySettings(){
  jEl.style.width=joySize+'px';jEl.style.height=joySize+'px';jEl.style.opacity=joyOpacity;
  kEl.style.width='50px';kEl.style.height='50px';kEl.style.left=(joySize/2-25)+'px';kEl.style.top=(joySize/2-25)+'px';
  if(joySide==='left'){jEl.style.left='max(18px,env(safe-area-inset-left))';jEl.style.right='auto';jEl.style.top='auto';jEl.style.bottom='max(60px,calc(env(safe-area-inset-bottom) + 50px))'}
  else if(joySide==='right'){jEl.style.right='max(18px,env(safe-area-inset-right))';jEl.style.left='auto';jEl.style.top='auto';jEl.style.bottom='max(60px,calc(env(safe-area-inset-bottom) + 50px))'}
}
function joyTravel(){return Math.max(24,joySize/2-28)}
function moveJoy(e){
  let dx=e.clientX-joy.cx,dy=e.clientY-joy.cy;const l=Math.hypot(dx,dy),mx=joyTravel();
  if(l>mx){dx*=mx/l;dy*=mx/l}
  let jx=dx/mx,jy=dy/mx;const m=Math.hypot(jx,jy);
  if(m<.12){jx=0;jy=0}else{const sc=(m-.12)/(.88*m);jx*=sc;jy*=sc}
  joy.x=jx;joy.y=jy;kEl.style.transform=`translate(${dx}px,${dy}px)`;
  jEl.classList.toggle('runzone',Math.hypot(jx,jy)>.85);
}
function resetJoyDyn(){jEl.style.left='';jEl.style.top='';applyJoySettings()}
jEl.addEventListener('pointerdown',e=>{if(state!=='play')return;const r=jEl.getBoundingClientRect();joy.cx=r.left+r.width/2;joy.cy=r.top+r.height/2;joy.id=e.pointerId;try{jEl.setPointerCapture(e.pointerId)}catch(_){}moveJoy(e);e.preventDefault()});
jEl.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)moveJoy(e)});
const endJoy=e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;kEl.style.transform='';jEl.classList.remove('runzone');if(joySide==='float')resetJoyDyn()}};
jEl.addEventListener('pointerup',endJoy);jEl.addEventListener('pointercancel',endJoy);
canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse')return;
  if(joySide==='float'&&joy.id===null&&state==='play'){
    joy.id=e.pointerId;joy.cx=e.clientX;joy.cy=e.clientY;const half=joySize/2;
    jEl.style.left=(e.clientX-half)+'px';jEl.style.top=(e.clientY-half)+'px';jEl.style.bottom='auto';jEl.style.right='auto';
    moveJoy(e);return;
  }
  if(lk.id===null){lk.id=e.pointerId;lk.x=e.clientX;lk.y=e.clientY}
});
canvas.addEventListener('pointermove',e=>{if(e.pointerId===joy.id){moveJoy(e);return}if(e.pointerId!==lk.id||state!=='play')return;look(e.clientX-lk.x,e.clientY-lk.y,.006*sensitivity);lk.x=e.clientX;lk.y=e.clientY});
const endLk=e=>{if(e.pointerId===lk.id)lk.id=null;endJoy(e)};canvas.addEventListener('pointerup',endLk);canvas.addEventListener('pointercancel',endLk);
addEventListener('resize',()=>applyJoySettings());
const bRun=$('bRun');bRun.addEventListener('pointerdown',e=>{touchRun=!touchRun;bRun.classList.toggle('on',touchRun);e.preventDefault()});$('bThrow').addEventListener('pointerdown',e=>{e.preventDefault();throwIt()});
$('bTorch').addEventListener('pointerdown',e=>{e.preventDefault();toggleTorch()});$('bAct').addEventListener('pointerdown',e=>{e.preventDefault();interact()});$('bMap').addEventListener('pointerdown',e=>{e.preventDefault();toggleMap()});
applyJoySettings();
