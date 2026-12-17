/* ==========================================================================
   adventure/vocabularyProvider.js — Bộ cấp từ & sinh câu hỏi cho 330 màn chơi
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const TIER_BY_TOPIC = {
    'family': 1, 'school': 1, 'friends': 1, 'house-home': 1, 'food-drinks': 1,
    'clothes-fashion': 1, 'daily-activities': 1, 'weather': 1, 'hobbies': 1,
    'health': 2, 'sports': 2, 'travel': 2, 'transportation': 2, 'shopping': 2,
    'city-countryside': 2, 'public-places': 2, 'nature-animals': 2,
    'feelings-personality': 3, 'festivals-traditions': 3, 'jobs-careers': 3,
    'social-media': 3, 'money-finance': 3, 'environment': 3,
    'technology': 4, 'education': 4,
  };

  const STAGE_META = [
    null,
    { index: 1, title: 'Khám phá', subtitle: 'Ôn nhanh từ vựng & Trắc nghiệm Anh–Việt / Việt–Anh', hearts: 3, count: 8, isBoss: false },
    { index: 2, title: 'Sinh tồn', subtitle: 'Nghe phát âm chuẩn & Chọn từ đúng theo ngữ cảnh', hearts: 3, count: 8, isBoss: false },
    { index: 3, title: 'Chế tạo', subtitle: 'Điền chữ cái còn thiếu & Ghép chính tả tiếng Anh', hearts: 3, count: 8, isBoss: false },
    { index: 4, title: 'Thử thách Biome', subtitle: 'Vận dụng toàn diện dưới cơ chế môi trường của Biome', hearts: 3, count: 8, isBoss: false },
    { index: 5, title: 'Đấu Boss Biome', subtitle: 'Hạ gục Boss giữ cửa bằng chuỗi trả lời chuẩn xác', hearts: 5, count: 16, isBoss: true },
  ];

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

  function collectCatalogPool() {
    const byTier = { 1: [], 2: [], 3: [], 4: [] };
    const seen = new Set();

    const addItem = (card, tier) => {
      if (!card || !card.word || !card.meaning) return;
      const key = card.word.trim().toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      const t = Math.min(4, Math.max(1, Number(tier) || 2));
      byTier[t].push({
        id: card.id || key,
        word: card.word.trim(),
        ipa: card.ipa || '',
        pos: card.pos || '',
        meaning: card.meaning.trim(),
        example: card.example || '',
        exampleVi: card.exampleVi || '',
      });
    };

    if (FC.topicRegistry) {
      FC.topicRegistry.getTopics().forEach((topic) => {
        const tier = TIER_BY_TOPIC[topic.id] || 2;
        topic.cards.forEach((c) => addItem(c, tier));
      });
    }

    if (FC.mockData && Array.isArray(FC.mockData.decks)) {
      FC.mockData.decks.forEach((d, idx) => {
        const tier = idx >= 2 ? 4 : 2;
        (d.cards || []).forEach((c) => addItem(c, tier));
      });
    }

    const all = [...byTier[1], ...byTier[2], ...byTier[3], ...byTier[4]];
    return { byTier, all };
  }

  function maskWordInSentence(sentence, word) {
    if (!sentence || !word) return '';
    const clean = word.trim();
    const esc = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b${esc}\\w*`, 'i');
    if (re.test(sentence)) return sentence.replace(re, '_____');
    return '';
  }

  function buildLetterPattern(word, hideFirst = false, rng) {
    const letters = word.split('');
    const alphaIdx = [];
    letters.forEach((ch, idx) => {
      if (/[a-z]/i.test(ch)) alphaIdx.push(idx);
    });
    if (alphaIdx.length <= 2) return letters.map((c) => (/[a-z]/i.test(c) ? '_' : c)).join(' ');

    const revealSet = new Set();
    if (!hideFirst) revealSet.add(alphaIdx[0]);
    if (alphaIdx.length >= 6 && !hideFirst) {
      const mid = alphaIdx[Math.floor(alphaIdx.length / 2)];
      revealSet.add(mid);
    }
    if (alphaIdx.length >= 8 && !hideFirst) {
      revealSet.add(alphaIdx[alphaIdx.length - 1]);
    }
    // Đảm bảo vẫn giữ ít nhất 1 ký tự ẩn
    if (revealSet.size >= alphaIdx.length) {
      revealSet.delete(alphaIdx[Math.floor(rng() * alphaIdx.length)]);
    }

    return letters
      .map((ch, idx) => {
        if (!/[a-z]/i.test(ch)) return ch === ' ' ? '  ' : ch;
        return revealSet.has(idx) ? ch : '_';
      })
      .join(' ');
  }

  function buildMcOptions(targetCard, pool, mode, rng) {
    const correctLabel = mode === 'en-vi' ? targetCard.meaning : targetCard.word;
    const seen = new Set([correctLabel.toLowerCase()]);
    const candidates = seededShuffle(pool.filter((c) => c.word.toLowerCase() !== targetCard.word.toLowerCase()), rng);
    const distractors = [];

    for (const c of candidates) {
      const lbl = mode === 'en-vi' ? c.meaning : c.word;
      if (!seen.has(lbl.toLowerCase())) {
        seen.add(lbl.toLowerCase());
        distractors.push({ label: lbl, isCorrect: false });
        if (distractors.length === 3) break;
      }
    }

    return seededShuffle([{ label: correctLabel, isCorrect: true }, ...distractors], rng);
  }

  function buildQuestion(card, kind, pool, biome, rng) {
    const mechanic = biome?.hazard?.mechanic || '';
    const hideMeta = mechanic === 'void-hardcore' || mechanic === 'hide-hint' || mechanic === 'hard-typing';

    if (kind === 'en-vi' || kind === 'vi-en') {
      return {
        kind,
        card,
        prompt: kind === 'en-vi' ? card.word : card.meaning,
        ipa: hideMeta || kind === 'vi-en' ? '' : card.ipa,
        pos: hideMeta ? '' : card.pos,
        canAutoSpeak: kind === 'en-vi',
        options: buildMcOptions(card, pool, kind, rng),
      };
    }

    if (kind === 'listen') {
      return {
        kind: 'listen',
        card,
        prompt: 'Nghe phát âm và chọn từ vựng tương ứng',
        hintMeaning: card.meaning,
        canAutoSpeak: true,
        options: buildMcOptions(card, pool, 'vi-en', rng),
      };
    }

    if (kind === 'context') {
      const masked = maskWordInSentence(card.example, card.word);
      if (masked) {
        return {
          kind: 'context',
          card,
          prompt: masked,
          translation: card.exampleVi || card.meaning,
          pos: hideMeta ? '' : card.pos,
          canAutoSpeak: false,
          options: buildMcOptions(card, pool, 'vi-en', rng),
        };
      }
      return {
        kind: 'vi-en',
        card,
        prompt: card.meaning,
        ipa: '',
        pos: hideMeta ? '' : card.pos,
        canAutoSpeak: false,
        options: buildMcOptions(card, pool, 'vi-en', rng),
      };
    }

    if (kind === 'fill-letters') {
      return {
        kind: 'fill-letters',
        card,
        prompt: card.meaning,
        pattern: buildLetterPattern(card.word, mechanic === 'hard-typing' || mechanic === 'void-hardcore', rng),
        ipa: hideMeta ? '' : card.ipa,
        pos: hideMeta ? '' : card.pos,
        example: hideMeta ? '' : maskWordInSentence(card.example, card.word),
        canAutoSpeak: false,
      };
    }

    // spell
    return {
      kind: 'spell',
      card,
      prompt: card.meaning,
      pattern: `${card.word.length} ký tự${card.word.includes(' ') ? ' (có khoảng trắng)' : ''}`,
      ipa: hideMeta ? '' : card.ipa,
      pos: hideMeta ? '' : card.pos,
      example: hideMeta ? '' : maskWordInSentence(card.example, card.word),
      canAutoSpeak: true,
    };
  }

  function getWordsForBiome(biome, stageIndex) {
    const customDeckId = FC.adventureProgress?.getCustomDeckId(biome.id);
    if (customDeckId) {
      const deck = FC.store?.getDeck(customDeckId);
      if (deck && deck.cards.length >= 4) {
        return { sourceName: deck.name, isCustom: true, words: deck.cards };
      }
    }

    const { byTier, all } = collectCatalogPool();
    const tier = Math.min(4, Math.max(1, Number(biome.tier) || 1));
    // Pha trộn chủ yếu từ đúng tầng của Biome + thêm một phần từ các tầng liền kề
    const primary = byTier[tier] || [];
    const secondary = [
      ...(byTier[Math.max(1, tier - 1)] || []),
      ...(byTier[Math.min(4, tier + 1)] || []),
    ];

    const rng = mulberry32(hashSeed(`${biome.id}:words:t${tier}`));
    const mixed = seededShuffle(primary, rng).concat(seededShuffle(secondary, rng));
    return {
      sourceName: `Kho chuẩn Cấp độ ${tier}`,
      isCustom: false,
      words: mixed.length >= 16 ? mixed : all,
    };
  }

  function buildStageSession(biome, stageIndex) {
    const sIdx = Math.max(1, Math.min(5, Number(stageIndex) || 1));
    const baseMeta = STAGE_META[sIdx];
    const mechanic = biome?.hazard?.mechanic || '';
    const isHardcore2Hp = sIdx === 4 && (mechanic === 'hardcore-2hp' || mechanic === 'void-hardcore');
    const questionCount = sIdx === 4 && (mechanic === 'mixed-sprint' || mechanic === 'fast-bonus')
      ? 10
      : baseMeta.count;
    const hearts = sIdx === 4 ? (isHardcore2Hp ? 2 : (biome.hazard?.hearts || 3)) : baseMeta.hearts;

    const { sourceName, isCustom, words } = getWordsForBiome(biome, sIdx);
    const rng = mulberry32(hashSeed(`${biome.id}:stage-${sIdx}`));
    const shuffled = seededShuffle(words, rng);

    // Lấy lát cắt riêng cho từng màn để ít trùng nhau giữa Màn 1..5
    const sliceOffset = ((sIdx - 1) * 10) % Math.max(1, shuffled.length);
    const rotated = shuffled.slice(sliceOffset).concat(shuffled.slice(0, sliceOffset));
    const selectedCards = [];
    for (let i = 0; i < questionCount; i++) {
      selectedCards.push(rotated[i % rotated.length]);
    }

    const previewWords = selectedCards.slice(0, 8);

    let kinds = [];
    if (sIdx === 1) {
      kinds = ['en-vi', 'en-vi', 'vi-en', 'en-vi', 'vi-en', 'en-vi', 'vi-en', 'en-vi'];
    } else if (sIdx === 2) {
      kinds = ['listen', 'context', 'listen', 'context', 'listen', 'context', 'listen', 'context'];
    } else if (sIdx === 3) {
      kinds = ['fill-letters', 'spell', 'fill-letters', 'spell', 'fill-letters', 'spell', 'fill-letters', 'spell'];
    } else if (sIdx === 4) {
      if (mechanic === 'ash-typing' || mechanic === 'hard-typing') {
        kinds = ['spell', 'fill-letters', 'spell', 'fill-letters', 'context', 'spell', 'fill-letters', 'spell'];
      } else if (mechanic === 'ender-teleport' || mechanic === 'slippery-shuffle') {
        kinds = ['en-vi', 'vi-en', 'listen', 'context', 'en-vi', 'listen', 'vi-en', 'context'];
      } else {
        kinds = ['en-vi', 'listen', 'fill-letters', 'context', 'spell', 'vi-en', 'listen', 'spell', 'en-vi', 'context'];
      }
    } else {
      kinds = ['en-vi', 'listen', 'context', 'fill-letters', 'vi-en', 'spell', 'en-vi', 'listen', 'context', 'spell', 'en-vi', 'fill-letters', 'vi-en', 'listen', 'context', 'spell'];
    }

    const questions = selectedCards.map((card, i) => buildQuestion(card, kinds[i % kinds.length], words, biome, rng));

    return {
      sourceName,
      isCustom,
      stageMeta: {
        ...baseMeta,
        hearts,
        count: questionCount,
        hazard: sIdx === 4 ? biome.hazard : null,
      },
      previewWords,
      questions,
    };
  }

  FC.adventureVocab = {
    STAGE_META,
    buildStageSession,
  };
})(window.FC);
