/* ==========================================================================
   views/character.js — Túi Đồ Trang Bị Kéo Thả Minecraft & Rank Quặng
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, toast, renderIcons } = FC.utils;

  function mount(root) {
    let draft = FC.character.getConfig();
    let activeCat = 'all';
    let showSkinDrawer = false;
    let skinTab = 'appearance';
    let dragInfo = null; // { itemId, slot, source: 'inv' | 'equip' }
    let rotX = -8;
    let rotY = -24;
    let autoSpin = false;
    let spinRaf = null;
    let spinLastTs = 0;
    let rotateDrag = null; // { startX, startY, baseX, baseY }

    function applyRigTransform() {
      const rig = root.querySelector('.mc3d-rig');
      if (!rig) return;
      rig.style.setProperty('--rx', `${rotX}deg`);
      rig.style.setProperty('--ry', `${rotY}deg`);
    }

    function stopAutoSpin(syncUi = false) {
      autoSpin = false;
      if (spinRaf) {
        cancelAnimationFrame(spinRaf);
        spinRaf = null;
      }
      if (syncUi) {
        const btn = root.querySelector('[data-cam="spin"]');
        if (btn) btn.classList.remove('is-active');
      }
    }

    function startAutoSpin() {
      stopAutoSpin(false);
      autoSpin = true;
      spinLastTs = performance.now();
      const tick = (now) => {
        if (!autoSpin) return;
        const dt = Math.min(0.05, (now - spinLastTs) / 1000);
        spinLastTs = now;
        rotY = (rotY + dt * 48) % 360;
        applyRigTransform();
        spinRaf = requestAnimationFrame(tick);
      };
      spinRaf = requestAnimationFrame(tick);
    }

    function hasUnsavedChanges() {
      return JSON.stringify(draft) !== JSON.stringify(FC.character.getConfig());
    }

    function isEquipped(itemId) {
      const it = FC.character.getItem(itemId);
      return Boolean(it && draft[it.slot] === it.id);
    }

    function renderEquipSlot(slotKey) {
      const itemId = draft[slotKey];
      const item = itemId && itemId !== 'none' ? FC.character.getItem(itemId) : null;
      const slotLabel = FC.character.SLOT_LABELS[slotKey] || slotKey;
      const tipText = item
        ? `${item.name} (${slotLabel}) — Bấm hoặc kéo ra để tháo`
        : `Ô ${slotLabel} (Trống) — Kéo vật phẩm vào đây`;

      return `
        <div class="mc-inv-slot mc-inv-slot--equip ${item ? 'is-filled' : 'is-empty'}"
             data-equip-slot="${slotKey}"
             data-mc-tip="${esc(tipText)}"
             ${item ? `draggable="true" data-drag-item="${esc(item.id)}" data-drag-slot="${slotKey}" data-drag-source="equip"` : ''}
             role="button"
             tabindex="0"
             aria-label="${esc(tipText)}">
          ${item ? FC.character.renderItemIcon(item.id, 34) : FC.character.renderSlotPlaceholder(slotKey, 26)}
        </div>`;
    }

    function renderInvSlot(item) {
      if (!item) {
        return '<div class="mc-inv-slot is-empty" aria-hidden="true"></div>';
      }
      const equipped = isEquipped(item.id);
      const statText = item.armor ? `+${item.armor} Giáp` : item.damage ? `+${item.damage} Công` : '';
      const tipText = `${item.name}${statText ? ` (${statText})` : ''} — ${item.desc}`;

      return `
        <div class="mc-inv-slot ${equipped ? 'is-equipped' : ''}"
             draggable="true"
             data-inv-item="${esc(item.id)}"
             data-drag-item="${esc(item.id)}"
             data-drag-slot="${item.slot}"
             data-drag-source="inv"
             data-mc-tip="${esc(tipText)}"
             role="button"
             tabindex="0"
             aria-label="${esc(item.name)}">
          ${FC.character.renderItemIcon(item.id, 34)}
          ${equipped ? '<span class="mc-slot-check" aria-hidden="true">✓</span>' : ''}
        </div>`;
    }

    function renderChestVault() {
      if (!FC.rewards) return '';
      const inv = FC.rewards.getInventory();
      const totalChests = FC.rewards.getTotalChests();
      const isAdmin = Boolean(FC.cloud?.isAdmin?.());

      return `
        <div class="card mc-chest-vault">
          <div class="card__head">
            <div>
              <h2 class="card__title">Kho Rương Phần Thưởng (${totalChests} rương)</h2>
              <p class="card__sub">Kiếm Rương bằng cách ôn Flashcard, làm Quiz và vượt ải 66 Biomes Phiêu lưu</p>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <span class="badge badge--warning" title="Mảnh Quặng tích từ vật phẩm mở trùng">💎 ${inv.shards.toLocaleString('vi-VN')} Mảnh</span>
              <span class="badge badge--blue">Đã sưu tầm ${inv.ownedItems.length}/${FC.character.ITEMS.length} món</span>
              <button type="button" class="btn btn--secondary btn--sm" id="mc-view-rates">
                <i data-lucide="percent"></i>Tỉ lệ rương
              </button>
              ${isAdmin ? '<button type="button" class="btn btn--ghost btn--sm" id="mc-admin-grant-chests"><i data-lucide="sparkles"></i>+1 mỗi Rương (Admin)</button>' : ''}
            </div>
          </div>

          <div class="mc-chest-grid">
            ${FC.rewards.CHESTS.map((ch) => {
              const count = inv.chests[ch.id] || 0;
              const canCraft = Boolean(ch.shardCost && inv.shards >= ch.shardCost);
              return `
                <article class="mc-chest-card ${count > 0 ? 'has-chest' : 'is-empty'}" style="--chest-color:${ch.color}">
                  <div class="mc-chest-card__top">
                    <div class="mc-chest-card__icon">${FC.rewards.renderChestIcon(ch.id, 38)}</div>
                    <span class="mc-chest-count">×${count}</span>
                  </div>
                  <strong class="mc-chest-card__name">${esc(ch.name)}</strong>
                  <div class="mc-chest-card__actions">
                    <button type="button" class="btn ${count > 0 ? 'btn--primary' : 'btn--ghost'} btn--sm btn--block" data-open-chest="${esc(ch.id)}" ${count > 0 ? '' : 'disabled'}>
                      ${count > 0 ? 'Mở Rương' : 'Chưa có'}
                    </button>
                    ${ch.shardCost ? `
                      <button type="button" class="btn btn--secondary btn--sm btn--block" data-craft-chest="${esc(ch.id)}" ${canCraft ? '' : 'disabled'} title="Đổi ${ch.shardCost} Mảnh Quặng lấy 1 ${esc(ch.name)}">
                        Đổi ${ch.shardCost} 💎
                      </button>` : ''}
                  </div>
                </article>`;
            }).join('')}
          </div>
        </div>`;
    }

    function renderSkinGroup(title, key, items, type = 'chip') {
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

    function renderSkinDrawer() {
      if (!showSkinDrawer) return '';
      const opts = FC.character.OPTIONS;
      return `
        <div class="mc-skin-drawer">
          <div class="mc-skin-drawer__head">
            <div class="studio-tabs" role="tablist">
              <button type="button" class="tab ${skinTab === 'appearance' ? 'is-active' : ''}" data-skin-tab="appearance">Ngoại hình & Tóc</button>
              <button type="button" class="tab ${skinTab === 'base' ? 'is-active' : ''}" data-skin-tab="base">Áo cơ bản, Cape & Nền</button>
              <button type="button" class="tab ${skinTab === 'presets' ? 'is-active' : ''}" data-skin-tab="presets">Bộ mẫu (Presets)</button>
            </div>
            <button type="button" class="icon-btn icon-btn--sm" id="mc-close-drawer" aria-label="Đóng bảng ngoại hình"><i data-lucide="x"></i></button>
          </div>

          <div class="mc-skin-drawer__body">
            ${skinTab === 'appearance' ? `
              ${renderSkinGroup('Màu da', 'skin', opts.skins, 'swatch')}
              ${renderSkinGroup('Kiểu tóc', 'hairStyle', opts.hairStyles, 'chip')}
              ${renderSkinGroup('Màu tóc', 'hairColor', opts.hairColors, 'swatch')}
              ${renderSkinGroup('Đôi mắt & Kính', 'eyes', opts.eyes, 'chip')}
            ` : skinTab === 'base' ? `
              ${renderSkinGroup('Áo mặc trong (khi chưa mặc giáp)', 'shirt', opts.shirts, 'chip')}
              ${renderSkinGroup('Quần cơ bản (khi chưa mặc giáp)', 'pants', opts.pants, 'chip')}
              ${renderSkinGroup('Áo choàng (Cape)', 'cape', opts.capes, 'chip')}
              ${renderSkinGroup('Khung nền Avatar', 'bg', opts.bgs, 'chip')}
            ` : `
              <div class="char-presets">
                <span class="field__label">Mẫu ngoại hình (Da, Tóc, Áo cơ bản, Cape)</span>
                <div class="char-option-grid">
                  ${FC.character.PRESETS.map((p) => `<button type="button" class="btn btn--secondary btn--sm" data-preset="${esc(p.id)}">${esc(p.name)}</button>`).join('')}
                </div>
              </div>
            `}
          </div>
        </div>`;
    }

    function renderOreLadder(rankInfo) {
      const tiers = FC.ranks?.TIERS || [];
      return `
        <div class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">Hệ thống ${tiers.length} Bậc Rank Minecraft</h2>
              <p class="card__sub">Tích luỹ XP từ Flashcard, Ôn tập SRS và 66 Biomes Phiêu lưu để thăng hạng từ Đất, Gỗ, Đá đến Kim Cương & Netherite</p>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <span class="badge badge--blue">${rankInfo.xp.toLocaleString('vi-VN')} XP</span>
              <a href="#/leaderboard" class="btn btn--secondary btn--sm"><i data-lucide="crown"></i>Bảng Rank</a>
            </div>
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
      const ownedSet = FC.rewards ? FC.rewards.getOwnedSet() : new Set();
      draft = FC.character.sanitizeEquipped(draft, ownedSet);
      const stats = FC.character.getGearStats(draft);
      const dirty = hasUnsavedChanges();

      const ownedItems = FC.character.ITEMS.filter((it) => ownedSet.has(it.id));
      const hotbarPool = ownedItems.filter((it) => it.slot === 'weapon' || it.slot === 'shield').slice(0, 9);
      const hotbarSet = new Set(hotbarPool.map((it) => it.id));
      const mainItems = activeCat === 'all'
        ? ownedItems.filter((it) => !hotbarSet.has(it.id))
        : ownedItems.filter((it) => it.category === activeCat);

      const paddedHotbar = [];
      for (let i = 0; i < 9; i++) {
        paddedHotbar.push(hotbarPool[i] || null);
      }

      const totalGridSlots = Math.max(27, Math.ceil(Math.max(1, mainItems.length) / 9) * 9);
      const paddedMain = [];
      for (let i = 0; i < totalGridSlots; i++) {
        paddedMain.push(mainItems[i] || null);
      }

      document.title = 'Túi Đồ Nhân Vật & Rương Phần Thưởng — ThreeStick Education';

      root.innerHTML = `
        <section class="page">
          <header class="page-head">
            <div>
              <span class="eyebrow">MINECRAFT LOOT & SURVIVAL INVENTORY</span>
              <h1 class="page-title">Rương Phần Thưởng & Túi Đồ Nhân Vật</h1>
              <p class="page-subtitle">Mở Rương nhận từ luyện tập và Phiêu lưu để sưu tầm ${FC.character.ITEMS.length} món Áo giáp, Vũ khí, Khiên Banner rồi kéo thả lên nhân vật!</p>
            </div>
            <div class="page-head__actions">
              <a href="#/" class="btn btn--ghost"><i data-lucide="home"></i>Trang chủ</a>
            </div>
          </header>

          ${renderChestVault()}

          <!-- Cửa sổ Inventory Minecraft cổ điển -->
          <div class="mc-inv-window">
            <div class="mc-inv-top">
              <!-- Cột 4 ô Giáp bên trái -->
              <div class="mc-inv-armor" aria-label="Ô trang bị giáp">
                ${renderEquipSlot('helmet')}
                ${renderEquipSlot('chestplate')}
                ${renderEquipSlot('leggings')}
                ${renderEquipSlot('boots')}
              </div>

              <!-- Khung nền đen hiển thị nhân vật 3D xoay 360° (cũng là vùng Drop tự động!) -->
              <div class="mc-inv-viewport" id="mc-drop-character" data-drop-auto="1" title="Kéo nhân vật để xoay 360° hoặc kéo thả trang bị vào để mặc">
                ${FC.character.renderFullBody3D(draft, { rotX, rotY })}
                <div class="mc3d-controls" aria-label="Điều khiển góc nhìn 3D">
                  <button type="button" class="mc3d-btn" data-cam="front" title="Góc mặt trước">Trước</button>
                  <button type="button" class="mc3d-btn" data-cam="back" title="Xem mặt sau &amp; Áo choàng">Sau</button>
                  <button type="button" class="mc3d-btn ${autoSpin ? 'is-active' : ''}" data-cam="spin" title="Bật/tắt tự xoay 360°">Xoay 360°</button>
                </div>
              </div>

              <!-- 2 ô tay trái (Khiên Banner) & tay phải (Vũ khí) -->
              <div class="mc-inv-hands">
                <div class="mc-inv-hand-col">
                  <span class="mc-slot-tag">Khiên</span>
                  ${renderEquipSlot('shield')}
                </div>
                <div class="mc-inv-hand-col">
                  <span class="mc-slot-tag">Vũ khí</span>
                  ${renderEquipSlot('weapon')}
                </div>
              </div>

              <!-- Khu vực chỉ số, Sách tùy chỉnh ngoại hình & nút lưu -->
              <div class="mc-inv-side">
                <div class="mc-inv-side__head">
                  <div>
                    <strong class="mc-inv-player-name">${esc(settings.userName || 'Vocabulary Explorer')}</strong>
                    <span class="mc-inv-sub">@${esc(settings.username || 'threestick_edu')}</span>
                  </div>
                  ${FC.ranks.renderBadge(rankInfo.xp)}
                </div>

                <div class="mc-inv-stats">
                  <span class="mc-stat-pill" title="Tổng điểm Giáp">🛡 Giáp: <strong>${stats.armorPoints}/24</strong></span>
                  <span class="mc-stat-pill" title="Giảm sát thương nhận vào trong Đấu Trường PvP và Đánh Boss Phiêu lưu">🛡 Giảm ST: <strong>-${stats.damageReductionPct}%</strong></span>
                  <span class="mc-stat-pill" title="Sát thương vũ khí">⚔ Công: <strong>${stats.attackDamage}</strong></span>
                  <span class="mc-stat-pill" title="Số món đang mặc">🎒 Đang mặc: <strong>${stats.equippedCount}/6</strong></span>
                </div>

                <div class="mc-inv-rank-bar">
                  <div class="mc-inv-rank-bar__top">
                    <span>${rankInfo.next ? `Lên Rank ${esc(rankInfo.next.name)}` : 'Hạng tối đa: Netherite'}</span>
                    <strong>${rankInfo.next ? `${rankInfo.xpIntoRank.toLocaleString('vi-VN')}/${rankInfo.span.toLocaleString('vi-VN')} XP` : 'MAX'}</strong>
                  </div>
                  <div class="progress progress--success"><div class="progress__bar" style="width:${rankInfo.percent}%"></div></div>
                </div>

                <div class="mc-inv-controls">
                  <button type="button"
                          class="mc-recipe-book-btn ${showSkinDrawer ? 'is-active' : ''}"
                          id="mc-toggle-skin"
                          title="Mở sách tùy chỉnh Da, Tóc, Mắt, Áo choàng & Mẫu nhân vật">
                    ${FC.character.renderItemIcon('book', 24)}
                    <span>Ngoại hình</span>
                  </button>
                  <button type="button" class="btn btn--secondary btn--sm" id="char-random" title="Ngẫu nhiên toàn bộ trang bị">
                    <i data-lucide="dice-5"></i>Ngẫu nhiên
                  </button>
                  <button type="button" class="btn btn--ghost btn--sm" id="char-unequip-all" title="Tháo toàn bộ trang bị">
                    <i data-lucide="eraser"></i>Tháo hết
                  </button>
                  <button type="button" class="btn btn--primary btn--sm" id="char-save">
                    <i data-lucide="save"></i>${dirty ? 'Lưu *' : 'Đã lưu'}
                  </button>
                </div>

                ${cloud.hasSession && cloud.profile?.avatar_url ? `
                  <label class="mc-avatar-toggle">
                    <input type="checkbox" id="char-use-avatar" ${draft.useCustomAvatar !== false ? 'checked' : ''} />
                    <span>Dùng nhân vật làm Avatar</span>
                  </label>` : ''}
                ${cloud.guest ? '<p class="mc-guest-hint">Khách: trang bị chỉ hiển thị trong phiên này (đăng nhập để lưu lâu dài).</p>' : ''}
              </div>
            </div>

            ${renderSkinDrawer()}

            <!-- Thanh lọc kho đồ -->
            <div class="mc-inv-toolbar">
              <div class="mc-inv-tabs" role="tablist">
                <button type="button" class="mc-cat-btn ${activeCat === 'all' ? 'is-active' : ''}" data-cat="all">Tất cả</button>
                <button type="button" class="mc-cat-btn ${activeCat === 'armor' ? 'is-active' : ''}" data-cat="armor">Áo giáp</button>
                <button type="button" class="mc-cat-btn ${activeCat === 'weapon' ? 'is-active' : ''}" data-cat="weapon">Vũ khí</button>
                <button type="button" class="mc-cat-btn ${activeCat === 'shield' ? 'is-active' : ''}" data-cat="shield">Khiên Banner</button>
              </div>
              <span class="mc-inv-drag-hint">Kéo thả lên nhân vật/ô giáp hoặc bấm để mặc</span>
            </div>

            <!-- Kho đồ 9 cột phía dưới (Drop vào đây để tháo trang bị đang mặc) -->
            <div class="mc-inv-storage" id="mc-drop-unequip">
              ${ownedItems.length === 0 ? `
                <div class="mc-inv-empty-banner">
                  <div>
                    <strong>Kho đồ hiện đang trống (0 / ${FC.character.ITEMS.length} vật phẩm)</strong>
                    <p>Hãy ôn Flashcard, làm Quiz hoặc chơi chế độ Phiêu lưu để tìm Rương Gỗ → Rương Netherite và mở khóa trang bị!</p>
                  </div>
                  <div class="mc-inv-empty-banner__links">
                    <a href="#/study" class="btn btn--primary btn--sm">Học Flashcard</a>
                    <a href="#/quiz" class="btn btn--secondary btn--sm">Làm Quiz</a>
                    <a href="#/adventure" class="btn btn--orange btn--sm">Phiêu lưu 66 Biomes</a>
                  </div>
                </div>` : ''}
              <div class="mc-inv-grid" aria-label="Kho trang bị">
                ${paddedMain.map(renderInvSlot).join('')}
              </div>

              <!-- Thanh Hotbar 9 ô dưới cùng -->
              <div class="mc-inv-hotbar" aria-label="Thanh trang bị nhanh Hotbar">
                ${paddedHotbar.map(renderInvSlot).join('')}
              </div>
            </div>
          </div>

          <!-- Tooltip nổi kiểu Minecraft -->
          <div class="mc-tooltip" id="mc-tooltip" hidden></div>

          ${renderOreLadder(rankInfo)}
        </section>`;

      renderIcons();
    }

    function clearDragHighlights() {
      root.querySelectorAll('.is-valid-drop, .is-drag-over').forEach((el) => {
        el.classList.remove('is-valid-drop', 'is-drag-over');
      });
    }

    function equipItem(itemId) {
      const it = FC.character.getItem(itemId);
      if (!it) return;
      draft = FC.character.normalizeConfig({ ...draft, [it.slot]: it.id });
      render();
      const vp = root.querySelector('.mc-inv-viewport');
      const preset = it.rarity === 'legendary' ? 'enchant' : it.rarity === 'epic' ? 'diamond' : 'gold';
      FC.adventureSfx?.play?.click?.();
      FC.fx?.burstFromEl?.(vp, preset, 14);
      if (vp) {
        vp.classList.remove('is-equip-flash');
        void vp.offsetWidth;
        vp.classList.add('is-equip-flash');
        setTimeout(() => vp.classList.remove('is-equip-flash'), 450);
      }
    }

    function unequipSlot(slotKey) {
      if (!FC.character.SLOT_LABELS[slotKey]) return;
      if (draft[slotKey] === 'none') return;
      draft = FC.character.normalizeConfig({ ...draft, [slotKey]: 'none' });
      render();
    }

    /* ---------------- Drag & Drop ---------------- */

    root.addEventListener('dragstart', (e) => {
      const el = e.target.closest('[data-drag-item]');
      if (!el) return;
      const itemId = el.dataset.dragItem;
      const slot = el.dataset.dragSlot;
      const source = el.dataset.dragSource || 'inv';
      dragInfo = { itemId, slot, source };

      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', itemId);
      }

      const tip = root.querySelector('#mc-tooltip');
      if (tip) tip.hidden = true;

      if (source === 'inv') {
        root.querySelector(`[data-equip-slot="${slot}"]`)?.classList.add('is-valid-drop');
        root.querySelector('#mc-drop-character')?.classList.add('is-valid-drop');
      } else {
        root.querySelector('#mc-drop-unequip')?.classList.add('is-valid-drop');
      }
    });

    root.addEventListener('dragend', () => {
      dragInfo = null;
      clearDragHighlights();
    });

    root.addEventListener('dragover', (e) => {
      if (!dragInfo) return;
      const equipTarget = e.target.closest('[data-equip-slot]');
      const charTarget = e.target.closest('#mc-drop-character');
      const unequipTarget = e.target.closest('#mc-drop-unequip');

      if (dragInfo.source === 'inv' && (equipTarget || charTarget)) {
        e.preventDefault();
        root.querySelectorAll('.is-drag-over').forEach((n) => n.classList.remove('is-drag-over'));
        (equipTarget || charTarget).classList.add('is-drag-over');
      } else if (dragInfo.source === 'equip' && unequipTarget) {
        e.preventDefault();
        unequipTarget.classList.add('is-drag-over');
      }
    });

    root.addEventListener('dragleave', (e) => {
      const box = e.target.closest('[data-equip-slot], #mc-drop-character, #mc-drop-unequip');
      if (box) box.classList.remove('is-drag-over');
    });

    root.addEventListener('drop', (e) => {
      const equipTarget = e.target.closest('[data-equip-slot]');
      const charTarget = e.target.closest('#mc-drop-character');
      const unequipTarget = e.target.closest('#mc-drop-unequip');
      if (!dragInfo) return;

      e.preventDefault();
      const currentDrag = dragInfo;
      dragInfo = null;
      clearDragHighlights();

      if (currentDrag.source === 'inv') {
        const it = FC.character.getItem(currentDrag.itemId);
        if (!it) return;
        if (charTarget) {
          equipItem(it.id);
          return;
        }
        if (equipTarget) {
          const targetSlot = equipTarget.dataset.equipSlot;
          if (it.slot !== targetSlot) {
            toast(`Vật phẩm "${it.name}" thuộc ô ${FC.character.SLOT_LABELS[it.slot]}`, 'error');
            return;
          }
          equipItem(it.id);
        }
      } else if (currentDrag.source === 'equip' && unequipTarget) {
        unequipSlot(currentDrag.slot);
      }
    });

    /* ---------------- Xoay 3D bằng chuột / chạm tay ---------------- */

    root.addEventListener('pointerdown', (e) => {
      if (dragInfo) return;
      const vp = e.target.closest('#mc-drop-character');
      if (!vp || e.target.closest('.mc3d-controls')) return;
      stopAutoSpin(true);
      rotateDrag = {
        startX: e.clientX,
        startY: e.clientY,
        baseX: rotX,
        baseY: rotY,
      };
      vp.classList.add('is-rotating');
    });

    function onWindowPointerMove(e) {
      if (!rotateDrag) return;
      const dx = e.clientX - rotateDrag.startX;
      const dy = e.clientY - rotateDrag.startY;
      rotY = rotateDrag.baseY + dx * 0.75;
      rotX = Math.max(-35, Math.min(25, rotateDrag.baseX - dy * 0.45));
      applyRigTransform();
    }

    function onWindowPointerUp() {
      if (!rotateDrag) return;
      rotateDrag = null;
      root.querySelector('#mc-drop-character')?.classList.remove('is-rotating');
    }

    window.addEventListener('pointermove', onWindowPointerMove);
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerUp);

    /* ---------------- Tooltip & Click ---------------- */

    root.addEventListener('mousemove', (e) => {
      const target = e.target.closest('[data-mc-tip]');
      const tip = root.querySelector('#mc-tooltip');
      if (!tip) return;
      if (!target || dragInfo) {
        tip.hidden = true;
        return;
      }
      tip.textContent = target.dataset.mcTip;
      tip.hidden = false;
      const offset = 14;
      const x = Math.min(window.innerWidth - tip.offsetWidth - 12, e.clientX + offset);
      const y = Math.max(8, e.clientY - tip.offsetHeight - 10);
      tip.style.left = `${Math.max(8, x)}px`;
      tip.style.top = `${y}px`;
    });

    root.addEventListener('mouseleave', () => {
      const tip = root.querySelector('#mc-tooltip');
      if (tip) tip.hidden = true;
    });

    root.addEventListener('click', (e) => {
      const camBtn = e.target.closest('[data-cam]');
      if (camBtn) {
        const mode = camBtn.dataset.cam;
        if (mode === 'front') {
          stopAutoSpin(true);
          rotX = -8;
          rotY = -24;
          applyRigTransform();
        } else if (mode === 'back') {
          stopAutoSpin(true);
          rotX = -8;
          rotY = 156;
          applyRigTransform();
        } else if (mode === 'spin') {
          if (autoSpin) stopAutoSpin(true);
          else {
            startAutoSpin();
            camBtn.classList.add('is-active');
          }
        }
        return;
      }

      if (e.target.closest('#mc-view-rates')) {
        FC.rewards?.openRatesModal?.();
        return;
      }

      if (e.target.closest('#mc-admin-grant-chests')) {
        if (FC.rewards?.grantAllTestChests?.()) {
          toast('Đã cộng +1 mỗi loại Rương (Admin Test)', 'success');
          render();
        }
        return;
      }

      const openChestBtn = e.target.closest('[data-open-chest]');
      if (openChestBtn) {
        FC.rewards?.openChestModal?.(openChestBtn.dataset.openChest, (_res, didEquip) => {
          if (didEquip) {
            draft = FC.character.getConfig();
          }
          render();
        });
        return;
      }

      const craftBtn = e.target.closest('[data-craft-chest]');
      if (craftBtn) {
        const res = FC.rewards?.craftChestWithShards?.(craftBtn.dataset.craftChest);
        if (res?.ok) {
          toast(`Đã chế tạo +1 ${res.chest.name}!`, 'success');
          render();
        } else {
          toast(res?.error || 'Chưa đủ Mảnh Quặng', 'error');
        }
        return;
      }

      const catBtn = e.target.closest('[data-cat]');
      if (catBtn) {
        activeCat = catBtn.dataset.cat;
        render();
        return;
      }

      if (e.target.closest('#mc-toggle-skin') || e.target.closest('#mc-close-drawer')) {
        showSkinDrawer = !showSkinDrawer;
        render();
        return;
      }

      const sTab = e.target.closest('[data-skin-tab]');
      if (sTab) {
        skinTab = sTab.dataset.skinTab;
        render();
        return;
      }

      const invEl = e.target.closest('[data-inv-item]');
      if (invEl) {
        const it = FC.character.getItem(invEl.dataset.invItem);
        if (!it) return;
        if (draft[it.slot] === it.id) unequipSlot(it.slot);
        else equipItem(it.id);
        return;
      }

      const eqEl = e.target.closest('[data-equip-slot]');
      if (eqEl) {
        unequipSlot(eqEl.dataset.equipSlot);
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
          draft = FC.character.normalizeConfig({ ...draft, ...(found.appearance || found.config || {}) });
          toast(`Đã áp dụng ngoại hình "${found.name}" (bấm Lưu để ghi nhớ)`, 'default');
          render();
        }
        return;
      }

      if (e.target.closest('#char-random')) {
        draft = FC.character.randomConfig(FC.rewards?.getOwnedSet?.());
        render();
        return;
      }

      if (e.target.closest('#char-unequip-all')) {
        draft = FC.character.normalizeConfig({
          ...draft,
          helmet: 'none',
          chestplate: 'none',
          leggings: 'none',
          boots: 'none',
          weapon: 'none',
          shield: 'none',
        });
        render();
        return;
      }

      if (e.target.closest('#char-save')) {
        FC.quests?.track?.('characterSaved', 1, { persist: false });
        FC.store.updateSettings({ character: draft });
        toast('Đã lưu nhân vật & trang bị Minecraft!', 'success');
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
        stopAutoSpin(false);
        window.removeEventListener('pointermove', onWindowPointerMove);
        window.removeEventListener('pointerup', onWindowPointerUp);
        window.removeEventListener('pointercancel', onWindowPointerUp);
        unsubStore();
        document.title = 'ThreeStick Education — Học từ vựng tiếng Anh phong cách Minecraft';
      },
    };
  }

  FC.views = FC.views || {};
  FC.views.character = { mount };
})(window.FC);
