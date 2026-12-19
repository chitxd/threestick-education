/* ==========================================================================
   arena.js — Lõi Đấu Trường PvP 1v1 (Supabase Realtime + Bot AI + Seeded Quiz)
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const TABLE = 'arena_matches';
  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  /* ---------------- 12 Bot AI Minecraft (5 cấp độ) ---------------- */

  const BOTS = [
    {
      id: 'zombie',
      name: 'Zombie Tập Sự',
      difficulty: 'Dễ',
      tierKey: 'easy',
      tone: 'green',
      xp: 500,
      accuracy: 0.55,
      minDelayMs: 4800,
      maxDelayMs: 7800,
      winXp: 40,
      dropChance: 0.30,
      chestPool: [{ id: 'wood', weight: 75 }, { id: 'stone', weight: 25 }],
      desc: 'Tốc độ chậm rãi, phù hợp khởi động phản xạ từ vựng.',
      rewardLabel: '+40 XP · 30% rơi Rương Gỗ/Đá',
      character: {
        skin: '#6AA84F', hairStyle: 'bald', hairColor: '#1D1B1A', eyes: 'red',
        shirt: 'steve', pants: '#2B3A67', cape: 'none', bg: 'forest',
        helmet: 'none', chestplate: 'armor_leather', leggings: 'legs_leather',
        boots: 'boots_leather', weapon: 'stick3', shield: 'shield_wood',
      },
    },
    {
      id: 'creeper',
      name: 'Creeper Lén Lút',
      difficulty: 'Dễ',
      tierKey: 'easy',
      tone: 'green',
      xp: 1500,
      accuracy: 0.62,
      minDelayMs: 4400,
      maxDelayMs: 7200,
      winXp: 50,
      dropChance: 0.35,
      chestPool: [{ id: 'wood', weight: 60 }, { id: 'stone', weight: 40 }],
      desc: 'Bất ngờ áp sát nếu bạn chần chừ quá lâu.',
      rewardLabel: '+50 XP · 35% rơi Rương Gỗ/Đá',
      character: {
        skin: '#6AA84F', hairStyle: 'bald', hairColor: '#1D1B1A', eyes: 'green',
        shirt: 'alex', pants: '#5C4028', cape: 'creeper', bg: 'forest',
        helmet: 'creeper_hood', chestplate: 'armor_leather', leggings: 'legs_leather',
        boots: 'boots_leather', weapon: 'torch', shield: 'shield_creeper',
      },
    },
    {
      id: 'cave_spider',
      name: 'Nhện Hang Đá',
      difficulty: 'Dễ',
      tierKey: 'easy',
      tone: 'green',
      xp: 3500,
      accuracy: 0.66,
      minDelayMs: 3800,
      maxDelayMs: 6400,
      winXp: 55,
      dropChance: 0.38,
      chestPool: [{ id: 'stone', weight: 80 }, { id: 'iron', weight: 20 }],
      desc: 'Nhanh nhẹn trong bóng tối hang sâu, phản xạ ổn định.',
      rewardLabel: '+55 XP · 38% rơi Rương Đá/Sắt',
      character: {
        skin: '#4E3122', hairStyle: 'spiky', hairColor: '#1D1B1A', eyes: 'red',
        shirt: 'hoodie_red', pants: '#1F1D24', cape: 'none', bg: 'cave',
        helmet: 'headband', chestplate: 'armor_leather', leggings: 'legs_iron',
        boots: 'boots_leather', weapon: 'pickaxe_iron', shield: 'shield_creeper',
      },
    },
    {
      id: 'skeleton',
      name: 'Skeleton Cung Thủ',
      difficulty: 'Trung bình',
      tierKey: 'medium',
      tone: 'blue',
      xp: 8000,
      accuracy: 0.72,
      minDelayMs: 3400,
      maxDelayMs: 5800,
      winXp: 70,
      dropChance: 0.42,
      chestPool: [{ id: 'stone', weight: 65 }, { id: 'iron', weight: 35 }],
      desc: 'Nhắm bắn chính xác cao, thử thách phản xạ nhanh.',
      rewardLabel: '+70 XP · 42% rơi Rương Đá/Sắt',
      character: {
        skin: '#F7D5BA', hairStyle: 'bald', hairColor: '#E5E7EB', eyes: 'red',
        shirt: 'alex', pants: '#1F1D24', cape: 'none', bg: 'cave',
        helmet: 'helmet_iron', chestplate: 'armor_iron', leggings: 'legs_iron',
        boots: 'boots_iron', weapon: 'sword_iron', shield: 'shield_wood',
      },
    },
    {
      id: 'drowned',
      name: 'Drowned Đáy Biển',
      difficulty: 'Trung bình',
      tierKey: 'medium',
      tone: 'blue',
      xp: 18000,
      accuracy: 0.75,
      minDelayMs: 3200,
      maxDelayMs: 5400,
      winXp: 80,
      dropChance: 0.45,
      chestPool: [{ id: 'iron', weight: 75 }, { id: 'gold', weight: 25 }],
      desc: 'Chiến binh dưới đáy đại dương với đòn đánh đều đặn.',
      rewardLabel: '+80 XP · 45% rơi Rương Sắt/Vàng',
      character: {
        skin: '#6AA84F', hairStyle: 'long', hairColor: '#2EA8C8', eyes: 'blue',
        shirt: 'steve', pants: '#2B3A67', cape: 'none', bg: 'diamond',
        helmet: 'helmet_iron', chestplate: 'armor_iron', leggings: 'legs_iron',
        boots: 'boots_iron', weapon: 'pickaxe_iron', shield: 'shield_diamond',
      },
    },
    {
      id: 'pillager',
      name: 'Pillager Đột Kích',
      difficulty: 'Trung bình',
      tierKey: 'medium',
      tone: 'blue',
      xp: 35000,
      accuracy: 0.79,
      minDelayMs: 3000,
      maxDelayMs: 5000,
      winXp: 90,
      dropChance: 0.48,
      chestPool: [{ id: 'iron', weight: 60 }, { id: 'gold', weight: 40 }],
      desc: 'Kẻ cướp tiền đồn với nhịp trả lời liên tục gây áp lực.',
      rewardLabel: '+90 XP · 48% rơi Rương Sắt/Vàng',
      character: {
        skin: '#B67B52', hairStyle: 'classic', hairColor: '#4A2E1B', eyes: 'green',
        shirt: 'hoodie_red', pants: '#5C4028', cape: 'migrator', bg: 'forest',
        helmet: 'helmet_iron', chestplate: 'armor_iron', leggings: 'legs_gold',
        boots: 'boots_iron', weapon: 'sword_iron', shield: 'shield_cherry',
      },
    },
    {
      id: 'witch',
      name: 'Phù Thủy Đầm Lầy',
      difficulty: 'Khó',
      tierKey: 'hard',
      tone: 'purple',
      xp: 65000,
      accuracy: 0.82,
      minDelayMs: 2800,
      maxDelayMs: 4600,
      winXp: 110,
      dropChance: 0.52,
      chestPool: [{ id: 'gold', weight: 75 }, { id: 'emerald', weight: 25 }],
      desc: 'Sử dụng phép thuật từ vựng, tỉ lệ sai sót rất thấp.',
      rewardLabel: '+110 XP · 52% rơi Rương Vàng/Ngọc Lục Bảo',
      character: {
        skin: '#D69E76', hairStyle: 'long', hairColor: '#7C4DFF', eyes: 'purple',
        shirt: 'hoodie_purple', pants: '#443440', cape: 'cherry', bg: 'cherry',
        helmet: 'headband', chestplate: 'armor_gold', leggings: 'legs_gold',
        boots: 'boots_gold', weapon: 'book', shield: 'shield_cherry',
      },
    },
    {
      id: 'piglin_brute',
      name: 'Piglin Bạo Chúa',
      difficulty: 'Khó',
      tierKey: 'hard',
      tone: 'purple',
      xp: 120000,
      accuracy: 0.85,
      minDelayMs: 2500,
      maxDelayMs: 4200,
      winXp: 130,
      dropChance: 0.55,
      chestPool: [{ id: 'gold', weight: 55 }, { id: 'emerald', weight: 45 }],
      desc: 'Thủ lĩnh Pháo đài Nether, cực mạnh với giáp vàng ròng.',
      rewardLabel: '+130 XP · 55% rơi Rương Vàng/Ngọc Lục Bảo',
      character: {
        skin: '#E6B89C', hairStyle: 'spiky', hairColor: '#E6C15A', eyes: 'gold',
        shirt: 'tunic_gold', pants: '#5C4028', cape: 'migrator', bg: 'nether',
        helmet: 'crown', chestplate: 'armor_gold', leggings: 'legs_gold',
        boots: 'boots_gold', weapon: 'sword_gold', shield: 'shield_gold',
      },
    },
    {
      id: 'enderman',
      name: 'Enderman Hư Không',
      difficulty: 'Khó',
      tierKey: 'hard',
      tone: 'purple',
      xp: 220000,
      accuracy: 0.88,
      minDelayMs: 2300,
      maxDelayMs: 3900,
      winXp: 150,
      dropChance: 0.60,
      chestPool: [{ id: 'emerald', weight: 70 }, { id: 'diamond', weight: 30 }],
      desc: 'Tốc độ chớp nhoáng từ The End, giữ chuỗi combo đáng gờm.',
      rewardLabel: '+150 XP · 60% rơi Rương Lục Bảo/Kim Cương',
      character: {
        skin: '#251E30', hairStyle: 'bald', hairColor: '#7C4DFF', eyes: 'purple',
        shirt: 'hoodie_purple', pants: '#1F1D24', cape: 'end', bg: 'end',
        helmet: 'helmet_diamond', chestplate: 'armor_diamond', leggings: 'legs_diamond',
        boots: 'boots_diamond', weapon: 'sword_diamond', shield: 'shield_ender',
      },
    },
    {
      id: 'wither_skeleton',
      name: 'Wither Skeleton',
      difficulty: 'Siêu khó',
      tierKey: 'extreme',
      tone: 'danger',
      xp: 400000,
      accuracy: 0.91,
      minDelayMs: 2000,
      maxDelayMs: 3500,
      winXp: 180,
      dropChance: 0.65,
      chestPool: [{ id: 'emerald', weight: 45 }, { id: 'diamond', weight: 55 }],
      desc: 'Vệ binh địa ngục Nether, combo liên hoàn gây sát thương lớn.',
      rewardLabel: '+180 XP · 65% rơi Rương Lục Bảo/Kim Cương',
      character: {
        skin: '#4E3122', hairStyle: 'bald', hairColor: '#1D1B1A', eyes: 'red',
        shirt: 'hoodie_red', pants: '#1F1D24', cape: 'migrator', bg: 'nether',
        helmet: 'helmet_netherite', chestplate: 'armor_netherite', leggings: 'legs_netherite',
        boots: 'boots_diamond', weapon: 'sword_netherite', shield: 'shield_nether',
      },
    },
    {
      id: 'warden',
      name: 'Warden Bóng Tối',
      difficulty: 'Siêu khó',
      tierKey: 'extreme',
      tone: 'danger',
      xp: 680000,
      accuracy: 0.93,
      minDelayMs: 1800,
      maxDelayMs: 3200,
      winXp: 220,
      dropChance: 0.70,
      chestPool: [{ id: 'diamond', weight: 75 }, { id: 'netherite', weight: 25 }],
      desc: 'Trùm Deep Dark tốc độ cao, gần như không mắc sai lầm.',
      rewardLabel: '+220 XP · 70% rơi Rương Kim Cương/Netherite',
      character: {
        skin: '#251E30', hairStyle: 'bald', hairColor: '#2EA8C8', eyes: 'blue',
        shirt: 'steve', pants: '#1F1D24', cape: 'end', bg: 'diamond',
        helmet: 'helmet_netherite', chestplate: 'armor_netherite', leggings: 'legs_netherite',
        boots: 'boots_netherite', weapon: 'pickaxe_diamond', shield: 'shield_diamond',
      },
    },
    {
      id: 'ender_dragon',
      name: 'Ender Dragon Hóa Thân',
      difficulty: 'Huyền thoại',
      tierKey: 'legend',
      tone: 'warning',
      xp: 1000000,
      accuracy: 0.96,
      minDelayMs: 1600,
      maxDelayMs: 2800,
      winXp: 300,
      dropChance: 0.75,
      chestPool: [{ id: 'diamond', weight: 45 }, { id: 'netherite', weight: 55 }],
      desc: 'Trùm cuối The End tối thượng — phản xạ siêu nhanh & độ chuẩn 96%.',
      rewardLabel: '+300 XP · 75% rơi Rương Kim Cương/Netherite',
      character: {
        skin: '#251E30', hairStyle: 'spiky', hairColor: '#E6C15A', eyes: 'purple',
        shirt: 'tunic_gold', pants: '#443440', cape: 'end', bg: 'end',
        helmet: 'crown', chestplate: 'armor_netherite', leggings: 'legs_netherite',
        boots: 'boots_netherite', weapon: 'axe_netherite', shield: 'shield_ender',
      },
    },
  ];

  const BOT_MAP = new Map(BOTS.map((b) => [b.id, b]));

  /* ---------------- PRNG cố định theo seed ---------------- */

  function hashSeed(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function seededShuffle(list, rng) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function randomCode(len = 6) {
    let out = '';
    for (let i = 0; i < len; i++) {
      out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
    return out;
  }

  function randomSeed() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  /* ---------------- Nguồn từ vựng & Sinh bộ đề đồng nhất ---------------- */

  function getTopicsForArena() {
    const list = [{ id: 'mixed', name: 'Tổng hợp tất cả chủ đề (5.000+ từ)' }];
    if (FC.topicRegistry) {
      FC.topicRegistry.getTopics().forEach((t) => {
        list.push({ id: t.id, name: `${t.name} (${t.cards.length} từ)` });
      });
    }
    return list;
  }

  function collectCardsForTopic(topicId) {
    const seen = new Set();
    const out = [];
    const pushCard = (c) => {
      if (!c || !c.word || !c.meaning) return;
      const key = String(c.word).trim().toLowerCase();
      if (!key || seen.has(key)) return;
      seen.add(key);
      out.push({
        id: c.id || key,
        word: String(c.word).trim(),
        ipa: String(c.ipa || '').trim(),
        pos: String(c.pos || '').trim(),
        meaning: String(c.meaning).trim(),
      });
    };

    if (topicId && topicId !== 'mixed' && FC.topicRegistry) {
      const topic = FC.topicRegistry.getTopic(topicId);
      if (topic && Array.isArray(topic.cards)) {
        topic.cards.forEach(pushCard);
      }
    }

    if (out.length < 20 && FC.topicRegistry) {
      FC.topicRegistry.getTopics().forEach((t) => {
        t.cards.forEach(pushCard);
      });
    }

    if (out.length < 20 && FC.store) {
      FC.store.getDecks().forEach((d) => {
        (d.cards || []).forEach(pushCard);
      });
    }

    return out;
  }

  function buildQuestions(topicId, seed, count = 10) {
    const n = Math.min(20, Math.max(5, Number(count) || 10));
    const pool = collectCardsForTopic(topicId);
    if (pool.length < 4) return [];

    const rng = mulberry32(hashSeed(`${topicId || 'mixed'}::${seed || 'arena'}`));
    const shuffled = seededShuffle(pool, rng);
    const picked = [];
    for (let i = 0; i < n; i++) {
      picked.push(shuffled[i % shuffled.length]);
    }

    const modes = ['en-vi', 'vi-en', 'listen'];
    return picked.map((card, idx) => {
      const mode = modes[idx % modes.length];
      const targetVal = mode === 'vi-en' ? card.word : card.meaning;
      const distractorPool = seededShuffle(
        pool.filter((x) => (mode === 'vi-en' ? x.word !== card.word : x.meaning !== card.meaning)),
        rng
      ).slice(0, 3);

      const options = seededShuffle(
        [targetVal, ...distractorPool.map((x) => (mode === 'vi-en' ? x.word : x.meaning))],
        rng
      );

      let eyebrow = 'Chọn nghĩa tiếng Việt đúng';
      let prompt = card.word;
      let subPrompt = [card.ipa, card.pos].filter(Boolean).join(' · ');

      if (mode === 'vi-en') {
        eyebrow = 'Chọn từ tiếng Anh tương ứng';
        prompt = card.meaning;
        subPrompt = card.pos ? `Loại từ: ${card.pos}` : '';
      } else if (mode === 'listen') {
        eyebrow = 'Nghe phát âm & chọn nghĩa đúng';
        prompt = card.word;
        subPrompt = card.ipa || '';
      }

      return {
        index: idx,
        mode,
        eyebrow,
        prompt,
        subPrompt,
        card,
        options,
        answer: targetVal,
        answerIndex: options.indexOf(targetVal),
      };
    });
  }

  /* ---------------- Điểm số & Sát thương ---------------- */

  function scoreAnswer(isCorrect, timeLeftSec, currentCombo) {
    if (!isCorrect) {
      return { correct: false, combo: 0, points: 0, damage: 0, isCrit: false };
    }
    const combo = Math.max(1, (Number(currentCombo) || 0) + 1);
    const sec = Math.max(0, Number(timeLeftSec) || 0);
    const speedBonus = Math.round(sec * 8);
    const comboBonus = Math.min(combo - 1, 5) * 15;
    const points = 100 + speedBonus + comboBonus;
    const isCrit = combo >= 3;
    const damage = isCrit ? 15 : 10;
    return { correct: true, combo, points, damage, isCrit };
  }

  /* ---------------- Hồ sơ Chiến binh hiện tại ---------------- */

  function getMyFighter() {
    const cloud = FC.cloud?.getSnapshot?.() || {};
    const settings = FC.store?.getSettings?.() || {};
    const userId = FC.cloud?.getUser?.()?.id || null;
    const name = String(settings.userName || cloud.profile?.display_name || 'Vocabulary Explorer').trim() || 'Explorer';
    const xp = FC.ranks?.getTotalXp?.() || 0;
    const character = FC.character?.getConfig?.() || {};
    return { id: userId, name, xp, character };
  }

  function requireSupabase() {
    const sb = FC.cloud?.getClient?.();
    if (!sb) throw new Error('Không thể kết nối máy chủ Đấu Trường.');
    if (!FC.cloud?.isAuthenticated?.()) {
      throw new Error('Bạn cần đăng nhập tài khoản để đấu PvP Online 2 người thật.');
    }
    return sb;
  }

  /* ---------------- API Supabase PvP Online ---------------- */

  async function cancelMyWaitingRooms() {
    const sb = FC.cloud?.getClient?.();
    if (!sb || !FC.cloud?.isAuthenticated?.()) return 0;
    const { data, error } = await sb.rpc('arena_cancel_my_waiting');
    if (!error) return Number(data) || 0;
    // Fallback nếu RPC chưa khả dụng
    const myId = FC.cloud?.getUser?.()?.id;
    if (!myId) return 0;
    await sb
      .from(TABLE)
      .update({ status: 'cancelled' })
      .eq('host_id', myId)
      .eq('status', 'waiting');
    return 0;
  }

  async function listOpenRooms() {
    const sb = FC.cloud?.getClient?.();
    if (!sb || !FC.cloud?.isAuthenticated?.()) return [];
    const { data, error } = await sb.rpc('arena_list_open_rooms', { p_limit: 12 });
    if (!error && Array.isArray(data)) return data;
    // Fallback dùng updated_at trong 35s gần nhất
    const myId = FC.cloud?.getUser?.()?.id;
    const cutoff = new Date(Date.now() - 35 * 1000).toISOString();
    const res = await sb
      .from(TABLE)
      .select('id, code, topic_id, question_count, host_id, host_name, host_xp, host_character, created_at, updated_at')
      .eq('status', 'waiting')
      .eq('is_public', true)
      .is('guest_id', null)
      .gte('updated_at', cutoff)
      .order('updated_at', { ascending: false })
      .limit(12);
    if (res.error) throw res.error;
    return (res.data || []).filter((r) => !myId || r.host_id !== myId);
  }

  async function createRoom({ topicId = 'mixed', questionCount = 10, isPublic = true } = {}) {
    const sb = requireSupabase();
    const me = getMyFighter();
    const n = Math.min(20, Math.max(5, Number(questionCount) || 10));

    await cancelMyWaitingRooms().catch(() => {});

    let lastErr = null;
    for (let attempt = 0; attempt < 4; attempt++) {
      const code = randomCode(6);
      const { data, error } = await sb
        .from(TABLE)
        .insert({
          code,
          status: 'waiting',
          is_public: Boolean(isPublic),
          topic_id: topicId || 'mixed',
          seed: randomSeed(),
          question_count: n,
          host_id: me.id,
          host_name: me.name.slice(0, 40),
          host_xp: me.xp,
          host_character: me.character,
        })
        .select('*')
        .single();
      if (!error && data) return data;
      lastErr = error;
      if (error?.code !== '23505') break;
    }
    throw lastErr || new Error('Không thể tạo phòng đấu mới.');
  }

  async function joinRoomByCode(rawCode) {
    const sb = requireSupabase();
    const me = getMyFighter();
    const code = String(rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length < 4) throw new Error('Mã phòng không hợp lệ.');

    await cancelMyWaitingRooms().catch(() => {});

    const { data: room, error: findErr } = await sb
      .from(TABLE)
      .select('*')
      .eq('code', code)
      .maybeSingle();
    if (findErr) throw findErr;
    if (!room) throw new Error(`Không tìm thấy phòng có mã "${code}".`);
    if (room.host_id === me.id) throw new Error('Bạn không thể tự vào phòng của chính mình.');
    if (room.status !== 'waiting' || room.guest_id) {
      throw new Error('Phòng này đã đủ người hoặc đã kết thúc.');
    }

    const { data: updated, error: updErr } = await sb
      .from(TABLE)
      .update({
        guest_id: me.id,
        guest_name: me.name.slice(0, 40),
        guest_xp: me.xp,
        guest_character: me.character,
        status: 'playing',
        started_at: new Date().toISOString(),
      })
      .eq('id', room.id)
      .eq('status', 'waiting')
      .is('guest_id', null)
      .select('*')
      .single();

    if (updErr || !updated) {
      throw new Error('Có người chơi khác vừa vào phòng trước bạn.');
    }
    return updated;
  }

  async function quickMatch({ topicId = 'mixed', questionCount = 10 } = {}) {
    const sb = requireSupabase();
    const me = getMyFighter();
    const n = Math.min(20, Math.max(5, Number(questionCount) || 10));

    const { data, error } = await sb.rpc('arena_quick_match', {
      p_topic_id: topicId || 'mixed',
      p_question_count: n,
      p_name: me.name.slice(0, 40),
      p_xp: me.xp,
      p_character: me.character,
    });

    if (error) throw error;
    if (!data) throw new Error('Không thể ghép trận lúc này, vui lòng thử lại.');
    return {
      role: data.host_id === me.id ? 'host' : 'guest',
      match: data,
    };
  }

  async function heartbeatAndMergeWaiting(matchId) {
    const sb = FC.cloud?.getClient?.();
    if (!sb || !matchId || !FC.cloud?.isAuthenticated?.()) return null;
    const me = getMyFighter();
    const { data, error } = await sb.rpc('arena_try_merge_waiting', {
      p_match_id: matchId,
      p_name: me.name.slice(0, 40),
      p_xp: me.xp,
      p_character: me.character,
    });
    if (error) throw error;
    return data || null;
  }

  async function cancelRoom(matchId) {
    const sb = FC.cloud?.getClient?.();
    if (!sb || !matchId) return;
    await sb
      .from(TABLE)
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('id', matchId)
      .eq('status', 'waiting');
  }

  async function submitProgress(matchId, role, payload) {
    const sb = requireSupabase();
    const prefix = role === 'host' ? 'host_' : 'guest_';
    const patch = {
      [`${prefix}score`]: Math.max(0, Math.round(Number(payload.score) || 0)),
      [`${prefix}correct`]: Math.max(0, Math.round(Number(payload.correct) || 0)),
      [`${prefix}combo`]: Math.max(0, Math.round(Number(payload.combo) || 0)),
      [`${prefix}index`]: Math.max(0, Math.round(Number(payload.index) || 0)),
      [`${prefix}dmg_dealt`]: Math.max(0, Math.round(Number(payload.dmgDealt) || 0)),
      [`${prefix}finished`]: Boolean(payload.finished),
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await sb
      .from(TABLE)
      .update(patch)
      .eq('id', matchId)
      .select('*')
      .single();
    if (error) throw error;
    return data;
  }

  async function finishMatch(matchId, winnerId = null) {
    const sb = requireSupabase();
    const { data, error } = await sb
      .from(TABLE)
      .update({
        status: 'finished',
        winner_id: winnerId || null,
        finished_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', matchId)
      .eq('status', 'playing')
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  function subscribeMatch(matchId, onChange) {
    const sb = FC.cloud?.getClient?.();
    if (!sb || !matchId) return () => {};

    let active = true;
    const channel = sb
      .channel(`arena-match-${matchId}-${Math.random().toString(36).slice(2, 7)}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: TABLE, filter: `id=eq.${matchId}` },
        (payload) => {
          if (active && payload?.new) onChange(payload.new);
        }
      )
      .subscribe();

    // Polling dự phòng mỗi 2.5s phòng trường hợp WebSocket bị nghẽn
    const timer = setInterval(async () => {
      if (!active) return;
      try {
        const { data } = await sb.from(TABLE).select('*').eq('id', matchId).maybeSingle();
        if (active && data) onChange(data);
      } catch (e) { /* bỏ qua lỗi mạng tạm thời */ }
    }, 2500);

    return () => {
      active = false;
      clearInterval(timer);
      try { sb.removeChannel(channel); } catch (e) { /* bỏ qua */ }
    };
  }

  /* ---------------- Phần thưởng sau trận (Rơi rương theo tỉ lệ) ---------------- */

  function pickWeightedChest(pool) {
    if (!Array.isArray(pool) || !pool.length) return null;
    const total = pool.reduce((sum, x) => sum + (Number(x.weight) || 0), 0);
    if (total <= 0) return pool[0].id;
    let roll = Math.random() * total;
    for (let i = 0; i < pool.length; i++) {
      roll -= Number(pool[i].weight) || 0;
      if (roll <= 0) return pool[i].id;
    }
    return pool[pool.length - 1].id;
  }

  function awardMatchOutcome({ isOnline, result, accuracy = 0, isKo = false, botId = null }) {
    let xp = 20;
    let dropChance = 0;
    let pool = [];
    const reason = isOnline ? 'Rơi từ Đấu Trường PvP Online' : 'Rơi khi hạ Bot Đấu Trường';

    if (isOnline) {
      if (result === 'win') {
        xp = 150;
        dropChance = (isKo || accuracy >= 90) ? 0.80 : 0.65;
        pool = [{ id: 'gold', weight: 50 }, { id: 'emerald', weight: 35 }, { id: 'diamond', weight: 15 }];
      } else {
        xp = 50;
        dropChance = 0.25;
        pool = [{ id: 'wood', weight: 70 }, { id: 'stone', weight: 30 }];
      }
    } else if (result === 'win') {
      const bot = BOT_MAP.get(botId) || BOTS[0];
      xp = bot.winXp || 60;
      dropChance = Number(bot.dropChance) || 0.35;
      pool = bot.chestPool || [{ id: 'stone', weight: 100 }];
    }

    const chest = (dropChance > 0 && pool.length && Math.random() < dropChance)
      ? pickWeightedChest(pool)
      : null;

    FC.quests?.track?.('arenaMatch', 1, { persist: false });
    if (result === 'win') FC.quests?.track?.('arenaWin', 1, { persist: false });

    const gained = FC.quests?.grantReward
      ? FC.quests.grantReward({ xp, chest }, reason)
      : [`+${xp} XP`];

    return {
      xp,
      chestId: chest,
      chest: chest && FC.rewards ? FC.rewards.getChest(chest) : null,
      dropped: Boolean(chest),
      dropChancePct: Math.round(dropChance * 100),
      gained,
    };
  }

  FC.arena = {
    BOTS,
    getBot: (id) => BOT_MAP.get(id) || BOTS[0],
    getTopicsForArena,
    buildQuestions,
    scoreAnswer,
    getMyFighter,
    listOpenRooms,
    cancelMyWaitingRooms,
    heartbeatAndMergeWaiting,
    createRoom,
    joinRoomByCode,
    quickMatch,
    cancelRoom,
    submitProgress,
    finishMatch,
    subscribeMatch,
    awardMatchOutcome,
  };
})(window.FC);
