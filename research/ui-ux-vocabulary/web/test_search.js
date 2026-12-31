// node web/test_search.js: does the search find the right term for vague hints?
const S = require('./src/search.js'), search = S.create(require('./dist/index.json'));
const cases = [
  ['animasinya mantul-mantul', 'spring-animation'], ['use an animation where it kinda bounces up and down', 'spring-animation bounce-easing'],
  ['gerakannya kaku banget', 'spring-animation'], ['panel that slides up from the bottom', 'bottom-sheet'], ['menu yang nongol dari bawah', 'bottom-sheet'],
  ['kok fokus keyboardnya gak keliatan', 'focus-indicator'], ['blue outline when I press tab', 'focus-indicator'], ['focus ring', 'focus-indicator'],
  ['small message that disappears by itself', 'toast'], ['grey boxes while loading', 'skeleton-screen'], ['toast', 'toast'], ['modal', 'modal-dialog'],
  ['sprng animation', 'spring-animation'], ['ball drops and rebounds', 'bounce-easing'], ['goes past the target then comes back', 'overshoot'], ['tombol', ''], ['zzzqqq', null]];
let bad = 0;
for (const [q, want] of cases) {
  const r = search(q, 4), top = r[0]?.entry.id, ok = want === null ? !r.length : want === '' ? r.length > 0 : want.split(' ').includes(top);
  if (!ok) bad++;
  console.log(ok ? 'ok  ' : 'MISS', q, '->', r.map(x => `${x.entry.id} ${x.score.toFixed(0)}/${x.coverage.toFixed(2)}`).join(', '));
}
console.log(cases.length - bad, 'of', cases.length); process.exitCode = bad ? 1 : 0;
