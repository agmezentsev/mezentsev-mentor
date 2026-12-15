/* ============================================================
   testimonials.js — Swiper coverflow + модалка полного текста
   Desktop/tablet: coverflow. Mobile: обычный слайдер.
   ============================================================ */

MM.register('testimonials', function (MM) {
  'use strict';

  const root = MM.qs('#voices-swiper');
  if (!root || typeof Swiper === 'undefined') return;

  const coverflow = !MM.isMobile && !MM.reduced;

  const swiper = new Swiper(root, {
    slidesPerView: 'auto',
    centeredSlides: true,
    spaceBetween: MM.isMobile ? 16 : 40,
    grabCursor: true,
    speed: MM.reduced ? 0 : 650,
    effect: coverflow ? 'coverflow' : 'slide',
    coverflowEffect: {
      rotate: 6,
      stretch: 0,
      depth: 160,
      modifier: 1.4,
      slideShadows: false
    },
    keyboard: { enabled: true },
    pagination: { el: '#voices-pagination', clickable: true },
    navigation: { prevEl: '#voices-prev', nextEl: '#voices-next' },
    a11y: {
      prevSlideMessage: 'Предыдущий отзыв',
      nextSlideMessage: 'Следующий отзыв'
    }
  });

  // одна карточка — навигацию скрываем
  if (swiper.slides.length < 2) {
    const nav = MM.qs('.voices-nav');
    if (nav) nav.style.display = 'none';
    const pag = MM.qs('#voices-pagination');
    if (pag) pag.style.display = 'none';
  }
});
