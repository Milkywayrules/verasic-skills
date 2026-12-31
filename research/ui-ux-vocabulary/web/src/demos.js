/* Hand-built playgrounds. The part that the term names is always tangerine. */
window.VDemos = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (s, el) => el.querySelector(s), $$ = (s, el) => [...el.querySelectorAll(s)];
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), trim = (x, n = 2) => String(+x.toFixed(n));
  let uid = 0;

  /* ---------- motion maths ---------- */
  /* Apple's published form, mass 1: stiffness = (2π / duration)², damping = 4π(1 − bounce) / duration. */
  const springStep = (s, dt, duration, bounce) => {
    const k = (2 * Math.PI / duration) ** 2, c = 4 * Math.PI * (1 - bounce) / duration;
    for (let n = Math.max(1, Math.ceil(dt / 0.002)), h = dt / n; n--;) { s.v += (-k * (s.x - s.to) - c * s.v) * h; s.x += s.v * h; }
  };
  const bounceOut = t => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  };
  const EASE = { bounce: ['Bounce easing', bounceOut], ease: ['Ease-out', t => 1 - (1 - t) ** 3], linear: ['Linear', t => t] };
  const curve = (duration, bounce, seconds, n) => {
    const s = { x: 0, v: 0, to: 1 }, out = [[0, 0]];
    for (let i = 1; i <= n; i++) { springStep(s, seconds / n, duration, bounce); out.push([i * seconds / n, s.x]); }
    return out;
  };
  const settle = (duration, bounce) => { const s = { x: 0, v: 0, to: 1 }; let last = 0; for (let t = 0; t < 8; t += 0.01) { springStep(s, 0.01, duration, bounce); if (Math.abs(s.x - 1) > 0.005) last = t; } return Math.max(last + 0.02, 0.1); };

  /* ---------- shared pieces ---------- */
  /* Tabs with a sliding indicator. Arrow keys move between tabs. */
  function tabs(root) {
    const bar = $('[role=tablist]', root), all = $$('[role=tab]', bar), ind = document.createElement('i');
    bar.append(ind);
    const pick = (t, focus) => {
      all.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
      ind.style.width = t.offsetWidth + 'px'; ind.style.transform = `translateX(${t.offsetLeft}px)`; if (focus) t.focus();
    };
    all.forEach((t, i) => {
      t.addEventListener('click', () => pick(t));
      t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const vis = all.filter(x => !x.hidden); pick(vis[(vis.indexOf(t) + d + vis.length) % vis.length], true); } });
    });
    new ResizeObserver(() => pick(all.find(t => t.getAttribute('aria-selected') === 'true') || all[0])).observe(bar);
    return pick;
  }
  const range = (cls, label, min, max, step, value) => `<label class="sl"><span>${label}</span><output></output><input type="range" class="${cls}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
  const seg = (name, legend, items, on = 0) => { const id = name + ++uid; return `<fieldset class="seg${items.length === 4 && items.map(i => i[1]).join('').length > 22 ? ' two' : ''}" data-name="${name}"><legend>${legend}</legend><div>${items.map(([v, n], i) => `<label><input type="radio" name="${id}" value="${v}"${i === on ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>`; };
  const check = (cls, label, on) => `<label class="ck"><input type="checkbox" class="${cls}"${on ? ' checked' : ''}><span>${label}</span></label>`;
  const val = (el, name) => $(`[data-name=${name}] input:checked`, el).value;
  const set = (el, name, v) => { const i = $(`[data-name=${name}] input[value="${v}"]`, el); if (i) i.checked = true; };
  const shell = (stage, side, outs) => {
    const id = 'o' + ++uid;
    return `<div class="pg"><div class="pg-stage" data-part="canvas-and-palette">${stage}</div><div class="pg-side" data-part="inspector-panel">${side}</div>
      <div class="pg-out"><div class="tabs" role="tablist" aria-label="Copy as" data-part="tabs">${outs.map((n, i) => `<button type="button" role="tab" id="${id}t${i}" aria-controls="${id}p${i}" aria-selected="${!i}">${n}</button>`).join('')}</div>
      ${outs.map((n, i) => `<div role="tabpanel" id="${id}p${i}" aria-labelledby="${id}t${i}" tabindex="0"${i ? ' hidden' : ''}><pre><code></code></pre></div>`).join('')}
      <button type="button" class="copy" data-part="clipboard-feedback">Copy</button></div></div>`;
  };
  function output(el) {
    const pick = tabs($('.pg-out', el)), codes = $$('.pg-out code', el), tb = $$('.pg-out [role=tab]', el), copy = $('.copy', el);
    copy.addEventListener('click', async () => {
      const code = codes.find(c => !c.closest('[role=tabpanel]').hidden);
      try { await navigator.clipboard.writeText(code.textContent); copy.textContent = 'Copied'; } catch { getSelection().selectAllChildren(code); copy.textContent = 'Selected, now press Ctrl or ⌘ C'; }
      setTimeout(() => { copy.textContent = 'Copy'; }, 2200);
    });
    return (texts) => { codes.forEach((c, i) => { c.textContent = texts[i] || ''; tb[i].hidden = !texts[i]; }); if (tb.find(t => t.getAttribute('aria-selected') === 'true').hidden) pick(tb[0]); };
  }

  /* ---------- spring animation ---------- */
  function spring(el) {
    const scene = k => `<div class="actor" data-actor="${k}"><strong></strong><div class="room"><i class="mark a"></i><i class="mark b"></i><div class="puck"></div>
      <div class="menu"><b>Menu</b><span>Rename</span><span>Duplicate</span><span>Move to…</span></div><div class="sw"><u></u></div><div class="msg">Link copied</div></div></div>`;
    el.innerHTML = shell(`<div class="actors" data-scene="ball">${scene('spring')}${scene('other')}</div>
      <div class="graph"><svg role="img" aria-label="Position over time"></svg><button type="button" class="knob" aria-label="Peak of the curve. Arrow up and down change bounce, left and right change duration."></button></div>
      <div class="bar"><button type="button" class="go primary">Play</button><p class="tip"></p></div>`,
      `${seg('scene', 'Try it on', [['ball', 'Ball'], ['menu', 'Menu'], ['switch', 'Switch'], ['toast', 'Toast']])}
      ${seg('preset', 'Feel', [['0', 'Calm'], ['0.15', 'Brisk'], ['0.3', 'Bouncy'], ['0.6', 'Mantul-mantul']], 2)}
      ${range('rb', 'Bounce', 0, 0.8, 0.01, 0.3)}${range('rd', 'Duration', 0.15, 1.2, 0.01, 0.5)}
      ${seg('other', 'Compare with', [['bounce', 'Bounce easing'], ['ease', 'Ease-out'], ['linear', 'Linear']])}
      ${check('slow', 'Slow motion', false)}${check('red', 'Reduced motion', calm.matches)}`,
      ['Prompt', 'CSS', 'SwiftUI', 'Compose', 'Motion']);
    const put = output(el), actors = $('.actors', el), svg = $('.graph svg', el), knob = $('.knob', el), go = $('.go', el), tip = $('.tip', el);
    const B = $('.rb', el), D = $('.rd', el), slow = $('.slow', el), red = $('.red', el);
    const A = { k: 'spring', x: 0, v: 0, to: 0, from: 0, t: 9 }, O = { k: 'other', x: 0, v: 0, to: 0, from: 0, t: 9 };
    for (const s of [A, O]) s.el = $(`[data-actor=${s.k}]`, el);
    let raf = 0, last = 0, held = null, clock = -1; const SPAN = 1.6, TOP = 1.75;
    const place = s => {
      const w = $('.room', s.el).clientWidth, x = s.x;
      $('.puck', s.el).style.transform = `translateX(${w * (0.2 + 0.6 * x) - 24}px)`;
      const m = $('.menu', s.el); m.style.transform = `scale(${0.7 + 0.3 * x})`; m.style.opacity = clamp(x * 2, 0, 1);
      $('.sw u', s.el).style.transform = `translateX(${x * 48}px)`; $('.sw', s.el).classList.toggle('on', s.to === 1);
      const t = $('.msg', s.el); t.style.transform = `translateY(${(1 - x) * 110}px)`;
    };
    const box = () => ({ W: svg.clientWidth || 600, H: svg.clientHeight || 190 });
    const X = t => 8 + t / SPAN * (box().W - 16), Y = x => { const { H } = box(); return H - 26 - x / TOP * (H - 40); };
    const peak = () => { const z = 1 - B.value, d = +D.value; if (z > 0.985) return [d, 1]; const r = Math.sqrt(1 - z * z); return [d / (2 * r), 1 + Math.exp(-z * Math.PI / r)]; };
    const line = pts => pts.map(([t, x], i) => (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(x).toFixed(1)).join('');
    const draw = () => {
      const { W, H } = box(), d = +D.value, f = EASE[val(el, 'other')][1], e = Array.from({ length: 121 }, (_, i) => [i * SPAN / 120, f(Math.min(1, i * SPAN / 120 / d))]);
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.innerHTML = `<line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}"/><line x1="0" x2="${W}" y1="${Y(1)}" y2="${Y(1)}"/><text x="${W - 6}" y="${Y(1) - 8}" text-anchor="end">target</text><text x="8" y="${H - 6}">0 s</text><text x="${W - 6}" y="${H - 6}" text-anchor="end">${SPAN} s</text>
        <path class="other" d="${line(e)}"/><path class="named" d="${line(curve(d, +B.value, SPAN, 160))}"/>${clock >= 0 && clock <= SPAN ? `<line class="now" x1="${X(clock)}" x2="${X(clock)}" y1="6" y2="${Y(0)}"/>` : ''}`;
      const [t, p] = peak(); knob.style.left = X(clamp(t, 0, SPAN)) + 'px'; knob.style.top = Y(p) + 'px';
    };
    const tick = now => {
      const real = Math.min(0.04, (now - last) / 1000), dt = real * (slow.checked ? 0.2 : 1); last = now; if (clock >= 0) clock += dt;
      let moving = !!held;
      if (held !== A) { springStep(A, dt, +D.value, +B.value); if (Math.abs(A.v) + Math.abs(A.x - A.to) > 0.002) moving = true; else { A.x = A.to; A.v = 0; } }
      if (held !== O) { O.t += dt; const p = clamp(O.t / D.value, 0, 1); O.x = O.from + (O.to - O.from) * EASE[val(el, 'other')][1](p); if (p < 1) moving = true; }
      place(A); place(O); if (!moving) clock = -1; draw(); raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const send = to => {
      if (red.checked) { cancelAnimationFrame(raf); raf = 0; for (const s of [A, O]) { Object.assign(s, { x: to, to, from: to, v: 0, t: 9 }); place(s); $('.room', s.el).animate([{ opacity: 0 }, { opacity: 1 }], 180); } clock = -1; draw(); tip.textContent = 'Reduced motion is on, so the movement is replaced with a short fade.'; return; }
      const mid = raf && Math.abs(A.v) > 0.3;
      clock = raf ? -1 : 0; A.to = to; Object.assign(O, { from: O.x, to, t: 0 }); run();
      tip.textContent = mid ? 'You interrupted it. The spring kept its speed and turned around. The other one restarted from a stop.' : 'Press again before it lands, or drag the dot on the curve.';
    };
    const flip = () => send(A.to ? 0 : 1);
    const LABEL = { ball: 'Play', menu: 'Open or close the menu', switch: 'Flip the switch', toast: 'Show or hide the toast' };
    const sync = () => {
      const b = +B.value, d = +D.value, T = settle(d, b), n = Math.round(clamp(T * 30, 12, 48)), k = (2 * Math.PI / d) ** 2;
      B.previousElementSibling.textContent = b.toFixed(2); D.previousElementSibling.textContent = d.toFixed(2) + ' s';
      $$('[data-name=preset] input', el).forEach(i => { i.checked = Math.abs(i.value - b) < 0.005; });
      actors.dataset.scene = val(el, 'scene'); go.textContent = LABEL[val(el, 'scene')];
      $('strong', A.el).textContent = 'Spring'; $('strong', O.el).textContent = EASE[val(el, 'other')][0];
      const what = { ball: 'this element', menu: 'the menu (scale from 0.7 to 1, from its trigger)', switch: 'the switch thumb', toast: 'the toast (up from below)' }[val(el, 'scene')];
      put([`Animate ${what} with a spring: duration ${trim(d)} s, bounce ${trim(b)}. If the user interrupts it, continue from the current position and speed. When reduced motion is on, use a short fade instead of movement.`,
        `/* Sampled from the spring. It cannot keep speed when interrupted. */\n.moves {\n  transition: transform ${trim(T)}s ease-out; /* older browsers */\n  transition: transform ${trim(T)}s linear(${curve(d, b, T, n).map(p => trim(p[1], 3)).slice(0, -1).join(', ')}, 1);\n}\n@media (prefers-reduced-motion: reduce) {\n  .moves { transition: opacity 0.15s; }\n}`,
        `withAnimation(.spring(duration: ${trim(d)}, bounce: ${trim(b)})) {\n    isOpen.toggle()\n}`,
        `// Our conversion: damping = 1 - bounce, stiffness = (2π / duration)²\nval x by animateFloatAsState(\n    targetValue = if (open) 1f else 0f,\n    animationSpec = spring(\n        dampingRatio = ${trim(1 - b)}f,\n        stiffness = ${Math.round(k)}f\n    )\n)`,
        `<motion.div\n  animate={{ x: open ? 240 : 0 }}\n  transition={{ type: "spring", visualDuration: ${trim(d)}, bounce: ${trim(b)} }}\n/>`]);
      place(A); place(O); draw();
    };
    go.addEventListener('click', flip);
    for (const r of [B, D]) { r.addEventListener('input', sync); r.addEventListener('change', () => { if (!raf) flip(); }); }
    $$('[data-name=preset] input', el).forEach(i => i.addEventListener('change', () => { B.value = i.value; sync(); if (!raf) flip(); }));
    $$('[data-name=scene] input,[data-name=other] input', el).forEach(i => i.addEventListener('change', () => { sync(); if (!raf) flip(); }));
    red.addEventListener('change', () => send(A.to));
    /* The dot sits on the first peak. Dragging it solves the spring for that peak. */
    let grip = false;
    knob.addEventListener('pointerdown', e => { grip = true; knob.setPointerCapture(e.pointerId); });
    knob.addEventListener('pointermove', e => {
      if (!grip) return; const r = svg.getBoundingClientRect(), { W, H } = box(), t = clamp((e.clientX - r.left - 8) / (W - 16) * SPAN, 0.1, SPAN), p = (H - 26 - (e.clientY - r.top)) / (H - 40) * TOP - 1;
      if (p < 0.004) { B.value = 0; D.value = t; } else { const l = Math.log(Math.min(p, 0.9)), z = -l / Math.hypot(Math.PI, l); B.value = 1 - z; D.value = 2 * t * Math.sqrt(1 - z * z); }
      sync();
    });
    const drop = () => { if (grip) { grip = false; if (!raf) flip(); } };
    knob.addEventListener('pointerup', drop); knob.addEventListener('pointercancel', drop);
    knob.addEventListener('keydown', e => { const m = { ArrowUp: [B, 0.05], ArrowDown: [B, -0.05], ArrowRight: [D, 0.05], ArrowLeft: [D, -0.05] }[e.key]; if (m) { e.preventDefault(); m[0].value = +m[0].value + m[1]; sync(); } });
    for (const s of [A, O]) {
      let px = 0, pt = 0; const p = $('.puck', s.el);
      p.addEventListener('pointerdown', e => { p.setPointerCapture(e.pointerId); held = s; clock = -1; s.v = 0; px = e.clientX; pt = e.timeStamp; e.preventDefault(); run(); });
      p.addEventListener('pointermove', e => { if (held !== s) return; const dx = (e.clientX - px) / ($('.room', s.el).clientWidth * 0.6), dt = Math.max(1, e.timeStamp - pt) / 1000; s.x = clamp(s.x + dx, -0.3, 1.3); s.v = 0.6 * s.v + 0.4 * dx / dt; px = e.clientX; pt = e.timeStamp; });
      const up = e => { if (held !== s) return; held = null; if (e.timeStamp - pt > 80) s.v = 0; const v = s.v; send(s.x + v * 0.12 > 0.5 ? 1 : 0); if (s === A) A.v = v; tip.textContent = s === A ? 'You threw it. The spring starts with the speed of your finger.' : 'You threw it, and the speed was lost. A fixed curve always starts the same way.'; };
      p.addEventListener('pointerup', up); p.addEventListener('pointercancel', up);
    }
    new ResizeObserver(() => { place(A); place(O); draw(); }).observe(svg);
    sync(); tip.textContent = 'Press play, throw the ball, or drag the dot on the curve.';
  }

  /* ---------- bottom sheet ---------- */
  const MAP = '<svg viewBox="0 0 300 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" class="road" stroke-width="16"><path d="M-10 190 320 120M70-10 130 560M-10 400 320 330M230-10 260 560"/></g><path d="M88 184 118 358 244 340" fill="none" stroke="#0b4bc2" stroke-width="6"/><circle cx="88" cy="184" r="10" fill="#0b4bc2" stroke="#fff" stroke-width="3"/><circle cx="244" cy="340" r="10" fill="#10213f" stroke="#fff" stroke-width="3"/></svg>';
  function sheet(el) {
    el.innerHTML = shell(`<div class="phone as-bottom"><div class="page">${MAP}<button type="button" class="open" aria-haspopup="dialog">Change delivery time</button></div><div class="scrim"></div>
      <div class="sheet" role="dialog" aria-label="Delivery time"><button type="button" class="grab"><i></i></button><div class="in"><div class="hd"><h3>Delivery time</h3><button type="button" class="x">Close</button></div>
      ${['As soon as possible', '12:00 to 12:30', '12:30 to 13:00', '13:00 to 13:30', '17:00 to 17:30', '18:00 to 18:30', '19:00 to 19:30'].map((t, i) => `<label><input type="radio" name="slot"${i ? '' : ' checked'}> ${t}</label>`).join('')}</div></div></div>
      <ol class="states" aria-label="Heights the sheet can rest at"><li data-s="full"><button type="button">Full</button></li><li data-s="half"><button type="button">Half</button></li><li data-s="closed"><button type="button">Closed</button></li></ol>
      <div class="bar"><p class="tip" role="status"></p></div>`,
      `${seg('form', 'Show the same content as', [['bottom', 'Bottom sheet'], ['side', 'Side sheet'], ['dialog', 'Dialog'], ['popover', 'Popover']])}
      <p class="why"></p>${seg('dev', 'Screen', [['phone', 'Phone'], ['wide', 'Desktop']])}
      ${check('m', 'Modal, blocks the page behind', true)}${check('stops', 'Rests at half height first', true)}${range('h', 'Half height', 25, 70, 1, 50)}${range('s', 'Scrim darkness', 0, 80, 4, 32)}
      <p class="fine">A web imitation, not the real iOS or Android sheet. In a real app Tab stays inside a modal sheet. Here it can leave, so the demo never traps you.</p>`,
      ['Prompt', 'HTML and CSS', 'SwiftUI', 'Compose']);
    const put = output(el), phone = $('.phone', el), sh = $('.sheet', el), page = $('.page', el), scrim = $('.scrim', el), open = $('.open', el), grab = $('.grab', el), tip = $('.tip', el), stage = $('.pg-stage', el);
    const M = $('.m', el), two = $('.stops', el), H = $('.h', el), S = $('.s', el);
    const WHY = { bottom: 'Rises from the bottom edge, close to the thumb, and can stop at more than one height.', side: 'Comes from the left or right edge. Pick it for a panel beside the content.', dialog: 'Centred, and must be dealt with first. Pick it for a decision that cannot wait.', popover: 'A small box that points at the control that opened it. Pick it on wider screens; Apple advises against it in compact views.' };
    const FULL = 92; let at = 'half', form = 'bottom';
    const modal = () => form === 'dialog' || (form !== 'popover' && M.checked), off = () => at === 'closed' ? 103 : at === 'half' ? (1 - H.value / FULL) * 100 : 0;
    const say = t => { tip.textContent = t; };
    const render = () => {
      const on = at !== 'closed', block = on && modal(), wide = val(el, 'dev') === 'wide';
      phone.className = `phone as-${form}${wide ? ' wide' : ''}`; sh.classList.toggle('on', on);
      sh.style.transform = form === 'bottom' ? `translateY(${off()}%)` : '';
      page.inert = block; sh.setAttribute('aria-modal', block); scrim.style.opacity = block ? S.value / 100 : 0; scrim.classList.toggle('on', block);
      grab.setAttribute('aria-label', at === 'half' ? 'Expand to full height' : 'Collapse to half height'); grab.hidden = !two.checked;
      $('.in', el).style.paddingBottom = form === 'bottom' && at === 'half' ? sh.clientHeight * off() / 100 + 16 + 'px' : '';
      M.closest('label').hidden = form === 'dialog' || form === 'popover'; two.closest('label').hidden = form !== 'bottom'; H.closest('label').hidden = form !== 'bottom' || !two.checked; S.closest('label').hidden = !modal();
      $('.states', el).hidden = form !== 'bottom'; $$('.states li', el).forEach(l => { l.classList.toggle('is', l.dataset.s === at); l.hidden = l.dataset.s === 'half' && !two.checked; $('button', l).setAttribute('aria-pressed', l.dataset.s === at); });
      $('.why', el).textContent = WHY[form]; H.previousElementSibling.textContent = H.value + '%'; S.previousElementSibling.textContent = S.value + '%';
      const b = form === 'bottom', m = modal(), hs = two.checked ? `two resting heights, ${H.value}% and ${FULL}% of the screen` : `one height, ${FULL}% of the screen`;
      put([b ? `Build a ${m ? 'modal' : 'non-modal'} bottom sheet with ${hs}${two.checked ? ', and a drag handle that also works with a tap and with Enter' : ''}. ${m ? `Put a ${S.value}% black scrim behind it, move focus into the sheet when it opens and back to the trigger when it closes. ` : 'Keep the page behind it usable. '}Add a visible Close button and close on Escape${m ? ' and on a tap on the scrim' : ''}. On wide screens, limit it to 640 px and centre it.`
        : { side: `Build a ${m ? 'modal' : 'non-modal'} side sheet that slides in from the right edge${m ? `, with a ${S.value}% black scrim` : ' and keeps the page usable'}. Add a visible Close button, close on Escape, and return focus to the trigger.`, dialog: `Build a centred modal dialog with a ${S.value}% black scrim. Move focus in, keep Tab inside, close on Escape, and return focus to the trigger.`, popover: 'Build a popover anchored to its trigger with an arrow pointing at it. Close it on Escape or a click outside, and return focus to the trigger.' }[form],
        b ? `<!-- Starting point. Dragging needs your own script. -->\n<dialog id="sheet" class="sheet" aria-labelledby="t">\n  <h2 id="t">Delivery time</h2>\n  <button onclick="sheet.close()">Close</button>\n</dialog>\n<button onclick="sheet.${m ? 'showModal' : 'show'}()">Change delivery time</button>\n\n<style>\n.sheet {\n  position: fixed; inset: auto 0 0; margin: 0 auto;\n  width: 100%; max-width: 640px; height: ${two.checked ? H.value : FULL}dvh;\n  border: 0; border-radius: 20px 20px 0 0;\n}${m ? `\n.sheet::backdrop { background: rgb(0 0 0 / ${S.value}%); }` : ''}\n</style>` : '',
        b ? `.sheet(isPresented: $showTimes) {\n    DeliveryTimes()\n        .presentationDetents([${two.checked ? (+H.value === 50 ? '.medium' : `.fraction(${H.value / 100})`) + ', ' : ''}.large])${two.checked ? '\n        .presentationDragIndicator(.visible)' : ''}${m ? '' : '\n        .presentationBackgroundInteraction(.enabled)'}\n}` : '',
        b ? (m ? `val state = rememberModalBottomSheetState(\n    skipPartiallyExpanded = ${!two.checked}\n)\nif (showTimes) {\n    ModalBottomSheet(\n        onDismissRequest = { showTimes = false },\n        sheetState = state\n    ) { DeliveryTimes() }\n}` : `BottomSheetScaffold(\n    sheetContent = { DeliveryTimes() }\n) { padding -> MapScreen(padding) }`) : '']);
    };
    const go = (s, focus = true) => {
      const was = at; at = s === 'half' && !two.checked ? 'full' : s; render(); if (was === at) return;
      if (at === 'closed') { if (focus) open.focus({ preventScroll: true }); say('Closed. Focus went back to the button that opened it.'); }
      else if (was === 'closed') { if (focus) $('.x', el).focus({ preventScroll: true }); say(modal() ? 'Opened. Focus moved inside and the page behind is blocked.' : 'Opened. The page behind still works, so try the button on the map.'); }
      else say(at === 'full' ? 'Expanded to full height.' : 'Back to half height.');
    };
    open.addEventListener('click', () => go(at === 'closed' ? 'half' : 'closed')); $('.x', el).addEventListener('click', () => go('closed')); scrim.addEventListener('click', () => go('closed'));
    $$('.states button', el).forEach(b => b.addEventListener('click', () => go(b.parentNode.dataset.s, false)));
    phone.addEventListener('keydown', e => { if (e.key === 'Escape' && at !== 'closed') { e.stopPropagation(); go('closed'); } });
    const jump = f => { sh.style.transition = 'none'; f(); if (at === 'closed') at = 'half'; if (!two.checked) at = 'full'; render(); sh.offsetWidth; sh.style.transition = ''; };
    $$('[data-name=form] input', el).forEach(x => x.addEventListener('change', () => { jump(() => { form = x.value; }); say(WHY[form]); }));
    $$('[data-name=dev] input', el).forEach(x => x.addEventListener('change', () => { jump(() => {}); say(x.value === 'wide' ? 'On a wide screen the sheet stops growing at 640 px. Try the side sheet and popover here.' : 'Phone size.'); }));
    for (const x of [M, two]) x.addEventListener('change', () => { if (at === 'closed' || !two.checked) at = 'full'; if (two.checked) at = 'half'; render(); });
    H.addEventListener('input', () => { sh.classList.add('drag'); at = 'half'; render(); }); H.addEventListener('change', () => sh.classList.remove('drag')); S.addEventListener('input', () => { if (at === 'closed') at = 'half'; render(); });
    let y0 = null, moved = 0, t0 = 0;
    grab.addEventListener('pointerdown', e => { y0 = e.clientY; moved = 0; t0 = e.timeStamp; grab.setPointerCapture(e.pointerId); });
    grab.addEventListener('pointermove', e => { if (y0 === null) return; moved = e.clientY - y0; sh.classList.add('drag'); sh.style.transform = `translateY(max(0%,calc(${off()}% + ${moved}px)))`; });
    const drop = e => {
      if (y0 === null) return; y0 = null; sh.classList.remove('drag');
      if (e.type === 'pointerup' && Math.abs(moved) > 5) { const half = (1 - H.value / FULL) * 100, aim = off() + moved / sh.clientHeight * 100 + moved / Math.max(1, e.timeStamp - t0) * 25; return go(aim > (half + 100) / 2 ? 'closed' : aim > half / 2 ? 'half' : 'full'); }
      render();
    };
    grab.addEventListener('pointerup', drop); grab.addEventListener('pointercancel', drop);
    grab.addEventListener('click', () => { if (Math.abs(moved) > 5) { moved = 0; return; } go(at === 'half' ? 'full' : 'half'); });
    render(); requestAnimationFrame(render); say('Drag the handle up or down, or press a height beside the screen.');
  }

  /* ---------- focus indicator ---------- */
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  function focus(el) {
    const BG = [['White', '#ffffff'], ['Blue', '#0b4bc2'], ['Navy', '#10213f']];
    el.innerHTML = shell(`<div class="scene"><div class="a"><a href="#" onclick="return false">Terms of service</a><label>Email<input type="email" autocomplete="off" placeholder="name@example.com"></label><button type="button">Save</button></div>
      <div class="b"><a href="#" onclick="return false">See all plans</a><button type="button">Start free trial</button></div><div class="c"><a href="#" onclick="return false">Watch the film</a><button type="button">Book a seat</button></div></div>
      <ul class="meters" aria-label="Contrast of the ring against each panel">${BG.map(([n, c]) => `<li><span class="sw2" style="background:${c}"></span><b>${n}</b><output></output><em></em></li>`).join('')}</ul>
      <div class="bar"><button type="button" class="go primary">Walk the focus through</button><p class="tip" role="status"></p></div>`,
      `${seg('preset', 'Start from', [['two', 'Two colours'], ['one', 'One colour'], ['shadow', 'Shadow only'], ['browser', 'Browser'], ['none', 'Removed']])}
      <div class="cols2"><label class="col"><span>Ring</span><input type="color" class="c1" value="#10213f"></label><label class="col"><span>Second ring</span><input type="color" class="c2" value="#ffffff"></label></div>
      ${check('dbl', 'Use a second ring', true)}${range('w', 'Thickness', 1, 6, 1, 3)}${range('o', 'Gap', 0, 8, 1, 2)}${check('hc', 'Imitate a contrast theme', false)}
      <p class="fine">Click any field above, then use the Tab key to try it for real. The ratios compare the ring with the panel behind it.</p>`,
      ['Prompt', 'CSS']);
    const put = output(el), scene = $('.scene', el), stops = $$('a,button,input', scene), tip = $('.tip', el), c1 = $('.c1', el), c2 = $('.c2', el), dbl = $('.dbl', el), W = $('.w', el), O = $('.o', el), hc = $('.hc', el);
    let kind = 'two', at = 4, timer = 0;
    const mark = i => stops.forEach((s, n) => s.classList.toggle('is-focus', n === i));
    const sync = () => {
      const off = kind === 'none', auto = kind === 'browser', shadow = kind === 'shadow', w = +W.value, o = +O.value, second = dbl.checked && !shadow && !off && !auto;
      scene.dataset.ring = off || auto ? kind : shadow ? 'shadow' : second ? 'two' : 'one'; scene.classList.toggle('hc', hc.checked);
      for (const [k, v] of [['--c1', c1.value], ['--c2', c2.value], ['--w', w + 'px'], ['--off', o + 'px']]) scene.style.setProperty(k, v);
      W.previousElementSibling.textContent = w + ' px'; O.previousElementSibling.textContent = o + ' px';
      for (const x of [c1, W, O]) x.disabled = off || auto; dbl.disabled = shadow || off || auto; c2.disabled = !second;
      let fails = [];
      $$('.meters li', el).forEach((li, i) => {
        const gone = off || (shadow && hc.checked), r = Math.max(ratio(c1.value, BG[i][1]), second ? ratio(c2.value, BG[i][1]) : 0), pass = !gone && r >= 3;
        const skip = auto || (hc.checked && !gone); li.dataset.ok = skip ? '' : pass; $('output', li).textContent = skip ? '' : gone ? 'no ring' : (Math.floor(r * 10) / 10).toFixed(1) + ':1'; $('em', li).textContent = skip ? (auto ? 'browser decides' : 'theme decides') : pass ? 'passes 3:1' : 'fails'; if (!skip && !pass) fails.push(BG[i][0].toLowerCase());
      });
      tip.textContent = off ? 'Nothing shows where you are. Removing the outline without a replacement fails WCAG 2.4.7.' : hc.checked ? (shadow ? 'The ring is gone. Contrast themes remove shadows, so a keyboard user is lost. An outline would survive.' : 'The outline survives, in the colour that the theme picks.') : auto ? 'What your browser draws when nobody styles it.' : fails.length ? `Hard to see on the ${fails.join(' and ')} panel. ${second ? 'Pick one dark and one light colour.' : 'Add a second ring in a contrasting colour.'}` : `Visible on every panel.${w < 2 ? ' For the stricter 2.4.13, make it at least 2 px thick.' : ''}`;
      const css = off || auto ? '' : shadow ? `:focus-visible {\n  outline: 2px solid transparent; /* shows up in contrast themes */\n  box-shadow: 0 0 0 ${o + w}px ${c1.value};\n}` : `:focus-visible {\n  outline: ${w}px solid ${c1.value};\n  outline-offset: ${o}px;${second ? `\n  box-shadow: 0 0 0 ${o + w + 3}px ${c2.value};` : ''}\n}`;
      put([off || auto ? 'Give every interactive element a visible keyboard focus indicator with :focus-visible, at least 2 px thick and 3:1 against what is around it. Never remove the outline without a replacement.' : `Style keyboard focus with :focus-visible: ${shadow ? `a ${w}px ring in ${c1.value} drawn with box-shadow, plus a 2px transparent outline so it still shows in contrast themes` : `a ${w}px solid ${c1.value} outline with a ${o}px gap${second ? `, and a second ring in ${c2.value} around it so it shows on light and dark backgrounds` : ''}`}. Keep it at least 3:1 against what is around it.`, css]);
    };
    const PRE = { two: ['#10213f', true, 3, 2], one: ['#0b4bc2', false, 3, 2], shadow: ['#ff5f2e', false, 4, 0], browser: ['#10213f', false, 3, 2], none: ['#10213f', false, 3, 2] };
    $$('[data-name=preset] input', el).forEach(i => i.addEventListener('change', () => { kind = i.value; [c1.value, dbl.checked, W.value, O.value] = PRE[kind]; if (!timer) mark(at); sync(); }));
    for (const x of [c1, c2, W, O, hc, dbl]) x.addEventListener('input', () => { if (x === dbl) { kind = dbl.checked ? 'two' : 'one'; set(el, 'preset', kind); } sync(); });
    $('.go', el).addEventListener('click', () => { clearInterval(timer); at = 0; mark(0); timer = setInterval(() => { if (++at >= stops.length) { clearInterval(timer); timer = 0; at = 4; } mark(at); }, 700); });
    scene.addEventListener('focusin', () => { clearInterval(timer); timer = 0; mark(-1); });
    scene.addEventListener('focusout', () => setTimeout(() => { if (!scene.contains(document.activeElement)) mark(at); }));
    mark(at); sync();
  }

  /* ---------- small versions for tiles and answers ---------- */
  const STILL = {
    'spring-animation': '<span class="st"><span class="floor"></span><span class="ghost"></span><span class="puck"></span></span>',
    'bottom-sheet': '<span class="st"><span class="ph"><i></i></span></span>',
    'focus-indicator': '<span class="st"><span class="bt"></span><span class="bt"></span><span class="bt"></span><span class="rg"></span></span>'
  };
  const frames = (bounce, f) => curve(0.6, bounce, 1.5, 60).map(p => f(p[1]));
  function mini(el, id, play) {
    if (!STILL[id]) return;
    if (!el.firstElementChild) el.innerHTML = STILL[id];
    if (!play || calm.matches) return;
    const w = el.clientWidth, o = { duration: 1500 };
    if (id === 'spring-animation') $('.puck', el).animate(frames(0.5, x => ({ transform: `translateX(${(x - 1) * w * 0.6}px)` })), o);
    if (id === 'bottom-sheet') $('i', el).animate(frames(0.1, x => ({ transform: `translateY(${(1 - x) * 100}%)` })), o);
    if (id === 'focus-indicator') $('.rg', el).animate([-106, 0, 106, 0].map(x => ({ transform: `translateX(${x}px)`, easing: 'steps(1,end)' })), { duration: 1800 });
  }

  /* Home tile: a ball on a coil. Pull it and let go. */
  function coil(el) {
    el.innerHTML = '<svg aria-hidden="true"><path/></svg><button type="button" class="puck" aria-label="Pull the ball"></button>';
    const p = $('.puck', el), path = $('path', el), x = { x: 0, v: 0, to: 0 }, y = { x: 0, v: 0, to: 0 }; let raf = 0, last = 0, from = null;
    const draw = () => {
      const w = el.clientWidth, h = el.clientHeight, ex = w / 2 + x.x, ey = h * 0.62 + y.x, sx = w / 2, sy = 0, len = Math.hypot(ex - sx, ey - sy) || 1, nx = -(ey - sy) / len, ny = (ex - sx) / len; let d = `M${sx} ${sy}`;
      for (let i = 1; i < 15; i++) { const t = i / 15, a = (i % 2 ? 1 : -1) * 17; d += `L${sx + (ex - sx) * t + nx * a} ${sy + (ey - sy) * t + ny * a}`; }
      path.setAttribute('d', d + `L${ex} ${ey}`); p.style.transform = `translate(${ex - 32}px,${ey - 32}px)`;
    };
    const tick = now => { const dt = Math.min(0.04, (now - last) / 1000); last = now; springStep(x, dt, 0.55, 0.75); springStep(y, dt, 0.55, 0.75); draw(); raf = Math.abs(x.x) + Math.abs(y.x) + Math.abs(x.v) / 9 + Math.abs(y.v) / 9 > 0.6 ? requestAnimationFrame(tick) : 0; };
    const free = () => { if (calm.matches) { x.x = y.x = 0; draw(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    p.addEventListener('pointerdown', e => { from = [e.clientX - x.x, e.clientY - y.x]; p.setPointerCapture(e.pointerId); cancelAnimationFrame(raf); raf = 0; });
    p.addEventListener('pointermove', e => { if (!from) return; const lim = el.clientHeight * 0.3; x.x = clamp(e.clientX - from[0], -el.clientWidth * 0.4, el.clientWidth * 0.4); y.x = clamp(e.clientY - from[1], -lim, lim); x.v = y.v = 0; draw(); });
    const up = () => { if (from) { from = null; free(); } }; p.addEventListener('pointerup', up); p.addEventListener('pointercancel', up);
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); y.v = 1500; free(); } });
    new ResizeObserver(draw).observe(el);
  }

  /* Home figure: one app screen, taken apart into layers. */
  function apart(el) {
    const LAYERS = [['toast', '<span class="l-toast">Link copied</span>'], ['bottom-sheet', '<span class="l-sheet"><i></i><b></b><b></b><b></b></span>'], ['scrim', '<span class="l-scrim"></span>'], ['tab-bar', '<span class="l-tabs"><i></i><i></i><i></i><i></i></span>'], ['card', '<span class="l-cards"><i></i><i></i><i></i></span>']];
    const by = Object.fromEntries(window.VUI_INDEX.map(e => [e.id, e]));
    el.innerHTML = `<div class="iso" aria-hidden="true"><div class="base"></div>${LAYERS.slice().reverse().map(([id, h]) => `<div class="layer" data-l="${id}">${h}</div>`).join('')}</div><svg class="leads" aria-hidden="true"></svg>
      <ul class="names">${LAYERS.map(([id]) => `<li><button type="button" data-l="${id}">${by[id].term}</button></li>`).join('')}</ul><p class="what" role="status"></p><label class="pull"><span>Together</span><input type="range" min="0" max="100" value="100" aria-label="Take the screen apart"><span>Apart</span></label>`;
    const iso = $('.iso', el), layers = $$('.layer', el), names = $$('.names button', el), leads = $('.leads', el), what = $('.what', el), r = $('.pull input', el), s = { x: 0, v: 0, to: 1 }; let raf = 0, last = 0, on = 'bottom-sheet';
    const draw = () => {
      layers.forEach((l, i) => { l.style.transform = `translateZ(${(i + 1) * 8 + (i + 1) * 46 * s.x}px)`; });
      const R = el.getBoundingClientRect(); leads.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
      leads.innerHTML = names.map(n => { const a = ($(`.layer[data-l="${n.dataset.l}"] span > i:nth-child(3):not(:last-child), .layer[data-l="card"][data-l="${n.dataset.l}"] i:last-child`, el) || $(`.layer[data-l="${n.dataset.l}"] span`, el)).getBoundingClientRect(), b = n.getBoundingClientRect(), y = b.top + b.height / 2 - R.top, x1 = a.right - R.left - a.width * (n.dataset.l === 'scrim' ? 0.03 : 0.2), y1 = a.top + a.height * (n.dataset.l === 'scrim' ? 0.66 : 0.5) - R.top, x2 = b.left - R.left - 6; return `<path class="${n.dataset.l === on ? 'on' : ''}" d="M${x1} ${y1}L${x2 - 18} ${y}H${x2}"/><circle class="${n.dataset.l === on ? 'on' : ''}" cx="${x1}" cy="${y1}" r="4"/>`; }).join('');
    };
    const pick = id => { on = id; for (const x of [...layers, ...names]) x.classList.toggle('on', x.dataset.l === id); names.forEach(n => n.setAttribute('aria-pressed', n.dataset.l === id)); what.innerHTML = ''; const e = by[id], a = document.createElement('a'); a.href = window.VUrl(e); a.textContent = e.full ? 'Open the entry' : 'See it in the list'; what.append(e.meaning.split('. ')[0].replace(/\.$/, '') + '. ', a); draw(); };
    const tick = now => { const dt = Math.min(0.04, (now - last) / 1000); last = now; springStep(s, dt, 0.7, 0.28); draw(); if (Math.abs(s.v) + Math.abs(s.x - s.to) > 0.003) raf = requestAnimationFrame(tick); else { s.x = s.to; raf = 0; draw(); } };
    const move = to => { s.to = to; if (calm.matches) { s.x = to; draw(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    r.addEventListener('input', () => move(r.value / 100));
    names.forEach(n => { n.addEventListener('click', () => pick(n.dataset.l)); n.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pick(n.dataset.l); }); });
    new ResizeObserver(draw).observe(el); pick(on); setTimeout(() => move(1), 250);
  }

  const FULL = { 'spring-animation': spring, 'bottom-sheet': sheet, 'focus-indicator': focus, coil, apart };
  return { full: (el, id) => FULL[id]?.(el), mini, tabs };
})();
