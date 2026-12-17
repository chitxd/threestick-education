/* ==========================================================================
   views/wordStudio.js — Trung tâm Thêm Từ Nhanh, Nhập Hàng Loạt & Kho 25 Chủ Đề
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, toast, debounce, POS, renderIcons, downloadText } = FC.utils;

  const SAMPLE_SINGLE = [
    'resilient | /rɪˈzɪliənt/ | kiên cường, bền bỉ | She stays resilient under pressure. | Cô ấy luôn kiên cường dưới áp lực. | adj',
    'hospitality | /ˌhɑːspɪˈtæləti/ | lòng hiếu khách | Visitors praised the local hospitality. | Du khách khen ngợi lòng hiếu khách của người dân. | n',
    'affordable | rút gọn 2 cột: từ | nghĩa vẫn hoạt động!',
  ].slice(0, 2).concat(['authentic | chân thật, nguyên bản']).join('\n');

  const SAMPLE_MULTI = [
    'topic,word,ipa,meaning,example,example_vi,pos',
    'Gia đình — Family,sibling,/ˈsɪblɪŋ/,anh chị em ruột,I have two siblings.,Tôi có hai anh chị em ruột.,n',
    'Sức khỏe — Health,immunity,/ɪˈmjuːnəti/,hệ miễn dịch,Good sleep boosts your immunity.,Ngủ ngon giúp tăng cường hệ miễn dịch.,n',
    'Công nghệ — Technology,latency,/ˈleɪtənsi/,độ trễ mạng,Low latency improves online gaming.,Độ trễ thấp giúp chơi game mượt hơn.,n',
  ].join('\n');

  function matchDeckForTopic(decks, topic) {
    const names = new Set([topic.deckName, topic.name, topic.nameEn].filter(Boolean).map((n) => n.toLowerCase()));
    return decks.find(
      (d) => (d.topicId && d.topicId === topic.id) || names.has(String(d.name || '').trim().toLowerCase())
    ) || null;
  }

  function mount(root) {
    let activeTab = 'quick';
    let selectedDeckId = FC.store.getDecks()[0]?.id || '';
    let batchTarget = selectedDeckId || '__multi__';
    let batchSource = 'text';
    let batchText = '';
    let batchFileText = '';
    let batchFileName = '';
    let catalogQuery = '';
    let recentAdded = []; // [{ deckId, deckName, card }]

    function ensureSelectedDeck() {
      const decks = FC.store.getDecks();
      if (!decks.length) {
        selectedDeckId = '';
        return null;
      }
      if (!decks.some((d) => d.id === selectedDeckId)) {
        selectedDeckId = decks[0].id;
      }
      return FC.store.getDeck(selectedDeckId);
    }

    function renderQuickTab(decks) {
      ensureSelectedDeck();
      return `
        <div class="studio-layout">
          <form class="card form" id="studio-quick-form" novalidate>
            <div class="card__head">
              <div>
                <h2 class="card__title">Thêm nhanh từng từ</h2>
                <p class="card__sub">Chọn chủ đề, nhập từ và nhấn <strong>Ctrl + Enter</strong> để lưu liên tục</p>
              </div>
              <button type="button" class="btn btn--secondary btn--sm" data-action="new-deck">
                <i data-lucide="folder-plus"></i>Tạo chủ đề mới
              </button>
            </div>

            <label class="field">
              <span class="field__label">Chủ đề / Bộ thẻ đích <em>*</em></span>
              <select class="input" name="deckId" id="studio-deck-select">
                ${decks.map((d) => `<option value="${esc(d.id)}" ${d.id === selectedDeckId ? 'selected' : ''}>${esc(d.name)} (${d.cards.length} từ)</option>`).join('')}
              </select>
            </label>

            <div class="form-row">
              <label class="field">
                <span class="field__label">Từ vựng tiếng Anh <em>*</em></span>
                <div class="autofill-row">
                  <input class="input" name="word" id="studio-word" maxlength="80" autocomplete="off" placeholder="VD: perseverance" autofocus />
                  <button type="button" class="btn btn--secondary btn--sm" id="studio-autofill" title="Tra cứu IPA, loại từ và ví dụ tiếng Anh">
                    <i data-lucide="wand-2"></i><span>Tự điền IPA</span>
                  </button>
                </div>
              </label>
              <label class="field">
                <span class="field__label">Nghĩa tiếng Việt <em>*</em></span>
                <input class="input" name="meaning" id="studio-meaning" maxlength="160" autocomplete="off" placeholder="VD: sự kiên trì, bền chí" />
              </label>
            </div>

            <div class="form-row">
              <label class="field">
                <span class="field__label">Phiên âm IPA</span>
                <input class="input" name="ipa" id="studio-ipa" maxlength="80" autocomplete="off" placeholder="/ˌpɜːrsəˈvɪrəns/" style="font-family:var(--font-ipa)" />
              </label>
              <label class="field">
                <span class="field__label">Loại từ</span>
                <select class="input" name="pos" id="studio-pos">
                  ${POS.map((p) => `<option value="${p.value}">${p.label}</option>`).join('')}
                </select>
              </label>
            </div>

            <div class="form-row">
              <label class="field">
                <span class="field__label">Câu ví dụ (tiếng Anh)</span>
                <textarea class="input textarea" name="example" id="studio-example" rows="2" maxlength="300" placeholder="VD: Success requires patience and perseverance."></textarea>
              </label>
              <label class="field">
                <span class="field__label">Dịch nghĩa ví dụ</span>
                <textarea class="input textarea" name="exampleVi" id="studio-example-vi" rows="2" maxlength="300" placeholder="VD: Thành công đòi hỏi sự kiên nhẫn và bền chí."></textarea>
              </label>
            </div>

            <div class="modal__actions" style="margin-top:4px">
              <button type="button" class="btn btn--ghost" id="studio-speak"><i data-lucide="volume-2"></i>Nghe thử</button>
              <span class="spacer"></span>
              <button type="reset" class="btn btn--ghost">Xoá trắng</button>
              <button type="submit" class="btn btn--primary"><i data-lucide="plus"></i>Lưu & thêm tiếp</button>
            </div>
          </form>

          <aside class="card quick-added">
            <div class="card__head">
              <div>
                <h3 class="card__title">Vừa thêm trong phiên (${recentAdded.length})</h3>
                <p class="card__sub">Kiểm tra nhanh hoặc hoàn tác nếu gõ nhầm</p>
              </div>
            </div>
            ${recentAdded.length ? `
              <ul class="quick-added__list">
                ${recentAdded.map((item, idx) => `
                  <li class="quick-added__item">
                    <button type="button" class="icon-btn icon-btn--sm" data-speak-word="${esc(item.card.word)}" aria-label="Nghe ${esc(item.card.word)}">
                      <i data-lucide="volume-2"></i>
                    </button>
                    <div class="quick-added__main">
                      <strong>${esc(item.card.word)}</strong>
                      ${item.card.ipa ? `<span class="ipa">${esc(item.card.ipa)}</span>` : ''}
                      <p>${esc(item.card.meaning)}</p>
                      <span class="quick-added__deck">${esc(item.deckName)}</span>
                    </div>
                    <button type="button" class="icon-btn icon-btn--sm icon-btn--danger" data-undo-idx="${idx}" title="Hoàn tác (xoá thẻ vừa thêm)" aria-label="Xoá thẻ ${esc(item.card.word)}">
                      <i data-lucide="trash-2"></i>
                    </button>
                  </li>`).join('')}
              </ul>` : FC.ui.emptyState({
                icon: 'sparkles',
                title: 'Sẵn sàng nhập từ mới',
                text: 'Mẹo: bạn có thể gõ từ tiếng Anh rồi bấm "Tự điền IPA" để lấy phiên âm và câu ví dụ tự động.',
              })}
          </aside>
        </div>`;
    }

    function renderBatchTab(decks) {
      if (batchTarget !== '__multi__' && !decks.some((d) => d.id === batchTarget)) {
        batchTarget = decks[0]?.id || '__multi__';
      }
      return `
        <div class="card form">
          <div class="card__head">
            <div>
              <h2 class="card__title">Nhập hàng loạt từ Văn bản, Excel hoặc File CSV</h2>
              <p class="card__sub">Hỗ trợ dán 2 cột (<code>từ | nghĩa</code>), 6 cột đầy đủ, hoặc 7 cột kèm tên chủ đề</p>
            </div>
            <button type="button" class="btn btn--secondary btn--sm" data-action="export-all-csv">
              <i data-lucide="download"></i>Xuất toàn bộ CSV
            </button>
          </div>

          <label class="field">
            <span class="field__label">Chế độ đích</span>
            <select class="input" id="batch-target">
              <option value="__multi__" ${batchTarget === '__multi__' ? 'selected' : ''}>Tự phân loại vào nhiều chủ đề (cột 1 = tên chủ đề)</option>
              ${decks.map((d) => `<option value="${esc(d.id)}" ${d.id === batchTarget ? 'selected' : ''}>Vào chủ đề: ${esc(d.name)} (${d.cards.length} từ)</option>`).join('')}
            </select>
          </label>

          <div class="tabs" role="tablist">
            <button type="button" class="tab ${batchSource === 'text' ? 'is-active' : ''}" data-batch-tab="text"><i data-lucide="clipboard-paste"></i>Dán văn bản / Excel</button>
            <button type="button" class="tab ${batchSource === 'file' ? 'is-active' : ''}" data-batch-tab="file"><i data-lucide="file-up"></i>Tải file CSV / TXT</button>
          </div>

          <div data-batch-panel="text" ${batchSource === 'text' ? '' : 'hidden'}>
            <textarea class="input textarea mono" rows="8" id="batch-textarea" spellcheck="false"
              placeholder="${esc(batchTarget === '__multi__' ? SAMPLE_MULTI : SAMPLE_SINGLE)}">${esc(batchText)}</textarea>
            <p class="hint" style="margin-top:8px" id="batch-hint">
              ${batchTarget === '__multi__'
                ? 'Mỗi dòng: <code>chủ đề | từ vựng | phiên âm | nghĩa | ví dụ | dịch | loại từ</code> (tự tạo chủ đề nếu chưa có).'
                : 'Mỗi dòng: <code>từ | nghĩa</code> hoặc <code>từ | phiên âm | nghĩa | ví dụ | dịch | loại từ</code>. Hỗ trợ dấu <code>|</code>, <code>;</code>, <code>,</code> hoặc Tab.'}
              <button type="button" class="link-btn" id="batch-fill-sample">Điền dữ liệu mẫu</button>
            </p>
          </div>

          <div data-batch-panel="file" ${batchSource === 'file' ? '' : 'hidden'}>
            <label class="dropzone" id="batch-dropzone">
              <input type="file" accept=".csv,.txt,text/csv,text/plain" hidden />
              <i data-lucide="cloud-upload"></i>
              <strong>Kéo thả file CSV / TXT vào đây</strong>
              <span>hoặc bấm để chọn file UTF-8 từ máy tính / điện thoại</span>
              <span class="dropzone__file">${batchFileName ? `📄 ${esc(batchFileName)}` : ''}</span>
            </label>
            <p class="hint" style="margin-top:8px">
              <button type="button" class="link-btn" id="batch-download-sample"><i data-lucide="download"></i>Tải file CSV mẫu nhiều chủ đề</button>
            </p>
          </div>

          <div class="import-preview" id="batch-preview"></div>

          <label class="checkbox"><input type="checkbox" id="batch-skip-dup" checked /> Bỏ qua các từ đã tồn tại trong chủ đề đích</label>

          <div class="modal__actions">
            <button type="button" class="btn btn--ghost" id="batch-clear">Xoá nội dung</button>
            <button type="button" class="btn btn--primary" id="batch-submit" disabled><i data-lucide="download"></i>Nhập từ vựng</button>
          </div>
        </div>`;
    }

    function renderCatalogTab(decks) {
      const topics = FC.topicRegistry ? FC.topicRegistry.getTopics() : [];
      const q = catalogQuery.trim().toLowerCase();
      const filtered = topics.filter(
        (t) => !q || t.name.toLowerCase().includes(q) || t.nameEn.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
      );
      const totalCatalogWords = topics.reduce((s, t) => s + t.words.length, 0);

      let missingCount = 0;
      topics.forEach((t) => {
        const deck = matchDeckForTopic(decks, t);
        if (!deck) {
          missingCount += t.words.length;
        } else {
          const ex = new Set(deck.cards.map((c) => c.word.trim().toLowerCase()));
          t.words.forEach((w) => { if (!ex.has(String(w[0] || '').trim().toLowerCase())) missingCount += 1; });
        }
      });

      return `
        <div class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">Kho ${topics.length} Chủ Đề Chuẩn (${totalCatalogWords.toLocaleString('vi-VN')} từ vựng)</h2>
              <p class="card__sub">Đầy đủ 25 chủ đề từ Gia đình đến Giáo dục — có phiên âm IPA, loại từ, ví dụ Anh-Việt</p>
            </div>
            <button type="button" class="btn btn--primary" data-action="sync-all">
              <i data-lucide="refresh-cw"></i>${missingCount > 0 ? `Bổ sung ngay (${missingCount} từ)` : 'Đồng bộ lại tất cả'}
            </button>
          </div>

          <div class="toolbar" style="margin-bottom:16px">
            <div class="search">
              <i data-lucide="search"></i>
              <input class="input" id="catalog-search" type="search" placeholder="Tìm chủ đề tiếng Việt hoặc tiếng Anh (VD: Family, Sức khỏe)…" value="${esc(catalogQuery)}" autocomplete="off" />
            </div>
          </div>

          <div class="topic-pack-grid">
            ${filtered.length ? filtered.map((t) => {
              const deck = matchDeckForTopic(decks, t);
              const existingWords = new Set((deck?.cards || []).map((c) => c.word.trim().toLowerCase()));
              const loaded = t.words.filter((w) => existingWords.has(String(w[0] || '').trim().toLowerCase())).length;
              const total = t.words.length;
              const pct = total ? Math.round((loaded / total) * 100) : 0;
              const missing = total - loaded;

              return `
                <article class="topic-pack-card" style="--deck-color:${esc(t.color)}">
                  <div class="topic-pack-card__head">
                    <div class="deck-card__icon"><i data-lucide="${esc(t.icon)}"></i></div>
                    <span class="badge ${missing === 0 ? 'badge--success' : 'badge--blue'}">#${String(t.order).padStart(2, '0')} · ${loaded}/${total} từ</span>
                  </div>
                  <h3 class="topic-pack-card__title">${esc(t.name)} <span>(${esc(t.nameEn)})</span></h3>
                  <p class="topic-pack-card__desc">${esc(t.description)}</p>
                  <div class="progress"><div class="progress__bar" style="width:${pct}%"></div></div>
                  <div class="topic-pack-card__foot">
                    ${deck ? `<a class="btn btn--ghost btn--sm" href="#/deck/${deck.id}"><i data-lucide="folder-open"></i>Mở (${deck.cards.length})</a>` : '<span></span>'}
                    <button type="button" class="btn ${missing > 0 ? 'btn--primary' : 'btn--secondary'} btn--sm" data-sync-topic="${esc(t.id)}">
                      <i data-lucide="${missing > 0 ? 'download' : 'check'}"></i>${missing > 0 ? `Nạp +${missing} từ` : 'Đã đủ bộ'}
                    </button>
                  </div>
                </article>`;
            }).join('') : FC.ui.emptyState({
              icon: 'search-x',
              title: 'Không tìm thấy chủ đề phù hợp',
              text: 'Hãy thử từ khoá khác bằng tiếng Việt hoặc tiếng Anh.',
            })}
          </div>
        </div>`;
    }

    function refreshBatchPreview() {
      const targetEl = root.querySelector('#batch-target');
      const textarea = root.querySelector('#batch-textarea');
      const preview = root.querySelector('#batch-preview');
      const submit = root.querySelector('#batch-submit');
      const skipDup = root.querySelector('#batch-skip-dup');
      if (!targetEl || !preview || !submit) return;

      batchTarget = targetEl.value;
      const isMulti = batchTarget === '__multi__';
      const rawText = batchSource === 'text' ? (textarea ? textarea.value : batchText) : batchFileFile();
      if (textarea) {
        batchText = textarea.value;
        textarea.placeholder = isMulti ? SAMPLE_MULTI : SAMPLE_SINGLE;
      }

      function batchFileFile() {
        return batchFileText;
      }

      if (!rawText.trim()) {
        preview.innerHTML = '';
        submit.disabled = true;
        submit.innerHTML = '<i data-lucide="download"></i>Nhập từ vựng';
        renderIcons();
        return;
      }

      if (isMulti) {
        const res = FC.utils.parseMultiTopicImport(rawText);
        const allCards = res.groups.flatMap((g) => g.cards.map((c) => ({ ...c, _topic: g.topic })));
        let dupCount = 0;
        res.groups.forEach((g) => {
          const target = FC.store.getDecks().find((d) => d.name.trim().toLowerCase() === g.topic.trim().toLowerCase());
          const ex = new Set((target?.cards || []).map((c) => c.word.toLowerCase()));
          dupCount += g.cards.filter((c) => ex.has(c.word.toLowerCase())).length;
        });
        const count = skipDup?.checked ? Math.max(0, res.totalCards - dupCount) : res.totalCards;
        submit.disabled = count === 0;
        submit.innerHTML = `<i data-lucide="download"></i>Nhập ${count || ''} thẻ (${res.groups.length} chủ đề)`;

        const rows = allCards.slice(0, 6);
        preview.innerHTML = `
          <div class="import-preview__summary">
            <span class="tag tag--ok"><i data-lucide="circle-check"></i>${res.totalCards} thẻ · ${res.groups.length} chủ đề</span>
            ${dupCount ? `<span class="tag tag--warn"><i data-lucide="copy"></i>${dupCount} từ trùng</span>` : ''}
            ${res.errors.length ? `<span class="tag tag--err"><i data-lucide="circle-alert"></i>${res.errors.length} dòng lỗi</span>` : ''}
          </div>
          ${rows.length ? `
            <table class="preview-table">
              <thead><tr><th>Chủ đề</th><th>Từ vựng</th><th>Phiên âm</th><th>Nghĩa</th></tr></thead>
              <tbody>${rows.map((c) => `<tr><td>${esc(c._topic)}</td><td>${esc(c.word)}</td><td>${esc(c.ipa)}</td><td>${esc(c.meaning)}</td></tr>`).join('')}</tbody>
            </table>
            ${allCards.length > rows.length ? `<p class="preview-more">… và ${allCards.length - rows.length} thẻ khác</p>` : ''}` : ''}`;
      } else {
        const res = FC.utils.parseImport(rawText);
        const deck = FC.store.getDeck(batchTarget);
        const ex = new Set((deck?.cards || []).map((c) => c.word.toLowerCase()));
        const dupCount = res.cards.filter((c) => ex.has(c.word.toLowerCase())).length;
        const count = skipDup?.checked ? res.cards.length - dupCount : res.cards.length;
        submit.disabled = count === 0;
        submit.innerHTML = `<i data-lucide="download"></i>Nhập ${count || ''} thẻ`;

        const rows = res.cards.slice(0, 6);
        preview.innerHTML = `
          <div class="import-preview__summary">
            <span class="tag tag--ok"><i data-lucide="circle-check"></i>${res.cards.length} thẻ hợp lệ</span>
            ${dupCount ? `<span class="tag tag--warn"><i data-lucide="copy"></i>${dupCount} từ trùng</span>` : ''}
            ${res.errors.length ? `<span class="tag tag--err"><i data-lucide="circle-alert"></i>${res.errors.length} dòng lỗi</span>` : ''}
          </div>
          ${rows.length ? `
            <table class="preview-table">
              <thead><tr><th>Từ vựng</th><th>Phiên âm</th><th>Nghĩa</th><th>Ví dụ</th></tr></thead>
              <tbody>${rows.map((c) => `<tr><td>${esc(c.word)}</td><td>${esc(c.ipa)}</td><td>${esc(c.meaning)}</td><td>${esc(c.example)}</td></tr>`).join('')}</tbody>
            </table>
            ${res.cards.length > rows.length ? `<p class="preview-more">… và ${res.cards.length - rows.length} thẻ khác</p>` : ''}` : ''}`;
      }
      renderIcons();
    }

    function render() {
      const decks = FC.store.getDecks();
      const g = FC.store.globalStats();
      const catalogTotal = FC.topicRegistry ? FC.topicRegistry.getTotalWordCount() : 0;
      document.title = 'Hệ thống Thêm Từ & Kho 25 Chủ Đề — ThreeStick Education';

      root.innerHTML = `
        <section class="page">
          <header class="page-head">
            <div>
              <span class="eyebrow">VOCABULARY STUDIO</span>
              <h1 class="page-title">Hệ thống Thêm Từ & Kho Chủ Đề</h1>
              <p class="page-subtitle">Hiện có <strong>${decks.length}</strong> bộ thẻ với <strong>${g.total.toLocaleString('vi-VN')}</strong> từ vựng — hỗ trợ nhập nhanh, tự tra IPA, nhập CSV/Excel và đồng bộ 25 chủ đề chuẩn.</p>
            </div>
            <div class="page-head__actions">
              <a href="#/decks" class="btn btn--ghost"><i data-lucide="layers"></i>Quản lý bộ thẻ</a>
            </div>
          </header>

          <div class="studio-tabs" role="tablist" aria-label="Chế độ thêm từ vựng">
            <button type="button" class="tab ${activeTab === 'quick' ? 'is-active' : ''}" data-studio-tab="quick">
              <i data-lucide="plus-circle"></i><span>Thêm nhanh từng từ</span>
            </button>
            <button type="button" class="tab ${activeTab === 'batch' ? 'is-active' : ''}" data-studio-tab="batch">
              <i data-lucide="file-spreadsheet"></i><span>Nhập hàng loạt / CSV</span>
            </button>
            <button type="button" class="tab ${activeTab === 'catalog' ? 'is-active' : ''}" data-studio-tab="catalog">
              <i data-lucide="library"></i><span>Kho 25 Chủ Đề (${catalogTotal.toLocaleString('vi-VN')} từ)</span>
            </button>
          </div>

          <div id="studio-body">
            ${activeTab === 'quick' ? renderQuickTab(decks) : activeTab === 'batch' ? renderBatchTab(decks) : renderCatalogTab(decks)}
          </div>
        </section>`;

      if (activeTab === 'batch') refreshBatchPreview();
      else renderIcons();
    }

    function submitQuickForm(form) {
      const fd = new FormData(form);
      const deckId = String(fd.get('deckId') || selectedDeckId);
      const word = String(fd.get('word') || '').trim();
      const meaning = String(fd.get('meaning') || '').trim();

      if (!deckId || !FC.store.getDeck(deckId)) {
        toast('Hãy tạo hoặc chọn một chủ đề trước khi thêm từ', 'error');
        return;
      }
      if (!word) {
        toast('Vui lòng nhập từ vựng tiếng Anh', 'error');
        root.querySelector('#studio-word')?.focus();
        return;
      }
      if (!meaning) {
        toast('Vui lòng nhập nghĩa tiếng Việt', 'error');
        root.querySelector('#studio-meaning')?.focus();
        return;
      }

      const deck = FC.store.getDeck(deckId);
      const duplicate = deck.cards.some((c) => c.word.trim().toLowerCase() === word.toLowerCase());
      if (duplicate) {
        toast(`Từ "${word}" đã có sẵn trong "${deck.name}"`, 'error');
        return;
      }

      selectedDeckId = deckId;
      const card = FC.store.addCard(deckId, {
        word,
        meaning,
        ipa: fd.get('ipa'),
        pos: fd.get('pos'),
        example: fd.get('example'),
        exampleVi: fd.get('exampleVi'),
      });
      recentAdded.unshift({ deckId, deckName: deck.name, card });
      if (recentAdded.length > 20) recentAdded.pop();
      toast(`Đã thêm "${card.word}" vào ${deck.name}`, 'success');
      render();
      root.querySelector('#studio-word')?.focus();
    }

    root.addEventListener('submit', (e) => {
      if (e.target.id === 'studio-quick-form') {
        e.preventDefault();
        submitQuickForm(e.target);
      }
    });

    root.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target.closest('#studio-quick-form')) {
        e.preventDefault();
        submitQuickForm(e.target.closest('#studio-quick-form'));
      }
    });

    const onInput = debounce((e) => {
      if (e.target.id === 'batch-textarea') {
        refreshBatchPreview();
      } else if (e.target.id === 'catalog-search') {
        catalogQuery = e.target.value;
        const body = root.querySelector('#studio-body');
        if (body && activeTab === 'catalog') {
          body.innerHTML = renderCatalogTab(FC.store.getDecks());
          renderIcons();
          const input = root.querySelector('#catalog-search');
          if (input) {
            input.focus();
            input.setSelectionRange(catalogQuery.length, catalogQuery.length);
          }
        }
      }
    }, 150);
    root.addEventListener('input', onInput);

    root.addEventListener('change', (e) => {
      if (e.target.id === 'studio-deck-select') {
        selectedDeckId = e.target.value;
      } else if (e.target.id === 'batch-target' || e.target.id === 'batch-skip-dup') {
        refreshBatchPreview();
      } else if (e.target.matches('#batch-dropzone input[type="file"]')) {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          batchFileText = String(reader.result || '');
          batchFileName = file.name;
          const label = root.querySelector('#batch-dropzone .dropzone__file');
          if (label) label.textContent = `📄 ${file.name}`;
          refreshBatchPreview();
        };
        reader.onerror = () => toast('Không đọc được file', 'error');
        reader.readAsText(file, 'UTF-8');
      }
    });

    root.addEventListener('dragover', (e) => {
      const dz = e.target.closest('#batch-dropzone');
      if (dz) { e.preventDefault(); dz.classList.add('is-dragover'); }
    });
    root.addEventListener('dragleave', (e) => {
      const dz = e.target.closest('#batch-dropzone');
      if (dz) dz.classList.remove('is-dragover');
    });
    root.addEventListener('drop', (e) => {
      const dz = e.target.closest('#batch-dropzone');
      if (!dz) return;
      e.preventDefault();
      dz.classList.remove('is-dragover');
      const file = e.dataTransfer?.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        batchFileText = String(reader.result || '');
        batchFileName = file.name;
        const label = dz.querySelector('.dropzone__file');
        if (label) label.textContent = `📄 ${file.name}`;
        refreshBatchPreview();
      };
      reader.readAsText(file, 'UTF-8');
    });

    root.addEventListener('click', async (e) => {
      const tabBtn = e.target.closest('[data-studio-tab]');
      if (tabBtn) {
        activeTab = tabBtn.dataset.studioTab;
        render();
        return;
      }

      const bTabBtn = e.target.closest('[data-batch-tab]');
      if (bTabBtn) {
        batchSource = bTabBtn.dataset.batchTab;
        root.querySelectorAll('[data-batch-tab]').forEach((t) => t.classList.toggle('is-active', t === bTabBtn));
        root.querySelectorAll('[data-batch-panel]').forEach((p) => { p.hidden = p.dataset.batchPanel !== batchSource; });
        refreshBatchPreview();
        return;
      }

      if (e.target.closest('[data-action="new-deck"]')) {
        FC.forms.openDeckForm(null, (saved) => {
          if (saved) selectedDeckId = saved.id;
          render();
        });
        return;
      }

      if (e.target.closest('#studio-speak')) {
        const w = root.querySelector('#studio-word')?.value.trim();
        if (!w) return toast('Nhập từ tiếng Anh để nghe thử', 'error');
        FC.speech.speak(w, e.target.closest('#studio-speak'));
        return;
      }

      if (e.target.closest('#studio-autofill')) {
        const btn = e.target.closest('#studio-autofill');
        const wordEl = root.querySelector('#studio-word');
        const w = wordEl?.value.trim();
        if (!w) {
          toast('Nhập từ tiếng Anh trước khi tự điền IPA', 'error');
          wordEl?.focus();
          return;
        }
        const orig = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<span>Đang tra…</span>';
        const info = await FC.utils.lookupWordInfo(w);
        btn.disabled = false;
        btn.innerHTML = orig;
        renderIcons();

        if (!info) {
          toast('Không tìm thấy thông tin tự động cho từ này', 'default');
          return;
        }
        const ipaEl = root.querySelector('#studio-ipa');
        const posEl = root.querySelector('#studio-pos');
        const exEl = root.querySelector('#studio-example');
        let changed = false;
        if (info.ipa && ipaEl && !ipaEl.value.trim()) { ipaEl.value = info.ipa; changed = true; }
        if (info.pos && posEl && !posEl.value) { posEl.value = info.pos; changed = true; }
        if (info.example && exEl && !exEl.value.trim()) { exEl.value = info.example; changed = true; }
        toast(changed ? 'Đã điền tự động IPA / loại từ / ví dụ' : 'Các ô thông tin đã được điền sẵn', changed ? 'success' : 'default');
        return;
      }

      const speakBtn = e.target.closest('[data-speak-word]');
      if (speakBtn) {
        FC.speech.speak(speakBtn.dataset.speakWord, speakBtn);
        return;
      }

      const undoBtn = e.target.closest('[data-undo-idx]');
      if (undoBtn) {
        const idx = Number(undoBtn.dataset.undoIdx);
        const item = recentAdded[idx];
        if (item) {
          FC.store.deleteCard(item.deckId, item.card.id);
          recentAdded.splice(idx, 1);
          toast(`Đã xoá thẻ "${item.card.word}"`, 'success');
          render();
        }
        return;
      }

      if (e.target.closest('#batch-fill-sample')) {
        const textarea = root.querySelector('#batch-textarea');
        if (textarea) {
          textarea.value = batchTarget === '__multi__' ? SAMPLE_MULTI : SAMPLE_SINGLE;
          batchText = textarea.value;
          refreshBatchPreview();
          textarea.focus();
        }
        return;
      }

      if (e.target.closest('#batch-clear')) {
        batchText = '';
        batchFileText = '';
        batchFileName = '';
        render();
        return;
      }

      if (e.target.closest('#batch-download-sample')) {
        downloadText('threestick-mau-nhieu-chu-de.csv', SAMPLE_MULTI);
        return;
      }

      if (e.target.closest('[data-action="export-all-csv"]')) {
        const date = FC.utils.dateKey();
        downloadText(`threestick-toan-bo-tu-vung-${date}.csv`, FC.utils.decksToCsv(FC.store.getDecks()));
        toast('Đã xuất toàn bộ từ vựng ra file CSV', 'success');
        return;
      }

      if (e.target.closest('#batch-submit')) {
        const rawText = batchSource === 'text' ? batchText : batchFileText;
        const skipDup = root.querySelector('#batch-skip-dup')?.checked !== false;
        if (batchTarget === '__multi__') {
          const res = FC.utils.parseMultiTopicImport(rawText);
          if (!res.groups.length) return;
          const out = FC.store.importMultiTopic(res.groups, skipDup);
          toast(`Đã nhập ${out.cardsAdded} thẻ vào ${res.groups.length} chủ đề${out.decksCreated ? ` (tạo mới ${out.decksCreated})` : ''}`, 'success');
          batchText = '';
          batchFileText = '';
          batchFileName = '';
          render();
        } else {
          const res = FC.utils.parseImport(rawText);
          const deck = FC.store.getDeck(batchTarget);
          if (!deck || !res.cards.length) return;
          const ex = new Set(deck.cards.map((c) => c.word.toLowerCase()));
          const list = skipDup ? res.cards.filter((c) => !ex.has(c.word.toLowerCase())) : res.cards;
          if (!list.length) return toast('Tất cả từ đều đã có sẵn', 'default');
          FC.store.addCards(batchTarget, list);
          toast(`Đã nhập ${list.length} thẻ vào "${deck.name}"`, 'success');
          batchText = '';
          batchFileText = '';
          batchFileName = '';
          render();
        }
        return;
      }

      if (e.target.closest('[data-action="sync-all"]')) {
        const out = FC.store.syncTopicCatalog();
        const catalogTotal = FC.topicRegistry ? FC.topicRegistry.getTotalWordCount() : 0;
        toast(
          out.cardsAdded > 0 || out.decksAdded > 0
            ? `Đã bổ sung ${out.decksAdded} chủ đề và ${out.cardsAdded} từ vựng mới!`
            : `Tất cả 25 chủ đề và ${catalogTotal.toLocaleString('vi-VN')} từ vựng đều đã đầy đủ!`,
          out.cardsAdded > 0 ? 'success' : 'default'
        );
        render();
        return;
      }

      const topicBtn = e.target.closest('[data-sync-topic]');
      if (topicBtn) {
        const tid = topicBtn.dataset.syncTopic;
        const out = FC.store.syncTopicCatalog([tid]);
        toast(
          out.cardsAdded > 0 ? `Đã nạp thêm ${out.cardsAdded} từ vào chủ đề!` : 'Chủ đề này đã có đủ toàn bộ từ vựng',
          out.cardsAdded > 0 ? 'success' : 'default'
        );
        render();
      }
    });

    render();
    return {
      destroy() {
        FC.speech.stop();
        document.title = 'ThreeStick Education — Học từ vựng tiếng Anh phong cách Minecraft';
      },
    };
  }

  FC.views = FC.views || {};
  FC.views.wordStudio = { mount };
})(window.FC);
