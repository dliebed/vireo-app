// Reveals each [data-r] element once a real part of it is on screen: 30% of it, or 180 px for tall ones.
// IntersectionObserver sees the browser window even when the page sits inside a frame (a preview, an embed),
// where scroll-tied CSS would read everything as already in view. The starting states live in home.css,
// only under prefers-reduced-motion: no-preference, so with motion off this changes nothing.
{
  const els = document.querySelectorAll('[data-r]');
  const show = el => el.classList.add('in');
  if (!('IntersectionObserver' in window)) {
    els.forEach(show);
  } else {
    const steps = Array.from({ length: 21 }, (_, i) => i / 20);
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        if (e.intersectionRect.height < Math.min(e.boundingClientRect.height * 0.3, 180)) continue;
        show(e.target);
        io.unobserve(e.target);
      }
    }, { threshold: steps });
    els.forEach(el => io.observe(el));
  }
}
