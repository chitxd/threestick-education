/* ==========================================================================
   ranks.js — Hệ thống Rank theo các loại Quặng (Ore) trong Minecraft
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const TIERS = [
    {
      id: 'coal',
      name: 'Than Đá',
      nameEn: 'Coal Ore',
      minXp: 0,
      color: '#9CA3AF',
      accent: '#26272B',
      bg: '#1F2024',
      stone: '#6B6F76',
      fleck: '#1E1F24',
      shine: '#454852',
      desc: 'Khởi đầu hành trình khai phá kho từ vựng tiếng Anh.',
    },
    {
      id: 'copper',
      name: 'Đồng',
      nameEn: 'Copper Ore',
      minXp: 250,
      color: '#E07B42',
      accent: '#4FA88B',
      bg: '#2E1E16',
      stone: '#6E7278',
      fleck: '#D96B2F',
      shine: '#4FA88B',
      desc: 'Tích lũy nền tảng giao tiếp và thói quen học hằng ngày.',
    },
    {
      id: 'iron',
      name: 'Sắt',
      nameEn: 'Iron Ore',
      minXp: 700,
      color: '#E2D6CB',
      accent: '#9CA3AF',
      bg: '#282A2E',
      stone: '#6F737A',
      fleck: '#D8C3B0',
      shine: '#F6ECE4',
      desc: 'Rèn luyện phản xạ ghi nhớ bền bỉ qua Flashcard & SRS.',
    },
    {
      id: 'lapis',
      name: 'Lưu Ly',
      nameEn: 'Lapis Lazuli',
      minXp: 1500,
      color: '#60A5FA',
      accent: '#1D4ED8',
      bg: '#15223B',
      stone: '#696F78',
      fleck: '#2563EB',
      shine: '#93C5FD',
      desc: 'Chạm tới nguồn năng lượng từ Bàn Phù Phép tri thức.',
    },
    {
      id: 'redstone',
      name: 'Đá Đỏ',
      nameEn: 'Redstone Ore',
      minXp: 3000,
      color: '#F87171',
      accent: '#FCA5A5',
      bg: '#361717',
      stone: '#6B6F76',
      fleck: '#DC2626',
      shine: '#FCA5A5',
      desc: 'Tốc độ tư duy và phản xạ tiếng Anh sắc bén như mạch Redstone.',
    },
    {
      id: 'gold',
      name: 'Vàng',
      nameEn: 'Gold Ore',
      minXp: 5500,
      color: '#F5C518',
      accent: '#FEF08A',
      bg: '#362A10',
      stone: '#6E7178',
      fleck: '#EAB308',
      shine: '#FEF08A',
      desc: 'Toả sáng rực rỡ qua các thử thách Quiz & 66 Biomes.',
    },
    {
      id: 'emerald',
      name: 'Ngọc Lục Bảo',
      nameEn: 'Emerald Ore',
      minXp: 9500,
      color: '#4ADE80',
      accent: '#86EFAC',
      bg: '#14331F',
      stone: '#6A7175',
      fleck: '#22C55E',
      shine: '#BBF7D0',
      desc: 'Bậc thầy giao dịch ngôn ngữ — vốn từ vựng phong phú và vững chắc.',
    },
    {
      id: 'diamond',
      name: 'Kim Cương',
      nameEn: 'Diamond Ore',
      minXp: 15000,
      color: '#38BDF8',
      accent: '#A5F3FC',
      bg: '#112E3B',
      stone: '#52565E',
      fleck: '#22D3EE',
      shine: '#CFFAFE',
      desc: 'Tinh anh hiếm có — chinh phục đỉnh cao kho 5.000 từ vựng.',
    },
    {
      id: 'netherite',
      name: 'Netherite',
      nameEn: 'Netherite',
      minXp: 25000,
      color: '#C084FC',
      accent: '#E6C15A',
      bg: '#25182B',
      stone: '#3D3134',
      fleck: '#5B4D52',
      shine: '#E6C15A',
      desc: 'Huyền thoại bất khả chiến bại của thế giới ThreeStick Education.',
    },
  ];

  function renderOreIcon(tierId, size = 24) {
    const t = TIERS.find((x) => x.id === tierId) || TIERS[0];
    const s = Number(size) || 24;

    if (t.id === 'netherite') {
      return `
        <svg width="${s}" height="${s}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
          <rect width="16" height="16" fill="#110C0A"/>
          <rect x="1" y="1" width="14" height="14" fill="#3A2D30"/>
          <rect x="1" y="1" width="14" height="2" fill="#59464B"/>
          <rect x="1" y="13" width="14" height="2" fill="#241B1D"/>
          <!-- Mảnh cổ đại & ánh tím vàng -->
          <rect x="3" y="4" width="10" height="8" fill="#4B3E44"/>
          <rect x="4" y="5" width="8" height="6" fill="#2F262A"/>
          <rect x="5" y="6" width="6" height="4" fill="#6E5D66"/>
          <rect x="5" y="6" width="2" height="1" fill="#C084FC"/>
          <rect x="9" y="8" width="2" height="1" fill="#E6C15A"/>
          <rect x="3" y="3" width="2" height="1" fill="#E6C15A"/>
          <rect x="11" y="11" width="2" height="1" fill="#A855F7"/>
        </svg>`;
    }

    return `
      <svg width="${s}" height="${s}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <rect width="16" height="16" fill="#110C0A"/>
        <rect x="1" y="1" width="14" height="14" fill="${t.stone}"/>
        <rect x="1" y="1" width="14" height="1" fill="#8A8F99"/>
        <rect x="1" y="14" width="14" height="1" fill="#484B52"/>
        <rect x="2" y="3" width="2" height="1" fill="#595D66"/>
        <rect x="10" y="12" width="3" height="1" fill="#595D66"/>
        <!-- Các cụm quặng đặc trưng -->
        <rect x="3" y="3" width="3" height="2" fill="${t.fleck}"/>
        <rect x="3" y="3" width="1" height="1" fill="${t.shine}"/>
        <rect x="9" y="2" width="3" height="3" fill="${t.fleck}"/>
        <rect x="10" y="3" width="1" height="1" fill="${t.shine}"/>
        <rect x="6" y="7" width="4" height="2" fill="${t.fleck}"/>
        <rect x="7" y="7" width="1" height="1" fill="${t.shine}"/>
        <rect x="2" y="10" width="3" height="3" fill="${t.fleck}"/>
        <rect x="3" y="10" width="1" height="1" fill="${t.shine}"/>
        <rect x="11" y="8" width="2" height="3" fill="${t.fleck}"/>
        <rect x="11" y="8" width="1" height="1" fill="${t.shine}"/>
      </svg>`;
  }

  function getTotalXp() {
    const vocabXp = FC.store?.getXpStats?.()?.xp || 0;
    const advXp = FC.adventureProgress?.getLevelStats?.()?.xp || 0;
    return Math.max(0, Math.round(vocabXp + advXp));
  }

  function getRankForXp(rawXp) {
    const xp = Math.max(0, Math.round(Number(rawXp) || 0));
    let idx = 0;
    for (let i = 0; i < TIERS.length; i++) {
      if (xp >= TIERS[i].minXp) idx = i;
    }
    const current = TIERS[idx];
    const next = idx < TIERS.length - 1 ? TIERS[idx + 1] : null;
    const xpIntoRank = xp - current.minXp;
    const span = next ? next.minXp - current.minXp : 1;
    const percent = next ? Math.min(100, Math.max(0, Math.round((xpIntoRank / span) * 100))) : 100;
    const xpRemaining = next ? Math.max(0, next.minXp - xp) : 0;

    return {
      current,
      next,
      index: idx,
      totalTiers: TIERS.length,
      xp,
      xpIntoRank,
      span,
      xpRemaining,
      percent,
      isMax: !next,
    };
  }

  function getCurrentRank() {
    return getRankForXp(getTotalXp());
  }

  function renderBadge(rawXp, opts = {}) {
    const xp = rawXp === undefined ? getTotalXp() : Number(rawXp) || 0;
    const info = getRankForXp(xp);
    const t = info.current;
    const compact = Boolean(opts.compact);
    const iconSize = compact ? 14 : 16;
    return `
      <span class="ore-rank-badge ore-rank-badge--${t.id} ${compact ? 'is-compact' : ''}"
            style="--ore-color:${t.color};--ore-bg:${t.bg};--ore-accent:${t.accent}"
            title="Rank ${t.name} (${t.nameEn}) · ${xp.toLocaleString('vi-VN')} XP">
        <span class="ore-rank-badge__icon">${renderOreIcon(t.id, iconSize)}</span>
        <span class="ore-rank-badge__name">${compact ? t.name : `Rank ${t.name}`}</span>
      </span>`;
  }

  FC.ranks = {
    TIERS,
    renderOreIcon,
    getTotalXp,
    getRankForXp,
    getCurrentRank,
    renderBadge,
  };
})(window.FC);
