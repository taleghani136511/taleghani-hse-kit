(function(){
const $=id=>document.getElementById(id);if(!$('imBody'))return;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fa=n=>Number(n).toLocaleString('fa-IR');
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const ST=['انجام نشده','در جریان','انجام شد'],PC={1:'#c62828',2:'#e07b00',3:'#1975bb',4:'#64748b'};
const KEY='nvx-ims-v1';let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let docs=[],total=0,fp=0,full=false;
function draw(){
  const L=docs.filter(d=>!fp||d.p===fp);
  $('imBody').innerHTML=L.map(d=>{const s=(S[d.c]||{}).s||ST[0],o=(S[d.c]||{}).o||'';return `<tr data-c="${esc(d.c)}" data-s="${s}"><td dir="ltr" style="text-align:right">${esc(d.c)}</td><td>${esc(d.k)}</td><td>${esc(d.t)}</td><td>${esc(d.y)}</td><td><span class="im-p" style="background:${PC[d.p]}">${fa(d.p)}</span></td><td>${fa(d.w)}</td><td><select data-f="s">${ST.map(x=>`<option${x===s?' selected':''}>${x}</option>`).join('')}</select></td><td><input data-f="o" value="${esc(o)}" placeholder="مسئول"/></td></tr>`}).join('');
  const done=docs.filter(d=>(S[d.c]||{}).s===ST[2]).length,prog=docs.filter(d=>(S[d.c]||{}).s===ST[1]).length;
  let h=`<div><b>${fa(Math.round(docs.length?done/docs.length*100:0))}٪</b>پیشرفت کل<i><u style="width:${docs.length?done/docs.length*100:0}%"></u></i></div><div><b>${fa(done)}</b>انجام شد</div><div><b>${fa(prog)}</b>در جریان</div><div><b>${fa(docs.length-done-prog)}</b>انجام نشده</div>`;
  $('imSum').innerHTML=h;
  $('imMore').style.display=full?'none':'flex';
}
$('imBody').addEventListener('change',e=>{const tr=e.target.closest('tr');if(!tr)return;const c=tr.dataset.c;S[c]=S[c]||{};S[c][e.target.dataset.f]=e.target.value;save();if(e.target.dataset.f==='s')draw()});
$('imBody').addEventListener('input',e=>{if(e.target.dataset.f==='o'){const c=e.target.closest('tr').dataset.c;S[c]=S[c]||{};S[c].o=e.target.value;save()}});
$('imF').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;fp=+b.dataset.p;$('imF').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.p===fp));draw()});
$('imCsv').onclick=()=>{const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';const L=[['کد','نوع','عنوان','دوره','اولویت','هفته','وضعیت','مسئول']].concat(docs.map(d=>[d.c,d.k,d.t,d.y,d.p,d.w,(S[d.c]||{}).s||ST[0],(S[d.c]||{}).o||'']));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+L.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='NUVEX-IMS-plan.csv';a.click()};
$('imPrint').onclick=()=>window.print();
async function unlock(code){const E=await (await fetch('data/ims-paid.enc.json?v=1')).json();
  const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(E.s),iterations:200000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(E.i)},key,b64(E.c))))}
function merge(P){docs=docs.concat(P.docs).sort((a,b)=>a.w-b.w||a.p-b.p);full=true}
$('imUnlock').onclick=async()=>{const c=$('imCodeIn').value.trim(),m=$('imCodeMsg');if(!c)return;m.textContent='در حال بررسی…';
  try{merge(await unlock(c));draw();m.style.color='#188038';m.textContent='دسترسی کامل فعال شد.';try{sessionStorage.setItem('nvx-ims',c)}catch(e){}}catch(e){m.style.color='#d93025';m.textContent='کد درست نیست.'}};
fetch('data/ims-free.json?v=1').then(r=>r.json()).then(async d=>{docs=d.docs;total=d.total;
  let c='';try{c=sessionStorage.getItem('nvx-ims')||''}catch(e){}if(c){try{merge(await unlock(c))}catch(e){}}draw()});
})();
