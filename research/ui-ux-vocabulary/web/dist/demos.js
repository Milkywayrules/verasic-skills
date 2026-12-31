/* Hand-built demos. The part that the term names is always tangerine. */
window.VDemos = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (s, el) => el.querySelector(s), $$ = (s, el) => [...el.querySelectorAll(s)];

  /* Apple's published form, mass 1: stiffness = (2π / duration)², damping = 4π(1 − bounce) / duration. */
  const springStep = (s, dt, duration, bounce) => {
    const k = (2 * Math.PI / duration) ** 2, c = 4 * Math.PI * (1 - bounce) / duration;
    for (let n = Math.ceil(dt / 0.002), h = dt / n; n--;) { s.v += (-k * (s.x - s.to) - c * s.v) * h; s.x += s.v * h; }
  };
  const easeOut = t => 1 - (1 - t) ** 3;
  const bounceOut = t => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  };

  function spring(el) {
    el.innerHTML = `<div class="lanes">${[['Spring', 'spring'], ['Bounce easing', 'bounce'], ['Ease-out', 'ease']].map(([n, k]) => `<div class="lane"><strong>${n}</strong><div class="track"><div class="puck" data-k="${k}"></div></div></div>`).join('')}
      <svg class="plot" role="img" aria-label="Position over time. The spring passes the target and settles. Bounce easing hits the target and rebounds. Ease-out slows down and stops."></svg></div>
      <div class="ctl"><button type="button" class="go">Send it across</button>
      <label class="sl"><b><span>Bounce</span><output>0.5</output></b><input type="range" class="b" min="0" max="0.8" step="0.05" value="0.5"></label>
      <label class="sl"><b><span>Duration</span><output>0.6 s</output></b><input type="range" class="d" min="0.2" max="1.5" step="0.05" value="0.6"></label>
      <label><input type="checkbox" class="r"${calm.matches ? ' checked' : ''}> Reduced motion</label></div>
      <p class="note">Press the button again before it lands. The spring turns around smoothly because it keeps its speed, while the other two restart from a stop. You can also drag a puck and let go.</p>`;
    const pucks = $$('.puck', el), svg = $('.plot', el), b = $('.b', el), d = $('.d', el), r = $('.r', el);
    const S = pucks.map(p => ({ k: p.dataset.k, x: 0, v: 0, from: 0, to: 0, t: 9, el: p, trace: [] }));
    let clock = 0, running = 0, last = 0, held = null;
    const place = s => { const w = s.el.parentNode.clientWidth; s.el.style.transform = `translateX(${w * (0.2 + 0.6 * s.x) - 22}px)`; };
    const draw = () => {
      const W = svg.clientWidth || 600, H = 170, span = Math.max(2, clock), X = t => 6 + t / span * (W - 12), Y = x => H - 38 - x * 92;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.innerHTML = `<line x1="0" x2="${W}" y1="${Y(1)}" y2="${Y(1)}"/><line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}"/><text x="${W - 4}" y="${Y(1) - 7}" text-anchor="end">right side</text><text x="${W - 4}" y="${Y(0) + 17}" text-anchor="end">left side</text>` +
        S.slice().reverse().map(s => `<path class="${{ spring: 'named', bounce: 'dash', ease: 'dot' }[s.k]}" d="${s.trace.map(([t, x], i) => (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(x).toFixed(1)).join('')}"/>`).join('');
    };
    const tick = now => {
      const dt = Math.min(0.04, (now - last) / 1000 || 0.016); last = now; clock += dt;
      let moving = false;
      for (const s of S) {
        if (s === held) { moving = true; } else if (s.k === 'spring') {
          springStep(s, dt, +d.value, +b.value);
          if (Math.abs(s.v) + Math.abs(s.x - s.to) > 0.002) moving = true; else { s.x = s.to; s.v = 0; }
        } else {
          s.t += dt; const p = Math.min(1, s.t / d.value);
          s.x = s.from + (s.to - s.from) * (s.k === 'bounce' ? bounceOut : easeOut)(p); if (p < 1) moving = true;
        }
        s.trace.push([clock, s.x]); place(s);
      }
      draw(); running = moving && clock < 12 ? requestAnimationFrame(tick) : 0;
    };
    const run = () => { if (!running) { clock = 0; S.forEach(s => { s.trace = [[0, s.x]]; }); last = performance.now(); running = requestAnimationFrame(tick); } };
    const send = (s, to) => { s.from = s.x; s.to = to; s.t = 0; };
    const fade = to => S.forEach(s => { Object.assign(s, { x: to, to, from: to, v: 0, t: 9, trace: [] }); place(s); s.el.animate([{ opacity: 0 }, { opacity: 1 }], 200); });
    $('.go', el).addEventListener('click', () => { const to = S[0].to ? 0 : 1; if (r.checked) { fade(to); draw(); } else { S.forEach(s => send(s, to)); run(); } });
    const labels = () => { b.previousElementSibling.lastChild.textContent = (+b.value).toFixed(2); d.previousElementSibling.lastChild.textContent = (+d.value).toFixed(2) + ' s'; };
    b.addEventListener('input', labels); d.addEventListener('input', labels); labels();
    S.forEach(s => {
      let px = 0, pt = 0;
      s.el.addEventListener('pointerdown', e => { s.el.setPointerCapture(e.pointerId); held = s; px = e.clientX; pt = e.timeStamp; s.v = 0; run(); e.preventDefault(); });
      s.el.addEventListener('pointermove', e => {
        if (held !== s) return;
        const dx = (e.clientX - px) / (s.el.parentNode.clientWidth * 0.6), dt = Math.max(1, e.timeStamp - pt) / 1000;
        s.x = Math.max(-0.25, Math.min(1.25, s.x + dx)); s.v = 0.6 * s.v + 0.4 * dx / dt; px = e.clientX; pt = e.timeStamp; place(s);
      });
      const drop = e => { if (held !== s) return; held = null; if (e.timeStamp - pt > 80) s.v = 0; const to = s.x + s.v * 0.12 > 0.5 ? 1 : 0; if (r.checked) fade(to); else { S.forEach(o => { if (o !== s) o.x = o.x; }); send(s, to); run(); } };
      s.el.addEventListener('pointerup', drop); s.el.addEventListener('pointercancel', drop);
    });
    new ResizeObserver(() => { S.forEach(place); draw(); }).observe(svg);
    /* Fill the graph once so the shapes are visible before anything moves. */
    for (const s of S) { const g = { x: 0, v: 0, to: 1 }; for (let t = 0; t <= 2; t += 1 / 60) { if (s.k === 'spring') springStep(g, 1 / 60, +d.value, +b.value); else g.x = (s.k === 'bounce' ? bounceOut : easeOut)(Math.min(1, t / d.value)); s.trace.push([t, g.x]); } }
    clock = 2; draw();
  }

  function sheet(el) {
    el.innerHTML = `<div class="stagewrap"><div class="phone as-bottom"><div class="page"><svg viewBox="0 0 300 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="light-dark(#fff,#2b5a58)" stroke-width="16"><path d="M-10 190 320 120M70-10 130 560M-10 400 320 330M230-10 260 560"/></g><path d="M88 184 118 358 244 340" fill="none" stroke="#0b4bc2" stroke-width="6"/><circle cx="88" cy="184" r="10" fill="#0b4bc2" stroke="#fff" stroke-width="3"/><circle cx="244" cy="340" r="10" fill="#10213f" stroke="#fff" stroke-width="3"/></svg>
      <button type="button" class="open" aria-haspopup="dialog">Change delivery time</button></div><div class="scrim"></div>
      <div class="sheet" role="dialog" aria-label="Delivery time"><button type="button" class="grab" aria-label="Expand"><i></i></button><div class="in"><div class="hd"><h3>Delivery time</h3><button type="button" class="x">Close</button></div>
      ${['As soon as possible', '12:00 to 12:30', '12:30 to 13:00', '13:00 to 13:30', '17:00 to 17:30', '18:00 to 18:30', '19:00 to 19:30'].map((t, i) => `<label><input type="radio" name="slot"${i ? '' : ' checked'}> ${t}</label>`).join('')}</div></div></div>
      <div><div class="ctl" style="padding:0"><fieldset><legend>Show the same content as</legend>${[['bottom', 'Bottom sheet'], ['side', 'Side sheet'], ['dialog', 'Modal dialog'], ['popover', 'Popover']].map(([v, n], i) => `<label><input type="radio" name="form" value="${v}"${i ? '' : ' checked'}> ${n}</label>`).join('')}</fieldset>
      <label class="m"><input type="checkbox" checked> Modal, blocks the page behind</label><label class="h"><input type="checkbox" checked> Two heights</label>
      <label class="sl"><b><span>Scrim darkness</span><output>32%</output></b><input type="range" min="0" max="80" step="4" value="32" class="s"></label></div>
      <p class="note why" style="padding:18px 0 0" role="status"></p><p class="note" style="padding:10px 0 0">A web imitation, not the real iOS or Android sheet. In a real app the Tab key stays inside a modal sheet. Here it can leave, so the demo never traps you.</p></div></div>`;
    const phone = $('.phone', el), sh = $('.sheet', el), page = $('.page', el), scrim = $('.scrim', el), open = $('.open', el), grab = $('.grab', el);
    const modal = $('.m input', el), two = $('.h input', el), dark = $('.s', el);
    const WHY = { bottom: 'Bottom sheet: rises from the bottom edge, close to the thumb, and can stop at more than one height.', side: 'Side sheet: comes from the left or right edge. Pick it for a panel beside the content, usually on wider screens.', dialog: 'Modal dialog: centred, and must be dealt with first. Pick it for a decision that cannot wait.', popover: 'Popover: a small box that points at the control that opened it. Pick it on wider screens; Apple advises against it in compact views.' };
    let on = false, half = true, form = 'bottom';
    const isModal = () => form === 'dialog' || (form !== 'popover' && modal.checked);
    const rest = () => (half && two.checked ? 44.4 : 0);
    const render = () => {
      phone.className = 'phone as-' + form; sh.classList.toggle('on', on);
      sh.style.transform = form === 'bottom' ? `translateY(${on ? rest() : 103}%)` : '';
      const block = on && isModal(); page.inert = block; sh.setAttribute('aria-modal', block);
      scrim.style.opacity = block ? dark.value / 100 : 0; scrim.classList.toggle('on', block);
      grab.setAttribute('aria-label', half && two.checked ? 'Expand' : two.checked ? 'Collapse to half height' : 'Resize'); grab.hidden = !two.checked;
      $('.in', el).style.paddingBottom = form === 'bottom' && rest() ? '250px' : '';
      $('.h', el).hidden = form !== 'bottom'; $('.m', el).hidden = form === 'dialog' || form === 'popover'; dark.parentNode.hidden = form === 'popover';
    };
    const set = (v, focus = true) => { if (v === on) return; on = v; if (v) half = true; render(); if (focus) (v ? $('.x', el) : open).focus({ preventScroll: true }); };
    open.addEventListener('click', () => set(!on)); $('.x', el).addEventListener('click', () => set(false)); scrim.addEventListener('click', () => set(false));
    phone.addEventListener('keydown', e => { if (e.key === 'Escape' && on) { e.stopPropagation(); set(false); } });
    $$('[name=form]', el).forEach(x => x.addEventListener('change', () => { form = x.value; sh.style.transition = 'none'; half = true; on = true; render(); sh.offsetWidth; sh.style.transition = ''; $('.why', el).textContent = WHY[form]; }));
    for (const x of [modal, two]) x.addEventListener('change', () => { half = true; on = true; render(); });
    dark.addEventListener('input', () => { dark.previousElementSibling.lastChild.textContent = dark.value + '%'; on = true; render(); });
    let y0 = null, moved = 0, t0 = 0;
    grab.addEventListener('pointerdown', e => { y0 = e.clientY; moved = 0; t0 = e.timeStamp; grab.setPointerCapture(e.pointerId); });
    grab.addEventListener('pointermove', e => { if (y0 === null) return; moved = e.clientY - y0; sh.classList.add('drag'); sh.style.transform = `translateY(max(0%,calc(${rest()}% + ${moved}px)))`; });
    const drop = e => {
      if (y0 === null) return; y0 = null; sh.classList.remove('drag');
      if (e.type === 'pointerup' && Math.abs(moved) > 5) {
        const at = rest() + moved / sh.clientHeight * 100, flick = moved / Math.max(1, e.timeStamp - t0);
        const aim = at + flick * 25; if (aim > 72) return set(false); half = aim > 22;
      }
      render();
    };
    grab.addEventListener('pointerup', drop); grab.addEventListener('pointercancel', drop);
    grab.addEventListener('click', () => { if (Math.abs(moved) > 5) { moved = 0; return; } half = !half; render(); });
    on = true; render(); $('.why', el).textContent = WHY.bottom;
  }

  function focus(el) {
    el.innerHTML = `<div class="scene" data-ring="two" style="--off:2px"><div class="a"><a href="#" onclick="return false">Terms of service</a><label>Email<input type="email" autocomplete="off" placeholder="name@example.com"></label><button type="button">Save</button></div>
      <div class="b"><a href="#" onclick="return false">See all plans</a><button type="button">Start free trial</button></div><div class="c"><a href="#" onclick="return false">Watch the film</a><button type="button">Book a seat</button></div></div>
      <div class="ctl"><button type="button" class="go">Walk the focus through</button><fieldset><legend>Ring style</legend>${[['two', 'Two colours'], ['one', 'One colour'], ['shadow', 'Shadow only'], ['browser', 'Browser default'], ['none', 'Removed']].map(([v, n], i) => `<label><input type="radio" name="ring" value="${v}"${i ? '' : ' checked'}> ${n}</label>`).join('')}</fieldset>
      <label class="sl"><b><span>Gap</span><output>2 px</output></b><input type="range" class="o" min="0" max="8" value="2"></label><label><input type="checkbox" class="hc"> Imitate a contrast theme</label></div><p class="note" role="status"></p>`;
    const scene = $('.scene', el), stops = $$('a,button,input', scene), note = $('.note', el), hc = $('.hc', el), off = $('.o', el);
    const SAY = { two: 'A dark ring with a white one around it. One of the two stands out on every panel.', one: 'The blue ring works on white, and disappears on the blue panel because it is the same colour.', shadow: 'It looks fine here. Turn on the contrast theme and it disappears, because those themes remove shadows.', browser: 'What your browser draws when nobody styles it. It looks different in each browser.', none: 'Nothing shows where you are. This is what “outline: none” does without a replacement, and it fails WCAG 2.4.7.' };
    let at = 1, timer;
    const mark = i => { stops.forEach((s, n) => s.classList.toggle('is-focus', n === i)); };
    const say = () => { const v = scene.dataset.ring; note.textContent = hc.checked && v === 'shadow' ? 'The ring is gone. A shadow is not kept in a contrast theme, so a keyboard user is lost. An outline would survive.' : hc.checked && v !== 'none' ? 'The outline survives, in the colour that the theme picks.' : SAY[v]; };
    $$('[name=ring]', el).forEach(x => x.addEventListener('change', () => { scene.dataset.ring = x.value; if (!timer) mark(at); say(); }));
    off.addEventListener('input', () => { scene.style.setProperty('--off', off.value + 'px'); off.previousElementSibling.lastChild.textContent = off.value + ' px'; });
    hc.addEventListener('change', () => { scene.classList.toggle('hc', hc.checked); say(); });
    $('.go', el).addEventListener('click', () => { clearInterval(timer); at = 0; mark(0); timer = setInterval(() => { if (++at >= stops.length) { clearInterval(timer); timer = 0; at = 4; } mark(at); }, 800); });
    scene.addEventListener('focusin', () => { clearInterval(timer); timer = 0; mark(-1); });
    scene.addEventListener('focusout', () => setTimeout(() => { if (!scene.contains(document.activeElement)) mark(at); }));
    at = 4; mark(at); say();
  }

  /* ---- small versions ---- */
  const STILL = {
    'spring-animation': '<span class="st"><span class="floor"></span><span class="ghost"></span><span class="puck"></span></span>',
    'bottom-sheet': '<span class="st"><span class="ph"><i></i></span></span>',
    'focus-indicator': '<span class="st"><span class="bt"></span><span class="bt"></span><span class="bt"></span><span class="rg"></span></span>'
  };
  const frames = (bounce, f) => { const s = { x: 0, v: 0, to: 1 }, out = [f(0)]; for (let i = 0; i < 60; i++) { springStep(s, 1 / 40, 0.6, bounce); out.push(f(s.x)); } return out; };
  function mini(el, id, play) {
    if (!STILL[id]) return;
    if (!el.firstElementChild) el.innerHTML = STILL[id];
    if (!play || calm.matches) return;
    const w = el.clientWidth, o = { duration: 1500 };
    if (id === 'spring-animation') $('.puck', el).animate(frames(0.45, x => ({ transform: `translateX(${(x - 1) * w * 0.6}px)` })), o);
    if (id === 'bottom-sheet') $('i', el).animate(frames(0.1, x => ({ transform: `translateY(${(1 - x) * 100}%)` })), o);
    if (id === 'focus-indicator') $('.rg', el).animate([-106, 0, 106, 0].map(x => ({ transform: `translateX(${x}px)`, easing: 'steps(1,end)' })), { duration: 1800 });
  }
  const FULL = { 'spring-animation': spring, 'bottom-sheet': sheet, 'focus-indicator': focus };
  return { full: (el, id) => FULL[id]?.(el), mini };
})();
