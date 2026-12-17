/* ==========================================================================
   quests.js — Bộ đếm hoạt động + Hệ thống NPC Giao Nhiệm Vụ (Minecraft Village)
   - Lưu tại settings.quests (tự đồng bộ Supabase khi đăng nhập, RAM-only cho Khách)
   - Cung cấp snapshot() chỉ số dùng chung cho Nhiệm vụ và 100 Thành tựu
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const pad = (n) => String(n).padStart(2, '0');
  const dateKey = (d = new Date()) => (FC.utils?.dateKey ? FC.utils.dateKey(d) : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);

  /* ---------------- Trạng thái ---------------- */

  function defaultState() {
    return {
      v: 1,
      counters: {},
      daily: { date: '', counts: {}, claimed: {} },
      accepted: {},
      claimed: {},
      achClaimed: {},
      npcDone: {},
      bonusXp: 0,
      bestStreak: 0,
      maxShards: 0,
    };
  }

  function normalize(q) {
    const d = defaultState();
    Object.keys(d).forEach((k) => {
      const want = typeof d[k];
      if (q[k] === undefined || q[k] === null || typeof q[k] !== want || (want === 'object' && Array.isArray(q[k]))) q[k] = d[k];
    });
    if (!q.daily.counts || typeof q.daily.counts !== 'object') q.daily.counts = {};
    if (!q.daily.claimed || typeof q.daily.claimed !== 'object') q.daily.claimed = {};
    const today = dateKey();
    if (q.daily.date !== today) {
      q.daily = { date: today, counts: {}, claimed: {} };
      Object.keys(q.accepted).forEach((id) => { if (q.accepted[id] && q.accepted[id].daily) delete q.accepted[id]; });
    }
    return q;
  }

  function getState() {
    const s = FC.store?.getSettings?.();
    if (!s) return normalize(defaultState());
    if (!s.quests || typeof s.quests !== 'object' || Array.isArray(s.quests)) s.quests = defaultState();
    return normalize(s.quests);
  }

  function persist() {
    FC.store?.updateSettings?.({ quests: getState() });
  }

  /** Ghi nhận 1 sự kiện hoạt động (review, quiz, stage, chestOpened...) */
  function track(event, n = 1, opts = {}) {
    const amt = Math.max(0, Math.floor(Number(n) || 0));
    if (!event || !amt) return;
    const q = getState();
    q.counters[event] = (Number(q.counters[event]) || 0) + amt;
    q.daily.counts[event] = (Number(q.daily.counts[event]) || 0) + amt;
    if (opts.persist !== false) persist();
  }

  const getBonusXp = () => Math.max(0, Math.round(Number(getState().bonusXp) || 0));

  /* ---------------- Snapshot chỉ số (tính 1 lần / lượt render) ---------------- */

  function snapshot() {
    const q = getState();
    const c = (k) => Number(q.counters[k]) || 0;
    const st = FC.store;
    const g = st.globalStats();
    const xpStats = st.getXpStats();
    const decks = st.getDecks();
    const goal = Math.max(1, Number(st.getSettings().dailyGoal) || 20);
    const goalDays = st.activityHistory(400).filter((d) => d.total >= goal).length;
    const completedDecks = decks.filter((d) => d.cards.length > 0 && d.cards.every((x) => x.srs.status === 'mastered')).length;

    const inv = FC.rewards?.getInventory?.() || { ownedItems: [], chests: {}, shards: 0, totalOpened: 0 };
    const items = FC.character?.ITEMS || [];
    const itemMap = new Map(items.map((i) => [i.id, i]));
    const rarRank = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4 };
    let rareItems = 0;
    let epicItems = 0;
    let legendaryItems = 0;
    inv.ownedItems.forEach((id) => {
      const r = rarRank[itemMap.get(id)?.rarity] || 0;
      if (r >= 2) rareItems += 1;
      if (r >= 3) epicItems += 1;
      if (r >= 4) legendaryItems += 1;
    });

    let cfg = {};
    let gear = { armorPoints: 0, equippedCount: 0 };
    try {
      cfg = FC.character?.getConfig?.() || {};
      gear = FC.character?.getGearStats?.(cfg) || gear;
    } catch (e) { /* bỏ qua */ }
    const shieldItem = itemMap.get(cfg.shield);
    const bannerShield = shieldItem && shieldItem.slot === 'shield' && shieldItem.id !== 'shield_wood' ? 1 : 0;

    const regions = {};
    let stages = 0;
    let stars = 0;
    let bosses = 0;
    const ap = FC.adventureProgress;
    (FC.biomes?.getAll?.() || []).forEach((b) => {
      const key = b.dimension === 'overworld' ? b.region : b.dimension;
      const r = regions[key] || (regions[key] = { total: 0, bosses: 0, stages: 0 });
      r.total += 1;
      const p = ap ? ap.getBiomeProgress(b.id) : { completed: 0, stars: 0, bossDefeated: false };
      stages += p.completed;
      stars += p.stars;
      r.stages += p.completed;
      if (p.bossDefeated) { bosses += 1; r.bosses += 1; }
    });

    let rankIndex = 0;
    try { rankIndex = FC.ranks?.getCurrentRank?.().index || 0; } catch (e) { rankIndex = 0; }

    q.bestStreak = Math.max(Number(q.bestStreak) || 0, g.streak || 0);
    q.maxShards = Math.max(Number(q.maxShards) || 0, inv.shards || 0);

    return {
      reviews: Math.max(c('review'), xpStats.totalReviews || 0),
      mastered: g.mastered,
      masterEvents: c('master'),
      completedDecks,
      decks: decks.length,
      streak: g.streak,
      bestStreak: q.bestStreak,
      studyDays: st.totalStudyDays(),
      goalDays,
      todayReviews: st.todayCount(),
      quizzes: c('quiz'),
      perfectQuizzes: c('perfectQuiz'),
      quizCorrect: c('quizCorrect'),
      studySessions: c('studySession'),
      stages,
      stars,
      bosses,
      stageWins: c('stage'),
      threeStarWins: c('threeStar'),
      chestsOpened: Math.max(c('chestOpened'), inv.totalOpened || 0),
      chestsCrafted: c('chestCrafted'),
      itemsOwned: inv.ownedItems.length,
      itemsTotal: items.length,
      rareItems,
      epicItems,
      legendaryItems,
      shards: inv.shards,
      maxShards: q.maxShards,
      rankIndex,
      armorPoints: gear.armorPoints || 0,
      equippedCount: gear.equippedCount || 0,
      bannerShield,
      cardsCreated: c('cardCreated'),
      decksCreated: c('deckCreated'),
      characterSaved: c('characterSaved'),
      speak: c('speak'),
      questsAccepted: c('questAccepted'),
      questsClaimed: c('questClaimed'),
      dailyClaimed: c('dailyClaimed'),
      dailySweeps: c('dailySweep'),
      npcsDone: Object.keys(q.npcDone).length,
      regions,
    };
  }

  function metricValue(snap, key) {
    if (!snap || !key) return 0;
    if (key.startsWith('region:')) return snap.regions?.[key.slice(7)]?.bosses || 0;
    return Number(snap[key]) || 0;
  }

  /* ---------------- Phần thưởng dùng chung ---------------- */

  function grantReward(reward = {}, reason = '') {
    const out = [];
    const xp = Math.max(0, Math.round(Number(reward.xp) || 0));
    const shards = Math.max(0, Math.round(Number(reward.shards) || 0));
    const q = getState();
    if (xp) { q.bonusXp = (Number(q.bonusXp) || 0) + xp; out.push(`+${xp} XP`); }
    if (shards && FC.rewards?.grantShards) { FC.rewards.grantShards(shards); out.push(`+${shards} Mảnh Quặng`); }
    if (reward.chest && FC.rewards?.grantChest) {
      const res = FC.rewards.grantChest(reward.chest, 1, reason);
      out.push(res.chest.name);
    }
    persist();
    return out;
  }

  /* ---------------- 5 NPC Dân Làng ---------------- */

  const NPCS = [
    {
      id: 'librarian',
      name: 'Thủ Thư Elder',
      role: 'Villager Librarian',
      focus: 'Flashcard & Ghi nhớ',
      go: '#/study',
      goLabel: 'Đi học Flashcard',
      palette: { H: '#B33A3A', R: '#E3D9C6', A: '#C9BDA6', T: '#B33A3A', L: '#8F8572' },
      extras: [[4, 11, '#7A4A2A'], [5, 11, '#F2E6C9'], [6, 11, '#F2E6C9'], [7, 11, '#7A4A2A']],
      greet: 'Hrmm! Thư viện làng cần người ghi nhớ từ vựng. Lật thẻ mỗi ngày, ngươi sẽ thành học giả!',
      readyLine: 'Hrmm hrmm! Ngươi học chăm thật. Đến nhận phần thưởng từ thư viện đi!',
      doneLine: 'Ngươi đã đọc hết sách của ta... Hẹn gặp lại vào nhiệm vụ hằng ngày nhé!',
    },
    {
      id: 'armorer',
      name: 'Thợ Rèn Grom',
      role: 'Villager Armorer',
      focus: 'Rương, Trang bị & Chế tạo',
      go: '#/character',
      goLabel: 'Đến Lò rèn Nhân vật',
      palette: { H: '#2B2B2B', R: '#454545', A: '#353535', T: '#8A8A8A', L: '#2A2A2A' },
      extras: [[2, 4, '#111111'], [3, 4, '#111111'], [4, 4, '#111111'], [3, 3, '#111111']],
      greet: 'Hừm! Giáp sắt không tự rèn được đâu. Mở rương, gom trang bị rồi khoác lên người đi!',
      readyLine: 'Keng keng! Món hàng xong rồi. Nhận thưởng từ lò rèn của ta!',
      doneLine: 'Bộ giáp của ngươi sáng loáng rồi. Quay lại mỗi ngày để kiểm hàng rương nhé.',
    },
    {
      id: 'cartographer',
      name: 'Nhà Bản Đồ Mira',
      role: 'Villager Cartographer',
      focus: 'Phiêu lưu 66 Biomes',
      go: '#/adventure',
      goLabel: 'Mở Bản đồ Phiêu lưu',
      palette: { H: '#5A3F22', R: '#8A6A3F', A: '#735632', T: '#E6C15A', L: '#4E3A22' },
      extras: [[7, 4, '#E6C15A'], [8, 3, '#E6C15A'], [9, 4, '#E6C15A'], [8, 5, '#E6C15A']],
      greet: 'Hrm! Bản đồ thế giới còn nhiều vùng trống. Hãy vượt màn và hạ Boss Biome giúp ta!',
      readyLine: 'Tuyệt vời! Bản đồ đã thêm vùng mới. Phần thưởng của ngươi đây!',
      doneLine: 'Bản đồ của ta đã đầy dấu chân ngươi. Mỗi ngày vẫn có chuyến đi mới đấy!',
    },
    {
      id: 'enchanter',
      name: 'Pháp Sư Lumen',
      role: 'Villager Cleric',
      focus: 'Quiz & Rank Quặng',
      go: '#/quiz',
      goLabel: 'Vào phòng Quiz',
      palette: { H: '#4B2A75', R: '#6B3FA0', A: '#5A3288', T: '#C9A0FF', L: '#3E2260' },
      extras: [[5, 0, '#C9A0FF'], [6, 0, '#C9A0FF']],
      greet: 'Bàn phù phép chỉ sáng với kẻ trả lời đúng. Vượt qua bài Quiz để nhận bùa chú của ta.',
      readyLine: 'Phép thuật đã hoàn tất! Hãy nhận phần thưởng lấp lánh này.',
      doneLine: 'Ngươi đã thành Đại pháp sư. Bài kiểm tra hằng ngày vẫn đang chờ!',
    },
    {
      id: 'trader',
      name: 'Thương Nhân Lang Thang',
      role: 'Wandering Trader',
      focus: 'Chuỗi ngày, Phát âm & Sáng tạo thẻ',
      go: '#/studio',
      goLabel: 'Đến Kho từ & Thêm thẻ',
      palette: { H: '#2C5AA0', R: '#3567B5', A: '#2A5290', T: '#E6C15A', L: '#1F3F70' },
      extras: [[1, 1, '#2C5AA0'], [10, 1, '#2C5AA0']],
      greet: 'Psst! Ta đi khắp các Biome để đổi hàng. Mang cho ta thẻ mới và chuỗi ngày bền bỉ nhé!',
      readyLine: 'Giao dịch thành công! Ngọc lục bảo... à không, phần thưởng của ngươi đây.',
      doneLine: 'Ta và đàn Llama sẽ quay lại mỗi ngày với nhiệm vụ mới!',
    },
  ];

  const NPC_MAP = new Map(NPCS.map((n) => [n.id, n]));

  const SPRITE = [
    '..HHHHHHHH..',
    '..HHHHHHHH..',
    '..SSSSSSSS..',
    '..BBSSSSBB..',
    '..SWGSSGWS..',
    '..SSSNNSSS..',
    '..SSSNNSSS..',
    '..SSSNNSSS..',
    '...SSSSSS...',
    '.RRRRRRRRRR.',
    '.RAAAAAAAAR.',
    '.RASSSSSSAR.',
    '.RAAAAAAAAR.',
    '.RRRTTTTRRR.',
    '.RRRTTTTRRR.',
    '.RRRRRRRRRR.',
    '..LLL..LLL..',
  ];
  const BASE_PAL = { S: '#BD8B72', N: '#A66E58', B: '#5E3B2B', W: '#FFFFFF', G: '#3F9E4A' };

  function renderNpc(npcId, size = 72) {
    const npc = NPC_MAP.get(npcId) || NPCS[0];
    const pal = { ...BASE_PAL, ...npc.palette };
    let rects = '';
    SPRITE.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.') continue;
        rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[ch]}"/>`;
      }
    });
    (npc.extras || []).forEach(([x, y, col]) => { rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${col}"/>`; });
    const h = Math.round((size * SPRITE.length) / 12);
    return `<svg class="npc-sprite" width="${size}" height="${h}" viewBox="0 0 12 ${SPRITE.length}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
  }

  /* ---------------- 35 Nhiệm vụ (5 hằng ngày + 30 cốt truyện) ---------------- */

  const Q = (id, npc, type, metric, target, title, desc, reward, absolute = false) => ({ id, npc, type, metric, target, title, desc, reward, absolute });

  const QUESTS = [
    // Thủ Thư
    Q('d-lib', 'librarian', 'daily', 'review', 20, 'Ôn tập buổi sáng', 'Ôn 20 lượt Flashcard trong hôm nay.', { xp: 40, chest: 'wood' }),
    Q('lib-1', 'librarian', 'story', 'reviews', 10, 'Lật trang đầu tiên', 'Ôn 10 lượt Flashcard.', { xp: 30, chest: 'wood' }),
    Q('lib-2', 'librarian', 'story', 'masterEvents', 5, 'Ghi nhớ 5 từ mới', 'Đưa 5 thẻ lên trạng thái "Đã thuộc".', { xp: 50, shards: 10, chest: 'stone' }),
    Q('lib-3', 'librarian', 'story', 'reviews', 50, 'Chồng sách cao dần', 'Ôn 50 lượt Flashcard.', { xp: 80, chest: 'stone' }),
    Q('lib-4', 'librarian', 'story', 'studySessions', 3, 'Ba buổi đọc sách', 'Hoàn thành trọn 3 phiên học Flashcard.', { xp: 100, chest: 'iron' }),
    Q('lib-5', 'librarian', 'story', 'masterEvents', 25, 'Kệ sách 25 cuốn', 'Đưa thêm 25 thẻ lên "Đã thuộc".', { xp: 150, chest: 'gold' }),
    Q('lib-6', 'librarian', 'story', 'reviews', 300, 'Kho sách của Thủ thư', 'Ôn 300 lượt Flashcard.', { xp: 300, shards: 40, chest: 'emerald' }),
    // Thợ Rèn
    Q('d-arm', 'armorer', 'daily', 'chestOpened', 1, 'Kiểm hàng rương', 'Mở 1 rương bất kỳ trong hôm nay.', { xp: 30, shards: 15 }),
    Q('arm-1', 'armorer', 'story', 'characterSaved', 1, 'Thử đồ ở lò rèn', 'Lưu nhân vật trong trang Nhân vật & Rank.', { xp: 30, chest: 'wood' }),
    Q('arm-2', 'armorer', 'story', 'chestsOpened', 2, 'Mở nắp rương', 'Mở 2 rương phần thưởng.', { xp: 40, chest: 'stone' }),
    Q('arm-3', 'armorer', 'story', 'itemsOwned', 5, 'Sưu tầm 5 trang bị', 'Sở hữu 5 món trang bị trong kho.', { xp: 80, chest: 'iron' }, true),
    Q('arm-4', 'armorer', 'story', 'equippedCount', 4, 'Khoác giáp ra trận', 'Trang bị cùng lúc 4 ô trên nhân vật.', { xp: 100, shards: 20, chest: 'iron' }, true),
    Q('arm-5', 'armorer', 'story', 'chestsCrafted', 1, 'Thợ rèn Mảnh Quặng', 'Chế tạo 1 rương bằng Mảnh Quặng.', { xp: 150, chest: 'gold' }),
    Q('arm-6', 'armorer', 'story', 'armorPoints', 15, 'Pháo đài di động', 'Đạt 15 điểm giáp trên nhân vật.', { xp: 300, chest: 'diamond' }, true),
    // Nhà Bản Đồ
    Q('d-car', 'cartographer', 'daily', 'stage', 2, 'Chuyến đi trong ngày', 'Thắng 2 màn Phiêu lưu trong hôm nay.', { xp: 50, chest: 'stone' }),
    Q('car-1', 'cartographer', 'story', 'stageWins', 1, 'Rời khỏi làng', 'Thắng 1 màn Phiêu lưu bất kỳ.', { xp: 30, chest: 'wood' }),
    Q('car-2', 'cartographer', 'story', 'stageWins', 5, 'Vẽ 5 trang bản đồ', 'Thắng 5 màn Phiêu lưu.', { xp: 60, chest: 'stone' }),
    Q('car-3', 'cartographer', 'story', 'bosses', 1, 'Hạ gục Boss Biome', 'Đánh bại Boss ở Màn 5 của 1 Biome mới.', { xp: 120, chest: 'iron' }),
    Q('car-4', 'cartographer', 'story', 'threeStarWins', 5, 'Nhà thám hiểm 3 sao', 'Đạt 3★ ở 5 lượt thắng màn.', { xp: 150, chest: 'gold' }),
    Q('car-5', 'cartographer', 'story', 'bosses', 3, 'Ba vùng đất mới', 'Đánh bại thêm 3 Boss Biome mới.', { xp: 250, chest: 'emerald' }),
    Q('car-6', 'cartographer', 'story', 'stageWins', 25, 'Bản đồ thế giới', 'Thắng 25 màn Phiêu lưu.', { xp: 400, chest: 'diamond' }),
    // Pháp Sư
    Q('d-enc', 'enchanter', 'daily', 'quiz', 1, 'Bài kiểm tra phép thuật', 'Hoàn thành 1 bài Quiz trong hôm nay.', { xp: 40, chest: 'wood' }),
    Q('enc-1', 'enchanter', 'story', 'quizzes', 1, 'Thắp sáng bàn phép', 'Hoàn thành 1 bài Quiz.', { xp: 30, chest: 'wood' }),
    Q('enc-2', 'enchanter', 'story', 'quizCorrect', 30, 'Ba mươi câu thần chú', 'Trả lời đúng 30 câu Quiz.', { xp: 60, chest: 'stone' }),
    Q('enc-3', 'enchanter', 'story', 'perfectQuizzes', 1, 'Bùa chú hoàn hảo', 'Đạt 100% một bài Quiz.', { xp: 120, chest: 'iron' }),
    Q('enc-4', 'enchanter', 'story', 'quizzes', 10, 'Mười trang sách phép', 'Hoàn thành 10 bài Quiz.', { xp: 150, chest: 'gold' }),
    Q('enc-5', 'enchanter', 'story', 'perfectQuizzes', 5, 'Mắt Ender tinh tường', 'Đạt 100% thêm 5 bài Quiz.', { xp: 250, chest: 'emerald' }),
    Q('enc-6', 'enchanter', 'story', 'rankIndex', 5, 'Ánh kim của Sắt', 'Đạt Rank Sắt (12.500 XP) trở lên.', { xp: 300, chest: 'diamond' }, true),
    // Thương Nhân
    Q('d-tra', 'trader', 'daily', 'speak', 5, 'Luyện giọng chợ phiên', 'Bấm nghe phát âm 5 lần trong hôm nay.', { xp: 25, shards: 10 }),
    Q('tra-1', 'trader', 'story', 'cardsCreated', 1, 'Món hàng đầu tiên', 'Tự thêm 1 thẻ từ vựng mới.', { xp: 30, chest: 'wood' }),
    Q('tra-2', 'trader', 'story', 'decksCreated', 1, 'Mở sạp hàng', 'Tạo 1 bộ thẻ mới.', { xp: 50, chest: 'stone' }),
    Q('tra-3', 'trader', 'story', 'studyDays', 3, 'Ba ngày họp chợ', 'Học thêm 3 ngày khác nhau.', { xp: 100, chest: 'iron' }),
    Q('tra-4', 'trader', 'story', 'bestStreak', 5, 'Thương nhân kiên trì', 'Đạt chuỗi học 5 ngày liên tiếp.', { xp: 150, chest: 'gold' }, true),
    Q('tra-5', 'trader', 'story', 'cardsCreated', 20, 'Kho hàng 20 món', 'Tự thêm 20 thẻ từ vựng mới.', { xp: 250, chest: 'emerald' }),
    Q('tra-6', 'trader', 'story', 'bestStreak', 14, 'Hành trình 14 ngày', 'Đạt chuỗi học 14 ngày liên tiếp.', { xp: 500, chest: 'netherite' }, true),
  ];

  const QUEST_MAP = new Map(QUESTS.map((x) => [x.id, x]));
  const DAILY_IDS = QUESTS.filter((x) => x.type === 'daily').map((x) => x.id);

  function dailyValue(q, metric) {
    const n = Number(q.daily.counts[metric]) || 0;
    if (metric === 'review') return Math.max(n, FC.store?.todayCount?.() || 0);
    return n;
  }

  function evaluate(quest, snap, q) {
    const isDaily = quest.type === 'daily';
    const acc = q.accepted[quest.id];
    let status;
    let current = 0;

    if (isDaily) {
      current = dailyValue(q, quest.metric);
      if (q.daily.claimed[quest.id]) status = 'claimed';
      else if (acc) status = current >= quest.target ? 'ready' : 'active';
      else status = 'available';
    } else {
      const chain = QUESTS.filter((x) => x.npc === quest.npc && x.type === 'story');
      const idx = chain.findIndex((x) => x.id === quest.id);
      const prevDone = idx <= 0 || !!q.claimed[chain[idx - 1].id];
      const raw = metricValue(snap, quest.metric);
      if (q.claimed[quest.id]) { status = 'claimed'; current = quest.target; }
      else if (acc) {
        current = quest.absolute ? raw : raw - (Number(acc.baseline) || 0);
        status = current >= quest.target ? 'ready' : 'active';
      } else if (prevDone) { status = 'available'; current = quest.absolute ? raw : 0; }
      else status = 'locked';
    }
    current = Math.max(0, Math.min(quest.target, Math.floor(current)));
    const percent = Math.round((current / quest.target) * 100);
    return { ...quest, status, current, percent };
  }

  function getQuests(snap = null) {
    const s = snap || snapshot();
    const q = getState();
    return QUESTS.map((quest) => evaluate(quest, s, q));
  }

  function getNpcSummary(list = null) {
    const all = list || getQuests();
    return NPCS.map((npc) => {
      const mine = all.filter((x) => x.npc === npc.id);
      return {
        npc,
        ready: mine.filter((x) => x.status === 'ready').length,
        active: mine.filter((x) => x.status === 'active').length,
        available: mine.filter((x) => x.status === 'available').length,
        claimed: mine.filter((x) => x.status === 'claimed' && x.type === 'story').length,
        storyTotal: mine.filter((x) => x.type === 'story').length,
      };
    });
  }

  function accept(id) {
    const quest = QUEST_MAP.get(id);
    if (!quest) return { ok: false, error: 'Nhiệm vụ không tồn tại.' };
    const snap = snapshot();
    const q = getState();
    const view = evaluate(quest, snap, q);
    if (view.status !== 'available') return { ok: false, error: 'Nhiệm vụ này chưa thể nhận.' };
    q.accepted[id] = {
      at: Date.now(),
      baseline: quest.type === 'story' && !quest.absolute ? metricValue(snap, quest.metric) : 0,
      daily: quest.type === 'daily',
    };
    track('questAccepted', 1, { persist: false });
    persist();
    return { ok: true, quest };
  }

  function claim(id) {
    const quest = QUEST_MAP.get(id);
    if (!quest) return { ok: false, error: 'Nhiệm vụ không tồn tại.' };
    const q = getState();
    const view = evaluate(quest, snapshot(), q);
    if (view.status !== 'ready') return { ok: false, error: 'Nhiệm vụ chưa hoàn thành.' };

    delete q.accepted[id];
    q.npcDone[quest.npc] = 1;
    if (quest.type === 'daily') {
      q.daily.claimed[id] = true;
      track('dailyClaimed', 1, { persist: false });
      if (DAILY_IDS.every((d) => q.daily.claimed[d])) track('dailySweep', 1, { persist: false });
    } else {
      q.claimed[id] = Date.now();
    }
    track('questClaimed', 1, { persist: false });
    const gained = grantReward(quest.reward, `Nhiệm vụ NPC: ${quest.title}`);
    return { ok: true, quest, gained };
  }

  function readyCount() {
    try { return getQuests().filter((x) => x.status === 'ready').length; } catch (e) { return 0; }
  }

  FC.quests = {
    NPCS,
    QUESTS,
    dateKey,
    getState,
    persist,
    track,
    snapshot,
    metricValue,
    grantReward,
    getBonusXp,
    renderNpc,
    getNpc: (id) => NPC_MAP.get(id) || null,
    getQuests,
    getNpcSummary,
    accept,
    claim,
    readyCount,
  };
})(window.FC);
