/* ==========================================================================
   views/study.js — Màn hình học Flashcard (lật 3D, phát âm, SRS)
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, shuffle, highlight, renderIcons, toast } = FC.utils;
  const MAX_REQUEUE_PER_CARD = 3;

  function mount(root, deckId) {
    let queue = [];
    let index = 0;
    let flipped = false;
    let finished = false;
    let freePractice = false;
    let enterDir = '';
    let isRating = false;
    let requeueCounts = {};
    let sessionStats = { 1: 0, 2: 0, 3: 0 };
    let sessionChestReward = null;
    let sessionTracked = false;
    let swipeStart = null;

    const getDeck = () => FC.store.getDeck(deckId);

    function buildSession() {
      const deck = getDeck();
      if (!deck) return;
      const now = Date.now();
      const due = [];
      const learning = [];
      const fresh = [];

      deck.cards.forEach((c) => {
        if (FC.srs.isDue(c.srs, now)) due.push(c);
        else if (c.srs.status === 'learning') learning.push(c);
        else if (c.srs.status === 'new') fresh.push(c);
      });

      const ordered = [...shuffle(due), ...shuffle(learning), ...shuffle(fresh)];
      if (ordered.length) {
        freePractice = false;
        queue = ordered.map((c) => c.id);
      } else {
        freePractice = deck.cards.length > 0;
        queue = shuffle(deck.cards).map((c) => c.id);
      }

      index = 0;
      flipped = false;
      finished = false;
      enterDir = '';
      requeueCounts = {};
      sessionStats = { 1: 0, 2: 0, 3: 0 };
      sessionChestReward = null;
      sessionTracked = false;
    }

    function currentCard() {
      while (index < queue.length) {
        const card = FC.store.findCard(deckId, queue[index]);
        if (card) return card;
        queue.splice(index, 1);
      }
      return null;
    }

    function flip() {
      if (finished) return;
      const cardEl = root.querySelector('.flashcard');
      if (!cardEl) return;
      flipped = !flipped;
      cardEl.classList.toggle('is-flipped', flipped);
      cardEl.setAttribute('aria-pressed', String(flipped));
    }

    function go(delta) {
      if (finished || isRating) return;
      const nextIndex = index + delta;
      if (nextIndex < 0 || nextIndex >= queue.length) return;
      FC.speech.stop();
      index = nextIndex;
      flipped = false;
      enterDir = delta > 0 ? 'enter-next' : 'enter-prev';
      render();
    }

    function shuffleRemaining() {
      if (finished || index >= queue.length - 1) return;
      const head = queue.slice(0, index);
      const tail = shuffle(queue.slice(index));
      queue = head.concat(tail);
      flipped = false;
      enterDir = 'enter-next';
      FC.speech.stop();
      toast('Đã xáo trộn các thẻ còn lại', 'success');
      render();
    }

    function rate(rating) {
      if (finished || isRating) return;
      const card = currentCard();
      if (!card) return;

      isRating = true;
      FC.store.rateCard(deckId, card.id, rating);
      sessionStats[rating] += 1;

      if (rating === 1) {
        const count = (requeueCounts[card.id] || 0) + 1;
        requeueCounts[card.id] = count;
        if (count <= MAX_REQUEUE_PER_CARD) {
          const insertAt = Math.min(index + 3, queue.length);
          queue.splice(insertAt, 0, card.id);
          toast('Sẽ hiện lại sớm trong phiên này');
        }
      }

      const btn = root.querySelector(`[data-rate="${rating}"]`);
      if (btn) btn.classList.add('is-pressed');
      if (rating === 3) {
        FC.adventureSfx?.play?.quizCorrect?.();
        FC.fx?.burstFromEl?.(btn, 'xp', 14);
        FC.fx?.floatTextFromEl?.(btn, 'Đã thuộc! +XP', 'xp');
      } else if (rating === 2) {
        FC.adventureSfx?.play?.click?.();
        FC.fx?.burstFromEl?.(btn, 'gold', 8);
      }

      setTimeout(() => {
        isRating = false;
        FC.speech.stop();
        flipped = false;
        index += 1;
        if (index >= queue.length) {
          finished = true;
          enterDir = '';
          if (!sessionTracked) {
            sessionTracked = true;
            FC.quests?.track?.('studySession', 1);
          }
          if (!sessionChestReward && FC.rewards?.awardForStudy) {
            const totalReviewed = sessionStats[1] + sessionStats[2] + sessionStats[3];
            sessionChestReward = FC.rewards.awardForStudy(totalReviewed);
          }
          FC.adventureSfx?.play?.victory?.();
          FC.fx?.celebrate?.();
        } else {
          enterDir = 'enter-next';
        }
        render();
      }, 140);
    }

    function speakCurrent(preferExample = false) {
      const card = currentCard();
      if (!card) return;
      if (preferExample && flipped && card.example) {
        const btn = root.querySelector('[data-action="speak-example"]');
        FC.speech.speak(card.example, btn);
      } else {
        const btn = root.querySelector('[data-action="speak-word"]');
        FC.speech.speak(card.word, btn);
      }
    }

    function renderFinish(deck) {
      const reviewed = sessionStats[1] + sessionStats[2] + sessionStats[3];
      root.innerHTML = `
        <section class="study">
          <div class="study__bar">
            <a href="#/deck/${deck.id}" class="icon-btn" aria-label="Quay lại bộ thẻ"><i data-lucide="arrow-left"></i></a>
            <div class="study__progress">
              <div class="study__progress-head">
                <span class="study__deck">${esc(deck.name)}</span>
                <span class="study__count">Hoàn thành</span>
              </div>
              <div class="progress progress--success"><div class="progress__bar" style="width:100%"></div></div>
            </div>
          </div>

          <div class="finish">
            <div class="finish__icon"><i data-lucide="trophy"></i></div>
            <h2>Tuyệt vời! Bạn đã xong phiên học</h2>
            <p>Bạn vừa ôn <strong>${reviewed}</strong> lượt thẻ (+${reviewed * 10} XP) trong bộ <strong>${esc(deck.name)}</strong>.</p>

            <div class="finish__stats">
              <div class="finish__stat" style="--tone:var(--danger);--tone-soft:var(--danger-soft)">
                <strong>${sessionStats[1]}</strong>
                <span>Chưa nhớ</span>
              </div>
              <div class="finish__stat" style="--tone:var(--warning);--tone-soft:var(--warning-soft)">
                <strong>${sessionStats[2]}</strong>
                <span>Mang máng</span>
              </div>
              <div class="finish__stat" style="--tone:var(--success);--tone-soft:var(--success-soft)">
                <strong>${sessionStats[3]}</strong>
                <span>Đã thuộc</span>
              </div>
            </div>

            ${sessionChestReward && FC.rewards ? FC.rewards.renderDropBanner(sessionChestReward) : ''}

            <div class="finish__actions">
              <button type="button" class="btn btn--primary" data-action="restart"><i data-lucide="rotate-cw"></i>Học lại</button>
              ${deck.cards.length >= 4 ? `<a class="btn btn--secondary" href="#/quiz/${deck.id}"><i data-lucide="target"></i>Làm Quiz</a>` : ''}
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

      document.title = `Học: ${deck.name} — ThreeStick Education`;

      if (!deck.cards.length) {
        root.innerHTML = `
          <section class="page">
            <a href="#/deck/${deck.id}" class="back-link"><i data-lucide="arrow-left"></i>${esc(deck.name)}</a>
            ${FC.ui.emptyState({
              icon: 'square-stack',
              title: 'Bộ thẻ chưa có từ vựng',
              text: 'Hãy thêm ít nhất 1 thẻ từ vựng vào bộ thẻ này trước khi bắt đầu học.',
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

      const card = currentCard();
      if (!card) {
        finished = true;
        renderFinish(deck);
        return;
      }

      const total = queue.length;
      const pct = Math.round(((index + 1) / total) * 100);
      const wrapClass = enterDir ? `flashcard-wrap ${enterDir}` : 'flashcard-wrap';
      enterDir = '';

      root.innerHTML = `
        <section class="study" style="--deck-color:${esc(deck.color)}">
          <div class="study__bar">
            <a href="#/deck/${deck.id}" class="icon-btn" aria-label="Quay lại bộ thẻ"><i data-lucide="arrow-left"></i></a>
            <div class="study__progress">
              <div class="study__progress-head">
                <span class="study__deck">${esc(deck.name)}</span>
                <span class="study__count">${index + 1} / ${total} · Còn ${total - index - 1} thẻ</span>
              </div>
              <div class="progress"><div class="progress__bar" style="width:${pct}%"></div></div>
            </div>
            <button type="button" class="icon-btn" data-action="shuffle" title="Xáo trộn thẻ còn lại" ${total - index <= 1 ? 'disabled' : ''}>
              <i data-lucide="shuffle"></i>
            </button>
          </div>

          ${freePractice ? `
            <div class="notice">
              <i data-lucide="sparkles"></i>
              <span>Tất cả thẻ đều đã thuộc hoặc chưa đến hạn — đang bật <strong>chế độ ôn tự do</strong>.</span>
            </div>` : ''}

          <div class="study__stage">
            <div class="${wrapClass}">
              <div class="flashcard ${flipped ? 'is-flipped' : ''}" role="button" tabindex="0" aria-pressed="${flipped}" aria-label="Thẻ ghi nhớ, nhấn để lật">
                <div class="flashcard__face flashcard__face--front">
                  <div class="flashcard__top">
                    <div style="display:flex;align-items:center;gap:8px">
                      <span class="flashcard__label">Mặt trước</span>
                      ${card.pos ? `<span class="pos-badge">${esc(card.pos)}</span>` : ''}
                    </div>
                    <span class="status status--${card.srs.status}">${FC.srs.STATUS_LABEL[card.srs.status]}</span>
                  </div>
                  <div class="flashcard__center">
                    <h2 class="flashcard__word">${esc(card.word)}</h2>
                    ${card.ipa ? `<p class="flashcard__ipa">${esc(card.ipa)}</p>` : ''}
                    <button type="button" class="speak-btn speak-btn--lg" data-action="speak-word" aria-label="Nghe phát âm ${esc(card.word)}">
                      <i data-lucide="volume-2"></i>
                    </button>
                  </div>
                  <div class="flashcard__hint">
                    <i data-lucide="rotate-cw"></i>
                    <span>Bấm vào thẻ hoặc nhấn <kbd>Space</kbd> để xem nghĩa</span>
                  </div>
                </div>

                <div class="flashcard__face flashcard__face--back">
                  <div class="flashcard__top">
                    <span class="flashcard__label">${esc(card.word)}</span>
                    <span class="status status--${card.srs.status}">${FC.srs.STATUS_LABEL[card.srs.status]}</span>
                  </div>
                  <div class="flashcard__center">
                    <p class="flashcard__meaning">${esc(card.meaning)}</p>
                    ${card.ipa ? `<p class="flashcard__ipa">${esc(card.ipa)}</p>` : ''}
                    ${card.example ? `
                      <div class="example">
                        <div class="example__en">
                          <button type="button" class="speak-btn" data-action="speak-example" aria-label="Nghe câu ví dụ">
                            <i data-lucide="volume-2"></i>
                          </button>
                          <p>${highlight(card.example, card.word)}</p>
                        </div>
                        ${card.exampleVi ? `<p class="example__vi">${esc(card.exampleVi)}</p>` : ''}
                      </div>` : ''}
                  </div>
                  <div class="flashcard__hint">
                    <span>Đánh giá mức độ nhớ bên dưới (<kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="study__controls">
            <button type="button" class="nav-btn" data-action="prev" aria-label="Thẻ trước" ${index === 0 ? 'disabled' : ''}>
              <i data-lucide="chevron-left"></i>
            </button>

            <div class="rating">
              <button type="button" class="rate-btn rate-btn--again" data-rate="1">
                <kbd>1</kbd>
                <span class="rate-btn__title">Chưa nhớ</span>
                <span class="rate-btn__sub">Hiện lại sớm</span>
              </button>
              <button type="button" class="rate-btn rate-btn--hard" data-rate="2">
                <kbd>2</kbd>
                <span class="rate-btn__title">Nhớ mang máng</span>
                <span class="rate-btn__sub">${FC.srs.preview(card.srs, 2)}</span>
              </button>
              <button type="button" class="rate-btn rate-btn--good" data-rate="3">
                <kbd>3</kbd>
                <span class="rate-btn__title">Đã thuộc</span>
                <span class="rate-btn__sub">${FC.srs.preview(card.srs, 3)}</span>
              </button>
            </div>

            <button type="button" class="nav-btn" data-action="next" aria-label="Thẻ tiếp theo" ${index >= total - 1 ? 'disabled' : ''}>
              <i data-lucide="chevron-right"></i>
            </button>
          </div>

          <div class="kbd-hints">
            <span><kbd>Space</kbd> Lật thẻ</span>
            <span><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> Đánh giá</span>
            <span><kbd>←</kbd> <kbd>→</kbd> Chuyển thẻ</span>
            <span><kbd>S</kbd> Nghe phát âm</span>
          </div>
        </section>`;
      renderIcons();
    }

    root.addEventListener('click', (e) => {
      const speakBtn = e.target.closest('[data-action="speak-word"], [data-action="speak-example"]');
      if (speakBtn) {
        e.stopPropagation();
        const card = currentCard();
        if (!card) return;
        const text = speakBtn.dataset.action === 'speak-example' ? card.example : card.word;
        FC.speech.speak(text, speakBtn);
        return;
      }

      const rateBtn = e.target.closest('[data-rate]');
      if (rateBtn) {
        rate(Number(rateBtn.dataset.rate));
        return;
      }

      const actionEl = e.target.closest('[data-action]');
      if (actionEl) {
        switch (actionEl.dataset.action) {
          case 'prev':
            go(-1);
            break;
          case 'next':
            go(1);
            break;
          case 'shuffle':
            shuffleRemaining();
            break;
          case 'restart':
            buildSession();
            render();
            break;
          default:
            break;
        }
        return;
      }

      if (e.target.closest('.flashcard')) {
        flip();
      }
    });

    root.addEventListener('touchstart', (e) => {
      if (!e.target.closest('.study__stage') || e.touches.length !== 1) return;
      swipeStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });

    root.addEventListener('touchend', (e) => {
      if (!swipeStart || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - swipeStart.x;
      const dy = e.changedTouches[0].clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        go(dx < 0 ? 1 : -1);
      }
    }, { passive: true });

    buildSession();
    render();

    return {
      onKey(e) {
        if (finished) {
          if (e.key === 'Enter') {
            e.preventDefault();
            buildSession();
            render();
          }
          return;
        }
        if (e.code === 'Space' || e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          flip();
        } else if (e.key === '1' || e.key === '2' || e.key === '3') {
          e.preventDefault();
          rate(Number(e.key));
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          go(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          go(1);
        } else if (e.key === 's' || e.key === 'S') {
          e.preventDefault();
          speakCurrent(true);
        }
      },
      destroy() {
        FC.speech.stop();
        document.title = 'ThreeStick Education — Học từ vựng tiếng Anh phong cách Minecraft';
      },
    };
  }

  FC.views = FC.views || {};
  FC.views.study = { mount };
})(window.FC);
