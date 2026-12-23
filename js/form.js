/* ============================================================
   form.js — модалки (контакты, отзыв, PDF, политика)
   ============================================================ */

MM.register('form', function (MM) {
  'use strict';

  let lastFocused = null;

  /* ---------- открытие / закрытие ---------- */
  function open(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (MM.lenis) MM.lenis.stop();
    const focusable = modal.querySelector('input, textarea, button:not(.modal-close), a');
    if (focusable) setTimeout(() => focusable.focus(), 80);
  }

  function close(modal) {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (MM.lenis) MM.lenis.start();
    const iframe = modal.querySelector('iframe');
    if (iframe) iframe.src = '';
    if (lastFocused) lastFocused.focus();
  }

  function closeAll() { MM.qsa('.modal').forEach(m => { if (!m.hidden) close(m); }); }

  /* ---------- триггеры ---------- */
  document.addEventListener('click', (e) => {
    /* контакты */
    const formBtn = e.target.closest('.js-open-form');
    if (formBtn) {
      open('modal-form');
      return;
    }

    /* полный текст отзыва */
    const voiceBtn = e.target.closest('.js-open-voice');
    if (voiceBtn) {
      const src = document.getElementById(voiceBtn.dataset.voice);
      const body = MM.qs('#modal-voice-body');
      if (src && body) body.innerHTML = src.innerHTML;
      open('modal-voice');
      return;
    }

    /* PDF-лайтбокс */
    const docBtn = e.target.closest('.js-open-doc');
    if (docBtn) {
      const url = docBtn.dataset.doc;
      // на мобильных inline-PDF ненадёжен — открываем в новой вкладке
      if (MM.isMobile) { window.open(url, '_blank', 'noopener'); return; }
      const frame = MM.qs('#doc-iframe');
      const link = MM.qs('#doc-link');
      if (frame) frame.src = url;
      if (link) link.href = url;
      const docTitle = MM.qs('#doc-title');
      if (docTitle && docBtn.dataset.docTitle) docTitle.textContent = docBtn.dataset.docTitle;
      open('modal-doc');
      return;
    }

    /* политика конфиденциальности */
    if (e.target.closest('.js-open-privacy')) {
      e.preventDefault();
      open('modal-privacy');
      return;
    }

    /* закрытие */
    if (e.target.closest('[data-close]')) close(e.target.closest('.modal'));
  });

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });
});
