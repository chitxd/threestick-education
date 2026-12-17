/* ==========================================================================
   components/modal.js — Hộp thoại dùng chung & hộp xác nhận
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const stack = [];
  let counter = 0;

  /**
   * Mở modal.
   * @param {{title:string, body:string, size?:'sm'|'md'|'lg', onMount?:Function, onClose?:Function}} opts
   * @returns {{el:HTMLElement, close:Function}}
   */
  function open({ title, body, size = 'md', onMount, onClose }) {
    const root = document.getElementById('modal-root');
    const titleId = `modal-title-${++counter}`;
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal modal--${size}" role="dialog" aria-modal="true" aria-labelledby="${titleId}">
        <header class="modal__header">
          <h2 class="modal__title" id="${titleId}">${FC.utils.escapeHtml(title)}</h2>
          <button type="button" class="icon-btn" data-modal-close aria-label="Đóng"><i data-lucide="x"></i></button>
        </header>
        <div class="modal__body">${body}</div>
      </div>`;
    root.appendChild(backdrop);
    document.body.style.overflow = 'hidden';

    const previouslyFocused = document.activeElement;
    let closed = false;

    const api = { el: backdrop.querySelector('.modal'), close };

    function close() {
      if (closed) return;
      closed = true;
      stack.splice(stack.indexOf(api), 1);
      backdrop.classList.add('is-leaving');
      setTimeout(() => backdrop.remove(), 200);
      if (!stack.length) document.body.style.overflow = '';
      if (onClose) onClose();
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') previouslyFocused.focus();
    }

    stack.push(api);

    backdrop.addEventListener('mousedown', (e) => {
      if (e.target === backdrop) close();
    });
    backdrop.querySelectorAll('[data-modal-close]').forEach((btn) => btn.addEventListener('click', close));

    FC.utils.renderIcons();
    if (onMount) onMount(api.el, close);

    requestAnimationFrame(() => {
      const target = api.el.querySelector('[autofocus]') || api.el.querySelector('input, textarea, select');
      if (target) target.focus();
    });

    return api;
  }

  // Esc đóng modal trên cùng
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && stack.length) {
      e.preventDefault();
      stack[stack.length - 1].close();
    }
  });

  const isOpen = () => stack.length > 0;

  /** Hộp xác nhận, trả về Promise<boolean> */
  function confirm({ title = 'Xác nhận', message, confirmText = 'Xác nhận', cancelText = 'Huỷ', danger = false }) {
    return new Promise((resolve) => {
      let result = false;
      open({
        title,
        size: 'sm',
        body: `
          <p class="modal__text">${FC.utils.escapeHtml(message)}</p>
          <div class="modal__actions">
            <button type="button" class="btn btn--ghost" data-modal-close>${cancelText}</button>
            <button type="button" class="btn ${danger ? 'btn--danger' : 'btn--primary'}" data-confirm autofocus>${confirmText}</button>
          </div>`,
        onMount(el, close) {
          el.querySelector('[data-confirm]').addEventListener('click', () => {
            result = true;
            close();
          });
        },
        onClose: () => resolve(result),
      });
    });
  }

  FC.modal = { open, confirm, isOpen };
})(window.FC);
