/* ==========================================================================
   views/settings.js — Màn hình Cài đặt (Hồ sơ, Mục tiêu, Âm thanh, Sao lưu)
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, renderIcons, toast, downloadText } = FC.utils;
  const RATES = [
    { value: 0.75, label: '0.75x (Chậm)' },
    { value: 0.95, label: '0.95x (Chuẩn)' },
    { value: 1.1, label: '1.1x (Nhanh)' },
    { value: 1.25, label: '1.25x (Rất nhanh)' },
  ];

  function mount(root) {
    function render() {
      const s = FC.store.getSettings();
      document.title = 'Cài đặt — ThreeStick Education';

      root.innerHTML = `
        <section class="page">
          <header class="page-head">
            <div>
              <span class="eyebrow">TÙY CHỈNH HỆ THỐNG</span>
              <h1 class="page-title">Cài đặt & Hồ sơ</h1>
              <p class="page-subtitle">Cá nhân hóa mục tiêu học tập, giọng đọc và sao lưu dữ liệu của bạn.</p>
            </div>
          </header>

          <div class="settings-grid">
            <form class="card settings-card" id="profile-form">
              <div class="card__head">
                <div>
                  <h2 class="card__title">Hồ sơ & Mục tiêu học tập</h2>
                  <p class="card__sub">Hiển thị trực tiếp trên Trang chủ</p>
                </div>
              </div>
              <div class="form">
                <div class="form-row">
                  <label class="field">
                    <span class="field__label">Tên hiển thị</span>
                    <input class="input" name="userName" maxlength="40" value="${esc(s.userName || 'Vocabulary Explorer')}" required />
                  </label>
                  <label class="field">
                    <span class="field__label">Username</span>
                    <input class="input" name="username" maxlength="30" value="${esc(s.username || 'threestick_edu')}" required />
                  </label>
                </div>
                <label class="field">
                  <span class="field__label">Mục tiêu cá nhân</span>
                  <input class="input" name="learningGoal" maxlength="100" value="${esc(s.learningGoal || 'Trở thành bậc thầy từ vựng tiếng Anh!')}" required />
                </label>
                <label class="field">
                  <span class="field__label">Mục tiêu lượt học mỗi ngày</span>
                  <input class="input" type="number" name="dailyGoal" min="5" max="200" value="${Number(s.dailyGoal) || 20}" required />
                </label>
                <div style="display:flex;justify-content:flex-end">
                  <button type="submit" class="btn btn--primary"><i data-lucide="check"></i>Lưu hồ sơ</button>
                </div>
              </div>
            </form>

            <div class="card settings-card">
              <div class="card__head">
                <div>
                  <h2 class="card__title">Phát âm & Giao diện</h2>
                  <p class="card__sub">Web Speech API & Chế độ Sáng / Tối</p>
                </div>
                <button type="button" class="btn btn--secondary btn--sm" data-action="test-voice">
                  <i data-lucide="volume-2"></i>Nghe thử
                </button>
              </div>

              <div class="settings-block">
                <span class="field__label">Giọng đọc mặc định</span>
                <div class="settings-choices">
                  <button type="button" class="btn ${s.voice === 'en-US' ? 'btn--primary' : 'btn--ghost'}" data-voice="en-US">
                    Anh - Mỹ (en-US)
                  </button>
                  <button type="button" class="btn ${s.voice === 'en-GB' ? 'btn--primary' : 'btn--ghost'}" data-voice="en-GB">
                    Anh - Anh (en-GB)
                  </button>
                </div>
              </div>

              <div class="settings-block">
                <span class="field__label">Tốc độ đọc</span>
                <div class="settings-choices">
                  ${RATES.map(
                    (r) => `
                    <button type="button" class="btn btn--sm ${Number(s.rate) === r.value ? 'btn--primary' : 'btn--ghost'}" data-rate="${r.value}">
                      ${r.label}
                    </button>`
                  ).join('')}
                </div>
              </div>

              <div class="settings-block">
                <span class="field__label">Giao diện hiển thị</span>
                <div class="settings-choices">
                  <button type="button" class="btn ${s.theme === 'light' ? 'btn--primary' : 'btn--ghost'}" data-theme-set="light">
                    <i data-lucide="sun"></i>Chế độ Sáng
                  </button>
                  <button type="button" class="btn ${s.theme === 'dark' ? 'btn--primary' : 'btn--ghost'}" data-theme-set="dark">
                    <i data-lucide="moon"></i>Chế độ Tối
                  </button>
                </div>
              </div>
            </div>

            <div class="card settings-card settings-card--full">
              <div class="card__head">
                <div>
                  <h2 class="card__title">Quản lý dữ liệu & Sao lưu</h2>
                  <p class="card__sub">Toàn bộ dữ liệu được lưu cục bộ trong <code>LocalStorage</code></p>
                </div>
              </div>
              <div class="settings-choices">
                <button type="button" class="btn btn--primary" data-action="export-json">
                  <i data-lucide="download"></i>Xuất file sao lưu (.json)
                </button>
                <label class="btn btn--secondary" style="cursor:pointer">
                  <input type="file" accept=".json,application/json" id="import-json-input" hidden />
                  <i data-lucide="upload"></i>Khôi phục từ file (.json)
                </label>
                <button type="button" class="btn btn--ghost" data-action="restore-samples">
                  <i data-lucide="package-plus"></i>Nạp thêm bộ thẻ mẫu bị thiếu
                </button>
              </div>
            </div>
          </div>
        </section>`;

      renderIcons();
    }

    root.addEventListener('submit', (e) => {
      if (e.target.id !== 'profile-form') return;
      e.preventDefault();
      const fd = new FormData(e.target);
      const userName = String(fd.get('userName') || '').trim() || 'Vocabulary Explorer';
      const username = String(fd.get('username') || '').trim().replace(/^@+/, '') || 'threestick_edu';
      const learningGoal = String(fd.get('learningGoal') || '').trim() || 'Trở thành bậc thầy từ vựng tiếng Anh!';
      const dailyGoal = Math.min(200, Math.max(5, Number(fd.get('dailyGoal')) || 20));
      FC.store.updateSettings({ userName, username, learningGoal, dailyGoal });
      toast('Đã cập nhật hồ sơ & mục tiêu học tập', 'success');
      render();
    });

    root.addEventListener('click', (e) => {
      const voiceBtn = e.target.closest('[data-voice]');
      if (voiceBtn) {
        const voice = voiceBtn.dataset.voice;
        FC.store.updateSettings({ voice });
        toast(voice === 'en-GB' ? 'Đã chọn giọng Anh-Anh (UK)' : 'Đã chọn giọng Anh-Mỹ (US)', 'success');
        render();
        return;
      }

      const rateBtn = e.target.closest('[data-rate]');
      if (rateBtn) {
        const rate = Number(rateBtn.dataset.rate);
        FC.store.updateSettings({ rate });
        toast(`Đã đặt tốc độ đọc ${rate}x`, 'success');
        render();
        return;
      }

      const themeBtn = e.target.closest('[data-theme-set]');
      if (themeBtn) {
        const theme = themeBtn.dataset.themeSet;
        document.documentElement.classList.add('theme-transition');
        FC.store.updateSettings({ theme });
        setTimeout(() => document.documentElement.classList.remove('theme-transition'), 380);
        render();
        return;
      }

      const actionBtn = e.target.closest('[data-action]');
      if (!actionBtn) return;

      if (actionBtn.dataset.action === 'test-voice') {
        FC.speech.speak('Practice makes perfect every single day.', actionBtn);
      } else if (actionBtn.dataset.action === 'export-json') {
        const date = FC.utils.dateKey();
        downloadText(`threestick-education-backup-${date}.json`, FC.store.exportData(), 'application/json;charset=utf-8');
        toast('Đã tải xuống bản sao lưu dữ liệu', 'success');
      } else if (actionBtn.dataset.action === 'restore-samples') {
        const added = FC.store.restoreSampleDecks();
        toast(
          added ? `Đã nạp thêm ${added} bộ thẻ mẫu` : 'Tất cả bộ thẻ mẫu đều đã có sẵn',
          added ? 'success' : 'default'
        );
      }
    });

    root.addEventListener('change', (e) => {
      if (e.target.id !== 'import-json-input') return;
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const ok = await FC.modal.confirm({
            title: 'Khôi phục dữ liệu?',
            message: 'Dữ liệu hiện tại sẽ được thay thế bằng dữ liệu trong file sao lưu JSON này.',
            confirmText: 'Khôi phục ngay',
          });
          if (!ok) return;
          const count = FC.store.importData(String(reader.result || ''));
          toast(`Đã khôi phục ${count} bộ thẻ thành công`, 'success');
          render();
        } catch (err) {
          toast('File JSON không hợp lệ hoặc bị hỏng', 'error');
        }
      };
      reader.readAsText(file, 'UTF-8');
      e.target.value = '';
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
  FC.views.settings = { mount };
})(window.FC);
