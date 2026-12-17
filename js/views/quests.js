/* ==========================================================================
   views/quests.js — Làng Nhiệm Vụ NPC Minecraft (5 Dân làng · 35 Nhiệm vụ)
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, renderIcons, toast } = FC.utils;

  const STATUS_META = {
    ready: { label: 'Chờ trả thưởng', cls: 'badge--warning' },
    active: { label: 'Đang làm', cls: 'badge--blue' },
    available: { label: 'Có thể nhận', cls: 'badge--purple' },
    claimed: { label: 'Đã hoàn thành', cls: 'badge--success' },
    locked: { label: 'Chưa mở khóa', cls: 'badge--muted' },
  };

  function renderRewardPills(reward = {}) {
    const parts = [];
    if (reward.xp) {
      parts.push(`<span class="reward-pill reward-pill--xp"><i data-lucide="sparkles"></i>+${reward.xp} XP</span>`);
    }
    if (reward.shards) {
      parts.push(`<span class="reward-pill reward-pill--shard"><i data-lucide="coins"></i>+${reward.shards} Mảnh Quặng</span>`);
    }
    if (reward.chest && FC.rewards) {
      const ch = FC.rewards.getChest(reward.chest);
      parts.push(
        `<span class="reward-pill reward-pill--chest" style="--pill-accent:${ch.color}">` +
          `${FC.rewards.renderChestIcon(ch.id, 20)}` +
          `<span>${esc(ch.name)}</span>` +
        `</span>`
      );
    }
    return `<div class="reward-pills">${parts.join('')}</div>`;
  }

  function renderQuestCard(q, npc, opts = {}) {
    const st = STATUS_META[q.status] || STATUS_META.locked;
    const isDaily = q.type === 'daily';
    const showNpcBadge = Boolean(opts.showNpcBadge && npc);
    const stepLabel = opts.stepNum ? `Cốt truyện #${opts.stepNum}` : '';

    let actionHtml = '';
    if (q.status === 'available') {
      actionHtml = `<button type="button" class="btn btn--primary btn--sm" data-accept="${esc(q.id)}"><i data-lucide="scroll"></i>Nhận nhiệm vụ</button>`;
    } else if (q.status === 'ready') {
      actionHtml = `<button type="button" class="btn btn--orange btn--sm" data-claim="${esc(q.id)}"><i data-lucide="gift"></i>Trả nhiệm vụ &amp; Nhận thưởng</button>`;
    } else if (q.status === 'active') {
      actionHtml = `<a href="${esc(npc.go)}" class="btn btn--ghost btn--sm">${esc(npc.goLabel)} →</a>`;
    } else if (q.status === 'claimed') {
      actionHtml = `<span class="badge badge--success"><i data-lucide="check-circle-2"></i>Đã nhận thưởng ✓</span>`;
    } else {
      actionHtml = `<span class="badge badge--muted"><i data-lucide="lock"></i>Hoàn thành nhiệm vụ trước</span>`;
    }

    return `
      <article class="card quest-card is-${q.status}">
        <div class="quest-card__head">
          <div class="quest-card__meta">
            ${isDaily
              ? '<span class="badge badge--warning">Hằng ngày · Reset 00:00</span>'
              : `<span class="badge badge--muted">${esc(stepLabel || 'Cốt truyện')}</span>`}
            <span class="badge ${st.cls}">${st.label}</span>
          </div>
          ${showNpcBadge
            ? `<button type="button" class="quest-npc-chip" data-jump-npc="${esc(npc.id)}" title="Nói chuyện với ${esc(npc.name)}">
                ${FC.quests.renderNpc(npc.id, 28)}
                <span>${esc(npc.name)}</span>
              </button>`
            : ''}
        </div>

        <div class="quest-card__body">
          <h3 class="quest-card__title">${esc(q.title)}</h3>
          <p class="quest-card__desc">${esc(q.desc)}</p>
        </div>

        ${renderRewardPills(q.reward)}

        <div class="quest-card__progress">
          <div class="progress ${q.status === 'ready' || q.status === 'claimed' ? 'progress--success' : ''}">
            <div class="progress__bar" style="width:${q.percent}%"></div>
          </div>
          <div class="quest-card__nums">
            <span>Tiến độ: <strong>${q.current}/${q.target}</strong></span>
            <strong>${q.percent}%</strong>
          </div>
        </div>

        <div class="quest-card__foot">
          ${actionHtml}
        </div>
      </article>`;
  }

  function mount(root, initialNpcId) {
    const Qs = FC.quests;
    const initAll = Qs ? Qs.getQuests() : [];
    const initSummary = Qs ? Qs.getNpcSummary(initAll) : [];
    const firstReadyNpc = initSummary.find((x) => x.ready > 0)?.npc.id;
    let selectedNpcId = (initialNpcId && Qs?.getNpc(initialNpcId))
      ? initialNpcId
      : (firstReadyNpc || 'librarian');
    let viewTab = 'village';

    function render() {
      if (!FC.quests) {
        root.innerHTML = '<section class="page"><div class="card"><p>Không tải được dữ liệu nhiệm vụ NPC.</p></div></section>';
        return;
      }

      const allQuests = FC.quests.getQuests();
      const summary = FC.quests.getNpcSummary(allQuests);
      const dailyList = allQuests.filter((q) => q.type === 'daily');
      const dailyClaimedCount = dailyList.filter((q) => q.status === 'claimed').length;
      const dailyAvailable = dailyList.filter((q) => q.status === 'available');
      const readyList = allQuests.filter((q) => q.status === 'ready');
      const activeList = allQuests.filter((q) => q.status === 'active');
      const totalClaimed = allQuests.filter((q) => q.status === 'claimed').length;

      const currentSum = summary.find((s) => s.npc.id === selectedNpcId) || summary[0];
      const npc = currentSum.npc;
      const npcQuests = allQuests.filter((q) => q.npc === npc.id);
      const npcDaily = npcQuests.filter((q) => q.type === 'daily');
      const npcStory = npcQuests.filter((q) => q.type === 'story');
      const allNpcDone = npcQuests.every((q) => q.status === 'claimed');

      const dialogueText = currentSum.ready > 0
        ? npc.readyLine
        : allNpcDone
          ? npc.doneLine
          : npc.greet;

      const journalItems = [
        ...readyList,
        ...activeList,
      ];

      document.title = 'Làng Nhiệm Vụ NPC — ThreeStick Education';

      root.innerHTML = `
        <section class="page quest-page">
          <div class="quest-hero">
            <div class="quest-hero__info">
              <span class="hero-banner__badge">✦ MINECRAFT VILLAGE QUESTS</span>
              <h1 class="page-title" style="color:#FFFFFF;margin-top:8px">Làng Nhiệm Vụ NPC</h1>
              <p class="hero-banner__desc" style="margin-top:6px">
                Trò chuyện với 5 dân làng Minecraft để nhận nhiệm vụ hằng ngày &amp; chuỗi cốt truyện, tích lũy XP tăng Rank Quặng, Mảnh Quặng và Rương báu.
              </p>
              <div class="quest-hero__actions">
                ${dailyAvailable.length > 0
                  ? `<button type="button" class="btn btn--orange btn--sm" id="accept-all-daily"><i data-lucide="scroll"></i>Nhận tất cả Nhiệm vụ ngày (${dailyAvailable.length})</button>`
                  : ''}
                <a href="#/achievements" class="btn btn--secondary btn--sm"><i data-lucide="trophy"></i>Xem 100 Thành tựu</a>
              </div>
            </div>

            <div class="quest-stats-row">
              <div class="quest-stat-box ${readyList.length > 0 ? 'is-highlight' : ''}">
                <strong>${readyList.length}</strong>
                <span>Chờ trả thưởng</span>
              </div>
              <div class="quest-stat-box">
                <strong>${activeList.length}</strong>
                <span>Đang làm</span>
              </div>
              <div class="quest-stat-box">
                <strong>${dailyClaimedCount}/${dailyList.length}</strong>
                <span>Hằng ngày</span>
              </div>
              <div class="quest-stat-box">
                <strong>${totalClaimed}/${allQuests.length}</strong>
                <span>Đã hoàn thành</span>
              </div>
            </div>
          </div>

          <div class="toolbar">
            <div class="chips" role="tablist" aria-label="Chế độ xem nhiệm vụ">
              <button type="button" class="chip ${viewTab === 'village' ? 'is-active' : ''}" data-qtab="village">
                Quảng trường Làng (5 NPC)
              </button>
              <button type="button" class="chip ${viewTab === 'active' ? 'is-active' : ''}" data-qtab="active">
                Nhật ký Nhiệm vụ (${activeList.length} đang làm / ${readyList.length} chờ trả)
              </button>
            </div>
          </div>

          ${viewTab === 'village' ? `
            <div class="npc-roster" role="tablist" aria-label="Chọn dân làng NPC">
              ${summary.map((s) => {
                const isSel = s.npc.id === npc.id;
                let marker = '';
                if (s.ready > 0) {
                  marker = `<span class="npc-marker npc-marker--ready" title="Có ${s.ready} nhiệm vụ chờ trả thưởng">?</span>`;
                } else if (s.available > 0) {
                  marker = `<span class="npc-marker npc-marker--avail" title="Có ${s.available} nhiệm vụ mới">!</span>`;
                }
                return `
                  <button type="button" class="npc-card ${isSel ? 'is-selected' : ''}" data-npc="${esc(s.npc.id)}" role="tab" aria-selected="${isSel}">
                    ${marker}
                    <div class="npc-card__sprite">${FC.quests.renderNpc(s.npc.id, 56)}</div>
                    <strong class="npc-card__name">${esc(s.npc.name)}</strong>
                    <span class="npc-card__role">${esc(s.npc.role)}</span>
                    <span class="npc-card__focus">${esc(s.npc.focus)}</span>
                    <div class="npc-card__foot">
                      <span class="badge badge--muted">${s.claimed}/${s.storyTotal} cốt truyện</span>
                      ${s.active > 0 ? `<span class="badge badge--blue">${s.active} đang làm</span>` : ''}
                    </div>
                  </button>`;
              }).join('')}
            </div>

            <div class="npc-stage">
              <div class="npc-stage__pedestal">
                <div class="npc-stage__sprite-wrap">${FC.quests.renderNpc(npc.id, 92)}</div>
                <div class="npc-stage__identity">
                  <h2>${esc(npc.name)}</h2>
                  <p>${esc(npc.role)} · ${esc(npc.focus)}</p>
                  <a href="${esc(npc.go)}" class="btn btn--primary btn--sm"><i data-lucide="arrow-right"></i>${esc(npc.goLabel)}</a>
                </div>
              </div>
              <div class="npc-dialogue">
                <div class="npc-dialogue__tag">Lời nhắn từ ${esc(npc.name)}</div>
                <p class="npc-dialogue__text">“${esc(dialogueText)}”</p>
                <div class="npc-dialogue__summary">
                  ${currentSum.ready > 0 ? `<span class="badge badge--warning">${currentSum.ready} nhiệm vụ sẵn sàng nhận thưởng!</span>` : ''}
                  ${currentSum.active > 0 ? `<span class="badge badge--blue">${currentSum.active} đang thực hiện</span>` : ''}
                  ${currentSum.available > 0 ? `<span class="badge badge--purple">${currentSum.available} nhiệm vụ mới có thể nhận</span>` : ''}
                </div>
              </div>
            </div>

            <div class="quest-section">
              <div class="section-head">
                <div>
                  <h2>Nhiệm vụ Hằng ngày</h2>
                  <p class="page-subtitle">Làm mới mỗi ngày lúc 00:00 — Hoàn thành cả 5 nhiệm vụ trong ngày để mở thành tựu đặc biệt</p>
                </div>
              </div>
              <div class="quest-grid">
                ${npcDaily.map((q) => renderQuestCard(q, npc)).join('')}
              </div>
            </div>

            <div class="quest-section">
              <div class="section-head">
                <div>
                  <h2>Chuỗi Nhiệm vụ Cốt truyện (${currentSum.claimed}/${currentSum.storyTotal})</h2>
                  <p class="page-subtitle">Hoàn thành từng nhiệm vụ để mở khóa thử thách tiếp theo và phần thưởng Rương giá trị cao hơn</p>
                </div>
              </div>
              <div class="quest-grid">
                ${npcStory.map((q, idx) => renderQuestCard(q, npc, { stepNum: idx + 1 })).join('')}
              </div>
            </div>
          ` : `
            <div class="quest-section">
              ${journalItems.length ? `
                <div class="quest-grid">
                  ${journalItems.map((q) => renderQuestCard(q, FC.quests.getNpc(q.npc), { showNpcBadge: true })).join('')}
                </div>
              ` : `
                <div class="empty-state card">
                  <div class="empty-state__icon"><i data-lucide="scroll"></i></div>
                  <h3>Nhật ký nhiệm vụ đang trống</h3>
                  <p>Hãy quay lại Quảng trường Làng, chọn một dân làng NPC và bấm “Nhận nhiệm vụ” để bắt đầu theo dõi tiến độ!</p>
                  <div class="empty-state__actions">
                    <button type="button" class="btn btn--primary" data-qtab="village"><i data-lucide="users"></i>Về Quảng trường Làng</button>
                    ${dailyAvailable.length > 0 ? `<button type="button" class="btn btn--orange" id="accept-all-daily"><i data-lucide="scroll"></i>Nhận nhanh ${dailyAvailable.length} Nhiệm vụ ngày</button>` : ''}
                  </div>
                </div>
              `}
            </div>
          `}
        </section>`;

      renderIcons();
    }

    root.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-qtab]');
      if (tabBtn) {
        viewTab = tabBtn.dataset.qtab;
        render();
        return;
      }

      const npcBtn = e.target.closest('[data-npc]');
      if (npcBtn) {
        selectedNpcId = npcBtn.dataset.npc;
        viewTab = 'village';
        render();
        return;
      }

      const jumpBtn = e.target.closest('[data-jump-npc]');
      if (jumpBtn) {
        selectedNpcId = jumpBtn.dataset.jumpNpc;
        viewTab = 'village';
        render();
        return;
      }

      const acceptAllBtn = e.target.closest('#accept-all-daily');
      if (acceptAllBtn) {
        const dailyAvail = FC.quests.getQuests().filter((q) => q.type === 'daily' && q.status === 'available');
        let acceptedCount = 0;
        dailyAvail.forEach((q) => {
          const r = FC.quests.accept(q.id);
          if (r.ok) acceptedCount += 1;
        });
        if (acceptedCount > 0) {
          toast(`Đã nhận ${acceptedCount} nhiệm vụ hằng ngày!`, 'success');
          render();
        }
        return;
      }

      const acceptBtn = e.target.closest('[data-accept]');
      if (acceptBtn) {
        const res = FC.quests.accept(acceptBtn.dataset.accept);
        if (res.ok) {
          toast(`Đã nhận nhiệm vụ: ${res.quest.title}`, 'success');
          render();
        } else {
          toast(res.error || 'Không thể nhận nhiệm vụ', 'error');
        }
        return;
      }

      const claimBtn = e.target.closest('[data-claim]');
      if (claimBtn) {
        const res = FC.quests.claim(claimBtn.dataset.claim);
        if (res.ok) {
          FC.sfx?.victory?.();
          toast(`Hoàn thành! Nhận được: ${res.gained.join(', ')}`, 'success');
          render();
        } else {
          toast(res.error || 'Chưa thể trả nhiệm vụ', 'error');
        }
      }
    });

    const unsubStore = FC.store.subscribe(() => render());
    render();

    return {
      destroy() {
        unsubStore();
        document.title = 'ThreeStick Education — Học từ vựng tiếng Anh phong cách Minecraft';
      },
    };
  }

  FC.views = FC.views || {};
  FC.views.quests = { mount };
})(window.FC);
