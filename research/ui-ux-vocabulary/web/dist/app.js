{
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const base = document.body.dataset.base, single = !!$('[data-view]');
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const index = window.VUI_INDEX, byId = Object.fromEntries(index.map(e => [e.id, e]));
  const url = e => e.full ? (single ? '#' + e.id : base + 'terms/' + e.id + '.html') : (single ? '#t-' + e.id : base + 'browse.html#t-' + e.id);

  /* ---- search ---- */
  const q = $('#q'), answer = $('#answer');
  if (q) {
    const search = VSearch.create(index);
    const markWords = (text, hits) => esc(text).replace(/[A-Za-z0-9À-ÿ]+/g, w => hits.includes(w.toLowerCase()) ? '<mark>' + w + '</mark>' : w);
    const best = (r, said) => {
      const e = r.entry, sure = r.coverage >= 0.5;
      const alts = (e.not_this || []).slice(0, 3).map(n => `<div><dt><a href="${url(byId[n.id])}">${esc(byId[n.id].term)}</a></dt><dd>${esc(n.pick)}</dd></div>`).join('');
      return `<div class="best"><div class="txt"><p class="said">${sure ? 'Best match for' : 'Closest guess for'} “${markWords(said, r.hits)}”</p>
        <h2><a href="${url(e)}">${esc(e.term)}</a></h2><p>${esc(e.meaning)}</p>
        <p style="margin-top:14px">${e.full ? `<a href="${url(e)}">Open the full entry and demo</a>` : 'No full entry yet. This short meaning has not been checked.'}</p></div>
        <div class="stage" data-mini="${e.full ? e.id : ''}" aria-hidden="true"></div>
        ${alts ? `<div class="alts"><h3>Not quite it?</h3><dl>${alts}</dl></div>` : ''}</div>`;
    };
    const show = (text, announce) => {
      const found = search(text, 7);
      if (!found.length) {
        answer.innerHTML = `<div class="none"><h2>No term matches those words</h2><p>Describe what it does or where it sits, such as “small message that disappears by itself”.</p><p>Indonesian works best for the terms with a full entry. For the others, try English or <a href="${single ? '#browse' : base + 'browse.html'}">browse all terms</a>.</p></div>`;
      } else {
        const [top, ...rest] = found, shown = new Set([top.entry.id, ...(top.entry.not_this || []).slice(0, 3).map(n => n.id)]);
        const others = rest.filter(r => !shown.has(r.entry.id) && r.score > top.score * 0.25).slice(0, 5);
        answer.innerHTML = best(top, text) + (others.length ? `<ul class="rows" aria-label="Other matches">${others.map(r => `<li><a href="${url(r.entry)}">${esc(r.entry.term)}</a> ${esc(r.entry.meaning)}</li>`).join('')}</ul>` : '');
        const stage = $('.stage', answer);
        if (stage.dataset.mini) VDemos.mini(stage, stage.dataset.mini, true);
        else { stage.remove(); $('.best', answer).style.gridTemplateColumns = 'minmax(0,1fr)'; }
      }
      if (announce) $('#count').textContent = found.length ? `Best match: ${found[0].entry.term}. ${found.length - 1} other matches.` : 'No term matches those words.';
    };
    const example = $('.tries button').textContent;
    let timer;
    q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => show(q.value.trim() || example, true), 140); });
    $('#ask').addEventListener('submit', ev => { ev.preventDefault(); clearTimeout(timer); show(q.value.trim() || example, true); });
    $$('.tries button').forEach(b => b.addEventListener('click', () => { q.value = b.textContent; show(q.value, true); }));
    show(q.value.trim() || example, false);
  }

  /* ---- demos, small stills and copy buttons ---- */
  $$('.cards [data-mini]').forEach(el => {
    VDemos.mini(el, el.dataset.mini, false);
    const a = el.closest('a');
    for (const ev of ['pointerenter', 'focus']) a.addEventListener(ev, () => VDemos.mini(el, el.dataset.mini, true));
  });
  const start = el => { if (!el.dataset.on) { el.dataset.on = 1; VDemos.full(el, el.dataset.demo); } };
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const text = $('#' + b.dataset.copy), label = 'Copy prompt';
    try { await navigator.clipboard.writeText(text.textContent); b.textContent = 'Copied'; }
    catch { getSelection().selectAllChildren(text); b.textContent = 'Text selected, press Ctrl or ⌘ C'; }
    setTimeout(() => { b.textContent = label; }, 2500);
  }));

  /* ---- single-page preview: the hash picks the view ---- */
  if (single) {
    const route = first => {
      const id = decodeURIComponent(location.hash.slice(1)) || 'home', el = document.getElementById(id);
      if (!el || id === 'main') return;
      const view = el.closest('[data-view]') || $('#home');
      const changed = view.hidden;
      $$('[data-view]').forEach(v => { v.hidden = v !== view; });
      $$('[data-demo]', view).forEach(start);
      document.title = ($('h1', view)?.textContent ? $('h1', view).textContent + ', ' : '') + 'Verasic UI Dictionary';
      if (el === view) { scrollTo(0, 0); if (changed && !first) $('#main').focus({ preventScroll: true }); } else el.scrollIntoView();
    };
    addEventListener('hashchange', () => route(false)); route(true);
    $$('[data-cat]').forEach(a => { a.href = '#' + a.dataset.cat; });
  } else $$('[data-demo]').forEach(start);
}
