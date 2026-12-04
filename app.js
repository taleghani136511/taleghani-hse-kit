'use strict';
(() => {
  const LEADS_ENDPOINT = '/api/leads';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const products = [
    {id:1,name:'کلاه ایمنی صنعتی',cat:'حفاظت فردی',img:'images/product-helmet.webp',desc:'حفاظت سر؛ انتخاب بر اساس استاندارد و خطر'},
    {id:2,name:'دستکش ایمنی ضدبرش',cat:'حفاظت فردی',img:'images/product-gloves.webp',desc:'انتخاب بر اساس برش، سایش و مواد شیمیایی'},
    {id:3,name:'جلیقهٔ شبرنگ ایمنی',cat:'ایمنی کارگاهی',img:'images/product-vest.webp',desc:'افزایش دیدپذیری در محیط‌های کاری و کم‌نور'},
    {id:4,name:'کپسول اطفای حریق',cat:'آتش‌نشانی',img:'images/product-extinguisher.webp',desc:'نوع و ظرفیت باید بر اساس ریسک حریق تعیین شود'},
    {id:5,name:'آشکارساز دود',cat:'آتش‌نشانی',img:'images/product-smoke-detector.webp',desc:'تشخیص زودهنگام؛ انتخاب بر اساس محیط و سامانهٔ هشدار'},
    {id:6,name:'جعبهٔ کمک‌های اولیه',cat:'کمک‌های اولیه',img:'images/product-first-aid.webp',desc:'محتویات بر اساس تعداد نفرات و خطرهای محیط'}
  ];
  const grid = document.getElementById('productGrid');
  const form = document.getElementById('leadForm');
  let activeFilter = 'همه';
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function setupHeroWeather() {
    const canvas = document.querySelector('.hero-weather');
    const host = canvas?.parentElement;
    if (!canvas || !host || reduced) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let width = 0;
    let height = 0;
    let drops = [];
    let leaves = [];
    let rainSpeed = 1;
    let windDirection = -1;
    const weather = canvas.dataset.weather || 'rain';
    const count = () => Math.min(150, Math.max(55, Math.round(width / 8)));
    const makeDrop = initial => ({
      x: Math.random() * width,
      y: initial ? Math.random() * height : -30,
      length: 10 + Math.random() * 22,
      speed: 9 + Math.random() * 8,
      drift: -1.8 - Math.random() * 1.5,
      opacity: .15 + Math.random() * .35
    });
    const makeLeaf = initial => ({
      x: Math.random() * width,
      y: initial ? Math.random() * height : -24,
      size: 3 + Math.random() * 4,
      speed: .35 + Math.random() * .75,
      sway: .25 + Math.random() * .65,
      phase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI,
      spin: -.018 + Math.random() * .036,
      opacity: .16 + Math.random() * .25,
      color: ['#d97732','#e7a33d','#b94b2c','#f0c15a'][Math.floor(Math.random() * 4)]
    });
    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drops = Array.from({length: count()}, () => makeDrop(true));
      leaves = Array.from({length: Math.min(14, Math.max(7, Math.round(width / 95)))}, () => makeLeaf(true));
    };
    let frame;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      drops.forEach(drop => {
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x + drop.drift + windDirection * 2.5, drop.y + drop.length);
        ctx.strokeStyle = `rgba(220,238,255,${drop.opacity})`;
        ctx.stroke();
        drop.y += drop.speed * rainSpeed;
        drop.x += (drop.drift * .18) + (windDirection * .22);
        if (drop.y > height + 35) Object.assign(drop, makeDrop(false));
      });
      leaves.forEach(leaf => {
        ctx.save();
        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.rotation);
        ctx.globalAlpha = leaf.opacity;
        ctx.fillStyle = leaf.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, leaf.size, leaf.size * .52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        leaf.y += leaf.speed;
        leaf.x += Math.sin(leaf.phase + leaf.y / 90) * leaf.sway + (windDirection * .18);
        leaf.rotation += leaf.spin;
        if (leaf.y > height + 25) Object.assign(leaf, makeLeaf(false));
      });
      frame = requestAnimationFrame(draw);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    draw();
    document.querySelector('[data-rain-speed]')?.addEventListener('input', event => { rainSpeed = Number(event.target.value); });
    document.querySelector('[data-wind-direction]')?.addEventListener('input', event => { windDirection = Number(event.target.value); });
    window.addEventListener('pagehide', () => { cancelAnimationFrame(frame); observer.disconnect(); }, {once:true});
  }
  setupHeroWeather();
  function setupHeroAudio() {
    const ambient = document.getElementById('heroAmbient');
    const rainAudio = document.getElementById('heroRain');
    const toggle = document.querySelector('[data-sound-toggle]');
    if (!ambient || !rainAudio || !toggle) return;
    ambient.volume = .13;
    rainAudio.volume = .2;
    let enabled = false;
    const update = () => {
      toggle.textContent = `صدای محیط: ${enabled ? 'روشن' : 'خاموش'}`;
      toggle.setAttribute('aria-pressed', String(enabled));
      toggle.classList.toggle('is-on', enabled);
    };
    toggle.addEventListener('click', async () => {
      if (enabled) {
        ambient.pause();
        rainAudio.pause();
        enabled = false;
        update();
        return;
      }
      try {
        await Promise.all([ambient.play(), rainAudio.play()]);
        enabled = true;
        update();
      } catch (_) {
        toggle.textContent = 'برای پخش صدا دوباره بزنید';
      }
    });
    update();
  }
  setupHeroAudio();
  function setupHeroCamera() {
    const hero = document.querySelector('.hero-reference');
    const camera = document.querySelector('.hero-reference-camera');
    if (!hero || !camera || reduced) return;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let frame;
    const move = event => {
      const rect = hero.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - .5) * -18;
      targetY = ((event.clientY - rect.top) / rect.height - .5) * -12;
    };
    const leave = () => { targetX = 0; targetY = 0; };
    const tick = () => {
      currentX += (targetX - currentX) * .045;
      currentY += (targetY - currentY) * .045;
      camera.style.setProperty('--pointer-x', `${currentX.toFixed(2)}px`);
      camera.style.setProperty('--pointer-y', `${currentY.toFixed(2)}px`);
      frame = requestAnimationFrame(tick);
    };
    hero.addEventListener('pointermove', move, {passive:true});
    hero.addEventListener('pointerleave', leave, {passive:true});
    tick();
    window.addEventListener('pagehide', () => { cancelAnimationFrame(frame); hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerleave', leave); }, {once:true});
  }
  setupHeroCamera();
  const scrollToElement = el => {
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({top, behavior: reduced ? 'auto' : 'smooth'});
  };

  function renderProducts() {
    if (!grid) return;
    const visible = activeFilter === 'همه' ? products : products.filter(p => p.cat === activeFilter);
    grid.innerHTML = visible.map(p => `<article class="product-card"><div class="product-photo"><img src="${esc(p.img)}" alt="${esc(p.name)}" width="1200" height="800" loading="lazy"></div><div class="product-content"><span class="category">${esc(p.cat)}</span><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p><div class="product-bottom"><small>قیمت: استعلام</small><button type="button" data-product="${p.id}">استعلام ↗</button></div></div></article>`).join('');
  }
  renderProducts();
  const filterButtons = [...document.querySelectorAll('#filters [data-filter]')];
  function setProductFilter(value) {
    activeFilter = value;
    filterButtons.forEach(button => {
      const active = button.dataset.filter === value;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    renderProducts();
  }
  filterButtons.forEach(button => button.addEventListener('click', () => setProductFilter(button.dataset.filter)));
  document.querySelectorAll('[data-category-filter]').forEach(button => button.addEventListener('click', () => {
    setProductFilter(button.dataset.categoryFilter);
    scrollToElement(document.getElementById('filters'));
  }));
  grid?.addEventListener('click', event => {
    const button = event.target.closest('[data-product]');
    if (!button) return;
    const product = products.find(item => item.id === Number(button.dataset.product));
    if (!product || !form) return;
    form.elements.requestType.value = 'خرید تجهیزات ایمنی';
    form.elements.message.value = `استعلام درباره: ${product.name}\n${product.desc}`;
    scrollToElement(form);
    window.setTimeout(() => form.elements.name.focus({preventScroll:true}), reduced ? 0 : 500);
  });

  const menu = document.getElementById('nav');
  const menuToggle = document.getElementById('menuToggle');
  function setMenu(open) {
    menu?.classList.toggle('open', open);
    menuToggle?.setAttribute('aria-expanded', String(open));
    menuToggle?.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو');
  }
  menuToggle?.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });

  const status = document.getElementById('formStatus');
  form?.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(form);
    if (String(data.get('website') || '').trim()) return;
    const payload = {
      name:String(data.get('name') || '').trim(),
      phone:String(data.get('phone') || '').trim(),
      requestType:String(data.get('requestType') || ''),
      message:String(data.get('message') || ''),
      source:'وب‌سایت TALEGHANI.HSE'
    };
    if (!payload.name || !payload.phone) { status.textContent = 'نام و شماره تماس الزامی است.'; return; }
    const submit = form.querySelector('[type="submit"]');
    const original = submit.innerHTML;
    submit.disabled = true;
    submit.textContent = 'در حال ارسال…';
    status.textContent = 'در حال ثبت درخواست…';
    try {
      const response = await fetch(LEADS_ENDPOINT, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'ثبت درخواست ناموفق بود');
      status.textContent = 'درخواست با موفقیت ثبت شد؛ در اولین فرصت با شما تماس می‌گیریم.';
      form.reset();
    } catch (_) {
      status.textContent = 'ارسال از این میزبان انجام نشد. برای پیگیری مستقیم از واتساپ پیام بدهید.';
    } finally {
      submit.disabled = false;
      submit.innerHTML = original;
    }
  });

  const answers = [
    {keys:['سلام','درود','وقت بخیر','hello','hi'],answer:'سلام، خوش آمدی. دربارهٔ تجهیزات، طرح HSE، ایمنی تندیس یا خدمات این صفحه چه می‌خواهی بدانی؟'},
    {keys:['قیمت','هزینه','چنده','موجودی','تخفیف','خرید تجهیزات'],answer:'قیمت و موجودی به مشخصات فنی و تعداد بستگی دارد و در سایت زنده نیست. روی «استعلام» محصول بزن تا نام کالا به فرم درخواست منتقل شود.'},
    {keys:['hse plan','hseplan','پلن','طرح جامع','طرح اچ','طرح ایمنی','برنامه hse'],answer:'برای برآورد HSE Plan نوع و محل پروژه، تعداد نفرات، فعالیت‌ها، پیمانکاران، الزامات کارفرما و خروجی‌های مدنظر را بنویسید.'},
    {keys:['تندیس','اپلیکیشن','اپ ایمنی'],answer:'ایمنی تندیس راهکار دیجیتال برای ثبت و پیگیری گزارش‌ها و رویدادهای HSE است. پیوند نسخهٔ آنلاین در بخش راهکارهای دیجیتال قرار دارد.'},
    {keys:['کپسول','آتش‌نشانی','اطفای حریق'],answer:'نوع و ظرفیت کپسول باید بر اساس نوع و بار حریق، محیط و استانداردهای لازم تعیین شود؛ قیمت و موجودی را پیش از خرید استعلام کنید.'},
    {keys:['آشکارساز','دود','دتکتور'],answer:'انتخاب و محل نصب آشکارساز دود به سامانه، محیط و دستورالعمل سازنده وابسته است. برای پیشنهاد دقیق‌تر، مشخصات پروژه را بفرستید.'},
    {keys:['دستکش','کلاه','جلیقه','p.p.e.','ppe','حفاظت فردی'],answer:'تجهیز حفاظت فردی را بر اساس نوع مواجهه، استاندارد، اندازه و شرایط کار انتخاب کنید؛ ظاهر کالا به‌تنهایی معیار کافی نیست.'},
    {keys:['جعبه کمک','کمک‌های اولیه','کمک های اولیه'],answer:'محتویات جعبه را متناسب با تعداد نفرات و خطرهای محیط تعیین کنید و مسئول، تاریخ بازبینی و مسیر جایگزینی اقلام را مشخص کنید.'},
    {keys:['سفارش','پرداخت','سبد خرید','ثبت سفارش'],answer:'سایت برای معرفی محصول و دریافت استعلام است؛ پرداخت آنلاین و موجودی زنده ندارد. درخواست را از فرم یا واتساپ پیگیری کنید.'},
    {keys:['تماس','واتساپ','ارتباط','شماره'],answer:'برای گفت‌وگوی مستقیم از پیوند واتساپ در بخش تماس استفاده کنید؛ فرم درخواست هم برای ثبت موضوع در دسترس است.'},
    {keys:['سایت','طراحی وب','طراحی سایت','وب سایت','وب‌سایت','منوی دیجیتال'],answer:'برای طراحی وب‌سایت یا منوی QR، نوع کسب‌وکار و قابلیت‌های موردنیاز را در فرم تماس بنویسید.'}
  ];
  const messages = document.getElementById('chatMessages');
  const normalize = text => String(text).toLocaleLowerCase('fa').replace(/[ي]/g,'ی').replace(/[ك]/g,'ک').replace(/[‌\s]+/g,' ').trim();
  function addBubble(text, who='bot') {
    const bubble = document.createElement('div');
    bubble.className = `bubble ${who}`;
    const pattern = /https:\/\/[^\s]+/g;
    let last = 0;
    for (const match of text.matchAll(pattern)) {
      const url = match[0].replace(/[.,،؛!?؟)]+$/,'');
      bubble.append(document.createTextNode(text.slice(last, match.index)));
      const link = document.createElement('a');
      link.href = url; link.textContent = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
      bubble.append(link); last = match.index + match[0].length;
    }
    bubble.append(document.createTextNode(text.slice(last)));
    messages.append(bubble);
    messages.scrollTop = messages.scrollHeight;
  }
  function ask(question) {
    const q = String(question).trim(); if (!q) return;
    addBubble(q, 'user');
    const normalized = normalize(q);
    const match = answers.find(entry => entry.keys.some(key => normalized.includes(normalize(key))));
    const answer = match?.answer || 'برای این سؤال پاسخ دقیق آماده ندارم. موضوع و جزئیات پروژه را در فرم تماس بنویسید تا پیگیری شود.';
    window.setTimeout(() => addBubble(answer), reduced ? 0 : 140);
  }
  messages?.addEventListener('click', event => {
    const button = event.target.closest('[data-q]');
    if (button) ask(button.dataset.q);
  });
  document.getElementById('chatForm')?.addEventListener('submit', event => {
    event.preventDefault();
    const input = document.getElementById('chatInput');
    ask(input.value); input.value = '';
  });
  document.getElementById('clearChat')?.addEventListener('click', () => {
    messages.innerHTML = '<div class="bubble bot">سلام! دربارهٔ تجهیزات، خدمات HSE یا راهکارهای دیجیتال بپرس.</div><div class="quick-questions"><button type="button" data-q="قیمت تجهیزات چطور است؟">قیمت تجهیزات</button><button type="button" data-q="برای HSE Plan چه اطلاعاتی لازم است؟">HSE Plan</button><button type="button" data-q="کپسول آتش‌نشانی">کپسول حریق</button></div>';
  });
  document.querySelectorAll('[data-news-filter]').forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.newsFilter;
    document.querySelectorAll('[data-news-filter]').forEach(item => {
      const active = item === button; item.classList.toggle('active', active); item.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('[data-news-type]').forEach(card => { card.dataset.newsHidden = String(filter !== 'all' && card.dataset.newsType !== filter); });
  }));
  const toTop = document.getElementById('toTop');
  window.addEventListener('scroll', () => toTop?.classList.toggle('show', window.scrollY > 450), {passive:true});
  toTop?.addEventListener('click', () => window.scrollTo({top:0,behavior:reduced?'auto':'smooth'}));

  function setupAnimations() {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    if (!gsap || !ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    if (reduced) return;
    const context = gsap.context(() => {
      gsap.from('.hero .word', {y:14,duration:.8,ease:'power3.out',stagger:.1,delay:.12,immediateRender:false});
      gsap.from('.hero-art', {scale:.94,autoAlpha:0,duration:1.1,ease:'power3.out',delay:.1});
      gsap.utils.toArray('[data-reveal]').forEach(element => gsap.from(element, {
        y:22,autoAlpha:0,duration:.65,ease:'power2.out',
        scrollTrigger:{trigger:element,start:'top 89%',once:true}
      }));
      const mm = gsap.matchMedia();
      mm.add('(min-width: 721px) and (pointer: fine)', () => {
        const cursor = document.getElementById('customCursor');
        const quickX = gsap.quickTo(cursor, 'x', {duration:.22,ease:'power3'});
        const quickY = gsap.quickTo(cursor, 'y', {duration:.22,ease:'power3'});
        document.body.classList.add('custom-pointer');
        window.addEventListener('pointermove', onPointer);
        function onPointer(event) { document.body.classList.add('custom-pointer-visible'); quickX(event.clientX); quickY(event.clientY); }
        return () => { window.removeEventListener('pointermove', onPointer); document.body.classList.remove('custom-pointer', 'custom-pointer-visible'); };
      });
      mm.add('(min-width: 721px) and (pointer: fine)', () => {
        const cleanups = [];
        document.querySelectorAll('[data-magnetic]').forEach(button => {
          const x = gsap.quickTo(button, 'x', {duration:.3,ease:'power3'});
          const y = gsap.quickTo(button, 'y', {duration:.3,ease:'power3'});
          const move = event => { const r=button.getBoundingClientRect(); x((event.clientX-r.left-r.width/2)*.12); y((event.clientY-r.top-r.height/2)*.16); };
          const reset = () => { x(0); y(0); };
          button.addEventListener('pointermove',move); button.addEventListener('pointerleave',reset);
          cleanups.push(() => {button.removeEventListener('pointermove',move);button.removeEventListener('pointerleave',reset);});
        });
        return () => cleanups.forEach(cleanup => cleanup());
      });
      function setupThreeMotion() {
        const scene = window.hseScene;
        if (!scene || scene.triggersReady) return;
        scene.triggersReady = true;
        const settings = [
          {id:'hero',selector:'#home',start:'top top+=70',end:'bottom 44%',rotation:{x:-.08,y:1.02,z:.035},camera:{x:0,y:.08,z:5.1}},
          {id:'services',selector:'#services',start:'top 72%',end:'bottom 42%',rotation:{x:-.13,y:-.9,z:-.06},camera:{x:-.18,y:.12,z:5.3}},
          {id:'daily-news',selector:'#daily-news',start:'top 72%',end:'bottom 44%',rotation:{x:.02,y:1.42,z:.025},camera:{x:.18,y:-.05,z:5.45}},
          {id:'products',selector:'#products',start:'top 72%',end:'bottom 52%',rotation:{x:-.09,y:2.0,z:-.035},camera:{x:0,y:.14,z:5.05}}
        ];
        settings.forEach(setting => {
          const section = document.querySelector(setting.selector);
          const target = document.querySelector(`[data-scene-target="${setting.id}"]`);
          if (!section || !target) return;
          ScrollTrigger.create({trigger:section,start:setting.start,end:setting.end,onEnter:()=>scene.setStage(setting.id),onEnterBack:()=>scene.setStage(setting.id),onLeave:()=>scene.setStage(null),onLeaveBack:()=>scene.setStage(null)});
          gsap.to(scene.rig.rotation,{...setting.rotation,ease:'none',scrollTrigger:{trigger:section,start:setting.start,end:setting.end,scrub:.8,invalidateOnRefresh:true}});
          gsap.to(scene.camera.position,{...setting.camera,ease:'none',scrollTrigger:{trigger:section,start:setting.start,end:setting.end,scrub:.8,invalidateOnRefresh:true}});
        });
        ScrollTrigger.refresh();
      }
      function setupAtmosphere() {
        const layer = document.createElement('div');
        layer.className = 'atmosphere-layer';
        layer.setAttribute('aria-hidden', 'true');
        layer.innerHTML = '<span class="page-orb orb-yellow"></span><span class="page-orb orb-violet"></span><span class="page-orb orb-teal"></span>';
        document.body.append(layer);
        const orbs = layer.querySelectorAll('.page-orb');
        gsap.to(orbs[0], {y:240, x:-80, ease:'none', scrollTrigger:{trigger:'#products',start:'top bottom',end:'bottom top',scrub:1}});
        gsap.to(orbs[1], {y:-180, x:90, ease:'none', scrollTrigger:{trigger:'#daily-news',start:'top bottom',end:'bottom top',scrub:1.2}});
        gsap.to(orbs[2], {y:160, x:-55, ease:'none', scrollTrigger:{trigger:'#services',start:'top bottom',end:'bottom top',scrub:.9}});
        [['#home','home'],['#products','store'],['#daily-news','news'],['#services','services'],['#contact','contact']].forEach(([selector, name]) => {
          const section = document.querySelector(selector);
          if (!section) return;
          ScrollTrigger.create({trigger:section,start:'top 58%',end:'bottom 42%',onEnter:()=>document.body.dataset.atmosphere=name,onEnterBack:()=>document.body.dataset.atmosphere=name});
        });
      }
      window.addEventListener('hse:scene-ready',setupThreeMotion);
      setupThreeMotion();
      setupAtmosphere();
      return () => window.removeEventListener('hse:scene-ready',setupThreeMotion);
    });
    window.addEventListener('pagehide', () => context.revert(), {once:true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',setupAnimations,{once:true});
  else setupAnimations();
})();
