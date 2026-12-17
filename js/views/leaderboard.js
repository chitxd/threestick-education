/* ==========================================================================
   views/leaderboard.js — Bảng Rank Xếp Hạng & Bảng 12 Bậc Rank Minecraft
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, toast, renderIcons } = FC.utils;

  const SORT_TABS = [
    { id: 'xp', label: 'Tổng XP (Rank)', unit: 'XP' },
    { id: 'streak', label: 'Chuỗi Streak', unit: 'ngày' },
    { id: 'mastered_count', label: 'Từ đã thuộc', unit: 'từ' },
    { id: 'adventure_stars', label: 'Sao Phiêu lưu', unit: '★' },
  ];

  function mount(root) {
    let viewTab = 'board'; // 'board' | 'tiers'
    let sortBy = 'xp';
    let loading = true;
    let errorMsg = '';
    let rows = [];

    async function loadBoard() {
      loading = true;
      errorMsg = '';
      render();
      try {
        const res = await FC.cloud.fetchLeaderboard(sortBy, 50);
        rows = res.rows || [];
        errorMsg = res.error || '';
      } catch (err) {
        errorMsg = err?.message || 'Không tải được bảng xếp hạng.';
      } finally {
        loading = false;
        render();
      }
    }

    function metricValue(row) {
      const val = Number(row?.[sortBy]) || 0;
      if (sortBy === 'xp') return `${val.toLocaleString('vi-VN')} XP`;
      if (sortBy === 'streak') return `${val} ngày`;
      if (sortBy === 'mastered_count') return `${val.toLocaleString('vi-VN')} từ`;
      return `${val} ★`;
    }

    function renderPersonalSummary() {
      const cloud = FC.cloud?.getSnapshot?.() || { guest: true };
      const rankInfo = FC.ranks.getCurrentRank();
      const meId = cloud.user?.id;
      const myPos = meId ? rows.findIndex((r) => r.user_id === meId) + 1 : 0;
      const aboveRow = myPos > 1 ? rows[myPos - 2] : null;
      const gap = aboveRow ? Math.max(0, (Number(aboveRow[sortBy]) || 0) - (Number(rows[myPos - 1]?.[sortBy]) || 0)) : 0;

      return `
        <div class="card lb-me-card">
          <div class="lb-me-card__left">
            <div class="lb-me-card__icon">${FC.ranks.renderOreIcon(rankInfo.current.id, 44)}</div>
            <div>
              <div class="lb-me-card__top">
                ${FC.ranks.renderBadge(rankInfo.xp)}
                <span class="badge badge--blue">${rankInfo.xp.toLocaleString('vi-VN')} XP</span>
              </div>
              <p class="lb-me-card__sub">
                ${cloud.guest
                  ? 'Bạn đang ở <strong>Chế độ Khách</strong> — hãy đăng nhập để ghi tên lên Bảng Rank toàn máy chủ.'
                  : myPos > 0
                    ? `Vị trí hiện tại: <strong>#${myPos}</strong>${aboveRow ? ` · Còn cách hạng #${myPos - 1} (${esc(aboveRow.display_name)}) <strong>${gap.toLocaleString('vi-VN')}</strong>` : ' · Bạn đang dẫn đầu bảng!'}`
                    : 'Học thêm 1 thẻ hoặc nhấn Đồng bộ để cập nhật hạng của bạn lên bảng.'}
              </p>
            </div>
          </div>
          <div class="lb-me-card__actions">
            ${cloud.guest
              ? '<button type="button" class="btn btn--primary btn--sm" id="lb-login-btn"><i data-lucide="log-in"></i>Đăng nhập ghi danh</button>'
              : `<button type="button" class="btn btn--secondary btn--sm" id="lb-sync-btn"><i data-lucide="cloud-upload"></i>Đồng bộ hạng</button>`}
            <a href="#/character" class="btn btn--ghost btn--sm"><i data-lucide="user-round-cog"></i>Trang bị nhân vật</a>
          </div>
        </div>`;
    }

    function renderPodium(topThree) {
      if (!topThree.length) return '';
      // Sắp xếp thứ tự trưng bày trên bục: #2 (trái) - #1 (giữa cao nhất) - #3 (phải)
      const ordered = [];
      if (topThree[1]) ordered.push({ row: topThree[1], place: 2, medal: 'Sắt (#2)', cls: 'is-second' });
      if (topThree[0]) ordered.push({ row: topThree[0], place: 1, medal: 'Vàng (#1)', cls: 'is-first' });
      if (topThree[2]) ordered.push({ row: topThree[2], place: 3, medal: 'Đồng (#3)', cls: 'is-third' });

      return `
        <div class="lb-podium">
          ${ordered
            .map(({ row, place, medal, cls }) => {
              const rankObj = FC.ranks.getRankForXp(row.xp);
              const bodySvg = FC.character ? FC.character.renderFullBody(row.character_config) : '';
              return `
                <article class="lb-podium-card ${cls}" style="--ore-color:${rankObj.current.color}">
                  <div class="lb-podium-card__place">#${place} · ${medal}</div>
                  <div class="lb-podium-card__char">${bodySvg}</div>
                  <h3 class="lb-podium-card__name">${esc(row.display_name || 'Explorer')}</h3>
                  <span class="lb-podium-card__user">@${esc(row.username || 'player')}</span>
                  ${FC.ranks.renderBadge(row.xp, { compact: true })}
                  <strong class="lb-podium-card__score">${metricValue(row)}</strong>
                </article>`;
            })
            .join('')}
        </div>`;
    }

    function renderBoardTab() {
      const meId = FC.cloud?.getUser?.()?.id;
      const topThree = rows.slice(0, 3);

      return `
        <div class="lb-toolbar">
          <div class="chips" role="tablist" aria-label="Tiêu chí xếp hạng">
            ${SORT_TABS.map((t) => `
              <button type="button" class="chip ${sortBy === t.id ? 'is-active' : ''}" data-sort="${t.id}">${esc(t.label)}</button>
            `).join('')}
          </div>
          <button type="button" class="btn btn--secondary btn--sm" id="lb-refresh">
            <i data-lucide="refresh-cw"></i>Làm mới
          </button>
        </div>

        ${loading
          ? '<div class="card"><p class="page-subtitle">Đang tải Bảng Rank từ máy chủ...</p></div>'
          : errorMsg
            ? `<div class="card">${FC.ui.emptyState({ icon: 'wifi-off', title: 'Chưa tải được Bảng Rank', text: errorMsg, actions: '<button type="button" class="btn btn--primary" id="lb-retry">Thử lại</button>' })}</div>`
            : !rows.length
              ? `<div class="card">${FC.ui.emptyState({ icon: 'crown', title: 'Bảng Rank chưa có thành viên nào', text: 'Hãy đăng nhập và học từ vựng để trở thành người đứng đầu đầu tiên!', actions: '<a class="btn btn--primary" href="#/study">Bắt đầu học</a>' })}</div>`
              : `
                ${renderPodium(topThree)}
                <div class="card lb-table-card">
                  <div class="lb-table-wrap">
                    <table class="lb-table">
                      <thead>
                        <tr>
                          <th>Hạng</th>
                          <th>Chiến binh</th>
                          <th>Rank Minecraft</th>
                          <th>Tổng XP</th>
                          <th>Streak</th>
                          <th>Đã thuộc</th>
                          <th>Sao Adventure</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${rows
                          .map((r, idx) => {
                            const pos = idx + 1;
                            const isMe = meId && r.user_id === meId;
                            const avatarSvg = FC.character ? FC.character.renderAvatar(r.character_config) : '';
                            return `
                              <tr class="lb-row ${isMe ? 'is-me' : ''} ${pos <= 3 ? `is-top-${pos}` : ''}">
                                <td class="lb-rank-num">#${pos}</td>
                                <td>
                                  <div class="lb-player">
                                    <span class="lb-player__avatar">${avatarSvg}</span>
                                    <div>
                                      <strong>${esc(r.display_name || 'Explorer')}${isMe ? ' <span class="badge badge--success">Bạn</span>' : ''}</strong>
                                      <span>@${esc(r.username || 'player')}</span>
                                    </div>
                                  </div>
                                </td>
                                <td>${FC.ranks.renderBadge(r.xp, { compact: true })}</td>
                                <td><strong>${Number(r.xp || 0).toLocaleString('vi-VN')} XP</strong></td>
                                <td>${Number(r.streak || 0)} ngày</td>
                                <td>${Number(r.mastered_count || 0).toLocaleString('vi-VN')} từ</td>
                                <td>${Number(r.adventure_stars || 0)} ★</td>
                              </tr>`;
                          })
                          .join('')}
                      </tbody>
                    </table>
                  </div>
                </div>`}
      `;
    }

    function renderTiersTableTab() {
      const rankInfo = FC.ranks.getCurrentRank();
      const tiers = FC.ranks.TIERS;

      return `
        <div class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">Bảng quy đổi ${tiers.length} Bậc Rank Minecraft</h2>
              <p class="card__sub">XP được cộng tự động từ học Flashcard/SRS và vượt ải 66 Biomes Phiêu lưu</p>
            </div>
            ${FC.ranks.renderBadge(rankInfo.xp)}
          </div>

          <div class="lb-table-wrap">
            <table class="lb-table rank-ref-table">
              <thead>
                <tr>
                  <th>Bậc</th>
                  <th>Biểu tượng</th>
                  <th>Tên Rank</th>
                  <th>Mốc XP</th>
                  <th>Mô tả</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                ${tiers
                  .map((t, i) => {
                    const isCurrent = t.id === rankInfo.current.id;
                    const unlocked = rankInfo.xp >= t.minXp;
                    const missing = Math.max(0, t.minXp - rankInfo.xp);
                    return `
                      <tr class="${isCurrent ? 'is-me' : unlocked ? '' : 'is-locked-row'}">
                        <td class="lb-rank-num">#${i + 1}</td>
                        <td><span class="rank-ref-icon">${FC.ranks.renderOreIcon(t.id, 30)}</span></td>
                        <td>
                          <strong style="color:${esc(t.color)}">${esc(t.name)}</strong>
                          <div class="rank-ref-en">${esc(t.nameEn)}</div>
                        </td>
                        <td><strong>${t.minXp.toLocaleString('vi-VN')} XP</strong></td>
                        <td>${esc(t.desc)}</td>
                        <td>
                          ${isCurrent
                            ? '<span class="badge badge--success">Đang giữ hạng</span>'
                            : unlocked
                              ? '<span class="badge badge--blue">Đã đạt</span>'
                              : `<span class="badge badge--muted">Thiếu ${missing.toLocaleString('vi-VN')} XP</span>`}
                        </td>
                      </tr>`;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>`;
    }

    function render() {
      document.title = 'Bảng Rank — ThreeStick Education';
      root.innerHTML = `
        <section class="page">
          <header class="page-head">
            <div>
              <span class="eyebrow">LEADERBOARD & ORE RANKS</span>
              <h1 class="page-title">Bảng Rank ThreeStick</h1>
              <p class="page-subtitle">Thi đua tích lũy XP, chuỗi Streak và theo dõi lộ trình 12 bậc Rank từ Đất đến Netherite.</p>
            </div>
            <div class="page-head__actions">
              <a href="#/character" class="btn btn--secondary"><i data-lucide="shirt"></i>Custom Nhân vật</a>
            </div>
          </header>

          ${renderPersonalSummary()}

          <div class="studio-tabs" role="tablist">
            <button type="button" class="tab ${viewTab === 'board' ? 'is-active' : ''}" data-lb-tab="board">
              <i data-lucide="crown"></i><span>Bảng xếp hạng (${rows.length})</span>
            </button>
            <button type="button" class="tab ${viewTab === 'tiers' ? 'is-active' : ''}" data-lb-tab="tiers">
              <i data-lucide="gem"></i><span>Bảng 12 Bậc Rank</span>
            </button>
          </div>

          <div>
            ${viewTab === 'board' ? renderBoardTab() : renderTiersTableTab()}
          </div>
        </section>`;

      renderIcons();
    }

    root.addEventListener('click', async (e) => {
      const tab = e.target.closest('[data-lb-tab]');
      if (tab) {
        viewTab = tab.dataset.lbTab;
        render();
        return;
      }

      const sortBtn = e.target.closest('[data-sort]');
      if (sortBtn) {
        sortBy = sortBtn.dataset.sort;
        loadBoard();
        return;
      }

      if (e.target.closest('#lb-refresh') || e.target.closest('#lb-retry')) {
        loadBoard();
        return;
      }

      if (e.target.closest('#lb-login-btn')) {
        FC.cloud?.openAuthModal?.('login');
        return;
      }

      if (e.target.closest('#lb-sync-btn')) {
        const ok = await FC.cloud.syncNow();
        toast(ok ? 'Đã cập nhật điểm của bạn lên Bảng Rank!' : 'Chưa thể đồng bộ lúc này', ok ? 'success' : 'error');
        if (ok) loadBoard();
      }
    });

    const unsubCloud = FC.cloud?.subscribe?.(() => render());
    loadBoard();

    return {
      destroy() {
        unsubCloud?.();
        document.title = 'ThreeStick Education — Học từ vựng tiếng Anh phong cách Minecraft';
      },
    };
  }

  FC.views = FC.views || {};
  FC.views.leaderboard = { mount };
})(window.FC);
