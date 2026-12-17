/* ==========================================================================
   views/stats.js — Màn hình Thống kê chi tiết
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, renderIcons } = FC.utils;

  function statCard({ icon, label, value, sub, tone }) {
    return `
      <div class="card stat-card stat-card--${tone}">
        <div class="stat-card__icon"><i data-lucide="${icon}"></i></div>
        <div class="stat-card__body">
          <span class="stat-card__label">${label}</span>
          <strong class="stat-card__value">${value}</strong>
          <span class="stat-card__sub">${sub}</span>
        </div>
      </div>`;
  }

  function renderChart(days) {
    const total14 = days.reduce((s, d) => s + d.total, 0);
    const maxVal = Math.max(1, ...days.map((d) => d.total));

    if (!total14) {
      return `
        <div class="card activity-card">
          <div class="card__head">
            <div>
              <h2 class="card__title">Biểu đồ hoạt động 14 ngày</h2>
              <p class="card__sub">Theo dõi nhịp độ ôn tập hằng ngày</p>
            </div>
          </div>
          ${FC.ui.emptyState({
            icon: 'bar-chart-3',
            title: 'Chưa có hoạt động trong 14 ngày qua',
            text: 'Hãy mở một bộ từ vựng để bắt đầu ghi nhận dữ liệu thống kê.',
            actions: '<a class="btn btn--primary" href="#/study"><i data-lucide="play"></i>Học ngay</a>',
          })}
        </div>`;
    }

    return `
      <div class="card activity-card">
        <div class="card__head">
          <div>
            <h2 class="card__title">Biểu đồ hoạt động 14 ngày</h2>
            <p class="card__sub">Tổng cộng ${total14} lượt học & ôn tập</p>
          </div>
          <div class="activity-legend">
            <span><i class="legend-dot legend-dot--blue"></i>Lượt ôn tập</span>
            <span><i class="legend-dot legend-dot--green"></i>Đã thuộc mới</span>
          </div>
        </div>
        <div class="chart-14">
          ${days
            .map((d) => {
              const totalH = d.total ? Math.max(10, Math.round((d.total / maxVal) * 100)) : 6;
              const masterH = d.total ? Math.round((d.masteredToday / d.total) * 100) : 0;
              const tip = `${d.shortDate} (${d.label}): ${d.reviews} lượt ôn, ${d.masteredToday} từ thuộc mới`;
              return `
                <div class="chart-col ${d.isToday ? 'is-today' : ''}" data-tip="${esc(tip)}">
                  <div class="chart-col__track">
                    <div class="chart-col__bar ${d.total === 0 ? 'is-empty' : ''}" style="height:${totalH}%">
                      ${masterH > 0 ? `<span class="chart-col__mastered" style="height:${masterH}%"></span>` : ''}
                    </div>
                  </div>
                  <span class="chart-col__date">${d.isToday ? 'Nay' : d.shortDate.slice(0, 2)}</span>
                </div>`;
            })
            .join('')}
        </div>
      </div>`;
  }

  function mount(root) {
    document.title = 'Thống kê — ThreeStick Education';
    const decks = FC.store.getDecks();
    const g = FC.store.globalStats();
    const xp = FC.store.getXpStats();
    const rankInfo = FC.ranks?.getCurrentRank?.();
    const totalXp = rankInfo ? rankInfo.xp : xp.xp;
    const rankPct = rankInfo ? rankInfo.percent : Math.round((xp.xpInLevel / xp.xpPerLevel) * 100);
    const totalDays = FC.store.totalStudyDays();
    const days14 = FC.store.activityHistory(14);
    const learnedCount = g.mastered + g.learning;

    root.innerHTML = `
      <section class="page">
        <header class="page-head">
          <div>
            <span class="eyebrow">PHÂN TÍCH TIẾN ĐỘ</span>
            <h1 class="page-title">Thống kê học tập</h1>
            <p class="page-subtitle">Toàn bộ số liệu được tính trực tiếp từ lịch sử học SRS và các bộ từ vựng của bạn.</p>
          </div>
          <div class="page-head__actions">
            <a href="#/character" class="btn btn--secondary"><i data-lucide="user-round-cog"></i>Nhân vật & Rank Quặng</a>
          </div>
        </header>

        <div class="xp-banner">
          <div class="xp-banner__left">
            <div class="xp-banner__icon">
              ${rankInfo ? FC.ranks.renderOreIcon(rankInfo.current.id, 32) : '<i data-lucide="award"></i>'}
            </div>
            <div>
              <span class="xp-banner__eyebrow">RANK QUẶNG MINECRAFT · LEVEL ${xp.level}</span>
              <h2>${rankInfo ? `Rank ${esc(rankInfo.current.name)} (${esc(rankInfo.current.nameEn)})` : `Level ${xp.level}`} · ${totalXp.toLocaleString('vi-VN')} XP</h2>
            </div>
          </div>
          <div class="xp-banner__bar">
            <div class="study__progress-head" style="color:#E3F2FD">
              <span>${rankInfo?.next ? `Tiến độ lên Rank ${esc(rankInfo.next.name)}` : 'Đã đạt đỉnh Netherite'}</span>
              <strong>${rankInfo?.next ? `${rankInfo.xpIntoRank.toLocaleString('vi-VN')} / ${rankInfo.span.toLocaleString('vi-VN')} XP` : 'MAX'}</strong>
            </div>
            <div class="progress progress--lg progress--success">
              <div class="progress__bar" style="width:${rankPct}%"></div>
            </div>
          </div>
        </div>

        <div class="stats-grid stats-grid--6">
          ${statCard({ icon: 'book-open-check', label: 'Từ đã học', value: learnedCount, sub: `trên tổng ${g.total} từ`, tone: 'blue' })}
          ${statCard({ icon: 'badge-check', label: 'Đã thuộc', value: g.mastered, sub: 'ghi nhớ vững', tone: 'green' })}
          ${statCard({ icon: 'hourglass', label: 'Đang học', value: g.learning, sub: 'cần củng cố', tone: 'purple' })}
          ${statCard({ icon: 'rotate-ccw', label: 'Cần ôn tập', value: g.needReview, sub: `${g.due} từ đến hạn`, tone: 'orange' })}
          ${statCard({ icon: 'calendar-days', label: 'Tổng ngày học', value: totalDays, sub: `${xp.totalReviews} tổng lượt ôn`, tone: 'blue' })}
          ${statCard({ icon: 'flame', label: 'Streak hiện tại', value: g.streak, sub: g.streak ? 'ngày liên tiếp' : 'chưa có chuỗi', tone: 'yellow' })}
        </div>

        ${renderChart(days14)}

        <div class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">Tiến độ theo từng bộ từ vựng</h2>
              <p class="card__sub">${decks.length} bộ từ vựng hiện có</p>
            </div>
            <a class="btn btn--ghost btn--sm" href="#/decks">Quản lý bộ thẻ</a>
          </div>
          ${decks.length
            ? `<div class="stats-decks">
                ${decks
                  .map((deck) => {
                    const s = FC.store.deckStats(deck);
                    return `
                      <div class="stats-deck-row" style="--deck-color:${esc(deck.color)}">
                        <div class="stats-deck-row__icon"><i data-lucide="layers"></i></div>
                        <div class="stats-deck-row__info">
                          <div class="stats-deck-row__head">
                            <a href="#/deck/${deck.id}"><strong>${esc(deck.name)}</strong></a>
                            <span>${s.mastered}/${s.total} đã thuộc · ${s.needReview} cần ôn (${s.percent}%)</span>
                          </div>
                          <div class="progress"><div class="progress__bar" style="width:${s.percent}%;background:${esc(deck.color)}"></div></div>
                        </div>
                        <div class="stats-deck-row__actions">
                          <a class="btn btn--primary btn--sm" href="#/study/${deck.id}" ${s.total ? '' : 'aria-disabled="true"'}>Học</a>
                          <a class="btn btn--ghost btn--sm" href="#/quiz/${deck.id}" ${s.total >= 4 ? '' : 'aria-disabled="true"'}>Quiz</a>
                        </div>
                      </div>`;
                  })
                  .join('')}
              </div>`
            : FC.ui.emptyState({
                icon: 'library',
                title: 'Chưa có bộ từ vựng nào',
                text: 'Tạo bộ thẻ ở mục Bộ từ vựng để theo dõi tiến độ.',
                actions: '<a class="btn btn--primary" href="#/decks">Đi tới Bộ từ vựng</a>',
              })}
        </div>
      </section>`;

    renderIcons();
    return {
      destroy() {
        document.title = 'ThreeStick Education — Học từ vựng tiếng Anh phong cách Minecraft';
      },
    };
  }

  FC.views = FC.views || {};
  FC.views.stats = { mount };
})(window.FC);
