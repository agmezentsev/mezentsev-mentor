/* ============================================================
   venn.js — диаграмма Венна: hover/focus-тултипы,
   подсветка точки пересечения. На мобильных не работает
   (SVG скрыт, показан вертикальный список).
   ============================================================ */

MM.register('venn', function (MM) {
  'use strict';

  const wrap = MM.qs('#venn-wrap');
  const svg = MM.qs('#venn');
  const tip = MM.qs('#venn-tooltip');
  if (!wrap || !svg || !tip) return;

  const DATA = {
    consult: { title: 'КОНСАЛТИНГ', plus: '+ Даёт готовое решение', minus: '− Фаундер не выходит на новый уровень управленческого мышления' },
    track:   { title: 'ТРЕКИНГ',    plus: '+ Систематизирует, ставит метрики', minus: '− Работает поверх мышления владельца бизнеса' },
    coach:   { title: 'КОУЧИНГ',    plus: '+ Меняет сознание, задаёт вопросы', minus: '− Не берётся за бизнес-процессы' },
    core:    { title: '● МЕНТОРИНГ', plus: 'Решение + система + сознание.', minus: 'Одновременно.' }
  };

  const tTitle = tip.querySelector('.vt-title');
  const tPlus = tip.querySelector('.vt-plus');
  const tMinus = tip.querySelector('.vt-minus');

  function show(key, el) {
    const d = DATA[key];
    if (!d) return;
    tTitle.textContent = d.title;
    tPlus.textContent = d.plus;
    tMinus.textContent = d.minus;
    tTitle.style.color = key === 'core' ? '#E8B93B' : '#EDE7DD';

    const wr = wrap.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    const x = er.left - wr.left + er.width / 2;
    const y = er.top - wr.top + (key === 'core' ? 0 : er.height * 0.28);
    tip.style.left = Math.max(150, Math.min(wr.width - 150, x)) + 'px';
    tip.style.top = Math.max(90, y) + 'px';
    tip.classList.add('is-visible');
  }

  function hide() { tip.classList.remove('is-visible'); }

  MM.qsa('.venn-circle', svg).forEach((g) => {
    const key = g.dataset.key;
    const enter = () => { g.classList.add('is-active'); show(key, g); };
    const leave = () => { g.classList.remove('is-active'); hide(); };
    g.addEventListener('mouseenter', enter);
    g.addEventListener('mouseleave', leave);
    g.addEventListener('focus', enter);
    g.addEventListener('blur', leave);
    g.addEventListener('click', enter);
  });

  const core = MM.qs('#venn-core');
  if (core) {
    const enter = () => { core.classList.add('is-active'); show('core', core); };
    const leave = () => { core.classList.remove('is-active'); hide(); };
    core.addEventListener('mouseenter', enter);
    core.addEventListener('mouseleave', leave);
    core.addEventListener('focus', enter);
    core.addEventListener('blur', leave);
    core.addEventListener('click', enter);
  }

  /* Плавный въезд кругов */
  if (!MM.reduced && window.gsap && window.ScrollTrigger) {
    gsap.from(MM.qsa('.venn-circle', svg), {
      opacity: 0, scale: 0.86, transformOrigin: '50% 50%',
      duration: 0.9, ease: 'power3.out', stagger: 0.12,
      scrollTrigger: { trigger: wrap, start: 'top 80%', once: true }
    });
    gsap.from(core, {
      opacity: 0, duration: 0.8, delay: 0.5, ease: 'power2.out',
      scrollTrigger: { trigger: wrap, start: 'top 80%', once: true }
    });
  }
});
