(() => {
  const nav=document.querySelector('.site-header nav');
  const indicator=nav?.querySelector('.nav-indicator');
  const links=[...nav?.querySelectorAll('a')||[]];
  const menu=document.getElementById('menuToggle');
  const place=el=>{if(!el||!indicator||matchMedia('(max-width:720px)').matches)return;const r=el.getBoundingClientRect(),n=nav.getBoundingClientRect();indicator.style.width=`${r.width}px`;indicator.style.transform=`translateX(${r.left-n.left}px)`;indicator.style.opacity='1';};
  const active=links.find(x=>x.hasAttribute('aria-current'))||links[0];
  requestAnimationFrame(()=>place(active));
  links.forEach(link=>{link.addEventListener('pointerenter',()=>place(link));link.addEventListener('focus',()=>place(link));});
  nav?.addEventListener('pointerleave',()=>place(active));
  window.addEventListener('resize',()=>place(active),{passive:true});
  menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));menu.setAttribute('aria-label',open?'باز کردن فهرست':'بستن فهرست');nav.classList.toggle('open',!open);});
  links.forEach(a=>a.addEventListener('click',()=>{menu?.setAttribute('aria-expanded','false');nav?.classList.remove('open');}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu?.setAttribute('aria-expanded','false');nav?.classList.remove('open');}});

  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduceMotion && matchMedia('(hover:hover) and (pointer:fine)').matches){
    document.querySelectorAll('.product-card,.category-tile,.news-card,.academy-card,.service-card,.digital-card,.project-card').forEach(card=>{
      card.classList.add('spotlight-card');
      card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect();card.style.setProperty('--spot-x',`${e.clientX-r.left}px`);card.style.setProperty('--spot-y',`${e.clientY-r.top}px`);},{passive:true});
    });
  }

  const productGrid=document.querySelector('#products .category-grid');
  if(productGrid){
    document.body.classList.add('page-products');
    const cards=[...productGrid.querySelectorAll('.category-tile')];
    cards.forEach((card,i)=>{const angle=cards.length<2?0:-65+(130*i/(cards.length-1));const rad=angle*Math.PI/180;card.style.setProperty('--arc-y',`${Math.round(110*(1-Math.cos(rad)))}px`);card.style.setProperty('--arc-r',`${Math.round(angle*.18)}deg`);});
    if(!reduceMotion){let raf=false;const morph=()=>{const r=productGrid.getBoundingClientRect(),span=innerHeight+r.height,p=Math.max(0,Math.min(1,(innerHeight-r.top)/span)),factor=matchMedia('(max-width:760px)').matches?.35:1;productGrid.querySelectorAll('.category-tile').forEach(card=>{const cs=getComputedStyle(card),y=parseFloat(cs.getPropertyValue('--arc-y'))||0,a=parseFloat(cs.getPropertyValue('--arc-r'))||0;card.style.setProperty('--arc-offset-y',`${y*p*factor}px`);card.style.setProperty('--arc-offset-r',`${a*p*factor}deg`);});raf=false;};morph();addEventListener('scroll',()=>{if(!raf){raf=true;requestAnimationFrame(morph);}},{passive:true});}
  }

  const hero=document.querySelector('.page-hero');
  if(hero && !reduceMotion){let ticking=false;const update=()=>{const r=hero.getBoundingClientRect(),span=Math.max(r.height,1),p=Math.max(0,Math.min(1,(innerHeight-r.top)/span));hero.style.setProperty('--hero-progress',p.toFixed(3));ticking=false;};update();addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(update);}},{passive:true});}

  if(!reduceMotion && 'IntersectionObserver' in window){
    const tiles=[...document.querySelectorAll('#products .category-tile')];
    if(tiles.length){tiles.forEach((tile,i)=>{tile.classList.add('gallery-reveal');tile.style.setProperty('--gallery-delay',`${(i%4)*75}ms`);});
      const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');io.unobserve(entry.target);}}),{threshold:.12});tiles.forEach(tile=>io.observe(tile));}
  }
  if(location.pathname.endsWith('/digital.html'))document.body.classList.add('page-digital');
})();


// NUVEX component interactions: keep the shared navigation/product behavior above intact.
(() => {
  'use strict';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  const parallaxFrames = [...document.querySelectorAll('#service-parallax [data-parallax-speed]')];
  const expansion = document.querySelector('[data-expansion-media]');
  let scrollFrame = 0;
  const updateScrollScenes = () => {
    scrollFrame = 0;
    if (reducedMotion) return;
    const viewport = Math.max(window.innerHeight, 1);
    parallaxFrames.forEach(frame => {
      const rect = frame.getBoundingClientRect();
      const speed = Number.parseFloat(frame.dataset.parallaxSpeed) || 0;
      const centered = (rect.top + rect.height / 2 - viewport / 2) / viewport;
      frame.style.setProperty('--parallax-y', `${Math.round(-centered * speed * viewport * 2)}px`);
      const zoom = 1.06 + (1 - clamp(Math.abs(centered), 0, 1)) * 0.045;
      frame.style.setProperty('--parallax-zoom', zoom.toFixed(3));
    });
    if (expansion) {
      const rect = expansion.getBoundingClientRect();
      const progress = clamp((viewport * 0.88 - rect.top) / (viewport + rect.height * 0.42), 0, 1);
      expansion.style.setProperty('--media-width', `${86 + progress * 14}%`);
      const radiusStart = window.matchMedia('(max-width:440px)').matches ? 17 : 26;
      expansion.style.setProperty('--media-radius', `${Math.round(radiusStart - progress * (radiusStart - 10))}px`);
      expansion.style.setProperty('--media-scale', (0.985 + progress * 0.015).toFixed(3));
    }
  };
  const scheduleScrollScenes = () => {
    if (!scrollFrame && !reducedMotion) scrollFrame = requestAnimationFrame(updateScrollScenes);
  };
  if (parallaxFrames.length || expansion) {
    updateScrollScenes();
    window.addEventListener('scroll', scheduleScrollScenes, { passive: true });
    window.addEventListener('resize', scheduleScrollScenes, { passive: true });
  }

  const media = expansion;
  if (media) {
    const poster = media.querySelector('.expansion-poster');
    const video = media.querySelector('.expansion-video');
    const fallback = media.querySelector('.media-fallback');
    const buttons = [...document.querySelectorAll('[data-media-mode]')];
    const localFallback = '/assets/hse-industrial-hero.jpg';
    poster?.addEventListener('error', () => {
      if (poster.dataset.fallbackApplied === 'true') return;
      poster.dataset.fallbackApplied = 'true';
      poster.src = localFallback;
      if (video) video.poster = localFallback;
    });
    const setPressed = mode => buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mediaMode === mode)));
    const setMode = mode => {
      if (mode !== 'video' || !video) {
        media.dataset.mode = 'image';
        video?.pause();
        if (fallback) fallback.hidden = true;
        setPressed('image');
        return;
      }
      media.dataset.mode = 'video';
      if (fallback) fallback.hidden = true;
      setPressed('video');
      const playback = video.play();
      if (playback && typeof playback.catch === 'function') playback.catch(() => {
        media.dataset.mode = 'image';
        video.pause();
        setPressed('image');
        if (fallback) fallback.hidden = false;
      });
    };
    video?.addEventListener('error', () => {
      media.dataset.mode = 'image';
      setPressed('image');
      if (fallback) fallback.hidden = false;
    });
    buttons.forEach(button => button.addEventListener('click', () => setMode(button.dataset.mediaMode)));
    setMode('image');
  }

  const gallery = document.getElementById('digital-gallery-cta');
  if (gallery) {
    const buttons = [...gallery.querySelectorAll('[data-gallery-index]')];
    const shots = [...gallery.querySelectorAll('[data-gallery-shot]')];
    const progress = gallery.querySelector('.gallery-progress-bar i');
    const caption = gallery.querySelector('.gallery-caption');
    const captions = ['داشبورد ایمنی تندیس', 'نمونهٔ وب‌سایت کافه دوران', 'منوی دیجیتال تندیس'];
    const select = rawIndex => {
      const index = clamp(Number(rawIndex) || 0, 0, Math.max(0, shots.length - 1));
      buttons.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.galleryIndex) === index)));
      shots.forEach((shot, i) => shot.classList.toggle('is-active', i === index));
      if (progress) progress.style.width = `${((index + 1) / Math.max(shots.length, 1)) * 100}%`;
      if (caption) caption.textContent = captions[index] || '';
      gallery.dataset.activeGalleryIndex = String(index);
    };
    buttons.forEach(button => button.addEventListener('click', () => select(button.dataset.galleryIndex)));
    select(gallery.dataset.activeGalleryIndex || 0);
  }

  function initAnimatedShader() {
    const host = document.querySelector('#digital-shader .shader-wash');
    if (!host || reducedMotion) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'shader-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.prepend(canvas);
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false });
    if (!gl) { canvas.remove(); return; }

    const vertexSource = `attribute vec2 aPosition; varying vec2 vUv; void main(){ vUv = aPosition * 0.5 + 0.5; gl_Position = vec4(aPosition, 0.0, 1.0); }`;
    const fragmentSource = `
      precision mediump float;
      uniform vec2 uResolution;
      uniform float uTime;
      varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x),f.y); }
      float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<3;i++){ v+=noise(p)*a; p=p*2.03+vec2(13.1,7.7); a*=0.5; } return v; }
      void main(){
        float t=uTime*0.12;
        vec2 uv=vUv*vec2(uResolution.x/max(uResolution.y,1.0),1.0);
        vec2 p=uv;
        vec2 c1=vec2(0.30+sin(t*1.2)*0.14,0.40+cos(t*0.8)*0.18);
        vec2 c2=vec2(0.95+cos(t*0.7)*0.20,0.64+sin(t*1.1)*0.16);
        vec2 c3=vec2(1.48+sin(t*0.6)*0.16,0.36+cos(t*0.9)*0.18);
        float n=fbm(p*3.1+vec2(t*0.45,-t*0.28))*0.18;
        float a=1.0-smoothstep(0.10,0.72,length((p-c1)*vec2(1.0,1.35))+n);
        float b=1.0-smoothstep(0.08,0.78,length((p-c2)*vec2(1.2,0.92))-n*0.55);
        float c=1.0-smoothstep(0.10,0.70,length((p-c3)*vec2(1.0,1.25))+n*0.45);
        vec3 color=vec3(0.48,0.78,0.27)*a+vec3(0.40,0.34,0.75)*b+vec3(0.95,0.43,0.20)*c;
        float alpha=clamp(max(a,max(b,c))*0.58,0.0,0.66);
        gl_FragColor=vec4(color,alpha);
      }`;
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); return null; }
      return shader;
    };
    const vertex = compile(gl.VERTEX_SHADER, vertexSource);
    const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
    if (!vertex || !fragment) { canvas.remove(); return; }
    const program = gl.createProgram();
    gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { canvas.remove(); return; }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, 'uResolution');
    const time = gl.getUniformLocation(program, 'uTime');
    let width = 0, height = 0, raf = 0, visible = true;
    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.round(rect.width * dpr));
      height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; gl.viewport(0, 0, width, height); }
    };
    const draw = now => {
      raf = 0;
      if (!visible || document.hidden) return;
      resize();
      gl.uniform2f(resolution, width, height);
      gl.uniform1f(time, now * 0.001);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      raf = requestAnimationFrame(draw);
    };
    const start = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(draw); };
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => { visible = entries.some(entry => entry.isIntersecting); if (visible) start(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } }).observe(host);
    document.addEventListener('visibilitychange', () => { if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; } else start(); });
    window.addEventListener('resize', resize, { passive: true });
    resize(); start();
  }
  initAnimatedShader();
})();


// Narrow, non-invasive section targeting used only by component-preview captures.
(() => {
  const requested = new URLSearchParams(window.location.search).get('section-preview');
  const allowed = new Set(['service-parallax','service-media-expansion','digital-saas','digital-shader','digital-gallery-cta','feedback']);
  if (!allowed.has(requested)) return;
  const jumpToSection = () => {
    const target = document.getElementById(requested);
    const section = target?.closest('section') || target;
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY - 104;
    window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
  };
  window.addEventListener('load', () => window.setTimeout(jumpToSection, 180), { once: true });
  if (document.readyState === 'complete') window.setTimeout(jumpToSection, 180);
})();


// Henry notebook portfolio interactions on the About page.
(() => {
  const section = document.getElementById('about-webapps');
  if (!section) return;
  const copy = {
    web: ['وب‌سایت‌های کاربردی', 'ساخت تجربه‌های وب متناسب با نیاز پروژه، با مسیر روشن از معرفی تا اقدام.'],
    app: ['اپلیکیشن‌های هدفمند', 'طراحی جریان‌های ساده برای ابزارهای دیجیتال که کارهای روزمره را قابل پیگیری‌تر می‌کنند.'],
    idea: ['از ایده تا اجرا', 'همراهی در تعریف مسئله، چیدمان تجربه و پیاده‌سازی راهکاری متناسب با هدف پروژه.']
  };
  const buttons = [...section.querySelectorAll('[data-henry-topic]')];
  const title = section.querySelector('[data-henry-title]');
  const description = section.querySelector('[data-henry-description]');
  buttons.forEach(button => button.addEventListener('click', () => {
    const selected = button.dataset.henryTopic;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    if (title && copy[selected]) title.textContent = copy[selected][0];
    if (description && copy[selected]) description.textContent = copy[selected][1];
  }));
  const visual = section.querySelector('.henry-visual');
  if (visual && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    visual.addEventListener('pointermove', event => {
      const rect = visual.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      visual.style.setProperty('--tilt-y', `${(x * 7).toFixed(2)}deg`);
      visual.style.setProperty('--tilt-x', `${(-y * 5).toFixed(2)}deg`);
    }, { passive: true });
    visual.addEventListener('pointerleave', () => {
      visual.style.setProperty('--tilt-x', '0deg');
      visual.style.setProperty('--tilt-y', '0deg');
    }, { passive: true });
  }
})();

// Accessible NUVEX testimonial globe — all customer stories below are explicitly illustrative.
(() => {
  const root = document.querySelector('[data-testimonial-globe]');
  if (!root) return;
  const stories = [
    ['تهران، ایران','مریم رضایی','هماهنگ‌کنندهٔ HSE · پروژهٔ ساختمانی','هماهنگی تیم‌ها در شروع شیفت، با برنامه‌ریزی روشن‌تر شد.','م'],
    ['اصفهان، ایران','علی موسوی','مدیر ایمنی · پروژهٔ صنعتی','بازبینی خطرها کمک کرد گفت‌وگوهای ایمنی به کار روزانه نزدیک‌تر شوند.','ع'],
    ['شیراز، ایران','سارا احمدی','سرپرست کارگاه · پروژهٔ عمرانی','چک‌لیست‌های کوتاه، مرور نکات مهم پیش از شروع فعالیت را ساده‌تر کردند.','س'],
    ['تبریز، ایران','رضا کریمی','کارشناس HSE · تولید','تقسیم مسئولیت کنترل‌ها باعث شد پیگیری موارد باز واضح‌تر باشد.','ر'],
    ['اهواز، ایران','نگار حیدری','هماهنگ‌کنندهٔ پیمانکاران','جلسهٔ کوتاه ابتدای شیفت، هماهنگی بین گروه‌ها را بهتر کرد.','ن'],
    ['کرمان، ایران','امیر صالحی','مدیر پروژه · زیرساخت','نظم مستندات و مرور اقدام‌ها به تیم کمک کرد تصویر مشترکی داشته باشد.','ا']
  ];
  const pinsHost=root.querySelector('.globe-pins'), dotsHost=root.querySelector('[data-quote-dots]');
  const fields={location:root.querySelector('[data-quote-location]'),text:root.querySelector('[data-quote-text]'),name:root.querySelector('[data-quote-name]'),role:root.querySelector('[data-quote-role]'),initial:root.querySelector('[data-quote-initial]'),count:root.querySelector('[data-quote-count]')};
  const positions=[[50,25],[73,39],[65,70],[35,74],[25,48],[45,39]]; let active=0, timer=0;
  function setActive(index){active=(index+stories.length)%stories.length;const s=stories[active];fields.location.textContent=s[0];fields.name.textContent=s[1];fields.role.textContent=s[2];fields.text.textContent=`«${s[3]}»`;fields.initial.textContent=s[4];fields.count.textContent=`${active+1} / ${stories.length}`;[...pinsHost.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));[...dotsHost.children].forEach((b,i)=>b.setAttribute('aria-current',String(i===active)));}
  stories.forEach((s,i)=>{const [x,y]=positions[i];const b=document.createElement('button');b.type='button';b.className='globe-pin';b.style.setProperty('--pin-x',`${x}%`);b.style.setProperty('--pin-y',`${y}%`);b.setAttribute('role','listitem');b.setAttribute('aria-label',`${s[1]}، ${s[0]}؛ نمایش روایت`);b.setAttribute('aria-pressed','false');const avatar=document.createElement('span');avatar.textContent=s[4];b.append(avatar);b.addEventListener('click',()=>{setActive(i);restart()});b.addEventListener('focus',()=>setActive(i));pinsHost.append(b);const d=document.createElement('button');d.type='button';d.className='quote-dot';d.setAttribute('aria-label',`روایت ${i+1}`);d.addEventListener('click',()=>{setActive(i);restart()});dotsHost.append(d);});
  const prev=()=>setActive(active-1),next=()=>setActive(active+1);root.querySelector('[data-quote-prev]').addEventListener('click',()=>{prev();restart()});root.querySelector('[data-quote-next]').addEventListener('click',()=>{next();restart()});
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');function start(){if(reduced.matches)return;clearInterval(timer);timer=setInterval(next,6500)}function restart(){clearInterval(timer);start()}root.addEventListener('mouseenter',()=>clearInterval(timer));root.addEventListener('mouseleave',start);root.addEventListener('focusin',()=>clearInterval(timer));root.addEventListener('focusout',start);reduced.addEventListener?.('change',start);setActive(0);start();
})();

// Commerce hero product selector and gentle autoplay.
(() => {
  const root=document.querySelector('[data-commerce-hero]');if(!root)return;
  const items=[
    {id:'helmet',title:'کلاه ایمنی صنعتی',desc:'تجهیزات حفاظت فردی را بر پایهٔ خطر، نوع فعالیت و شرایط واقعی کارگاه انتخاب کنید.',image:'images/product-helmet.webp',alt:'کلاه ایمنی صنعتی؛ تصویر مفهومی'},
    {id:'vest',title:'جلیقهٔ شبرنگ',desc:'دیدپذیری بهتر در محیط‌های کارگاهی، معابر و فعالیت‌های کم‌نور؛ با انتخاب متناسب با مأموریت.',image:'images/product-vest.webp',alt:'جلیقهٔ شبرنگ؛ تصویر مفهومی'},
    {id:'fire',title:'کپسول اطفای حریق',desc:'نوع و ظرفیت تجهیزات اطفا را با توجه به نوع خطر، محیط و مشخصات پروژه بررسی کنید.',image:'images/product-extinguisher.webp',alt:'کپسول اطفای حریق؛ تصویر مفهومی'}
  ];
  const image=root.querySelector('[data-commerce-image]'),title=root.querySelector('[data-commerce-label]'),desc=root.querySelector('[data-commerce-description]'),index=root.querySelector('[data-commerce-index]'),tabs=[...root.querySelectorAll('[data-commerce-item]')];let active=0,timer;
  function show(i){active=(i+items.length)%items.length;const item=items[active];image.style.opacity='0';window.setTimeout(()=>{image.src=item.image;image.alt=item.alt;title.textContent=item.title;desc.textContent=item.desc;index.textContent=`0${active+1}`;image.style.opacity='1'},180);tabs.forEach((tab,n)=>tab.setAttribute('aria-selected',String(n===active)))}
  tabs.forEach((tab,i)=>tab.addEventListener('click',()=>{show(i);restart()}));root.querySelector('[data-commerce-next]').addEventListener('click',()=>{show(active+1);restart()});const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');function restart(){clearInterval(timer);if(!reduced.matches)timer=setInterval(()=>show(active+1),7000)}root.addEventListener('mouseenter',()=>clearInterval(timer));root.addEventListener('mouseleave',restart);restart();
})();
