/* ==========================================================================
   data/topicRegistry.js — Kho chủ đề từ vựng dạng module (dễ mở rộng)
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const topics = [];
  const topicMap = new Map();
  let baseSnapshot = null;

  function captureBaseSnapshot() {
    if (baseSnapshot) return;
    baseSnapshot = topics.map((t) => ({
      id: t.id,
      order: t.order,
      name: t.name,
      nameEn: t.nameEn,
      description: t.description,
      color: t.color,
      icon: t.icon,
      words: t.words.map((w) => [...w]),
    }));
  }

  function resetToBaseSnapshot() {
    if (!baseSnapshot) {
      captureBaseSnapshot();
      return;
    }
    topics.length = 0;
    topicMap.clear();
    baseSnapshot.forEach((snap) => {
      register({
        ...snap,
        words: snap.words.map((w) => [...w]),
      });
    });
  }

  function applyOverrides(overrides) {
    resetToBaseSnapshot();
    if (!Array.isArray(overrides) || !overrides.length) return { upserted: 0, hidden: 0 };

    let upserted = 0;
    let hidden = 0;

    overrides.forEach((ov) => {
      if (!ov || !ov.topic_id || !ov.word) return;
      const topicId = String(ov.topic_id).trim();
      const wordKey = String(ov.word_key || ov.word).trim().toLowerCase();
      let entry = topicMap.get(topicId);

      if (ov.action === 'hide') {
        if (entry) {
          const before = entry.words.length;
          entry.words = entry.words.filter((w) => String(w[0] || '').trim().toLowerCase() !== wordKey);
          if (entry.words.length !== before) {
            entry._cardsCache = null;
            hidden += 1;
          }
        }
        return;
      }

      if (!entry) {
        register({
          id: topicId,
          order: 100 + topics.length + 1,
          name: ov.deck_name || topicId,
          nameEn: '',
          description: ov.deck_description || 'Chủ đề từ vựng được quản trị viên bổ sung trực tiếp.',
          color: ov.deck_color || '#55A630',
          icon: 'sparkles',
          words: [],
        });
        entry = topicMap.get(topicId);
      } else {
        if (ov.deck_name) {
          entry.name = String(ov.deck_name).trim();
          entry.deckName = entry.nameEn ? `${entry.name} — ${entry.nameEn}` : entry.name;
        }
        if (ov.deck_description) entry.description = String(ov.deck_description).trim();
        if (ov.deck_color) entry.color = String(ov.deck_color).trim();
      }

      const tuple = [
        String(ov.word || '').trim(),
        String(ov.ipa || '').trim(),
        String(ov.pos || 'n').trim(),
        String(ov.meaning || '').trim(),
        String(ov.example || '').trim(),
        String(ov.example_vi || '').trim(),
      ];
      if (!tuple[0] || !tuple[3]) return;

      const idx = entry.words.findIndex((w) => String(w[0] || '').trim().toLowerCase() === wordKey);
      if (idx !== -1) entry.words[idx] = tuple;
      else entry.words.push(tuple);
      entry._cardsCache = null;
      upserted += 1;
    });

    return { upserted, hidden };
  }

  function expandWords(words) {
    if (!Array.isArray(words)) return [];
    return words
      .filter((item) => Array.isArray(item) && item[0] && item[3])
      .map((item) => ({
        word: String(item[0] || '').trim(),
        ipa: String(item[1] || '').trim(),
        pos: String(item[2] || '').trim(),
        meaning: String(item[3] || '').trim(),
        example: String(item[4] || '').trim(),
        exampleVi: String(item[5] || '').trim(),
      }));
  }

  function register(topic) {
    if (!topic || !topic.id) return;
    const entry = {
      id: String(topic.id).trim(),
      order: Number(topic.order) || topics.length + 1,
      name: String(topic.name || topic.id).trim(),
      nameEn: String(topic.nameEn || '').trim(),
      description: String(topic.description || '').trim(),
      color: String(topic.color || '#5b5bf0').trim(),
      icon: String(topic.icon || 'layers').trim(),
      words: Array.isArray(topic.words) ? topic.words : [],
      _cardsCache: null,
    };
    entry.deckName = entry.nameEn ? `${entry.name} — ${entry.nameEn}` : entry.name;

    Object.defineProperty(entry, 'cards', {
      enumerable: true,
      get() {
        if (!entry._cardsCache) {
          entry._cardsCache = expandWords(entry.words);
        }
        return entry._cardsCache;
      },
    });

    if (topicMap.has(entry.id)) {
      const idx = topics.findIndex((t) => t.id === entry.id);
      if (idx !== -1) topics[idx] = entry;
    } else {
      topics.push(entry);
    }
    topicMap.set(entry.id, entry);
  }

  function extend(topicId, extraWords) {
    const entry = topicMap.get(String(topicId || '').trim());
    if (!entry || !Array.isArray(extraWords)) return 0;

    const existing = new Set(entry.words.map((w) => String(w[0] || '').trim().toLowerCase()));
    let added = 0;

    extraWords.forEach((item) => {
      if (!Array.isArray(item) || !item[0] || !item[3]) return;
      const key = String(item[0]).trim().toLowerCase();
      if (!key || existing.has(key)) return;
      entry.words.push(item);
      existing.add(key);
      added += 1;
    });

    if (added > 0) entry._cardsCache = null;
    return added;
  }

  function getTopics() {
    return [...topics].sort((a, b) => a.order - b.order);
  }

  function getTopic(id) {
    return topicMap.get(String(id || '').trim()) || null;
  }

  function getTotalWordCount() {
    return topics.reduce((sum, t) => sum + t.words.length, 0);
  }

  FC.topicRegistry = {
    register,
    extend,
    applyOverrides,
    expandWords,
    getTopics,
    getTopic,
    getTotalWordCount,
  };
})(window.FC);
