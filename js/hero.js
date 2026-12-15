/* ============================================================
   hero.js — manifest-typing (Typed.js) + параллакс портрета
   ============================================================ */

MM.register('hero', function (MM) {
  'use strict';

  const LINES = [
    { el: '#typed-1', text: 'НЕ ТРЕКИНГ.' },
    { el: '#typed-2', text: 'НЕ КОНСАЛТИНГ.' },
    { el: '#typed-3', text: 'НЕ КОУЧИНГ.' },
    { el: '#typed-4', text: 'МЕНТОРИНГ.' }
  ];

  /* ---------- 1. Печать манифеста ---------- */
  const nodes = LINES.map(l => MM.qs(l.el));
  if (nodes.every(Boolean)) {
    if (MM.reduced || typeof Typed === 'undefined') {
      // без motion — просто выводим текст
      LINES.forEach((l, i) => { nodes[i].textContent = l.text; });
    } else {
      typeLine(0);
    }
  }

  function typeLine(i) {
    if (i >= LINES.length) return;
    new Typed(LINES[i].el, {
      strings: [LINES[i].text],
      typeSpeed: i === LINES.length - 1 ? 62 : 42,
      showCursor: true,
      cursorChar: '_',
      contentType: 'null',
      onComplete(self) {
        // курсор остаётся только на последней строке
        if (i < LINES.length - 1 && self.cursor) self.cursor.style.display = 'none';
        setTimeout(() => typeLine(i + 1), 300);
      }
    });
  }

  /* ---------- 2. Параллакс (desktop + tablet, не mobile) ---------- */
  const layers = MM.qsa('[data-parallax]');
  if (!layers.length || MM.reduced || MM.isMobile) return;

  if (window.gsap && window.ScrollTrigger) {
    layers.forEach((wrap) => {
      const img = wrap.querySelector('img');
      if (!img) return;
      const depth = parseFloat(wrap.dataset.parallax || '0.1');
      gsap.fromTo(img,
        { yPercent: -depth * 100 },
        {
          yPercent: depth * 100,
          ease: 'none',
          scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: true }
        }
      );
    });
  } else {
    // fallback без GSAP
    const update = () => {
      layers.forEach((wrap) => {
        const img = wrap.querySelector('img');
        if (!img) return;
        const depth = parseFloat(wrap.dataset.parallax || '0.1');
        const r = wrap.getBoundingClientRect();
        const p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        img.style.translate = '0 ' + (p * depth * 100) + 'px';
      });
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }
});
