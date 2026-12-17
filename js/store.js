/* ==========================================================================
   store.js — Quản lý dữ liệu & lưu trữ LocalStorage
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const STORAGE_KEY = 'threestick:v1';
  const LEGACY_STORAGE_KEY = 'lexicard:v1';
  const HISTORY_DAYS = 90;
  const CURRENT_CATALOG_VERSION = 2;
  const STORAGE_VERSION = 2;
  const DECK_COLORS = ['#5b5bf0', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6', '#14b8a6'];

  const { uid, dateKey, addDays, normalizeIpa, normalizePos } = FC.utils;
  const listeners = new Set();
  let state = null;

  /* ---------------- Factories ---------------- */

  function createCard(data) {
    return {
      id: uid(),
      word: String(data.word || '').trim(),
      ipa: normalizeIpa(data.ipa),
      pos: normalizePos(data.pos),
      meaning: String(data.meaning || '').trim(),
      example: String(data.example || '').trim(),
      exampleVi: String(data.exampleVi || '').trim(),
      createdAt: Date.now(),
      srs: FC.srs.initial(),
    };
  }

  function catalogCardId(topicId, word) {
    return `cat:${topicId}:${String(word || '').trim().toLowerCase()}`;
  }

  function createCatalogCard(topicId, data, srsOverride = null) {
    return {
      id: catalogCardId(topicId, data.word),
      word: String(data.word || '').trim(),
      ipa: normalizeIpa(data.ipa),
      pos: normalizePos(data.pos),
      meaning: String(data.meaning || '').trim(),
      example: String(data.example || '').trim(),
      exampleVi: String(data.exampleVi || '').trim(),
      createdAt: 0,
      srs: { ...FC.srs.initial(), ...(srsOverride || {}) },
    };
  }

  function isSrsModified(srs) {
    return Boolean(
      srs && (srs.status !== 'new' || Number(srs.reps) > 0 || Number(srs.lapses) > 0 || Number(srs.interval) > 0)
    );
  }

  function matchesCatalogEntry(card, base) {
    return (
      String(card.word || '').trim() === String(base.word || '').trim() &&
      normalizeIpa(card.ipa) === normalizeIpa(base.ipa) &&
      normalizePos(card.pos) === normalizePos(base.pos) &&
      String(card.meaning || '').trim() === String(base.meaning || '').trim() &&
      String(card.example || '').trim() === String(base.example || '').trim() &&
      String(card.exampleVi || '').trim() === String(base.exampleVi || '').trim()
    );
  }

  function createDeckObject({ name, description = '', color, topicId = null, icon = 'layers' }) {
    return {
      id: uid(),
      name: String(name || '').trim(),
      description: String(description || '').trim(),
      color: DECK_COLORS.includes(color) ? color : DECK_COLORS[0],
      topicId: topicId ? String(topicId).trim() : null,
      icon: String(icon || 'layers').trim(),
      createdAt: Date.now(),
      deletedCatalogWords: [],
      cards: [],
    };
  }

  function hydrateDeck(rawDeck) {
    const deletedCatalogWords = Array.isArray(rawDeck.deletedCatalogWords)
      ? [...new Set(rawDeck.deletedCatalogWords.map((w) => String(w || '').trim().toLowerCase()).filter(Boolean))]
      : [];

    const deck = {
      id: rawDeck.id || uid(),
      name: String(rawDeck.name || 'Bộ thẻ').trim(),
      description: String(rawDeck.description || '').trim(),
      color: DECK_COLORS.includes(rawDeck.color) ? rawDeck.color : DECK_COLORS[0],
      topicId: rawDeck.topicId ? String(rawDeck.topicId).trim() : null,
      icon: String(rawDeck.icon || 'layers').trim(),
      createdAt: Number(rawDeck.createdAt) || Date.now(),
      deletedCatalogWords,
      cards: [],
    };

    const topic = deck.topicId && FC.topicRegistry ? FC.topicRegistry.getTopic(deck.topicId) : null;
    if (topic && !Array.isArray(rawDeck.cards)) {
      const deletedSet = new Set(deletedCatalogWords);
      const rawSrs = rawDeck.catalogSrs && typeof rawDeck.catalogSrs === 'object' ? rawDeck.catalogSrs : {};
      const srsMap = {};
      Object.keys(rawSrs).forEach((k) => {
        srsMap[String(k).trim().toLowerCase()] = rawSrs[k];
      });

      const baseWords = new Set(topic.cards.map((c) => c.word.trim().toLowerCase()));
      const customMap = new Map();
      const extraCustom = [];

      if (Array.isArray(rawDeck.customCards)) {
        rawDeck.customCards.forEach((c) => {
          const hydrated = {
            ...createCard(c),
            id: c.id || uid(),
            createdAt: Number(c.createdAt) || Date.now(),
            srs: { ...FC.srs.initial(), ...c.srs },
          };
          const w = hydrated.word.trim().toLowerCase();
          if (baseWords.has(w) && !customMap.has(w)) {
            customMap.set(w, hydrated);
          } else {
            extraCustom.push(hydrated);
          }
        });
      }

      topic.cards.forEach((base) => {
        const w = base.word.trim().toLowerCase();
        if (deletedSet.has(w)) return;
        if (customMap.has(w)) {
          deck.cards.push(customMap.get(w));
        } else {
          deck.cards.push(createCatalogCard(topic.id, base, srsMap[w]));
        }
      });

      extraCustom.forEach((c) => deck.cards.push(c));
      return deck;
    }

    const rawCards = Array.isArray(rawDeck.cards) ? rawDeck.cards : [];
    deck.cards = rawCards.map((c) => ({
      ...createCard(c),
      id: c.id || uid(),
      createdAt: Number(c.createdAt) || Date.now(),
      srs: { ...FC.srs.initial(), ...c.srs },
    }));
    return deck;
  }

  function serializeDeck(deck) {
    const topic = deck.topicId && FC.topicRegistry ? FC.topicRegistry.getTopic(deck.topicId) : null;
    if (!topic) {
      return {
        id: deck.id,
        name: deck.name,
        description: deck.description,
        color: deck.color,
        topicId: deck.topicId || null,
        icon: deck.icon || 'layers',
        createdAt: deck.createdAt,
        cards: deck.cards,
      };
    }

    const baseMap = new Map(topic.cards.map((c) => [c.word.trim().toLowerCase(), c]));
    const catalogSrs = {};
    const customCards = [];

    deck.cards.forEach((card) => {
      const w = String(card.word || '').trim().toLowerCase();
      const base = baseMap.get(w);
      if (base && matchesCatalogEntry(card, base)) {
        if (isSrsModified(card.srs)) {
          catalogSrs[w] = card.srs;
        }
      } else {
        customCards.push(card);
      }
    });

    return {
      id: deck.id,
      name: deck.name,
      description: deck.description,
      color: deck.color,
      topicId: deck.topicId,
      icon: deck.icon || 'layers',
      createdAt: deck.createdAt,
      catalogSrs,
      customCards,
      deletedCatalogWords: Array.isArray(deck.deletedCatalogWords) ? deck.deletedCatalogWords : [],
    };
  }

  function serializeState(st) {
    return {
      version: STORAGE_VERSION,
      decks: st.decks.map(serializeDeck),
      dismissedTopics: Array.isArray(st.dismissedTopics) ? st.dismissedTopics : [],
      stats: st.stats,
      settings: st.settings,
    };
  }

  const defaultStats = () => ({ streak: 0, lastStudyDate: null, history: {}, masteredHistory: {} });
  const defaultSettings = () => ({
    theme: 'dark',
    voice: 'en-US',
    rate: 0.95,
    userName: 'Vocabulary Explorer',
    username: 'threestick_edu',
    learningGoal: 'Trở thành bậc thầy từ vựng tiếng Anh!',
    dailyGoal: 20,
    uiVersion: 3,
    catalogVersion: 0,
  });

  function findTopicDeck(topic) {
    const names = new Set(
      [topic.deckName, topic.name, topic.nameEn].filter(Boolean).map((n) => n.toLowerCase())
    );
    return state.decks.find(
      (d) => (d.topicId && d.topicId === topic.id) || names.has(String(d.name || '').trim().toLowerCase())
    );
  }

  function syncTopicCatalog(topicIds = null, persist = true, opts = {}) {
    if (!FC.topicRegistry) return { decksAdded: 0, cardsAdded: 0 };
    const includeDismissed = opts.includeDismissed !== false;
    const filterSet = Array.isArray(topicIds) && topicIds.length ? new Set(topicIds) : null;
    const dismissedSet = new Set(Array.isArray(state.dismissedTopics) ? state.dismissedTopics : []);
    const topics = FC.topicRegistry.getTopics().filter((t) => !filterSet || filterSet.has(t.id));

    let decksAdded = 0;
    let cardsAdded = 0;

    topics.forEach((topic) => {
      if (!includeDismissed && dismissedSet.has(topic.id)) return;
      if (includeDismissed && state.dismissedTopics) {
        state.dismissedTopics = state.dismissedTopics.filter((id) => id !== topic.id);
      }

      let deck = findTopicDeck(topic);
      if (!deck) {
        deck = createDeckObject({
          name: topic.deckName,
          description: topic.description,
          color: topic.color,
          topicId: topic.id,
          icon: topic.icon,
        });
        deck.cards = topic.cards.map((c) => createCatalogCard(topic.id, c));
        state.decks.push(deck);
        decksAdded += 1;
        cardsAdded += deck.cards.length;
      } else {
        if (!deck.topicId) deck.topicId = topic.id;
        if (!deck.icon || deck.icon === 'layers') deck.icon = topic.icon;
        if (includeDismissed) {
          deck.deletedCatalogWords = [];
        }
        const deletedSet = new Set(Array.isArray(deck.deletedCatalogWords) ? deck.deletedCatalogWords : []);
        const existingWords = new Set(deck.cards.map((c) => c.word.trim().toLowerCase()));
        topic.cards.forEach((cardData) => {
          const w = cardData.word.trim().toLowerCase();
          if (!includeDismissed && deletedSet.has(w)) return;
          if (!existingWords.has(w)) {
            deck.cards.push(createCatalogCard(topic.id, cardData));
            existingWords.add(w);
            cardsAdded += 1;
          }
        });
      }
    });

    if (persist && (decksAdded > 0 || cardsAdded > 0)) save();
    return { decksAdded, cardsAdded };
  }

  function seedDecks() {
    return FC.mockData.decks.map((d) => {
      const deck = createDeckObject(d);
      deck.cards = d.cards.map(createCard);
      return deck;
    });
  }

  /* ---------------- Persistence ---------------- */

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const needUiUpgrade = !parsed.settings || parsed.settings.uiVersion !== 3;
        const upgradedUsername =
          needUiUpgrade && parsed.settings && parsed.settings.username === 'lexicard_pro'
            ? 'threestick_edu'
            : undefined;
        state = {
          version: STORAGE_VERSION,
          decks: Array.isArray(parsed.decks) ? parsed.decks.map(hydrateDeck) : [],
          dismissedTopics: Array.isArray(parsed.dismissedTopics) ? [...new Set(parsed.dismissedTopics)] : [],
          stats: { ...defaultStats(), ...parsed.stats },
          settings: {
            ...defaultSettings(),
            ...parsed.settings,
            ...(needUiUpgrade ? { theme: 'dark', uiVersion: 3 } : {}),
            ...(upgradedUsername ? { username: upgradedUsername } : {}),
          },
        };
        if (!state.stats.masteredHistory) state.stats.masteredHistory = {};

        const needCatalogSync = (state.settings.catalogVersion || 0) < CURRENT_CATALOG_VERSION;
        if (needCatalogSync) {
          syncTopicCatalog(null, false, { includeDismissed: false });
          state.settings.catalogVersion = CURRENT_CATALOG_VERSION;
        }
        if (!localStorage.getItem(STORAGE_KEY) || needUiUpgrade || needCatalogSync || parsed.version !== STORAGE_VERSION) {
          save();
        }
        return;
      }
    } catch (err) {
      console.warn('[ThreeStick Education] Không đọc được dữ liệu, khởi tạo lại.', err);
    }
    state = { version: STORAGE_VERSION, decks: seedDecks(), dismissedTopics: [], stats: defaultStats(), settings: defaultSettings() };
    syncTopicCatalog(null, false, { includeDismissed: false });
    state.settings.catalogVersion = CURRENT_CATALOG_VERSION;
    save();
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeState(state)));
    } catch (err) {
      FC.utils.toast('Không thể lưu dữ liệu (bộ nhớ trình duyệt đầy?)', 'error');
    }
    listeners.forEach((fn) => fn(state));
  }

  const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

  /* ---------------- Decks ---------------- */

  const getDecks = () => state.decks;
  const getDeck = (id) => state.decks.find((d) => d.id === id) || null;

  function createDeck(data) {
    const deck = createDeckObject(data);
    state.decks.push(deck);
    save();
    return deck;
  }

  function updateDeck(id, patch) {
    const deck = getDeck(id);
    if (!deck) return null;
    if (patch.name !== undefined) deck.name = String(patch.name).trim();
    if (patch.description !== undefined) deck.description = String(patch.description).trim();
    if (patch.color && DECK_COLORS.includes(patch.color)) deck.color = patch.color;
    save();
    return deck;
  }

  function deleteDeck(id) {
    const target = getDeck(id);
    if (target && target.topicId) {
      state.dismissedTopics = state.dismissedTopics || [];
      if (!state.dismissedTopics.includes(target.topicId)) {
        state.dismissedTopics.push(target.topicId);
      }
    }
    state.decks = state.decks.filter((d) => d.id !== id);
    save();
  }

  function resetDeckProgress(id) {
    const deck = getDeck(id);
    if (!deck) return;
    deck.cards.forEach((c) => { c.srs = FC.srs.initial(); });
    save();
  }

  /* ---------------- Cards ---------------- */

  const findCard = (deckId, cardId) => getDeck(deckId)?.cards.find((c) => c.id === cardId) || null;

  function addCard(deckId, data) {
    const deck = getDeck(deckId);
    if (!deck) return null;
    const card = createCard(data);
    deck.cards.push(card);
    save();
    return card;
  }

  function addCards(deckId, list) {
    const deck = getDeck(deckId);
    if (!deck) return 0;
    list.forEach((data) => deck.cards.push(createCard(data)));
    save();
    return list.length;
  }

  function addCardsToTopic(topicName, cards, skipDuplicates = true, persist = true) {
    const cleanName = String(topicName || '').trim();
    if (!cleanName || !Array.isArray(cards)) return { deck: null, created: false, added: 0, skipped: 0 };

    let deck = state.decks.find((d) => d.name.trim().toLowerCase() === cleanName.toLowerCase());
    let created = false;
    if (!deck) {
      deck = createDeckObject({
        name: cleanName,
        description: `Bộ từ vựng chủ đề ${cleanName}`,
        color: DECK_COLORS[state.decks.length % DECK_COLORS.length],
      });
      state.decks.push(deck);
      created = true;
    }

    const existing = new Set(deck.cards.map((c) => c.word.trim().toLowerCase()));
    let added = 0;
    let skipped = 0;
    cards.forEach((data) => {
      const w = String(data.word || '').trim().toLowerCase();
      if (!w) return;
      if (skipDuplicates && existing.has(w)) {
        skipped += 1;
        return;
      }
      deck.cards.push(createCard(data));
      existing.add(w);
      added += 1;
    });

    if (persist && (created || added > 0)) save();
    return { deck, created, added, skipped };
  }

  function importMultiTopic(groups, skipDuplicates = true) {
    let decksCreated = 0;
    let cardsAdded = 0;
    let cardsSkipped = 0;

    (groups || []).forEach((g) => {
      const res = addCardsToTopic(g.topic, g.cards, skipDuplicates, false);
      if (res.created) decksCreated += 1;
      cardsAdded += res.added;
      cardsSkipped += res.skipped;
    });

    if (decksCreated > 0 || cardsAdded > 0) save();
    return { decksCreated, cardsAdded, cardsSkipped };
  }

  function updateCard(deckId, cardId, patch) {
    const deck = getDeck(deckId);
    const card = deck?.cards.find((c) => c.id === cardId) || null;
    if (!card) return null;
    const prevWord = String(card.word || '').trim().toLowerCase();
    ['word', 'meaning', 'example', 'exampleVi'].forEach((k) => {
      if (patch[k] !== undefined) card[k] = String(patch[k]).trim();
    });
    if (patch.ipa !== undefined) card.ipa = normalizeIpa(patch.ipa);
    if (patch.pos !== undefined) card.pos = normalizePos(patch.pos);

    const newWord = String(card.word || '').trim().toLowerCase();
    if (deck.topicId && prevWord !== newWord) {
      const topic = FC.topicRegistry?.getTopic(deck.topicId);
      if (topic && topic.cards.some((b) => b.word.trim().toLowerCase() === prevWord)) {
        deck.deletedCatalogWords = deck.deletedCatalogWords || [];
        if (!deck.deletedCatalogWords.includes(prevWord)) {
          deck.deletedCatalogWords.push(prevWord);
        }
      }
    }
    save();
    return card;
  }

  function deleteCard(deckId, cardId) {
    const deck = getDeck(deckId);
    if (!deck) return;
    const target = deck.cards.find((c) => c.id === cardId);
    if (target && deck.topicId) {
      const w = String(target.word || '').trim().toLowerCase();
      const topic = FC.topicRegistry?.getTopic(deck.topicId);
      if (topic && topic.cards.some((b) => b.word.trim().toLowerCase() === w)) {
        deck.deletedCatalogWords = deck.deletedCatalogWords || [];
        if (!deck.deletedCatalogWords.includes(w)) {
          deck.deletedCatalogWords.push(w);
        }
      }
    }
    deck.cards = deck.cards.filter((c) => c.id !== cardId);
    save();
  }

  /** Ghi nhận đánh giá mức độ nhớ cho 1 thẻ */
  function rateCard(deckId, cardId, rating) {
    const card = findCard(deckId, cardId);
    if (!card) return null;
    const prevStatus = card.srs.status;
    card.srs = FC.srs.grade(card.srs, rating);
    if (prevStatus !== 'mastered' && card.srs.status === 'mastered') {
      const today = dateKey();
      state.stats.masteredHistory = state.stats.masteredHistory || {};
      state.stats.masteredHistory[today] = (state.stats.masteredHistory[today] || 0) + 1;
    }
    recordStudy(false);
    save();
    return card;
  }

  /* ---------------- Streak & hoạt động ---------------- */

  function recordStudy(persist = true) {
    const s = state.stats;
    const today = dateKey();
    if (s.lastStudyDate !== today) {
      const yesterday = dateKey(addDays(new Date(), -1));
      s.streak = s.lastStudyDate === yesterday ? s.streak + 1 : 1;
      s.lastStudyDate = today;
    }
    s.history[today] = (s.history[today] || 0) + 1;

    // Giữ lịch sử gọn nhẹ
    const cutoff = dateKey(addDays(new Date(), -HISTORY_DAYS));
    Object.keys(s.history).forEach((k) => { if (k < cutoff) delete s.history[k]; });
    if (s.masteredHistory) {
      Object.keys(s.masteredHistory).forEach((k) => { if (k < cutoff) delete s.masteredHistory[k]; });
    }

    if (persist) save();
  }

  /** Streak hiện tại (về 0 nếu đã bỏ lỡ hơn 1 ngày) */
  function getStreak() {
    const { streak, lastStudyDate } = state.stats;
    if (!lastStudyDate) return 0;
    const today = dateKey();
    const yesterday = dateKey(addDays(new Date(), -1));
    return lastStudyDate === today || lastStudyDate === yesterday ? streak : 0;
  }

  const studiedToday = () => state.stats.lastStudyDate === dateKey();
  const todayCount = () => Number(state.stats.history?.[dateKey()] || 0);
  const totalStudyDays = () => Object.values(state.stats.history || {}).filter((n) => Number(n) > 0).length;

  function activityHistory(daysCount = 14) {
    const labels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const days = [];
    for (let i = daysCount - 1; i >= 0; i--) {
      const d = addDays(new Date(), -i);
      const key = dateKey(d);
      const total = Number(state.stats.history?.[key] || 0);
      const masteredToday = Math.min(total, Number(state.stats.masteredHistory?.[key] || 0));
      const reviews = Math.max(0, total - masteredToday);
      const shortDate = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
      days.push({
        key,
        label: labels[d.getDay()],
        shortDate,
        total,
        reviews,
        masteredToday,
        isToday: i === 0,
      });
    }
    return days;
  }

  function weeklyActivity() {
    return activityHistory(7).map((d) => ({ ...d, count: d.total }));
  }

  /* ---------------- Thống kê ---------------- */

  function deckStats(deck, now = Date.now()) {
    const s = { total: deck.cards.length, new: 0, learning: 0, mastered: 0, due: 0, needReview: 0, percent: 0 };
    deck.cards.forEach((c) => {
      const due = FC.srs.isDue(c.srs, now);
      s[c.srs.status] = (s[c.srs.status] || 0) + 1;
      if (due) s.due += 1;
      // Cần ôn lại: thẻ chưa thuộc (đang học) + thẻ đã thuộc nhưng đến hạn ôn
      if (c.srs.status === 'learning' || (c.srs.status === 'mastered' && due)) s.needReview += 1;
    });
    s.percent = s.total ? Math.round((s.mastered / s.total) * 100) : 0;
    return s;
  }

  function globalStats() {
    const now = Date.now();
    const total = { total: 0, new: 0, learning: 0, mastered: 0, due: 0, needReview: 0 };
    state.decks.forEach((deck) => {
      const s = deckStats(deck, now);
      Object.keys(total).forEach((k) => { total[k] += s[k]; });
    });
    return { ...total, streak: getStreak() };
  }

  function getXpStats() {
    const g = globalStats();
    const totalReviews = Object.values(state.stats.history || {}).reduce((s, n) => s + (Number(n) || 0), 0);
    const xp = totalReviews * 10 + g.mastered * 25 + g.learning * 5;
    const xpPerLevel = 100;
    const level = Math.floor(xp / xpPerLevel) + 1;
    const xpInLevel = xp % xpPerLevel;
    return { xp, level, xpInLevel, xpPerLevel, totalReviews };
  }

  function getAchievements() {
    const g = globalStats();
    const xp = getXpStats();
    const decks = getDecks();
    const days = totalStudyDays();
    const today = todayCount();
    const goal = Math.max(1, Number(state.settings.dailyGoal) || 20);
    const hasCompletedDeck = decks.some((d) => d.cards.length > 0 && d.cards.every((c) => c.srs.status === 'mastered'));

    const defs = [
      { id: 'first-step', title: 'Bước chân đầu tiên', desc: 'Hoàn thành lượt học hoặc ôn tập đầu tiên.', icon: 'sparkles', tone: 'blue', xp: 50, current: Math.min(xp.totalReviews, 1), target: 1 },
      { id: 'daily-goal', title: 'Hoàn thành mục tiêu ngày', desc: `Đạt ${goal} lượt học trong hôm nay.`, icon: 'target', tone: 'green', xp: 100, current: Math.min(today, goal), target: goal },
      { id: 'streak-3', title: 'Ngọn lửa bền bỉ', desc: 'Duy trì chuỗi học 3 ngày liên tiếp.', icon: 'flame', tone: 'orange', xp: 120, current: Math.min(g.streak, 3), target: 3 },
      { id: 'streak-7', title: 'Chiến binh tuần lễ', desc: 'Duy trì chuỗi học 7 ngày liên tiếp.', icon: 'zap', tone: 'yellow', xp: 250, current: Math.min(g.streak, 7), target: 7 },
      { id: 'master-10', title: 'Người sưu tầm từ vựng', desc: 'Ghi nhớ thành thạo 10 từ vựng.', icon: 'book-open', tone: 'blue', xp: 150, current: Math.min(g.mastered, 10), target: 10 },
      { id: 'master-30', title: 'Kho từ vựng vững chắc', desc: 'Ghi nhớ thành thạo 30 từ vựng.', icon: 'award', tone: 'purple', xp: 300, current: Math.min(g.mastered, 30), target: 30 },
      { id: 'master-100', title: 'Bậc thầy ngôn từ', desc: 'Ghi nhớ thành thạo 100 từ vựng.', icon: 'crown', tone: 'yellow', xp: 600, current: Math.min(g.mastered, 100), target: 100 },
      { id: 'deck-creator', title: 'Kiến trúc sư tri thức', desc: 'Sở hữu ít nhất 3 bộ thẻ từ vựng.', icon: 'layers', tone: 'purple', xp: 100, current: Math.min(decks.length, 3), target: 3 },
      { id: 'deck-master', title: 'Chinh phục trọn bộ', desc: 'Thuộc 100% số thẻ trong một bộ từ vựng.', icon: 'trophy', tone: 'green', xp: 200, current: hasCompletedDeck ? 1 : 0, target: 1 },
    ];

    return defs.map((item) => {
      const unlocked = item.current >= item.target;
      const percent = Math.min(100, Math.round((item.current / item.target) * 100));
      return { ...item, unlocked, percent, studyDays: days };
    });
  }

  /* ---------------- Settings & Backup ---------------- */

  const getSettings = () => state.settings;
  function updateSettings(patch) {
    Object.assign(state.settings, patch);
    save();
  }

  function exportData() {
    return JSON.stringify(serializeState(state), null, 2);
  }

  function importData(rawText) {
    const parsed = JSON.parse(rawText);
    if (!parsed || !Array.isArray(parsed.decks)) {
      throw new Error('File sao lưu không hợp lệ');
    }
    const decks = parsed.decks.map(hydrateDeck);
    state = {
      version: STORAGE_VERSION,
      decks,
      dismissedTopics: Array.isArray(parsed.dismissedTopics) ? [...new Set(parsed.dismissedTopics)] : [],
      stats: { ...defaultStats(), ...(parsed.stats || {}) },
      settings: { ...defaultSettings(), ...(parsed.settings || {}) },
    };
    save();
    return decks.length;
  }

  function restoreSampleDecks() {
    const existing = new Set(state.decks.map((d) => d.name.toLowerCase()));
    let added = 0;
    FC.mockData.decks.forEach((sample) => {
      if (!existing.has(sample.name.toLowerCase())) {
        const deck = createDeckObject(sample);
        deck.cards = sample.cards.map(createCard);
        state.decks.push(deck);
        added += 1;
      }
    });
    if (added > 0) save();
    return added;
  }

  FC.store = {
    DECK_COLORS,
    load,
    subscribe,
    getDecks,
    getDeck,
    createDeck,
    updateDeck,
    deleteDeck,
    resetDeckProgress,
    findCard,
    addCard,
    addCards,
    addCardsToTopic,
    importMultiTopic,
    syncTopicCatalog,
    updateCard,
    deleteCard,
    rateCard,
    recordStudy,
    getStreak,
    studiedToday,
    todayCount,
    totalStudyDays,
    activityHistory,
    weeklyActivity,
    deckStats,
    globalStats,
    getXpStats,
    getAchievements,
    getSettings,
    updateSettings,
    exportData,
    importData,
    restoreSampleDecks,
  };
})(window.FC);
