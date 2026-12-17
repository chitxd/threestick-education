/* ==========================================================================
   adventure/progress.js — Lưu tiến độ World Adventure vào key riêng
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const PROGRESS_KEY = 'mc_vocab_adventure_progress_v1';

  const defaultData = () => ({
    version: 1,
    xp: 0,
    creativeMode: false,
    soundEnabled: true,
    stages: {}, // { [biomeId]: { "1": { stars, bestScore, total }, ... } }
    customDecks: {}, // { [biomeId]: deckId }
    lastBiomeId: null,
  });

  let cache = null;

  function clearGuestStorage() {
    try {
      localStorage.removeItem(PROGRESS_KEY);
    } catch (e) {}
  }

  function load() {
    if (cache) return cache;
    // Khách không lưu tiến trình vào localStorage
    clearGuestStorage();
    cache = defaultData();
    return cache;
  }

  function loadFromRemote(parsed) {
    if (parsed && typeof parsed === 'object' && parsed.stages) {
      cache = {
        ...defaultData(),
        ...parsed,
        stages: typeof parsed.stages === 'object' && parsed.stages ? parsed.stages : {},
        customDecks: typeof parsed.customDecks === 'object' && parsed.customDecks ? parsed.customDecks : {},
      };
    } else {
      cache = defaultData();
    }
    return cache;
  }

  function resetToGuest() {
    clearGuestStorage();
    cache = defaultData();
    return cache;
  }

  function save() {
    if (!cache) return;
    if (FC.cloud && typeof FC.cloud.isAuthenticated === 'function' && FC.cloud.isAuthenticated()) {
      FC.cloud.scheduleSync?.();
    }
  }

  function getState() {
    return load();
  }

  function isCreativeMode() {
    return !!load().creativeMode;
  }

  function setCreativeMode(val) {
    load().creativeMode = !!val;
    save();
  }

  function isSoundEnabled() {
    return load().soundEnabled !== false;
  }

  function setSoundEnabled(val) {
    load().soundEnabled = !!val;
    save();
  }

  function getLevelStats() {
    const xp = Number(load().xp) || 0;
    const xpPerLevel = 150;
    const level = Math.floor(xp / xpPerLevel) + 1;
    const xpInLevel = xp % xpPerLevel;
    return { xp, level, xpInLevel, xpPerLevel };
  }

  function getStageRecord(biomeId, stageIndex) {
    const stages = load().stages;
    return stages?.[biomeId]?.[String(stageIndex)] || null;
  }

  function getBiomeProgress(biomeId) {
    const rec = load().stages?.[biomeId] || {};
    let completed = 0;
    let stars = 0;
    for (let i = 1; i <= 5; i++) {
      const s = rec[String(i)];
      if (s && s.stars >= 1) {
        completed += 1;
        stars += Math.min(3, Number(s.stars) || 0);
      }
    }
    return { completed, total: 5, stars, maxStars: 15, bossDefeated: !!(rec['5'] && rec['5'].stars >= 1) };
  }

  function getTotalProgress() {
    const all = FC.biomes ? FC.biomes.getAll() : [];
    let completedStages = 0;
    let totalStars = 0;
    let completedBiomes = 0;
    all.forEach((b) => {
      const p = getBiomeProgress(b.id);
      completedStages += p.completed;
      totalStars += p.stars;
      if (p.bossDefeated) completedBiomes += 1;
    });
    return {
      completedStages,
      maxStages: all.length * 5,
      totalStars,
      maxStars: all.length * 15,
      completedBiomes,
      totalBiomes: all.length,
    };
  }

  function isBiomeUnlocked(biomeId) {
    if (isCreativeMode()) return true;
    const biome = FC.biomes?.getById(biomeId);
    if (!biome) return false;
    if (biome.order <= 1) return true;
    const prev = FC.biomes?.getByOrder(biome.order - 1);
    if (!prev) return true;
    return getBiomeProgress(prev.id).bossDefeated;
  }

  function isStageUnlocked(biomeId, stageIndex) {
    const idx = Number(stageIndex);
    if (idx < 1 || idx > 5) return false;
    if (isCreativeMode()) return true;
    if (!isBiomeUnlocked(biomeId)) return false;
    if (idx === 1) return true;
    const prev = getStageRecord(biomeId, idx - 1);
    return !!(prev && prev.stars >= 1);
  }

  function completeStage(biomeId, stageIndex, { stars, score, total, xpEarned }) {
    const data = load();
    const prevLevel = getLevelStats().level;
    const key = String(stageIndex);
    if (!data.stages[biomeId]) data.stages[biomeId] = {};
    const existing = data.stages[biomeId][key];
    const safeStars = Math.max(1, Math.min(3, Number(stars) || 1));
    const isNewBest = !existing || safeStars > existing.stars;

    data.stages[biomeId][key] = {
      stars: existing ? Math.max(existing.stars, safeStars) : safeStars,
      bestScore: existing ? Math.max(existing.bestScore || 0, Number(score) || 0) : (Number(score) || 0),
      total: Number(total) || 8,
      updatedAt: Date.now(),
    };
    const gain = Math.max(10, Math.round(Number(xpEarned) || 30));
    data.xp = (Number(data.xp) || 0) + gain;
    data.lastBiomeId = biomeId;
    save();

    const nextLevel = getLevelStats().level;
    const nextBiome = stageIndex === 5 ? FC.biomes?.getNextBiome(biomeId) : null;
    return {
      isNewBest,
      xpEarned: gain,
      level: nextLevel,
      prevLevel,
      nextBiomeId: nextBiome ? nextBiome.id : null,
    };
  }

  function getCustomDeckId(biomeId) {
    return load().customDecks?.[biomeId] || '';
  }

  function setCustomDeckId(biomeId, deckId) {
    const data = load();
    if (!deckId) delete data.customDecks[biomeId];
    else data.customDecks[biomeId] = deckId;
    save();
  }

  function resetAll() {
    cache = defaultData();
    save();
  }

  FC.adventureProgress = {
    PROGRESS_KEY,
    getState,
    loadFromRemote,
    resetToGuest,
    isCreativeMode,
    setCreativeMode,
    isSoundEnabled,
    setSoundEnabled,
    getLevelStats,
    getStageRecord,
    getBiomeProgress,
    getTotalProgress,
    isBiomeUnlocked,
    isStageUnlocked,
    completeStage,
    getCustomDeckId,
    setCustomDeckId,
    resetAll,
  };
})(window.FC);
