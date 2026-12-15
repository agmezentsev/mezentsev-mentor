/* ============================================================
   when-index.js — секция «Когда»: Swiper coverflow
   Desktop/tablet: coverflow — активная карточка по центру крупно,
   соседние уменьшены и сдвинуты по бокам. Листается свайпом,
   колесом мыши, клавиатурой или кликом по вкладке.
   Mobile: обычный слайдер (вкладки скрыты, CSS).
   ============================================================ */

MM.register('whenIndex', function (MM) {
  'use strict';

  const root = MM.qs('#when-swiper');
  const tabs = MM.qsa('.when-item');
  if (!root || typeof Swiper === 'undefined') return;

  const coverflow = !MM.isMobile && !MM.reduced;

  const swiper = new Swiper(root, {
    slidesPerView: 'auto',
    centeredSlides: true,
    spaceBetween: MM.isMobile ? 16 : 32,
    grabCursor: true,
    speed: MM.reduced ? 0 : 650,
    effect: coverflow ? 'coverflow' : 'slide',
    coverflowEffect: {
      rotate: 0,
      stretch: 0,
      depth: 240,
      modifier: 1.6,
      slideShadows: false
    },
    mousewheel: { forceToAxis: true, sensitivity: .7 },
    keyboard: { enabled: true },
    pagination: { el: '#when-pagination', clickable: true },
    a11y: {
      prevSlideMessage: 'Предыдущая ситуация',
      nextSlideMessage: 'Следующая ситуация'
    },
    on: {
      slideChange(sw) {
        tabs.forEach((el, i) => el.classList.toggle('is-active', i === sw.activeIndex));
      }
    }
  });

  tabs.forEach((btn, i) => btn.addEventListener('click', () => swiper.slideTo(i)));
});
