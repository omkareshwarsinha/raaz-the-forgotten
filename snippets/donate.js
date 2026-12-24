/* ================= DONATE (Support @omnintell) =================
   Supabase connect karne ke liye neeche 2 values bhar do (SETUP.md dekho).
   Khalis (empty) ho to form localStorage mein save hoga (demo mode). */
const SUPABASE_URL='';
const SUPABASE_ANON='';
const BRAND_IG='omnintell';
const sbOn=()=>!!(SUPABASE_URL&&SUPABASE_ANON);
function sbHeaders(extra){
  const h={apikey:SUPABASE_ANON,...(extra||{})};
  if(SUPABASE_ANON.startsWith('eyJ'))h.Authorization='Bearer '+SUPABASE_ANON;
  return h;
}
let qrBase=null,qrTiles=[],qrProg=0,qrHoldRaf=null,qrHolding=false;
const QR_N=11;
function qrBuildTiles(){
  qrTiles=[];const idx=[...Array(QR_N*QR_N).keys()];
  for(let i=idx.length-1;i>0;i--){const j=(rnd()*(i+1))|0;const t=idx[i];idx[i]=idx[j];idx[j]=t}
  qrTiles=idx;
}
function qrDraw(){
  const cv=$('qrScramble'),ctx=cv.getContext('2d');if(!qrBase)return;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,440,440);
  const ts=440/QR_N;
  const order=[...qrTiles].sort((a,b)=>a-b);
  const fixed=Math.floor(qrProg*order.length);
  const fixedSet=new Set(order.slice(0,fixed));
  const rest=qrTiles.filter(i=>!fixedSet.has(i));
  const drawTile=(tileIdx,destIdx)=>{
    const sx=(tileIdx%QR_N)*ts,sy=((tileIdx/QR_N)|0)*ts;
    const dx2=(destIdx%QR_N)*ts,dy2=((destIdx/QR_N)|0)*ts;
    ctx.drawImage(qrBase,sx,sy,ts,ts,dx2,dy2,ts+1,ts+1);
  };
  fixedSet.forEach(i=>drawTile(i,i));
  rest.forEach((tileIdx,k)=>drawTile(tileIdx,(k*37+11)%(QR_N*QR_N)));
}
function qrLoop(){
  if(!qrHolding){qrProg=Math.max(0,qrProg-.06)}else{qrProg=Math.min(1,qrProg+.022)}
  qrDraw();
  const hb=$('qrHold');hb.classList.toggle('holding',qrHolding&&qrProg<1);
  hb.textContent=qrProg>=1?'QR khul gaya — scan karke pay karo':qrHolding?'Ruko… QR jud raha hai…':'QR dekhne ke liye dabaye rakho…';
  if(qrProg>=1){$('qrScramble').style.display='none';const im=$('qrImg');im.src='assets/qr.png';im.style.display='block';qrHolding=false;qrHoldRaf=null;return}
  if(qrProg<=0&&!qrHolding){qrHoldRaf=null;return}
  qrHoldRaf=requestAnimationFrame(qrLoop);
}
function qrInit(){
  if(qrBase)return;
  const img=new Image();
  img.onload=()=>{qrBase=img;qrBuildTiles();qrDraw()};
  img.onerror=()=>{$('qrScramble').getContext('2d').fillText('QR load nahi hua',20,220)};
  img.src='assets/qr.png';
}
function openDonate(){
  document.exitPointerLock&&document.exitPointerLock();
  $('donate').style.display='flex';
  qrProg=0;$('qrScramble').style.display='block';$('qrImg').style.display='none';
  if(!qrTiles.length)qrBuildTiles();
  qrInit();
}
function closeDonate(){
  qrHolding=false;$('donate').style.display='none';
  if(state==='play')lockReq();
}
function donateSay(t){$('donateMsg').textContent=t}
function storyCaption(ig,amt){
  return '🖤 Thank you @'+ig+' for supporting a rising developer! 🙏\nTumhara ₹'+amt+' support Omnintell Labs ke liye bahut matlab rakhta hai.\nAndheri Haveli tumhari wajah se aur behtar banegi. 🖤\n\nThank you for believing in @'+BRAND_IG+' ❤️‍🔥';
}
async function submitDonate(e){
  e.preventDefault();
  const ig=$('dIg').value.trim().replace(/^@/,'').toLowerCase();
  const amt=parseFloat($('dAmt').value);
  const utr=$('dUtr').value.trim();
  const shot=$('dShot').files&&$('dShot').files[0];
  if(!/^[a-z0-9._]{1,30}$/.test(ig)){donateSay('Instagram ID sahi se likho (letters, numbers, . aur _ hi allowed hain).');return}
  if(!(amt>0)){donateSay('Amount daalo (₹1 se zyada).');return}
  if(!$('dConsent').checked){donateSay('Story mention ke liye consent checkbox tick karo.');return}
  const btn=$('dSubmit');btn.disabled=true;btn.textContent='Bhej rahe hain…';
  const row={donor_instagram:ig,amount:amt,upi_ref:utr||null,screenshot_path:null,status:'pending'};
  try{
    if(sbOn()){
      let sp=null;
      if(shot){
        sp='proof/'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+(shot.name.split('.').pop()||'jpg');
        const up=await fetch(SUPABASE_URL+'/storage/v1/object/donations/'+encodeURIComponent(sp),{
          method:'POST',headers:sbHeaders({'Content-Type':shot.type||'image/jpeg'}),body:shot});
        if(!up.ok)throw new Error('screenshot upload nahi hua ('+up.status+')');
        row.screenshot_path=sp;
      }
      const res=await fetch(SUPABASE_URL+'/rest/v1/donations',{
        method:'POST',headers:sbHeaders({'Content-Type':'application/json',Prefer:'return=representation'}),body:JSON.stringify(row)});
      if(!res.ok)throw new Error('submit nahi hua ('+res.status+')');
    }else{
      const q=JSON.parse(localStorage.getItem('haveliDonations')||'[]');
      q.push({...row,at:new Date().toISOString(),hasShot:!!shot});localStorage.setItem('haveliDonations',JSON.stringify(q));
    }
    donateSay('Dhanyavaad @'+ig+'! 🖤 Admin verify karke tumhe story par mention karega. Caption preview: '+storyCaption(ig,amt));
    $('donateForm').reset();$('dConsent').checked=false;
  }catch(err){donateSay('Error: '+err.message+'. Dobara try karo ya screenshot/UTR baad mein bhi chalega.')}
  btn.disabled=false;btn.textContent='Submit Karo';
}
if($('qrHold')){
  const hb=$('qrHold');
  hb.addEventListener('pointerdown',e=>{e.preventDefault();qrHolding=true;if(!qrHoldRaf)qrLoop()});
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>hb.addEventListener(ev,()=>{qrHolding=false}));
  $('copyUpi').addEventListener('click',async()=>{try{await navigator.clipboard.writeText('osinh8781@okaxis');donateSay('UPI ID copy ho gayi: osinh8781@okaxis')}catch(_){donateSay('UPI ID: osinh8781@okaxis')}});
  $('donateForm').addEventListener('submit',submitDonate);
  $('donateClose').addEventListener('click',closeDonate);
  const sb1=$('supportBtn1');if(sb1)sb1.addEventListener('click',openDonate);
}
