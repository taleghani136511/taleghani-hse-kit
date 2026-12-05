// PPE dress-up mannequin: every option change re-dresses the SVG figure live.
(() => {
  const stage = document.getElementById('ppeStage');
  const panel = document.getElementById('ppePanel');
  if (!stage || !panel) return;
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);

  // ---------- options ----------
  const C = (id, label, hex) => ({ id, label, hex });
  const HEL = [C('white', 'سفید', '#f3f4f1'), C('yellow', 'زرد', '#f1c40f'), C('orange', 'نارنجی', '#f28c28'), C('blue', 'آبی', '#2d78b7'), C('red', 'قرمز', '#d94b45'), C('green', 'سبز', '#4f9b62')];
  const WEAR = [C('navy', 'سرمه‌ای', '#24395c'), C('blue', 'آبی کاربنی', '#2f5d9a'), C('orange', 'نارنجی', '#ef7d2a'), C('green', 'سبز', '#3f6f4a'), C('grey', 'طوسی', '#6b7480'), C('khaki', 'خاکی', '#a58f63')];
  const GL = [C('grey', 'طوسی', '#7d858f'), C('black', 'مشکی', '#2b2f35'), C('yellow', 'زرد', '#e3c13b'), C('green', 'سبز فسفری', '#9bd13a')];
  const SH = [C('black', 'مشکی', '#25272b'), C('brown', 'قهوه‌ای', '#6b4528'), C('grey', 'طوسی', '#5c636b')];
  const VEST = [C('yellow', 'زرد فسفری', '#d7f03a'), C('orange', 'نارنجی', '#ff7a1a')];
  const groups = [
    { key: 'helmet', title: 'کلاه', opts: [['none', 'بدون'], ['std', 'کلاه ایمنی'], ['height', 'کار در ارتفاع + چانه‌بند'], ['brim', 'لبه‌دار']], colors: HEL },
    { key: 'eyes', title: 'چشم و صورت', opts: [['none', 'بدون'], ['glasses', 'عینک ایمنی'], ['goggles', 'عینک جوشکاری/برشکاری'], ['shield', 'شیلد صورت'], ['weld', 'ماسک جوشکاری']] },
    { key: 'ears', title: 'گوشی ایمنی', opts: [['none', 'بدون'], ['muff', 'روگوشی'], ['plug', 'ایرپلاگ']] },
    { key: 'wear', title: 'لباس کار', opts: [['none', 'بدون'], ['coverall', 'یکسره کارگری'], ['twopiece', 'دوتکهٔ مهندسی'], ['welding', 'لباس جوشکاری چرمی']], colors: WEAR },
    { key: 'vest', title: 'جلیقهٔ شبرنگ', opts: [['none', 'بدون'], ['on', 'دارد']], colors: VEST },
    { key: 'harness', title: 'هارنس', opts: [['none', 'بدون'], ['full', 'هارنس کامل']] },
    { key: 'gloves', title: 'دستکش', opts: [['none', 'بدون'], ['general', 'عمومی'], ['cut', 'ضدبرش'], ['leather', 'جوشکاری چرمی'], ['electric', 'عایق برق']], colors: GL },
    { key: 'shoes', title: 'کفش ایمنی', opts: [['none', 'بدون'], ['boot', 'کارگری ساق‌بلند'], ['sport', 'مهندسی اسپرت'], ['women', 'زنانه']], colors: SH },
    { key: 'belt', title: 'کمربند ابزار', opts: [['none', 'بدون'], ['on', 'دارد']] },
    { key: 'bag', title: 'کیف ابزار', opts: [['none', 'بدون'], ['on', 'دارد']] },
    { key: 'tool', title: 'ابزار دست', opts: [['none', 'بدون'], ['wrench', 'آچار فرانسه'], ['hammer', 'چکش']] },
    { key: 'bg', title: 'پس‌زمینه', opts: [['scaffold', 'داربست'], ['studio', 'ساده']] }
  ];
  const presets = {
    'کار در ارتفاع': { helmet: 'height', eyes: 'glasses', ears: 'none', wear: 'coverall', vest: 'on', harness: 'full', gloves: 'general', shoes: 'boot', belt: 'on', bag: 'none', tool: 'wrench', bg: 'scaffold' },
    'جوشکار': { helmet: 'none', eyes: 'weld', ears: 'plug', wear: 'welding', vest: 'none', harness: 'none', gloves: 'leather', shoes: 'boot', belt: 'none', bag: 'none', tool: 'hammer', bg: 'studio' },
    'مهندس کارگاه': { helmet: 'std', eyes: 'glasses', ears: 'none', wear: 'twopiece', vest: 'on', harness: 'none', gloves: 'none', shoes: 'sport', belt: 'none', bag: 'on', tool: 'none', bg: 'scaffold' },
    'برقکار': { helmet: 'std', eyes: 'shield', ears: 'muff', wear: 'coverall', vest: 'none', harness: 'none', gloves: 'electric', shoes: 'boot', belt: 'on', bag: 'none', tool: 'none', bg: 'studio' }
  };
  const st = { helmet: 'std', eyes: 'glasses', ears: 'none', wear: 'coverall', vest: 'on', harness: 'none', gloves: 'general', shoes: 'boot', belt: 'on', bag: 'none', tool: 'wrench', bg: 'scaffold', c: { helmet: 'yellow', wear: 'navy', gloves: 'grey', shoes: 'black', vest: 'yellow' } };

  // ---------- panel ----------
  panel.innerHTML = `<div class="ppe-presets"><span>کیت آماده:</span>${Object.keys(presets).map(p => `<button type="button" data-preset="${p}">${p}</button>`).join('')}</div>` + groups.map(g => `<section class="ppe-g" data-g="${g.key}"><h3>${g.title}</h3><div class="ppe-opts">${g.opts.map(([v, l]) => `<button type="button" data-k="${g.key}" data-v="${v}">${l}</button>`).join('')}</div>${g.colors ? `<div class="ppe-colors">${g.colors.map(c => `<button type="button" data-ck="${g.key}" data-cv="${c.id}" style="--sw:${c.hex}" aria-label="${g.title}، ${c.label}" title="${c.label}"></button>`).join('')}</div>` : ''}</section>`).join('');
  panel.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.preset) Object.assign(st, presets[b.dataset.preset]);
    else if (b.dataset.k) st[b.dataset.k] = b.dataset.v;
    else if (b.dataset.ck) { st.c[b.dataset.ck] = b.dataset.cv; if (st[b.dataset.ck] === 'none') st[b.dataset.ck] = groups.find(g => g.key === b.dataset.ck).opts[1][0]; }
    draw();
  });

  // ---------- drawing ----------
  const hex = (list, id) => (list.find(c => c.id === id) || list[0]).hex;
  const shade = id => `<use href="#${id}" fill="url(#ppeShade)"/>`;
  const SKIN = '#e2d6ca';
  const parts = {
    // body silhouette
    torso: 'M138 168Q200 150 262 168L270 250Q262 320 254 372L246 404H154L146 372Q138 320 130 250Z',
    armL: 'M138 170Q118 176 114 214L102 330Q98 380 100 406L122 408Q126 370 132 330L146 240Z',
    armR: 'M262 170Q282 176 286 214L298 330Q302 380 300 406L278 408Q274 370 268 330L254 240Z',
    legL: 'M154 398L198 398L196 520L192 690L160 690L156 520Z',
    legR: 'M202 398L246 398L244 520L240 690L208 690L204 520Z'
  };
  const defs = `<defs>
    <linearGradient id="ppeShade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".35" stop-color="#fff" stop-opacity=".16"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>
    <radialGradient id="ppeDome" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient>
    <linearGradient id="ppeLens" x1="0" x2="1"><stop offset="0" stop-color="#cfe8ff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#9cc8ee" stop-opacity=".55"/></linearGradient>
    <path id="pTorso" d="${parts.torso}"/><path id="pArmL" d="${parts.armL}"/><path id="pArmR" d="${parts.armR}"/><path id="pLegL" d="${parts.legL}"/><path id="pLegR" d="${parts.legR}"/>
    <path id="pShirt" d="M132 166Q200 146 268 166L274 250Q266 320 258 384L252 410H148L142 384Q134 320 126 250Z"/>
    <path id="pSleeveL" d="M136 166Q112 172 108 214L96 330Q92 372 96 396L126 398Q130 362 136 328L150 240Z"/>
    <path id="pSleeveR" d="M264 166Q288 172 292 214L304 330Q308 372 304 396L274 398Q270 362 264 328L250 240Z"/>
    <path id="pPantL" d="M148 396L200 396L198 520L194 676L156 676L152 520Z"/>
    <path id="pPantR" d="M200 396L252 396L248 520L244 676L206 676L202 520Z"/>
    <path id="pWeldCoat" d="M128 164Q200 144 272 164L280 250Q276 360 270 470H130Q124 360 120 250Z"/>
  </defs>`;

  const bg = () => st.bg === 'scaffold' ? `<g class="ppe-bg" opacity=".9">
      <rect width="400" height="760" fill="url(#ppeSky)"/>
      ${[30, 130, 270, 370].map(x => `<rect x="${x}" y="40" width="9" height="700" rx="3" fill="#9aa4ae"/>`).join('')}
      ${[120, 300, 480, 660].map(y => `<rect x="20" y="${y}" width="360" height="8" rx="3" fill="#a9b2bb"/><rect x="20" y="${y + 10}" width="360" height="16" fill="#b58a55"/><rect x="20" y="${y + 10}" width="360" height="16" fill="url(#ppeShade)" opacity=".4"/>`).join('')}
      ${[120, 300, 480].map(y => `<path d="M34 ${y + 26}L134 ${y + 180}M274 ${y + 26}L374 ${y + 180}" stroke="#b9c1c9" stroke-width="6"/>`).join('')}
      <defs><linearGradient id="ppeSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7e7f5"/><stop offset="1" stop-color="#eef2f5"/></linearGradient></defs>
    </g>` : '<rect width="400" height="760" fill="#eef1f4"/><ellipse cx="200" cy="716" rx="150" ry="16" fill="#dfe4e9"/>';

  const body = () => `<g class="ppe-body">
      <ellipse cx="200" cy="712" rx="110" ry="10" fill="#000" opacity=".12"/>
      <use href="#pLegL" fill="${SKIN}"/><use href="#pLegR" fill="${SKIN}"/>${shade('pLegL')}${shade('pLegR')}
      <use href="#pArmL" fill="${SKIN}"/><use href="#pArmR" fill="${SKIN}"/>${shade('pArmL')}${shade('pArmR')}
      <use href="#pTorso" fill="${SKIN}"/>${shade('pTorso')}
      <rect x="186" y="132" width="28" height="34" rx="10" fill="${SKIN}"/>
      <ellipse cx="200" cy="96" rx="40" ry="48" fill="${SKIN}"/><ellipse cx="200" cy="96" rx="40" ry="48" fill="url(#ppeDome)" opacity=".5"/>
      <ellipse cx="160" cy="100" rx="6" ry="11" fill="${SKIN}"/><ellipse cx="240" cy="100" rx="6" ry="11" fill="${SKIN}"/>
      <path d="M176 88q8-5 16 0M208 88q8-5 16 0" stroke="#8a7b6c" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="184" cy="98" r="3.5" fill="#3b342e"/><circle cx="216" cy="98" r="3.5" fill="#3b342e"/>
      <path d="M200 102v12l-5 3" stroke="#b9a896" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M188 126q12 6 24 0" stroke="#a06e5e" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M160 82q-2-40 40-44q42 4 40 44q-4-22-40-24q-36 2-40 24Z" fill="#3b342e"/>
      <ellipse cx="110" cy="414" rx="14" ry="17" fill="${SKIN}"/><ellipse cx="290" cy="414" rx="14" ry="17" fill="${SKIN}"/>
    </g>`;

  const wear = () => {
    const c = hex(WEAR, st.c.wear);
    if (st.wear === 'none') return '';
    if (st.wear === 'welding') {
      const L = '#7a5030';
      return `<g><use href="#pPantL" fill="#3a3f46"/><use href="#pPantR" fill="#3a3f46"/>${shade('pPantL')}${shade('pPantR')}
        <use href="#pSleeveL" fill="${L}"/><use href="#pSleeveR" fill="${L}"/>${shade('pSleeveL')}${shade('pSleeveR')}
        <use href="#pWeldCoat" fill="${L}"/>${shade('pWeldCoat')}
        <path d="M200 156V468" stroke="#4d3220" stroke-width="3"/>${[200, 250, 300, 350, 400].map(y => `<circle cx="206" cy="${y}" r="3" fill="#c9b08a"/>`).join('')}
        <path d="M168 160l32 26 32-26" fill="none" stroke="#4d3220" stroke-width="4"/></g>`;
    }
    const pants = st.wear === 'twopiece' ? '#2b3445' : c;
    const shirt = c;
    return `<g><use href="#pPantL" fill="${pants}"/><use href="#pPantR" fill="${pants}"/>${shade('pPantL')}${shade('pPantR')}
      <use href="#pSleeveL" fill="${shirt}"/><use href="#pSleeveR" fill="${shirt}"/>${shade('pSleeveL')}${shade('pSleeveR')}
      <use href="#pShirt" fill="${shirt}"/>${shade('pShirt')}
      ${st.wear === 'coverall' ? `<path d="M200 160V400" stroke="#0004" stroke-width="3"/><rect x="152" y="210" width="34" height="30" rx="4" fill="#0002"/><rect x="214" y="210" width="34" height="30" rx="4" fill="#0002"/>
        <rect x="100" y="300" width="36" height="8" fill="#e6eef5" opacity=".85"/><rect x="264" y="300" width="36" height="8" fill="#e6eef5" opacity=".85"/><rect x="153" y="600" width="42" height="9" fill="#e6eef5" opacity=".85"/><rect x="205" y="600" width="42" height="9" fill="#e6eef5" opacity=".85"/>`
      : `<path d="M172 158l28 30 28-30" fill="#fff" opacity=".9"/><path d="M200 188V398" stroke="#0003" stroke-width="2"/>${[220, 260, 300, 340].map(y => `<circle cx="200" cy="${y}" r="2.6" fill="#0005"/>`).join('')}<rect x="146" y="392" width="108" height="10" fill="#1d2430"/>`}</g>`;
  };

  const vest = () => st.vest === 'none' ? '' : `<g><path d="M146 168Q166 162 178 160L200 236L222 160Q234 162 254 168L262 250Q258 320 252 380H148Q142 320 138 250Z" fill="${hex(VEST, st.c.vest)}"/><path d="M146 168Q166 162 178 160L200 236L222 160Q234 162 254 168L262 250Q258 320 252 380H148Q142 320 138 250Z" fill="url(#ppeShade)" opacity=".7"/>
      <rect x="141" y="300" width="118" height="12" fill="#dfe6ec"/><rect x="143" y="336" width="114" height="12" fill="#dfe6ec"/><path d="M160 164v130M240 164v130" stroke="#dfe6ec" stroke-width="11"/></g>`;

  const harness = () => st.harness === 'none' ? '' : `<g stroke-linecap="round" fill="none">
      <path d="M162 162L180 392M238 162L220 392M164 250H236M180 392Q200 404 220 392M180 392Q160 440 160 470H196M220 392Q240 440 240 470H204" stroke="#f08a1c" stroke-width="10"/>
      <path d="M162 162L180 392M238 162L220 392M164 250H236" stroke="#1d1d1f" stroke-width="2.5" stroke-dasharray="2 8"/>
      <rect x="190" y="242" width="20" height="16" rx="3" fill="#b9c1c9" stroke="none"/><circle cx="200" cy="176" r="9" stroke="#b9c1c9" stroke-width="5"/></g>`;

  const belt = () => st.belt === 'none' ? '' : `<g><rect x="144" y="368" width="112" height="16" rx="4" fill="#4b3424"/><rect x="190" y="366" width="20" height="20" rx="3" fill="none" stroke="#c9b08a" stroke-width="3"/>
      <path d="M144 380h30v44q-15 8-30 0Z" fill="#6b4a2e"/><path d="M226 380h30v44q-15 8-30 0Z" fill="#6b4a2e"/><rect x="150" y="372" width="4" height="22" fill="#9aa4ae"/><rect x="240" y="370" width="5" height="24" fill="#e3c13b"/></g>`;

  const gloves = () => {
    if (st.gloves === 'none') return '';
    const c = st.gloves === 'leather' ? '#9a6a3e' : st.gloves === 'electric' ? '#e2542e' : hex(GL, st.c.gloves);
    const cuff = st.gloves === 'leather' || st.gloves === 'electric' ? 46 : 18;
    const g = x => `<path d="M${x - 15} ${404 - cuff + 18}h30v${cuff - 6}q4 10 2 24q-4 14-17 14q-14 0-17-14q-2-14 2-24Z" fill="${c}"/><path d="M${x - 15} ${404 - cuff + 18}h30v${cuff - 6}q4 10 2 24q-4 14-17 14q-14 0-17-14q-2-14 2-24Z" fill="url(#ppeShade)" opacity=".8"/>${st.gloves === 'cut' ? `<path d="M${x - 14} 420q14 8 28 0" stroke="#2b2f35" stroke-width="6" fill="none"/>` : ''}`;
    return `<g>${g(110)}${g(290)}</g>`;
  };

  const shoes = () => {
    if (st.shoes === 'none') return '';
    const c = hex(SH, st.c.shoes);
    const tall = st.shoes === 'boot', slim = st.shoes === 'women';
    const top = tall ? 636 : 672, w = slim ? 13 : 18, toe = slim ? 34 : 42;
    const one = (x, dir) => `<path d="M${x + dir * -w} ${top}H${x + dir * w}V706H${x - dir * toe}Q${x - dir * (toe + 2)} 690 ${x - dir * (w + 4)} 684V${top}Z" fill="${c}"/><path d="M${x + dir * -w} ${top}H${x + dir * w}V706H${x - dir * toe}Q${x - dir * (toe + 2)} 690 ${x - dir * (w + 4)} 684V${top}Z" fill="url(#ppeShade)" opacity=".7"/>`;
    const sole = (x, dir) => `<path d="M${x + dir * (w + 2)} 704V712H${x - dir * (toe + 2)}V704Z" fill="${st.shoes === 'sport' ? '#e8e8e8' : '#1a1a1a'}"/>`;
    return `<g>${one(176, 1)}${one(224, -1)}${sole(176, 1)}${sole(224, -1)}${st.shoes === 'sport' ? '<path d="M150 694l26-6M250 694l-26-6" stroke="#9bd13a" stroke-width="4"/>' : ''}${tall ? '<path d="M158 650h36M206 650h36" stroke="#0006" stroke-width="3"/>' : ''}</g>`;
  };

  const helmet = () => {
    if (st.helmet === 'none') return '';
    const c = hex(HEL, st.c.helmet);
    const dome = `<path d="M154 84Q154 30 200 28Q246 30 246 84Z" fill="${c}"/><path d="M154 84Q154 30 200 28Q246 30 246 84Z" fill="url(#ppeDome)"/><path d="M194 30h12v54h-12z" fill="#000" opacity=".07"/>`;
    if (st.helmet === 'brim') return `<g><path d="M126 86q74-14 148 0q6 8-4 12q-70 10-140 0q-10-4-4-12Z" fill="${c}"/><path d="M126 86q74-14 148 0q6 8-4 12q-70 10-140 0q-10-4-4-12Z" fill="#000" opacity=".14"/>${dome}</g>`;
    if (st.helmet === 'height') return `<g>${dome}<path d="M150 84q50-10 100 0v8q-50-8-100 0Z" fill="${c}"/><path d="M150 84q50-10 100 0v8q-50-8-100 0Z" fill="#000" opacity=".18"/>
        <path d="M172 46h8M220 46h8" stroke="#0004" stroke-width="5" stroke-linecap="round"/><path d="M158 92Q162 140 200 148Q238 140 242 92" stroke="#1d1d1f" stroke-width="4" fill="none"/><rect x="194" y="142" width="12" height="9" rx="2" fill="#1d1d1f"/></g>`;
    return `<g><path d="M150 84q50-10 100 0l26 6q-2 6-12 6q-60-8-114-4Z" fill="${c}"/><path d="M150 84q50-10 100 0l26 6q-2 6-12 6q-60-8-114-4Z" fill="#000" opacity=".15"/>${dome}</g>`;
  };

  const eyes = () => {
    switch (st.eyes) {
      case 'glasses': return '<g><path d="M166 92h68q4 0 3 6l-4 10q-3 6-12 6h-44q-9 0-12-6l-4-10q-1-6 5-6Z" fill="url(#ppeLens)" stroke="#2b2f35" stroke-width="2.5"/><path d="M160 96h-4M240 96h4" stroke="#2b2f35" stroke-width="3"/></g>';
      case 'goggles': return '<g><path d="M156 96h88" stroke="#1d1d1f" stroke-width="6"/><circle cx="183" cy="98" r="15" fill="#1d2a25" stroke="#3b3f45" stroke-width="5"/><circle cx="217" cy="98" r="15" fill="#1d2a25" stroke="#3b3f45" stroke-width="5"/><circle cx="178" cy="93" r="4" fill="#fff" opacity=".35"/><circle cx="212" cy="93" r="4" fill="#fff" opacity=".35"/></g>';
      case 'shield': return '<g><path d="M152 64h96v10q2 50-8 72q-40 14-80 0q-10-22-8-72Z" fill="url(#ppeLens)" stroke="#9aa4ae" stroke-width="2"/><rect x="150" y="60" width="100" height="10" rx="4" fill="#2b2f35"/></g>';
      case 'weld': return '<g><path d="M150 50Q150 34 200 32Q250 34 250 50L254 120Q250 150 200 158Q150 150 146 120Z" fill="#26292e"/><path d="M150 50Q150 34 200 32Q250 34 250 50L254 120Q250 150 200 158Q150 150 146 120Z" fill="url(#ppeDome)" opacity=".5"/><rect x="176" y="80" width="48" height="24" rx="3" fill="#1b3b2f" stroke="#5b6066" stroke-width="3"/><rect x="180" y="84" width="16" height="6" fill="#fff" opacity=".18"/></g>';
      default: return '';
    }
  };
  const ears = () => st.ears === 'muff' ? `<g><path d="M156 100Q156 ${st.helmet === 'none' ? 34 : 40} 200 ${st.helmet === 'none' ? 32 : 26}Q244 ${st.helmet === 'none' ? 34 : 40} 244 100" stroke="#2b2f35" stroke-width="6" fill="none"/><rect x="144" y="84" width="22" height="34" rx="10" fill="#e33b2e"/><rect x="234" y="84" width="22" height="34" rx="10" fill="#e33b2e"/><rect x="144" y="84" width="22" height="34" rx="10" fill="url(#ppeShade)"/><rect x="234" y="84" width="22" height="34" rx="10" fill="url(#ppeShade)"/></g>`
    : st.ears === 'plug' ? '<g><circle cx="160" cy="102" r="5" fill="#ff8a1c"/><circle cx="240" cy="102" r="5" fill="#ff8a1c"/></g>' : '';
  const bag = () => st.bag === 'none' ? '' : `<g><path d="M96 430q14-22 28 0" stroke="#2b2f35" stroke-width="5" fill="none"/><rect x="66" y="430" width="88" height="66" rx="10" fill="#e07a1f"/><rect x="66" y="430" width="88" height="66" rx="10" fill="url(#ppeShade)"/><rect x="66" y="446" width="88" height="8" fill="#2b2f35" opacity=".7"/><rect x="100" y="468" width="20" height="12" rx="3" fill="#2b2f35" opacity=".5"/></g>`;
  const tool = () => st.tool === 'wrench' ? '<g transform="rotate(-25 290 420)"><rect x="285" y="392" width="12" height="92" rx="5" fill="#9aa4ae"/><path d="M276 476h30v22h-8v-10h-14v10h-8Z" fill="#9aa4ae"/><rect x="285" y="392" width="12" height="92" rx="5" fill="url(#ppeShade)"/></g>'
    : st.tool === 'hammer' ? '<g transform="rotate(-20 290 420)"><rect x="286" y="390" width="10" height="90" rx="4" fill="#b07a45"/><rect x="270" y="470" width="42" height="18" rx="4" fill="#5c636b"/></g>' : '';

  const draw = () => {
    stage.innerHTML = `<svg viewBox="0 0 400 760" role="img" aria-label="مانکن با تجهیزات حفاظت فردی انتخاب‌شده">${defs}${bg()}${body()}${wear()}${vest()}${harness()}${belt()}${shoes()}${bag()}${gloves()}${tool()}${ears()}${helmet()}${eyes()}</svg>`;
    panel.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', String(st[b.dataset.k] === b.dataset.v)));
    panel.querySelectorAll('[data-ck]').forEach(b => b.setAttribute('aria-pressed', String(st.c[b.dataset.ck] === b.dataset.cv)));
    const list = groups.filter(g => g.key !== 'bg' && st[g.key] !== 'none').map(g => {
      const opt = g.opts.find(o => o[0] === st[g.key])[1];
      const col = g.colors && !(g.key === 'wear' && st.wear === 'welding') && !(g.key === 'gloves' && ['leather', 'electric'].includes(st.gloves)) ? ' ' + (g.colors.find(c => c.id === st.c[g.key]) || g.colors[0]).label : '';
      return `${opt === 'دارد' ? g.title : g.title + ': ' + opt}${col}`;
    });
    const sum = document.getElementById('ppeSummary');
    if (sum) {
      sum.querySelector('ul').innerHTML = list.map(t => `<li>${t}</li>`).join('') || '<li>هنوز تجهیزی انتخاب نشده</li>';
      sum.querySelector('b').textContent = `${fa(list.length)} قلم`;
      sum.querySelector('a').href = `https://wa.me/989127744102?text=${encodeURIComponent('سلام، استعلام این کیت را می‌خواهم:\n' + list.join('\n'))}`;
    }
  };
  draw();
})();
