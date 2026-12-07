(function(){
const $=id=>document.getElementById(id);if(!$('pfJobs'))return;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fa=n=>Number(n).toLocaleString('fa-IR');
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
let D=null,jobs={},locked=[],job='',st={};
const need=()=>jobs[job]||[];
function chips(){$('pfJobs').innerHTML=Object.keys(jobs).map(n=>`<button type="button" class="pf-chip" data-j="${esc(n)}" aria-pressed="${n===job}">${esc(n)}</button>`).join('')+locked.map(n=>`<button type="button" class="pf-chip lock" data-l="1">🔒 ${esc(n)}</button>`).join('')}
function draw(){
  const L=need();
  if(!job){$('pfList').innerHTML='<p style="color:#64748b">یک شغل انتخاب کنید.</p>';$('pfBar').innerHTML='';return}
  $('pfList').innerHTML=L.map(n=>{const v=st[n]||'';const m=D.items[n]||{};return `<div class="pf-it" data-n="${esc(n)}" data-v="${v}"><div><b>${esc(n)}</b><small>${esc(m.body_part||'')} · ${esc(m.reference||'')}</small></div><div class="pf-seg"><button type="button" data-k="ok" aria-pressed="${v==='ok'}">تحویل</button><button type="button" data-k="no" aria-pressed="${v==='no'}">عدم تحویل</button><button type="button" data-k="ex" aria-pressed="${v==='ex'}">معاف</button></div></div>`}).join('');
  const done=L.filter(n=>st[n]==='ok').length,ex=L.filter(n=>st[n]==='ex').length,tot=L.length-ex,miss=L.filter(n=>!st[n]||st[n]==='no').length;
  const p=tot?Math.round(done/tot*100):0;
  $('pfBar').innerHTML=`<b>${fa(p)}٪ تکمیل</b><i><u style="width:${p}%"></u></i><span>${fa(done)} از ${fa(tot)} تحویل شده · ${fa(miss)} کسری</span>`;
}
$('pfJobs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.l){$('pfCode').scrollIntoView({behavior:'smooth',block:'center'});$('pfCodeIn').focus();return}job=b.dataset.j;st={};chips();draw()});
$('pfList').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;const n=b.closest('.pf-it').dataset.n;st[n]=st[n]===b.dataset.k?'':b.dataset.k;draw()});
$('pfPrint').onclick=()=>{if(!job)return;const v=id=>esc($(id).value),L=need();
  const lab={ok:'تحویل شد',no:'عدم تحویل',ex:'معاف',undefined:'',"":""};
  $('pfSheet').innerHTML=`<div class="hd"><div><h2>فرم تحویل تجهیزات حفاظت فردی (PPE)</h2><div>NUVEX HSE</div></div><div style="text-align:left">NVX-HS-FR-PPE<br/>REV 1</div></div>
  <table><tr><th>نام و نام خانوادگی</th><td>${v('pfName')}</td><th>شغل</th><td>${esc(job)}</td></tr><tr><th>شماره پرسنلی</th><td>${v('pfNo')}</td><th>تاریخ</th><td>${v('pfDate')}</td></tr><tr><th>پروژه / پیمانکار</th><td>${v('pfProj')}</td><th>تحویل‌دهنده</th><td>${v('pfBy')}</td></tr></table>
  <table><tr><th style="width:34px">ردیف</th><th>قلم حفاظت فردی</th><th>عضو بدن</th><th>وضعیت</th><th>تاریخ تحویل</th></tr>${L.map((n,i)=>`<tr><td>${fa(i+1)}</td><td>${esc(n)}</td><td>${esc((D.items[n]||{}).body_part||'')}</td><td>${lab[st[n]]||''}</td><td></td></tr>`).join('')}</table>
  <p>اینجانب تعهد می‌نمایم از تجهیزات حفاظت فردی تحویل‌شده در طول کار استفاده کنم و آموزش‌های ایمنی را دیده‌ام.</p>
  <table><tr><th style="width:50%">امضای تحویل‌گیرنده</th><th>امضای تحویل‌دهنده</th></tr><tr><td style="height:46px"></td><td></td></tr></table>
  <div class="ft">این فرم جایگزین حذف خطر و کنترل مهندسی نیست · NUVEX HSE</div>`;window.print()};
$('pfDate').value=new Date().toLocaleDateString('fa-IR-u-nu-latn');
async function unlock(code){const E=await (await fetch('data/ppe-paid.enc.json?v=1')).json();
  const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(E.s),iterations:200000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(E.i)},key,b64(E.c))))}
$('pfUnlock').onclick=async()=>{const c=$('pfCodeIn').value.trim(),m=$('pfCodeMsg');if(!c)return;m.textContent='در حال بررسی…';
  try{const P=await unlock(c);Object.assign(jobs,P.jobs);locked=[];chips();m.style.color='#188038';m.textContent='دسترسی کامل فعال شد.';try{sessionStorage.setItem('nvx-ppe',c)}catch(e){}}catch(e){m.style.color='#d93025';m.textContent='کد درست نیست.'}};
fetch('data/ppe-free.json?v=1').then(r=>r.json()).then(async d=>{D=d;jobs=d.jobs;locked=d.lockedNames;
  $('pfRules').innerHTML=d.rules.map(r=>`<li>${esc(r)}</li>`).join('');chips();draw();
  let c='';try{c=sessionStorage.getItem('nvx-ppe')||''}catch(e){}if(c){try{const P=await unlock(c);Object.assign(jobs,P.jobs);locked=[];chips()}catch(e){}}});
})();
