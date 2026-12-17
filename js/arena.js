/* ==========================================================================
   arena.js — Lõi Đấu Trường PvP 1v1 (Supabase Realtime + Bot AI + Seeded Quiz)
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const TABLE = 'arena_matches';
  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  /* ---------------- 3 Bot AI Minecraft ---------------- */

  const BOTS = [
    {
      id: 'zombie',
      name: 'Zombie Tập Sự',
      difficulty: 'Dễ',
      tone: 'green',
      xp: 500,
      accuracy: 0.6,
      minDelayMs: 4500,
      maxDelayMs: 7500,
      desc: 'Tốc độ vừa phải, phù hợp khởi động phản xạ từ vựng.',
      rewardLabel: '+60 XP · Rương Đá (nếu thắng)',
      character: {
        skin: '#6AA84F',
        hairStyle: 'bald',
        hairColor: '#1D1B1A',
        eyes: 'red',
        shirt: 'steve',
        pants: '#2B3A67',
        cape: 'none',
        bg: 'forest',
        helmet: 'none',
        chestplate: 'armor_leather',
        leggings: 'legs_leather',
        boots: 'boots_leather',
        weapon: 'stick3',
        shield: 'shield_creeper',
      },
    },
    {
      id: 'skeleton',
      name: 'Skeleton Cung Thủ',
      difficulty: 'Trung bình',
      tone: 'blue',
      xp: 18000,
      accuracy: 0.78,
      minDelayMs: 3200,
      maxDelayMs: 5500,
      desc: 'Nhắm bắn chính xác cao, thử thách phản xạ nhanh.',
      rewardLabel: '+60 XP · Rương Đá (nếu thắng)',
      character: {
        skin: '#F7D5BA',
        hairStyle: 'bald',
        hairColor: '#E5E7EB',
        eyes: 'red',
        shirt: 'alex',
        pants: '#1F1D24',
        cape: 'none',
        bg: 'cave',
        helmet: 'helmet_iron',
        chestplate: 'armor_iron',
        leggings: 'legs_iron',
        boots: 'boots_iron',
        weapon: 'sword_iron',
        shield: 'shield_wood',
      },
    },
    {
      id: 'warden',
      name: 'Warden Bóng Tối',
      difficulty: 'Khó',
      tone: 'purple',
      xp: 220000,
      accuracy: 0.92,
      minDelayMs: 2000,
      maxDelayMs: 4000,
      desc: 'Trùm Deep Dark tốc độ cao, combo chí mạng cực nguy hiểm.',
      rewardLabel: '+60 XP · Rương Sắt (nếu thắng)',
      character: {
        skin: '#251E30',
        hairStyle: 'bald',
        hairColor: '#1D1B1A',
        eyes: 'purple',
        shirt: 'hoodie_purple',
        pants: '#443440',
        cape: 'end',
        bg: 'end',
        helmet: 'helmet_netherite',
        chestplate: 'armor_netherite',
        leggings: 'legs_netherite',
        boots: 'boots_netherite',
        weapon: 'axe_netherite',
        shield: 'shield_ender',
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

  async function listOpenRooms() {
    const sb = FC.cloud?.getClient?.();
    if (!sb || !FC.cloud?.isAuthenticated?.()) return [];
    const myId = FC.cloud?.getUser?.()?.id;
    const cutoff = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const { data, error } = await sb
      .from(TABLE)
      .select('id, code, topic_id, question_count, host_id, host_name, host_xp, host_character, created_at')
      .eq('status', 'waiting')
      .eq('is_public', true)
      .is('guest_id', null)
      .gte('created_at', cutoff)
      .order('created_at', { ascending: false })
      .limit(12);
    if (error) throw error;
    return (data || []).filter((r) => !myId || r.host_id !== myId);
  }

  async function createRoom({ topicId = 'mixed', questionCount = 10, isPublic = true } = {}) {
    const sb = requireSupabase();
    const me = getMyFighter();
    const n = Math.min(20, Math.max(5, Number(questionCount) || 10));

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
        updated_at: new Date().toISOString(),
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
    requireSupabase();
    const rooms = await listOpenRooms();
    for (let i = 0; i < rooms.length; i++) {
      try {
        const joined = await joinRoomByCode(rooms[i].code);
        return { role: 'guest', match: joined };
      } catch (e) {
        // Phòng vừa bị lấy -> thử phòng kế
      }
    }
    const created = await createRoom({ topicId, questionCount, isPublic: true });
    return { role: 'host', match: created };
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

  /* ---------------- Phần thưởng sau trận ---------------- */

  function awardMatchOutcome({ isOnline, result, accuracy = 0, isKo = false, botId = null }) {
    let xp = 20;
    let chest = null;
    const reason = isOnline ? 'Thưởng Đấu Trường PvP Online' : 'Thưởng Luyện Tập Đấu Trường Bot';

    if (isOnline) {
      if (result === 'win') {
        xp = 150;
        chest = (isKo || accuracy >= 90) ? 'emerald' : 'gold';
      } else {
        xp = 50;
        chest = 'wood';
      }
    } else if (result === 'win') {
      xp = 60;
      chest = botId === 'warden' ? 'iron' : 'stone';
    }

    FC.quests?.track?.('arenaMatch', 1, { persist: false });
    if (result === 'win') FC.quests?.track?.('arenaWin', 1, { persist: false });

    const gained = FC.quests?.grantReward
      ? FC.quests.grantReward({ xp, chest }, reason)
      : [`+${xp} XP`];

    return {
      xp,
      chestId: chest,
      chest: chest && FC.rewards ? FC.rewards.getChest(chest) : null,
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
