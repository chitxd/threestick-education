/* ==========================================================================
   views/deckList.js — Quản lý Bộ từ vựng (Search, Filter, Sort & CRUD)
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, renderIcons, toast } = FC.utils;

  const FILTERS = [
    { id: 'all', label: 'Tất cả' },
    { id: 'due', label: 'Cần ôn tập' },
    { id: 'incomplete', label: 'Đang học' },
    { id: 'completed', label: 'Hoàn thành' },
  ];

  function deckCard(deck) {
    const s = FC.store.deckStats(deck);
    return `
      <article class="deck-card" style="--deck-color:${esc(deck.color)}" data-deck-id="${deck.id}">
        <div class="deck-card__top">
          <div class="deck-card__icon"><i data-lucide="${esc(deck.icon || 'layers')}"></i></div>
          <div class="deck-card__actions">
            <button type="button" class="icon-btn icon-btn--sm" data-action="edit" aria-label="Sửa bộ thẻ ${esc(deck.name)}"><i data-lucide="pencil"></i></button>
            <button type="button" class="icon-btn icon-btn--sm icon-btn--danger" data-action="delete" aria-label="Xoá bộ thẻ ${esc(deck.name)}"><i data-lucide="trash-2"></i></button>
          </div>
        </div>
        <h3 class="deck-card__title"><a class="deck-card__link" href="#/deck/${deck.id}">${esc(deck.name)}</a></h3>
        <p class="deck-card__desc">${esc(deck.description) || 'Chưa có mô tả cho bộ từ vựng này.'}</p>

        <div class="deck-card__stats">
          <span class="pill-mini"><strong>${s.total}</strong> thẻ</span>
          <span class="pill-mini pill-mini--success"><strong>${s.mastered}</strong> thuộc</span>
          <span class="pill-mini pill-mini--warning"><strong>${s.needReview}</strong> cần ôn</span>
        </div>

        <div class="progress"><div class="progress__bar" style="width:${s.percent}%"></div></div>
        <div class="deck-card__progress-label"><span>Đã thuộc ${s.mastered}/${s.total}</span><strong>${s.percent}%</strong></div>

        <div class="deck-card__footer">
          <a class="btn btn--primary btn--sm" href="#/study/${deck.id}" ${s.total ? '' : 'aria-disabled="true"'}><i data-lucide="play"></i>Tiếp tục học</a>
          <a class="btn btn--ghost btn--sm" href="#/quiz/${deck.id}" ${s.total >= 4 ? '' : 'aria-disabled="true"'}><i data-lucide="target"></i>Quiz</a>
        </div>
      </article>`;
  }

  function mount(root) {
    let query = '';
    let filter = 'all';
    let sortBy = 'newest';

    function filteredDecks() {
      const q = query.trim().toLowerCase();
      const list = FC.store.getDecks().filter((d) => {
        const s = FC.store.deckStats(d);
        const matchQuery = !q || d.name.toLowerCase().includes(q) || (d.description || '').toLowerCase().includes(q);
        if (!matchQuery) return false;
        if (filter === 'due') return s.needReview > 0;
        if (filter === 'incomplete') return s.total > 0 && s.percent < 100;
        if (filter === 'completed') return s.total > 0 && s.percent === 100;
        return true;
      });

      return list.sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name, 'vi');
        if (sortBy === 'cards') return b.cards.length - a.cards.length;
        if (sortBy === 'progress') return FC.store.deckStats(b).percent - FC.store.deckStats(a).percent;
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
    }

    function renderGrid() {
      const grid = root.querySelector('#decks-grid');
      if (!grid) return;
      const all = FC.store.getDecks();
      const decks = filteredDecks();

      if (decks.length) {
        grid.innerHTML = decks.map(deckCard).join('');
      } else if (!all.length) {
        grid.innerHTML = FC.ui.emptyState({
          icon: 'library',
          title: 'Chưa có bộ từ vựng nào',
          text: 'Tạo bộ thẻ đầu tiên (VD: IELTS, Giao tiếp, Du lịch) rồi thêm từ vựng để bắt đầu học.',
          actions: '<button type="button" class="btn btn--primary" data-action="new"><i data-lucide="plus"></i>Tạo bộ thẻ</button>',
        });
      } else {
        grid.innerHTML = FC.ui.emptyState({
          icon: 'search-x',
          title: 'Không tìm thấy bộ thẻ phù hợp',
          text: 'Hãy thử từ khoá khác hoặc đổi bộ lọc.',
        });
      }
      renderIcons();
    }

    function render() {
      const decks = FC.store.getDecks();
      const totalDecks = decks.length;
      const totalWords = decks.reduce((sum, d) => sum + d.cards.length, 0);
      document.title = 'Bộ từ vựng — ThreeStick Education';

      root.innerHTML = `
        <section class="page">
          <header class="page-head">
            <div>
              <span class="eyebrow">THƯ VIỆN TỪ VỰNG</span>
              <h1 class="page-title">Bộ từ vựng của bạn <span class="muted-count">(${totalDecks} bộ · ${totalWords.toLocaleString('vi-VN')} từ)</span></h1>
              <p class="page-subtitle">Tạo, sắp xếp và quản lý các bộ flashcard theo chủ đề bạn muốn chinh phục.</p>
            </div>
            <div class="page-head__actions">
              <a href="#/studio" class="btn btn--secondary btn--lg">
                <i data-lucide="plus-square"></i>Kho 25 chủ đề & Thêm từ
              </a>
              <button type="button" class="btn btn--primary btn--lg" data-action="new">
                <i data-lucide="plus"></i>Tạo bộ thẻ mới
              </button>
            </div>
          </header>

          <div class="toolbar">
            <div class="search">
              <i data-lucide="search"></i>
              <input class="input" id="deck-search" type="search" placeholder="Tìm theo tên hoặc mô tả bộ thẻ…" value="${esc(query)}" autocomplete="off" />
            </div>

            <div class="chips" role="tablist" aria-label="Lọc bộ thẻ">
              ${FILTERS.map(
                (f) => `<button type="button" class="chip ${f.id === filter ? 'is-active' : ''}" data-filter="${f.id}">${f.label}</button>`
              ).join('')}
            </div>

            <select class="input sort-select" id="deck-sort" aria-label="Sắp xếp bộ thẻ">
              <option value="newest" ${sortBy === 'newest' ? 'selected' : ''}>Mới nhất</option>
              <option value="name" ${sortBy === 'name' ? 'selected' : ''}>Tên A → Z</option>
              <option value="cards" ${sortBy === 'cards' ? 'selected' : ''}>Nhiều thẻ nhất</option>
              <option value="progress" ${sortBy === 'progress' ? 'selected' : ''}>Tiến độ cao nhất</option>
            </select>
          </div>

          <div class="deck-grid" id="decks-grid"></div>
        </section>`;
      renderGrid();
    }

    root.addEventListener('input', (e) => {
      if (e.target.id === 'deck-search') {
        query = e.target.value;
        renderGrid();
      }
    });

    root.addEventListener('change', (e) => {
      if (e.target.id === 'deck-sort') {
        sortBy = e.target.value;
        renderGrid();
      }
    });

    root.addEventListener('click', async (e) => {
      const filterBtn = e.target.closest('[data-filter]');
      if (filterBtn) {
        filter = filterBtn.dataset.filter;
        root.querySelectorAll('[data-filter]').forEach((b) => b.classList.toggle('is-active', b === filterBtn));
        renderGrid();
        return;
      }

      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;
      const action = actionEl.dataset.action;
      const deckId = actionEl.closest('[data-deck-id]')?.dataset.deckId;

      if (action === 'new') {
        FC.forms.openDeckForm(null, render);
      } else if (action === 'edit') {
        FC.forms.openDeckForm(FC.store.getDeck(deckId), render);
      } else if (action === 'delete') {
        const deck = FC.store.getDeck(deckId);
        const ok = await FC.modal.confirm({
          title: 'Xoá bộ thẻ?',
          message: `Bộ thẻ "${deck.name}" cùng ${deck.cards.length} thẻ và toàn bộ tiến độ sẽ bị xoá vĩnh viễn.`,
          confirmText: 'Xoá bộ thẻ',
          danger: true,
        });
        if (ok) {
          FC.store.deleteDeck(deckId);
          toast('Đã xoá bộ thẻ', 'success');
          render();
        }
      }
    });

    render();
    return {
      destroy() {
        document.title = 'ThreeStick Education — Học từ vựng tiếng Anh phong cách Minecraft';
      },
    };
  }

  FC.views = FC.views || {};
  FC.views.deckList = { mount };
})(window.FC);
