/* ============================================================
   main.js — ядро: namespace, регистрация модулей, Lenis, header,
   reveal-обсерверы, cursor-follower
   ============================================================ */

window.MM = (function () {
  'use strict';

  const modules = [];

  const api = {
    /* --- флаги окружения --- */
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    get isMobile() { return window.innerWidth < 768; },
    get isTablet() { return window.innerWidth >= 768 && window.innerWidth < 1024; },
    get isDesktop() { return window.innerWidth >= 1024; },
    lenis: null,

    /* --- регистрация модуля --- */
    register(name, fn) { modules.push({ name, fn }); },

    /* --- утилиты --- */
    qs(sel, root) { return (root || document).querySelector(sel); },
    qsa(sel, root) { return Array.from((root || document).querySelectorAll(sel)); },

    /** IntersectionObserver-хелпер: добавляет класс один раз */
    onEnter(elements, cb, options) {
      const opts = Object.assign({ threshold: 0.2, rootMargin: '0px 0px -10% 0px' }, options || {});
      if (!('IntersectionObserver' in window)) { elements.forEach(el => cb(el)); return; }
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { cb(e.target); io.unobserve(e.target); }
        });
      }, opts);
      elements.forEach(el => io.observe(el));
      return io;
    },

    /* --- запуск --- */
    boot() {
      initLenis();
      initHeader();
      initReveals();
      initCursor();
      initAnchors();
      initBackToTop();

      modules.forEach(({ name, fn }) => {
        try { fn(api); } catch (err) { console.warn('[MM] модуль «' + name + '» упал:', err); }
      });

      if (window.ScrollTrigger) ScrollTrigger.refresh();
      document.documentElement.classList.add('mm-ready');
    }
  };

  /* ---------- Скролл: нативный, без Lenis ---------- */
  // Отключили Lenis для равномерного скролла — браузер сам управляет темпом.
  // ScrollTrigger работает на нативном скролле без доп. настроек.
  function initLenis() {
    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }
  }

  /* ---------- Header: sticky + автоскрытие ---------- */
  function initHeader() {
    const header = api.qs('#site-header');
    if (!header) return;
    let last = window.scrollY;

    const update = () => {
      const y = window.scrollY;
      header.classList.toggle('is-stuck', y > 40);
      header.classList.toggle('is-hidden', y > 400 && y > last + 4);
      last = y;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* ---------- reveal / reveal-row ---------- */
  function initReveals() {
    // элементы с data-anim="gsap" анимируются в sections.js через ScrollTrigger
    const gsapMode = !!(window.gsap && window.ScrollTrigger) && !api.reduced;
    const sel = gsapMode
      ? '.reveal:not([data-anim="gsap"]), .reveal-row:not([data-anim="gsap"])'
      : '.reveal, .reveal-row';
    const els = api.qsa(sel);
    if (api.reduced) { els.forEach(el => el.classList.add('is-in')); return; }

    // группируем reveal-row по родителю, чтобы дать каскадную задержку
    const rowIndex = new Map();
    els.forEach((el) => {
      if (!el.classList.contains('reveal-row')) return;
      const key = el.parentElement;
      const n = (rowIndex.get(key) || 0);
      rowIndex.set(key, n + 1);
      el.style.transitionDelay = (n * 0.12) + 's';
    });

    api.onEnter(els, (el) => {
      el.classList.add('is-in');
      const num = el.querySelector('.fact-num');
      if (num) setTimeout(() => num.classList.add('is-pulsed'), 500);
    });

    /* «Результат» — построчно, СТАЛО с задержкой 200ms (см. motion.css) */
    api.onEnter(api.qsa('.ba-row'), (el) => el.classList.add('is-in'), { threshold: 0.5 });

    /* hero-подтекст */
    const sub = api.qs('#hero-sub');
    if (sub) setTimeout(() => sub.classList.add('is-in'), 1900);

    /* цены */
    api.onEnter(api.qsa('#prices'), (el) => el.classList.add('is-in'), { threshold: 0.4 });

    /* финальный манифест + пульс кнопки */
    api.onEnter(api.qsa('#final-manifest'), (el) => {
      el.classList.add('is-in');
      const cta = api.qs('#final-cta');
      if (cta) setTimeout(() => cta.classList.add('is-pulsed'), 1100);
    }, { threshold: 0.4 });

    /* SVG-линия «Как»: stroke-dashoffset вручную (бесплатная замена DrawSVGPlugin) */
    initHowLine();
  }

  function initHowLine() {
    const strandA = api.qs('#how-strand-a'); // основная, жёлтая
    const strandB = api.qs('#how-strand-b'); // вторая, с отставанием
    const wrap = api.qs('.how-wrap');
    if (!strandA || !strandB || !wrap) return;

    const lenA = strandA.getTotalLength();
    const lenB = strandB.getTotalLength();
    strandA.style.strokeDasharray = lenA;
    strandB.style.strokeDasharray = lenB;

    if (api.reduced || api.isMobile) {
      strandA.style.strokeDashoffset = 0;
      strandB.style.strokeDashoffset = 0;
      return;
    }
    strandA.style.strokeDashoffset = lenA;
    strandB.style.strokeDashoffset = lenB;

    let active = false;
    let progress = 0;   // истинный прогресс — ведёт жёлтая нить
    let bProgress = 0;  // прогресс серой нити — плавно догоняет progress
    let lastY = window.scrollY;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { active = e.isIntersecting; });
    }, { threshold: 0 });
    io.observe(wrap);

    function draw() {
      const y = window.scrollY;
      const goingDown = y > lastY;
      lastY = y;

      const r = wrap.getBoundingClientRect();
      const vh = window.innerHeight;
      // прогресс: 0 когда верх блока показался у низа экрана, 1 — чуть раньше, чем было (быстрее рисуется)
      const total = r.height + vh * 0.42;
      const passed = vh - r.top;
      const posP = Math.max(0, Math.min(1, passed / total));

      if (goingDown) {
        // рисуем по мере спуска
        progress = Math.max(progress, posP);
      } else if (posP <= 0) {
        // секцию полностью пролистали вверх — сброс, чтобы при следующем спуске нарисовалась заново
        progress = 0;
      }
      // при скролле вверх внутри секции progress не трогаем — ДНК остаётся зафиксированной
      strandA.style.strokeDashoffset = lenA * (1 - progress);
    }

    // серая нить плавно догоняет жёлтую — небольшое отставание в движении
    function tick() {
      bProgress += (progress - bProgress) * 0.02;
      if (Math.abs(progress - bProgress) < 0.0008) bProgress = progress;
      strandB.style.strokeDashoffset = lenB * (1 - bProgress);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    window.addEventListener('scroll', () => { if (active) draw(); }, { passive: true });
    window.addEventListener('resize', draw);
    draw();
  }

  /* ---------- cursor-follower (только desktop, без touch) ---------- */
  function initCursor() {
    const dot = api.qs('#cursor');
    if (!dot) return;
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (api.reduced || !fine || !api.isDesktop) { dot.remove(); return; }

    let x = 0, y = 0, cx = 0, cy = 0, on = false;

    window.addEventListener('mousemove', (e) => {
      x = e.clientX; y = e.clientY;
      if (!on) { on = true; dot.classList.add('is-on'); cx = x; cy = y; }
    });

    const tick = () => {
      cx += (x - cx) * 0.18;
      cy += (y - cy) * 0.18;
      dot.style.translate = cx + 'px ' + cy + 'px';
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    const hoverables = 'a, button, summary, .venn-circle, .when-item, .when-card, .logos img';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverables)) dot.classList.add('is-big');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverables)) dot.classList.remove('is-big');
    });
  }

  /* ---------- Кнопка «наверх» ---------- */
  function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    // Показываем кнопку после одного экрана скролла
    btn.hidden = false;
    const threshold = () => window.innerHeight * 0.9;

    const update = () => {
      const shown = window.scrollY > threshold();
      btn.classList.toggle('is-visible', shown);
    };

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: api.reduced ? 'auto' : 'smooth' });
    });
  }

  /* ---------- якорные ссылки — нативный smooth-scroll с отступом под стики-шапку ---------- */
  function initAnchors() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href');
      if (id === '#' || id === '#privacy') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: y, behavior: api.reduced ? 'auto' : 'smooth' });
    });
  }

  return api;
})();
