/* Word search shared by the site, tests and (later) the skill. No dependencies. */
(function (root, make) {
  if (typeof module === 'object') module.exports = make();
  else root.VSearch = make();
})(this, function () {
  const STOP = new Set(('a an the it its is are be of to in on at for with and or that this thing when i my me what how why does do can t s ' +
    'some something kinda kind like where which called name use make made my get gets really very so ' +
    'yang yg nya kok sih dong deh nih itu ini di ke dari dan atau pas kalo kalau ada apa gimana kenapa kayak kaya gitu buat biar aja lagi bisa mau dong apanya namanya si ya udah abis').split(' '));

  /* Common Indonesian interface words, so terms without Indonesian search words can still be reached. */
  const ID_EN = {
    animasi: 'animation', gerak: 'motion', gerakan: 'motion', tombol: 'button', layar: 'screen', halaman: 'page', gambar: 'image',
    warna: 'color', huruf: 'letter', tulisan: 'text', teks: 'text', jarak: 'space', garis: 'line', kotak: 'box', bulat: 'round',
    bayangan: 'shadow', geser: 'swipe', tarik: 'drag', tekan: 'press', pencet: 'press', klik: 'click', gulir: 'scroll',
    muncul: 'appears', hilang: 'disappear', ilang: 'disappear', pindah: 'move', cepat: 'fast', cepet: 'fast', lambat: 'slow', lemot: 'slow',
    tunggu: 'wait', nunggu: 'wait', muat: 'loading', kosong: 'empty', pesan: 'message', salah: 'error', gagal: 'error',
    bawah: 'bottom', atas: 'top', kiri: 'left', kanan: 'right', tengah: 'center', samping: 'side', miring: 'slant', tebal: 'bold',
    tipis: 'thin', gelap: 'dark', terang: 'light', kontras: 'contrast', pilihan: 'option', pilih: 'select', daftar: 'list',
    tabel: 'table', grafik: 'chart', cari: 'search', isi: 'content', ketik: 'typing', tutup: 'close', buka: 'open', gede: 'large',
    besar: 'large', kecil: 'small', rapi: 'aligned', sejajar: 'aligned', mata: 'eye', baca: 'read', kebaca: 'legible', jari: 'finger',
    getar: 'vibration', suara: 'sound', ikon: 'icon', melayang: 'floating', nempel: 'sticky', putar: 'rotate', muter: 'spinning',
    kedip: 'blinking', pudar: 'fade', burem: 'blur', blur: 'blur', berurutan: 'sequence', gantian: 'stagger', bohong: 'deceptive', jebakan: 'trick'
  };

  const words = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]+/g) || [];

  /* A word and its bare forms: "mantulnya" also counts as "mantul", "bounces" as "bounce". */
  function forms(w) {
    const out = [w];
    for (const suffix of ['nya', 'in', 'an', 'kan', 'ing', 'y', 'es', 's', 'ed', 'd']) {
      if (w.endsWith(suffix) && w.length - suffix.length >= 4) out.push(w.slice(0, -suffix.length));
    }
    const m = w.match(/^(?:ke|di|ber|ter|meng|men|mem|me)([a-z]{4,})$/);
    if (m) out.push(m[1]);
    return out;
  }

  const FIELDS = [['name', 5], ['say', 3], ['meaning', 1.5], ['place', 0.7]];

  function create(entries) {
    const docs = entries.map(e => {
      const text = {
        name: [e.term, ...(e.aliases || [])].join(' '),
        say: [...(e.en || []), ...(e.id_words || [])].join(' '),
        meaning: e.meaning, place: e.category + ' ' + e.subcategory
      };
      const map = new Map();
      for (const [f, weight] of FIELDS) for (const w of words(text[f])) for (const v of forms(w)) {
        const score = weight * (v === w ? 1 : 0.9);
        if (!(map.get(v) >= score)) map.set(v, score);
      }
      return { e, map, names: [e.term, ...(e.aliases || [])].map(n => words(n).join(' ')), phrases: [...(e.en || []), ...(e.id_words || [])].map(p => words(p).join(' ')) };
    });
    const vocab = new Set(docs.flatMap(d => [...d.map.keys()]));

    /* One letter off, for words of five letters or more. */
    function near(a, b) {
      if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
      let i = 0; while (i < a.length && a[i] === b[i]) i++;
      return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
    }

    return function search(query, limit = 12) {
      const all = words(query), seen = new Set();
      let list = all.filter(w => !STOP.has(w));
      if (!list.length) list = all;
      const tokens = list.filter(w => !seen.has(w) && seen.add(w)).map(w => {
        const alts = new Map(forms(w).map((f, i) => [f, i ? 0.9 : 1]));
        for (const f of forms(w)) if (ID_EN[f] && !alts.has(ID_EN[f])) for (const g of forms(ID_EN[f])) alts.set(g, 0.7);
        if (![...alts.keys()].some(k => vocab.has(k))) {
          for (const v of vocab) if ((w.length >= 3 && v.startsWith(w)) || (w.length >= 5 && near(w, v))) alts.set(v, 0.6);
        }
        const df = docs.filter(d => [...alts.keys()].some(k => d.map.has(k))).length;
        return { w, alts, idf: df ? Math.log(1 + docs.length / df) : Math.log(1 + docs.length) };
      });
      if (!tokens.length) return [];
      const total = tokens.reduce((n, t) => n + t.idf, 0), q = all.join(' ');
      return docs.map(d => {
        let score = 0, covered = 0; const hits = [];
        for (const t of tokens) {
          let best = 0;
          for (const [k, a] of t.alts) if (d.map.has(k)) best = Math.max(best, d.map.get(k) * a);
          if (best) { score += best * t.idf; covered += t.idf; hits.push(t.w); }
        }
        const coverage = covered / total;
        score *= 0.4 + 0.6 * coverage;
        if (d.names.includes(q)) score += 60;
        else if (d.phrases.includes(q)) score += 30;
        return { entry: d.e, score, coverage, hits };
      }).filter(r => r.score > 0).sort((a, b) => b.score - a.score || a.entry.term.localeCompare(b.entry.term)).slice(0, limit);
    };
  }
  return { create, words };
});
