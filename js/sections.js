/* ============================================================
   sections.js — GSAP ScrollTrigger: секция «Кто», логотипы,
   подзаголовки «Истории», отзывы
   ============================================================ */

MM.register('sections', function (MM) {
  'use strict';

  const hasGsap = !!(window.gsap && window.ScrollTrigger);

  /* ---------- Секция 2 «КТО»: 4 строки fade + slide-in ---------- */
  const facts = MM.qsa('.fact[data-anim="gsap"]');

  if (!hasGsap || MM.reduced) {
    facts.forEach((el) => {
      el.classList.add('is-in');
      const num = el.querySelector('.fact-num');
      if (num) num.classList.add('is-pulsed');
    });
  } else {
    gsap.registerPlugin(ScrollTrigger);

    facts.forEach((el, i) => {
      const num = el.querySelector('.fact-num');
      gsap.set(el, { opacity: 0, y: 34 });
      gsap.to(el, {
        opacity: 1, y: 0,
        duration: 0.85, ease: 'power3.out', delay: i * 0.06,
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        onComplete() { if (num) num.classList.add('is-pulsed'); }
      });
    });

    /* Логотипы «Признание» — лёгкий stagger */
    const logos = MM.qsa('.logos img');
    if (logos.length) {
      gsap.from(logos, {
        opacity: 0, y: 18, duration: 0.6, ease: 'power2.out', stagger: 0.08,
        scrollTrigger: { trigger: '.logos', start: 'top 88%', once: true }
      });
    }

    /* Подзаголовки «Истории» */
    const subs = MM.qsa('.story-sub');
    if (subs.length) {
      subs.forEach((el, i) => {
        gsap.from(el, {
          opacity: 0, y: 22, duration: 0.7, ease: 'power2.out', delay: i * 0.1,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
      });
    }
  }

  /* ---------- Отзывы: три блока последовательно (CSS-задержки) ---------- */
  const cards = MM.qsa('.voice-card');
  if (MM.reduced) cards.forEach(c => c.classList.add('is-in'));
  else MM.onEnter(cards, (el) => el.classList.add('is-in'), { threshold: 0.25 });

  /* ---------- Marquee: пауза при выходе из viewport (экономия CPU) ---------- */
  const track = MM.qs('.marquee-track');
  if (track && !MM.reduced && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      entries.forEach(e => { track.style.animationPlayState = e.isIntersecting ? 'running' : 'paused'; });
    }, { threshold: 0 }).observe(track);
  }
});
