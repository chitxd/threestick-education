/* ==========================================================================
   views/quiz.js — Chế độ ôn tập trắc nghiệm 4 đáp án
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, shuffle, renderIcons } = FC.utils;

  function mount(root, deckId) {
    let direction = 'en-vi'; // 'en-vi' | 'vi-en'
    let questions = [];
    let index = 0;
    let score = 0;
    let answered = null; // index đáp án người dùng đã chọn
    let wrongCards = [];
    let finished = false;
    let quizChestReward = null;

    const getDeck = () => FC.store.getDeck(deckId);

    function buildQuestions() {
      const deck = getDeck();
      if (!deck || deck.cards.length < 4) {
        questions = [];
        return;
      }

      const pool = shuffle(deck.cards);
      questions = pool.map((card) => {
        const correctLabel = direction === 'en-vi' ? card.meaning : card.word;
        const others = shuffle(deck.cards.filter((c) => c.id !== card.id));

        const seenLabels = new Set([correctLabel.toLowerCase()]);
        const distractors = [];

        for (const c of others) {
          const lbl = direction === 'en-vi' ? c.meaning : c.word;
          if (!seenLabels.has(lbl.toLowerCase())) {
            seenLabels.add(lbl.toLowerCase());
            distractors.push({ cardId: c.id, label: lbl, isCorrect: false });
            if (distractors.length === 3) break;
          }
        }
        // Dự phòng nếu có nhiều từ trùng nghĩa trong bộ
        if (distractors.length < 3) {
          for (const c of others) {
            if (!distractors.some((d) => d.cardId === c.id)) {
              distractors.push({
                cardId: c.id,
                label: direction === 'en-vi' ? c.meaning : c.word,
                isCorrect: false,
              });
              if (distractors.length === 3) break;
            }
          }
        }

        const options = shuffle([
          { cardId: card.id, label: correctLabel, isCorrect: true },
          ...distractors,
        ]);

        return { card, options };
      });

      index = 0;
      score = 0;
      answered = null;
      wrongCards = [];
      finished = false;
      quizChestReward = null;
    }

    function choose(optIndex) {
      if (finished || answered !== null) return;
      const q = questions[index];
      if (!q || optIndex < 0 || optIndex >= q.options.length) return;

      answered = optIndex;
      const optBtn = root.querySelector(`[data-opt="${optIndex}"]`);
      const picked = q.options[optIndex];
      if (picked.isCorrect) {
        score += 1;
        FC.adventureSfx?.play?.quizCorrect?.();
        FC.fx?.burstFromEl?.(optBtn, 'xp', 14);
        FC.fx?.floatTextFromEl?.(optBtn, '+10 XP', 'xp');
      } else {
        wrongCards.push(q.card);
      }
      FC.store.recordStudy();
      render();
    }

    function next() {
      if (answered === null || finished) return;
      FC.speech.stop();
      if (index + 1 >= questions.length) {
        finished = true;
        FC.quests?.track?.('quizCorrect', score, { persist: false });
        if (questions.length > 0 && score === questions.length) FC.quests?.track?.('perfectQuiz', 1, { persist: false });
        FC.quests?.track?.('quiz', 1);
        if (!quizChestReward && FC.rewards?.awardForQuiz) {
          quizChestReward = FC.rewards.awardForQuiz(score, questions.length);
        }
        if (questions.length > 0 && score / questions.length >= 0.8) {
          FC.adventureSfx?.play?.victory?.();
          FC.fx?.celebrate?.();
        }
      } else {
        index += 1;
        answered = null;
      }
      render();
    }

    function toggleDirection() {
      FC.speech.stop();
      direction = direction === 'en-vi' ? 'vi-en' : 'en-vi';
      buildQuestions();
      render();
    }

    function summaryMessage(percent) {
      if (percent === 100) return 'Xuất sắc! Bạn trả lời đúng tuyệt đối.';
      if (percent >= 80) return 'Rất tốt! Bạn nắm vững phần lớn từ vựng.';
      if (percent >= 50) return 'Khá ổn! Ôn lại vài từ sai nữa là chắc.';
      return 'Cố lên! Hãy lật flashcard ôn lại thêm nhé.';
    }

    function renderFinish(deck) {
      const total = questions.length;
      const percent = total ? Math.round((score / total) * 100) : 0;

      root.innerHTML = `
        <section class="study">
          <div class="study__bar">
            <a href="#/deck/${deck.id}" class="icon-btn" aria-label="Quay lại bộ thẻ"><i data-lucide="arrow-left"></i></a>
            <div class="study__progress">
              <div class="study__progress-head">
                <span class="study__deck">Quiz: ${esc(deck.name)}</span>
                <span class="study__count">Kết quả</span>
              </div>
              <div class="progress progress--success"><div class="progress__bar" style="width:100%"></div></div>
            </div>
          </div>

          <div class="finish">
            <div class="score-ring" style="--p:${percent}">
              <span>${percent}%</span>
            </div>
            <h2>${summaryMessage(percent)}</h2>
            <p>Bạn trả lời đúng <strong>${score} / ${total}</strong> câu hỏi · Nhận được <strong>+${total * 10} XP</strong>.</p>

            ${quizChestReward && FC.rewards ? FC.rewards.renderDropBanner(quizChestReward) : ''}

            ${wrongCards.length ? `
              <div class="review-list">
                <h3>Các từ cần ôn lại (${wrongCards.length})</h3>
                <ul>
                  ${wrongCards.map((c) => `
                    <li>
                      <button type="button" class="speak-btn" data-speak="${esc(c.word)}" aria-label="Nghe ${esc(c.word)}">
                        <i data-lucide="volume-2"></i>
                      </button>
                      <strong>${esc(c.word)}</strong>
                      <span>${esc(c.meaning)}</span>
                    </li>`).join('')}
                </ul>
              </div>` : ''}

            <div class="finish__actions">
              <button type="button" class="btn btn--primary" data-action="restart"><i data-lucide="rotate-cw"></i>Làm lại Quiz</button>
              <a class="btn btn--secondary" href="#/study/${deck.id}"><i data-lucide="play"></i>Học Flashcard</a>
              <a class="btn btn--ghost" href="#/deck/${deck.id}"><i data-lucide="arrow-left"></i>Về bộ thẻ</a>
            </div>
          </div>
        </section>`;
      renderIcons();
    }

    function render() {
      const deck = getDeck();
      if (!deck) {
        root.innerHTML = FC.ui.notFound();
        renderIcons();
        return;
      }

      document.title = `Quiz: ${deck.name} — ThreeStick Education`;

      if (deck.cards.length < 4) {
        root.innerHTML = `
          <section class="page">
            <a href="#/deck/${deck.id}" class="back-link"><i data-lucide="arrow-left"></i>${esc(deck.name)}</a>
            ${FC.ui.emptyState({
              icon: 'target',
              title: 'Chưa đủ thẻ để làm Quiz',
              text: `Chế độ trắc nghiệm cần tối thiểu 4 thẻ. Hiện bộ thẻ này có ${deck.cards.length} thẻ.`,
              actions: `<a class="btn btn--primary" href="#/deck/${deck.id}"><i data-lucide="plus"></i>Quay lại thêm thẻ</a>`,
            })}
          </section>`;
        renderIcons();
        return;
      }

      if (finished) {
        renderFinish(deck);
        return;
      }

      const q = questions[index];
      const total = questions.length;
      const pct = Math.round(((index + 1) / total) * 100);
      const isEnVi = direction === 'en-vi';
      const sfxOn = FC.adventureProgress ? FC.adventureProgress.isSoundEnabled() : true;
      const promptText = isEnVi ? q.card.word : q.card.meaning;
      const pickedOpt = answered !== null ? q.options[answered] : null;

      root.innerHTML = `
        <section class="study" style="--deck-color:${esc(deck.color)}">
          <div class="study__bar">
            <a href="#/deck/${deck.id}" class="icon-btn" aria-label="Quay lại bộ thẻ"><i data-lucide="arrow-left"></i></a>
            <div class="study__progress">
              <div class="study__progress-head">
                <span class="study__deck">${esc(deck.name)}</span>
                <span class="study__count">Câu ${index + 1} / ${total}</span>
              </div>
              <div class="progress"><div class="progress__bar" style="width:${pct}%"></div></div>
            </div>
            <button type="button" class="chip-btn" data-action="direction" title="Đổi chiều câu hỏi">
              <i data-lucide="arrow-right-left"></i>
              <span>${isEnVi ? 'Anh → Việt' : 'Việt → Anh'}</span>
            </button>
            <button type="button" class="icon-btn" data-action="toggle-sfx" title="${sfxOn ? 'Tắt âm thanh hiệu ứng' : 'Bật âm thanh hiệu ứng'}" aria-label="Bật tắt âm thanh hiệu ứng">
              <i data-lucide="${sfxOn ? 'volume-2' : 'volume-x'}"></i>
            </button>
            <div class="score-pill" title="Số câu đúng">
              <i data-lucide="check"></i>
              <span>${score}</span>
            </div>
          </div>

          <div class="quiz__card">
            <span class="quiz__type">
              <i data-lucide="target"></i>
              ${isEnVi ? 'Chọn nghĩa tiếng Việt đúng' : 'Chọn từ tiếng Anh tương ứng'}
            </span>
            <h2 class="quiz__prompt">${esc(promptText)}</h2>
            ${isEnVi ? `
              <div class="quiz__meta">
                ${q.card.ipa ? `<span class="ipa">${esc(q.card.ipa)}</span>` : ''}
                ${q.card.pos ? `<span class="pos-badge">${esc(q.card.pos)}</span>` : ''}
                <button type="button" class="speak-btn" data-speak="${esc(q.card.word)}" aria-label="Nghe phát âm">
                  <i data-lucide="volume-2"></i>
                </button>
              </div>` : ''}
          </div>

          <div class="quiz__options">
            ${q.options.map((opt, i) => {
              let cls = 'option';
              let markIcon = 'circle-check';
              if (answered !== null) {
                if (opt.isCorrect) {
                  cls += ' is-correct';
                  markIcon = 'circle-check';
                } else if (i === answered) {
                  cls += ' is-wrong';
                  markIcon = 'circle-x';
                } else {
                  cls += ' is-dim';
                }
              }
              return `
                <button type="button" class="${cls}" data-opt="${i}" ${answered !== null ? 'disabled' : ''}>
                  <kbd>${i + 1}</kbd>
                  <span>${esc(opt.label)}</span>
                  <span class="option__mark"><i data-lucide="${markIcon}"></i></span>
                </button>`;
            }).join('')}
          </div>

          <div class="quiz__footer">
            ${answered !== null ? `
              <div class="feedback ${pickedOpt.isCorrect ? 'feedback--correct' : 'feedback--wrong'}">
                <i data-lucide="${pickedOpt.isCorrect ? 'circle-check' : 'circle-x'}"></i>
                <div>
                  ${pickedOpt.isCorrect ? 'Chính xác!' : 'Chưa đúng rồi!'}
                  <small>${esc(q.card.word)} — ${esc(q.card.meaning)}</small>
                </div>
              </div>
              <button type="button" class="btn btn--primary" data-action="next">
                ${index + 1 >= total ? 'Xem kết quả' : 'Câu tiếp theo'}
                <i data-lucide="arrow-right"></i>
              </button>` : `
              <span class="hint">Chọn 1 đáp án hoặc nhấn phím <kbd>1</kbd>–<kbd>4</kbd></span>`}
          </div>
        </section>`;
      renderIcons();
    }

    root.addEventListener('click', (e) => {
      const speakEl = e.target.closest('[data-speak]');
      if (speakEl) {
        FC.speech.speak(speakEl.dataset.speak, speakEl);
        return;
      }

      const optEl = e.target.closest('[data-opt]');
      if (optEl) {
        choose(Number(optEl.dataset.opt));
        return;
      }

      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;
      switch (actionEl.dataset.action) {
        case 'next':
          next();
          break;
        case 'direction':
          toggleDirection();
          break;
        case 'toggle-sfx': {
          const nextOn = !(FC.adventureProgress ? FC.adventureProgress.isSoundEnabled() : true);
          FC.adventureProgress?.setSoundEnabled?.(nextOn);
          if (nextOn) FC.adventureSfx?.play?.quizCorrect?.();
          render();
          break;
        }
        case 'restart':
          buildQuestions();
          render();
          break;
        default:
          break;
      }
    });

    buildQuestions();
    render();

    return {
      onKey(e) {
        if (finished) {
          if (e.key === 'Enter') {
            e.preventDefault();
            buildQuestions();
            render();
          }
          return;
        }
        if (answered === null && ['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault();
          choose(Number(e.key) - 1);
        } else if (answered !== null && (e.key === 'Enter' || e.code === 'Space' || e.key === ' ' || e.key === 'ArrowRight')) {
          e.preventDefault();
          next();
        } else if (e.key === 's' || e.key === 'S') {
          const q = questions[index];
          if (q && (direction === 'en-vi' || answered !== null)) {
            e.preventDefault();
            const btn = root.querySelector('.quiz__card [data-speak]');
            FC.speech.speak(q.card.word, btn);
          }
        }
      },
      destroy() {
        FC.speech.stop();
        document.title = 'ThreeStick Education — Học từ vựng tiếng Anh phong cách Minecraft';
      },
    };
  }

  FC.views = FC.views || {};
  FC.views.quiz = { mount };
})(window.FC);
