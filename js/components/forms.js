/* ==========================================================================
   components/forms.js — Form bộ thẻ, form thẻ, nhập hàng loạt
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, toast, debounce, POS, renderIcons } = FC.utils;

  /* ---------------- Helpers ---------------- */

  function showError(input, message) {
    input.classList.add('is-invalid');
    let err = input.parentElement.querySelector('.field__error');
    if (!err) {
      err = document.createElement('span');
      err.className = 'field__error';
      input.insertAdjacentElement('afterend', err);
    }
    err.textContent = message;
    input.focus();
    input.addEventListener('input', () => {
      input.classList.remove('is-invalid');
      err.remove();
    }, { once: true });
  }

  const field = (form, name) => form.querySelector(`[name="${name}"]`);

  /* ---------------- Deck form ---------------- */

  function openDeckForm(deck, onSaved) {
    const isEdit = !!deck;
    const colors = FC.store.DECK_COLORS;
    const current = deck ? deck.color : colors[FC.store.getDecks().length % colors.length];

    FC.modal.open({
      title: isEdit ? 'Sửa bộ thẻ' : 'Tạo bộ thẻ mới',
      body: `
        <form class="form" novalidate>
          <label class="field">
            <span class="field__label">Tên bộ thẻ <em>*</em></span>
            <input class="input" name="name" maxlength="60" autocomplete="off"
              placeholder="VD: IELTS Band 7, Du lịch, Tiếng Anh công sở…" value="${esc(deck?.name || '')}" autofocus />
          </label>
          <label class="field">
            <span class="field__label">Mô tả</span>
            <input class="input" name="description" maxlength="120" autocomplete="off"
              placeholder="Mô tả ngắn (không bắt buộc)" value="${esc(deck?.description || '')}" />
          </label>
          <div class="field">
            <span class="field__label">Màu sắc</span>
            <div class="swatches" role="radiogroup" aria-label="Màu bộ thẻ">
              ${colors.map((c) => `
                <label class="swatch" style="--swatch:${c}" title="${c}">
                  <input type="radio" name="color" value="${c}" ${c === current ? 'checked' : ''} />
                  <span></span>
                </label>`).join('')}
            </div>
          </div>
          <div class="modal__actions">
            <button type="button" class="btn btn--ghost" data-modal-close>Huỷ</button>
            <button type="submit" class="btn btn--primary">
              <i data-lucide="${isEdit ? 'check' : 'plus'}"></i>${isEdit ? 'Lưu thay đổi' : 'Tạo bộ thẻ'}
            </button>
          </div>
        </form>`,
      onMount(el, close) {
        const form = el.querySelector('form');
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const data = Object.fromEntries(new FormData(form));
          if (!data.name.trim()) return showError(field(form, 'name'), 'Vui lòng nhập tên bộ thẻ');
          const saved = isEdit ? FC.store.updateDeck(deck.id, data) : FC.store.createDeck(data);
          close();
          toast(isEdit ? 'Đã cập nhật bộ thẻ' : `Đã tạo bộ thẻ "${saved.name}"`, 'success');
          if (onSaved) onSaved(saved);
        });
      },
    });
  }

  /* ---------------- Card form ---------------- */

  function openCardForm(deckId, card, onSaved) {
    const isEdit = !!card;
    const v = (k) => esc(card?.[k] || '');
    const decks = FC.store.getDecks();

    FC.modal.open({
      title: isEdit ? 'Sửa thẻ' : 'Thêm thẻ mới',
      size: 'lg',
      body: `
        <form class="form" novalidate>
          ${!isEdit && decks.length ? `
            <label class="field">
              <span class="field__label">Bộ thẻ (Chủ đề)</span>
              <select class="input" name="targetDeckId">
                ${decks.map((d) => `<option value="${esc(d.id)}" ${d.id === deckId ? 'selected' : ''}>${esc(d.name)} (${d.cards.length} từ)</option>`).join('')}
              </select>
            </label>` : ''}
          <div class="form-row">
            <label class="field">
              <span class="field__label">Từ vựng <em>*</em></span>
              <div class="autofill-row">
                <input class="input" name="word" maxlength="80" autocomplete="off" placeholder="VD: resilient" value="${v('word')}" autofocus />
                <button type="button" class="btn btn--secondary btn--sm" data-autofill title="Tra cứu nhanh IPA, loại từ và ví dụ tiếng Anh">
                  <i data-lucide="wand-2"></i><span>Tự điền IPA</span>
                </button>
              </div>
            </label>
            <label class="field">
              <span class="field__label">Phiên âm IPA</span>
              <input class="input" name="ipa" maxlength="80" autocomplete="off" placeholder="/rɪˈzɪliənt/" value="${v('ipa')}" style="font-family:var(--font-ipa)" />
            </label>
          </div>
          <div class="form-row">
            <label class="field">
              <span class="field__label">Nghĩa tiếng Việt <em>*</em></span>
              <input class="input" name="meaning" maxlength="160" autocomplete="off" placeholder="VD: kiên cường, mau phục hồi" value="${v('meaning')}" />
            </label>
            <label class="field">
              <span class="field__label">Loại từ</span>
              <select class="input" name="pos">
                ${POS.map((p) => `<option value="${p.value}" ${card?.pos === p.value ? 'selected' : ''}>${p.label}</option>`).join('')}
              </select>
            </label>
          </div>
          <label class="field">
            <span class="field__label">Câu ví dụ (tiếng Anh)</span>
            <textarea class="input textarea" name="example" rows="2" maxlength="300" placeholder="VD: Children are often remarkably resilient.">${v('example')}</textarea>
          </label>
          <label class="field">
            <span class="field__label">Dịch câu ví dụ</span>
            <textarea class="input textarea" name="exampleVi" rows="2" maxlength="300" placeholder="VD: Trẻ em thường có khả năng phục hồi đáng kinh ngạc.">${v('exampleVi')}</textarea>
          </label>
          <div class="modal__actions">
            <button type="button" class="btn btn--ghost" data-preview><i data-lucide="volume-2"></i>Nghe thử</button>
            <span class="spacer"></span>
            <button type="button" class="btn btn--ghost" data-modal-close>Huỷ</button>
            ${isEdit ? '' : '<button type="button" class="btn btn--secondary" data-save-next><i data-lucide="copy-plus"></i>Lưu & thêm tiếp</button>'}
            <button type="submit" class="btn btn--primary"><i data-lucide="check"></i>${isEdit ? 'Lưu thay đổi' : 'Thêm thẻ'}</button>
          </div>
        </form>`,
      onMount(el, close) {
        const form = el.querySelector('form');

        function collect() {
          const data = Object.fromEntries(new FormData(form));
          if (!data.word.trim()) { showError(field(form, 'word'), 'Vui lòng nhập từ vựng'); return null; }
          if (!data.meaning.trim()) { showError(field(form, 'meaning'), 'Vui lòng nhập nghĩa'); return null; }
          return data;
        }

        function persist(keepOpen) {
          const data = collect();
          if (!data) return;
          const targetDeckId = isEdit ? deckId : (data.targetDeckId || deckId);
          if (isEdit) FC.store.updateCard(targetDeckId, card.id, data);
          else FC.store.addCard(targetDeckId, data);
          toast(isEdit ? 'Đã cập nhật thẻ' : `Đã thêm "${data.word.trim()}"`, 'success');
          if (onSaved) onSaved();
          if (keepOpen) {
            form.reset();
            const deckSelect = field(form, 'targetDeckId');
            if (deckSelect) deckSelect.value = targetDeckId;
            field(form, 'word').focus();
          } else close();
        }

        form.addEventListener('submit', (e) => { e.preventDefault(); persist(false); });
        el.querySelector('[data-save-next]')?.addEventListener('click', () => persist(true));
        el.querySelector('[data-autofill]')?.addEventListener('click', async (e) => {
          const btn = e.currentTarget;
          const wordInput = field(form, 'word');
          const word = wordInput.value.trim();
          if (!word) return showError(wordInput, 'Nhập từ tiếng Anh để tự điền');

          const origHtml = btn.innerHTML;
          btn.disabled = true;
          btn.innerHTML = '<span>Đang tra…</span>';
          const info = await FC.utils.lookupWordInfo(word);
          btn.disabled = false;
          btn.innerHTML = origHtml;
          renderIcons();

          if (!info) {
            toast('Không tìm thấy thông tin tự động cho từ này', 'default');
            return;
          }
          const ipaEl = field(form, 'ipa');
          const posEl = field(form, 'pos');
          const exEl = field(form, 'example');
          let updated = false;
          if (info.ipa && !ipaEl.value.trim()) { ipaEl.value = info.ipa; updated = true; }
          if (info.pos && !posEl.value) { posEl.value = info.pos; updated = true; }
          if (info.example && !exEl.value.trim()) { exEl.value = info.example; updated = true; }
          toast(updated ? 'Đã tự điền IPA / ví dụ' : 'Các trường đã có nội dung sẵn', updated ? 'success' : 'default');
        });
        el.querySelector('[data-preview]').addEventListener('click', (e) => {
          const word = field(form, 'word').value.trim();
          if (!word) return showError(field(form, 'word'), 'Nhập từ vựng để nghe thử');
          FC.speech.speak(word, e.currentTarget);
        });
        // Ctrl/Cmd + Enter để lưu nhanh
        form.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); persist(false); }
        });
      },
    });
  }

  /* ---------------- Bulk import ---------------- */

  const SAMPLE_TEXT = [
    'resilient | /rɪˈzɪliənt/ | kiên cường | She is resilient in tough times.',
    'abundant | /əˈbʌndənt/ | dồi dào, phong phú | Fresh fruit is abundant in summer.',
    'curious | /ˈkjʊriəs/ | tò mò | Children are naturally curious.',
  ].join('\n');

  const SAMPLE_CSV = [
    'word,ipa,meaning,example,example_vi,pos',
    'resilient,/rɪˈzɪliənt/,kiên cường,She is resilient in tough times.,Cô ấy kiên cường trong lúc khó khăn.,adj',
    'abundant,/əˈbʌndənt/,"dồi dào, phong phú",Fresh fruit is abundant in summer.,Trái cây tươi rất dồi dào vào mùa hè.,adj',
    'curious,/ˈkjʊriəs/,tò mò,Children are naturally curious.,Trẻ em vốn tò mò.,adj',
  ].join('\n');

  const SAMPLE_MULTI_TEXT = [
    'Gia đình — Family | sibling | /ˈsɪblɪŋ/ | anh chị em ruột | I have two siblings. | Tôi có hai anh chị em ruột. | n',
    'Công nghệ — Technology | deploy | /dɪˈplɔɪ/ | triển khai | We deploy updates every week. | Chúng tôi triển khai bản cập nhật mỗi tuần. | v',
  ].join('\n');

  function openImport(deckId, onDone) {
    const decks = FC.store.getDecks();
    const initialDeck = FC.store.getDeck(deckId) || decks[0] || null;
    let selectedTarget = initialDeck ? initialDeck.id : '__multi__';
    let parsed = { cards: [], groups: [], totalCards: 0, errors: [] };
    let source = 'text';
    let fileText = '';

    FC.modal.open({
      title: 'Nhập thẻ hàng loạt',
      size: 'lg',
      body: `
        <label class="field" style="margin-bottom:12px">
          <span class="field__label">Nhập vào bộ thẻ / chủ đề</span>
          <select class="input" id="import-deck">
            ${decks.map((d) => `<option value="${esc(d.id)}" ${d.id === selectedTarget ? 'selected' : ''}>${esc(d.name)} (${d.cards.length} từ)</option>`).join('')}
            <option value="__multi__" ${selectedTarget === '__multi__' ? 'selected' : ''}>Tự phân loại theo cột chủ đề (cột 1 = topic)</option>
          </select>
        </label>

        <div class="tabs" role="tablist">
          <button type="button" class="tab is-active" data-tab="text" role="tab"><i data-lucide="clipboard-paste"></i>Dán văn bản</button>
          <button type="button" class="tab" data-tab="file" role="tab"><i data-lucide="file-up"></i>File CSV</button>
        </div>

        <div data-panel="text">
          <textarea class="input textarea mono" rows="7" id="import-text" spellcheck="false"
            placeholder="${esc(SAMPLE_TEXT)}"></textarea>
          <p class="hint" style="margin-top:8px" id="import-hint">
            Hỗ trợ dạng ngắn <code>từ | nghĩa</code> hoặc đầy đủ <code>từ | phiên âm | nghĩa | ví dụ | dịch | loại từ</code> (hỗ trợ tab Excel).
            <button type="button" class="link-btn" data-fill-sample>Dùng dữ liệu mẫu</button>
          </p>
        </div>

        <div data-panel="file" hidden>
          <label class="dropzone" id="dropzone">
            <input type="file" accept=".csv,.txt,text/csv,text/plain" hidden />
            <i data-lucide="cloud-upload"></i>
            <strong>Kéo thả file CSV vào đây</strong>
            <span>hoặc bấm để chọn file (UTF-8)</span>
            <span class="dropzone__file"></span>
          </label>
          <p class="hint" style="margin-top:8px">
            Thứ tự cột: <code>word, ipa, meaning, example, example_vi, pos</code> (hoặc thêm cột <code>topic</code> ở đầu nếu phân loại nhiều chủ đề).
            <button type="button" class="link-btn" data-download-sample><i data-lucide="download"></i>Tải file mẫu</button>
          </p>
        </div>

        <div class="import-preview" id="import-preview"></div>

        <label class="checkbox"><input type="checkbox" id="skip-dup" checked /> Bỏ qua từ đã có trong bộ thẻ</label>

        <div class="modal__actions">
          <button type="button" class="btn btn--ghost" data-modal-close>Huỷ</button>
          <button type="button" class="btn btn--primary" id="import-submit" disabled><i data-lucide="download"></i>Nhập thẻ</button>
        </div>`,
      onMount(el, close) {
        const deckSelect = el.querySelector('#import-deck');
        const textarea = el.querySelector('#import-text');
        const hintEl = el.querySelector('#import-hint');
        const preview = el.querySelector('#import-preview');
        const submit = el.querySelector('#import-submit');
        const skipDup = el.querySelector('#skip-dup');
        const dropzone = el.querySelector('#dropzone');
        const fileInput = dropzone.querySelector('input');

        const existingWordsFor = (targetId) => {
          const d = FC.store.getDeck(targetId);
          return new Set((d?.cards || []).map((c) => c.word.toLowerCase()));
        };

        const toImportSingle = () => {
          const existing = existingWordsFor(selectedTarget);
          return (parsed.cards || []).filter((c) => !(skipDup.checked && existing.has(c.word.toLowerCase())));
        };

        function refresh() {
          selectedTarget = deckSelect.value;
          const isMulti = selectedTarget === '__multi__';
          textarea.placeholder = isMulti ? SAMPLE_MULTI_TEXT : SAMPLE_TEXT;
          if (hintEl) {
            hintEl.firstChild.textContent = isMulti
              ? 'Định dạng nhiều chủ đề: chủ đề | từ vựng | phiên âm | nghĩa | ví dụ | dịch | loại từ. '
              : 'Hỗ trợ dạng ngắn từ | nghĩa hoặc đầy đủ từ | phiên âm | nghĩa | ví dụ | dịch | loại từ (hỗ trợ tab Excel). ';
          }

          const text = source === 'text' ? textarea.value : fileText;
          if (!text.trim()) {
            parsed = { cards: [], groups: [], totalCards: 0, errors: [] };
          } else if (isMulti) {
            const res = FC.utils.parseMultiTopicImport(text);
            parsed = { ...res, cards: [] };
          } else {
            const res = FC.utils.parseImport(text);
            parsed = { ...res, groups: [], totalCards: res.cards.length };
          }

          if (isMulti) {
            const allCards = parsed.groups.flatMap((g) => g.cards.map((c) => ({ ...c, _topic: g.topic })));
            let dupCount = 0;
            parsed.groups.forEach((g) => {
              const target = FC.store.getDecks().find((d) => d.name.trim().toLowerCase() === g.topic.trim().toLowerCase());
              const ex = new Set((target?.cards || []).map((c) => c.word.toLowerCase()));
              dupCount += g.cards.filter((c) => ex.has(c.word.toLowerCase())).length;
            });
            const count = skipDup.checked ? Math.max(0, parsed.totalCards - dupCount) : parsed.totalCards;
            submit.disabled = count === 0;
            submit.innerHTML = `<i data-lucide="download"></i>Nhập ${count || ''} thẻ (${parsed.groups.length} chủ đề)`;

            if (!allCards.length && !parsed.errors.length) {
              preview.innerHTML = '';
            } else {
              const rows = allCards.slice(0, 5);
              preview.innerHTML = `
                <div class="import-preview__summary">
                  <span class="tag tag--ok"><i data-lucide="circle-check"></i>${parsed.totalCards} thẻ · ${parsed.groups.length} chủ đề</span>
                  ${dupCount ? `<span class="tag tag--warn"><i data-lucide="copy"></i>${dupCount} từ trùng</span>` : ''}
                  ${parsed.errors.length ? `<span class="tag tag--err" title="${esc(parsed.errors.map((e) => `Dòng ${e.line}`).join(', '))}"><i data-lucide="circle-alert"></i>${parsed.errors.length} dòng lỗi</span>` : ''}
                </div>
                ${rows.length ? `
                  <table class="preview-table">
                    <thead><tr><th>Chủ đề</th><th>Từ vựng</th><th>Phiên âm</th><th>Nghĩa</th></tr></thead>
                    <tbody>
                      ${rows.map((c) => `<tr><td>${esc(c._topic)}</td><td>${esc(c.word)}</td><td>${esc(c.ipa)}</td><td>${esc(c.meaning)}</td></tr>`).join('')}
                    </tbody>
                  </table>
                  ${allCards.length > rows.length ? `<p class="preview-more">… và ${allCards.length - rows.length} thẻ khác</p>` : ''}` : ''}`;
            }
          } else {
            const existing = existingWordsFor(selectedTarget);
            const dupCount = parsed.cards.filter((c) => existing.has(c.word.toLowerCase())).length;
            const count = toImportSingle().length;

            submit.disabled = count === 0;
            submit.innerHTML = `<i data-lucide="download"></i>Nhập ${count || ''} thẻ`;

            if (!parsed.cards.length && !parsed.errors.length) {
              preview.innerHTML = '';
            } else {
              const rows = parsed.cards.slice(0, 5);
              preview.innerHTML = `
                <div class="import-preview__summary">
                  <span class="tag tag--ok"><i data-lucide="circle-check"></i>${parsed.cards.length} thẻ hợp lệ</span>
                  ${dupCount ? `<span class="tag tag--warn"><i data-lucide="copy"></i>${dupCount} từ trùng</span>` : ''}
                  ${parsed.errors.length ? `<span class="tag tag--err" title="${esc(parsed.errors.map((e) => `Dòng ${e.line}`).join(', '))}"><i data-lucide="circle-alert"></i>${parsed.errors.length} dòng lỗi (thiếu từ hoặc nghĩa)</span>` : ''}
                </div>
                ${rows.length ? `
                  <table class="preview-table">
                    <thead><tr><th>Từ vựng</th><th>Phiên âm</th><th>Nghĩa</th><th>Ví dụ</th></tr></thead>
                    <tbody>
                      ${rows.map((c) => `<tr><td>${esc(c.word)}</td><td>${esc(c.ipa)}</td><td>${esc(c.meaning)}</td><td>${esc(c.example)}</td></tr>`).join('')}
                    </tbody>
                  </table>
                  ${parsed.cards.length > rows.length ? `<p class="preview-more">… và ${parsed.cards.length - rows.length} thẻ khác</p>` : ''}` : ''}`;
            }
          }
          renderIcons();
        }

        // Tabs
        el.querySelectorAll('[data-tab]').forEach((tab) => {
          tab.addEventListener('click', () => {
            source = tab.dataset.tab;
            el.querySelectorAll('[data-tab]').forEach((t) => t.classList.toggle('is-active', t === tab));
            el.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== source; });
            refresh();
          });
        });

        deckSelect.addEventListener('change', refresh);
        textarea.addEventListener('input', debounce(refresh, 150));
        skipDup.addEventListener('change', refresh);

        el.querySelector('[data-fill-sample]').addEventListener('click', () => {
          textarea.value = deckSelect.value === '__multi__' ? SAMPLE_MULTI_TEXT : SAMPLE_TEXT;
          refresh();
          textarea.focus();
        });
        el.querySelector('[data-download-sample]').addEventListener('click', (e) => {
          e.preventDefault();
          FC.utils.downloadText('threestick-education-mau.csv', SAMPLE_CSV);
        });

        // File
        function readFile(file) {
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            fileText = String(reader.result || '');
            dropzone.querySelector('.dropzone__file').textContent = `📄 ${file.name}`;
            refresh();
          };
          reader.onerror = () => toast('Không đọc được file', 'error');
          reader.readAsText(file, 'UTF-8');
        }
        fileInput.addEventListener('change', () => readFile(fileInput.files[0]));
        ['dragenter', 'dragover'].forEach((type) => dropzone.addEventListener(type, (e) => {
          e.preventDefault();
          dropzone.classList.add('is-dragover');
        }));
        ['dragleave', 'drop'].forEach((type) => dropzone.addEventListener(type, (e) => {
          e.preventDefault();
          dropzone.classList.remove('is-dragover');
        }));
        dropzone.addEventListener('drop', (e) => readFile(e.dataTransfer.files[0]));

        submit.addEventListener('click', () => {
          if (selectedTarget === '__multi__') {
            if (!parsed.groups.length) return;
            const res = FC.store.importMultiTopic(parsed.groups, skipDup.checked);
            close();
            toast(`Đã nhập ${res.cardsAdded} thẻ vào ${parsed.groups.length} chủ đề${res.decksCreated ? ` (tạo mới ${res.decksCreated})` : ''}`, 'success');
            if (onDone) onDone();
            return;
          }
          const list = toImportSingle();
          const deck = FC.store.getDeck(selectedTarget);
          if (!list.length || !deck) return;
          FC.store.addCards(selectedTarget, list);
          close();
          toast(`Đã nhập ${list.length} thẻ vào "${deck.name}"`, 'success');
          if (onDone) onDone();
        });
      },
    });
  }

  FC.forms = { openDeckForm, openCardForm, openImport };
})(window.FC);
