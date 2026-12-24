{const jsEl=$('joySize'),joEl=$('joyOp');
 if(jsEl&&joEl){jsEl.value=joySize;$('joySizeVal').textContent=joySize+'px';joEl.value=joyOpacity;$('joyOpVal').textContent=(+joyOpacity).toFixed(1);
  jsEl.addEventListener('input',()=>{joySize=clamp(+jsEl.value,90,190);localStorage.setItem('haveliJoySize',String(joySize));$('joySizeVal').textContent=joySize+'px';applyJoySettings()});
  joEl.addEventListener('input',()=>{joyOpacity=clamp(+joEl.value,.3,1);localStorage.setItem('haveliJoyOpacity',String(joyOpacity));$('joyOpVal').textContent=joyOpacity.toFixed(1);applyJoySettings()});
  const paintJoy=()=>document.querySelectorAll('[data-joy]').forEach(b=>b.classList.toggle('active',b.dataset.joy===joySide));
  document.querySelectorAll('[data-joy]').forEach(b=>b.addEventListener('click',()=>{joySide=b.dataset.joy;localStorage.setItem('haveliJoySide',joySide);paintJoy();applyJoySettings()}));
  paintJoy();applyJoySettings();}}
