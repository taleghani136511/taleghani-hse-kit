(function(){
const grid=document.getElementById('fmGrid');if(!grid)return;
const tabs=document.getElementById('fmTabs'),cnt=document.getElementById('fmCount');
let D=null,tab='all';
const fa=n=>Number(n).toLocaleString('fa-IR');
const wa=(w,t)=>'https://wa.me/'+w+'?text='+encodeURIComponent(t);
const LOCK='<svg class="fm-lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function card(it){
  const f=!!it.free;
  const act=f?`<a class="fm-btn free" href="${esc(it.href||it.file)}"${it.href?'':' download'}>${it.href?'باز کردن آنلاین':'دانلود رایگان'}</a>`
    :`<a class="fm-btn" href="${wa(D.wa,'سلام، می‌خواهم دسترسی «'+it.title+'» را از NUVEX HSE بگیرم.')}" target="_blank" rel="noopener noreferrer">${LOCK}خرید دسترسی</a>`;
  const price=f?'<span class="fm-price">رایگان</span>':`<span class="fm-price">${fa(it.price)}<small>${D.currency}</small></span>`;
  return `<article class="fm-card"><div class="fm-top"><span class="fm-ext" data-t="${it.type}">${it.type.toUpperCase()}</span><span class="fm-badge" data-p="${f?0:1}">${f?'نمونهٔ رایگان':'دسترسی پولی'}</span></div><h3>${esc(it.title)}</h3><p>${esc(it.desc)}</p><ul class="fm-has">${it.has.map(h=>`<li>${esc(h)}</li>`).join('')}</ul><div class="fm-foot">${price}${act}</div></article>`;
}
function render(){
  const list=D.items.filter(i=>tab==='all'||(tab==='free'?i.free:!i.free));
  grid.innerHTML=list.map(card).join('');
  cnt.textContent=fa(list.length)+' فرم';
  tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===tab));
}
tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.t;render()});
fetch('data/forms.json?v=20261207').then(r=>r.json()).then(d=>{
  D=d;render();
  const b=document.getElementById('fmBundle');
  b.innerHTML=`<div><h3>${esc(d.bundle.title)}</h3><p>${esc(d.bundle.note)}</p></div><div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap"><b style="font-size:20px">${fa(d.bundle.price)} ${d.currency}</b><a class="fm-btn" href="${wa(d.wa,'سلام، می‌خواهم «'+d.bundle.title+'» را از NUVEX HSE بگیرم.')}" target="_blank" rel="noopener noreferrer">${LOCK}خرید بسته</a></div>`;
  document.getElementById('fmSoon').innerHTML=d.soon.map(s=>`<div><b>${esc(s.title)}</b><span>${esc(s.d)}</span></div>`).join('');
}).catch(()=>{grid.innerHTML='<p>بارگذاری فرم‌ها ممکن نشد. لطفاً صفحه را دوباره باز کنید.</p>'});
})();
