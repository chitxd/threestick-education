/* ==========================================================================
   utils.js — Các hàm tiện ích dùng chung
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  /** Tạo id ngắn, đủ duy nhất cho dữ liệu cục bộ */
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  /** Chống XSS khi chèn chuỗi người dùng vào HTML */
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESC_MAP[c]);
  const escapeRegExp = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  /** Fisher–Yates shuffle (không làm thay đổi mảng gốc) */
  function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /** Khoá ngày theo giờ địa phương: YYYY-MM-DD */
  function dateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addDays(date, n) {
    const d = new Date(date);
    d.setDate(d.getDate() + n);
    return d;
  }

  function debounce(fn, wait = 200) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), wait);
    };
  }

  /** Render lại các icon Lucide (<i data-lucide="...">) */
  function renderIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  /** Thông báo ngắn ở cuối màn hình */
  function toast(message, type = 'default') {
    const host = document.getElementById('toast-root');
    if (!host) return;
    const icon = { success: 'circle-check', error: 'circle-alert' }[type] || 'info';
    const el = document.createElement('div');
    el.className = `toast toast--${type}`;
    el.setAttribute('role', 'status');
    el.innerHTML = `<i data-lucide="${icon}"></i><span>${escapeHtml(message)}</span>`;
    host.appendChild(el);
    renderIcons();
    setTimeout(() => {
      el.classList.add('is-leaving');
      el.addEventListener('animationend', () => el.remove(), { once: true });
      setTimeout(() => el.remove(), 400); // dự phòng khi tắt animation
    }, 2600);
  }

  /** Bôi đậm từ vựng trong câu ví dụ (đã escape an toàn) */
  function highlight(text, word) {
    const safe = escapeHtml(text);
    if (!word) return safe;
    const re = new RegExp(`\\b(${escapeRegExp(escapeHtml(word.trim()))}\\w*)`, 'gi');
    return safe.replace(re, '<mark>$1</mark>');
  }

  /* ---------------- Loại từ ---------------- */
  const POS = [
    { value: '', label: '— Không chọn —' },
    { value: 'n', label: 'Danh từ (n)' },
    { value: 'v', label: 'Động từ (v)' },
    { value: 'adj', label: 'Tính từ (adj)' },
    { value: 'adv', label: 'Trạng từ (adv)' },
    { value: 'prep', label: 'Giới từ (prep)' },
    { value: 'conj', label: 'Liên từ (conj)' },
    { value: 'pron', label: 'Đại từ (pron)' },
    { value: 'interj', label: 'Thán từ (interj)' },
    { value: 'phr', label: 'Cụm từ (phr)' },
    { value: 'idiom', label: 'Thành ngữ (idiom)' },
  ];
  const POS_VALUES = POS.map((p) => p.value).filter(Boolean);

  function normalizePos(pos) {
    const p = String(pos || '').trim().toLowerCase().replace(/[().]/g, '');
    const alias = { noun: 'n', verb: 'v', adjective: 'adj', adverb: 'adv', phrase: 'phr' };
    const v = alias[p] || p;
    return POS_VALUES.includes(v) ? v : '';
  }

  function normalizeIpa(ipa) {
    const s = String(ipa || '').trim();
    if (!s) return '';
    if (/^[/[]/.test(s)) return s;
    return `/${s}/`;
  }

  /* ---------------- Import: CSV / văn bản ---------------- */

  function detectDelimiter(text) {
    const firstLine = text.split(/\r?\n/).find((l) => l.trim()) || '';
    const candidates = ['|', '\t', ';', ','];
    let best = ',';
    let max = 0;
    candidates.forEach((d) => {
      const count = firstLine.split(d).length - 1;
      if (count > max) { max = count; best = d; }
    });
    return best;
  }

  /**
   * Phân tích văn bản có dấu phân cách (|, tab, ;, ,).
   * Dấu ngoặc kép chỉ có tác dụng khi đứng đầu ô (chuẩn CSV),
   * nên câu ví dụ có chứa "..." ở giữa vẫn an toàn.
   */
  function parseDelimited(input) {
    const text = String(input || '').replace(/^\uFEFF/, '');
    const delimiter = detectDelimiter(text);
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inQuotes) {
        if (c === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false;
        } else field += c;
      } else if (c === '"' && field.trim() === '') {
        inQuotes = true;
        field = '';
      } else if (c === delimiter) {
        row.push(field); field = '';
      } else if (c === '\n') {
        row.push(field); rows.push(row); row = []; field = '';
      } else if (c !== '\r') {
        field += c;
      }
    }
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    return rows.filter((r) => r.some((f) => f.trim() !== '') && !r[0].trim().startsWith('#'));
  }

  const HEADER_WORDS = ['word', 'từ vựng', 'tu vung', 'term', 'vocabulary', 'từ', 'english'];
  const TOPIC_HEADER_WORDS = ['topic', 'chủ đề', 'chu de', 'deck', 'bộ thẻ', 'bo the', 'category'];
  const POS_PREFIX = /^(?:\(\s*(n|v|adj|adv|prep|conj|pron|interj|phr|idiom)\.?\s*\)|(n|v|adj|adv|prep|conj|pron|interj|phr|idiom)\.)\s*/i;

  function parseCardColumns(f, lineNum) {
    let word = '';
    let ipa = '';
    let meaningRaw = '';
    let example = '';
    let exampleVi = '';
    let posRaw = '';

    if (f.length === 2) {
      [word, meaningRaw] = f;
    } else if (f.length === 3) {
      word = f[0];
      const second = f[1];
      if (/^[/[]/.test(second)) {
        ipa = second;
        meaningRaw = f[2];
      } else if (normalizePos(second)) {
        posRaw = second;
        meaningRaw = f[2];
      } else {
        meaningRaw = second;
        example = f[2];
      }
    } else {
      [word, ipa = '', meaningRaw = '', example = '', exampleVi = '', posRaw = ''] = f;
    }

    if (!word || !meaningRaw) return null;

    let meaning = meaningRaw;
    let pos = normalizePos(posRaw);
    const m = meaning.match(POS_PREFIX);
    if (m) {
      if (!pos) pos = normalizePos(m[1] || m[2]);
      meaning = meaning.slice(m[0].length);
    }
    return { word, ipa: normalizeIpa(ipa), pos, meaning, example, exampleVi };
  }

  /**
   * Chuyển các dòng thành dữ liệu thẻ.
   * Hỗ trợ 2 cột (từ | nghĩa), 3 cột, hoặc >=4 cột (từ | phiên âm | nghĩa | ví dụ | dịch | loại từ).
   */
  function rowsToCards(rows) {
    const cards = [];
    const errors = [];
    rows.forEach((raw, i) => {
      const f = raw.map((s) => s.trim());
      if (i === 0 && HEADER_WORDS.includes(f[0].toLowerCase())) return;
      const card = parseCardColumns(f, i + 1);
      if (!card) {
        errors.push({ line: i + 1, text: raw.join(' | ') });
        return;
      }
      cards.push(card);
    });
    return { cards, errors };
  }

  const parseImport = (text) => rowsToCards(parseDelimited(text));

  /**
   * Phân tích danh sách nhiều chủ đề: topic | word | ipa | meaning | example | example_vi | pos
   */
  function parseMultiTopicImport(text) {
    const rows = parseDelimited(text);
    const groupsMap = new Map();
    const errors = [];
    let totalCards = 0;

    rows.forEach((raw, i) => {
      const f = raw.map((s) => s.trim());
      if (i === 0 && TOPIC_HEADER_WORDS.includes(f[0].toLowerCase())) return;
      const topic = f[0];
      const rest = f.slice(1);
      if (!topic || rest.length < 2) {
        errors.push({ line: i + 1, text: raw.join(' | ') });
        return;
      }
      const card = parseCardColumns(rest, i + 1);
      if (!card) {
        errors.push({ line: i + 1, text: raw.join(' | ') });
        return;
      }
      const key = topic.toLowerCase();
      if (!groupsMap.has(key)) groupsMap.set(key, { topic, cards: [] });
      groupsMap.get(key).cards.push(card);
      totalCards += 1;
    });

    return { groups: Array.from(groupsMap.values()), totalCards, errors };
  }

  function csvEscape(val) {
    const s = String(val ?? '');
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  }

  function cardsToCsv(cards, topicName = '') {
    const hasTopic = Boolean(topicName);
    const header = hasTopic ? 'topic,word,ipa,meaning,example,example_vi,pos' : 'word,ipa,meaning,example,example_vi,pos';
    const lines = cards.map((c) => {
      const cols = [c.word, c.ipa, c.meaning, c.example, c.exampleVi, c.pos];
      if (hasTopic) cols.unshift(topicName);
      return cols.map(csvEscape).join(',');
    });
    return [header, ...lines].join('\n');
  }

  function decksToCsv(decks) {
    const lines = ['topic,word,ipa,meaning,example,example_vi,pos'];
    (decks || []).forEach((deck) => {
      (deck.cards || []).forEach((c) => {
        lines.push([deck.name, c.word, c.ipa, c.meaning, c.example, c.exampleVi, c.pos].map(csvEscape).join(','));
      });
    });
    return lines.join('\n');
  }

  /** Tra cứu nhanh IPA, loại từ và câu ví dụ qua Dictionary API miễn phí */
  async function lookupWordInfo(word) {
    const clean = String(word || '').trim();
    if (!clean || typeof fetch !== 'function') return null;

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 6000) : null;

    try {
      const res = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`,
        controller ? { signal: controller.signal } : undefined
      );
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data) || !data.length) return null;

      let ipa = '';
      let pos = '';
      let example = '';

      for (const entry of data) {
        if (!ipa && entry.phonetic) ipa = entry.phonetic;
        if (!ipa && Array.isArray(entry.phonetics)) {
          const p = entry.phonetics.find((item) => item && item.text);
          if (p) ipa = p.text;
        }
        if (Array.isArray(entry.meanings)) {
          for (const m of entry.meanings) {
            if (!pos && m.partOfSpeech) pos = normalizePos(m.partOfSpeech);
            if (!example && Array.isArray(m.definitions)) {
              const d = m.definitions.find((def) => def && def.example);
              if (d) example = d.example;
            }
            if (ipa && pos && example) break;
          }
        }
        if (ipa && pos && example) break;
      }

      if (!ipa && !pos && !example) return null;
      return {
        ipa: normalizeIpa(ipa),
        pos,
        example: String(example || '').trim(),
      };
    } catch (_) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  /** Tải xuống một file văn bản */
  function downloadText(filename, content, mime = 'text/csv;charset=utf-8') {
    const blob = new Blob(['\uFEFF' + content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ---------------- UI helpers ---------------- */
  const ui = {
    emptyState({ icon = 'inbox', title, text = '', actions = '' }) {
      return `
        <div class="empty-state">
          <div class="empty-state__icon"><i data-lucide="${icon}"></i></div>
          <h3>${escapeHtml(title)}</h3>
          ${text ? `<p>${escapeHtml(text)}</p>` : ''}
          ${actions ? `<div class="empty-state__actions">${actions}</div>` : ''}
        </div>`;
    },
    notFound() {
      return `
        <section class="page">
          ${ui.emptyState({
            icon: 'search-x',
            title: 'Không tìm thấy bộ thẻ',
            text: 'Bộ thẻ này có thể đã bị xoá hoặc đường dẫn không đúng.',
            actions: '<a class="btn btn--primary" href="#/"><i data-lucide="arrow-left"></i>Về trang chủ</a>',
          })}
        </section>`;
    },
  };

  FC.utils = {
    uid,
    escapeHtml,
    shuffle,
    dateKey,
    addDays,
    debounce,
    renderIcons,
    toast,
    highlight,
    POS,
    normalizePos,
    normalizeIpa,
    parseDelimited,
    rowsToCards,
    parseImport,
    parseMultiTopicImport,
    cardsToCsv,
    decksToCsv,
    lookupWordInfo,
    downloadText,
  };
  FC.ui = ui;
})(window.FC);
