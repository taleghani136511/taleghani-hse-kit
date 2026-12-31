(function(){
const $=id=>document.getElementById(id);if(!$('tbJobs'))return;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let D=null,jobs=[],locked=[],sel=new Set(),off=new Set(),att=[{n:'',j:''},{n:'',j:''},{n:'',j:''}];
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function topics(){const s=new Set();jobs.filter(j=>sel.has(j.job)).forEach(j=>j.topics.forEach(t=>s.add(t)));return [...s]}
function chips(){$('tbJobs').innerHTML=jobs.map(j=>`<button type="button" class="tb-chip" data-j="${esc(j.job)}" aria-pressed="${sel.has(j.job)}">${esc(j.job)}</button>`).join('')+locked.map(n=>`<button type="button" class="tb-chip lock" data-l="1">🔒 ${esc(n)}</button>`).join('')}
function drawTopics(){
  const T=topics();if(!T.length){$('tbTopics').innerHTML='<p style="color:#64748b">یک شغل انتخاب کنید تا موضوع‌های لازم نمایش داده شود.</p>';$('tbCount').textContent='';return}
  const by={};T.forEach(t=>{(by[D.meta[t]||'عمومی']=by[D.meta[t]||'عمومی']||[]).push(t)});
  $('tbTopics').innerHTML=D.cats.filter(c=>by[c]).map(c=>`<div class="tb-cat"><h3>${esc(c)}</h3>${by[c].map(t=>`<label><input type="checkbox" data-t="${esc(t)}" ${off.has(t)?'':'checked'}/>${esc(t)}</label>`).join('')}</div>`).join('');
  $('tbCount').textContent=(T.length-[...off].filter(t=>T.includes(t)).length).toLocaleString('fa-IR')+' موضوع انتخاب شده';
}
function drawAtt(){$('tbAtt').innerHTML=att.map((a,i)=>`<div class="tb-arow" data-i="${i}"><span>${(i+1).toLocaleString('fa-IR')}</span><input data-k="n" value="${esc(a.n)}" placeholder="نام و نام خانوادگی" aria-label="نام"/><input data-k="j" value="${esc(a.j)}" placeholder="شغل" aria-label="شغل"/><button type="button" aria-label="حذف">×</button></div>`).join('')}
$('tbJobs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.l){$('tbCodeIn').focus();$('tbCode').scrollIntoView({behavior:'smooth',block:'center'});return}
  const j=b.dataset.j;sel.has(j)?sel.delete(j):sel.add(j);chips();drawTopics()});
$('tbTopics').addEventListener('change',e=>{const t=e.target.dataset.t;if(!t)return;e.target.checked?off.delete(t):off.add(t);drawTopics()});
$('tbAtt').addEventListener('input',e=>{const r=e.target.closest('.tb-arow');if(r)att[+r.dataset.i][e.target.dataset.k]=e.target.value});
$('tbAtt').addEventListener('click',e=>{if(e.target.tagName==='BUTTON'){att.splice(+e.target.closest('.tb-arow').dataset.i,1);drawAtt()}});
$('tbAddA').onclick=()=>{att.push({n:'',j:''});drawAtt()};
$('tbPrint').onclick=()=>{
  const T=topics().filter(t=>!off.has(t)),v=id=>esc($(id).value),by={};T.forEach(t=>{(by[D.meta[t]||'عمومی']=by[D.meta[t]||'عمومی']||[]).push(t)});
  const rows=att.filter(a=>a.n||a.j);while(rows.length<10)rows.push({n:'',j:''});
  $('tbSheet').innerHTML=`<div class="hd"><div><h2>فرم جلسهٔ آموزش پیش از شروع کار (TBM)</h2><div>Toolbox Meeting · NUVEX HSE</div></div><div style="text-align:left">NVX-HS-FR-03<br/>REV 3</div></div>
  <table><tr><th>پروژه</th><td>${v('tbProj')}</td><th>پیمانکار</th><td>${v('tbCon')}</td></tr><tr><th>تاریخ</th><td>${v('tbDate')}</td><th>ساعت و محل</th><td>${v('tbPlace')}</td></tr><tr><th>ارائه‌دهنده</th><td>${v('tbBy')}</td><th>مدت (دقیقه)</th><td>${v('tbDur')}</td></tr><tr><th>شغل‌ها</th><td colspan="3">${[...sel].map(esc).join('، ')}</td></tr></table>
  <h3 style="margin:8px 0 2px">موضوع‌های آموزش (${T.length.toLocaleString('fa-IR')})</h3>${D.cats.filter(c=>by[c]).map(c=>`<b>${esc(c)}</b><ul>${by[c].map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`).join('')}
  <table><tr><th style="width:36px">ردیف</th><th>نام و نام خانوادگی</th><th>شغل</th><th style="width:120px">امضا</th></tr>${rows.map((a,i)=>`<tr><td>${(i+1).toLocaleString('fa-IR')}</td><td>${esc(a.n)}</td><td>${esc(a.j)}</td><td style="height:26px"></td></tr>`).join('')}</table>
  <div class="ft">این فرم بر پایهٔ ماتریس آموزش TBM تهیه شده است · NUVEX HSE</div>`;window.print()};
$('tbDate').value=new Date().toLocaleDateString('fa-IR-u-nu-latn');
async function unlock(code){const E=await (await fetch('data/tbm-paid.enc.json?v=1')).json();
  const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(E.s),iterations:200000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(E.i)},key,b64(E.c))))}
$('tbUnlock').onclick=async()=>{const c=$('tbCodeIn').value.trim(),m=$('tbCodeMsg');if(!c)return;m.textContent='در حال بررسی…';
  try{const P=await unlock(c);jobs=jobs.concat(P.jobs);locked=[];chips();m.style.color='#188038';m.textContent='دسترسی کامل فعال شد.';try{sessionStorage.setItem('nvx-tbm',c)}catch(e){}}catch(e){m.style.color='#d93025';m.textContent='کد درست نیست.'}};
fetch('data/tbm-free.json?v=1').then(r=>r.json()).then(async d=>{D=d;jobs=d.jobs;locked=d.lockedNames;chips();drawTopics();drawAtt();
  let c='';try{c=sessionStorage.getItem('nvx-tbm')||''}catch(e){}if(c){try{const P=await unlock(c);jobs=jobs.concat(P.jobs);locked=[];chips()}catch(e){}}});
})();
