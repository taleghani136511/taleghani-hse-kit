(function(){
const body=document.getElementById('jsBody');if(!body)return;
const fa=n=>Number(n).toLocaleString('fa-IR');
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LV=[[1,4,'#2e7d32','کم'],[5,9,'#d99a00','متوسط'],[10,16,'#e07b00','بالا'],[17,25,'#c62828','بحرانی']];
const level=p=>{for(const l of LV)if(p>=l[0]&&p<=l[1])return l;return null};
let KB={control_types:[],activities:[]},locked=6,rows=[],sel=new Set();
const $=id=>document.getElementById(id);
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function opts(v,list){return '<option value=""></option>'+list.map(x=>`<option value="${x[0]}"${String(v)===String(x[0])?' selected':''}>${x[1]}</option>`).join('')}
const N=[1,2,3,4,5].map(i=>[i,fa(i)]);
function rowHtml(r,i){
  const p=(+r.p||0)*(+r.s||0),q=(+r.ap||0)*(+r.as||0),l=p&&level(p),m=q&&level(q);
  return `<tr data-i="${i}"><td><input type="text" data-f="step" value="${esc(r.step)}" aria-label="مرحله کار"/></td><td><input type="text" data-f="hazard" value="${esc(r.hazard)}" aria-label="خطر"/></td><td><input type="text" data-f="effect" value="${esc(r.effect)}" aria-label="پیامد"/></td>
  <td class="n"><select class="n" data-f="p" aria-label="احتمال">${opts(r.p,N)}</select></td><td class="n"><select class="n" data-f="s" aria-label="شدت">${opts(r.s,N)}</select></td>
  <td><span class="js-r" style="${l?'background:'+l[2]:''}">${l?fa(p)+' · '+l[3]:'—'}</span></td>
  <td><select data-f="ct" aria-label="نوع کنترل">${opts(r.ct,KB.control_types.map(c=>[c.code,c.name.split(' (')[0]]))}</select></td><td><textarea data-f="control" rows="1" aria-label="اقدام کنترلی">${esc(r.control)}</textarea></td>
  <td class="n"><select class="n" data-f="ap" aria-label="احتمال باقی‌مانده">${opts(r.ap,N)}</select></td><td class="n"><select class="n" data-f="as" aria-label="شدت باقی‌مانده">${opts(r.as,N)}</select></td>
  <td><span class="js-r" style="${m?'background:'+m[2]:''}">${m?fa(q)+' · '+m[3]:'—'}</span></td><td><button class="js-x" type="button" aria-label="حذف ردیف">×</button></td></tr>`}
function draw(){
  body.innerHTML=rows.map(rowHtml).join('')||'<tr><td colspan="12" style="padding:28px;text-align:center;color:#64748b">فعالیت را بنویسید یا از فهرست بالا انتخاب کنید.</td></tr>';
  const mx=Math.max(0,...rows.map(r=>(+r.p||0)*(+r.s||0))),mr=Math.max(0,...rows.map(r=>(+r.ap||0)*(+r.as||0)));
  $('jsSum').innerHTML=`<span><b>${fa(rows.length)}</b> ردیف</span><span>بیشترین ریسک اولیه: <b>${mx?fa(mx)+' · '+level(mx)[3]:'—'}</b></span><span>بیشترین ریسک باقی‌مانده: <b>${mr?fa(mr)+' · '+level(mr)[3]:'—'}</b></span>`;
}
function chips(){
  $('jsChips').innerHTML=KB.activities.map(a=>`<button type="button" class="js-chip" data-id="${a.id}" aria-pressed="${sel.has(a.id)}">${esc(a.title)}</button>`).join('')+(locked?`<button type="button" class="js-chip lock" data-lock="1">🔒 ${fa(locked)} فعالیت دیگر</button>`:'');
}
function addAct(a){a.steps.forEach(st=>st.hazards.forEach(h=>rows.push({step:st.name,hazard:h.name,effect:h.effects.join('، '),p:'',s:'',ct:'',control:'',ap:'',as:''})))}
function rebuild(){const keep=rows.filter(r=>!r._a);rows=[];KB.activities.filter(a=>sel.has(a.id)).forEach(addAct);rows=rows.concat(keep.filter(r=>r._m));draw();chips()}
function match(t){t=(t||'').toLowerCase();return KB.activities.map(a=>{let s=0;a.keywords.forEach(k=>{if(k&&t.includes(k.toLowerCase()))s+=10});a.steps.forEach(st=>st.hazards.forEach(h=>(st.name+' '+h.name).split(/\s+/).forEach(w=>{if(w.length>3&&t.includes(w))s++})));return[s,a]}).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(x=>x[1])}
$('jsAnalyze').onclick=()=>{const t=$('jsTask').value.trim();if(!t)return;const m=match(t);const msg=$('jsMsg');
  if(!m.length){msg.textContent=locked?'موردی پیدا نشد. ممکن است فعالیت در بخش پولی باشد.':'موردی پیدا نشد؛ ردیف را دستی اضافه کنید.';return}
  sel=new Set(m.slice(0,2).map(a=>a.id));msg.textContent='پیشنهاد برای: '+m.slice(0,2).map(a=>a.title).join(' + ');rebuild()};
$('jsTask').addEventListener('keydown',e=>{if(e.key==='Enter')$('jsAnalyze').click()});
$('jsChips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.lock){$('jsCode').scrollIntoView({behavior:'smooth',block:'center'});$('jsCodeIn').focus();return}
  const id=b.dataset.id;sel.has(id)?sel.delete(id):sel.add(id);rebuild()});
body.addEventListener('input',e=>{const t=e.target,tr=t.closest('tr');if(!tr||!t.dataset.f)return;const r=rows[+tr.dataset.i];r[t.dataset.f]=t.value;r._m=1;
  if(t.tagName==='SELECT'){const keep=document.activeElement;draw();const f=body.querySelector(`tr[data-i="${tr.dataset.i}"] [data-f="${t.dataset.f}"]`);f&&f.focus()}});
body.addEventListener('click',e=>{if(e.target.classList.contains('js-x')){rows.splice(+e.target.closest('tr').dataset.i,1);draw()}});
$('jsAdd').onclick=()=>{rows.push({step:'',hazard:'',effect:'',p:'',s:'',ct:'',control:'',ap:'',as:'',_m:1});draw()};
$('jsPrint').onclick=()=>{$('jsPH').textContent='پروژه: '+$('jsProj').value+' · فعالیت: '+$('jsTask').value+' · تاریخ: '+$('jsDate').value+' · تهیه‌کننده: '+$('jsBy').value;window.print()};
$('jsCsv').onclick=()=>{const H=['مرحله','خطر','پیامد','احتمال','شدت','ریسک','نوع کنترل','اقدام کنترلی','احتمال باقی‌مانده','شدت باقی‌مانده','ریسک باقی‌مانده'];
  const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  const L=[H.map(q).join(',')].concat(rows.map(r=>[r.step,r.hazard,r.effect,r.p,r.s,(+r.p||0)*(+r.s||0)||'',r.ct,r.control,r.ap,r.as,(+r.ap||0)*(+r.as||0)||''].map(q).join(',')));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+L.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='NUVEX-JSA.csv';a.click()};
$('jsDate').value=new Date().toLocaleDateString('fa-IR-u-nu-latn');
async function unlock(code){
  const E=await (await fetch('data/jsa-paid.enc.json?v=1')).json();
  const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(E.s),iterations:200000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt']);
  const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(E.i)},key,b64(E.c));
  return JSON.parse(new TextDecoder().decode(pt));
}
$('jsUnlock').onclick=async()=>{const c=$('jsCodeIn').value.trim(),m=$('jsCodeMsg');if(!c)return;m.textContent='در حال بررسی…';
  try{const P=await unlock(c);KB.activities=KB.activities.concat(P.activities);locked=0;chips();m.style.color='#188038';m.textContent='دسترسی کامل فعال شد.';try{sessionStorage.setItem('nvx-jsa',c)}catch(e){}}
  catch(e){m.style.color='#d93025';m.textContent='کد درست نیست.'}};
fetch('data/jsa-free.json?v=1').then(r=>r.json()).then(async d=>{KB=d;chips();draw();
  let c='';try{c=sessionStorage.getItem('nvx-jsa')||''}catch(e){}
  if(c){try{const P=await unlock(c);KB.activities=KB.activities.concat(P.activities);locked=0;chips()}catch(e){}}});
})();
