/* ==========================================================================
   rewards.js — Hệ thống Rương Phần Thưởng Minecraft (7 Bậc Rương & Tỉ Lệ Rớt Đồ)
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const RARITIES = {
    common: { id: 'common', name: 'Thường', color: '#CBD5E1', bg: '#2B303A', shardValue: 10 },
    uncommon: { id: 'uncommon', name: 'Khá hiếm', color: '#4ADE80', bg: '#163622', shardValue: 20 },
    rare: { id: 'rare', name: 'Hiếm', color: '#60A5FA', bg: '#152B49', shardValue: 35 },
    epic: { id: 'epic', name: 'Sử thi', color: '#C084FC', bg: '#2D1A45', shardValue: 60 },
    legendary: { id: 'legendary', name: 'Huyền thoại', color: '#F5C518', bg: '#3B2B0D', shardValue: 100 },
  };

  const CHESTS = [
    {
      id: 'wood',
      name: 'Rương Gỗ',
      nameEn: 'Wooden Chest',
      color: '#C99C58',
      lid: '#B8874D',
      body: '#8B5A2B',
      band: '#4B5563',
      latch: '#D1D5DB',
      shardCost: null,
      source: 'Ôn Flashcard (>= 5 thẻ), Quiz (>= 50%) hoặc thắng Màn 1 Phiêu lưu.',
      rates: { common: 68, uncommon: 24, rare: 7, epic: 1, legendary: 0 },
    },
    {
      id: 'stone',
      name: 'Rương Đá',
      nameEn: 'Stone Chest',
      color: '#A1A1AA',
      lid: '#9CA3AF',
      body: '#6B7280',
      band: '#374151',
      latch: '#E5E7EB',
      shardCost: 25,
      source: 'Ôn Flashcard (>= 12 thẻ) hoặc vượt Màn 2 Phiêu lưu.',
      rates: { common: 45, uncommon: 38, rare: 14, epic: 3, legendary: 0 },
    },
    {
      id: 'iron',
      name: 'Rương Sắt',
      nameEn: 'Iron Chest',
      color: '#E2D6CB',
      lid: '#D1D5DB',
      body: '#9CA3AF',
      band: '#4B5563',
      latch: '#F3F4F6',
      shardCost: 45,
      source: 'Quiz >= 75%, Flashcard >= 25 thẻ hoặc đạt 3★ Màn 1–2 / vượt Màn 3–4.',
      rates: { common: 20, uncommon: 46, rare: 25, epic: 8, legendary: 1 },
    },
    {
      id: 'gold',
      name: 'Rương Vàng',
      nameEn: 'Gold Chest',
      color: '#F5C518',
      lid: '#FACC15',
      body: '#CA8A04',
      band: '#713F12',
      latch: '#FEF08A',
      shardCost: 90,
      source: 'Quiz >= 90%, đạt 3★ Màn 3–4 Overworld hoặc hạ Boss Overworld.',
      rates: { common: 5, uncommon: 25, rare: 44, epic: 22, legendary: 4 },
    },
    {
      id: 'emerald',
      name: 'Rương Ngọc Lục Bảo',
      nameEn: 'Emerald Chest',
      color: '#22C55E',
      lid: '#4ADE80',
      body: '#15803D',
      band: '#14532D',
      latch: '#BBF7D0',
      shardCost: 150,
      source: 'Quiz 100%, 3★ Boss Overworld hoặc 3★ Màn 3–4 Hang/Nether/End.',
      rates: { common: 0, uncommon: 10, rare: 36, epic: 40, legendary: 14 },
    },
    {
      id: 'diamond',
      name: 'Rương Kim Cương',
      nameEn: 'Diamond Chest',
      color: '#38BDF8',
      lid: '#38BDF8',
      body: '#0284C7',
      band: '#0C4A6E',
      latch: '#E0F2FE',
      shardCost: 220,
      source: 'Hạ Boss Hang Động / Nether hoặc 100% Quiz dài (tỉ lệ may mắn).',
      rates: { common: 0, uncommon: 0, rare: 18, epic: 54, legendary: 28 },
    },
    {
      id: 'netherite',
      name: 'Rương Netherite',
      nameEn: 'Netherite Chest',
      color: '#C084FC',
      lid: '#4B3E44',
      body: '#2F262A',
      band: '#E6C15A',
      latch: '#C084FC',
      shardCost: 350,
      source: 'Hạ Boss The End (Ender Dragon) hoặc 3★ Boss Nether / Deep Dark.',
      rates: { common: 0, uncommon: 0, rare: 0, epic: 35, legendary: 65 },
    },
  ];

  const CHEST_MAP = new Map(CHESTS.map((c) => [c.id, c]));

  function defaultInventory() {
    return {
      ownedItems: [],
      chests: {
        wood: 0,
        stone: 0,
        iron: 0,
        gold: 0,
        emerald: 0,
        diamond: 0,
        netherite: 0,
      },
      shards: 0,
      totalOpened: 0,
    };
  }

  function normalizeInventory(raw) {
    const base = defaultInventory();
    if (!raw || typeof raw !== 'object') return base;
    const owned = Array.isArray(raw.ownedItems)
      ? [...new Set(raw.ownedItems.filter((id) => FC.character?.getItem?.(id)))]
      : [];
    const chests = { ...base.chests };
    if (raw.chests && typeof raw.chests === 'object') {
      CHESTS.forEach((c) => {
        chests[c.id] = Math.max(0, Math.floor(Number(raw.chests[c.id]) || 0));
      });
    }
    return {
      ownedItems: owned,
      chests,
      shards: Math.max(0, Math.floor(Number(raw.shards) || 0)),
      totalOpened: Math.max(0, Math.floor(Number(raw.totalOpened) || 0)),
    };
  }

  function getInventory() {
    try {
      const s = FC.store?.getSettings?.();
      return normalizeInventory(s?.inventory);
    } catch (e) {
      return defaultInventory();
    }
  }

  function saveInventory(inv) {
    const normalized = normalizeInventory(inv);
    FC.store?.updateSettings?.({ inventory: normalized });
    return normalized;
  }

  function getOwnedSet() {
    return new Set(getInventory().ownedItems);
  }

  function getTotalChests() {
    const c = getInventory().chests;
    return CHESTS.reduce((sum, ch) => sum + (c[ch.id] || 0), 0);
  }

  function getChest(id) {
    return CHEST_MAP.get(id) || CHESTS[0];
  }

  function grantChest(chestId, count = 1, reason = '') {
    const ch = getChest(chestId);
    const inv = getInventory();
    const n = Math.max(1, Math.floor(Number(count) || 1));
    inv.chests[ch.id] = (inv.chests[ch.id] || 0) + n;
    saveInventory(inv);
    return { chestId: ch.id, chest: ch, count: n, reason };
  }

  function grantShards(amount) {
    const n = Math.max(0, Math.floor(Number(amount) || 0));
    if (!n) return 0;
    const inv = getInventory();
    inv.shards += n;
    saveInventory(inv);
    return n;
  }

  function grantAllTestChests() {
    if (!FC.cloud?.isAdmin?.()) return false;
    const inv = getInventory();
    CHESTS.forEach((c) => {
      inv.chests[c.id] = (inv.chests[c.id] || 0) + 1;
    });
    saveInventory(inv);
    return true;
  }

  function craftChestWithShards(chestId) {
    const ch = getChest(chestId);
    if (!ch.shardCost) return { ok: false, error: 'Rương này chỉ nhận khi luyện tập hoặc Phiêu lưu.' };
    const inv = getInventory();
    if (inv.shards < ch.shardCost) {
      return { ok: false, error: `Cần ${ch.shardCost} Mảnh Quặng (bạn đang có ${inv.shards}).` };
    }
    inv.shards -= ch.shardCost;
    inv.chests[ch.id] = (inv.chests[ch.id] || 0) + 1;
    FC.quests?.track?.('chestCrafted', 1, { persist: false });
    saveInventory(inv);
    return { ok: true, chest: ch };
  }

  function rollRarity(rates) {
    const roll = Math.random() * 100;
    let acc = 0;
    const keys = ['legendary', 'epic', 'rare', 'uncommon', 'common'];
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      acc += Number(rates[k]) || 0;
      if (roll < acc) return k;
    }
    return 'common';
  }

  function openChest(chestId) {
    const ch = getChest(chestId);
    const inv = getInventory();
    if ((inv.chests[ch.id] || 0) < 1) {
      return { ok: false, error: `Bạn không còn ${ch.name} nào để mở.` };
    }

    inv.chests[ch.id] -= 1;
    inv.totalOpened += 1;

    const rarityKey = rollRarity(ch.rates);
    const allItems = FC.character?.ITEMS || [];
    let pool = allItems.filter((it) => it.rarity === rarityKey);
    if (!pool.length) pool = allItems;

    const ownedSet = new Set(inv.ownedItems);
    const unownedInTier = pool.filter((it) => !ownedSet.has(it.id));
    let picked;
    let isDuplicate = false;

    if (unownedInTier.length) {
      picked = unownedInTier[Math.floor(Math.random() * unownedInTier.length)];
      inv.ownedItems.push(picked.id);
    } else {
      // Nếu đã sưu tầm hết món ở bậc hiếm này -> thử tìm món chưa có ở bất kỳ bậc nào trong chest?
      // Đổi ra Mảnh Quặng theo đúng cơ chế gacha để nâng lên rương cao hơn!
      picked = pool[Math.floor(Math.random() * pool.length)];
      isDuplicate = true;
    }

    const rarityMeta = RARITIES[picked.rarity] || RARITIES.common;
    const shardsEarned = isDuplicate ? rarityMeta.shardValue : 0;
    inv.shards += shardsEarned;

    FC.quests?.track?.('chestOpened', 1, { persist: false });
    saveInventory(inv);
    return {
      ok: true,
      chest: ch,
      item: picked,
      rarity: rarityMeta,
      isDuplicate,
      shardsEarned,
      remaining: inv.chests[ch.id],
    };
  }

  /* ---------------- Tính Rương Thưởng Cho Hoạt Động ---------------- */

  function awardForStudy(reviewedCount) {
    const n = Number(reviewedCount) || 0;
    if (n < 5) return null;
    let chestId = 'wood';
    if (n >= 25) chestId = Math.random() < 0.25 ? 'gold' : 'iron';
    else if (n >= 12) chestId = Math.random() < 0.25 ? 'iron' : 'stone';
    else if (Math.random() < 0.2) chestId = 'stone';
    return grantChest(chestId, 1, `Hoàn thành phiên ôn ${n} lượt Flashcard`);
  }

  function awardForQuiz(score, total) {
    const t = Number(total) || 0;
    const s = Number(score) || 0;
    if (t < 4) return null;
    const ratio = s / t;
    if (ratio < 0.5) return null;

    let chestId = 'wood';
    if (ratio === 1) {
      if (t >= 8) chestId = Math.random() < 0.2 ? 'diamond' : 'emerald';
      else if (t >= 6) chestId = 'emerald';
      else chestId = 'gold';
    } else if (ratio >= 0.9) {
      chestId = 'gold';
    } else if (ratio >= 0.75) {
      chestId = 'iron';
    }
    return grantChest(chestId, 1, `Đạt ${Math.round(ratio * 100)}% bài Quiz (${s}/${t})`);
  }

  function awardForAdventure(biome, stageIndex, stars) {
    const st = Number(stageIndex) || 1;
    const star = Number(stars) || 1;
    const dim = biome?.dimension || 'overworld';
    const reg = biome?.region || '';
    let chestId = 'wood';

    if (st <= 2) {
      chestId = star === 3 ? 'iron' : st === 2 ? 'stone' : 'wood';
    } else if (st <= 4) {
      if ((dim === 'nether' || dim === 'end' || dim === 'void' || reg === 'cave') && star === 3) {
        chestId = 'emerald';
      } else {
        chestId = star === 3 ? 'gold' : 'iron';
      }
    } else {
      // Màn 5: Đấu Boss Biome
      if (dim === 'end') {
        chestId = 'netherite';
      } else if (dim === 'nether' || dim === 'void' || reg === 'cave') {
        chestId = star === 3 && Math.random() < 0.4 ? 'netherite' : 'diamond';
      } else {
        chestId = star === 3 ? (Math.random() < 0.25 ? 'diamond' : 'emerald') : 'gold';
      }
    }

    return grantChest(chestId, 1, `Vượt ${biome?.name || 'Biome'} · Màn ${st} (${star}★)`);
  }

  /* ---------------- Pixel SVG Icon & Modals ---------------- */

  function renderChestIcon(chestId, size = 36) {
    const c = getChest(chestId);
    const s = Number(size) || 36;
    return `
      <svg width="${s}" height="${s}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="1" y="2" width="14" height="12" fill="#110C0A"/>
        <!-- Nắp rương -->
        <rect x="2" y="3" width="12" height="5" fill="${c.lid}"/>
        <rect x="2" y="3" width="12" height="1" fill="#FFFFFF" opacity="0.25"/>
        <!-- Thân rương -->
        <rect x="2" y="8" width="12" height="5" fill="${c.body}"/>
        <!-- Đai viền & Khóa -->
        <rect x="2" y="7" width="12" height="2" fill="#110C0A"/>
        <rect x="3" y="3" width="1" height="10" fill="${c.band}"/>
        <rect x="12" y="3" width="1" height="10" fill="${c.band}"/>
        <rect x="2" y="7" width="12" height="1" fill="${c.band}"/>
        <!-- Khóa phát sáng ở giữa -->
        <rect x="6" y="6" width="4" height="4" fill="#110C0A"/>
        <rect x="7" y="7" width="2" height="2" fill="${c.latch}"/>
      </svg>`;
  }

  function renderDropBanner(reward) {
    if (!reward) return '';
    const ch = reward.chest || getChest(reward.chestId);
    return `
      <div class="reward-drop-card" style="--chest-color:${escAttr(ch.color)}">
        <div class="reward-drop-card__icon">${renderChestIcon(ch.id, 42)}</div>
        <div class="reward-drop-card__body">
          <span class="reward-drop-card__eyebrow">🎁 NHẬN RƯƠNG PHẦN THƯỞNG</span>
          <strong>+1 ${escAttr(ch.name)}</strong>
          <small>${escAttr(reward.reason || '')}</small>
        </div>
        <a href="#/character" class="btn btn--primary btn--sm">Mở Rương</a>
      </div>`;
  }

  function escAttr(str) {
    return FC.utils ? FC.utils.escapeHtml(str) : String(str || '');
  }

  function openChestModal(chestId, onChange) {
    const ch = getChest(chestId);
    if (getInventory().chests[ch.id] < 1) {
      FC.utils?.toast?.(`Bạn chưa có ${ch.name} nào!`, 'error');
      return;
    }

    FC.modal.open({
      title: `Mở ${ch.name}`,
      size: 'sm',
      body: `
        <div class="mc-chest-open" id="mc-chest-stage">
          <div class="mc-chest-open__box is-shaking">
            ${renderChestIcon(ch.id, 78)}
          </div>
          <p class="mc-chest-open__status">Đang mở ${escAttr(ch.name)}...</p>
        </div>`,
      onMount(el, close) {
        function reveal(cid) {
          const res = openChest(cid);
          if (!res.ok) {
            FC.utils?.toast?.(res.error, 'error');
            close();
            return;
          }
          if (typeof onChange === 'function') onChange(res);

          const stage = el.querySelector('#mc-chest-stage');
          if (!stage) return;
          const it = res.item;
          const rar = res.rarity;
          const statText = it.armor ? `+${it.armor} Giáp` : it.damage ? `+${it.damage} Công` : '';

          stage.innerHTML = `
            <div class="mc-loot-reveal" style="--rar-color:${rar.color};--rar-bg:${rar.bg}">
              <span class="mc-rarity-pill" style="color:${rar.color};background:${rar.bg}">${escAttr(rar.name)}</span>
              <div class="mc-loot-reveal__icon">
                ${FC.character.renderItemIcon(it.id, 68)}
              </div>
              <h3 class="mc-loot-reveal__name">${escAttr(it.name)}</h3>
              <p class="mc-loot-reveal__meta">${escAttr(FC.character.SLOT_LABELS[it.slot] || '')}${statText ? ` · ${statText}` : ''}</p>
              <p class="mc-loot-reveal__desc">${escAttr(it.desc)}</p>
              ${res.isDuplicate
                ? `<div class="mc-dup-note">Vật phẩm trùng → Quy đổi thành <strong>+${res.shardsEarned} Mảnh Quặng</strong>!</div>`
                : '<div class="mc-new-note">✦ Vật phẩm mới đã được đưa vào Túi Đồ!</div>'}
            </div>
            <div class="mc-loot-actions">
              <button type="button" class="btn btn--primary" id="loot-equip-now">
                <i data-lucide="shield-check"></i>Mặc ngay
              </button>
              ${res.remaining > 0 ? `
                <button type="button" class="btn btn--secondary" id="loot-open-next">
                  <i data-lucide="package-open"></i>Mở tiếp (còn ${res.remaining})
                </button>` : ''}
              <button type="button" class="btn btn--ghost" data-modal-close>Đóng</button>
            </div>`;
          FC.utils?.renderIcons?.();

          stage.querySelector('#loot-equip-now')?.addEventListener('click', () => {
            const cur = FC.character.getConfig();
            const nextCfg = FC.character.normalizeConfig({ ...cur, [it.slot]: it.id });
            FC.store.updateSettings({ character: nextCfg });
            FC.utils?.toast?.(`Đã mặc "${it.name}" lên nhân vật!`, 'success');
            if (typeof onChange === 'function') onChange(res, true);
            close();
          });

          stage.querySelector('#loot-open-next')?.addEventListener('click', () => {
            stage.innerHTML = `
              <div class="mc-chest-open__box is-shaking">
                ${renderChestIcon(cid, 78)}
              </div>
              <p class="mc-chest-open__status">Đang mở ${escAttr(ch.name)}...</p>`;
            setTimeout(() => reveal(cid), 320);
          });
        }

        setTimeout(() => reveal(ch.id), 380);
      },
    });
  }

  function openRatesModal() {
    const rowsHtml = CHESTS.map((ch) => {
      const cells = ['common', 'uncommon', 'rare', 'epic', 'legendary']
        .map((rk) => `<td><strong>${ch.rates[rk]}%</strong></td>`)
        .join('');
      return `
        <tr>
          <td>
            <div class="rate-chest-cell">
              ${renderChestIcon(ch.id, 24)}
              <div>
                <strong style="color:${ch.color}">${escAttr(ch.name)}</strong>
                <small>${escAttr(ch.source)}</small>
              </div>
            </div>
          </td>
          ${cells}
        </tr>`;
    }).join('');

    FC.modal.open({
      title: 'Tỉ lệ Rương Phần Thưởng & Cách kiếm',
      size: 'lg',
      body: `
        <div class="lb-table-wrap">
          <table class="lb-table">
            <thead>
              <tr>
                <th>Loại Rương & Cách nhận</th>
                <th style="color:${RARITIES.common.color}">Thường</th>
                <th style="color:${RARITIES.uncommon.color}">Khá hiếm</th>
                <th style="color:${RARITIES.rare.color}">Hiếm</th>
                <th style="color:${RARITIES.epic.color}">Sử thi</th>
                <th style="color:${RARITIES.legendary.color}">Huyền thoại</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        <p class="modal__text" style="margin-top:12px">
          Mở trùng vật phẩm sẽ tự động quy đổi thành <strong>Mảnh Quặng</strong> (+10 đến +100 Mảnh tùy độ hiếm) để chế tạo thêm Rương Đá → Rương Netherite!
        </p>`,
    });
  }

  FC.rewards = {
    RARITIES,
    CHESTS,
    getInventory,
    getOwnedSet,
    getTotalChests,
    getChest,
    grantChest,
    grantShards,
    grantAllTestChests,
    craftChestWithShards,
    openChest,
    awardForStudy,
    awardForQuiz,
    awardForAdventure,
    renderChestIcon,
    renderDropBanner,
    openChestModal,
    openRatesModal,
  };
})(window.FC);
