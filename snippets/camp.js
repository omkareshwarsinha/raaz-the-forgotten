/* ================= CAMPAIGN / SAVE / PAUSE / GFX (v3) ================= */
const LEVELS=[
 {id:1,name:'Andheri Haveli',ch:1,blurb:'Raazpur ki Thakur haveli. Thakurain ki aatma gudiya ke saath bhatakti hai.'},
 {id:2,name:'Sunsaan School',ch:1,blurb:'Band padi school. Ghanti ab bhi bajti hai… par padhane wala koi nahi.'},
 {id:3,name:'Khooni Baoli',ch:1,blurb:'Neeche utarti seedhiyan, upar sirf andhera.'},
 {id:4,name:'Aakhri Show',ch:1,blurb:'Purana cinema hall. Aakhri show kabhi khatam nahi hua.'},
 {id:5,name:'Jungle Dak Bungalow',ch:1,blurb:'Jungle ke beech akela bungalow, aur andar koi purana mehmaan.'},
 {id:6,name:'Platform 13',ch:1,blurb:'Train aati hai… par station ke register mein ye platform hai hi nahi.'},
 {id:7,name:'Kaali Chai Estate',ch:2,blurb:'Chai bagaan ki khamoshi mein kuch kaala hai.'},
 {id:8,name:'Band Mill',ch:2,blurb:'Band mill ki machines ab bhi raat ko chalti hain.'},
 {id:9,name:'Registan Ka Qila',ch:2,blurb:'Registan mein akela qila. Ret ke neeche kya dafan hai?'},
 {id:10,name:'Dooba Gaon',ch:2,blurb:'Paani ke neeche soya gaon jaag gaya hai.'},
 {id:11,name:'Barf Mahal',ch:2,blurb:'Barf mein band mahal, aur usmein band cheekh.'},
 {id:12,name:'Aakhri Roshni',ch:2,blurb:'Act II ka finale. Aakhri roshni bujh gayi to…'},
 {id:13,name:'Bhoola Sangrahalaya',ch:3,blurb:'Museum jahan har cheez par ungliyon ke nishaan hain.'},
 {id:14,name:'Andheri Surang',ch:3,blurb:'Surang ke us paar kya hai, koi wapas nahi aaya.'},
 {id:15,name:'Shunya Observatory',ch:3,blurb:'Taare dekhne wali jagah… taare tumhe dekh rahe hain.'},
 {id:16,name:'Kaala Jahaz',ch:3,blurb:'Beach par atka jahaz. Uska saaman ab bhi zinda hai.'},
 {id:17,name:'Shraapit Rajmahal',ch:3,blurb:'Rajmahal ka shaap yahin khatam hota hai.'},
 {id:18,name:'Raazpur: The Origin',ch:3,blurb:'Sab kuch jahan se shuru hua. Sach ka saamna.'}];
const CAMP_POS=[[120,120],[220,80],[330,130],[430,85],[540,140],[640,95],[700,180],[600,250],[480,300],[360,260],[250,310],[150,260],[210,390],[330,430],[450,385],[570,435],[690,400],[790,340]];
const SaveMan={
 key:'raazSaveV1',
 d:{completed:{},best:{},chaptersUnlocked:1},
 load(){try{const s=JSON.parse(localStorage.getItem(this.key)||'null');if(s&&s.completed&&s.best)this.d={completed:s.completed,best:s.best,chaptersUnlocked:clamp(+s.chaptersUnlocked||1,1,3)}}catch(_){this.d={completed:{},best:{},chaptersUnlocked:1}}},
 save(){try{localStorage.setItem(this.key,JSON.stringify(this.d))}catch(_){}},
 levelUnlocked(id){const lv=LEVELS[id-1];return lv.ch<=this.d.chaptersUnlocked},
 complete(id,mode,secs){
   this.d.completed[id]=true;
   const k=id+'/'+mode;if(!this.d.best[k]||secs<this.d.best[k])this.d.best[k]=secs;
   if(id===6)this.d.chaptersUnlocked=Math.max(this.d.chaptersUnlocked,2);
   if(id===12)this.d.chaptersUnlocked=Math.max(this.d.chaptersUnlocked,3);
   this.save();
 }};
SaveMan.load();
let campSel=1;
function fmtT(s){if(!s)return'—';const m=(s/60)|0,ss=s%60;return m+'m '+String(ss).padStart(2,'0')+'s'}
function drawCamp(){
  const cv=$('campMap');if(!cv)return;const c=cv.getContext('2d');const W=cv.width,H=cv.height;
  c.fillStyle='#07050a';c.fillRect(0,0,W,H);
  const grd=c.createRadialGradient(W/2,H/2,60,W/2,H/2,W*.7);grd.addColorStop(0,'rgba(120,20,20,.28)');grd.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=grd;c.fillRect(0,0,W,H);
  const regions=[['ACT I — THE CURSE',330,140,'rgba(179,18,13,.16)'],['ACT II — THE LOST',450,280,'rgba(90,40,120,.15)'],['ACT III — THE ORIGIN',590,400,'rgba(40,80,140,.15)']];
  for(const[t,x,y,col]of regions){c.fillStyle=col;c.beginPath();c.ellipse(x,y,250,95,-.3,0,7);c.fill();c.fillStyle='rgba(232,223,201,.75)';c.font='600 15px system-ui';c.textAlign='center';c.fillText(t,x,y-78)}
  c.strokeStyle='rgba(216,201,168,.35)';c.lineWidth=2;c.setLineDash([6,7]);c.beginPath();
  CAMP_POS.forEach((p,i)=>{i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});c.stroke();c.setLineDash([]);
  LEVELS.forEach((lv,i)=>{
    const[x,y]=CAMP_POS[i];const done=SaveMan.d.completed[lv.id];const unl=SaveMan.levelUnlocked(lv.id);
    const playable=lv.id===1;
    c.fillStyle=done?'#2a8a3a':playable?'#b3120d':unl?'#5a4a2a':'#2a2a33';
    c.beginPath();c.arc(x,y,lv.id===campSel?21:17,0,7);c.fill();
    c.strokeStyle=lv.id===campSel?'#ffd890':'rgba(232,223,201,.5)';c.lineWidth=lv.id===campSel?3:1.5;c.stroke();
    c.fillStyle='#fff';c.font='700 15px system-ui';c.textAlign='center';
    c.fillText(done?'✓':unl?String(lv.id):'🔒',x,y+5);
    c.font='11px system-ui';c.fillStyle='rgba(232,223,201,.8)';
    c.fillText(lv.name.split(' ').slice(0,2).join(' '),x,y+36);
  });
}
function campPick(cx,cy){
  const cv=$('campMap');const r=cv.getBoundingClientRect();
  const x=(cx-r.left)*cv.width/r.width,y=(cy-r.top)*cv.height/r.height;
  let best=null,bd=1e9;
  CAMP_POS.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;best=i}});
  if(bd>44)return;
  campSel=best+1;const lv=LEVELS[best];
  const done=SaveMan.d.completed[lv.id];const unl=SaveMan.levelUnlocked(lv.id);
  const bestT=SaveMan.d.best[lv.id+'/Medium']||SaveMan.d.best[lv.id+'/Easy']||SaveMan.d.best[lv.id+'/Hard'];
  $('campInfo').innerHTML='<b style="color:#ffd890">Level '+lv.id+' — '+lv.name+'</b> (Act '+lv.ch+')<br>'+lv.blurb+'<br>'
    +(done?('✓ Completed · Best: '+fmtT(bestT)+' · Dobara khelo!'):unl?(lv.id===1?'Playable hai — Khelo dabao.':'Chapter unlocked — ye level agle milestone mein aayega (abhi locked rakha hai taaki adhoora na lage).'):'🔒 Locked — pehle pichhla chapter poora karo.');
  $('campPlay').textContent=lv.id===1?(done?'Level 1 Dobara Khelo':'Level 1 Khelo'):'Jald Aa Raha Hai';
  $('campPlay').disabled=lv.id!==1;
  drawCamp();
}
function openCamp(){$('campaign').style.display='flex';drawCamp()}
if($('campMap')){
  $('campMap').addEventListener('pointerdown',e=>campPick(e.clientX,e.clientY));
  $('campBack').addEventListener('click',()=>{$('campaign').style.display='none'});
  $('campBtn')&&$('campBtn').addEventListener('click',openCamp);
  $('campPlay').addEventListener('click',()=>{if(campSel!==1)return;$('campaign').style.display='none';$('start').click()});
}
/* pause */
let paused=false;
function setPause(v){
  if(state!=='play')return;paused=v;
  $('pauseScr').style.display=v?'flex':'none';
  if(v){document.exitPointerLock&&document.exitPointerLock()}
  else if(!isTouch)lockReq();
}
if($('pauseScr')){
  $('resumeBtn').addEventListener('click',()=>setPause(false));
  $('pauseRestart').addEventListener('click',()=>location.reload());
  document.addEventListener('pointerlockchange',()=>{
    if(state==='play'&&!isTouch&&!document.pointerLockElement&&!paused&&$('donate').style.display!=='flex'&&$('campaign').style.display!=='flex')setPause(true);
  });
}
/* gfx + volume settings */
{const gr=$('gfxRow');
 if(gr){const cur=localStorage.getItem('raazGfx')||'Medium';$('gfxVal').textContent=cur;
  const paint=()=>document.querySelectorAll('[data-gfx]').forEach(b=>b.classList.toggle('active',b.dataset.gfx===(localStorage.getItem('raazGfx')||'Medium')));
  document.querySelectorAll('[data-gfx]').forEach(b=>b.addEventListener('click',()=>{localStorage.setItem('raazGfx',b.dataset.gfx);$('gfxVal').textContent=b.dataset.gfx;paint()}));
  paint();}
 const vol=$('vol');
 if(vol){const v=clamp(+localStorage.getItem('raazVol')||.9,0,1);vol.value=v;$('volVal').textContent=Math.round(v*100)+'%';
  vol.addEventListener('input',()=>{const nv=clamp(+vol.value,0,1);localStorage.setItem('raazVol',String(nv));$('volVal').textContent=Math.round(nv*100)+'%';if(master)master.gain.value=nv});}
}
