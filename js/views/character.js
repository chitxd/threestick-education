/* ==========================================================================
   views/character.js — Xưởng Nhân Vật Minecraft & Lộ trình 9 Bậc Rank Quặng
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, toast, renderIcons } = FC.utils;

  function mount(root) {
    let draft = FC.character.getConfig();
    let activeTab = 'appearance';

    function hasUnsavedChanges() {
      const saved = FC.character.getConfig();
      return JSON.stringify(draft) !== JSON.stringify(saved);
    }

    function renderOptionGroup(title, key, items, type = 'chip') {
      return `
        <div class="char-group">
          <span class="field__label">${esc(title)}</span>
          <div class="${type === 'swatch' ? 'char-swatches' : 'char-option-grid'}">
            ${items
              .map((item) => {
                const active = draft[key] === item.id;
                if (type === 'swatch') {
                  return `
                    <button type="button"
                            class="char-swatch ${active ? 'is-active' : ''}"
                            data-char-key="${key}"
                            data-char-val="${esc(item.id)}"
                            style="--swatch:${esc(item.id)}"
                            title="${esc(item.name)}"
                            aria-label="${esc(item.name)}"></button>`;
                }
                return `
                  <button type="button"
                          class="chip ${active ? 'is-active' : ''}"
                          data-char-key="${key}"
                          data-char-val="${esc(item.id)}">
                    ${item.color ? `<i class="char-dot" style="background:${esc(item.color)}"></i>` : ''}
                    <span>${esc(item.name)}</span>
                  </button>`;
              })
              .join('')}
          </div>
        </div>`;
    }

    function renderControls() {
      const opts = FC.character.OPTIONS;
      if (activeTab === 'appearance') {
        return `
          ${renderOptionGroup('Màu da khối vuông', 'skin', opts.skins, 'swatch')}
          ${renderOptionGroup('Kiểu tóc', 'hairStyle', opts.hairStyles, 'chip')}
          ${renderOptionGroup('Màu tóc', 'hairColor', opts.hairColors, 'swatch')}
          ${renderOptionGroup('Đôi mắt & Kính', 'eyes', opts.eyes, 'chip')}
        `;
      }
      if (activeTab === 'outfit') {
        return `
          ${renderOptionGroup('Mũ & Giáp đầu', 'hat', opts.hats, 'chip')}
          ${renderOptionGroup('Áo & Giáp thân', 'shirt', opts.shirts, 'chip')}
          ${renderOptionGroup('Màu quần & Giáp chân', 'pants', opts.pants, 'swatch')}
        `;
      }
      return `
        ${renderOptionGroup('Áo choàng (Cape)', 'cape', opts.capes, 'chip')}
        ${renderOptionGroup('Trang bị cầm tay', 'item', opts.items, 'chip')}
        ${renderOptionGroup('Khung nền Avatar', 'bg', opts.bgs, 'chip')}
      `;
    }

    function renderOreLadder(rankInfo) {
      const tiers = FC.ranks?.TIERS || [];
      return `
        <div class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">Hệ thống 9 Bậc Rank Quặng Minecraft</h2>
              <p class="card__sub">Tích luỹ XP từ Flashcard, Ôn tập SRS và 66 Biomes Phiêu lưu để thăng hạng từ Than Đá đến Netherite</p>
            </div>
            <span class="badge badge--blue">${rankInfo.xp.toLocaleString('vi-VN')} XP</span>
          </div>

          <div class="ore-ladder">
            ${tiers
              .map((tier, idx) => {
                const isCurrent = tier.id === rankInfo.current.id;
                const isUnlocked = rankInfo.xp >= tier.minXp;
                const missing = Math.max(0, tier.minXp - rankInfo.xp);
                const statusBadge = isCurrent
                  ? '<span class="badge badge--success">Hạng hiện tại</span>'
                  : isUnlocked
                    ? '<span class="badge badge--blue">Đã mở khóa</span>'
                    : `<span class="badge badge--muted">Còn ${missing.toLocaleString('vi-VN')} XP</span>`;

                return `
                  <article class="ore-card ${isCurrent ? 'is-current' : isUnlocked ? 'is-unlocked' : 'is-locked'}"
                           style="--ore-color:${tier.color};--ore-bg:${tier.bg}">
                    <div class="ore-card__head">
                      <div class="ore-card__icon">${FC.ranks.renderOreIcon(tier.id, 38)}</div>
                      <div>
                        <span class="ore-card__tier">Bậc ${idx + 1} · ${esc(tier.nameEn)}</span>
                        <h3 class="ore-card__title">${esc(tier.name)}</h3>
                      </div>
                      ${statusBadge}
                    </div>
                    <p class="ore-card__desc">${esc(tier.desc)}</p>
                    <div class="ore-card__foot">
                      <span>Mốc mở khóa</span>
                      <strong>${tier.minXp.toLocaleString('vi-VN')} XP</strong>
                    </div>
                  </article>`;
              })
              .join('')}
          </div>
        </div>`;
    }

    function render() {
      const settings = FC.store.getSettings();
      const cloud = FC.cloud?.getSnapshot?.() || { guest: true };
      const rankInfo = FC.ranks.getCurrentRank();
      const dirty = hasUnsavedChanges();
      const bgObj = FC.character.OPTIONS.bgs.find((b) => b.id === draft.bg) || FC.character.OPTIONS.bgs[0];

      document.title = 'Nhân vật & Rank Quặng Minecraft — ThreeStick Education';

      root.innerHTML = `
        <section class="page">
          <header class="page-head">
            <div>
              <span class="eyebrow">MINECRAFT CHARACTER & ORE RANKS</span>
              <h1 class="page-title">Nhân vật & Hệ thống Rank Quặng</h1>
              <p class="page-subtitle">Tùy chỉnh ngoại hình chiến binh ThreeStick của riêng bạn và leo 9 bậc Rank quặng Minecraft.</p>
            </div>
            <div class="page-head__actions">
              <a href="#/" class="btn btn--ghost"><i data-lucide="home"></i>Trang chủ</a>
            </div>
          </header>

          <div class="char-studio">
            <!-- Bảng xem trước nhân vật -->
            <div class="card char-stage">
              <div class="char-stage__head">
                <div>
                  <h2 class="card__title">${esc(settings.userName || 'Vocabulary Explorer')}</h2>
                  <p class="card__sub">@${esc(settings.username || 'threestick_edu')}</p>
                </div>
                ${FC.ranks.renderBadge(rankInfo.xp)}
              </div>

              <div class="char-pedestal" style="--stage-bg:${esc(bgObj.fill)};--stage-top:${esc(bgObj.top)};--ore-color:${rankInfo.current.color}">
                <div class="char-pedestal__avatar" title="Avatar 16×16 hiển thị trên Navbar">
                  ${FC.character.renderAvatar(draft)}
                </div>
                <div class="char-pedestal__body">
                  ${FC.character.renderFullBody(draft)}
                </div>
              </div>

              <div class="ore-rank-strip">
                <div class="ore-rank-strip__head">
                  <span>${rankInfo.next ? `Hạng tiếp theo: <strong>${esc(rankInfo.next.name)}</strong>` : 'Đạt hạng tối đa: <strong>Netherite</strong>'}</span>
                  <strong>${rankInfo.next ? `${rankInfo.xpIntoRank.toLocaleString('vi-VN')} / ${rankInfo.span.toLocaleString('vi-VN')} XP` : 'MAX'}</strong>
                </div>
                <div class="progress progress--lg progress--success">
                  <div class="progress__bar" style="width:${rankInfo.percent}%"></div>
                </div>
                <p class="ore-rank-strip__hint">
                  ${rankInfo.next ? `Cần thêm <strong>${rankInfo.xpRemaining.toLocaleString('vi-VN')} XP</strong> để lên Rank ${esc(rankInfo.next.name)}` : 'Bạn đã chinh phục đỉnh cao Netherite!'}
                </p>
              </div>

              <div class="char-presets">
                <span class="field__label">Mẫu có sẵn (Presets)</span>
                <div class="char-option-grid">
                  ${FC.character.PRESETS.map((p) => `<button type="button" class="btn btn--ghost btn--sm" data-preset="${esc(p.id)}">${esc(p.name)}</button>`).join('')}
                </div>
              </div>

              ${cloud.hasSession && cloud.profile?.avatar_url ? `
                <label class="toggle-chip">
                  <input type="checkbox" id="char-use-avatar" ${draft.useCustomAvatar !== false ? 'checked' : ''} />
                  <span>Dùng nhân vật Minecraft này làm Avatar</span>
                </label>` : ''}

              ${cloud.guest ? '<p class="char-guest-note">Chế độ Khách: nhân vật chỉ hiển thị trong phiên hiện tại. Đăng nhập để lưu lâu dài!</p>' : ''}

              <div class="char-stage__actions">
                <button type="button" class="btn btn--secondary" id="char-random">
                  <i data-lucide="dice-5"></i>Ngẫu nhiên
                </button>
                <button type="button" class="btn btn--primary" id="char-save">
                  <i data-lucide="save"></i>${dirty ? 'Lưu nhân vật *' : 'Đã lưu nhân vật'}
                </button>
              </div>
            </div>

            <!-- Bảng tùy chỉnh chi tiết -->
            <div class="card char-customizer">
              <div class="studio-tabs" role="tablist">
                <button type="button" class="tab ${activeTab === 'appearance' ? 'is-active' : ''}" data-char-tab="appearance">
                  <i data-lucide="smile"></i><span>Ngoại hình</span>
                </button>
                <button type="button" class="tab ${activeTab === 'outfit' ? 'is-active' : ''}" data-char-tab="outfit">
                  <i data-lucide="shirt"></i><span>Trang phục</span>
                </button>
                <button type="button" class="tab ${activeTab === 'gear' ? 'is-active' : ''}" data-char-tab="gear">
                  <i data-lucide="sword"></i><span>Trang bị & Nền</span>
                </button>
              </div>

              <div class="char-controls">
                ${renderControls()}
              </div>
            </div>
          </div>

          ${renderOreLadder(rankInfo)}
        </section>`;

      renderIcons();
    }

    root.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-char-tab]');
      if (tab) {
        activeTab = tab.dataset.charTab;
        render();
        return;
      }

      const opt = e.target.closest('[data-char-key]');
      if (opt) {
        draft = FC.character.normalizeConfig({
          ...draft,
          [opt.dataset.charKey]: opt.dataset.charVal,
        });
        render();
        return;
      }

      const preset = e.target.closest('[data-preset]');
      if (preset) {
        const found = FC.character.PRESETS.find((p) => p.id === preset.dataset.preset);
        if (found) {
          draft = FC.character.normalizeConfig(found.config);
          toast(`Đã áp dụng mẫu ${found.name} (bấm Lưu để ghi nhớ)`, 'default');
          render();
        }
        return;
      }

      if (e.target.closest('#char-random')) {
        draft = FC.character.randomConfig();
        render();
        return;
      }

      if (e.target.closest('#char-save')) {
        FC.store.updateSettings({ character: draft });
        toast('Đã lưu nhân vật Minecraft của bạn!', 'success');
        render();
      }
    });

    root.addEventListener('change', (e) => {
      if (e.target.id === 'char-use-avatar') {
        draft = FC.character.normalizeConfig({
          ...draft,
          useCustomAvatar: e.target.checked,
        });
        render();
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
  FC.views.character = { mount };
})(window.FC);
