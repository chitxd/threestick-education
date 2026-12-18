/* ==========================================================================
   views/adventure.js — World Adventure: 66 Biomes × 5 Màn = 330 Màn chơi
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, renderIcons, toast, debounce } = FC.utils;
  const atm = () => FC.adventureAtmosphere;
  const prog = () => FC.adventureProgress;
  const sfx = () => FC.adventureSfx?.play;

  function mount(root, biomeId, stageParam) {
    let activeTimer = null;
    let savedDim = 'overworld';
    let savedRegion = 'all';
    let searchQuery = '';

    function clearTimers() {
      if (activeTimer) {
        clearInterval(activeTimer);
        activeTimer = null;
      }
    }

    /* ====================================================================
       1. WORLD MAP VIEW (#/adventure)
       ==================================================================== */
    function renderWorldMap() {
      clearTimers();
      FC.speech.stop();
      document.title = 'World Adventure (66 Biomes) — ThreeStick Education';

      const allBiomes = FC.biomes.getAll();
      const total = prog().getTotalProgress();
      const lvl = prog().getLevelStats();
      const creative = prog().isCreativeMode();
      const soundOn = prog().isSoundEnabled();
      const xpPct = Math.round((lvl.xpInLevel / lvl.xpPerLevel) * 100);

      const q = searchQuery.trim().toLowerCase();
      let list = [];
      if (q) {
        list = allBiomes.filter((b) =>
          b.name.toLowerCase().includes(q) ||
          b.nameVi.toLowerCase().includes(q) ||
          b.boss.name.toLowerCase().includes(q) ||
          String(b.order) === q
        );
      } else if (savedDim === 'overworld') {
        list = FC.biomes.getByRegion(savedRegion);
      } else {
        list = FC.biomes.getByDimension(savedDim);
      }

      root.innerHTML = `
        <section class="adv-wrap">
          <header class="adv-hero">
            <div class="adv-hero__top">
              <div>
                <span class="adv-hero__eyebrow">✦ WORLD ADVENTURE · 66 BIOMES · 330 MÀN CHƠI</span>
                <h1 class="adv-hero__title">Chinh phục Thế giới Minecraft qua Từ vựng</h1>
                <p class="adv-hero__sub">Vượt qua 5 màn thử thách ở mỗi Biome (Khám phá → Sinh tồn → Chế tạo → Thử thách → Đấu Boss) để mở khóa vùng đất mới.</p>
              </div>
              <div class="adv-hero__controls">
                <button type="button" class="adv-toggle-pill ${creative ? 'is-creative' : ''}" id="adv-toggle-creative" title="Chuyển chế độ Survival (mở tuần tự) / Creative (mở toàn bộ 66 biomes)">
                  <i data-lucide="${creative ? 'sparkles' : 'shield'}"></i>
                  <span>${creative ? 'Creative: Mở 66 Biomes' : 'Survival: Mở tuần tự'}</span>
                </button>
                <button type="button" class="adv-toggle-pill ${soundOn ? '' : 'is-muted'}" id="adv-toggle-sfx" title="Bật / tắt âm thanh 8-bit">
                  <i data-lucide="${soundOn ? 'volume-2' : 'volume-x'}"></i>
                  <span>${soundOn ? 'SFX: Bật' : 'SFX: Tắt'}</span>
                </button>
              </div>
            </div>

            <div class="adv-xp-strip">
              <span class="adv-xp-lvl">LV.${lvl.level} (${lvl.xp} XP)</span>
              <div class="adv-xp-bar" title="${lvl.xpInLevel}/${lvl.xpPerLevel} XP lên cấp">
                <span style="width:${xpPct}%"></span>
              </div>
              <div class="adv-xp-stats">
                <span>★ ${total.totalStars}/${total.maxStars}</span>
                <span>⚑ ${total.completedStages}/${total.maxStages} màn</span>
                <span>◆ ${total.completedBiomes}/${total.totalBiomes} Biomes</span>
              </div>
            </div>
          </header>

          <div class="adv-dims" role="tablist" aria-label="Chiều không gian Minecraft">
            ${FC.biomes.DIMENSIONS.map((d) => {
              const count = FC.biomes.getByDimension(d.id).length;
              return `
                <button type="button" class="adv-dim-tab ${!q && savedDim === d.id ? 'is-active' : ''}" data-dim="${d.id}">
                  <i data-lucide="${d.icon}"></i>
                  <span>${d.name} (${count})</span>
                </button>`;
            }).join('')}
          </div>

          <div class="adv-filter-bar">
            <div class="search">
              <i data-lucide="search"></i>
              <input class="input" id="adv-biome-search" type="search" placeholder="Tìm nhanh Biome hoặc tên Boss (VD: Deep dark, Warden, Cherry, End)…" value="${esc(searchQuery)}" autocomplete="off" />
            </div>
          </div>

          ${!q && savedDim === 'overworld' ? `
            <div class="chips" role="tablist" aria-label="Lọc theo vùng Overworld">
              ${FC.biomes.OVERWORLD_REGIONS.map((r) => {
                const cnt = r.id === 'all' ? FC.biomes.getByDimension('overworld').length : FC.biomes.getByRegion(r.id).length;
                return `<button type="button" class="chip ${savedRegion === r.id ? 'is-active' : ''}" data-region="${r.id}">${r.name} (${cnt})</button>`;
              }).join('')}
            </div>` : ''}

          <div class="adv-biome-grid" id="adv-biome-grid">
            ${list.length ? list.map((b) => {
              const bp = prog().getBiomeProgress(b.id);
              const unlocked = prog().isBiomeUnlocked(b.id);
              return `
                <button type="button" class="adv-biome-card ${unlocked ? '' : 'is-locked'}"
                  style="${atm().themeVars(b)}" data-open-biome="${esc(b.id)}">
                  ${!unlocked ? '<span class="adv-lock-badge" title="Biome đang bị khóa"><i data-lucide="lock"></i></span>' : ''}
                  <div class="adv-biome-card__head">
                    <div class="adv-biome-card__emblem">${atm().renderBiomeIcon(b)}</div>
                    <div class="adv-biome-card__meta">
                      <span class="adv-biome-card__num">#${String(b.order).padStart(2, '0')} · ${esc(b.region.toUpperCase())}</span>
                      <h3 class="adv-biome-card__title">${esc(b.name)}</h3>
                      <div class="adv-biome-card__vi">${esc(b.nameVi)}</div>
                    </div>
                  </div>
                  <p class="adv-biome-card__desc">${esc(b.tagline)}</p>
                  <div class="adv-biome-card__stats">
                    <span>${bp.completed}/5 màn</span>
                    <span>★ ${bp.stars}/15</span>
                  </div>
                  <div class="progress"><div class="progress__bar" style="width:${Math.round((bp.completed / 5) * 100)}%"></div></div>
                  <div class="adv-biome-card__boss">
                    <span>Boss: ${esc(b.boss.name)}</span>
                    <span>${!unlocked ? '🔒 Khóa' : (bp.bossDefeated ? '✓ Đã hạ' : '▶ Vào ngay')}</span>
                  </div>
                </button>`;
            }).join('') : FC.ui.emptyState({
              icon: 'search-x',
              title: 'Không tìm thấy Biome nào',
              text: 'Thử từ khoá khác bằng tiếng Anh hoặc tiếng Việt.',
            })}
          </div>
        </section>`;

      renderIcons();
    }

    /* ====================================================================
       2. BIOME PATH VIEW (#/adventure/<biomeId>)
       ==================================================================== */
    function renderBiomePath(bId) {
      clearTimers();
      FC.speech.stop();
      const biome = FC.biomes.getById(bId);
      if (!biome) {
        root.innerHTML = FC.ui.notFound();
        renderIcons();
        return;
      }
      document.title = `${biome.name} — World Adventure`;

      const bp = prog().getBiomeProgress(biome.id);
      const unlockedBiome = prog().isBiomeUnlocked(biome.id);
      const decks = FC.store.getDecks();
      const customDeckId = prog().getCustomDeckId(biome.id);
      const soundOn = prog().isSoundEnabled();

      root.innerHTML = `
        <section class="adv-wrap">
          <div class="adv-stage-shell" style="${atm().themeVars(biome)}" data-frame="${esc(biome.frameStyle)}">
            ${atm().renderBackdrop(biome)}
            ${atm().renderAmbient(biome.ambientEffect)}

            <div class="adv-path-top">
              <a href="#/adventure" class="btn btn--ghost btn--sm"><i data-lucide="arrow-left"></i>Bản đồ 66 Biomes</a>
              <div class="adv-hero__controls">
                <button type="button" class="adv-toggle-pill ${soundOn ? '' : 'is-muted'}" id="adv-toggle-sfx">
                  <i data-lucide="${soundOn ? 'volume-2' : 'volume-x'}"></i>
                  <span>${soundOn ? 'SFX: Bật' : 'SFX: Tắt'}</span>
                </button>
              </div>
            </div>

            <div class="adv-biome-banner">
              <div class="adv-biome-banner__emblem">${atm().renderBiomeIcon(biome)}</div>
              <div style="flex:1;min-width:0">
                <span class="adv-biome-card__num">#${String(biome.order).padStart(2, '0')} · ${esc(biome.dimension.toUpperCase())} / ${esc(biome.region.toUpperCase())} · TIER ${biome.tier}</span>
                <h1>${esc(biome.name)} <span style="font-size:0.75em;opacity:0.8">(${esc(biome.nameVi)})</span></h1>
                <p>${esc(biome.tagline)}</p>
              </div>
              <div style="text-align:right">
                <div style="font-family:var(--font-pixel);font-size:12px;color:#FFC928">★ ${bp.stars}/15</div>
                <div style="font-size:12px;opacity:0.85;margin-top:4px">${bp.completed}/5 màn</div>
              </div>
            </div>

            <div class="adv-deck-picker">
              <span class="adv-deck-picker__label"><i data-lucide="book-open"></i>Dùng bộ từ vựng của tôi:</span>
              <select class="input" id="adv-custom-deck">
                <option value="">Kho từ vựng chuẩn (Cấp độ ${biome.tier})</option>
                ${decks.map((d) => `<option value="${esc(d.id)}" ${d.id === customDeckId ? 'selected' : ''} ${d.cards.length < 4 ? 'disabled' : ''}>${esc(d.name)} (${d.cards.length} từ)${d.cards.length < 4 ? ' — cần ≥ 4 từ' : ''}</option>`).join('')}
              </select>
            </div>

            ${!unlockedBiome ? `
              <div class="adv-hazard-banner">
                <span>🔒 Biome này đang khóa ở chế độ Survival. Hãy đánh bại Boss ở Biome #${biome.order - 1} hoặc bật <strong>Creative Mode</strong> trên Bản đồ.</span>
              </div>` : ''}

            <div class="adv-stage-path">
              ${[1, 2, 3, 4, 5].map((sIdx) => {
                const meta = FC.adventureVocab.STAGE_META[sIdx];
                const rec = prog().getStageRecord(biome.id, sIdx);
                const stars = rec ? rec.stars : 0;
                const open = prog().isStageUnlocked(biome.id, sIdx);
                const isBoss = sIdx === 5;
                const desc = sIdx === 4
                  ? `${biome.hazard.name}: ${biome.hazard.description}`
                  : isBoss
                    ? `Boss: ${biome.boss.name} (${biome.boss.hp} HP) — "${biome.boss.taunt}"`
                    : meta.subtitle;

                return `
                  <div class="adv-stage-node ${isBoss ? 'is-boss' : ''} ${open ? '' : 'is-locked'}">
                    ${isBoss
                      ? `<div class="adv-stage-node__boss-svg">${atm().renderBossSvg(biome.boss, biome)}</div>`
                      : `<div class="adv-stage-node__num">0${sIdx}</div>`}
                    <div class="adv-stage-node__body">
                      <h3>Màn ${sIdx}: ${esc(meta.title)}</h3>
                      <p>${esc(desc)}</p>
                    </div>
                    <div class="adv-stage-node__stars" aria-label="${stars} trên 3 sao">
                      ${[1, 2, 3].map((k) => `<span class="${stars >= k ? 'is-on' : ''}">★</span>`).join('')}
                    </div>
                    <button type="button" class="btn ${isBoss ? 'btn--orange' : 'btn--primary'} btn--sm" data-play-stage="${sIdx}" ${open ? '' : 'disabled'}>
                      <i data-lucide="${open ? 'play' : 'lock'}"></i>${open ? (stars ? 'Chơi lại' : 'Chiến đấu') : 'Khóa'}
                    </button>
                  </div>`;
              }).join('')}
            </div>
          </div>
        </section>`;

      renderIcons();
    }

    /* ====================================================================
       3. LEVEL PLAY SCREEN (#/adventure/<biomeId>/<stageIndex>)
       ==================================================================== */
    function renderStagePlay(bId, sIndexRaw) {
      clearTimers();
      FC.speech.stop();
      const biome = FC.biomes.getById(bId);
      const stageIndex = Number(sIndexRaw);
      if (!biome || stageIndex < 1 || stageIndex > 5) {
        renderWorldMap();
        return;
      }
      if (!prog().isStageUnlocked(biome.id, stageIndex)) {
        toast('Màn này chưa mở khóa!', 'error');
        window.location.hash = `#/adventure/${biome.id}`;
        return;
      }

      document.title = `${biome.name} (Màn ${stageIndex}) — World Adventure`;
      let session = FC.adventureVocab.buildStageSession(biome, stageIndex);
      const meta = session.stageMeta;
      const mechanic = meta.hazard?.mechanic || '';

      let phase = stageIndex === 1 ? 'preview' : 'playing';
      const playerGear = FC.character?.getGearStats?.(FC.character.getConfig()) || { armorPoints: 0, damageReductionPct: 0, hasShield: false };
      let qIndex = 0;
      let hearts = meta.hearts;
      const maxHearts = meta.hearts;
      let correctCount = 0;
      let combo = 0;
      let maxCombo = 0;
      let bossHp = meta.isBoss ? biome.boss.hp : 0;
      const bossMaxHp = meta.isBoss ? biome.boss.hp : 100;
      let answered = false;
      let lastFeedback = null;
      let timeRemaining = meta.hazard?.timeLimit || 0;
      let currentTimeLimit = meta.hazard?.timeLimit || 0;
      let noiseMeter = 0;
      let crystalsBroken = 0;
      let goldIngots = 0;
      let hasShield = false;
      let wrongPenaltySec = 0;
      let typingHintRevealed = '';
      let outcomeInfo = null;
      const activeFx = new Set();
      const fxTimers = new Map();

      function clearVisualFx() {
        fxTimers.forEach((t) => clearTimeout(t));
        fxTimers.clear();
        activeFx.clear();
        const shell = root.querySelector('.adv-stage-shell');
        if (shell) shell.classList.remove('fx-shake', 'fx-hurt', 'fx-poison', 'fx-frost');
      }

      function resetSession() {
        clearTimers();
        clearVisualFx();
        FC.speech.stop();
        session = FC.adventureVocab.buildStageSession(biome, stageIndex);
        phase = stageIndex === 1 ? 'preview' : 'playing';
        qIndex = 0;
        hearts = meta.hearts;
        correctCount = 0;
        combo = 0;
        maxCombo = 0;
        bossHp = meta.isBoss ? biome.boss.hp : 0;
        answered = false;
        lastFeedback = null;
        timeRemaining = meta.hazard?.timeLimit || 0;
        currentTimeLimit = meta.hazard?.timeLimit || 0;
        noiseMeter = 0;
        crystalsBroken = 0;
        goldIngots = 0;
        hasShield = false;
        wrongPenaltySec = 0;
        typingHintRevealed = '';
        outcomeInfo = null;
        renderPlayUi();
        if (phase === 'playing') {
          startQuestionTimer();
          applyMiningFatigue();
          const q = session.questions[qIndex];
          if (q?.canAutoSpeak) FC.speech.speak(q.card.word);
        }
      }

      function triggerVisualFx(cls, duration = 450) {
        activeFx.add(cls);
        const curShell = root.querySelector('.adv-stage-shell');
        if (curShell) curShell.classList.add(cls);
        if (fxTimers.has(cls)) clearTimeout(fxTimers.get(cls));
        const timerId = setTimeout(() => {
          fxTimers.delete(cls);
          activeFx.delete(cls);
          const latestShell = root.querySelector('.adv-stage-shell');
          if (latestShell) latestShell.classList.remove(cls);
        }, duration);
        fxTimers.set(cls, timerId);
      }

      function computeStars() {
        if (meta.isBoss) {
          if (hearts >= maxHearts - 1) return 3;
          if (hearts >= 2) return 2;
          return 1;
        }
        const ratio = correctCount / Math.max(1, session.questions.length);
        if (hearts === maxHearts && ratio >= 0.85) return 3;
        if (ratio >= 0.65) return 2;
        return 1;
      }

      function finishVictory() {
        clearTimers();
        clearVisualFx();
        FC.speech.stop();
        phase = 'won';
        const stars = computeStars();
        const mult = meta.hazard?.xpMultiplier || (meta.isBoss ? 1.8 : 1);
        const baseXp = 25 + stageIndex * 8 + stars * 10 + maxCombo * 2;
        const xpEarned = Math.round(baseXp * mult);
        outcomeInfo = prog().completeStage(biome.id, stageIndex, {
          stars,
          score: correctCount,
          total: session.questions.length,
          xpEarned,
        });
        outcomeInfo.stars = stars;
        FC.quests?.track?.('stage', 1, { persist: false });
        if (stars >= 3) FC.quests?.track?.('threeStar', 1, { persist: false });
        if (stageIndex === 5) FC.quests?.track?.('bossWin', 1, { persist: false });
        FC.quests?.persist?.();
        if (FC.rewards?.awardForAdventure) {
          outcomeInfo.chestReward = FC.rewards.awardForAdventure(biome, stageIndex, stars);
        }
        sfx()?.victory();
        renderPlayUi();
      }

      function finishDefeat(reasonText) {
        clearTimers();
        FC.speech.stop();
        phase = 'dead';
        outcomeInfo = { reason: reasonText || 'Bạn đã hết tim sinh tồn!' };
        sfx()?.defeat();
        renderPlayUi();
      }

      function startQuestionTimer() {
        clearTimers();
        if (phase !== 'playing' || !meta.hazard || !meta.hazard.timeLimit) return;
        let base = meta.hazard.timeLimit;
        if (mechanic === 'abyss-accel' || mechanic === 'gravel-accel' || mechanic === 'hunger-drain') {
          base = Math.max(6, base - Math.floor(qIndex / 2));
        } else if (mechanic === 'sulfur-fumes' && qIndex >= session.questions.length - 3) {
          base = Math.max(6, base - 3);
        } else if (mechanic === 'angry-bees' && wrongPenaltySec > 0) {
          base = Math.max(6, base - wrongPenaltySec);
        }
        currentTimeLimit = base;
        timeRemaining = base;

        activeTimer = setInterval(() => {
          if (answered || phase !== 'playing') return;
          timeRemaining = Math.max(0, Number((timeRemaining - 0.25).toFixed(2)));
          const bar = root.querySelector('#adv-timer-fill');
          const wrap = root.querySelector('#adv-timer-wrap');
          const lbl = root.querySelector('#adv-timer-label');
          const pct = Math.round((timeRemaining / currentTimeLimit) * 100);
          if (bar) bar.style.width = `${pct}%`;
          if (wrap) wrap.classList.toggle('is-danger', timeRemaining <= 4);
          if (lbl) lbl.textContent = `${Math.ceil(timeRemaining)}s`;

          if (timeRemaining <= 5 && (mechanic === 'powder-snow' || mechanic === 'frost-timer')) {
            root.querySelector('.adv-stage-shell')?.classList.add('fx-frost');
          }
          if (timeRemaining === 4 && (mechanic === 'shake-warning' || mechanic === 'ram-shake')) {
            triggerVisualFx('fx-shake', 350);
          }
          if (timeRemaining <= 0) {
            clearTimers();
            handleAnswer(false, 'Hết thời gian!');
          }
        }, 250);
      }

      function applyMiningFatigue() {
        if (phase === 'playing' && mechanic === 'mining-fatigue') {
          const shell = root.querySelector('.adv-stage-shell');
          if (shell) {
            shell.classList.add('fx-fatigue');
            setTimeout(() => shell.classList.remove('fx-fatigue'), 500);
          }
        }
      }

      function handleAnswer(isCorrect, customReason) {
        if (answered || phase !== 'playing') return;
        answered = true;
        clearTimers();
        const q = session.questions[qIndex];

        if (isCorrect) {
          correctCount += 1;
          combo += 1;
          if (combo > maxCombo) maxCombo = combo;

          let extraNote = '';
          if (meta.isBoss) {
            const isCrit = combo >= 3;
            const dmg = isCrit ? 32 : 20;
            bossHp = Math.max(0, bossHp - dmg);
            if (isCrit) sfx()?.crit();
            else sfx()?.bossHit();
            extraNote = isCrit ? `CRITICAL HIT! Gây ${dmg} sát thương!` : `Gây ${dmg} sát thương lên ${biome.boss.name}!`;
          } else {
            sfx()?.correct();
          }

          if (mechanic === 'heal-streak' && combo > 0 && combo % 3 === 0 && hearts < maxHearts) {
            hearts = Math.min(maxHearts, Number((hearts + 1).toFixed(1)));
            sfx()?.heal();
            extraNote = 'Hiệu ứng an lành: +1 Tim!';
          } else if (mechanic === 'shield-streak' && combo > 0 && combo % 4 === 0) {
            hasShield = true;
            extraNote = 'Nhận Khiên Phấn Hoa chắn 1 lần sai!';
          } else if (mechanic === 'gold-barter' && combo > 0 && combo % 2 === 0) {
            goldIngots += 1;
            extraNote = 'Nhận +1 Gold Ingot (đổi gợi ý miễn phí)!';
          } else if (mechanic === 'end-crystals' && combo > 0 && combo % 2 === 0 && crystalsBroken < 3) {
            crystalsBroken += 1;
            extraNote = `Đã phá hủy End Crystal (${crystalsBroken}/3)!`;
          }

          lastFeedback = { ok: true, title: 'Chính xác!', detail: `${q.card.word} — ${q.card.meaning}${extraNote ? ` · ${extraNote}` : ''}` };
        } else {
          if (hasShield) {
            hasShield = false;
            combo = 0;
            sfx()?.click();
            lastFeedback = { ok: false, title: 'Khiên Phấn Hoa đã đỡ đòn!', detail: `Đáp án đúng: ${q.card.word} (${q.card.meaning})` };
          } else {
            combo = 0;
            let heartLoss = 1;
            if (playerGear.hasShield && playerGear.armorPoints >= 16 && Math.random() < 0.25) {
              heartLoss = 0;
            } else if (playerGear.armorPoints >= 18) {
              heartLoss = 0.5;
            } else if (playerGear.armorPoints >= 10 && Math.random() < 0.55) {
              heartLoss = 0.5;
            } else if (playerGear.armorPoints >= 4 && Math.random() < 0.30) {
              heartLoss = 0.5;
            }

            hearts = Math.max(0, Number((hearts - heartLoss).toFixed(1)));
            if (heartLoss === 0) {
              sfx()?.click();
            } else {
              sfx()?.wrong();
              triggerVisualFx('fx-shake', 420);
              triggerVisualFx('fx-hurt', 320);
            }

            if (mechanic === 'swamp-poison') triggerVisualFx('fx-poison', 1500);
            if (mechanic === 'angry-bees') wrongPenaltySec = Math.min(4, wrongPenaltySec + 2);
            if ((mechanic === 'slippery-shuffle' || mechanic === 'ender-teleport') && q.options) {
              q.options = FC.utils.shuffle(q.options);
            }
            if (mechanic === 'noise-meter') {
              noiseMeter += 1;
              sfx()?.warning();
              if (noiseMeter >= 3) {
                finishDefeat('Tiếng ồn chạm ngưỡng 3/3 — Warden đã phát hiện bạn!');
                return;
              }
            }

            let wrongTitle = customReason || (meta.isBoss ? `${biome.boss.name} phản công (-1 Tim)!` : 'Chưa đúng (-1 Tim)');
            if (heartLoss === 0) {
              wrongTitle = '🛡 Khiên & Giáp đã chặn hoàn toàn đòn đánh!';
            } else if (heartLoss === 0.5) {
              wrongTitle = `🛡 Giáp giảm sát thương! ${meta.isBoss ? `${biome.boss.name} phản công ` : ''}(-0.5 Tim · Giáp ${playerGear.armorPoints})`;
            }

            lastFeedback = {
              ok: false,
              title: wrongTitle,
              detail: `Đáp án đúng: ${q.card.word} — ${q.card.meaning}`,
            };
          }
        }

        renderPlayUi();

        if (hearts <= 0) {
          setTimeout(() => {
            if (phase === 'playing') finishDefeat('Bạn đã mất toàn bộ tim sinh tồn!');
          }, 550);
          return;
        }
        if (meta.isBoss && bossHp <= 0) {
          setTimeout(() => {
            if (phase === 'playing') finishVictory();
          }, 600);
        }
      }

      function nextStep() {
        if (phase !== 'playing') return;
        if (meta.isBoss && bossHp <= 0) return finishVictory();
        if (qIndex + 1 >= session.questions.length) {
          if (meta.isBoss && bossHp > 0) {
            // Nếu chưa hạ hết máu Boss ở cuối pool -> tiếp tục xoay vòng pool để phân thắng bại
            qIndex = 0;
          } else {
            return finishVictory();
          }
        } else {
          qIndex += 1;
        }
        answered = false;
        lastFeedback = null;
        typingHintRevealed = '';
        clearVisualFx();
        renderPlayUi();
        startQuestionTimer();
        applyMiningFatigue();
        const q = session.questions[qIndex];
        if (q?.canAutoSpeak) FC.speech.speak(q.card.word);
      }

      function renderHeartsRow() {
        let html = `<div class="adv-hearts ${hearts <= 1 ? 'is-low' : ''}" aria-label="Thanh máu: ${hearts}/${maxHearts} tim">`;
        for (let i = 0; i < maxHearts; i++) {
          const state = hearts >= i + 1 ? 'full' : hearts >= i + 0.5 ? 'half' : 'empty';
          html += `<span class="adv-mc-heart ${state !== 'empty' ? 'is-full' : 'is-empty'}">${atm().renderHeartSvg(state)}</span>`;
        }
        if (playerGear.armorPoints > 0) {
          html += `<span class="adv-armor-pill" title="Giáp đang mặc giúp giảm sát thương đòn phản công">🛡 ${playerGear.armorPoints} (-${playerGear.damageReductionPct}% ST)</span>`;
        }
        if (hasShield) html += '<span class="badge badge--green">🛡 Khiên</span>';
        html += '</div>';
        return html;
      }

      function renderOutcome() {
        if (phase === 'dead') {
          const playerName = FC.store.getSettings()?.userName || 'Vocabulary Explorer';
          const reason = outcomeInfo?.reason || `đã gục ngã tại ${biome.name}`;
          return `
            <div class="adv-mc-death" role="dialog" aria-label="Màn hình kết thúc Minecraft">
              <div class="adv-mc-death__center">
                <h2 class="adv-mc-death__title">You Died!</h2>
                <p class="adv-mc-death__msg">${esc(playerName)} — ${esc(reason)}</p>
                <p class="adv-mc-death__score">Score: <strong>${correctCount}/${session.questions.length}</strong></p>
                <div class="adv-mc-death__actions">
                  <button type="button" class="adv-mc-btn" id="adv-respawn">Respawn</button>
                  <a href="#/adventure/${esc(biome.id)}" class="adv-mc-btn">Quay lại Biome</a>
                </div>
              </div>
              <div class="adv-mc-death__chat">${esc(playerName)} đã gục ngã tại ${esc(biome.name)} (${correctCount}/${session.questions.length})</div>
            </div>`;
        }

        const stars = outcomeInfo?.stars || 1;
        const lvl = prog().getLevelStats();
        const xpPct = Math.round((lvl.xpInLevel / lvl.xpPerLevel) * 100);
        const nextStage = stageIndex < 5 ? stageIndex + 1 : null;
        const nextBiomeId = outcomeInfo?.nextBiomeId;

        return `
          <div class="adv-outcome">
            <div class="adv-outcome__title">LEVEL COMPLETE!</div>
            <div class="adv-outcome__stars">${[1, 2, 3].map((k) => `<span class="${stars >= k ? 'is-on' : ''}">★</span>`).join('')}</div>
            <p>${meta.isBoss ? `Bạn đã đánh bại <strong>${esc(biome.boss.name)}</strong>!` : `Hoàn thành Màn ${stageIndex}: <strong>${esc(meta.title)}</strong>`} · Đúng ${correctCount}/${session.questions.length} câu</p>
            <div class="badge badge--green">+${outcomeInfo?.xpEarned || 0} XP Adventure · LV.${lvl.level}${outcomeInfo && outcomeInfo.level > outcomeInfo.prevLevel ? ' (LÊN CẤP!)' : ''}</div>
            <div class="adv-xp-bar" style="width:min(340px,100%)"><span style="width:${xpPct}%"></span></div>
            ${outcomeInfo?.chestReward && FC.rewards ? FC.rewards.renderDropBanner(outcomeInfo.chestReward) : ''}
            <div class="adv-outcome__actions">
              ${nextStage ? `<a href="#/adventure/${esc(biome.id)}/${nextStage}" class="btn btn--primary"><i data-lucide="arrow-right"></i>Màn ${nextStage}</a>` : ''}
              ${nextBiomeId ? `<a href="#/adventure/${esc(nextBiomeId)}" class="btn btn--orange"><i data-lucide="compass"></i>Biome tiếp theo</a>` : ''}
              <button type="button" class="btn btn--secondary" id="adv-respawn"><i data-lucide="rotate-ccw"></i>Chơi lại</button>
              <a href="#/adventure/${esc(biome.id)}" class="btn btn--ghost">Về lộ trình</a>
            </div>
          </div>`;
      }

      function renderPlayUi() {
        const q = session.questions[qIndex];
        const pct = Math.round(((qIndex + (answered ? 1 : 0)) / session.questions.length) * 100);
        const bossPct = Math.max(0, Math.round((bossHp / bossMaxHp) * 100));
        const shellExtraClass = mechanic === 'wind-sway' && phase === 'playing' ? 'fx-wind' : mechanic === 'levitation' && phase === 'playing' ? 'fx-levitate' : '';
        const activeFxClass = phase === 'playing' ? [...activeFx].join(' ') : '';

        let bodyHtml = '';
        if (phase === 'preview') {
          bodyHtml = `
            <div class="adv-play-card">
              <div style="text-align:center">
                <span class="badge badge--blue">MÀN 1 · ÔN NHANH TỪ VỰNG</span>
                <h2 style="margin-top:8px;font-family:var(--font-display)">Làm quen ${session.previewWords.length} từ trong Biome ${esc(biome.name)}</h2>
                <p class="adv-play-sub">Nguồn từ: ${esc(session.sourceName)} · Bấm loa để nghe phát âm trước khi vào thử thách</p>
              </div>
              <div class="adv-preview-grid">
                ${session.previewWords.map((w) => `
                  <div class="adv-preview-item">
                    <button type="button" class="speak-btn" data-speak="${esc(w.word)}" aria-label="Nghe ${esc(w.word)}"><i data-lucide="volume-2"></i></button>
                    <div style="min-width:0">
                      <strong style="display:block;font-family:var(--font-display)">${esc(w.word)}</strong>
                      ${w.ipa ? `<span class="ipa">${esc(w.ipa)}</span>` : ''}
                      <div style="font-size:12.5px;opacity:0.85">${esc(w.meaning)}</div>
                    </div>
                  </div>`).join('')}
              </div>
              <div style="display:flex;justify-content:center">
                <button type="button" class="btn btn--primary btn--lg" id="adv-start-explore"><i data-lucide="play"></i>Bắt đầu Màn 1 (${session.questions.length} câu)</button>
              </div>
            </div>`;
        } else if (phase === 'won') {
          bodyHtml = renderOutcome();
        } else if (phase === 'dead') {
          bodyHtml = '';
        } else if (q) {
          const isTyping = q.kind === 'fill-letters' || q.kind === 'spell';
          const canShowHintBtn = isTyping && mechanic !== 'void-hardcore' && mechanic !== 'hide-hint';

          bodyHtml = `
            ${meta.isBoss ? `
              <div class="adv-boss-bar">
                <div class="adv-boss-bar__avatar">${atm().renderBossSvg(biome.boss, biome)}</div>
                <div class="adv-boss-bar__info">
                  <div class="adv-boss-bar__head">
                    <span>BOSS: ${esc(biome.boss.name)}</span>
                    <span>${bossHp}/${bossMaxHp} HP</span>
                  </div>
                  <div class="adv-boss-hp"><span style="width:${bossPct}%"></span></div>
                </div>
              </div>` : ''}

            ${meta.hazard ? `
              <div class="adv-hazard-banner">
                <span>⚡ <strong>${esc(meta.hazard.name)}:</strong> ${esc(meta.hazard.description)}</span>
                <div style="display:flex;gap:8px;align-items:center">
                  ${mechanic === 'noise-meter' ? `<span class="badge badge--warning">🔊 Tiếng ồn: ${noiseMeter}/3</span>` : ''}
                  ${mechanic === 'end-crystals' ? `<span class="badge badge--purple">💎 Crystal: ${crystalsBroken}/3</span>` : ''}
                  ${mechanic === 'gold-barter' ? `<span class="badge badge--warning">🪙 Gold: ${goldIngots}</span>` : ''}
                  ${meta.hazard.timeLimit ? `<strong id="adv-timer-label" style="font-family:var(--font-pixel);font-size:11px">${Math.ceil(timeRemaining)}s</strong>` : ''}
                </div>
              </div>
              ${meta.hazard.timeLimit ? `<div class="adv-timer-bar" id="adv-timer-wrap"><span id="adv-timer-fill" style="width:${Math.round((timeRemaining / Math.max(1, currentTimeLimit)) * 100)}%"></span></div>` : ''}` : ''}

            <div class="adv-play-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                <span class="badge badge--blue">Câu ${qIndex + 1}/${session.questions.length} · ${
                  q.kind === 'listen' ? 'Nghe & Chọn' : q.kind === 'context' ? 'Ngữ cảnh' : isTyping ? 'Chế tạo chính tả' : 'Trắc nghiệm'
                }</span>
                <button type="button" class="btn btn--secondary btn--sm" data-speak="${esc(q.card.word)}" title="Phím tắt S"><i data-lucide="volume-2"></i>Nghe phát âm (S)</button>
              </div>

              <div class="adv-play-prompt">${esc(q.prompt)}</div>
              ${q.ipa || q.pos ? `<div class="adv-play-sub">${q.ipa ? `<span class="ipa">${esc(q.ipa)}</span> ` : ''}${q.pos ? `<span class="pos-badge">${esc(q.pos)}</span>` : ''}</div>` : ''}
              ${q.translation ? `<div class="adv-play-sub">Dịch: "${esc(q.translation)}"</div>` : ''}
              ${q.hintMeaning && q.kind === 'listen' ? `<div class="adv-play-sub">Gợi ý nghĩa: <strong>${esc(q.hintMeaning)}</strong></div>` : ''}
              ${q.pattern ? `<div class="adv-pattern">${esc(q.pattern)}</div>` : ''}
              ${q.example && isTyping ? `<div class="adv-play-sub">Ví dụ: ${esc(q.example)}</div>` : ''}
              ${typingHintRevealed ? `<div class="adv-play-sub" style="color:#FFC928">Gợi ý: ${esc(typingHintRevealed)}</div>` : ''}

              ${isTyping ? `
                <form id="adv-type-form" class="form" autocomplete="off">
                  <div class="autofill-row">
                    <input class="input" id="adv-type-input" type="text" placeholder="Gõ từ tiếng Anh chính xác rồi nhấn Enter…" ${answered ? 'disabled' : ''} autofocus />
                    <button type="submit" class="btn btn--primary" ${answered ? 'disabled' : ''}>Kiểm tra</button>
                  </div>
                  ${canShowHintBtn && !answered ? `
                    <div style="display:flex;justify-content:flex-end">
                      <button type="button" class="btn btn--ghost btn--sm" id="adv-reveal-hint"><i data-lucide="sparkles"></i>${mechanic === 'gold-barter' && goldIngots > 0 ? 'Đổi 1 Gold xem gợi ý' : 'Gợi ý chữ cái'}</button>
                    </div>` : ''}
                </form>` : `
                <div class="quiz__options">
                  ${q.options.map((opt, idx) => `
                    <button type="button" class="option ${answered && opt.isCorrect ? 'is-correct' : ''}" data-opt="${idx}" ${answered ? 'disabled' : ''}>
                      <span class="option__key">${idx + 1}</span>
                      <span>${esc(opt.label)}</span>
                    </button>`).join('')}
                </div>`}

              ${lastFeedback ? `
                <div class="quiz__feedback ${lastFeedback.ok ? 'is-ok' : 'is-bad'}">
                  <i data-lucide="${lastFeedback.ok ? 'circle-check' : 'circle-alert'}"></i>
                  <div><strong>${esc(lastFeedback.title)}</strong><p>${esc(lastFeedback.detail)}</p></div>
                  <button type="button" class="btn btn--primary btn--sm" id="adv-next-q" style="margin-left:auto">Tiếp tục →</button>
                </div>` : ''}
            </div>`;
        }

        root.innerHTML = `
          <section class="adv-wrap">
            <div class="adv-stage-shell ${shellExtraClass} ${activeFxClass}" style="${atm().themeVars(biome)}" data-frame="${esc(biome.frameStyle)}">
              ${atm().renderBackdrop(biome)}
              ${atm().renderAmbient(biome.ambientEffect)}

              <div class="adv-hud">
                <a href="#/adventure/${esc(biome.id)}" class="btn btn--ghost btn--sm"><i data-lucide="arrow-left"></i>Thoát</a>
                <div class="adv-hud__title">
                  <span class="adv-hud__emblem">${atm().renderBiomeIcon(biome)}</span>
                  <strong style="font-family:var(--font-display)">${esc(biome.name)} · Màn ${stageIndex}: ${esc(meta.title)}</strong>
                </div>
                <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                  ${combo >= 2 ? `<span class="badge badge--warning">🔥 Combo x${combo}${meta.isBoss && combo >= 3 ? ' (CRIT!)' : ''}</span>` : ''}
                  ${renderHeartsRow()}
                </div>
              </div>

              ${!meta.isBoss && phase === 'playing' ? `<div class="progress"><div class="progress__bar" style="width:${pct}%"></div></div>` : ''}

              ${bodyHtml}
              ${phase === 'dead' ? renderOutcome() : ''}
            </div>
          </section>`;

        renderIcons();
        if (phase === 'playing' && !answered) {
          root.querySelector('#adv-type-input')?.focus();
        }
      }

      root.addEventListener('submit', (e) => {
        if (e.target.id !== 'adv-type-form' || answered || phase !== 'playing') return;
        e.preventDefault();
        const val = (root.querySelector('#adv-type-input')?.value || '').trim().toLowerCase();
        if (!val) return;
        const target = session.questions[qIndex].card.word.trim().toLowerCase();
        handleAnswer(val === target);
      });

      root.addEventListener('click', (e) => {
        if (e.target.closest('#adv-start-explore')) {
          sfx()?.click();
          phase = 'playing';
          renderPlayUi();
          startQuestionTimer();
          const q = session.questions[qIndex];
          if (q?.canAutoSpeak) FC.speech.speak(q.card.word);
          return;
        }
        if (e.target.closest('#adv-next-q')) {
          sfx()?.click();
          nextStep();
          return;
        }
        if (e.target.closest('#adv-respawn')) {
          sfx()?.click();
          resetSession();
          return;
        }
        if (e.target.closest('#adv-reveal-hint') && !answered && phase === 'playing') {
          const w = session.questions[qIndex].card.word;
          if (mechanic === 'gold-barter' && goldIngots > 0) {
            goldIngots -= 1;
            typingHintRevealed = `${w.slice(0, Math.ceil(w.length / 2))}… (${w.length} ký tự)`;
          } else {
            typingHintRevealed = `Bắt đầu bằng "${w.slice(0, 2)}" · dài ${w.length} ký tự`;
          }
          sfx()?.click();
          renderPlayUi();
          return;
        }
        const speakBtn = e.target.closest('[data-speak]');
        if (speakBtn) {
          FC.speech.speak(speakBtn.dataset.speak, speakBtn);
          return;
        }
        const optBtn = e.target.closest('[data-opt]');
        if (optBtn && !answered && phase === 'playing') {
          const idx = Number(optBtn.dataset.opt);
          const q = session.questions[qIndex];
          const picked = q.options[idx];
          if (!picked) return;
          handleAnswer(!!picked.isCorrect);
        }
      });

      renderPlayUi();

      return {
        onKey(e) {
          if (phase !== 'playing') return;
          const q = session.questions[qIndex];
          if (!q) return;
          if (e.key === 's' || e.key === 'S') {
            e.preventDefault();
            FC.speech.speak(q.card.word);
          } else if (answered && (e.key === 'Enter' || e.key === 'ArrowRight')) {
            e.preventDefault();
            nextStep();
          } else if (!answered && q.options && ['1', '2', '3', '4'].includes(e.key)) {
            e.preventDefault();
            const idx = Number(e.key) - 1;
            if (q.options[idx]) handleAnswer(!!q.options[idx].isCorrect);
          }
        },
        destroy() {
          clearTimers();
          clearVisualFx();
          FC.speech.stop();
          document.title = 'ThreeStick Education — Học từ vựng tiếng Anh phong cách Minecraft';
        },
      };
    }

    /* ====================================================================
       EVENT DELEGATION CHO MAP & BIOME PATH
       ==================================================================== */
    if (!biomeId) {
      const onSearch = debounce((val) => {
        searchQuery = val;
        renderWorldMap();
        const inp = root.querySelector('#adv-biome-search');
        if (inp) {
          inp.focus();
          inp.setSelectionRange(searchQuery.length, searchQuery.length);
        }
      }, 150);

      root.addEventListener('input', (e) => {
        if (e.target.id === 'adv-biome-search') onSearch(e.target.value);
      });

      root.addEventListener('click', (e) => {
        if (e.target.closest('#adv-toggle-creative')) {
          const next = !prog().isCreativeMode();
          prog().setCreativeMode(next);
          sfx()?.click();
          toast(next ? 'Đã bật Creative Mode: Mở khóa toàn bộ 66 Biomes!' : 'Đã chuyển sang Survival Mode: Mở khóa tuần tự', 'success');
          renderWorldMap();
          return;
        }
        if (e.target.closest('#adv-toggle-sfx')) {
          const next = !prog().isSoundEnabled();
          prog().setSoundEnabled(next);
          if (next) sfx()?.click();
          renderWorldMap();
          return;
        }
        const dimBtn = e.target.closest('[data-dim]');
        if (dimBtn) {
          savedDim = dimBtn.dataset.dim;
          searchQuery = '';
          sfx()?.click();
          renderWorldMap();
          return;
        }
        const regBtn = e.target.closest('[data-region]');
        if (regBtn) {
          savedRegion = regBtn.dataset.region;
          sfx()?.click();
          renderWorldMap();
          return;
        }
        const cardBtn = e.target.closest('[data-open-biome]');
        if (cardBtn) {
          sfx()?.click();
          window.location.hash = `#/adventure/${cardBtn.dataset.openBiome}`;
        }
      });

      renderWorldMap();
      return {
        destroy() {
          clearTimers();
          document.title = 'ThreeStick Education — Học từ vựng tiếng Anh phong cách Minecraft';
        },
      };
    }

    if (biomeId && !stageParam) {
      root.addEventListener('change', (e) => {
        if (e.target.id === 'adv-custom-deck') {
          prog().setCustomDeckId(biomeId, e.target.value);
          toast(e.target.value ? 'Đã gắn bộ từ vựng của bạn vào Biome này!' : 'Đã chuyển về kho từ vựng chuẩn của Biome', 'success');
        }
      });

      root.addEventListener('click', (e) => {
        if (e.target.closest('#adv-toggle-sfx')) {
          const next = !prog().isSoundEnabled();
          prog().setSoundEnabled(next);
          if (next) sfx()?.click();
          renderBiomePath(biomeId);
          return;
        }
        const playBtn = e.target.closest('[data-play-stage]');
        if (playBtn && !playBtn.disabled) {
          sfx()?.click();
          window.location.hash = `#/adventure/${biomeId}/${playBtn.dataset.playStage}`;
        }
      });

      renderBiomePath(biomeId);
      return {
        destroy() {
          clearTimers();
          document.title = 'ThreeStick Education — Học từ vựng tiếng Anh phong cách Minecraft';
        },
      };
    }

    return renderStagePlay(biomeId, stageParam);
  }

  FC.views = FC.views || {};
  FC.views.adventure = { mount };
})(window.FC);
