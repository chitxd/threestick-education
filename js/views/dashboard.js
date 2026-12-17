/* ==========================================================================
   views/dashboard.js — Trang chủ Gamified Learning Dashboard
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, renderIcons, toast } = FC.utils;

  function timeGreeting() {
    const h = new Date().getHours();
    if (h < 11) return 'Chào buổi sáng!';
    if (h < 14) return 'Chào buổi trưa!';
    if (h < 18) return 'Chào buổi chiều!';
    return 'Chào buổi tối!';
  }

  function formatLastStudy(days) {
    const active = [...days].reverse().find((d) => d.total > 0);
    if (!active) return 'Chưa có';
    if (active.isToday) return 'Hôm nay';
    return active.shortDate;
  }

  function renderActivityChart(days) {
    const total14 = days.reduce((sum, d) => sum + d.total, 0);
    const totalMastered14 = days.reduce((sum, d) => sum + d.masteredToday, 0);
    const maxVal = Math.max(1, ...days.map((d) => d.total));
    const lastStudy = formatLastStudy(days);

    if (!total14) {
      return `
        <div class="card activity-card">
          <div class="card__head">
            <div>
              <h2 class="card__title">Hoạt động học tập</h2>
              <p class="card__sub">Biểu đồ thống kê 14 ngày gần nhất</p>
            </div>
          </div>
          ${FC.ui.emptyState({
            icon: 'bar-chart-3',
            title: 'Chưa có dữ liệu học tập trong 14 ngày qua',
            text: 'Hoàn thành phiên Flashcard hoặc Quiz đầu tiên để thắp sáng biểu đồ tiến độ của bạn!',
            actions: '<a class="btn btn--primary" href="#/study"><i data-lucide="play"></i>Bắt đầu học ngay</a>',
          })}
        </div>`;
    }

    return `
      <div class="card activity-card">
        <div class="card__head">
          <div>
            <h2 class="card__title">Hoạt động học tập</h2>
            <p class="card__sub">14 ngày gần nhất · Cập nhật theo thời gian thực</p>
          </div>
          <div class="activity-legend">
            <span><i class="legend-dot legend-dot--blue"></i>Lượt ôn tập</span>
            <span><i class="legend-dot legend-dot--green"></i>Đã thuộc mới</span>
          </div>
        </div>

        <div class="activity-kpis">
          <div class="activity-kpi">
            <span>Tổng hoạt động (14 ngày)</span>
            <strong>${total14} lượt</strong>
          </div>
          <div class="activity-kpi">
            <span>Từ thuộc mới (14 ngày)</span>
            <strong>${totalMastered14} từ</strong>
          </div>
          <div class="activity-kpi">
            <span>Hôm nay</span>
            <strong>${days[days.length - 1].total} lượt</strong>
          </div>
          <div class="activity-kpi">
            <span>Ngày học gần nhất</span>
            <strong>${lastStudy}</strong>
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

  function renderDeckCard(deck) {
    const s = FC.store.deckStats(deck);
    return `
      <article class="deck-card" style="--deck-color:${esc(deck.color)}" data-deck-id="${deck.id}">
        <div class="deck-card__top">
          <div class="deck-card__icon"><i data-lucide="${esc(deck.icon || 'layers')}"></i></div>
          <div class="deck-card__actions">
            <a class="icon-btn icon-btn--sm" href="#/deck/${deck.id}" aria-label="Chi tiết ${esc(deck.name)}" title="Quản lý thẻ"><i data-lucide="folder-open"></i></a>
          </div>
        </div>
        <h3 class="deck-card__title"><a class="deck-card__link" href="#/deck/${deck.id}">${esc(deck.name)}</a></h3>
        <p class="deck-card__desc">${esc(deck.description) || 'Chưa có mô tả cho bộ từ vựng này.'}</p>
        <div class="deck-card__stats">
          <span class="pill-mini"><strong>${s.total}</strong> thẻ</span>
          <span class="pill-mini pill-mini--success"><strong>${s.mastered}</strong> thuộc</span>
          <span class="pill-mini pill-mini--warning"><strong>${s.needReview}</strong> cần ôn</span>
        </div>
        <div class="progress"><div class="progress__bar" style="width:${s.percent}%"></div></div>
        <div class="deck-card__progress-label"><span>Mức độ ghi nhớ</span><strong>${s.percent}%</strong></div>
        <div class="deck-card__footer">
          <a class="btn btn--primary btn--sm" href="#/study/${deck.id}" ${s.total ? '' : 'aria-disabled="true"'}><i data-lucide="play"></i>Tiếp tục học</a>
          <a class="btn btn--ghost btn--sm" href="#/quiz/${deck.id}" ${s.total >= 4 ? '' : 'aria-disabled="true"'}><i data-lucide="target"></i>Quiz</a>
        </div>
      </article>`;
  }

  function mount(root) {
    function render() {
      const decks = FC.store.getDecks();
      const g = FC.store.globalStats();
      const featuredDecks = [...decks]
        .sort((a, b) => {
          const sa = FC.store.deckStats(a);
          const sb = FC.store.deckStats(b);
          const scoreA = sa.mastered * 3 + sa.learning * 2 + sa.due;
          const scoreB = sb.mastered * 3 + sb.learning * 2 + sb.due;
          if (scoreA !== scoreB) return scoreB - scoreA;
          return (a.createdAt || 0) - (b.createdAt || 0);
        })
        .slice(0, 6);
      const xp = FC.store.getXpStats();
      const settings = FC.store.getSettings();
      const cloud = FC.cloud?.getSnapshot?.() || { guest: true, admin: false };
      const site = cloud.siteSettings || {};
      const achievements = FC.store.getAchievements();
      const unlockedCount = achievements.filter((a) => a.unlocked).length;

      const today = FC.store.todayCount();
      const goal = Math.max(1, Number(settings.dailyGoal) || 20);
      const goalPct = Math.min(100, Math.round((today / goal) * 100));
      const remaining = Math.max(0, goal - today);
      const days14 = FC.store.activityHistory(14);
      const reviewCount = g.due + g.learning;

      const announcementHtml = site.announcement_enabled && (site.announcement_title || site.announcement_body)
        ? `
          <div class="announcement-banner announcement-banner--${esc(site.announcement_type || 'info')}">
            <div class="announcement-banner__icon"><i data-lucide="megaphone"></i></div>
            <div class="announcement-banner__body">
              ${site.announcement_title ? `<strong>${esc(site.announcement_title)}</strong>` : ''}
              ${site.announcement_body ? `<p>${esc(site.announcement_body)}</p>` : ''}
            </div>
          </div>`
        : '';

      const guestOrStatusBanner = cloud.banned
        ? `
          <div class="announcement-banner announcement-banner--danger">
            <div class="announcement-banner__icon"><i data-lucide="ban"></i></div>
            <div class="announcement-banner__body">
              <strong>Tài khoản đang bị tạm khóa</strong>
              <p>Tài khoản của bạn tạm thời không thể đồng bộ tiến trình lên máy chủ.</p>
            </div>
          </div>`
        : cloud.guest
          ? `
            <div class="guest-banner">
              <div class="guest-banner__info">
                <span class="guest-banner__badge"><i data-lucide="user-x"></i>Chế độ Khách</span>
                <p>Bạn có thể học thử tự do mọi tính năng, nhưng <strong>tiến trình sẽ không được lưu</strong> khi tải lại trang.</p>
              </div>
              <div class="guest-banner__actions">
                <button type="button" class="btn btn--primary btn--sm" data-auth-open="login"><i data-lucide="log-in"></i>Đăng nhập / Tạo tài khoản</button>
              </div>
            </div>`
          : '';

      const charCfg = FC.character?.getConfig?.();
      const useCustomAvatar = !charCfg || charCfg.useCustomAvatar !== false;
      const avatarMarkup = !useCustomAvatar && cloud.hasSession && cloud.profile?.avatar_url
        ? `<img src="${esc(cloud.profile.avatar_url)}" alt="Avatar" referrerpolicy="no-referrer" />`
        : FC.art.avatar();
      const rankInfo = FC.ranks?.getCurrentRank?.();
      const rankBadgeHtml = rankInfo ? FC.ranks.renderBadge(rankInfo.xp) : '';
      const totalChests = FC.rewards?.getTotalChests?.() || 0;
      const chestBadgeHtml = totalChests > 0
        ? `<a href="#/character" class="badge badge--warning"><i data-lucide="package"></i>${totalChests} Rương chưa mở</a>`
        : '';
      const readyQuests = FC.quests?.readyCount?.() || 0;
      const claimableAch = FC.achievements?.claimableCount?.() || 0;
      const questBadgeHtml = `<a href="#/quests" class="badge ${readyQuests > 0 ? 'badge--warning' : 'badge--blue'}"><i data-lucide="scroll"></i>${readyQuests > 0 ? `${readyQuests} Nhiệm vụ chờ nhận` : 'Nhiệm vụ NPC'}</a>`;

      document.title = 'ThreeStick Education — Bảng điều khiển học từ vựng';

      root.innerHTML = `
        <section class="dashboard">
          ${announcementHtml}
          ${guestOrStatusBanner}

          <!-- Khu vực 1, 2, 3: Profile + Daily Goal + Streak -->
          <div class="dash-top">
            <div class="card welcome-card">
              <a href="#/character" class="welcome-card__avatar avatar-edit-link" title="Tùy chỉnh nhân vật Minecraft & xem Rank Quặng">
                ${avatarMarkup}
                <span class="avatar-edit-pill" aria-hidden="true"><i data-lucide="pencil"></i></span>
              </a>
              <div class="welcome-card__info">
                <p class="welcome-card__greet">${timeGreeting()}</p>
                <h1 class="welcome-card__name">${esc(settings.userName || cloud.profile?.display_name || 'Vocabulary Explorer')}</h1>
                <p class="welcome-card__user">@${esc(settings.username || cloud.profile?.username || 'threestick_edu')}${cloud.admin ? ' · <strong class="admin-tag">ADMIN</strong>' : ''}</p>
                <div class="welcome-card__badges">
                  ${rankBadgeHtml}
                  ${chestBadgeHtml}
                  <span class="xp-pill"><i data-lucide="sparkles"></i>Level ${xp.level} · ${(rankInfo ? rankInfo.xp : xp.xp).toLocaleString('vi-VN')} XP</span>
                  <span class="badge badge--success"><i data-lucide="check-circle-2"></i>${g.mastered} từ đã thuộc</span>
                  ${questBadgeHtml}
                  <a href="#/arena" class="badge badge--warning"><i data-lucide="swords"></i>Đấu trường PvP</a>
                  <a href="#/achievements" class="badge badge--purple"><i data-lucide="trophy"></i>${unlockedCount}/${achievements.length} thành tựu${claimableAch > 0 ? ` (+${claimableAch} quà)` : ''}</a>
                  <a href="#/leaderboard" class="badge badge--blue"><i data-lucide="crown"></i>Bảng Rank</a>
                  <a href="#/character" class="badge badge--blue"><i data-lucide="shirt"></i>Custom Nhân vật</a>
                  ${cloud.admin ? '<a href="#/admin" class="badge badge--blue"><i data-lucide="shield"></i>Trang quản trị</a>' : ''}
                </div>
                ${rankInfo ? `
                  <div class="ore-mini-progress">
                    <span>${rankInfo.next ? `Tiến độ lên <strong>Rank ${esc(rankInfo.next.name)}</strong>` : 'Đã đạt đỉnh <strong>Netherite</strong>'}</span>
                    <div class="progress progress--success"><div class="progress__bar" style="width:${rankInfo.percent}%"></div></div>
                    <small>${rankInfo.next ? `còn ${rankInfo.xpRemaining.toLocaleString('vi-VN')} XP` : 'MAX'}</small>
                  </div>` : ''}
              </div>
            </div>

            <div class="card goal-card">
              <div class="goal-card__head">
                <span class="goal-card__eyebrow">MỤC TIÊU HÔM NAY</span>
                <span class="goal-card__icon"><i data-lucide="target"></i></span>
              </div>
              <p class="goal-card__main">Đã học <strong>${today}/${goal}</strong> lượt hôm nay</p>
              <div class="progress progress--lg ${goalPct >= 100 ? 'progress--success' : ''}">
                <div class="progress__bar" style="width:${goalPct}%"></div>
              </div>
              <div class="goal-card__foot">
                <span>${remaining > 0 ? `Còn ${remaining} lượt để hoàn thành` : 'Tuyệt vời! Bạn đã đạt mục tiêu hôm nay'}</span>
                <strong>${goalPct}%</strong>
              </div>
            </div>

            <div class="streak-card ${g.streak > 0 ? 'is-active' : ''}">
              <div class="streak-card__icon"><i data-lucide="flame"></i></div>
              <strong class="streak-card__num">${g.streak}</strong>
              <span class="streak-card__label">Chuỗi học tập</span>
              <span class="streak-card__sub">${g.streak > 0 ? 'ngày liên tiếp' : 'Học ngay hôm nay'}</span>
            </div>
          </div>

          <!-- Khu vực 4: Learning Goal / Mascot Speech Bubble -->
          <div class="mascot-banner">
            <div class="mascot-banner__art">${FC.art.mascotOwl()}</div>
            <div class="mascot-banner__bubble">
              <span class="mascot-banner__tag">MỤC TIÊU CỦA BẠN</span>
              <p class="mascot-banner__text">${esc(settings.learningGoal || 'Trở thành bậc thầy từ vựng tiếng Anh!')}</p>
            </div>
            <a href="#/settings" class="btn btn--ghost btn--sm mascot-banner__edit">
              <i data-lucide="pencil"></i>Điều chỉnh
            </a>
          </div>

          <!-- Hero Banner -->
          <div class="hero-banner">
            <div class="hero-banner__content">
              <span class="hero-banner__badge">${esc(site.hero_badge || '✦ YOUR LEARNING JOURNEY')}</span>
              <h2 class="hero-banner__title">Chinh phục <span>${Math.max(5000, g.total).toLocaleString('vi-VN')} từ vựng</span> tiếng Anh</h2>
              <p class="hero-banner__accent">${esc(site.hero_accent || 'Mỗi ngày tiến bộ một chút!')}</p>
              <p class="hero-banner__desc">${esc(site.hero_desc || 'Học từ vựng thông minh, ghi nhớ lâu hơn với Flashcard 3D và thuật toán lặp lại ngắt quãng.')}</p>
              <div class="hero-banner__actions">
                <a href="#/adventure" class="btn btn--orange btn--lg"><i data-lucide="compass"></i>Phiêu lưu 66 Biomes</a>
                <a href="#/study" class="btn btn--primary btn--lg"><i data-lucide="play"></i>Học Flashcard</a>
                <a href="#/decks" class="hero-banner__link">Khám phá bộ từ vựng <i data-lucide="arrow-right"></i></a>
              </div>
            </div>
            <div class="hero-banner__art">${FC.art.heroArtwork()}</div>
          </div>

          <!-- Learning Statistics 14 ngày -->
          ${renderActivityChart(days14)}

          <!-- Ôn tập hôm nay + Quick Actions -->
          <div class="dash-mid">
            <div class="card review-card">
              <div class="review-card__icon"><i data-lucide="clock-3"></i></div>
              <div class="review-card__body">
                <span class="review-card__eyebrow">ÔN TẬP HÔM NAY (SRS)</span>
                <h3>${reviewCount > 0 ? `Bạn có ${reviewCount} từ cần ôn tập` : 'Bạn đã hoàn thành tất cả từ cần ôn!'}</h3>
                <p>${g.due} từ đã đến hạn ôn lại · ${g.learning} từ đang học · ${g.new} từ mới sẵn sàng.</p>
              </div>
              <a href="#/study" class="btn btn--primary btn--lg"><i data-lucide="sparkles"></i>Bắt đầu ôn tập</a>
            </div>

            <div class="card quick-card">
              <h3 class="card__title">Thao tác nhanh</h3>
              <div class="quick-grid">
                <a href="#/adventure" class="quick-btn quick-btn--orange">
                  <i data-lucide="compass"></i><span>Phiêu lưu (330 màn)</span>
                </a>
                <a href="#/arena" class="quick-btn quick-btn--red">
                  <i data-lucide="swords"></i><span>Đấu trường PvP 1v1</span>
                </a>
                <a href="#/quests" class="quick-btn quick-btn--yellow">
                  <i data-lucide="scroll"></i><span>Nhiệm vụ NPC${readyQuests > 0 ? ` (${readyQuests})` : ''}</span>
                </a>
                <a href="#/studio" class="quick-btn quick-btn--blue">
                  <i data-lucide="plus-square"></i><span>Kho 25 chủ đề &amp; Thêm từ</span>
                </a>
                <a href="#/achievements" class="quick-btn quick-btn--purple">
                  <i data-lucide="trophy"></i><span>100 Thành tựu (${unlockedCount}/${achievements.length})</span>
                </a>
                <button type="button" class="quick-btn quick-btn--green" data-quick="new-card">
                  <i data-lucide="plus-circle"></i><span>Thêm thẻ mới</span>
                </button>
                <a href="#/character" class="quick-btn quick-btn--purple">
                  <i data-lucide="user-round-cog"></i><span>Nhân vật &amp; Rank Quặng</span>
                </a>
              </div>
            </div>
          </div>

          <!-- Bộ từ vựng của bạn -->
          <div class="section-head">
            <div>
              <h2>Bộ từ vựng của bạn</h2>
              <p class="page-subtitle">Chọn một bộ thẻ để tiếp tục lộ trình ghi nhớ từ vựng</p>
            </div>
            <a href="#/decks" class="btn btn--ghost"><i data-lucide="layout-grid"></i>Xem tất cả (${decks.length})</a>
          </div>

          <div class="deck-grid">
            ${featuredDecks.length
              ? featuredDecks.map(renderDeckCard).join('')
              : FC.ui.emptyState({
                  icon: 'library',
                  title: 'Chưa có bộ từ vựng nào',
                  text: 'Hãy tạo bộ thẻ đầu tiên để bắt đầu hành trình học tập của bạn.',
                  actions: '<button type="button" class="btn btn--primary" data-quick="new-deck"><i data-lucide="plus"></i>Tạo bộ từ vựng</button>',
                })}
          </div>
        </section>`;
      renderIcons();
    }

    root.addEventListener('click', (e) => {
      const authOpen = e.target.closest('[data-auth-open]');
      if (authOpen) {
        FC.cloud?.openAuthModal?.(authOpen.dataset.authOpen || 'login');
        return;
      }

      const quickEl = e.target.closest('[data-quick]');
      if (!quickEl) return;
      const action = quickEl.dataset.quick;
      const decks = FC.store.getDecks();

      if (action === 'new-deck') {
        FC.forms.openDeckForm(null, render);
      } else if (action === 'new-card') {
        if (!decks.length) {
          toast('Hãy tạo một bộ từ vựng trước khi thêm thẻ', 'error');
          FC.forms.openDeckForm(null, render);
          return;
        }
        FC.forms.openCardForm(decks[0].id, null, render);
      } else if (action === 'import-csv') {
        if (!decks.length) {
          toast('Hãy tạo một bộ từ vựng trước khi nhập CSV', 'error');
          FC.forms.openDeckForm(null, render);
          return;
        }
        FC.forms.openImport(decks[0].id, render);
      }
    });

    const unsubCloud = FC.cloud?.subscribe?.(() => render());
    render();
    return {
      destroy() {
        unsubCloud?.();
        document.title = 'ThreeStick Education — Học từ vựng tiếng Anh phong cách Minecraft';
      },
    };
  }

  FC.views = FC.views || {};
  FC.views.dashboard = { mount };
})(window.FC);
