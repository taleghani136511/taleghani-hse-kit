'use strict';
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionBehavior = reduceMotion ? 'auto' : 'smooth';

  // Ambient audio: playback is only ever started from an explicit button click.
  const ambientAudio = document.getElementById('ixAmbientAudio');
  const ambientControl = document.querySelector('.ix-ambient-control');
  const ambientButton = ambientControl?.querySelector('.ix-ambient-button');
  const playIcon = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.8c0-.7.8-1.1 1.4-.7l9 6.2a.85.85 0 0 1 0 1.4l-9 6.2c-.6.4-1.4 0-1.4-.7z"/></svg>';
  const pauseIcon = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 4.2c0-.7.5-1.2 1.2-1.2h1.7c.7 0 1.2.5 1.2 1.2v11.6c0 .7-.5 1.2-1.2 1.2H6.2c-.7 0-1.2-.5-1.2-1.2zm6.2 0c0-.7.5-1.2 1.2-1.2h1.4c.7 0 1.2.5 1.2 1.2v11.6c0 .7-.5 1.2-1.2 1.2h-1.4c-.7 0-1.2-.5-1.2-1.2z"/></svg>';
  if (ambientAudio && ambientButton && ambientControl) {
    ambientAudio.loop = true;
    ambientAudio.volume = 0.35;
    ambientAudio.preload = 'none';
    const setAmbientState = (playing, persist = true) => {
      ambientControl.classList.toggle('ix-playing', playing);
      ambientButton.setAttribute('aria-label', playing ? 'توقف صدا' : 'پخش صدای محیط');
      ambientButton.setAttribute('aria-pressed', String(playing));
      ambientButton.innerHTML = playing ? pauseIcon : playIcon;
      if (persist) {
        try { localStorage.setItem('nuvex-ambient-enabled', playing ? '1' : '0'); } catch (_) {}
      }
    };
    setAmbientState(false, false); // Never restore playback automatically after a refresh.
    ambientButton.addEventListener('click', async () => {
      if (!ambientAudio.paused) {
        ambientAudio.pause();
        setAmbientState(false);
        return;
      }
      try {
        await ambientAudio.play();
        setAmbientState(true);
      } catch (_) {
        setAmbientState(false);
      }
    });
    ambientAudio.addEventListener('pause', () => setAmbientState(false));
    ambientAudio.addEventListener('play', () => setAmbientState(true));
  }

  // Henry-style About tabs: switch accessible explanatory content.
  const henryNotes = {
    web: ['وب‌سایت‌های کاربردی', 'ساخت تجربه‌های وب متناسب با نیاز پروژه؛ از معرفی خدمات تا مسیر روشن برای ثبت درخواست.'],
    app: ['اپلیکیشن‌های ایمنی', 'تبدیل فرایندهای HSE به ابزارهای موبایلی ساده برای ثبت، پیگیری و گزارش‌دهی.'],
    idea: ['از ایده تا اجرا', 'همراهی از شناخت مسئله و طراحی تجربه تا ساخت، آزمون و تحویل محصول دیجیتال.']
  };
  document.querySelectorAll('[data-ix-henry]').forEach(root => {
    const title = root.querySelector('[data-ix-henry-title]');
    const description = root.querySelector('[data-ix-henry-description]');
    root.querySelectorAll('[data-ix-henry-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        const entry = henryNotes[tab.dataset.ixHenryTab];
        if (!entry) return;
        root.querySelectorAll('[data-ix-henry-tab]').forEach(item => item.setAttribute('aria-pressed', String(item === tab)));
        if (title) title.textContent = entry[0];
        if (description) description.textContent = entry[1];
      });
    });
  });

  // Testimonial/sample tabs and non-interactive duplicate tracks for a seamless marquee.
  document.querySelectorAll('[data-ix-feedback]').forEach(root => {
    const tabs = [...root.querySelectorAll('[role="tab"][data-ix-feedback-tab]')];
    const panels = [...root.querySelectorAll('[role="tabpanel"][data-ix-feedback-panel]')];
    const selectTab = tab => {
      const target = tab.dataset.ixFeedbackTab;
      tabs.forEach(item => {
        const selected = item === tab;
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
      });
      panels.forEach(panel => { panel.hidden = panel.dataset.ixFeedbackPanel !== target; });
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectTab(tab));
      tab.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        tabs[next]?.focus();
        selectTab(tabs[next]);
      });
    });
    tabs[0] && selectTab(tabs.find(tab => tab.getAttribute('aria-selected') === 'true') || tabs[0]);
    if (!reduceMotion) {
      root.querySelectorAll('.ix-marquee-track').forEach(track => {
        if (track.dataset.ixLooped) return;
        [...track.children].forEach(card => {
          const clone = card.cloneNode(true);
          clone.setAttribute('aria-hidden', 'true');
          clone.querySelectorAll('a,button,input,select,textarea').forEach(control => control.setAttribute('tabindex', '-1'));
          clone.querySelectorAll('img').forEach(img => img.alt = '');
          track.append(clone);
        });
        track.dataset.ixLooped = 'true';
      });
    }
  });

  // Services: keep a small initial frame and expand it as the section is traversed.
  document.querySelectorAll('.ix-scroll-expansion').forEach(section => {
    const frame = section.querySelector('.ix-expansion-frame');
    if (!frame) return;
    const updateExpansion = () => {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const progress = Math.max(0, Math.min(1, (vh * 0.8 - rect.top) / (vh * 1.08)));
      const width = Math.min(window.innerWidth, Math.round(window.innerWidth * (0.82 + 0.18 * progress)));
      const height = Math.min(vh, Math.round(vh * (0.64 + 0.36 * progress)));
      frame.style.width = `${width}px`;
      frame.style.height = `${height}px`;
      frame.style.borderRadius = `${Math.max(0, 28 * (1 - progress))}px`;
    };
    if (!reduceMotion) {
      let queued = false;
      const queueUpdate = () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => { updateExpansion(); queued = false; });
      };
      window.addEventListener('scroll', queueUpdate, { passive: true });
      window.addEventListener('resize', queueUpdate, { passive: true });
      updateExpansion();
    }
    const image = section.querySelector('[data-ix-media-image]');
    const video = section.querySelector('[data-ix-media-video]');
    const switches = [...section.querySelectorAll('[data-ix-media-choice]')];
    const setMedia = choice => {
      switches.forEach(button => {
        const selected = button.dataset.ixMediaChoice === choice;
        button.classList.toggle('ix-selected', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
      if (image) image.hidden = choice !== 'image';
      if (video) {
        video.hidden = choice !== 'video';
        if (choice === 'video') video.play().catch(() => {});
        else video.pause();
      }
    };
    switches.forEach(button => button.addEventListener('click', () => setMedia(button.dataset.ixMediaChoice)));
  });

  // Lightweight WebGL shader with a CSS-gradient fallback.
  document.querySelectorAll('.ix-shader-hero').forEach(hero => {
    const canvas = hero.querySelector('.ix-shader-canvas');
    if (!canvas) return;
    let gl;
    try { gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' }); } catch (_) {}
    if (!gl) {
      hero.classList.add('ix-webgl-fallback');
      return;
    }
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || 'Shader compile failed');
      return shader;
    };
    try {
      const vertex = compile(gl.VERTEX_SHADER, 'attribute vec2 aPosition; void main(){ gl_Position=vec4(aPosition,0.0,1.0); }');
      const fragment = compile(gl.FRAGMENT_SHADER, `precision mediump float; uniform vec2 uResolution; uniform float uTime; void main(){ vec2 uv=gl_FragCoord.xy/uResolution; vec2 p=(uv-0.5)*vec2(uResolution.x/uResolution.y,1.0); float t=uTime*0.16; float blue=exp(-length(p-vec2(sin(t)*0.27,cos(t*0.7)*0.16))*3.4); float blue2=exp(-length(p+vec2(0.32+cos(t*0.55)*0.18,0.18))*4.4); float orange=exp(-length(p-vec2(0.35+sin(t*0.6)*0.15,-0.18))*4.0); float wave=0.5+0.5*sin(p.x*5.0+p.y*3.0+t); vec3 color=vec3(0.018,0.045,0.09); color+=blue*vec3(0.06,0.34,0.78); color+=blue2*vec3(0.02,0.18,0.52); color+=orange*vec3(0.75,0.22,0.045); color+=wave*0.035*vec3(0.15,0.35,0.66); gl_FragColor=vec4(color,0.88); }`);
      const program = gl.createProgram();
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'Shader link failed');
      gl.useProgram(program);
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, 'aPosition');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      const resolution = gl.getUniformLocation(program, 'uResolution');
      const time = gl.getUniformLocation(program, 'uTime');
      const resize = () => {
        const rect = hero.getBoundingClientRect();
        const mobileScale = window.innerWidth < 760 ? 0.58 : 0.86;
        const dpr = Math.min(window.devicePixelRatio || 1, mobileScale);
        canvas.width = Math.max(1, Math.floor(rect.width * dpr));
        canvas.height = Math.max(1, Math.floor(rect.height * dpr));
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(resolution, canvas.width, canvas.height);
        draw(performance.now() / 1000);
      };
      const draw = seconds => {
        gl.uniform1f(time, seconds);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      let raf = 0;
      let lastDraw = 0;
      const animate = now => {
        if (document.hidden) { raf = 0; return; }
        if (now - lastDraw > 34) { draw(now / 1000); lastDraw = now; }
        raf = requestAnimationFrame(animate);
      };
      const observer = new ResizeObserver(resize);
      observer.observe(hero);
      window.addEventListener('pagehide', () => { observer.disconnect(); cancelAnimationFrame(raf); }, { once: true });
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !reduceMotion && !raf) raf = requestAnimationFrame(animate);
      });
      resize();
      if (!reduceMotion) raf = requestAnimationFrame(animate);
      hero.classList.remove('ix-webgl-fallback');
    } catch (_) {
      hero.classList.add('ix-webgl-fallback');
    }
  });

  // Blackhole canvas: fewer particles and lower resolution on mobile; one still frame for reduced motion.
  document.querySelectorAll('.ix-blackhole').forEach(section => {
    const canvas = section.querySelector('.ix-blackhole-canvas');
    const ctx = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !ctx) return;
    let width = 0, height = 0, raf = 0, particles = [];
    const setup = () => {
      const rect = section.getBoundingClientRect();
      const mobile = window.innerWidth < 760;
      const ratio = Math.min(window.devicePixelRatio || 1, mobile ? 0.8 : 1.1);
      width = Math.max(1, Math.round(rect.width * ratio));
      height = Math.max(1, Math.round(rect.height * ratio));
      canvas.width = width;
      canvas.height = height;
      particles = Array.from({ length: mobile ? 30 : 76 }, () => ({ angle: Math.random() * Math.PI * 2, radius: 34 + Math.random() * Math.max(width, height) * 0.42, size: 0.7 + Math.random() * 1.7, speed: 0.001 + Math.random() * 0.0028, alpha: 0.22 + Math.random() * 0.6 }));
      draw(false);
    };
    const draw = animate => {
      ctx.clearRect(0, 0, width, height);
      const cx = width * (window.innerWidth < 760 ? 0.76 : 0.74);
      const cy = height * 0.52;
      const radius = Math.min(width, height) * 0.13;
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.5, cx, cy, radius * 4.1);
      halo.addColorStop(0, 'rgba(255,234,198,.08)');
      halo.addColorStop(.23, 'rgba(246,141,55,.23)');
      halo.addColorStop(.42, 'rgba(60,107,181,.1)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, .37);
      ctx.strokeStyle = 'rgba(255,180,108,.45)';
      ctx.lineWidth = Math.max(1, width * .0012);
      ctx.shadowBlur = width * .012;
      ctx.shadowColor = 'rgba(255,154,78,.55)';
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 2.2, radius * 2.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      particles.forEach(particle => {
        const pull = Math.max(0.12, particle.radius / Math.max(width, height));
        const x = cx + Math.cos(particle.angle) * particle.radius;
        const y = cy + Math.sin(particle.angle) * particle.radius * 0.43;
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,${Math.round(154 + particle.alpha * 70)},${Math.round(97 + particle.alpha * 90)},${particle.alpha})`;
        ctx.shadowColor = 'rgba(255,150,80,.65)';
        ctx.shadowBlur = particle.size * 5;
        ctx.arc(x, y, particle.size * (width < 700 ? 0.8 : 1), 0, Math.PI * 2);
        ctx.fill();
        if (animate) {
          particle.angle += particle.speed * (1 + (1 - pull) * 2.5);
          particle.radius *= 0.9983;
          if (particle.radius < radius * 1.4) {
            particle.radius = Math.max(width, height) * (0.34 + Math.random() * 0.25);
            particle.angle = Math.random() * Math.PI * 2;
          }
        }
      });
      ctx.shadowBlur = 0;
      if (animate && !document.hidden) raf = requestAnimationFrame(() => draw(true));
    };
    const observer = new ResizeObserver(() => { cancelAnimationFrame(raf); setup(); if (!reduceMotion) raf = requestAnimationFrame(() => draw(true)); });
    observer.observe(section);
    setup();
    if (!reduceMotion) raf = requestAnimationFrame(() => draw(true));
    window.addEventListener('pagehide', () => { observer.disconnect(); cancelAnimationFrame(raf); }, { once: true });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !reduceMotion && !raf) raf = requestAnimationFrame(() => draw(true));
    });
  });

  // Horizontal hanging rail: native scrolling plus pointer-drag support.
  document.querySelectorAll('.ix-rail-track').forEach(track => {
    let startX = 0, startScroll = 0, dragging = false, suppressClick = false, pressedCard = null;
    track.addEventListener('pointerdown', event => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      startX = event.clientX;
      startScroll = track.scrollLeft;
      dragging = false;
      pressedCard = event.target.closest('[data-ix-product-target]');
      try { track.setPointerCapture(event.pointerId); } catch (_) {}
    });
    track.addEventListener('pointermove', event => {
      if (!event.buttons && event.pointerType === 'mouse') return;
      const delta = event.clientX - startX;
      if (Math.abs(delta) > 6) {
        dragging = true;
        suppressClick = true;
        track.classList.add('ix-dragging');
        track.scrollLeft = startScroll - delta;
      }
    });
    const endDrag = () => {
      track.classList.remove('ix-dragging');
      if (dragging) window.setTimeout(() => { suppressClick = false; }, 0);
      window.setTimeout(() => { pressedCard = null; }, 700);
      dragging = false;
    };
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('click', event => {
      if (suppressClick) { event.preventDefault(); event.stopPropagation(); pressedCard = null; return; }
      const card = event.target.closest('[data-ix-product-target]') || pressedCard;
      pressedCard = null;
      if (!card) return;
      const productId = card.dataset.ixProductTarget;
      const productButton = document.querySelector(`#productGrid [data-product="${productId}"]`);
      if (!productButton) {
        document.querySelector('#filters [data-filter="همه"]')?.click();
        requestAnimationFrame(() => requestAnimationFrame(() => scrollToProduct(productId)));
        return;
      }
      scrollToProduct(productId);
    });
  });
  function scrollToProduct(productId) {
    const control = document.querySelector(`#productGrid [data-product="${productId}"]`);
    const product = control?.closest('.product-card');
    if (!product) return;
    document.querySelectorAll('.ix-rail-card').forEach(card => card.classList.toggle('ix-selected', card.dataset.ixProductTarget === String(productId)));
    document.querySelectorAll('#productGrid .product-card').forEach(card => card.classList.toggle('ix-targeted', card === product));
    product.scrollIntoView({ behavior: motionBehavior, block: 'center' });
    const heading = product.querySelector('h3');
    if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
  }
})();
