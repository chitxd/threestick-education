/* ==========================================================================
   views/deckDetail.js — Chi tiết bộ thẻ & quản lý thẻ (CRUD)
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, renderIcons, toast, debounce, downloadText } = FC.utils;
  const PAGE_SIZE = 40;

  const FILTERS = [
    { id: 'all', label: 'Tất cả' },
    { id: 'new', label: 'Mới' },
    { id: 'learning', label: 'Đang học' },
    { id: 'mastered', label: 'Đã thuộc' },
  ];

  function summaryItem(label, value, tone) {
    return `<div class="summary-item summary-item--${tone}"><span>${label}</span><strong>${value}</strong></div>`;
  }

  function cardRow(card, i) {
    return `
      <li class="card-row" data-card-id="${card.id}" style="animation-delay:${Math.min(i, 12) * 0.025}s">
        <button type="button" class="speak-btn" data-action="speak" aria-label="Nghe phát âm ${esc(card.word)}"><i data-lucide="volume-2"></i></button>
        <div class="card-row__main">
          <div class="card-row__head">
            <strong class="card-row__word">${esc(card.word)}</strong>
            ${card.ipa ? `<span class="ipa">${esc(card.ipa)}</span>` : ''}
            ${card.pos ? `<span class="pos-badge">${esc(card.pos)}</span>` : ''}
          </div>
          <p class="card-row__meaning">${esc(card.meaning)}</p>
          ${card.example ? `<p class="card-row__example">${esc(card.example)}</p>` : ''}
        </div>
        <span class="status status--${card.srs.status}">${FC.srs.STATUS_LABEL[card.srs.status]}</span>
        <div class="card-row__actions">
          <button type="button" class="icon-btn icon-btn--sm" data-action="edit-card" aria-label="Sửa thẻ"><i data-lucide="pencil"></i></button>
          <button type="button" class="icon-btn icon-btn--sm icon-btn--danger" data-action="delete-card" aria-label="Xoá thẻ"><i data-lucide="trash-2"></i></button>
        </div>
      </li>`;
  }

  function mount(root, deckId) {
    let query = '';
    let filter = 'all';
    let visibleLimit = PAGE_SIZE;

    const getDeck = () => FC.store.getDeck(deckId);

    function render() {
      const deck = getDeck();
      if (!deck) {
        root.innerHTML = FC.ui.notFound();
        renderIcons();
        return;
      }
      const s = FC.store.deckStats(deck);
      document.title = `${deck.name} — ThreeStick Education`;

      root.innerHTML = `
        <section class="page">
          <a href="#/decks" class="back-link"><i data-lucide="arrow-left"></i>Bộ từ vựng</a>

          <header class="deck-hero" style="--deck-color:${esc(deck.color)}">
            <div class="deck-hero__info">
              <div class="deck-hero__icon"><i data-lucide="${esc(deck.icon || 'layers')}"></i></div>
              <div>
                <div class="deck-hero__title">
                  <h1 class="page-title">${esc(deck.name)}</h1>
                  <button type="button" class="icon-btn icon-btn--sm" data-action="edit-deck" aria-label="Sửa bộ thẻ"><i data-lucide="pencil"></i></button>
                </div>
                <p class="page-subtitle">${esc(deck.description) || 'Chưa có mô tả.'}</p>
              </div>
            </div>
            <div class="deck-hero__actions">
              <a class="btn btn--primary btn--lg" href="#/study/${deck.id}" ${s.total ? '' : 'aria-disabled="true"'}><i data-lucide="play"></i>Học ngay</a>
              <a class="btn btn--ghost btn--lg" href="#/quiz/${deck.id}" ${s.total >= 4 ? '' : 'aria-disabled="true" title="Cần ít nhất 4 thẻ"'}><i data-lucide="target"></i>Quiz</a>
            </div>
          </header>

          <div class="deck-summary">
            ${summaryItem('Tổng số thẻ', s.total, 'total')}
            ${summaryItem('Mới', s.new, 'new')}
            ${summaryItem('Đang học', s.learning, 'learning')}
            ${summaryItem('Đã thuộc', s.mastered, 'mastered')}
            ${summaryItem('Cần ôn lại', s.needReview, 'due')}
          </div>
          <div class="deck-hero" style="--deck-color:${esc(deck.color)};display:block;margin:0">
            <div class="progress progress--lg" title="Đã thuộc ${s.percent}%"><div class="progress__bar" style="width:${s.percent}%"></div></div>
          </div>

          <div class="toolbar">
            <div class="search">
              <i data-lucide="search"></i>
              <input class="input" id="card-search" type="search" placeholder="Tìm theo từ hoặc nghĩa…" value="${esc(query)}" autocomplete="off" />
            </div>
            <div class="chips" role="tablist" aria-label="Lọc theo trạng thái">
              ${FILTERS.map((f) => `<button type="button" class="chip ${f.id === filter ? 'is-active' : ''}" data-filter="${f.id}">${f.label}</button>`).join('')}
            </div>
            <div class="toolbar__actions">
              <button type="button" class="btn btn--ghost" data-action="export-csv" title="Xuất CSV" ${s.total ? '' : 'disabled'}><i data-lucide="download"></i><span>Xuất CSV</span></button>
              <button type="button" class="btn btn--ghost" data-action="reset" title="Đặt lại tiến độ" ${s.total ? '' : 'disabled'}><i data-lucide="rotate-ccw"></i><span>Đặt lại</span></button>
              <button type="button" class="btn btn--secondary" data-action="import"><i data-lucide="file-up"></i><span>Nhập hàng loạt</span></button>
              <button type="button" class="btn btn--primary" data-action="add"><i data-lucide="plus"></i><span>Thêm thẻ</span></button>
            </div>
          </div>

          <ul class="card-list" id="card-list"></ul>
          <div class="load-more-wrap" id="card-load-more"></div>
        </section>`;
      renderList();
    }

    function renderList() {
      const deck = getDeck();
      const list = root.querySelector('#card-list');
      const loadMoreWrap = root.querySelector('#card-load-more');
      if (!deck || !list) return;

      const q = query.trim().toLowerCase();
      const cards = deck.cards.filter((c) => {
        const matchFilter = filter === 'all' || c.srs.status === filter;
        const matchQuery = !q || c.word.toLowerCase().includes(q) || c.meaning.toLowerCase().includes(q);
        return matchFilter && matchQuery;
      });

      if (cards.length) {
        const shown = cards.slice(0, visibleLimit);
        list.innerHTML = shown.map(cardRow).join('');
        if (loadMoreWrap) {
          const remaining = cards.length - shown.length;
          loadMoreWrap.innerHTML = remaining > 0
            ? `<button type="button" class="btn btn--secondary" data-action="load-more"><i data-lucide="chevrons-down"></i>Xem thêm ${Math.min(PAGE_SIZE, remaining)} từ (còn ${remaining} từ)</button>`
            : '';
        }
      } else if (!deck.cards.length) {
        if (loadMoreWrap) loadMoreWrap.innerHTML = '';
        list.innerHTML = FC.ui.emptyState({
          icon: 'square-stack',
          title: 'Bộ thẻ đang trống',
          text: 'Thêm từng thẻ hoặc dán cả danh sách từ vựng để nhập nhanh.',
          actions: `
            <button type="button" class="btn btn--primary" data-action="add"><i data-lucide="plus"></i>Thêm thẻ</button>
            <button type="button" class="btn btn--ghost" data-action="import"><i data-lucide="file-up"></i>Nhập hàng loạt</button>`,
        });
      } else {
        if (loadMoreWrap) loadMoreWrap.innerHTML = '';
        list.innerHTML = FC.ui.emptyState({ icon: 'search-x', title: 'Không tìm thấy thẻ phù hợp', text: 'Thử từ khoá khác hoặc đổi bộ lọc.' });
      }
      renderIcons();
    }

    /* ---------- Events (uỷ quyền trên root) ---------- */

    const onSearchInput = debounce((val) => {
      query = val;
      visibleLimit = PAGE_SIZE;
      renderList();
    }, 150);

    root.addEventListener('input', (e) => {
      if (e.target.id === 'card-search') {
        onSearchInput(e.target.value);
      }
    });

    root.addEventListener('click', async (e) => {
      const filterBtn = e.target.closest('[data-filter]');
      if (filterBtn) {
        filter = filterBtn.dataset.filter;
        visibleLimit = PAGE_SIZE;
        root.querySelectorAll('[data-filter]').forEach((b) => b.classList.toggle('is-active', b === filterBtn));
        renderList();
        return;
      }

      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;
      const deck = getDeck();
      const cardId = actionEl.closest('[data-card-id]')?.dataset.cardId;
      const card = cardId ? deck.cards.find((c) => c.id === cardId) : null;

      switch (actionEl.dataset.action) {
        case 'edit-deck':
          FC.forms.openDeckForm(deck, render);
          break;
        case 'load-more':
          visibleLimit += PAGE_SIZE;
          renderList();
          break;
        case 'export-csv':
          downloadText(`${deck.name.toLowerCase().replace(/\s+/g, '-')}.csv`, FC.utils.cardsToCsv(deck.cards));
          toast(`Đã xuất ${deck.cards.length} từ ra file CSV`, 'success');
          break;
        case 'add':
          FC.forms.openCardForm(deck.id, null, render);
          break;
        case 'import':
          FC.forms.openImport(deck.id, render);
          break;
        case 'speak':
          FC.speech.speak(card.word, actionEl);
          break;
        case 'edit-card':
          FC.forms.openCardForm(deck.id, card, render);
          break;
        case 'delete-card': {
          const ok = await FC.modal.confirm({
            title: 'Xoá thẻ?',
            message: `Thẻ "${card.word}" sẽ bị xoá khỏi bộ thẻ.`,
            confirmText: 'Xoá thẻ',
            danger: true,
          });
          if (ok) {
            FC.store.deleteCard(deck.id, card.id);
            toast('Đã xoá thẻ', 'success');
            render();
          }
          break;
        }
        case 'reset': {
          const ok = await FC.modal.confirm({
            title: 'Đặt lại tiến độ?',
            message: 'Tất cả thẻ trong bộ sẽ trở về trạng thái "Mới". Thẻ không bị xoá.',
            confirmText: 'Đặt lại',
            danger: true,
          });
          if (ok) {
            FC.store.resetDeckProgress(deck.id);
            toast('Đã đặt lại tiến độ', 'success');
            render();
          }
          break;
        }
        default:
          break;
      }
    });

    render();

    return {
      onKey(e) {
        // "/" để tìm kiếm, "n" để thêm thẻ
        if (e.key === '/') {
          e.preventDefault();
          root.querySelector('#card-search')?.focus();
        } else if (e.key === 'n' || e.key === 'N') {
          e.preventDefault();
          FC.forms.openCardForm(deckId, null, render);
        }
      },
      destroy() {
        document.title = 'ThreeStick Education — Học từ vựng tiếng Anh phong cách Minecraft';
      },
    };
  }

  FC.views = FC.views || {};
  FC.views.deckDetail = { mount };
})(window.FC);
