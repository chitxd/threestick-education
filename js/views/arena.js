/* ==========================================================================
   views/arena.js — Giao diện Đấu Trường PvP 1v1 (Online Realtime & Bot AI)
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, renderIcons, toast } = FC.utils;
  const QUESTION_SEC = 12;

  function renderHardcoreHeart(state) {
    const outline =
      '<rect x="2" y="0" width="2" height="1"/><rect x="5" y="0" width="2" height="1"/>' +
      '<rect x="1" y="1" width="1" height="1"/><rect x="4" y="1" width="1" height="1"/><rect x="7" y="1" width="1" height="1"/>' +
      '<rect x="0" y="2" width="1" height="3"/><rect x="8" y="2" width="1" height="3"/>' +
      '<rect x="1" y="5" width="1" height="1"/><rect x="7" y="5" width="1" height="1"/>' +
      '<rect x="2" y="6" width="1" height="1"/><rect x="6" y="6" width="1" height="1"/>' +
      '<rect x="3" y="7" width="1" height="1"/><rect x="5" y="7" width="1" height="1"/>' +
      '<rect x="4" y="8" width="1" height="1"/>';

    const emptyBase =
      '<rect x="2" y="1" width="2" height="1"/><rect x="5" y="1" width="2" height="1"/>' +
      '<rect x="1" y="2" width="7" height="3"/>' +
      '<rect x="2" y="5" width="5" height="1"/>' +
      '<rect x="3" y="6" width="3" height="1"/>' +
      '<rect x="4" y="7" width="1" height="1"/>';

    const eyesBoth =
      '<rect x="2" y="2" width="1" height="1"/><rect x="6" y="2" width="1" height="1"/>' +
      '<rect x="2" y="3" width="2" height="1"/><rect x="5" y="3" width="2" height="1"/>' +
      '<rect x="3" y="4" width="1" height="1"/><rect x="5" y="4" width="1" height="1"/>';

    if (state === 'empty') {
      return `<svg class="arena-heart is-off" viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true">
        <g fill="#000000">${outline}</g>
        <g fill="#2c2c32">${emptyBase}</g>
        <g fill="#1a1a1f">${eyesBoth}</g>
      </svg>`;
    }

    if (state === 'half') {
      const leftFill =
        '<rect x="2" y="1" width="2" height="1"/>' +
        '<rect x="1" y="2" width="4" height="3"/>' +
        '<rect x="2" y="5" width="3" height="1"/>' +
        '<rect x="3" y="6" width="2" height="1"/>' +
        '<rect x="4" y="7" width="1" height="1"/>';
      const leftRim =
        '<rect x="1" y="4" width="1" height="1"/><rect x="2" y="5" width="1" height="1"/>' +
        '<rect x="3" y="6" width="1" height="1"/><rect x="4" y="7" width="1" height="1"/>';
      const leftEye =
        '<rect x="2" y="2" width="1" height="1"/><rect x="2" y="3" width="2" height="1"/><rect x="3" y="4" width="1" height="1"/>';
      return `<svg class="arena-heart is-on is-half" viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true">
        <g fill="#000000">${outline}</g>
        <g fill="#2c2c32">${emptyBase}</g>
        <g fill="#1a1a1f">${eyesBoth}</g>
        <g fill="#FF0000">${leftFill}</g>
        <g fill="#B81212">${leftRim}</g>
        <g fill="#6A0000">${leftEye}</g>
      </svg>`;
    }

    const fullRim =
      '<rect x="1" y="4" width="1" height="1"/><rect x="7" y="4" width="1" height="1"/>' +
      '<rect x="2" y="5" width="1" height="1"/><rect x="6" y="5" width="1" height="1"/>' +
      '<rect x="3" y="6" width="1" height="1"/><rect x="5" y="6" width="1" height="1"/>' +
      '<rect x="4" y="7" width="1" height="1"/>';

    return `<svg class="arena-heart is-on" viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true">
      <g fill="#000000">${outline}</g>
      <g fill="#FF0000">${emptyBase}</g>
      <g fill="#B81212">${fullRim}</g>
      <g fill="#6A0000">${eyesBoth}</g>
    </svg>`;
  }

  function renderHeartsBar(hp) {
    const val = Math.max(0, Math.min(100, Number(hp) || 0));
    let hearts = '';
    for (let i = 0; i < 10; i++) {
      const state = val >= (i + 1) * 10 ? 'full' : val >= i * 10 + 5 ? 'half' : 'empty';
      hearts += renderHardcoreHeart(state);
    }
    const isLow = val > 0 && val <= 30;
    return `
      <div class="arena-hp-wrap">
        <div class="arena-hc-bar ${isLow ? 'is-low' : ''}">
          <div class="arena-hearts" aria-label="${val}/100 HP (Hardcore)">${hearts}</div>
          <strong class="arena-hc-num">${val}/100 HP</strong>
        </div>
      </div>`;
  }

  function renderFighterVisual(charCfg, size = 128) {
    if (FC.character?.renderFullBody) {
      return FC.character.renderFullBody(charCfg || {});
    }
    if (FC.character?.renderAvatar) {
      return FC.character.renderAvatar(charCfg || {}, size);
    }
    return '';
  }

  function mount(root, initialCode) {
    const A = FC.arena;
    let screen = 'lobby'; // 'lobby' | 'waiting' | 'battle' | 'result'
    let joinInput = String(initialCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    let selTopic = 'mixed';
    let selCount = 10;
    let selPublic = true;
    let botFilter = 'all';
    let openRooms = [];
    let loadingRooms = false;
    let busyMsg = '';

    // Match state (Online hoặc Bot)
    let isOnline = false;
    let role = 'host'; // 'host' | 'guest'
    let matchRow = null;
    let currentBot = null;
    let questions = [];
    let qIndex = 0;
    let myScore = 0;
    let myCorrect = 0;
    let myCombo = 0;
    let myDmgDealt = 0;
    let myFinished = false;

    let oppScore = 0;
    let oppCorrect = 0;
    let oppCombo = 0;
    let oppIndex = 0;
    let oppDmgDealt = 0;
    let oppFinished = false;

    let answeredIdx = null;
    let timeLeft = QUESTION_SEC;
    let qTimer = null;
    let advanceTimer = null;
    let botTimer = null;
    let waitHeartbeatTimer = null;
    let oppWaitTimer = null;
    let oppWaitSec = 0;
    let lastOppActivityAt = 0;
    let unsubMatch = null;
    let dmgPop = null; // { target: 'opp'|'me', dmg: number, crit: boolean }
    let outcome = null; // { result: 'win'|'lose'|'draw', isKo: boolean, reward: object }
    let destroyed = false;

    function clearMatchTimers() {
      if (qTimer) { clearInterval(qTimer); qTimer = null; }
      if (advanceTimer) { clearTimeout(advanceTimer); advanceTimer = null; }
      if (botTimer) { clearTimeout(botTimer); botTimer = null; }
      if (oppWaitTimer) { clearInterval(oppWaitTimer); oppWaitTimer = null; }
    }

    function stopRealtime() {
      if (waitHeartbeatTimer) { clearInterval(waitHeartbeatTimer); waitHeartbeatTimer = null; }
      if (unsubMatch) { unsubMatch(); unsubMatch = null; }
    }

    function resetBattleState() {
      clearMatchTimers();
      qIndex = 0;
      myScore = 0;
      myCorrect = 0;
      myCombo = 0;
      myDmgDealt = 0;
      myFinished = false;
      oppScore = 0;
      oppCorrect = 0;
      oppCombo = 0;
      oppIndex = 0;
      oppDmgDealt = 0;
      oppFinished = false;
      oppWaitSec = 0;
      lastOppActivityAt = Date.now();
      answeredIdx = null;
      timeLeft = QUESTION_SEC;
      dmgPop = null;
      outcome = null;
    }

    function currentFighters() {
      const me = A.getMyFighter();
      if (isOnline && matchRow) {
        const mySnapChar = role === 'host' ? matchRow.host_character : matchRow.guest_character;
        if (mySnapChar && Object.keys(mySnapChar).length) me.character = mySnapChar;
        const opp = role === 'host'
          ? {
              id: matchRow.guest_id,
              name: matchRow.guest_name || 'Đối thủ',
              xp: matchRow.guest_xp || 0,
              character: matchRow.guest_character || {},
            }
          : {
              id: matchRow.host_id,
              name: matchRow.host_name || 'Chủ phòng',
              xp: matchRow.host_xp || 0,
              character: matchRow.host_character || {},
            };
        return { me, opp };
      }
      if (currentBot) {
        return {
          me,
          opp: {
            id: `bot:${currentBot.id}`,
            name: currentBot.name,
            xp: currentBot.xp,
            character: currentBot.character,
          },
        };
      }
      return { me, opp: { name: 'Đối thủ', xp: 0, character: {} } };
    }

    function calcTakenDamage(rawTotalDmg, charCfg, isBotDefender = false) {
      const total = Math.max(0, Number(rawTotalDmg) || 0);
      if (!total) return 0;
      if (FC.character?.mitigateDamage) {
        return FC.character.mitigateDamage(total, charCfg, isBotDefender ? { maxReduction: 0.45 } : {}).finalDmg;
      }
      return total;
    }

    function myHp() {
      const { me } = currentFighters();
      return Math.max(0, 100 - calcTakenDamage(oppDmgDealt, me.character, false));
    }

    function oppHp() {
      const { opp } = currentFighters();
      return Math.max(0, 100 - calcTakenDamage(myDmgDealt, opp.character, !isOnline));
    }

    async function refreshRooms(silent = false) {
      if (!FC.cloud?.isAuthenticated?.()) {
        openRooms = [];
        if (!silent) render();
        return;
      }
      loadingRooms = true;
      if (!silent) render();
      try {
        openRooms = await A.listOpenRooms();
      } catch (err) {
        if (!silent) toast(err?.message || 'Không tải được danh sách phòng', 'error');
      } finally {
        loadingRooms = false;
        if (!destroyed && screen === 'lobby') render();
      }
    }

    function startWaitingLoop(roomId) {
      if (waitHeartbeatTimer) { clearInterval(waitHeartbeatTimer); waitHeartbeatTimer = null; }
      let busy = false;
      waitHeartbeatTimer = setInterval(async () => {
        if (busy || destroyed || screen !== 'waiting' || !matchRow || matchRow.id !== roomId) return;
        busy = true;
        try {
          const nextRow = await A.heartbeatAndMergeWaiting(roomId);
          if (destroyed || screen !== 'waiting' || !matchRow || matchRow.id !== roomId || !nextRow) return;
          if (nextRow.status === 'playing' && nextRow.guest_id) {
            if (nextRow.id !== roomId) {
              const myId = FC.cloud?.getUser?.()?.id;
              role = nextRow.host_id === myId ? 'host' : 'guest';
              stopRealtime();
              matchRow = nextRow;
              unsubMatch = A.subscribeMatch(nextRow.id, syncFromMatchRow);
              startOnlineBattle();
            } else {
              syncFromMatchRow(nextRow);
            }
          } else if (nextRow.status === 'cancelled') {
            syncFromMatchRow(nextRow);
          }
        } catch (err) {
          /* bỏ qua lỗi mạng tạm thời khi heartbeat */
        } finally {
          busy = false;
        }
      }, 3000);
    }

    function startOppWaitLoop() {
      if (oppWaitTimer) { clearInterval(oppWaitTimer); oppWaitTimer = null; }
      if (!isOnline || !myFinished || oppFinished) return;
      oppWaitSec = Math.max(0, Math.floor((Date.now() - lastOppActivityAt) / 1000));
      oppWaitTimer = setInterval(() => {
        if (destroyed || screen !== 'battle' || !myFinished || oppFinished) {
          clearInterval(oppWaitTimer);
          oppWaitTimer = null;
          return;
        }
        oppWaitSec = Math.max(0, Math.floor((Date.now() - lastOppActivityAt) / 1000));
        if (oppWaitSec >= 35) {
          resolveMatchOutcome();
          return;
        }
        const elapsedEl = root.querySelector('#arena-wait-elapsed');
        const forceBtn = root.querySelector('#arena-force-finish');
        if (elapsedEl) elapsedEl.textContent = `${oppWaitSec}s`;
        if (forceBtn) forceBtn.hidden = oppWaitSec < 15;
      }, 1000);
    }

    function resolveMatchOutcome(forcedWinnerId = null) {
      if (outcome) return;
      clearMatchTimers();
      stopRealtime();
      FC.speech?.stop?.();

      const mHp = myHp();
      const oHp = oppHp();
      const isKo = mHp <= 0 || oHp <= 0;
      const { me, opp } = currentFighters();

      let result = 'draw';
      if (forcedWinnerId && me.id && forcedWinnerId === me.id) result = 'win';
      else if (forcedWinnerId && opp.id && forcedWinnerId === opp.id) result = 'lose';
      else if (oHp <= 0 && mHp > 0) result = 'win';
      else if (mHp <= 0 && oHp > 0) result = 'lose';
      else if (myScore > oppScore) result = 'win';
      else if (oppScore > myScore) result = 'lose';
      else if (myCorrect > oppCorrect) result = 'win';
      else if (oppCorrect > myCorrect) result = 'lose';

      const accuracy = questions.length ? Math.round((myCorrect / questions.length) * 100) : 0;
      const reward = A.awardMatchOutcome({
        isOnline,
        result,
        accuracy,
        isKo,
        botId: currentBot?.id || null,
      });

      outcome = { result, isKo, accuracy, reward };
      screen = 'result';

      if (isOnline && matchRow && matchRow.status !== 'finished') {
        const winId = result === 'win' ? me.id : result === 'lose' ? opp.id : null;
        A.finishMatch(matchRow.id, winId).catch(() => {});
      }

      if (result === 'win') {
        FC.adventureSfx?.play?.victory?.();
        FC.fx?.celebrate?.();
      } else if (result === 'lose') {
        FC.adventureSfx?.play?.defeat?.();
      }
      render();
    }

    function syncFromMatchRow(row) {
      if (!row || destroyed || !matchRow || row.id !== matchRow.id) return;
      matchRow = row;

      if (screen === 'waiting' && row.status === 'playing' && row.guest_id) {
        startOnlineBattle();
        return;
      }

      if (row.status === 'cancelled' && screen === 'waiting') {
        stopRealtime();
        screen = 'lobby';
        toast('Phòng đã được hủy.', 'default');
        render();
        return;
      }

      if (screen === 'battle') {
        const prevMyHp = myHp();
        const prevOppDmg = oppDmgDealt;
        const prevOppIndex = oppIndex;
        const prevOppFinished = oppFinished;
        if (role === 'host') {
          oppScore = Number(row.guest_score) || 0;
          oppCorrect = Number(row.guest_correct) || 0;
          oppCombo = Number(row.guest_combo) || 0;
          oppIndex = Number(row.guest_index) || 0;
          oppDmgDealt = Number(row.guest_dmg_dealt) || 0;
          oppFinished = Boolean(row.guest_finished);
        } else {
          oppScore = Number(row.host_score) || 0;
          oppCorrect = Number(row.host_correct) || 0;
          oppCombo = Number(row.host_combo) || 0;
          oppIndex = Number(row.host_index) || 0;
          oppDmgDealt = Number(row.host_dmg_dealt) || 0;
          oppFinished = Boolean(row.host_finished);
        }

        if (oppIndex !== prevOppIndex || oppDmgDealt !== prevOppDmg || oppFinished !== prevOppFinished) {
          lastOppActivityAt = Date.now();
          oppWaitSec = 0;
        }

        if (oppDmgDealt > prevOppDmg) {
          const rawHit = oppDmgDealt - prevOppDmg;
          const actualHit = Math.max(0, prevMyHp - myHp());
          dmgPop = {
            target: 'me',
            dmg: actualHit,
            blocked: Math.max(0, rawHit - actualHit),
            crit: oppCombo >= 3,
          };
          FC.adventureSfx?.play?.wrong?.();
        }

        if (row.status === 'finished' || myHp() <= 0 || oppHp() <= 0 || (myFinished && oppFinished)) {
          resolveMatchOutcome(row.winner_id);
          return;
        }
        updateBattleHud();
        const waitText = root.querySelector('.arena-wait-finish p');
        if (waitText) {
          waitText.innerHTML = `Đang chờ đối thủ hoàn tất lượt đấu của họ... (${oppIndex}/${questions.length} câu · <strong id="arena-wait-elapsed">${oppWaitSec}s</strong>)`;
        }
      }
    }

    function startQuestionTimer() {
      if (qTimer) clearInterval(qTimer);
      if (myFinished || screen !== 'battle') return;
      timeLeft = QUESTION_SEC;
      qTimer = setInterval(() => {
        if (destroyed || screen !== 'battle' || answeredIdx !== null || myFinished) return;
        timeLeft -= 0.25;
        const bar = root.querySelector('#arena-timer-bar');
        const txt = root.querySelector('#arena-timer-txt');
        const sec = Math.max(0, Math.ceil(timeLeft));
        if (bar) bar.style.width = `${Math.max(0, Math.min(100, (timeLeft / QUESTION_SEC) * 100))}%`;
        if (txt) txt.textContent = `${sec}s`;
        if (timeLeft <= 0) {
          clearInterval(qTimer);
          qTimer = null;
          handleAnswer(-1);
        }
      }, 250);
    }

    function scheduleNextBotStep() {
      if (botTimer) clearTimeout(botTimer);
      if (isOnline || screen !== 'battle' || !currentBot || oppFinished || myHp() <= 0 || oppHp() <= 0) return;

      const delay = currentBot.minDelayMs + Math.random() * (currentBot.maxDelayMs - currentBot.minDelayMs);
      botTimer = setTimeout(() => {
        if (destroyed || screen !== 'battle' || oppFinished) return;
        const isCorrect = Math.random() < currentBot.accuracy;
        const remainingSec = Math.max(1, QUESTION_SEC - delay / 1000);
        const res = A.scoreAnswer(isCorrect, remainingSec, oppCombo);
        const prevMyHp = myHp();
        oppIndex += 1;
        oppCombo = res.combo;
        if (res.correct) {
          oppCorrect += 1;
          oppScore += res.points;
          oppDmgDealt += res.damage;
          const actualHit = Math.max(0, prevMyHp - myHp());
          dmgPop = {
            target: 'me',
            dmg: actualHit,
            blocked: Math.max(0, res.damage - actualHit),
            crit: res.isCrit,
          };
          FC.adventureSfx?.play?.wrong?.();
        }
        if (oppIndex >= questions.length) oppFinished = true;

        if (myHp() <= 0 || (myFinished && oppFinished)) {
          resolveMatchOutcome();
          return;
        }
        updateBattleHud();
        scheduleNextBotStep();
      }, delay);
    }

    function startOnlineBattle() {
      if (waitHeartbeatTimer) { clearInterval(waitHeartbeatTimer); waitHeartbeatTimer = null; }
      resetBattleState();
      isOnline = true;
      currentBot = null;
      questions = A.buildQuestions(matchRow.topic_id, matchRow.seed, matchRow.question_count);
      screen = 'battle';
      render();
      startQuestionTimer();
      const first = questions[0];
      if (first?.mode === 'listen') FC.speech?.speak?.(first.card.word);
    }

    function startBotBattle(botId) {
      stopRealtime();
      resetBattleState();
      isOnline = false;
      matchRow = null;
      currentBot = A.getBot(botId);
      const seed = `${Date.now()}-${botId}`;
      questions = A.buildQuestions(selTopic, seed, selCount);
      if (!questions.length) {
        toast('Chưa đủ từ vựng để mở trận đấu!', 'error');
        return;
      }
      screen = 'battle';
      render();
      startQuestionTimer();
      scheduleNextBotStep();
      const first = questions[0];
      if (first?.mode === 'listen') FC.speech?.speak?.(first.card.word);
    }

    function handleAnswer(optIdx) {
      if (screen !== 'battle' || answeredIdx !== null || myFinished) return;
      const q = questions[qIndex];
      if (!q) return;

      if (qTimer) { clearInterval(qTimer); qTimer = null; }
      answeredIdx = optIdx;

      const isCorrect = optIdx === q.answerIndex;
      const prevOppHp = oppHp();
      const res = A.scoreAnswer(isCorrect, timeLeft, myCombo);
      myCombo = res.combo;
      if (res.correct) {
        myCorrect += 1;
        myScore += res.points;
        myDmgDealt += res.damage;
        const actualHit = Math.max(0, prevOppHp - oppHp());
        dmgPop = {
          target: 'opp',
          dmg: actualHit,
          blocked: Math.max(0, res.damage - actualHit),
          crit: res.isCrit,
        };
        const chosenBtn = root.querySelector(`[data-arena-opt="${optIdx}"]`);
        FC.adventureSfx?.play?.quizCorrect?.();
        FC.fx?.burstFromEl?.(chosenBtn, res.isCrit ? 'gold' : 'xp', res.isCrit ? 16 : 10);
      } else {
        FC.adventureSfx?.play?.wrong?.();
      }

      const nextIdx = qIndex + 1;
      const nowFinished = nextIdx >= questions.length || oppHp() <= 0;

      // Hiện phản hồi màu xanh/đỏ trên các nút đáp án ngay lập tức
      root.querySelectorAll('[data-arena-opt]').forEach((btn) => {
        const idx = Number(btn.dataset.arenaOpt);
        btn.disabled = true;
        if (idx === q.answerIndex) btn.classList.add('is-correct');
        else if (idx === optIdx && !isCorrect) btn.classList.add('is-wrong');
      });
      updateBattleHud();

      if (isOnline && matchRow) {
        A.submitProgress(matchRow.id, role, {
          score: myScore,
          correct: myCorrect,
          combo: myCombo,
          index: nextIdx,
          dmgDealt: myDmgDealt,
          finished: nowFinished,
        }).then((updated) => {
          if (updated && !destroyed && matchRow && updated.id === matchRow.id) {
            syncFromMatchRow(updated);
          }
        }).catch(() => {});
      }

      advanceTimer = setTimeout(() => {
        if (destroyed || screen !== 'battle') return;
        qIndex = nextIdx;
        answeredIdx = null;
        if (oppHp() <= 0 || myHp() <= 0) {
          resolveMatchOutcome();
          return;
        }
        if (qIndex >= questions.length) {
          myFinished = true;
          if (oppFinished) {
            resolveMatchOutcome();
            return;
          }
          render();
          startOppWaitLoop();
          return;
        }
        render();
        startQuestionTimer();
        const nextQ = questions[qIndex];
        if (nextQ?.mode === 'listen') FC.speech?.speak?.(nextQ.card.word);
      }, 650);
    }

    function updateBattleHud() {
      const myHud = root.querySelector('#arena-me-hud');
      const oppHud = root.querySelector('#arena-opp-hud');
      if (myHud) {
        myHud.innerHTML = renderFighterHudInner({
          score: myScore,
          combo: myCombo,
          progress: Math.min(qIndex + (answeredIdx !== null ? 1 : 0), questions.length),
          total: questions.length,
          hp: myHp(),
          pop: dmgPop?.target === 'me' ? dmgPop : null,
        });
      }
      if (oppHud) {
        oppHud.innerHTML = renderFighterHudInner({
          score: oppScore,
          combo: oppCombo,
          progress: Math.min(oppIndex, questions.length),
          total: questions.length,
          hp: oppHp(),
          pop: dmgPop?.target === 'opp' ? dmgPop : null,
        });
      }
    }

    function renderFighterHudInner({ score, combo, progress, total, hp, pop }) {
      const blockNote = pop && pop.blocked > 0 ? ` <small>(Giáp đỡ ${pop.blocked})</small>` : '';
      return `
        ${pop ? `<div class="arena-dmg-pop ${pop.crit ? 'is-crit' : ''}">-${pop.dmg} HP${pop.crit ? ' CRIT!' : ''}${blockNote}</div>` : ''}
        ${renderHeartsBar(hp)}
        <div class="arena-fighter__stats">
          <span><strong>${score.toLocaleString('vi-VN')}</strong> điểm</span>
          <span>Combo <strong>x${combo}</strong></span>
          <span>Câu <strong>${progress}/${total}</strong></span>
        </div>`;
    }

    /* ---------------- Actions tạo / vào phòng ---------------- */

    async function doCreateRoom(opts) {
      stopRealtime();
      clearMatchTimers();
      busyMsg = 'Đang tạo phòng đấu...';
      render();
      try {
        const room = await A.createRoom(opts);
        if (destroyed) {
          A.cancelRoom(room.id).catch(() => {});
          return;
        }
        isOnline = true;
        role = 'host';
        matchRow = room;
        screen = 'waiting';
        unsubMatch = A.subscribeMatch(room.id, syncFromMatchRow);
        startWaitingLoop(room.id);
      } catch (err) {
        toast(err?.message || 'Không thể tạo phòng', 'error');
      } finally {
        busyMsg = '';
        if (!destroyed) render();
      }
    }

    async function doJoinRoom(code) {
      stopRealtime();
      clearMatchTimers();
      busyMsg = 'Đang vào phòng đấu...';
      render();
      try {
        const joined = await A.joinRoomByCode(code);
        if (destroyed) return;
        isOnline = true;
        role = 'guest';
        matchRow = joined;
        unsubMatch = A.subscribeMatch(joined.id, syncFromMatchRow);
        startOnlineBattle();
      } catch (err) {
        toast(err?.message || 'Không thể tham gia phòng', 'error');
      } finally {
        busyMsg = '';
        if (!destroyed && screen !== 'battle') render();
      }
    }

    async function doQuickMatch() {
      stopRealtime();
      clearMatchTimers();
      busyMsg = 'Đang tìm đối thủ...';
      render();
      try {
        const res = await A.quickMatch({ topicId: selTopic, questionCount: selCount });
        if (destroyed) {
          if (res?.role === 'host' && res?.match?.id) A.cancelRoom(res.match.id).catch(() => {});
          return;
        }
        isOnline = true;
        role = res.role;
        matchRow = res.match;
        unsubMatch = A.subscribeMatch(res.match.id, syncFromMatchRow);
        if (res.role === 'guest' && res.match.status === 'playing') {
          startOnlineBattle();
        } else {
          screen = 'waiting';
          startWaitingLoop(res.match.id);
        }
      } catch (err) {
        toast(err?.message || 'Chưa thể ghép trận', 'error');
      } finally {
        busyMsg = '';
        if (!destroyed && screen !== 'battle') render();
      }
    }

    /* ---------------- Render từng màn hình ---------------- */

    function renderLobby() {
      const authed = FC.cloud?.isAuthenticated?.();
      const topics = A.getTopicsForArena();
      const me = A.getMyFighter();

      return `
        <section class="page arena-page">
          <div class="arena-hero">
            <div class="arena-hero__text">
              <span class="hero-banner__badge">✦ PvP ARENA 1v1</span>
              <h1 class="page-title" style="color:#FFFFFF;margin-top:8px">Đấu Trường PvP 1v1</h1>
              <p class="hero-banner__desc" style="margin-top:6px">
                So tài tốc độ &amp; độ chính xác từ vựng theo thời gian thực với người chơi khác qua Supabase Realtime hoặc luyện tập cùng Bot AI Minecraft.
              </p>
              <div class="arena-hero__actions">
                <button type="button" class="btn btn--orange btn--lg" id="arena-quick-match" ${!authed || busyMsg ? 'disabled' : ''}>
                  <i data-lucide="swords"></i>${busyMsg || 'Ghép trận nhanh (Online)'}
                </button>
                <a href="#/leaderboard" class="btn btn--secondary btn--sm"><i data-lucide="crown"></i>Bảng Rank</a>
              </div>
            </div>
            <div class="arena-hero__fighter">
              <div class="arena-hero__sprite">${renderFighterVisual(me.character)}</div>
              <div>
                <strong>${esc(me.name)}</strong>
                ${FC.ranks ? FC.ranks.renderBadge(me.xp, { compact: true }) : ''}
              </div>
            </div>
          </div>

          ${!authed ? `
            <div class="guest-banner">
              <div class="guest-banner__info">
                <span class="guest-banner__badge"><i data-lucide="wifi-off"></i>Cần đăng nhập để đấu Online</span>
                <p>Chế độ Khách chỉ chơi được <strong>Đấu với Bot AI</strong>. Hãy đăng nhập tài khoản để tạo phòng &amp; đấu PvP 2 người thật!</p>
              </div>
              <div class="guest-banner__actions">
                <button type="button" class="btn btn--primary btn--sm" data-auth-open="login"><i data-lucide="log-in"></i>Đăng nhập ngay</button>
              </div>
            </div>` : ''}

          <div class="arena-grid">
            <!-- Tạo phòng PvP -->
            <div class="card arena-panel">
              <div class="card__head">
                <div>
                  <h2 class="card__title">Tạo phòng mời bạn</h2>
                  <p class="card__sub">Nhận mã 6 ký tự hoặc link mời gửi cho bạn bè cùng đấu</p>
                </div>
                <span class="badge badge--blue">2 Người</span>
              </div>
              <div class="form">
                <label class="field">
                  <span class="field__label">Chủ đề câu hỏi</span>
                  <select class="select" id="arena-topic">
                    ${topics.map((t) => `<option value="${esc(t.id)}" ${selTopic === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
                  </select>
                </label>
                <div class="arena-form-row">
                  <label class="field">
                    <span class="field__label">Số câu đấu</span>
                    <select class="select" id="arena-qcount">
                      <option value="10" ${selCount === 10 ? 'selected' : ''}>10 câu (Chuẩn)</option>
                      <option value="15" ${selCount === 15 ? 'selected' : ''}>15 câu (Kéo dài)</option>
                    </select>
                  </label>
                  <label class="arena-check">
                    <input type="checkbox" id="arena-public" ${selPublic ? 'checked' : ''} />
                    <span>Hiện phòng công khai trong danh sách</span>
                  </label>
                </div>
                <button type="button" class="btn btn--primary btn--block" id="arena-create-room" ${!authed || busyMsg ? 'disabled' : ''}>
                  <i data-lucide="plus-square"></i>Tạo phòng Đấu Trường
                </button>
              </div>
            </div>

            <!-- Vào phòng bằng mã + Danh sách phòng chờ -->
            <div class="card arena-panel">
              <div class="card__head">
                <div>
                  <h2 class="card__title">Vào phòng &amp; Phòng đang chờ</h2>
                  <p class="card__sub">Nhập mã 6 ký tự hoặc thách đấu trực tiếp phòng đang mở</p>
                </div>
                <button type="button" class="btn btn--ghost btn--sm" id="arena-refresh-rooms" ${!authed || loadingRooms ? 'disabled' : ''}>
                  <i data-lucide="refresh-cw"></i>Làm mới
                </button>
              </div>

              <form class="arena-join-row" id="arena-join-form">
                <input type="text" id="arena-join-code" class="input" maxlength="8" value="${esc(joinInput)}" placeholder="Nhập mã phòng (VD: X7K9P2)..." aria-label="Mã phòng" />
                <button type="submit" class="btn btn--orange" id="arena-join-btn" ${!authed || busyMsg ? 'disabled' : ''}>Vào phòng</button>
              </form>

              <div class="arena-room-list">
                ${!authed ? '<p class="arena-muted">Đăng nhập để xem danh sách phòng PvP trực tuyến.</p>'
                  : loadingRooms ? '<p class="arena-muted">Đang tìm phòng đang chờ...</p>'
                  : openRooms.length ? openRooms.map((r) => `
                    <div class="arena-room-item">
                      <div class="arena-room-item__info">
                        <strong>${esc(r.host_name)}</strong>
                        <div class="arena-room-item__meta">
                          ${FC.ranks ? FC.ranks.renderBadge(r.host_xp || 0, { compact: true }) : ''}
                          <span class="badge badge--muted">Mã: ${esc(r.code)}</span>
                          <span class="badge badge--blue">${r.question_count} câu</span>
                        </div>
                      </div>
                      <button type="button" class="btn btn--primary btn--sm" data-join-code="${esc(r.code)}" ${busyMsg ? 'disabled' : ''}>Thách đấu</button>
                    </div>`).join('')
                  : '<p class="arena-muted">Hiện chưa có phòng công khai nào đang chờ. Bạn có thể tạo phòng mới hoặc bấm Ghép trận nhanh!</p>'}
              </div>
            </div>
          </div>

          <!-- Đấu với Bot AI -->
          <div class="quest-section">
            <div class="section-head">
              <div>
                <h2>Đấu với 12 Bot AI Minecraft (Luyện tập &amp; Săn Rương)</h2>
                <p class="page-subtitle">Dùng chủ đề &amp; số câu đã chọn ở trên — thắng Bot sẽ có tỉ lệ rơi rương theo độ khó (hỗ trợ cả chế độ Khách)</p>
              </div>
            </div>
            <div class="chips arena-bot-filters" role="tablist" aria-label="Lọc cấp độ Bot AI">
              <button type="button" class="chip ${botFilter === 'all' ? 'is-active' : ''}" data-bot-filter="all">Tất cả (${A.BOTS.length})</button>
              <button type="button" class="chip ${botFilter === 'easy' ? 'is-active' : ''}" data-bot-filter="easy">Dễ (${A.BOTS.filter((b) => b.tierKey === 'easy').length})</button>
              <button type="button" class="chip ${botFilter === 'medium' ? 'is-active' : ''}" data-bot-filter="medium">Trung bình (${A.BOTS.filter((b) => b.tierKey === 'medium').length})</button>
              <button type="button" class="chip ${botFilter === 'hard' ? 'is-active' : ''}" data-bot-filter="hard">Khó (${A.BOTS.filter((b) => b.tierKey === 'hard').length})</button>
              <button type="button" class="chip ${botFilter === 'extreme' ? 'is-active' : ''}" data-bot-filter="extreme">Siêu khó (${A.BOTS.filter((b) => b.tierKey === 'extreme').length})</button>
              <button type="button" class="chip ${botFilter === 'legend' ? 'is-active' : ''}" data-bot-filter="legend">Huyền thoại (${A.BOTS.filter((b) => b.tierKey === 'legend').length})</button>
            </div>
            <div class="arena-bot-grid">
              ${A.BOTS.filter((b) => botFilter === 'all' || b.tierKey === botFilter).map((bot) => {
                const badgeCls = bot.tone === 'green' ? 'badge--success'
                  : bot.tone === 'purple' ? 'badge--purple'
                  : bot.tone === 'danger' ? 'badge--danger'
                  : bot.tone === 'warning' ? 'badge--warning'
                  : 'badge--blue';
                return `
                <article class="card arena-bot-card">
                  <div class="arena-bot-card__top">
                    <div class="arena-bot-card__sprite">${renderFighterVisual(bot.character)}</div>
                    <div class="arena-bot-card__meta">
                      <span class="badge ${badgeCls}">${esc(bot.difficulty)}</span>
                      <h3>${esc(bot.name)}</h3>
                      ${FC.ranks ? FC.ranks.renderBadge(bot.xp, { compact: true }) : ''}
                    </div>
                  </div>
                  <p class="arena-bot-card__desc">${esc(bot.desc)}</p>
                  <div class="arena-bot-card__stats">
                    <span>Độ chuẩn ~${Math.round(bot.accuracy * 100)}%</span>
                    <span>${(bot.minDelayMs / 1000).toFixed(1)}–${(bot.maxDelayMs / 1000).toFixed(1)}s/câu</span>
                  </div>
                  <div class="arena-bot-card__foot">
                    <small>${esc(bot.rewardLabel)}</small>
                    <button type="button" class="btn btn--primary btn--sm" data-start-bot="${esc(bot.id)}">
                      <i data-lucide="swords"></i>Thách đấu
                    </button>
                  </div>
                </article>`;
              }).join('')}
            </div>
          </div>
        </section>`;
    }

    function renderWaiting() {
      const me = A.getMyFighter();
      const code = matchRow?.code || '';
      return `
        <section class="page arena-page">
          <div class="card arena-waiting">
            <span class="badge badge--warning">Đang chờ đối thủ tham gia...</span>
            <h1 class="page-title">Phòng Đấu Trường 1v1</h1>

            <div class="arena-waiting__versus">
              <div class="arena-waiting__slot">
                <div class="arena-fighter__avatar">${renderFighterVisual(me.character)}</div>
                <strong>${esc(me.name)}</strong>
                ${FC.ranks ? FC.ranks.renderBadge(me.xp, { compact: true }) : ''}
              </div>
              <div class="arena-vs-badge">VS</div>
              <div class="arena-waiting__slot is-empty">
                <div class="arena-silhouette">?</div>
                <strong>Đang tìm đối thủ...</strong>
                <span class="badge badge--muted">${matchRow?.question_count || 10} câu hỏi</span>
              </div>
            </div>

            <div class="arena-code-box">
              <span>MÃ PHÒNG MỜI BẠN</span>
              <strong>${esc(code)}</strong>
              <div class="arena-code-box__actions">
                <button type="button" class="btn btn--primary btn--sm" id="arena-copy-code"><i data-lucide="copy"></i>Sao chép mã</button>
                <button type="button" class="btn btn--orange btn--sm" id="arena-copy-link"><i data-lucide="link"></i>Sao chép link mời</button>
              </div>
            </div>

            <button type="button" class="btn btn--ghost" id="arena-cancel-room"><i data-lucide="x"></i>Hủy phòng &amp; Quay lại</button>
          </div>
        </section>`;
    }

    function renderBattle() {
      const { me, opp } = currentFighters();
      const myGear = FC.character?.getGearStats?.(me.character) || { armorPoints: 0, damageReductionPct: 0 };
      const oppGear = FC.character?.getGearStats?.(opp.character) || { armorPoints: 0, damageReductionPct: 0 };
      const oppRedPct = !isOnline ? Math.min(45, oppGear.damageReductionPct) : oppGear.damageReductionPct;
      const q = questions[qIndex];
      const timerPct = Math.max(0, Math.min(100, (timeLeft / QUESTION_SEC) * 100));

      return `
        <section class="page arena-page">
          <div class="arena-stage">
            <div class="arena-fighter arena-fighter--me">
              <div class="arena-fighter__head">
                <div class="arena-fighter__avatar">${renderFighterVisual(me.character)}</div>
                <div class="arena-fighter__name">
                  <span class="badge badge--success">BẠN</span>
                  <strong>${esc(me.name)}</strong>
                  ${FC.ranks ? FC.ranks.renderBadge(me.xp, { compact: true }) : ''}
                  ${myGear.armorPoints > 0 ? `<span class="arena-armor-tag">🛡 Giáp ${myGear.armorPoints} (-${myGear.damageReductionPct}% ST)</span>` : ''}
                </div>
              </div>
              <div class="arena-fighter__hud" id="arena-me-hud">
                ${renderFighterHudInner({
                  score: myScore,
                  combo: myCombo,
                  progress: Math.min(qIndex, questions.length),
                  total: questions.length,
                  hp: myHp(),
                  pop: dmgPop?.target === 'me' ? dmgPop : null,
                })}
              </div>
            </div>

            <div class="arena-vs-mid">
              <div class="arena-vs-badge"><i data-lucide="swords"></i>VS</div>
              ${!myFinished && q ? `
                <div class="arena-timer">
                  <span>Câu ${qIndex + 1}/${questions.length} · <strong id="arena-timer-txt">${Math.ceil(timeLeft)}s</strong></span>
                  <div class="progress progress--lg"><div class="progress__bar" id="arena-timer-bar" style="width:${timerPct}%"></div></div>
                </div>` : '<span class="badge badge--warning">Đã xong phần thi</span>'}
            </div>

            <div class="arena-fighter arena-fighter--opp">
              <div class="arena-fighter__head">
                <div class="arena-fighter__avatar">${renderFighterVisual(opp.character)}</div>
                <div class="arena-fighter__name">
                  <span class="badge badge--warning">${isOnline ? 'ĐỐI THỦ' : 'BOT AI'}</span>
                  <strong>${esc(opp.name)}</strong>
                  ${FC.ranks ? FC.ranks.renderBadge(opp.xp, { compact: true }) : ''}
                  ${oppGear.armorPoints > 0 ? `<span class="arena-armor-tag">🛡 Giáp ${oppGear.armorPoints} (-${oppRedPct}% ST)</span>` : ''}
                </div>
              </div>
              <div class="arena-fighter__hud" id="arena-opp-hud">
                ${renderFighterHudInner({
                  score: oppScore,
                  combo: oppCombo,
                  progress: Math.min(oppIndex, questions.length),
                  total: questions.length,
                  hp: oppHp(),
                  pop: dmgPop?.target === 'opp' ? dmgPop : null,
                })}
              </div>
            </div>
          </div>

          ${myFinished ? `
            <div class="card arena-wait-finish">
              <i data-lucide="hourglass"></i>
              <div>
                <h3>Đã hoàn thành ${questions.length}/${questions.length} câu!</h3>
                <p>Đang chờ đối thủ hoàn tất lượt đấu của họ... (${oppIndex}/${questions.length} câu · <strong id="arena-wait-elapsed">${oppWaitSec}s</strong>)</p>
                ${isOnline ? `<button type="button" class="btn btn--secondary btn--sm" id="arena-force-finish" style="margin-top:10px" ${oppWaitSec >= 15 ? '' : 'hidden'}>Chốt kết quả ngay (Đối thủ không phản hồi)</button>` : ''}
              </div>
            </div>` : q ? `
            <div class="card arena-question-card">
              <div class="arena-question-card__head">
                <span class="badge badge--blue">${esc(q.eyebrow)}</span>
                <button type="button" class="btn btn--ghost btn--sm" data-action="arena-speak" title="Nghe phát âm (S)">
                  <i data-lucide="volume-2"></i>Nghe (S)
                </button>
              </div>

              <div class="arena-question-card__prompt">
                <h2>${esc(q.prompt)}</h2>
                ${q.subPrompt ? `<p>${esc(q.subPrompt)}</p>` : ''}
              </div>

              <div class="arena-options">
                ${q.options.map((opt, idx) => `
                  <button type="button" class="arena-opt" data-arena-opt="${idx}">
                    <span class="arena-opt__key">${idx + 1}</span>
                    <span class="arena-opt__text">${esc(opt)}</span>
                  </button>`).join('')}
              </div>
            </div>` : ''}
        </section>`;
    }

    function renderResult() {
      const { me, opp } = currentFighters();
      const res = outcome?.result || 'draw';
      const titleMap = { win: 'CHIẾN THẮNG! (VICTORY)', draw: 'HÒA NHAU! (DRAW)', lose: 'THẤT BẠI! (DEFEAT)' };
      const clsMap = { win: 'is-win', draw: 'is-draw', lose: 'is-lose' };
      const dropHtml = outcome?.reward?.dropped && outcome?.reward?.chest && FC.rewards?.renderDropBanner
        ? FC.rewards.renderDropBanner({
            chest: outcome.reward.chest,
            chestId: outcome.reward.chestId,
            reason: isOnline ? 'Rơi từ Đấu Trường PvP Online' : `Rơi khi hạ ${currentBot?.name || 'Bot'}`,
          })
        : `
          <div class="arena-no-drop">
            <i data-lucide="package"></i>
            <span>${outcome?.reward?.dropChancePct > 0
              ? `Chưa rơi rương ở trận này (Tỉ lệ rơi: ${outcome.reward.dropChancePct}%) — Đấu thêm để săn rương!`
              : 'Cần giành chiến thắng để có tỉ lệ rơi rương từ Bot!'}</span>
          </div>`;

      return `
        <section class="page arena-page">
          <div class="card arena-result ${clsMap[res]}">
            <div class="arena-result__banner">
              ${outcome?.isKo ? '<span class="badge badge--warning">KNOCK OUT · 0 HP!</span>' : ''}
              <h1>${titleMap[res]}</h1>
              <p>Độ chính xác của bạn: <strong>${outcome?.accuracy || 0}%</strong> (${myCorrect}/${questions.length} câu đúng)</p>
            </div>

            <div class="arena-result__versus">
              <div class="arena-result__card">
                <span class="badge badge--success">BẠN</span>
                <div class="arena-fighter__avatar">${renderFighterVisual(me.character)}</div>
                <strong>${esc(me.name)}</strong>
                <div class="arena-result__nums">
                  <span>${myScore.toLocaleString('vi-VN')} điểm</span>
                  <span>${myCorrect}/${questions.length} đúng</span>
                  <span>${myHp()} HP còn lại</span>
                </div>
              </div>

              <div class="arena-result__card">
                <span class="badge badge--warning">${isOnline ? 'ĐỐI THỦ' : 'BOT AI'}</span>
                <div class="arena-fighter__avatar">${renderFighterVisual(opp.character)}</div>
                <strong>${esc(opp.name)}</strong>
                <div class="arena-result__nums">
                  <span>${oppScore.toLocaleString('vi-VN')} điểm</span>
                  <span>${oppCorrect}/${questions.length} đúng</span>
                  <span>${oppHp()} HP còn lại</span>
                </div>
              </div>
            </div>

            <div class="arena-result__reward">
              <span class="xp-pill"><i data-lucide="sparkles"></i>+${outcome?.reward?.xp || 0} XP Đấu Trường</span>
              ${dropHtml}
            </div>

            <div class="arena-result__actions">
              <button type="button" class="btn btn--orange btn--lg" id="arena-rematch">
                <i data-lucide="rotate-ccw"></i>${isOnline ? 'Ghép trận mới' : 'Đấu lại với Bot này'}
              </button>
              <button type="button" class="btn btn--ghost btn--lg" id="arena-back-lobby">
                <i data-lucide="arrow-left"></i>Về Sảnh Đấu Trường
              </button>
            </div>
          </div>
        </section>`;
    }

    function render() {
      if (destroyed) return;
      document.title = 'Đấu Trường PvP — ThreeStick Education';
      if (screen === 'waiting') root.innerHTML = renderWaiting();
      else if (screen === 'battle') root.innerHTML = renderBattle();
      else if (screen === 'result') root.innerHTML = renderResult();
      else root.innerHTML = renderLobby();
      renderIcons();
    }

    /* ---------------- Event listeners ---------------- */

    root.addEventListener('change', (e) => {
      if (e.target.id === 'arena-topic') selTopic = e.target.value;
      else if (e.target.id === 'arena-qcount') selCount = Number(e.target.value) || 10;
      else if (e.target.id === 'arena-public') selPublic = e.target.checked;
    });

    root.addEventListener('input', (e) => {
      if (e.target.id === 'arena-join-code') {
        joinInput = e.target.value.toUpperCase();
      }
    });

    root.addEventListener('submit', (e) => {
      if (e.target.id === 'arena-join-form') {
        e.preventDefault();
        doJoinRoom(joinInput);
      }
    });

    root.addEventListener('click', async (e) => {
      if (e.target.closest('#arena-quick-match')) { doQuickMatch(); return; }
      if (e.target.closest('#arena-create-room')) {
        doCreateRoom({ topicId: selTopic, questionCount: selCount, isPublic: selPublic });
        return;
      }
      if (e.target.closest('#arena-refresh-rooms')) { refreshRooms(false); return; }

      const joinRoomBtn = e.target.closest('[data-join-code]');
      if (joinRoomBtn) { doJoinRoom(joinRoomBtn.dataset.joinCode); return; }

      const botFilterBtn = e.target.closest('[data-bot-filter]');
      if (botFilterBtn) { botFilter = botFilterBtn.dataset.botFilter; render(); return; }

      const botBtn = e.target.closest('[data-start-bot]');
      if (botBtn) { startBotBattle(botBtn.dataset.startBot); return; }

      if (e.target.closest('#arena-copy-code') && matchRow?.code) {
        try {
          await navigator.clipboard.writeText(matchRow.code);
          toast(`Đã sao chép mã phòng: ${matchRow.code}`, 'success');
        } catch (err) { toast(`Mã phòng: ${matchRow.code}`, 'default'); }
        return;
      }

      if (e.target.closest('#arena-copy-link') && matchRow?.code) {
        const url = `${window.location.origin}${window.location.pathname}#/arena/${matchRow.code}`;
        try {
          await navigator.clipboard.writeText(url);
          toast('Đã sao chép link mời bạn bè!', 'success');
        } catch (err) { toast(url, 'default'); }
        return;
      }

      if (e.target.closest('#arena-cancel-room')) {
        const id = matchRow?.id;
        stopRealtime();
        if (id) A.cancelRoom(id).catch(() => {});
        matchRow = null;
        screen = 'lobby';
        render();
        refreshRooms(true);
        return;
      }

      if (e.target.closest('[data-action="arena-speak"]')) {
        const q = questions[qIndex];
        if (q?.card?.word) FC.speech?.speak?.(q.card.word, e.target.closest('[data-action="arena-speak"]'));
        return;
      }

      const optBtn = e.target.closest('[data-arena-opt]');
      if (optBtn) {
        handleAnswer(Number(optBtn.dataset.arenaOpt));
        return;
      }

      if (e.target.closest('#arena-rematch')) {
        if (!isOnline && currentBot) startBotBattle(currentBot.id);
        else doQuickMatch();
        return;
      }

      if (e.target.closest('#arena-force-finish')) {
        resolveMatchOutcome();
        return;
      }

      if (e.target.closest('#arena-back-lobby')) {
        if (screen === 'battle' && isOnline && matchRow && !myFinished) {
          A.submitProgress(matchRow.id, role, {
            score: myScore,
            correct: myCorrect,
            combo: myCombo,
            index: questions.length,
            dmgDealt: myDmgDealt,
            finished: true,
          }).catch(() => {});
        }
        stopRealtime();
        clearMatchTimers();
        matchRow = null;
        currentBot = null;
        screen = 'lobby';
        render();
        refreshRooms(true);
      }
    });

    function onKeyDown(e) {
      if (screen !== 'battle' || myFinished) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key >= '1' && e.key <= '4') {
        e.preventDefault();
        handleAnswer(Number(e.key) - 1);
      } else if (e.key === 's' || e.key === 'S') {
        const q = questions[qIndex];
        if (q?.card?.word) FC.speech?.speak?.(q.card.word);
      }
    }

    function onPageHide() {
      if (screen === 'waiting' && matchRow?.id) {
        A.cancelRoom(matchRow.id).catch(() => {});
      }
    }

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('pagehide', onPageHide);

    render();
    refreshRooms(true);
    if (joinInput && FC.cloud?.isAuthenticated?.()) {
      doJoinRoom(joinInput);
    }

    return {
      destroy() {
        destroyed = true;
        document.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('pagehide', onPageHide);
        if (screen === 'battle' && isOnline && matchRow && !myFinished) {
          A.submitProgress(matchRow.id, role, {
            score: myScore,
            correct: myCorrect,
            combo: myCombo,
            index: questions.length,
            dmgDealt: myDmgDealt,
            finished: true,
          }).catch(() => {});
        }
        clearMatchTimers();
        stopRealtime();
        if (screen === 'waiting' && matchRow?.id) {
          A.cancelRoom(matchRow.id).catch(() => {});
        }
        FC.speech?.stop?.();
        document.title = 'ThreeStick Education — Học từ vựng tiếng Anh phong cách Minecraft';
      },
    };
  }

  FC.views = FC.views || {};
  FC.views.arena = { mount };
})(window.FC);
