/* ==========================================================================
   views/achievements.js — Màn hình 100 Thành tựu & Nhận thưởng Minecraft
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, renderIcons, toast } = FC.utils;

  function mount(root) {
    let statusFilter = 'all';
    let catFilter = 'all';
    let search = '';

    const getCategories = () => FC.achievements?.CATEGORIES || [];
    const catNameMap = () => {
      const m = new Map();
      getCategories().forEach((c) => m.set(c.id, c.name));
      return m;
    };

    function renderCardIcon(a) {
      if (a.ore && FC.ranks) return FC.ranks.renderOreIcon(a.ore, 30);
      if (a.chestIcon && FC.rewards) return FC.rewards.renderChestIcon(a.chestIcon, 30);
      return `<i data-lucide="${esc(a.icon || 'trophy')}"></i>`;
    }

    function renderRewardChips(a) {
      const out = [`<span class="ach-reward-chip"><i data-lucide="sparkles"></i>+${a.xp} XP</span>`];
      if (a.shards) {
        out.push(`<span class="ach-reward-chip"><i data-lucide="coins"></i>+${a.shards} Mảnh</span>`);
      }
      if (a.chest && FC.rewards) {
        const ch = FC.rewards.getChest(a.chest);
        out.push(`<span class="ach-reward-chip ach-reward-chip--chest" style="--pill-accent:${ch.color}">${FC.rewards.renderChestIcon(ch.id, 16)}<span>${esc(ch.name)}</span></span>`);
      }
      return `<div class="ach-card__rewards">${out.join('')}</div>`;
    }

    function renderCard(a, catMap) {
      const catLabel = catMap.get(a.category) || a.category;
      const cardCls = [
        'card',
        'ach-card',
        a.unlocked ? 'is-unlocked' : 'is-locked',
        a.claimable ? 'is-claimable' : '',
        a.claimed ? 'is-claimed' : '',
        `ach-card--${a.tone || 'blue'}`,
      ].filter(Boolean).join(' ');

      const topBadge = a.claimable
        ? '<span class="badge badge--warning">Chờ nhận thưởng!</span>'
        : a.claimed
          ? '<span class="badge badge--success">Đã nhận ✓</span>'
          : `<span class="badge badge--muted">+${a.xp} XP</span>`;

      const footAction = a.claimable
        ? `<button type="button" class="btn btn--primary btn--sm btn--block" data-claim-ach="${esc(a.id)}"><i data-lucide="gift"></i>Nhận thưởng</button>`
        : a.claimed
          ? `<span class="badge badge--success"><i data-lucide="check-circle-2"></i>Đã nhận thưởng ✓</span>`
          : `<span class="ach-card__locked-txt"><i data-lucide="lock"></i>Chưa mở khóa</span>`;

      return `
        <article class="${cardCls}">
          <div class="ach-card__top">
            <div class="ach-card__icon">${renderCardIcon(a)}</div>
            <div class="ach-card__badges">
              <span class="badge badge--muted">${esc(catLabel)}</span>
              ${topBadge}
            </div>
          </div>
          <h3 class="ach-card__title">${esc(a.title)}</h3>
          <p class="ach-card__desc">${esc(a.desc)}</p>
          ${renderRewardChips(a)}
          <div class="progress ${a.unlocked ? 'progress--success' : ''}">
            <div class="progress__bar" style="width:${a.percent}%"></div>
          </div>
          <div class="ach-card__foot">
            <span>Tiến độ: ${a.current}/${a.target}</span>
            <strong>${a.percent}%</strong>
          </div>
          <div class="ach-card__action">${footAction}</div>
        </article>`;
    }

    function filterItems(items) {
      const q = search.trim().toLowerCase();
      return items.filter((a) => {
        if (catFilter !== 'all' && a.category !== catFilter) return false;
        if (statusFilter === 'claimable' && !a.claimable) return false;
        if (statusFilter === 'unlocked' && !a.unlocked) return false;
        if (statusFilter === 'locked' && a.unlocked) return false;
        if (q) {
          const hay = `${a.title} ${a.desc}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }

    function updateGridOnly() {
      const items = FC.store.getAchievements();
      const list = filterItems(items);
      const gridEl = root.querySelector('#ach-grid');
      const countEl = root.querySelector('#ach-result-meta');
      if (!gridEl) return;

      const catMap = catNameMap();
      if (countEl) {
        countEl.textContent = `Đang hiển thị ${list.length}/${items.length} thành tựu`;
      }
      gridEl.innerHTML = list.length
        ? list.map((a) => renderCard(a, catMap)).join('')
        : `<div class="empty-state card" style="grid-column:1 / -1">
            <div class="empty-state__icon"><i data-lucide="search"></i></div>
            <h3>Không tìm thấy thành tựu phù hợp</h3>
            <p>Hãy thử đổi từ khóa tìm kiếm hoặc chọn bộ lọc khác.</p>
          </div>`;
      renderIcons();
    }

    function render() {
      const items = FC.store.getAchievements();
      const unlocked = items.filter((a) => a.unlocked);
      const claimable = items.filter((a) => a.claimable);
      const claimed = items.filter((a) => a.claimed);
      const lockedCount = items.length - unlocked.length;
      const claimedXp = claimed.reduce((s, a) => s + (Number(a.xp) || 0), 0);
      const overallPct = items.length ? Math.round((unlocked.length / items.length) * 100) : 0;

      const cats = getCategories();
      const catMap = catNameMap();
      const list = filterItems(items);

      document.title = `Thành tựu (${unlocked.length}/${items.length}) — ThreeStick Education`;

      root.innerHTML = `
        <section class="page">
          <div class="ach-hero">
            <div>
              <span class="hero-banner__badge">✦ HUY HIỆU HỌC TẬP MINECRAFT</span>
              <h1 class="page-title" style="color:#FFFFFF;margin-top:8px">Kho ${items.length} Thành tựu</h1>
              <p class="hero-banner__desc" style="margin-top:6px">
                Đã mở khóa <strong>${unlocked.length}/${items.length}</strong> · Đã nhận <strong>${claimed.length}</strong> · Chờ nhận <strong>${claimable.length}</strong> · Đã lĩnh <strong>+${claimedXp.toLocaleString('vi-VN')} XP</strong>
              </p>
              <div class="ach-hero__actions">
                ${claimable.length > 0
                  ? `<button type="button" class="btn btn--orange btn--sm" id="ach-claim-all"><i data-lucide="gift"></i>Nhận tất cả thưởng (${claimable.length})</button>`
                  : ''}
                <a href="#/quests" class="btn btn--secondary btn--sm"><i data-lucide="scroll"></i>Làng Nhiệm vụ NPC</a>
              </div>
            </div>
            <div class="ach-hero__progress">
              <div class="study__progress-head" style="color:#FFFFFF">
                <span>Tiến độ sưu tầm (${unlocked.length}/${items.length})</span>
                <strong>${overallPct}%</strong>
              </div>
              <div class="progress progress--lg progress--success">
                <div class="progress__bar" style="width:${overallPct}%"></div>
              </div>
            </div>
          </div>

          <div class="ach-toolbar">
            <div class="ach-toolbar__row">
              <div class="chips" role="tablist" aria-label="Lọc trạng thái thành tựu">
                <button type="button" class="chip ${statusFilter === 'all' ? 'is-active' : ''}" data-filter="all">Tất cả (${items.length})</button>
                <button type="button" class="chip ${statusFilter === 'claimable' ? 'is-active' : ''}" data-filter="claimable">Chờ nhận (${claimable.length})</button>
                <button type="button" class="chip ${statusFilter === 'unlocked' ? 'is-active' : ''}" data-filter="unlocked">Đã mở (${unlocked.length})</button>
                <button type="button" class="chip ${statusFilter === 'locked' ? 'is-active' : ''}" data-filter="locked">Chưa mở (${lockedCount})</button>
              </div>

              <div class="ach-search-wrap">
                <i data-lucide="search"></i>
                <input type="search" id="ach-search" class="input" value="${esc(search)}" placeholder="Tìm thành tựu..." aria-label="Tìm thành tựu" />
              </div>
            </div>

            <div class="chips ach-cat-chips" role="tablist" aria-label="Lọc theo nhóm thành tựu">
              <button type="button" class="chip ${catFilter === 'all' ? 'is-active' : ''}" data-cat="all">Tất cả nhóm (${unlocked.length}/${items.length})</button>
              ${cats.map((c) => {
                const inCat = items.filter((a) => a.category === c.id);
                const doneCat = inCat.filter((a) => a.unlocked).length;
                return `<button type="button" class="chip ${catFilter === c.id ? 'is-active' : ''}" data-cat="${esc(c.id)}">${esc(c.name)} (${doneCat}/${inCat.length})</button>`;
              }).join('')}
            </div>

            <p class="ach-result-meta" id="ach-result-meta">Đang hiển thị ${list.length}/${items.length} thành tựu</p>
          </div>

          <div class="ach-grid" id="ach-grid">
            ${list.length
              ? list.map((a) => renderCard(a, catMap)).join('')
              : `<div class="empty-state card" style="grid-column:1 / -1">
                  <div class="empty-state__icon"><i data-lucide="search"></i></div>
                  <h3>Không tìm thấy thành tựu phù hợp</h3>
                  <p>Hãy thử đổi từ khóa tìm kiếm hoặc chọn bộ lọc khác.</p>
                </div>`}
          </div>
        </section>`;
      renderIcons();
    }

    root.addEventListener('click', (e) => {
      const claimAllBtn = e.target.closest('#ach-claim-all');
      if (claimAllBtn && FC.achievements) {
        const res = FC.achievements.claimAll();
        if (res.ok) {
          FC.sfx?.victory?.();
          const bits = [];
          if (res.xp) bits.push(`+${res.xp} XP`);
          if (res.shards) bits.push(`+${res.shards} Mảnh Quặng`);
          if (res.chests?.length) bits.push(`${res.chests.length} Rương`);
          toast(`Đã nhận thưởng ${res.count} thành tựu (${bits.join(', ')})!`, 'success');
          render();
        }
        return;
      }

      const claimBtn = e.target.closest('[data-claim-ach]');
      if (claimBtn && FC.achievements) {
        const res = FC.achievements.claim(claimBtn.dataset.claimAch);
        if (res.ok) {
          FC.sfx?.victory?.();
          toast(`Nhận thưởng thành tựu: ${res.gained.join(', ')}`, 'success');
          render();
        } else {
          toast(res.error || 'Chưa thể nhận thưởng', 'error');
        }
        return;
      }

      const filterBtn = e.target.closest('[data-filter]');
      if (filterBtn) {
        statusFilter = filterBtn.dataset.filter;
        render();
        return;
      }

      const catBtn = e.target.closest('[data-cat]');
      if (catBtn) {
        catFilter = catBtn.dataset.cat;
        render();
      }
    });

    root.addEventListener('input', (e) => {
      if (e.target.id === 'ach-search') {
        search = e.target.value;
        updateGridOnly();
      }
    });

    const unsubStore = FC.store.subscribe(() => {
      if (document.activeElement?.id === 'ach-search') {
        updateGridOnly();
      } else {
        render();
      }
    });

    render();
    return {
      destroy() {
        unsubStore();
        document.title = 'ThreeStick Education — Học từ vựng tiếng Anh phong cách Minecraft';
      },
    };
  }

  FC.views = FC.views || {};
  FC.views.achievements = { mount };
})(window.FC);
