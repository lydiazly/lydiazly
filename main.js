// The portfolio's one piece of script: demos play while on screen. No build step and no dependencies.
{
const zh = document.documentElement.lang.startsWith('zh');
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
      b.innerHTML = `<svg viewBox="0 0 18 18" aria-hidden="true">${ICON[k]}</svg>`; b.setAttribute('aria-label', k === 'play' ? (zh ? '播放演示' : 'Play the demo') : (zh ? '暂停演示' : 'Pause the demo'));
    };
    b.addEventListener('click', () => { if (v.paused) { delete v.dataset.off; v.play().catch(() => {}); } else { v.dataset.off = 1; v.pause(); } });
    v.addEventListener('play', draw); v.addEventListener('pause', draw);
    if (calm) v.dataset.off = 1;
    v.after(b); draw(); seen.observe(v);
  }
}
}
