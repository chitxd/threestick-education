/* ==========================================================================
   views/achievements.js — Màn hình Thành tựu & Huy hiệu (Gamification)
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, renderIcons } = FC.utils;

  function mount(root) {
    let filter = 'all';

    function render() {
      const items = FC.store.getAchievements();
      const unlocked = items.filter((a) => a.unlocked);
      const totalBonusXp = unlocked.reduce((s, a) => s + a.xp, 0);
      const overallPct = items.length ? Math.round((unlocked.length / items.length) * 100) : 0;

      const list = items.filter((a) => {
        if (filter === 'unlocked') return a.unlocked;
        if (filter === 'locked') return !a.unlocked;
        return true;
      });

      document.title = 'Thành tựu — ThreeStick Education';

      root.innerHTML = `
        <section class="page">
          <div class="ach-hero">
            <div>
              <span class="hero-banner__badge">✦ HUY HIỆU HỌC TẬP</span>
              <h1 class="page-title" style="color:#FFFFFF;margin-top:8px">Thành tựu của bạn</h1>
              <p class="hero-banner__desc" style="margin-top:6px">
                Đã mở khóa <strong>${unlocked.length}/${items.length}</strong> huy hiệu · Tổng thưởng <strong>+${totalBonusXp} XP</strong>
              </p>
            </div>
            <div class="ach-hero__progress">
              <div class="study__progress-head" style="color:#FFFFFF">
                <span>Tiến độ sưu tầm</span>
                <strong>${overallPct}%</strong>
              </div>
              <div class="progress progress--lg progress--success">
                <div class="progress__bar" style="width:${overallPct}%"></div>
              </div>
            </div>
          </div>

          <div class="toolbar">
            <div class="chips" role="tablist" aria-label="Lọc thành tựu">
              <button type="button" class="chip ${filter === 'all' ? 'is-active' : ''}" data-filter="all">Tất cả (${items.length})</button>
              <button type="button" class="chip ${filter === 'unlocked' ? 'is-active' : ''}" data-filter="unlocked">Đã mở khóa (${unlocked.length})</button>
              <button type="button" class="chip ${filter === 'locked' ? 'is-active' : ''}" data-filter="locked">Chưa mở (${items.length - unlocked.length})</button>
            </div>
          </div>

          <div class="ach-grid">
            ${list
              .map(
                (a) => `
              <article class="card ach-card ${a.unlocked ? 'is-unlocked' : 'is-locked'} ach-card--${a.tone}">
                <div class="ach-card__top">
                  <div class="ach-card__icon"><i data-lucide="${a.icon}"></i></div>
                  <span class="badge ${a.unlocked ? 'badge--success' : 'badge--muted'}">
                    ${a.unlocked ? 'Đã mở khóa' : `+${a.xp} XP`}
                  </span>
                </div>
                <h3 class="ach-card__title">${esc(a.title)}</h3>
                <p class="ach-card__desc">${esc(a.desc)}</p>
                <div class="progress ${a.unlocked ? 'progress--success' : ''}">
                  <div class="progress__bar" style="width:${a.percent}%"></div>
                </div>
                <div class="ach-card__foot">
                  <span>Tiến độ: ${a.current}/${a.target}</span>
                  <strong>${a.percent}%</strong>
                </div>
              </article>`
              )
              .join('')}
          </div>
        </section>`;
      renderIcons();
    }

    root.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      filter = btn.dataset.filter;
      render();
    });

    render();
    return {
      destroy() {
        document.title = 'ThreeStick Education — Học từ vựng tiếng Anh phong cách Minecraft';
      },
    };
  }

  FC.views = FC.views || {};
  FC.views.achievements = { mount };
})(window.FC);
