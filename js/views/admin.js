/* ==========================================================================
   views/admin.js — Bảng điều khiển Admin (#/admin): Thông báo, Kho từ & Thành viên
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc, toast, renderIcons, POS } = FC.utils;

  function mount(root) {
    let activeTab = 'site';
    let members = [];
    let membersLoaded = false;
    let membersLoading = false;
    let memberQuery = '';
    let overrideQuery = '';
    let selectedTopic = FC.topicRegistry?.getTopics?.()[0]?.id || 'family';
    let overrideAction = 'upsert';

    async function fetchMembers(force = false) {
      if (!FC.cloud?.isAdmin?.() || membersLoading) return;
      if (membersLoaded && !force) return;
      membersLoading = true;
      render();
      try {
        members = await FC.cloud.listMembers();
        membersLoaded = true;
      } catch (err) {
        toast(err?.message || 'Không tải được danh sách thành viên', 'error');
      } finally {
        membersLoading = false;
        render();
      }
    }

    function renderSiteTab() {
      const site = FC.cloud.getSiteSettings() || {
        announcement_enabled: false,
        announcement_title: 'Chào mừng đến với ThreeStick Education!',
        announcement_body: '',
        announcement_type: 'info',
        hero_badge: '✦ YOUR LEARNING JOURNEY',
        hero_accent: 'Mỗi ngày tiến bộ một chút!',
        hero_desc: 'Học từ vựng thông minh, ghi nhớ lâu hơn với Flashcard 3D và thuật toán lặp lại ngắt quãng.',
        default_daily_goal: 20,
      };

      return `
        <form class="card form" id="admin-site-form" novalidate>
          <div class="card__head">
            <div>
              <h2 class="card__title">Thông báo Trang chủ & Cấu hình chung</h2>
              <p class="card__sub">Thay đổi áp dụng trực tiếp cho mọi học viên và Khách truy cập trang web</p>
            </div>
            <label class="toggle-chip">
              <input type="checkbox" name="announcement_enabled" ${site.announcement_enabled ? 'checked' : ''} />
              <span>Hiển thị thông báo</span>
            </label>
          </div>

          <div class="form-row">
            <label class="field">
              <span class="field__label">Tiêu đề thông báo</span>
              <input class="input" name="announcement_title" maxlength="120" value="${esc(site.announcement_title || '')}" placeholder="VD: Cập nhật 5.000 từ vựng chuẩn!" />
            </label>
            <label class="field">
              <span class="field__label">Kiểu hiển thị</span>
              <select class="input" name="announcement_type">
                <option value="info" ${site.announcement_type === 'info' ? 'selected' : ''}>Thông tin (Kim cương xanh)</option>
                <option value="success" ${site.announcement_type === 'success' ? 'selected' : ''}>Tin vui / Sự kiện (Xanh lá)</option>
                <option value="warning" ${site.announcement_type === 'warning' ? 'selected' : ''}>Lưu ý (Vàng Gold)</option>
                <option value="danger" ${site.announcement_type === 'danger' ? 'selected' : ''}>Khẩn / Bảo trì (Đỏ Redstone)</option>
              </select>
            </label>
          </div>

          <label class="field">
            <span class="field__label">Nội dung thông báo trang chủ</span>
            <textarea class="input textarea" name="announcement_body" rows="2" maxlength="400" placeholder="Nhập thông báo gửi tới toàn bộ học viên...">${esc(site.announcement_body || '')}</textarea>
          </label>

          <hr class="admin-sep" />

          <div class="form-row">
            <label class="field">
              <span class="field__label">Nhãn Hero Banner</span>
              <input class="input" name="hero_badge" maxlength="80" value="${esc(site.hero_badge || '✦ YOUR LEARNING JOURNEY')}" />
            </label>
            <label class="field">
              <span class="field__label">Mục tiêu lượt học mặc định / ngày</span>
              <input class="input" type="number" name="default_daily_goal" min="5" max="200" value="${Number(site.default_daily_goal) || 20}" />
            </label>
          </div>

          <label class="field">
            <span class="field__label">Dòng nhấn mạnh trang chủ</span>
            <input class="input" name="hero_accent" maxlength="120" value="${esc(site.hero_accent || '')}" />
          </label>

          <label class="field">
            <span class="field__label">Mô tả Hero Banner</span>
            <textarea class="input textarea" name="hero_desc" rows="2" maxlength="300">${esc(site.hero_desc || '')}</textarea>
          </label>

          <div class="modal__actions">
            <button type="submit" class="btn btn--primary" id="admin-site-save">
              <i data-lucide="save"></i>Lưu & Áp dụng ngay
            </button>
          </div>
        </form>`;
    }

    function renderCatalogTab() {
      const topics = FC.topicRegistry?.getTopics?.() || [];
      const overrides = FC.cloud.getCatalogOverrides() || [];
      const q = overrideQuery.trim().toLowerCase();
      const filtered = overrides.filter((o) =>
        !q ||
        String(o.word || '').toLowerCase().includes(q) ||
        String(o.meaning || '').toLowerCase().includes(q) ||
        String(o.topic_id || '').toLowerCase().includes(q)
      );
      const isNewTopic = selectedTopic === '__new__';

      return `
        <div class="admin-catalog-grid">
          <form class="card form" id="admin-vocab-form" novalidate>
            <div class="card__head">
              <div>
                <h2 class="card__title">Quản lý Kho Từ Chung</h2>
                <p class="card__sub">Thêm từ mới, chỉnh sửa từ hiện có hoặc ẩn từ cho toàn bộ học viên</p>
              </div>
              <span class="badge badge--blue">${FC.topicRegistry?.getTotalWordCount?.().toLocaleString('vi-VN') || '5.000'} từ</span>
            </div>

            <div class="form-row">
              <label class="field">
                <span class="field__label">Chủ đề đích <em>*</em></span>
                <select class="input" name="topic_id" id="admin-topic-select">
                  ${topics.map((t) => `<option value="${esc(t.id)}" ${t.id === selectedTopic ? 'selected' : ''}>#${String(t.order).padStart(2, '0')} ${esc(t.name)} (${t.words.length} từ)</option>`).join('')}
                  <option value="__new__" ${isNewTopic ? 'selected' : ''}>+ Tạo chủ đề chung mới...</option>
                </select>
              </label>

              <label class="field">
                <span class="field__label">Thao tác</span>
                <select class="input" name="action" id="admin-vocab-action">
                  <option value="upsert" ${overrideAction === 'upsert' ? 'selected' : ''}>Thêm mới / Cập nhật từ</option>
                  <option value="hide" ${overrideAction === 'hide' ? 'selected' : ''}>Ẩn từ khỏi kho chung</option>
                </select>
              </label>
            </div>

            <div id="admin-new-topic-fields" ${isNewTopic ? '' : 'hidden'}>
              <div class="form-row">
                <label class="field">
                  <span class="field__label">Mã chủ đề mới (slug) <em>*</em></span>
                  <input class="input" name="new_topic_id" id="admin-new-topic-id" placeholder="VD: ielts-speaking" />
                </label>
                <label class="field">
                  <span class="field__label">Tên chủ đề hiển thị <em>*</em></span>
                  <input class="input" name="deck_name" id="admin-new-deck-name" placeholder="VD: IELTS Speaking Band 8" />
                </label>
              </div>
              <div class="form-row">
                <label class="field">
                  <span class="field__label">Mô tả ngắn</span>
                  <input class="input" name="deck_description" placeholder="Chủ đề bổ sung bởi Admin" />
                </label>
                <label class="field">
                  <span class="field__label">Màu chủ đề</span>
                  <select class="input" name="deck_color">
                    ${FC.store.DECK_COLORS.map((c) => `<option value="${c}">${c}</option>`).join('')}
                  </select>
                </label>
              </div>
            </div>

            <div class="form-row">
              <label class="field">
                <span class="field__label">Từ vựng tiếng Anh <em>*</em></span>
                <div class="autofill-row">
                  <input class="input" name="word" id="admin-word" maxlength="80" autocomplete="off" placeholder="VD: resilience" required />
                  <button type="button" class="btn btn--secondary btn--sm" id="admin-autofill-ipa">
                    <i data-lucide="wand-2"></i><span>Tự điền IPA</span>
                  </button>
                </div>
              </label>
              <label class="field" id="admin-meaning-wrap" ${overrideAction === 'hide' ? 'hidden' : ''}>
                <span class="field__label">Nghĩa tiếng Việt <em>*</em></span>
                <input class="input" name="meaning" id="admin-meaning" maxlength="160" placeholder="VD: khả năng phục hồi, kiên cường" />
              </label>
            </div>

            <div id="admin-detail-fields" ${overrideAction === 'hide' ? 'hidden' : ''}>
              <div class="form-row">
                <label class="field">
                  <span class="field__label">Phiên âm IPA</span>
                  <input class="input" name="ipa" id="admin-ipa" maxlength="80" placeholder="/rɪˈzɪliəns/" style="font-family:var(--font-ipa)" />
                </label>
                <label class="field">
                  <span class="field__label">Loại từ</span>
                  <select class="input" name="pos" id="admin-pos">
                    ${POS.map((p) => `<option value="${p.value}">${p.label}</option>`).join('')}
                  </select>
                </label>
              </div>

              <div class="form-row">
                <label class="field">
                  <span class="field__label">Câu ví dụ (EN)</span>
                  <textarea class="input textarea" name="example" id="admin-example" rows="2" maxlength="300"></textarea>
                </label>
                <label class="field">
                  <span class="field__label">Dịch ví dụ (VI)</span>
                  <textarea class="input textarea" name="example_vi" id="admin-example-vi" rows="2" maxlength="300"></textarea>
                </label>
              </div>
            </div>

            <div class="modal__actions">
              <button type="submit" class="btn btn--primary" id="admin-vocab-submit">
                <i data-lucide="upload-cloud"></i>Lưu lên Kho Chung
              </button>
            </div>
          </form>

          <div class="card">
            <div class="card__head">
              <div>
                <h2 class="card__title">Bản chỉnh sửa đang hoạt động (${overrides.length})</h2>
                <p class="card__sub">Các từ do Admin thêm, sửa hoặc ẩn trên Cloud</p>
              </div>
            </div>

            <div class="toolbar" style="margin-bottom:12px">
              <div class="search">
                <i data-lucide="search"></i>
                <input class="input" id="admin-override-search" type="search" placeholder="Tìm từ, nghĩa hoặc chủ đề..." value="${esc(overrideQuery)}" />
              </div>
            </div>

            ${filtered.length ? `
              <div class="admin-list">
                ${filtered.map((o) => `
                  <div class="admin-list__row">
                    <div class="admin-list__main">
                      <div class="admin-list__top">
                        <strong>${esc(o.word)}</strong>
                        <span class="badge ${o.action === 'hide' ? 'badge--warning' : 'badge--success'}">
                          ${o.action === 'hide' ? 'Đã ẩn' : esc(o.pos || 'n')}
                        </span>
                        <span class="badge badge--blue">${esc(o.topic_id)}</span>
                      </div>
                      ${o.action === 'hide'
                        ? '<p class="admin-list__sub">Đang bị ẩn khỏi kho từ chung</p>'
                        : `<p class="admin-list__sub">${esc(o.ipa)} — ${esc(o.meaning)}</p>`}
                    </div>
                    <div class="admin-list__actions">
                      ${o.action !== 'hide' ? `
                        <button type="button" class="icon-btn icon-btn--sm" data-edit-ov="${esc(o.id)}" title="Sửa nhanh">
                          <i data-lucide="pencil"></i>
                        </button>` : ''}
                      <button type="button" class="icon-btn icon-btn--sm icon-btn--danger" data-del-ov="${esc(o.id)}" title="Xóa chỉnh sửa / Khôi phục bản gốc">
                        <i data-lucide="trash-2"></i>
                      </button>
                    </div>
                  </div>`).join('')}
              </div>`
            : FC.ui.emptyState({
                icon: 'database',
                title: 'Chưa có chỉnh sửa kho từ nào trên Cloud',
                text: 'Bạn có thể thêm từ mới hoặc sửa từ trong biểu mẫu bên cạnh.',
              })}
          </div>
        </div>`;
    }

    function renderMembersTab() {
      const me = FC.cloud.getUser()?.id;
      const q = memberQuery.trim().toLowerCase();
      const filtered = members.filter((m) =>
        !q ||
        String(m.display_name || '').toLowerCase().includes(q) ||
        String(m.email || '').toLowerCase().includes(q) ||
        String(m.username || '').toLowerCase().includes(q)
      );

      return `
        <div class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">Quản lý Thành viên (${members.length})</h2>
              <p class="card__sub">Xem tiến độ, cấp quyền Admin hoặc khóa/mở khóa tài khoản học viên</p>
            </div>
            <button type="button" class="btn btn--secondary btn--sm" id="admin-refresh-members">
              <i data-lucide="refresh-cw"></i>Làm mới
            </button>
          </div>

          <div class="toolbar" style="margin-bottom:14px">
            <div class="search">
              <i data-lucide="search"></i>
              <input class="input" id="admin-member-search" type="search" placeholder="Tìm theo tên, @username hoặc email..." value="${esc(memberQuery)}" />
            </div>
          </div>

          ${membersLoading ? '<p class="page-subtitle">Đang tải danh sách thành viên...</p>' : filtered.length ? `
            <div class="admin-list">
              ${filtered.map((m) => {
                const isSelf = m.id === me;
                const lastSeen = m.last_seen_at ? new Date(m.last_seen_at).toLocaleDateString('vi-VN') : '—';
                return `
                  <div class="admin-list__row ${m.is_banned ? 'is-banned' : ''}">
                    <div class="admin-list__main">
                      <div class="admin-list__top">
                        <strong>${esc(m.display_name || 'Explorer')}</strong>
                        ${FC.ranks ? FC.ranks.renderBadge(Number(m.xp) || 0, { compact: true }) : ''}
                        <span class="badge ${m.is_admin ? 'badge--purple' : 'badge--blue'}">${m.is_admin ? 'Admin' : 'Thành viên'}</span>
                        ${m.is_banned ? '<span class="badge badge--warning">Đã khóa</span>' : ''}
                        ${isSelf ? '<span class="badge badge--success">Bạn</span>' : ''}
                      </div>
                      <p class="admin-list__sub">${esc(m.email || 'Chưa rõ email')} · @${esc(m.username || 'user')} · ${Number(m.xp || 0).toLocaleString('vi-VN')} XP · ${m.streak || 0} ngày streak · ${m.adventure_stars || 0}★ · Hoạt động: ${lastSeen}</p>
                    </div>
                    <div class="admin-list__actions">
                      ${isSelf ? '<span class="badge badge--blue">Tài khoản hiện tại</span>' : `
                        <button type="button" class="btn btn--ghost btn--sm" data-toggle-admin="${esc(m.id)}" data-make-admin="${m.is_admin ? '0' : '1'}">
                          <i data-lucide="${m.is_admin ? 'shield-off' : 'shield-check'}"></i>${m.is_admin ? 'Gỡ Admin' : 'Cấp Admin'}
                        </button>
                        <button type="button" class="btn ${m.is_banned ? 'btn--primary' : 'btn--danger'} btn--sm" data-toggle-ban="${esc(m.id)}" data-ban="${m.is_banned ? '0' : '1'}">
                          <i data-lucide="${m.is_banned ? 'unlock' : 'ban'}"></i>${m.is_banned ? 'Mở khóa' : 'Khóa'}
                        </button>
                      `}
                    </div>
                  </div>`;
              }).join('')}
            </div>`
          : FC.ui.emptyState({
              icon: 'users',
              title: 'Không tìm thấy thành viên phù hợp',
              text: 'Thử từ khoá khác hoặc bấm Làm mới.',
            })}
        </div>`;
    }

    function render() {
      document.title = 'Quản trị Admin — ThreeStick Education';

      if (!FC.cloud?.hasSession?.()) {
        root.innerHTML = `
          <section class="page">
            ${FC.ui.emptyState({
              icon: 'shield-alert',
              title: 'Khu vực dành cho Quản trị viên',
              text: 'Hãy đăng nhập bằng tài khoản Admin để tùy chỉnh thông báo trang chủ, kho từ vựng chung và thành viên.',
              actions: '<button type="button" class="btn btn--primary" id="admin-login-cta"><i data-lucide="log-in"></i>Đăng nhập Admin</button>',
            })}
          </section>`;
        renderIcons();
        return;
      }

      if (!FC.cloud.isAdmin()) {
        root.innerHTML = `
          <section class="page">
            ${FC.ui.emptyState({
              icon: 'lock',
              title: 'Tài khoản này chưa có quyền Admin',
              text: 'Nếu bạn là chủ sở hữu hệ thống và có mã kích hoạt Admin một lần, hãy nhập mã để mở khóa.',
              actions: '<button type="button" class="btn btn--primary" id="admin-claim-cta"><i data-lucide="key-round"></i>Kích hoạt quyền Admin</button><a class="btn btn--ghost" href="#/">Về trang chủ</a>',
            })}
          </section>`;
        renderIcons();
        return;
      }

      root.innerHTML = `
        <section class="page">
          <header class="page-head">
            <div>
              <span class="eyebrow">ADMIN CONTROL PANEL</span>
              <h1 class="page-title">Bảng điều khiển Quản trị viên</h1>
              <p class="page-subtitle">Tuỳ chỉnh trực tiếp thông báo trang chủ, kho từ vựng chung toàn hệ thống và thành viên.</p>
            </div>
            <div class="page-head__actions">
              <a href="#/" class="btn btn--ghost"><i data-lucide="home"></i>Xem Trang chủ</a>
            </div>
          </header>

          <div class="studio-tabs" role="tablist">
            <button type="button" class="tab ${activeTab === 'site' ? 'is-active' : ''}" data-admin-tab="site">
              <i data-lucide="megaphone"></i><span>Thông báo Trang chủ</span>
            </button>
            <button type="button" class="tab ${activeTab === 'catalog' ? 'is-active' : ''}" data-admin-tab="catalog">
              <i data-lucide="book-open"></i><span>Quản lý Kho từ</span>
            </button>
            <button type="button" class="tab ${activeTab === 'members' ? 'is-active' : ''}" data-admin-tab="members">
              <i data-lucide="users"></i><span>Quản lý Thành viên</span>
            </button>
          </div>

          <div id="admin-tab-body">
            ${activeTab === 'site' ? renderSiteTab() : activeTab === 'catalog' ? renderCatalogTab() : renderMembersTab()}
          </div>
        </section>`;
      renderIcons();
    }

    root.addEventListener('submit', async (e) => {
      if (e.target.id === 'admin-site-form') {
        e.preventDefault();
        const fd = new FormData(e.target);
        const btn = root.querySelector('#admin-site-save');
        if (btn) btn.disabled = true;
        try {
          await FC.cloud.saveSiteSettings({
            announcement_enabled: fd.get('announcement_enabled') === 'on',
            announcement_title: fd.get('announcement_title'),
            announcement_body: fd.get('announcement_body'),
            announcement_type: fd.get('announcement_type'),
            hero_badge: fd.get('hero_badge'),
            hero_accent: fd.get('hero_accent'),
            hero_desc: fd.get('hero_desc'),
            default_daily_goal: fd.get('default_daily_goal'),
          });
          toast('Đã lưu cấu hình & thông báo trang chủ lên hệ thống!', 'success');
          render();
        } catch (err) {
          toast(err?.message || 'Lưu thất bại', 'error');
          if (btn) btn.disabled = false;
        }
        return;
      }

      if (e.target.id === 'admin-vocab-form') {
        e.preventDefault();
        const fd = new FormData(e.target);
        const rawTopic = String(fd.get('topic_id') || '');
        const topicId = rawTopic === '__new__'
          ? String(fd.get('new_topic_id') || '').trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-')
          : rawTopic;
        const action = String(fd.get('action') || 'upsert');
        const word = String(fd.get('word') || '').trim();

        if (!topicId || !word) {
          toast('Vui lòng nhập đầy đủ Chủ đề và Từ vựng', 'error');
          return;
        }

        const btn = root.querySelector('#admin-vocab-submit');
        if (btn) btn.disabled = true;
        try {
          await FC.cloud.upsertCatalogOverride({
            action,
            topic_id: topicId,
            deck_name: rawTopic === '__new__' ? fd.get('deck_name') : '',
            deck_description: rawTopic === '__new__' ? fd.get('deck_description') : '',
            deck_color: rawTopic === '__new__' ? fd.get('deck_color') : '#55A630',
            word,
            ipa: fd.get('ipa'),
            pos: fd.get('pos'),
            meaning: fd.get('meaning'),
            example: fd.get('example'),
            example_vi: fd.get('example_vi'),
          });
          selectedTopic = topicId;
          toast(action === 'hide' ? `Đã ẩn "${word}" khỏi kho chung` : `Đã lưu "${word}" vào kho chung!`, 'success');
          render();
        } catch (err) {
          toast(err?.message || 'Không lưu được từ vựng', 'error');
          if (btn) btn.disabled = false;
        }
      }
    });

    root.addEventListener('change', (e) => {
      if (e.target.id === 'admin-topic-select') {
        selectedTopic = e.target.value;
        const wrap = root.querySelector('#admin-new-topic-fields');
        if (wrap) wrap.hidden = selectedTopic !== '__new__';
      } else if (e.target.id === 'admin-vocab-action') {
        overrideAction = e.target.value;
        const mWrap = root.querySelector('#admin-meaning-wrap');
        const dWrap = root.querySelector('#admin-detail-fields');
        if (mWrap) mWrap.hidden = overrideAction === 'hide';
        if (dWrap) dWrap.hidden = overrideAction === 'hide';
      }
    });

    root.addEventListener('input', (e) => {
      if (e.target.id === 'admin-member-search') {
        memberQuery = e.target.value;
        render();
        const inp = root.querySelector('#admin-member-search');
        if (inp) { inp.focus(); inp.setSelectionRange(memberQuery.length, memberQuery.length); }
      } else if (e.target.id === 'admin-override-search') {
        overrideQuery = e.target.value;
        render();
        const inp = root.querySelector('#admin-override-search');
        if (inp) { inp.focus(); inp.setSelectionRange(overrideQuery.length, overrideQuery.length); }
      }
    });

    root.addEventListener('click', async (e) => {
      if (e.target.closest('#admin-login-cta')) {
        FC.cloud.openAuthModal('login');
        return;
      }
      if (e.target.closest('#admin-claim-cta')) {
        FC.cloud.openClaimAdminModal();
        return;
      }

      const tabBtn = e.target.closest('[data-admin-tab]');
      if (tabBtn) {
        activeTab = tabBtn.dataset.adminTab;
        if (activeTab === 'members') fetchMembers(false);
        render();
        return;
      }

      if (e.target.closest('#admin-refresh-members')) {
        fetchMembers(true);
        return;
      }

      if (e.target.closest('#admin-autofill-ipa')) {
        const wEl = root.querySelector('#admin-word');
        const w = wEl?.value.trim();
        if (!w) return toast('Nhập từ tiếng Anh trước', 'error');
        const btn = e.target.closest('#admin-autofill-ipa');
        const orig = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<span>Đang tra…</span>';
        const info = await FC.utils.lookupWordInfo(w);
        btn.disabled = false;
        btn.innerHTML = orig;
        renderIcons();
        if (!info) return toast('Không tìm thấy dữ liệu tự động', 'default');
        const ipaEl = root.querySelector('#admin-ipa');
        const posEl = root.querySelector('#admin-pos');
        const exEl = root.querySelector('#admin-example');
        if (info.ipa && ipaEl && !ipaEl.value.trim()) ipaEl.value = info.ipa;
        if (info.pos && posEl) posEl.value = info.pos;
        if (info.example && exEl && !exEl.value.trim()) exEl.value = info.example;
        toast('Đã tự điền IPA / loại từ / ví dụ', 'success');
        return;
      }

      const editOv = e.target.closest('[data-edit-ov]');
      if (editOv) {
        const ov = (FC.cloud.getCatalogOverrides() || []).find((x) => x.id === editOv.dataset.editOv);
        if (!ov) return;
        selectedTopic = ov.topic_id;
        overrideAction = 'upsert';
        render();
        const setVal = (sel, val) => { const el = root.querySelector(sel); if (el) el.value = val || ''; };
        setVal('#admin-topic-select', ov.topic_id);
        setVal('#admin-word', ov.word);
        setVal('#admin-meaning', ov.meaning);
        setVal('#admin-ipa', ov.ipa);
        setVal('#admin-pos', ov.pos);
        setVal('#admin-example', ov.example);
        setVal('#admin-example-vi', ov.example_vi);
        root.querySelector('#admin-word')?.focus();
        return;
      }

      const delOv = e.target.closest('[data-del-ov]');
      if (delOv) {
        const ok = await FC.modal.confirm({
          title: 'Xóa chỉnh sửa kho từ?',
          message: 'Từ này sẽ trở về dữ liệu gốc (hoặc bị gỡ nếu là từ Admin tự thêm).',
          confirmText: 'Xác nhận xóa',
          danger: true,
        });
        if (!ok) return;
        try {
          await FC.cloud.deleteCatalogOverride(delOv.dataset.delOv);
          toast('Đã khôi phục kho từ', 'success');
          render();
        } catch (err) {
          toast(err?.message || 'Lỗi xóa chỉnh sửa', 'error');
        }
        return;
      }

      const roleBtn = e.target.closest('[data-toggle-admin]');
      if (roleBtn) {
        const uid = roleBtn.dataset.toggleAdmin;
        const makeAdmin = roleBtn.dataset.makeAdmin === '1';
        const ok = await FC.modal.confirm({
          title: makeAdmin ? 'Cấp quyền Admin?' : 'Gỡ quyền Admin?',
          message: makeAdmin ? 'Thành viên này sẽ có toàn quyền chỉnh sửa kho từ, thông báo và thành viên.' : 'Tài khoản này sẽ trở về quyền thành viên bình thường.',
          confirmText: makeAdmin ? 'Cấp Admin' : 'Gỡ quyền',
          danger: !makeAdmin,
        });
        if (!ok) return;
        try {
          await FC.cloud.setMemberRole(uid, makeAdmin);
          toast(makeAdmin ? 'Đã cấp quyền Admin' : 'Đã gỡ quyền Admin', 'success');
          fetchMembers(true);
        } catch (err) {
          toast(err?.message || 'Thao tác thất bại', 'error');
        }
        return;
      }

      const banBtn = e.target.closest('[data-toggle-ban]');
      if (banBtn) {
        const uid = banBtn.dataset.toggleBan;
        const banned = banBtn.dataset.ban === '1';
        const ok = await FC.modal.confirm({
          title: banned ? 'Khóa tài khoản?' : 'Mở khóa tài khoản?',
          message: banned ? 'Tài khoản bị khóa sẽ không thể lưu tiến độ lên Cloud.' : 'Tài khoản này sẽ được lưu tiến độ bình thường trở lại.',
          confirmText: banned ? 'Khóa ngay' : 'Mở khóa',
          danger: banned,
        });
        if (!ok) return;
        try {
          await FC.cloud.setMemberBanned(uid, banned);
          toast(banned ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản', 'success');
          fetchMembers(true);
        } catch (err) {
          toast(err?.message || 'Thao tác thất bại', 'error');
        }
      }
    });

    const unsubCloud = FC.cloud?.subscribe?.(() => render());
    render();
    return {
      destroy() {
        unsubCloud?.();
        document.title = 'ThreeStick Education — Học từ vựng tiếng Anh phong cách Minecraft';
      },
    };
  }

  FC.views = FC.views || {};
  FC.views.admin = { mount };
})(window.FC);
