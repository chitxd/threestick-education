/* ==========================================================================
   app.js — Bộ điều hướng (Hash Router), Navbar, Thông báo & Phím tắt
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const appRoot = document.getElementById('app');
  const brandLogo = document.getElementById('brand-logo');
  const navAvatar = document.getElementById('nav-avatar');
  const authNavBtn = document.getElementById('auth-nav-btn');
  const authNavLabel = document.getElementById('auth-nav-label');
  const voiceToggle = document.getElementById('voice-toggle');
  const voiceLabel = document.getElementById('voice-label');
  const themeToggle = document.getElementById('theme-toggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const notifWrap = document.getElementById('notif-wrap');
  const notifBtn = document.getElementById('notif-btn');
  const notifDot = document.getElementById('notif-dot');
  const notifDropdown = document.getElementById('notif-dropdown');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');

  let currentView = null;
  let lastDeckId = null;

  /* ---------------- Gắn Logo & Avatar Vector 2D ---------------- */

  function mountArtwork() {
    if (FC.art) {
      if (brandLogo) brandLogo.innerHTML = FC.art.logo();
      if (navAvatar) navAvatar.innerHTML = FC.art.avatar();
    }
  }

  /* ---------------- Đồng bộ Navbar & Thông báo ---------------- */

  function renderNotifications() {
    if (!notifDropdown || !notifDot) return;
    const g = FC.store.globalStats();
    const today = FC.store.todayCount();
    const goal = Math.max(1, Number(FC.store.getSettings().dailyGoal) || 20);
    const reviewNeed = g.due + g.learning;
    const remaining = Math.max(0, goal - today);
    const readyQuests = FC.quests?.readyCount?.() || 0;
    const claimableAch = FC.achievements?.claimableCount?.() || 0;

    notifDot.hidden = reviewNeed === 0 && remaining === 0 && readyQuests === 0 && claimableAch === 0;

    notifDropdown.innerHTML = `
      <div class="dropdown-panel__head">
        <strong>Thông báo học tập</strong>
        <span class="badge badge--blue">${reviewNeed} cần ôn</span>
      </div>
      <div class="notif-list">
        ${readyQuests > 0 ? `
          <a href="#/quests" class="notif-item notif-item--link" data-close-notif>
            <span class="notif-item__icon notif-item__icon--yellow"><i data-lucide="scroll"></i></span>
            <div>
              <strong>Có ${readyQuests} nhiệm vụ NPC chờ trả thưởng!</strong>
              <p>Vào Làng Nhiệm Vụ để nhận XP, Mảnh Quặng &amp; Rương báu</p>
            </div>
          </a>` : ''}
        ${claimableAch > 0 ? `
          <a href="#/achievements" class="notif-item notif-item--link" data-close-notif>
            <span class="notif-item__icon notif-item__icon--yellow"><i data-lucide="trophy"></i></span>
            <div>
              <strong>Có ${claimableAch} thành tựu chờ nhận thưởng!</strong>
              <p>Mở Kho 100 Thành tựu để lĩnh XP và Rương ngay</p>
            </div>
          </a>` : ''}
        <div class="notif-item">
          <span class="notif-item__icon notif-item__icon--orange"><i data-lucide="clock-3"></i></span>
          <div>
            <strong>${reviewNeed > 0 ? `${reviewNeed} từ cần ôn tập` : 'Không còn từ tồn đọng'}</strong>
            <p>${g.due} từ đã đến hạn · ${g.learning} từ đang học</p>
          </div>
        </div>
        <div class="notif-item">
          <span class="notif-item__icon notif-item__icon--green"><i data-lucide="target"></i></span>
          <div>
            <strong>Mục tiêu hôm nay: ${today}/${goal} lượt</strong>
            <p>${remaining > 0 ? `Còn ${remaining} lượt để hoàn thành` : 'Bạn đã hoàn thành mục tiêu ngày!'}</p>
          </div>
        </div>
      </div>
      <div class="dropdown-panel__foot">
        <a href="#/study" class="btn btn--primary btn--sm btn--block" data-close-notif>
          <i data-lucide="play"></i>Bắt đầu học ngay
        </a>
      </div>`;
    FC.utils.renderIcons();
  }

  function syncAuthUi(snap) {
    const cloud = snap || FC.cloud?.getSnapshot?.() || { guest: true, admin: false };
    document.querySelectorAll('.nav-admin-link').forEach((el) => {
      el.hidden = !cloud.admin;
    });

    if (authNavBtn && authNavLabel) {
      if (cloud.hasSession) {
        const displayName =
          cloud.profile?.display_name ||
          FC.store.getSettings().userName ||
          cloud.user?.email?.split('@')[0] ||
          'Tài khoản';
        const shortName = displayName.length > 14 ? `${displayName.slice(0, 12)}…` : displayName;
        authNavLabel.textContent = cloud.admin ? `${shortName} · Admin` : shortName;
        authNavBtn.classList.add('is-signed-in');
        authNavBtn.classList.toggle('is-admin', Boolean(cloud.admin));
      } else {
        authNavLabel.textContent = 'Đăng nhập';
        authNavBtn.classList.remove('is-signed-in', 'is-admin');
      }
    }

    if (navAvatar) {
      const charCfg = FC.character?.getConfig?.();
      const useCustom = !charCfg || charCfg.useCustomAvatar !== false;
      const avatarUrl = cloud.hasSession && cloud.profile?.avatar_url;
      if (!useCustom && avatarUrl) {
        navAvatar.innerHTML = `<img src="${FC.utils.escapeHtml(avatarUrl)}" alt="Avatar" referrerpolicy="no-referrer" />`;
      } else if (FC.art) {
        navAvatar.innerHTML = FC.art.avatar();
      }
    }
  }

  function openAccountModal() {
    const cloud = FC.cloud?.getSnapshot?.();
    if (!cloud || !cloud.hasSession) {
      FC.cloud?.openAuthModal?.('login');
      return;
    }
    const esc = FC.utils.escapeHtml;
    const name = cloud.profile?.display_name || FC.store.getSettings().userName || 'Thành viên';
    const email = cloud.user?.email || '';
    const syncText = cloud.syncing
      ? 'Đang đồng bộ lên Cloud...'
      : cloud.lastSyncError
        ? `Lỗi đồng bộ: ${cloud.lastSyncError}`
        : cloud.lastSyncAt
          ? `Đã lưu Cloud lúc ${new Date(cloud.lastSyncAt).toLocaleTimeString('vi-VN')}`
          : 'Đang kết nối Cloud';

    const rankBadge = FC.ranks ? FC.ranks.renderBadge(FC.ranks.getTotalXp()) : '';

    FC.modal.open({
      title: 'Thông tin Tài khoản',
      size: 'sm',
      body: `
        <div class="account-modal">
          <div class="account-modal__head">
            <div>
              <strong>${esc(name)}</strong>
              <p>${esc(email)}</p>
              <div style="margin-top:6px">${rankBadge}</div>
            </div>
            <span class="badge ${cloud.admin ? 'badge--purple' : 'badge--blue'}">${cloud.admin ? 'Admin' : 'Thành viên'}</span>
          </div>
          <p class="account-modal__sync">${esc(syncText)}</p>
          <div class="account-modal__actions">
            ${cloud.admin ? '<a href="#/admin" class="btn btn--primary btn--block" data-modal-close><i data-lucide="shield"></i>Mở Bảng điều khiển Admin</a>' : '<button type="button" class="btn btn--secondary btn--block" id="acc-claim-admin"><i data-lucide="key-round"></i>Kích hoạt quyền Admin</button>'}
            <a href="#/leaderboard" class="btn btn--secondary btn--block" data-modal-close><i data-lucide="crown"></i>Xem Bảng Rank</a>
            <a href="#/character" class="btn btn--secondary btn--block" data-modal-close><i data-lucide="user-round-cog"></i>Nhân vật & Rank Quặng</a>
            <button type="button" class="btn btn--secondary btn--block" id="acc-sync-now"><i data-lucide="cloud-upload"></i>Đồng bộ tiến độ ngay</button>
            <a href="#/settings" class="btn btn--ghost btn--block" data-modal-close><i data-lucide="settings"></i>Cài đặt hồ sơ</a>
            <button type="button" class="btn btn--danger btn--block" id="acc-signout"><i data-lucide="log-out"></i>Đăng xuất</button>
          </div>
        </div>`,
      onMount(el, close) {
        el.querySelector('#acc-claim-admin')?.addEventListener('click', () => {
          close();
          FC.cloud.openClaimAdminModal();
        });
        el.querySelector('#acc-sync-now')?.addEventListener('click', async () => {
          const ok = await FC.cloud.syncNow();
          FC.utils.toast(ok ? 'Đã đồng bộ tiến độ lên Cloud!' : 'Chưa thể đồng bộ lúc này', ok ? 'success' : 'error');
          if (ok) close();
        });
        el.querySelector('#acc-signout')?.addEventListener('click', async () => {
          close();
          await FC.cloud.signOut();
          FC.utils.toast('Đã đăng xuất (chế độ Khách không lưu tiến trình)', 'default');
        });
      },
    });
  }

  authNavBtn?.addEventListener('click', () => {
    if (FC.cloud?.hasSession?.()) openAccountModal();
    else FC.cloud?.openAuthModal?.('login');
  });

  function syncTopbar() {
    const settings = FC.store.getSettings();
    if (voiceLabel) voiceLabel.textContent = settings.voice === 'en-GB' ? 'UK' : 'US';
    document.documentElement.dataset.theme = settings.theme;
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', settings.theme === 'dark' ? '#14110F' : '#D6DFC5');
    }
    syncAuthUi();
    renderNotifications();
  }

  function closeNotif() {
    if (!notifDropdown || !notifBtn) return;
    notifDropdown.hidden = true;
    notifBtn.setAttribute('aria-expanded', 'false');
  }

  function closeMobileNav() {
    if (!mobileNav || !mobileMenuBtn) return;
    mobileNav.hidden = true;
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  themeToggle?.addEventListener('click', () => {
    const nextTheme = FC.store.getSettings().theme === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.add('theme-transition');
    FC.store.updateSettings({ theme: nextTheme });
    setTimeout(() => document.documentElement.classList.remove('theme-transition'), 350);
  });

  voiceToggle?.addEventListener('click', () => {
    const current = FC.store.getSettings().voice;
    const nextVoice = current === 'en-GB' ? 'en-US' : 'en-GB';
    FC.store.updateSettings({ voice: nextVoice });
    FC.utils.toast(
      nextVoice === 'en-GB' ? 'Đã chuyển giọng đọc: Anh-Anh (UK)' : 'Đã chuyển giọng đọc: Anh-Mỹ (US)',
      'success'
    );
  });

  notifBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const willOpen = notifDropdown.hidden;
    closeMobileNav();
    notifDropdown.hidden = !willOpen;
    notifBtn.setAttribute('aria-expanded', String(willOpen));
    if (willOpen) renderNotifications();
  });

  notifDropdown?.addEventListener('click', (e) => {
    if (e.target.closest('[data-close-notif]')) closeNotif();
  });

  mobileMenuBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeNotif();
    const willOpen = mobileNav.hidden;
    mobileNav.hidden = !willOpen;
    mobileMenuBtn.setAttribute('aria-expanded', String(willOpen));
  });

  document.addEventListener('click', (e) => {
    if (notifWrap && !notifWrap.contains(e.target)) closeNotif();
    if (mobileNav && !mobileNav.hidden && !mobileNav.contains(e.target) && e.target !== mobileMenuBtn) {
      closeMobileNav();
    }
  });

  /* ---------------- Hash Router ---------------- */

  function parseRoute() {
    const hash = window.location.hash.replace(/^#\/?/, '');
    if (hash.startsWith('access_token=') || hash.startsWith('error=') || hash.startsWith('refresh_token=')) {
      return { route: '', param: '', param2: '' };
    }
    const parts = hash.split('/').filter(Boolean);
    const route = parts[0] || '';
    const param = parts[1] ? decodeURIComponent(parts[1]) : '';
    const param2 = parts[2] ? decodeURIComponent(parts[2]) : '';
    return { route, param, param2 };
  }

  function pickDeckForMode(minCards) {
    const decks = FC.store.getDecks();
    const preferred = lastDeckId ? FC.store.getDeck(lastDeckId) : null;
    if (preferred && preferred.cards.length >= minCards) return preferred;
    return decks.find((d) => d.cards.length >= minCards) || null;
  }

  function setActiveNav(navKey) {
    document.querySelectorAll('[data-nav]').forEach((link) => {
      link.classList.toggle('is-active', link.dataset.nav === navKey);
    });
  }

  function renderRoute() {
    closeNotif();
    closeMobileNav();

    const { route, param, param2 } = parseRoute();

    if (route === 'study' && !param) {
      const target = pickDeckForMode(1);
      if (target) {
        window.location.hash = `#/study/${target.id}`;
        return;
      }
      FC.utils.toast('Hãy tạo bộ từ vựng và thêm ít nhất 1 thẻ trước khi học', 'error');
      window.location.hash = '#/decks';
      return;
    }

    if (route === 'quiz' && !param) {
      const target = pickDeckForMode(4);
      if (target) {
        window.location.hash = `#/quiz/${target.id}`;
        return;
      }
      FC.utils.toast('Chế độ Quiz cần bộ từ vựng có tối thiểu 4 thẻ', 'error');
      window.location.hash = '#/decks';
      return;
    }

    if (currentView && typeof currentView.destroy === 'function') {
      currentView.destroy();
    }
    currentView = null;
    FC.speech.stop();

    appRoot.innerHTML = '';
    const viewEl = document.createElement('div');
    viewEl.className = 'view';
    appRoot.appendChild(viewEl);

    if (route === 'deck' && param) {
      lastDeckId = param;
      setActiveNav('decks');
      currentView = FC.views.deckDetail.mount(viewEl, param);
    } else if (route === 'decks') {
      setActiveNav('decks');
      currentView = FC.views.deckList.mount(viewEl);
    } else if (route === 'study' && param) {
      lastDeckId = param;
      setActiveNav('study');
      currentView = FC.views.study.mount(viewEl, param);
    } else if (route === 'quiz' && param) {
      lastDeckId = param;
      setActiveNav('quiz');
      currentView = FC.views.quiz.mount(viewEl, param);
    } else if (route === 'adventure') {
      setActiveNav('adventure');
      currentView = FC.views.adventure.mount(viewEl, param, param2);
    } else if (route === 'studio' || route === 'add' || route === 'library') {
      setActiveNav('studio');
      currentView = FC.views.wordStudio.mount(viewEl);
    } else if (route === 'stats') {
      setActiveNav('stats');
      currentView = FC.views.stats.mount(viewEl);
    } else if (route === 'achievements') {
      setActiveNav('achievements');
      currentView = FC.views.achievements.mount(viewEl);
    } else if (route === 'quests' || route === 'npc') {
      setActiveNav('quests');
      currentView = FC.views.quests.mount(viewEl, param);
    } else if (route === 'arena' || route === 'pvp') {
      setActiveNav('arena');
      currentView = FC.views.arena.mount(viewEl, param);
    } else if (route === 'settings') {
      setActiveNav('settings');
      currentView = FC.views.settings.mount(viewEl);
    } else if (route === 'character' || route === 'rank') {
      setActiveNav('character');
      currentView = FC.views.character.mount(viewEl);
    } else if (route === 'leaderboard' || route === 'ranks') {
      setActiveNav('leaderboard');
      currentView = FC.views.leaderboard.mount(viewEl);
    } else if (route === 'admin') {
      setActiveNav('admin');
      currentView = FC.views.admin.mount(viewEl);
    } else {
      setActiveNav('home');
      currentView = FC.views.dashboard.mount(viewEl);
    }

    window.scrollTo(0, 0);
    FC.utils.renderIcons();
  }

  /* ---------------- Phím tắt toàn cục ---------------- */

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeNotif();
      closeMobileNav();
    }
    if (FC.modal.isOpen()) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
      return;
    }

    if (currentView && typeof currentView.onKey === 'function') {
      currentView.onKey(e);
    }
  });

  /* ---------------- Khởi động ---------------- */

  async function bootstrap() {
    FC.store.load();
    FC.fx?.init?.();
    mountArtwork();
    FC.store.subscribe(syncTopbar);
    syncTopbar();
    syncAuthUi();

    let lastSessionKey = '';
    if (FC.cloud) {
      FC.cloud.subscribe((snap) => {
        syncAuthUi(snap);
        const nextKey = `${snap.hasSession ? snap.user?.id : 'guest'}:${snap.admin ? '1' : '0'}:${snap.catalogOverridesCount}`;
        if (snap.authReady && nextKey !== lastSessionKey) {
          lastSessionKey = nextKey;
          const activeTag = document.activeElement?.tagName;
          const typingInForm = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';
          if (!typingInForm && !FC.modal.isOpen()) {
            renderRoute();
          }
        }
      });

      try {
        await Promise.race([
          FC.cloud.init(),
          new Promise((resolve) => setTimeout(resolve, 1800)),
        ]);
      } catch (err) {
        console.warn('[ThreeStick] Cloud init error:', err);
      }
      const snap = FC.cloud.getSnapshot();
      lastSessionKey = `${snap.hasSession ? snap.user?.id : 'guest'}:${snap.admin ? '1' : '0'}:${snap.catalogOverridesCount}`;
      syncTopbar();
      syncAuthUi(snap);
    }

    window.addEventListener('hashchange', renderRoute);
    renderRoute();
  }

  bootstrap();
})(window.FC);
