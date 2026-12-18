/* Shared site behavior: theme, motion, mobile nav sheet, scroll reveal,
   scrub-stage tracker. Kept dependency-free and small. */
(() => {
  const root = document.documentElement;

  /* ---------- theme ---------- */
  const themeBtns = document.querySelectorAll('[data-theme-toggle]');
  function applyTheme(v) {
    root.dataset.theme = v;
    themeBtns.forEach(b => b.setAttribute('aria-label', v === 'light' ? 'Switch to dark appearance' : 'Switch to light appearance'));
    try { localStorage.setItem('hm-theme', v); } catch (e) {}
  }
  try { applyTheme(localStorage.getItem('hm-theme') === 'light' ? 'light' : 'dark'); } catch (e) { applyTheme('dark'); }
  themeBtns.forEach(b => b.addEventListener('click', () => applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light')));

  /* ---------- motion ---------- */
  const motionBtns = document.querySelectorAll('[data-motion-toggle]');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let motionOff = media.matches;
  try { motionOff = motionOff || localStorage.getItem('hm-motion') === 'off'; } catch (e) {}
  function setMotion(v) {
    motionOff = v;
    root.classList.toggle('motion-off', v);
    root.classList.toggle('motion-on', !v);
    motionBtns.forEach(b => { b.setAttribute('aria-pressed', String(v)); b.textContent = v ? 'Motion off' : 'Motion on'; });
  }
  setMotion(motionOff);
  motionBtns.forEach(b => b.addEventListener('click', () => {
    setMotion(!motionOff);
    try { localStorage.setItem('hm-motion', motionOff ? 'off' : 'on'); } catch (e) {}
  }));
  media.addEventListener('change', e => { if (e.matches) setMotion(true); });

  /* ---------- mobile nav sheet ---------- */
  const burger = document.querySelector('[data-nav-open]');
  const sheet = document.querySelector('[data-nav-sheet]');
  const closeBtn = document.querySelector('[data-nav-close]');
  function openSheet() { if (sheet) { sheet.classList.add('open'); document.body.style.overflow = 'hidden'; } }
  function closeSheet() { if (sheet) { sheet.classList.remove('open'); document.body.style.overflow = ''; } }
  burger && burger.addEventListener('click', openSheet);
  closeBtn && closeBtn.addEventListener('click', closeSheet);
  sheet && sheet.querySelectorAll('a').forEach(a => a.addEventListener('click', closeSheet));

  /* ---------- scroll reveal ---------- */
  const revealEls = [...document.querySelectorAll('.reveal-init')];
  if ('IntersectionObserver' in window && revealEls.length) {
    const obs = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (!motionOff) entry.target.classList.add('reveal');
        entry.target.classList.remove('reveal-init');
        obs.unobserve(entry.target);
      }
    }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => obs.observe(el));
  } else {
    revealEls.forEach(el => el.classList.remove('reveal-init'));
  }

  /* ---------- scrub-stage tracker (frontline estimating demo) ---------- */
  const steps = [...document.querySelectorAll('.scrub-step')];
  const controls = [...document.querySelectorAll('[data-stage]')];
  if (steps.length) {
    let current = -1;
    function stage(i) {
      if (i === current || !steps[i]) return;
      current = i;
      steps.forEach((s, n) => s.classList.toggle('active', n === i));
      controls.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
      const titleEl = document.getElementById('stage-title');
      const copyEl = document.getElementById('stage-copy');
      const labelEl = document.getElementById('stage-label');
      const fillEl = document.getElementById('stage-fill');
      const countEl = document.getElementById('stage-count');
      if (titleEl) titleEl.textContent = steps[i].dataset.title;
      if (copyEl) copyEl.textContent = steps[i].dataset.copy;
      if (labelEl) labelEl.textContent = steps[i].dataset.label;
      if (fillEl) fillEl.style.width = ((i + 1) / steps.length * 100) + '%';
      if (countEl) countEl.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(steps.length).padStart(2, '0');
    }
    let queued = false;
    function frame() {
      queued = false;
      if (innerWidth <= 800) return;
      let best = -1, dist = Infinity;
      steps.forEach((s, i) => {
        const d = Math.abs(s.getBoundingClientRect().top - innerHeight * .38);
        if (d < dist) { best = i; dist = d; }
      });
      if (best >= 0) stage(best);
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    controls.forEach((b, i) => b.addEventListener('click', () => {
      stage(i);
      if (innerWidth > 800) steps[i].scrollIntoView({ behavior: motionOff ? 'instant' : 'smooth', block: 'center' });
    }));
    stage(0);
    queue();
  }

  /* ---------- subtle hero icon drift on pointer (desktop only) ---------- */
  document.querySelectorAll('.scene:not(.rs-scene)').forEach(s => {
    s.addEventListener('pointermove', e => {
      if (motionOff || e.pointerType !== 'mouse') return;
      const b = s.getBoundingClientRect();
      const ry = ((e.clientX - b.left) / b.width - .5) * 6;
      const rx = (.5 - (e.clientY - b.top) / b.height) * 4;
      const float = s.querySelector('.float');
      if (float) float.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    s.addEventListener('pointerleave', () => {
      const float = s.querySelector('.float');
      if (float) float.style.transform = '';
    });
  });
})();

/* Chart tooltips: one per chart card, driven by hover and keyboard focus */
document.querySelectorAll('.chartcard').forEach(function(card){
  var tip=document.createElement('div'); tip.className='charttip'; tip.setAttribute('aria-hidden','true'); card.appendChild(tip);
  function show(g){ var r=g.querySelector('path').getBoundingClientRect(), c=card.getBoundingClientRect();
    tip.textContent=g.dataset.tip; tip.style.left=(r.left+r.width/2-c.left)+'px'; tip.style.top=(r.top-c.top)+'px'; tip.classList.add('on'); }
  function hide(){ tip.classList.remove('on'); }
  card.querySelectorAll('.bar').forEach(function(g){
    g.addEventListener('mouseenter',function(){show(g)}); g.addEventListener('focus',function(){show(g)});
    g.addEventListener('mouseleave',hide); g.addEventListener('blur',hide);
  });
});
