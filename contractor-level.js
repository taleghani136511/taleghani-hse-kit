(function(){
const $=id=>document.getElementById(id);if(!$('clRes'))return;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const LBL={1:['سطح ۱ — ریسک بالا','#c62828'],2:['سطح ۲ — ریسک متوسط','#e07b00'],3:['سطح ۳ — ریسک کم','#2e7d32']};
let duties=[],full=false;
const val=n=>(document.querySelector(`input[name="${n}"]:checked`)||{}).value;
function calc(){
  const v=val('cv'),p=val('cp'),r=val('cr');
  const lvl={A:1,B:2,C:3}[r],code=r+p+v;
  const [t,c]=LBL[lvl];
  $('clRes').style.background=c;$('clRes').innerHTML=`<b>${t}</b><code dir="ltr">${code}</code>`;
  $('clTb').innerHTML=`<tr><th>وظیفه</th><th>مسئول</th></tr>`+duties.map(d=>`<tr><td>${esc(d.t)}</td><td>${esc(d.o[lvl])}</td></tr>`).join('');
  $('clMore').style.display=full?'none':'flex';
  return{lvl,code,t,c}
}
document.querySelectorAll('.cl-q input').forEach(i=>i.addEventListener('change',calc));
$('clPrint').onclick=()=>{const x=calc(),e=id=>esc($(id).value);
  $('clSheet').innerHTML=`<div class="hd"><div><h2>تعیین سطح پیمانکار</h2><div>NUVEX HSE</div></div><div style="text-align:left">NVX-HS-CL<br/>REV 1</div></div>
  <table><tr><th>پیمانکار</th><td>${e('clName')}</td><th>پروژه</th><td>${e('clProj')}</td></tr><tr><th>سطح</th><td>${x.t}</td><th>کد</th><td dir="ltr" style="text-align:right">${x.code}</td></tr></table>
  <table><tr><th>وظیفه</th><th>مسئول</th></tr>${duties.map(d=>`<tr><td>${esc(d.t)}</td><td>${esc(d.o[x.lvl])}</td></tr>`).join('')}</table><div class="ft">NUVEX HSE</div>`;window.print()};
async function unlock(code){const E=await (await fetch('data/contractor-paid.enc.json?v=1')).json();
  const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(E.s),iterations:200000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(E.i)},key,b64(E.c))))}
$('clUnlock').onclick=async()=>{const c=$('clCodeIn').value.trim(),m=$('clCodeMsg');if(!c)return;m.textContent='در حال بررسی…';
  try{const P=await unlock(c);duties=duties.concat(P.duties);full=true;calc();m.style.color='#188038';m.textContent='دسترسی کامل فعال شد.';try{sessionStorage.setItem('nvx-cl',c)}catch(e){}}catch(e){m.style.color='#d93025';m.textContent='کد درست نیست.'}};
fetch('data/contractor-free.json?v=1').then(r=>r.json()).then(async d=>{duties=d.duties;
  let c='';try{c=sessionStorage.getItem('nvx-cl')||''}catch(e){}if(c){try{const P=await unlock(c);duties=duties.concat(P.duties);full=true}catch(e){}}calc()});
})();
