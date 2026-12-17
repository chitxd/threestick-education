/* ==========================================================================
   data/topicRegistry.js — Kho chủ đề từ vựng dạng module (dễ mở rộng)
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const topics = [];
  const topicMap = new Map();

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
    expandWords,
    getTopics,
    getTopic,
    getTotalWordCount,
  };
})(window.FC);
