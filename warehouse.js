(function(){
const root=document.getElementById('whList');if(!root)return;
const KEY='nvx-wh-v1';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
S.a=S.a||{};S.m=S.m||{};
const fa=n=>Number(n).toLocaleString('fa-IR');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let total=0;
function row(i,q){const v=S.a[i]||'';return `<div class="wh-row" data-i="${i}" data-v="${v}"><span class="wh-n">${fa(i)}</span><div class="wh-q">${esc(q)}<input type="text" placeholder="توضیح مغایرت" value="${esc(S.n&&S.n[i]||'')}" aria-label="توضیح ردیف ${i}"/></div><div class="wh-seg" role="group" aria-label="وضعیت ردیف ${i}"><button type="button" data-k="ok" aria-pressed="${v==='ok'}">OK</button><button type="button" data-k="no" aria-pressed="${v==='no'}">NO</button><button type="button" data-k="na" aria-pressed="${v==='na'}">N/A</button></div></div>`}
function stats(){const vals=Object.values(S.a).filter(Boolean);const ok=vals.filter(v=>v==='ok').length,no=vals.filter(v=>v==='no').length;const ap=ok+no;
  document.getElementById('whPct').textContent=ap?fa(Math.round(ok/ap*100))+'٪ انطباق':'—';
  document.getElementById('whDone').textContent=fa(vals.length)+' از '+fa(total)+' ثبت‌شده · '+fa(no)+' مغایرت';
  document.getElementById('whBar').style.width=(total?vals.length/total*100:0)+'%'}
fetch('data/warehouse-checklist.json?v=1').then(r=>r.json()).then(D=>{
  let i=0,h='';
  D.forEach(s=>{h+=`<section class="wh-sec"><h2>${esc(s.t)}<small>${fa(s.q.length)} مورد</small></h2>`;s.q.forEach(q=>{i++;h+=row(i,q)});h+='</section>'});
  total=i;root.innerHTML=h;stats();
});
root.addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;const r=b.closest('.wh-row'),i=r.dataset.i,k=b.dataset.k;
  S.a[i]=S.a[i]===k?'':k;r.dataset.v=S.a[i];r.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===S.a[i]));save();stats()});
root.addEventListener('input',e=>{if(e.target.matches('.wh-q input')){const i=e.target.closest('.wh-row').dataset.i;S.n=S.n||{};S.n[i]=e.target.value;save()}});
document.querySelectorAll('[data-m]').forEach(el=>{el.value=S.m[el.dataset.m]||'';el.addEventListener('input',()=>{S.m[el.dataset.m]=el.value;save()})});
document.getElementById('whPrint').onclick=()=>window.print();
document.getElementById('whReset').onclick=()=>{if(!confirm('همهٔ پاسخ‌ها پاک شود؟'))return;S={a:{},m:{}};save();location.reload()};
fetch('data/warehouse-locked.json?v=1').then(r=>r.json()).then(L=>{
  const n=L.reduce((a,x)=>a+x.n,0);
  document.getElementById('whLock').innerHTML=`<h2>${fa(L.length)} بخش دیگر · ${fa(n)} مورد (دسترسی پولی)</h2><ul>${L.map(x=>`<li>${esc(x.t)}<em>${fa(x.n)} مورد</em></li>`).join('')}</ul><a class="wh-cta" target="_blank" rel="noopener noreferrer" href="https://wa.me/989127744102?text=${encodeURIComponent('سلام، می‌خواهم «چک‌لیست کامل بازرسی ایمنی انبار» را از NUVEX HSE بگیرم.')}">خرید چک‌لیست کامل · ۱۵۰٬۰۰۰ تومان</a>`});
})();
