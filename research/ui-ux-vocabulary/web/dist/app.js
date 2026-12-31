{
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const base = document.body.dataset.base, single = !!$('[data-view]'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const index = window.VUI_INDEX, byId = Object.fromEntries(index.map(e => [e.id, e])), search = VSearch.create(index);
  const url = window.VUrl = e => e.full ? (single ? '#' + e.id : base + 'terms/' + e.id + '.html') : (single ? '#t-' + e.id : base + 'browse.html#t-' + e.id);
  const view = () => single ? $('[data-view]:not([hidden])') : document;
  /* Swap content with a view transition where the browser has one. */
  const swap = f => document.startViewTransition && !calm.matches ? document.startViewTransition(f) : f();
  const markWords = (text, hits) => esc(text).replace(/[A-Za-z0-9À-ÿ]+/g, w => hits.includes(w.toLowerCase()) ? '<mark>' + w + '</mark>' : w);
  /* The name you click grows into the heading of its page. */
  addEventListener('click', e => { const a = e.target.closest?.('.best h2 a, .cap h3 a'); if (a) a.style.viewTransitionName = 'term'; }, true);

  /* ---- home search ---- */
  const q = $('#q'), answer = $('#answer'), figure = $('#figure');
  if (q) {
    const best = (r, said) => {
      const e = r.entry, alts = (e.not_this || []).slice(0, 3).map(n => `<div><dt><a href="${url(byId[n.id])}">${esc(byId[n.id].term)}</a></dt><dd>${esc(n.pick)}</dd></div>`).join('');
      return `<div class="best${e.full ? '' : ' plain'}"><div class="txt"><p class="said">${r.coverage >= 0.5 ? 'Best match for' : 'Closest guess for'} “${markWords(said, r.hits)}”</p>
        <h2><a href="${url(e)}">${esc(e.term)}</a></h2><p>${esc(e.meaning)}</p>
        <p class="act">${e.full ? `<a class="btn" href="${url(e)}">Open the playground</a>` : 'No full entry yet. This short meaning has not been checked.'}</p></div>
        ${e.full ? `<div class="stage" data-mini="${e.id}" aria-hidden="true"></div>` : ''}${alts ? `<div class="alts"><h3>Not quite it?</h3><dl>${alts}</dl></div>` : ''}</div>`;
    };
    const show = (text, first) => {
      const found = text ? search(text, 7) : [];
      const paint = () => {
        const ask = $('.ask'); ask.classList.toggle('answered', !!text); figure.hidden = !!text; answer.hidden = !text;
        if (!text) return;
        if (!found.length) answer.innerHTML = `<div class="none"><h2>No term matches those words</h2><p>Describe what it does or where it sits, such as “small message that disappears by itself”.</p><p>Indonesian works best for the terms with a full entry. For the others, try English or <a href="${single ? '#browse' : base + 'browse.html'}">browse all terms</a>.</p></div>`;
        else {
          const [top, ...rest] = found, shown = new Set([top.entry.id, ...(top.entry.not_this || []).slice(0, 3).map(n => n.id)]);
          const others = rest.filter(r => !shown.has(r.entry.id) && r.score > top.score * 0.25).slice(0, 4);
          answer.innerHTML = best(top, text) + (others.length ? `<ul class="rows" aria-label="Other matches">${others.map(r => `<li><a href="${url(r.entry)}">${esc(r.entry.term)}</a><span>${esc(r.entry.meaning)}</span></li>`).join('')}</ul>` : '');
          const stage = $('.stage', answer); if (stage) VDemos.mini(stage, stage.dataset.mini, true);
        }
      };
      if (first && document.activeElement !== q) swap(paint); else paint();
      $('#count').textContent = !text ? '' : found.length ? `Best match: ${found[0].entry.term}. ${found.length - 1} other matches.` : 'No term matches those words.';
      refresh();
    };
    let timer;
    q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => show(q.value.trim()), 140); });
    $('#ask').addEventListener('submit', ev => { ev.preventDefault(); clearTimeout(timer); show(q.value.trim()); });
    $$('.tries button').forEach(b => b.addEventListener('click', () => { q.value = b.textContent; show(q.value, true); }));
    if (q.value.trim()) setTimeout(() => show(q.value.trim()));
  }

  /* ---- command palette ---- */
  const pal = $('#palette'), pq = $('#pq'), plist = $('#plist'), pre = $('#ppre'); let sel = 0, hits = [];
  const mac = /Mac|iP(hone|ad)/.test(navigator.platform); if (mac) $$('kbd').forEach(k => { k.textContent = '⌘ K'; });
  const choose = i => {
    sel = i; $$('li', plist).forEach((l, n) => { l.setAttribute('aria-selected', n === i); if (n === i) l.scrollIntoView({ block: 'nearest' }); });
    const e = hits[i]; pq.setAttribute('aria-activedescendant', e ? 'p-' + e.id : '');
    pre.innerHTML = e ? `${e.full ? `<div class="stage" data-mini="${e.id}"></div>` : ''}<h3>${esc(e.term)}</h3><p>${esc(e.meaning)}</p>${e.not_this ? `<p class="aka">Not to be confused with ${esc(e.not_this.map(n => byId[n.id].term.toLowerCase()).join(', '))}.</p>` : ''}` : '';
    const s = $('.stage', pre); if (s) VDemos.mini(s, s.dataset.mini, true);
  };
  const plook = () => {
    const t = pq.value.trim(); hits = t ? search(t, 9).map(r => r.entry) : index.filter(e => e.full);
    plist.innerHTML = hits.map(e => `<li role="option" id="p-${e.id}"><strong>${esc(e.term)}</strong><span>${esc(e.category)}</span></li>`).join('') || '<li class="no" role="option" aria-disabled="true">No match. Try describing what it does.</li>';
    $('#pcount').textContent = hits.length + ' matches'; choose(0);
  };
  const go = e => { if (e) { pal.close(); location.href = url(e); } };
  const openPal = () => { if (!pal.open) { pal.showModal(); pq.select(); plook(); } };
  $$('[data-open-search]').forEach(b => b.addEventListener('click', openPal)); $('#pclose').addEventListener('click', () => pal.close());
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.open ? pal.close() : openPal(); } });
  pq.addEventListener('input', plook);
  pq.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d && hits.length) { e.preventDefault(); choose((sel + d + hits.length) % hits.length); } if (e.key === 'Enter') { e.preventDefault(); go(hits[sel]); } });
  plist.addEventListener('click', e => { const l = e.target.closest('li[id]'); if (l) go(byId[l.id.slice(2)]); });
  plist.addEventListener('pointermove', e => { const l = e.target.closest('li[id]'), i = $$('li', plist).indexOf(l); if (l && i !== sel) choose(i); });
  pal.addEventListener('click', e => { if (e.target === pal) pal.close(); });

  /* ---- floating section navbar: marks the section you are reading ---- */
  const spy = () => {
    const dock = $('.dock', view()); if (!dock) return;
    const links = $$('.rail a', dock), line = innerHeight * 0.35; let on = links[0];
    for (const a of links) { const s = document.getElementById(a.hash.slice(1)); if (s && !s.hidden && s.getBoundingClientRect().top <= line) on = a; }
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) on = links.filter(a => !document.getElementById(a.hash.slice(1))?.hidden).pop() || on;
    if (dock.on !== on || dock.w !== on.offsetWidth) {
      dock.on = on; dock.w = on.offsetWidth; links.forEach(a => a === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      const ind = $('.ind', dock), rail = $('.rail', dock); ind.style.width = on.offsetWidth + 'px'; ind.style.transform = `translateX(${on.offsetLeft}px)`;
      rail.scrollTo({ left: on.offsetLeft - rail.clientWidth / 2 + on.offsetWidth / 2, behavior: calm.matches ? 'auto' : 'smooth' });
    }
  };
  /* The navbar steps aside while you use a playground, and returns when you leave it or scroll. */
  const tuck = on => $('.dock', view())?.classList.toggle('tuck', on);
  for (const ev of ['pointerover', 'pointerdown', 'focusin']) addEventListener(ev, e => { if (!e.target.closest?.('.dock')) tuck(!!e.target.closest?.('.pg') && scrollY < (e.target.closest('.field')?.offsetHeight || 0)); });
  let queued = false; const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; spy(); }); } };
  addEventListener('scroll', () => { queue(); tuck(false); }, { passive: true }); addEventListener('resize', () => { queue(); refresh(); });

  /* ---- "Name the parts": this site labels its own patterns ---- */
  const xray = $('#xray'); let layer = null;
  function refresh() {
    if (!layer) return; layer.replaceChildren();
    for (const el of $$('[data-part]')) {
      const e = byId[el.dataset.part], r = el.getBoundingClientRect(); if (!e || !r.width || !el.checkVisibility() || el.closest('dialog') || el.classList.contains('skip')) continue;
      const fixed = !!el.closest('.dock'), b = document.createElement('div'), a = document.createElement('a');
      b.className = 'xb' + (fixed ? ' fx' : ''); b.style.cssText = `left:${r.left - 4 + (fixed ? 0 : scrollX)}px;top:${r.top - 4 + (fixed ? 0 : scrollY)}px;width:${r.width + 8}px;height:${r.height + 8}px`;
      a.href = url(e); a.textContent = e.term; a.title = e.meaning; if (el.classList.contains('ind')) a.className = 'low'; else if (!fixed && r.top + scrollY < 30) a.className = 'under'; b.append(a); layer.append(b);
    }
  }
  const setX = on => { xray.setAttribute('aria-pressed', on); layer?.remove(); layer = null; if (on) { layer = document.createElement('div'); layer.id = 'xlayer'; document.body.append(layer); refresh(); } };
  xray.addEventListener('click', () => setX(!layer)); addEventListener('keydown', e => { if (e.key === 'Escape' && layer && !pal.open) setX(false); });

  /* ---- source preview on hover, focus or tap ---- */
  const pop = $('#srcpop'); let near = null, wait;
  const openSrc = a => {
    clearTimeout(wait); if (near === a && pop.matches(':popover-open')) return;
    const li = document.getElementById(a.dataset.src); if (!li) return; near = a;
    const link = $('.ref a', li), dl = $('dl', li).cloneNode(true);
    pop.innerHTML = `<p class="ref">${$('.ref', li).firstChild.textContent}<cite>${esc(link.textContent)}</cite></p>`; pop.append(dl);
    const p = document.createElement('p'); p.className = 'lk'; p.innerHTML = `<a href="${esc(link.href)}">Open the source</a> <a href="${a.hash}">See it in the list</a>`; pop.append(p);
    pop.showPopover(); const r = a.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    pop.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left - 30)) + 'px'; pop.style.top = (r.bottom + h + 12 < innerHeight ? r.bottom + 6 : Math.max(8, r.top - h - 6)) + 'px';
  };
  const later = () => { clearTimeout(wait); wait = setTimeout(() => { if (pop.matches(':popover-open')) pop.hidePopover(); }, 220); };
  if (pop.showPopover) {
    addEventListener('pointerover', e => { const a = e.target.closest?.('.cite'); if (a && e.pointerType === 'mouse') { clearTimeout(wait); wait = setTimeout(() => openSrc(a), 120); } else if (e.target.closest?.('#srcpop')) clearTimeout(wait); });
    addEventListener('pointerout', e => { if (e.pointerType === 'mouse' && e.target.closest?.('.cite,#srcpop')) later(); });
    addEventListener('click', e => { const a = e.target.closest?.('.cite'); if (a) { e.preventDefault(); openSrc(a); $('.lk a', pop).focus({ preventScroll: true }); } else if (e.target.closest?.('#srcpop .lk a')) pop.hidePopover(); });
    addEventListener('scroll', () => { if (pop.matches(':popover-open')) pop.hidePopover(); }, { passive: true });
    pop.addEventListener('toggle', e => { if (e.newState === 'closed') near = null; });
  }

  /* ---- browse filter ---- */
  const filter = $('#filter');
  if (filter) {
    const only = $('#only'), rows = $$('.row').map(el => ({ el, text: el.textContent.toLowerCase() })), note = $('#left'), start = note.textContent;
    const run = () => {
      const w = filter.value.toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
      for (const r of rows) { const ok = (!only.checked || r.el.classList.contains('full')) && w.every(x => r.text.includes(x)); r.el.hidden = !ok; if (ok) n++; }
      $$('.sub').forEach(s => { s.hidden = !$('.row:not([hidden])', s); }); $$('.cat').forEach(c => { c.hidden = !$('.sub:not([hidden])', c); });
      $$('.browse + .dock li').forEach(l => { l.hidden = document.getElementById($('a', l).hash.slice(1)).hidden; });
      note.textContent = !w.length && !only.checked ? start : n ? `Showing ${n} of ${rows.length} terms.` : 'No name or meaning contains those words. Try the search instead, it also understands descriptions.'; queue();
    };
    filter.addEventListener('input', run); only.addEventListener('change', run);
  }

  /* ---- demos, tabs and copy buttons ---- */
  $$('.bento [data-mini]').forEach(el => { VDemos.mini(el, el.dataset.mini, false); el.parentNode.addEventListener('pointerenter', () => VDemos.mini(el, el.dataset.mini, true)); });
  const start = el => { if (!el.dataset.on) { el.dataset.on = 1; VDemos.full(el, el.dataset.demo); } };
  const wake = v => { $$('[data-demo]', v).forEach(start); $$('[data-tabs]', v).forEach(t => { if (!t.dataset.on) { t.dataset.on = 1; VDemos.tabs(t); } }); };
  const copyText = async (b, text, el) => { const old = b.textContent; try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren(el); b.textContent = 'Selected, now press Ctrl or ⌘ C'; } setTimeout(() => { b.textContent = old; }, 2200); };
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => { const el = document.getElementById(b.dataset.copy); copyText(b, el.textContent, el); }));
  $$('[data-cite]').forEach(b => b.addEventListener('click', () => { const el = $('.ref', document.getElementById(b.dataset.cite)); copyText(b, el.textContent.replace(/\s+/g, ' ').trim(), el); }));
  document.documentElement.classList.add('js');

  /* ---- single-page preview: the hash picks the view ---- */
  if (single) {
    const route = first => {
      const id = decodeURIComponent(location.hash.slice(1)) || 'home', el = document.getElementById(id); if (!el || id === 'main') return;
      const v = el.closest('[data-view]') || $('#home'), changed = v.hidden;
      const apply = () => {
        $$('[data-view]').forEach(x => { x.hidden = x !== v; }); wake(v);
        document.title = v.id === 'home' ? 'Verasic UI Dictionary' : $('h1', v).textContent + ', Verasic UI Dictionary';
        if (el === v) scrollTo(0, 0); else el.scrollIntoView(); spy(); refresh();
      };
      if (changed && !first) { const t = swap(apply); (t?.updateCallbackDone || Promise.resolve()).then(() => { if (el === v) $('#main').focus({ preventScroll: true }); $$('[style*=view-transition-name]').forEach(a => { a.style.viewTransitionName = ''; }); }); } else apply();
    };
    addEventListener('hashchange', () => route(false)); route(true);
  } else wake(document);
  spy(); setTimeout(spy, 300);
}
