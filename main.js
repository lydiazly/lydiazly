// The portfolio's few interactions. No build step and no dependencies.
{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- demos: play while on screen, with a pause button ----------
{
  const ICON = { pause: '<path d="M3 2h4v14H3zM11 2h4v14h-4z"/>', play: '<path d="M4 1.5v15L16.5 9z"/>' };
  const seen = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
    if (!isIntersecting) v.pause(); else if (!v.dataset.off) v.play().catch(() => {});
  }), { threshold: .35 });
  for (const v of document.querySelectorAll('video')) {
    const b = document.createElement('button'); b.type = 'button';
    const draw = () => {
      const k = v.paused ? 'play' : 'pause';
      b.innerHTML = `<svg viewBox="0 0 18 18" aria-hidden="true">${ICON[k]}</svg>`; b.setAttribute('aria-label', k === 'play' ? 'Play the demo' : 'Pause the demo');
    };
    b.addEventListener('click', () => { if (v.paused) { delete v.dataset.off; v.play().catch(() => {}); } else { v.dataset.off = 1; v.pause(); } });
    v.addEventListener('play', draw); v.addEventListener('pause', draw);
    if (calm) v.dataset.off = 1;
    v.after(b); draw(); seen.observe(v);
  }
}

// ---------- the shelf ----------
$('shelf').innerHTML = Array.from({ length: 7 }, (_, i) => `<img src="assets/shelf-${i}.webp" width="370" height="464" alt="" loading="lazy">`).join('');

// ---------- batching: visits wait in memory and leave together ----------
{
  const EVERY = 3000, num = n => n.toLocaleString('en-GB');
  let visits = 0, shown = 0, waiting = 0, writes = 0, t0 = 0;
  const tick = now => {
    shown = calm ? visits : Math.min(visits, shown + Math.max(1, Math.ceil((visits - shown) / 9)));
    $('visits').textContent = num(shown);
    const p = Math.min(1, (now - t0) / EVERY);
    $('fill').style.transform = `scaleX(${p})`;
    if (p < 1) { requestAnimationFrame(tick); return; }
    writes++; $('writes').textContent = num(writes); $('visits').textContent = num(shown = visits);
    $('state').textContent = `${num(waiting)} visits written in one batch`; waiting = 0; $('fill').style.transform = '';
  };
  $('send').addEventListener('click', () => {
    if (!waiting) { t0 = performance.now(); requestAnimationFrame(tick); }
    visits += 1000; waiting += 1000; $('state').textContent = `${num(waiting)} waiting in memory`;
  });
}

// ---------- one cover, four languages ----------
{
  const NAME = { en: 'English', 'zh-hans': 'Simplified Chinese', 'zh-hant': 'Traditional Chinese', ja: 'Japanese' }, cover = $('cover');
  let want = 'en';
  $('langs').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    want = b.dataset.l;
    for (const x of $('langs').children) x.setAttribute('aria-pressed', x === b);
    const im = new Image(); im.src = `assets/cover-${want}.webp`; const l = want;
    await im.decode().catch(() => {});
    if (l === want) { cover.src = im.src; cover.alt = `The book's cover in ${NAME[l]}`; }
  });
}
}
