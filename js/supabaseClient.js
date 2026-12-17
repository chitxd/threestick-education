/* ==========================================================================
   supabaseClient.js — Xác thực (Email/Google), Chế độ Khách & Đồng bộ Cloud
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const SUPABASE_URL = 'https://vzjvacgnzrsdtqroanqt.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_2IJ2q7f81onaQE_EyOr9dQ_8C6XP8Fi';

  const listeners = new Set();

  let client = null;
  let initialized = false;
  let authReady = false;
  let currentUser = null;
  let currentProfile = null;
  let isAdminUser = false;
  let siteSettings = null;
  let catalogOverrides = [];
  let loadedUserId = null;
  let hydratingPromise = null;
  let syncTimer = null;
  let syncInFlight = false;
  let syncQueued = false;
  let lastSyncAt = null;
  let lastSyncError = null;

  function notify() {
    listeners.forEach((fn) => {
      try {
        fn(getSnapshot());
      } catch (e) {
        console.warn('[Cloud] listener error', e);
      }
    });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getRedirectUrl() {
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      return window.location.origin + window.location.pathname;
    }
    return undefined;
  }

  function initClient() {
    if (client) return client;
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true,
        },
      });
    }
    return client;
  }

  const isReady = () => Boolean(client);
  const isAuthenticated = () => Boolean(currentUser && !currentProfile?.is_banned);
  const hasSession = () => Boolean(currentUser);
  const isGuest = () => !currentUser;
  const isAdmin = () => Boolean(currentUser && isAdminUser && !currentProfile?.is_banned);
  const isBanned = () => Boolean(currentProfile?.is_banned);
  const getUser = () => currentUser;
  const getProfile = () => currentProfile;
  const getSiteSettings = () => siteSettings;
  const getCatalogOverrides = () => catalogOverrides;

  function getSnapshot() {
    return {
      ready: isReady(),
      authReady,
      authenticated: isAuthenticated(),
      hasSession: hasSession(),
      guest: isGuest(),
      admin: isAdmin(),
      banned: isBanned(),
      user: currentUser,
      profile: currentProfile,
      siteSettings,
      catalogOverridesCount: catalogOverrides.length,
      syncing: syncInFlight,
      lastSyncAt,
      lastSyncError,
    };
  }

  function applyPublicCatalogOverrides(list) {
    catalogOverrides = Array.isArray(list) ? list : [];
    if (FC.topicRegistry && typeof FC.topicRegistry.applyOverrides === 'function') {
      FC.topicRegistry.applyOverrides(catalogOverrides);
      FC.store?.syncCatalogOverrides?.(false);
    }
  }

  async function fetchPublicConfig() {
    const sb = initClient();
    if (!sb) return;
    try {
      const [settingsRes, overridesRes] = await Promise.all([
        sb.from('site_settings').select('*').eq('id', 1).maybeSingle(),
        sb.from('catalog_overrides').select('*').order('created_at', { ascending: true }),
      ]);
      if (!settingsRes.error && settingsRes.data) {
        siteSettings = settingsRes.data;
        if (!hasSession() && Number(siteSettings.default_daily_goal) >= 5 && FC.store?.getSettings) {
          FC.store.getSettings().dailyGoal = Number(siteSettings.default_daily_goal);
        }
      }
      if (!overridesRes.error && Array.isArray(overridesRes.data)) {
        applyPublicCatalogOverrides(overridesRes.data);
      }
    } catch (err) {
      console.warn('[Cloud] Không tải được cấu hình công khai:', err);
    }
    notify();
  }

  async function refreshAdminStatus() {
    const sb = initClient();
    if (!sb || !currentUser) {
      isAdminUser = false;
      return false;
    }
    const { data, error } = await sb
      .from('admin_users')
      .select('user_id')
      .eq('user_id', currentUser.id)
      .maybeSingle();
    isAdminUser = Boolean(!error && data && data.user_id === currentUser.id);
    return isAdminUser;
  }

  async function hydrateAuthenticatedUser(user) {
    const sb = initClient();
    if (!sb || !user) return;
    if (loadedUserId === user.id && hydratingPromise) return hydratingPromise;

    const task = (async () => {
      currentUser = user;

      // 1. Lấy hồ sơ & quyền Admin song song
      const [profRes, adminOk, progRes] = await Promise.all([
        sb.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        refreshAdminStatus(),
        sb.from('user_progress').select('vocab_state, adventure_state, updated_at').eq('user_id', user.id).maybeSingle(),
      ]);

      let profile = profRes.data;
      if (!profile) {
        const meta = user.user_metadata || {};
        const fallbackName = meta.full_name || meta.name || (user.email ? user.email.split('@')[0] : 'Vocabulary Explorer');
        const fallbackUsername = String(fallbackName)
          .toLowerCase()
          .replace(/[^a-z0-9_]+/g, '_')
          .slice(0, 30) || 'explorer';
        const insRes = await sb
          .from('profiles')
          .upsert({
            id: user.id,
            email: user.email || null,
            display_name: String(fallbackName).slice(0, 40),
            username: fallbackUsername,
            avatar_url: meta.avatar_url || meta.picture || null,
          })
          .select('*')
          .maybeSingle();
        profile = insRes.data || null;
      }

      currentProfile = profile;
      isAdminUser = adminOk;
      loadedUserId = user.id;

      // 2. Nạp tiến độ học từ Cloud (hoặc khởi tạo mới nếu tài khoản vừa tạo lần đầu)
      if (!profile?.is_banned) {
        const row = progRes && !progRes.error ? progRes.data : null;
        if (row) {
          FC.store?.loadFromRemote?.(row.vocab_state, profile);
          FC.adventureProgress?.loadFromRemote?.(row.adventure_state);
          lastSyncAt = row.updated_at ? new Date(row.updated_at).getTime() : Date.now();
        } else {
          FC.store?.loadFromRemote?.(null, profile);
          FC.adventureProgress?.loadFromRemote?.(null);
          await syncNow();
        }
      } else {
        FC.store?.resetToGuest?.();
        FC.adventureProgress?.resetToGuest?.();
      }

      notify();
    })();

    hydratingPromise = task;
    try {
      await task;
    } finally {
      if (hydratingPromise === task) hydratingPromise = null;
    }
  }

  function handleSignedOut() {
    clearTimeout(syncTimer);
    syncTimer = null;
    currentUser = null;
    currentProfile = null;
    isAdminUser = false;
    loadedUserId = null;
    lastSyncAt = null;
    lastSyncError = null;
    FC.store?.resetToGuest?.();
    FC.adventureProgress?.resetToGuest?.();
    notify();
  }

  async function syncNow() {
    const sb = initClient();
    if (!sb || !isAuthenticated()) return false;
    if (syncInFlight) {
      syncQueued = true;
      return false;
    }

    syncInFlight = true;
    lastSyncError = null;
    notify();

    try {
      const vocabState = FC.store?.exportStateObject?.() || {};
      const adventureState = FC.adventureProgress?.getState?.() || {};
      const nowIso = new Date().toISOString();

      const { error: progErr } = await sb.from('user_progress').upsert({
        user_id: currentUser.id,
        vocab_state: vocabState,
        adventure_state: adventureState,
        updated_at: nowIso,
      });

      if (progErr) throw progErr;

      // Đồng bộ tóm tắt lên profiles cho bảng quản lý thành viên Admin
      const g = FC.store?.globalStats?.() || { mastered: 0, streak: 0 };
      const xpStats = FC.store?.getXpStats?.() || { xp: 0 };
      const advTotal = FC.adventureProgress?.getTotalProgress?.() || { totalStars: 0 };
      const advXp = FC.adventureProgress?.getLevelStats?.()?.xp || 0;
      const settings = FC.store?.getSettings?.() || {};

      await sb
        .from('profiles')
        .update({
          display_name: String(settings.userName || currentProfile?.display_name || 'Vocabulary Explorer').slice(0, 40),
          username: String(settings.username || currentProfile?.username || 'threestick_edu').slice(0, 30),
          xp: (Number(xpStats.xp) || 0) + (Number(advXp) || 0) + (Number(FC.quests?.getBonusXp?.()) || 0),
          streak: Number(g.streak) || 0,
          mastered_count: Number(g.mastered) || 0,
          adventure_stars: Number(advTotal.totalStars) || 0,
          last_seen_at: nowIso,
        })
        .eq('id', currentUser.id);

      lastSyncAt = Date.now();
      return true;
    } catch (err) {
      lastSyncError = err?.message || 'Lỗi đồng bộ đám mây';
      console.warn('[Cloud] Sync failed:', err);
      return false;
    } finally {
      syncInFlight = false;
      notify();
      if (syncQueued) {
        syncQueued = false;
        scheduleSync();
      }
    }
  }

  function scheduleSync() {
    if (!isAuthenticated()) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      syncNow();
    }, 900);
  }

  function cleanOAuthParamsFromUrl() {
    try {
      const url = new URL(window.location.href);
      let changed = false;
      ['code', 'error', 'error_code', 'error_description'].forEach((param) => {
        if (url.searchParams.has(param)) {
          url.searchParams.delete(param);
          changed = true;
        }
      });
      if (changed) {
        window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
      }
    } catch (e) {}
  }

  async function init() {
    if (initialized) return;
    initialized = true;

    const sb = initClient();
    if (!sb) {
      authReady = true;
      notify();
      return;
    }

    sb.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session?.user) {
        setTimeout(() => handleSignedOut(), 0);
        return;
      }
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        setTimeout(() => {
          cleanOAuthParamsFromUrl();
          hydrateAuthenticatedUser(session.user);
        }, 0);
      }
    });

    await fetchPublicConfig();

    try {
      const { data: sessData } = await sb.auth.getSession();
      if (sessData?.session?.user) {
        const { data: userData, error: userErr } = await sb.auth.getUser();
        if (!userErr && userData?.user) {
          cleanOAuthParamsFromUrl();
          await hydrateAuthenticatedUser(userData.user);
        } else {
          await sb.auth.signOut().catch(() => {});
          handleSignedOut();
        }
      }
    } catch (err) {
      console.warn('[Cloud] Kiểm tra phiên đăng nhập thất bại:', err);
    }

    authReady = true;
    notify();

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && isAuthenticated() && syncTimer) {
        clearTimeout(syncTimer);
        syncTimer = null;
        syncNow();
      }
    });
    window.addEventListener('pagehide', () => {
      if (isAuthenticated() && syncTimer) {
        clearTimeout(syncTimer);
        syncTimer = null;
        syncNow();
      }
    });
  }

  /* ---------------- Auth API ---------------- */

  async function signUp({ email, password, displayName }) {
    const sb = initClient();
    if (!sb) throw new Error('Chưa kết nối được dịch vụ tài khoản.');
    const redirect = getRedirectUrl();
    const cleanName = String(displayName || '').trim() || 'Vocabulary Explorer';
    const { data, error } = await sb.auth.signUp({
      email: String(email || '').trim(),
      password: String(password || ''),
      options: {
        data: { full_name: cleanName },
        ...(redirect ? { emailRedirectTo: redirect } : {}),
      },
    });
    if (error) throw error;
    if (data?.session?.user) {
      await hydrateAuthenticatedUser(data.session.user);
    }
    return data;
  }

  async function signInWithPassword({ email, password }) {
    const sb = initClient();
    if (!sb) throw new Error('Chưa kết nối được dịch vụ tài khoản.');
    const { data, error } = await sb.auth.signInWithPassword({
      email: String(email || '').trim(),
      password: String(password || ''),
    });
    if (error) throw error;
    if (data?.user) {
      await hydrateAuthenticatedUser(data.user);
    }
    return data;
  }

  async function signInWithGoogle() {
    if (window.location.protocol === 'file:') {
      throw new Error('Đăng nhập Google yêu cầu mở web qua http(s):// (Live Server hoặc GitHub Pages), không hỗ trợ file://.');
    }
    const sb = initClient();
    if (!sb) throw new Error('Chưa kết nối được dịch vụ tài khoản.');
    const redirectTo = getRedirectUrl();
    const { data, error } = await sb.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        queryParams: { prompt: 'select_account' },
      },
    });
    if (error) throw error;
    return data;
  }

  async function resetPassword(email) {
    const sb = initClient();
    if (!sb) throw new Error('Chưa kết nối được dịch vụ tài khoản.');
    const redirectTo = getRedirectUrl();
    const { error } = await sb.auth.resetPasswordForEmail(String(email || '').trim(), {
      ...(redirectTo ? { redirectTo } : {}),
    });
    if (error) throw error;
    return true;
  }

  async function signOut() {
    const sb = initClient();
    if (isAuthenticated()) {
      clearTimeout(syncTimer);
      syncTimer = null;
      await syncNow().catch(() => {});
    }
    if (sb) {
      await sb.auth.signOut().catch(() => {});
    }
    handleSignedOut();
  }

  /* ---------------- Admin API ---------------- */

  async function claimAdminAccess(passkey) {
    const sb = initClient();
    if (!sb || !currentUser) throw new Error('Bạn cần đăng nhập trước.');
    const { error } = await sb.rpc('claim_admin_access', { passkey: String(passkey || '').trim() });
    if (error) throw error;
    await refreshAdminStatus();
    notify();
    return true;
  }

  async function saveSiteSettings(patch) {
    const sb = initClient();
    if (!sb || !isAdmin()) throw new Error('Chỉ Admin mới có quyền chỉnh sửa.');
    const payload = {
      id: 1,
      announcement_enabled: Boolean(patch.announcement_enabled),
      announcement_title: String(patch.announcement_title || '').trim(),
      announcement_body: String(patch.announcement_body || '').trim(),
      announcement_type: ['info', 'success', 'warning', 'danger'].includes(patch.announcement_type)
        ? patch.announcement_type
        : 'info',
      hero_badge: String(patch.hero_badge || '✦ YOUR LEARNING JOURNEY').trim(),
      hero_accent: String(patch.hero_accent || 'Mỗi ngày tiến bộ một chút!').trim(),
      hero_desc: String(patch.hero_desc || '').trim(),
      default_daily_goal: Math.min(200, Math.max(5, Number(patch.default_daily_goal) || 20)),
      updated_at: new Date().toISOString(),
      updated_by: currentUser.id,
    };
    const { data, error } = await sb.from('site_settings').upsert(payload).select('*').single();
    if (error) throw error;
    siteSettings = data;
    notify();
    return data;
  }

  async function upsertCatalogOverride(entry) {
    const sb = initClient();
    if (!sb || !isAdmin()) throw new Error('Chỉ Admin mới có quyền quản lý kho từ chung.');
    const clean = {
      action: entry.action === 'hide' ? 'hide' : 'upsert',
      topic_id: String(entry.topic_id || '').trim(),
      deck_name: String(entry.deck_name || '').trim(),
      deck_description: String(entry.deck_description || '').trim(),
      deck_color: String(entry.deck_color || '#55A630').trim(),
      word: String(entry.word || '').trim(),
      ipa: String(entry.ipa || '').trim(),
      pos: String(entry.pos || 'n').trim(),
      meaning: String(entry.meaning || '').trim(),
      example: String(entry.example || '').trim(),
      example_vi: String(entry.example_vi || '').trim(),
      created_by: currentUser.id,
      updated_at: new Date().toISOString(),
    };
    if (!clean.topic_id || !clean.word) throw new Error('Thiếu chủ đề hoặc từ vựng.');
    if (clean.action === 'upsert' && !clean.meaning) throw new Error('Vui lòng nhập nghĩa tiếng Việt.');

    const { error } = await sb
      .from('catalog_overrides')
      .upsert(clean, { onConflict: 'topic_id,word_key' });
    if (error) throw error;

    await fetchPublicConfig();
    return true;
  }

  async function deleteCatalogOverride(id) {
    const sb = initClient();
    if (!sb || !isAdmin()) throw new Error('Chỉ Admin mới có quyền quản lý kho từ chung.');
    const { error } = await sb.from('catalog_overrides').delete().eq('id', id);
    if (error) throw error;
    await fetchPublicConfig();
    return true;
  }

  async function listMembers() {
    const sb = initClient();
    if (!sb || !isAdmin()) throw new Error('Chỉ Admin mới có quyền xem thành viên.');
    const { data, error } = await sb.rpc('admin_list_members');
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  }

  async function setMemberRole(targetUserId, makeAdmin) {
    const sb = initClient();
    if (!sb || !isAdmin()) throw new Error('Chỉ Admin mới có quyền phân quyền.');
    const { error } = await sb.rpc('admin_set_member_role', {
      target_user_id: targetUserId,
      make_admin: Boolean(makeAdmin),
    });
    if (error) throw error;
    return true;
  }

  async function setMemberBanned(targetUserId, banned) {
    const sb = initClient();
    if (!sb || !isAdmin()) throw new Error('Chỉ Admin mới có quyền khóa/mở khóa tài khoản.');
    const { error } = await sb.rpc('admin_set_member_banned', {
      target_user_id: targetUserId,
      banned: Boolean(banned),
    });
    if (error) throw error;
    return true;
  }

  async function fetchLeaderboard(sortBy = 'xp', limit = 50) {
    const sb = initClient();
    if (!sb) return { rows: [], error: 'Chưa kết nối được máy chủ Supabase.' };
    const allowed = ['xp', 'streak', 'mastered_count', 'adventure_stars'];
    const col = allowed.includes(sortBy) ? sortBy : 'xp';
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 50));

    const { data, error } = await sb
      .from('leaderboard')
      .select('user_id, display_name, username, avatar_url, character_config, xp, streak, mastered_count, adventure_stars, updated_at')
      .order(col, { ascending: false })
      .order('updated_at', { ascending: false })
      .limit(safeLimit);

    if (error) return { rows: [], error: error.message || 'Không tải được bảng rank.' };
    return { rows: Array.isArray(data) ? data : [], error: null };
  }

  /* ---------------- Auth & Claim Modals ---------------- */

  function googleSvg() {
    return `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12S6.6 21.8 12 21.8c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.3H12z"/>
      <path fill="#34A853" d="M3.3 7.5l3.2 2.3C7.4 7.8 9.5 6 12 6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.2 12 2.2c-3.8 0-7.1 2.2-8.7 5.3z"/>
      <path fill="#FBBC05" d="M12 21.8c2.6 0 4.9-.9 6.5-2.4l-3-2.5c-.8.6-1.9 1-3.5 1-2.7 0-5-1.8-5.8-4.3l-3.2 2.5c1.6 3.3 5 5.7 9 5.7z"/>
      <path fill="#4285F4" d="M21.5 12.2c0-.7-.1-1.3-.2-2H12v3.9h5.5c-.3 1.3-1 2.4-2 3.1l3 2.5c1.8-1.6 3-4 3-7.5z"/>
    </svg>`;
  }

  function translateAuthError(err) {
    const msg = String(err?.message || '');
    if (msg.includes('Invalid login credentials')) return 'Email hoặc mật khẩu chưa chính xác.';
    if (msg.includes('User already registered')) return 'Email này đã được đăng ký. Hãy chuyển sang tab Đăng nhập.';
    if (msg.includes('Password should be at least')) return 'Mật khẩu cần ít nhất 6 ký tự.';
    if (msg.includes('Email not confirmed')) return 'Tài khoản chưa xác nhận Email. Vui lòng kiểm tra hộp thư của bạn.';
    if (msg.includes('provider is not enabled')) return 'Đăng nhập Google chưa được bật trên Supabase Dashboard.';
    return msg || 'Có lỗi xảy ra, vui lòng thử lại.';
  }

  function openAuthModal(initialTab = 'login') {
    const esc = FC.utils.escapeHtml;
    const toast = FC.utils.toast;
    let mode = initialTab === 'signup' ? 'signup' : 'login';

    const modal = FC.modal.open({
      title: 'Tài khoản ThreeStick Education',
      size: 'sm',
      body: `
        <div class="auth-modal">
          <div class="auth-guest-note">
            <i data-lucide="info"></i>
            <span>Chế độ Khách dùng tự do nhưng <strong>không lưu tiến trình</strong>. Đăng nhập để lưu thẻ, SRS & 66 Biomes!</span>
          </div>

          <button type="button" class="btn btn--google btn--block" id="auth-google-btn">
            ${googleSvg()}<span>Tiếp tục với Google</span>
          </button>

          <div class="auth-divider"><span>hoặc dùng Email</span></div>

          <div class="auth-tabs" role="tablist">
            <button type="button" class="tab ${mode === 'login' ? 'is-active' : ''}" data-auth-tab="login">Đăng nhập</button>
            <button type="button" class="tab ${mode === 'signup' ? 'is-active' : ''}" data-auth-tab="signup">Tạo tài khoản</button>
          </div>

          <form class="form" id="auth-form" novalidate>
            <div id="auth-name-wrap" ${mode === 'signup' ? '' : 'hidden'}>
              <label class="field">
                <span class="field__label">Tên hiển thị</span>
                <input class="input" name="displayName" id="auth-name" maxlength="40" placeholder="VD: Steve Explorer" />
              </label>
            </div>

            <label class="field">
              <span class="field__label">Email <em>*</em></span>
              <input class="input" type="email" name="email" id="auth-email" autocomplete="email" placeholder="you@gmail.com" required />
            </label>

            <label class="field">
              <span class="field__label">Mật khẩu <em>*</em></span>
              <input class="input" type="password" name="password" id="auth-password" autocomplete="current-password" placeholder="Tối thiểu 6 ký tự" required />
            </label>

            <p class="auth-msg" id="auth-msg" hidden></p>

            <button type="submit" class="btn btn--primary btn--block" id="auth-submit-btn">
              <i data-lucide="log-in"></i><span>${mode === 'signup' ? 'Tạo tài khoản mới' : 'Đăng nhập'}</span>
            </button>
          </form>

          <div class="auth-footer">
            <button type="button" class="btn-link" id="auth-forgot-btn" ${mode === 'login' ? '' : 'hidden'}>Quên mật khẩu?</button>
            <button type="button" class="btn-link" data-modal-close>Dùng thử không cần đăng nhập</button>
          </div>
        </div>`,
      onMount(el, close) {
        const form = el.querySelector('#auth-form');
        const msgEl = el.querySelector('#auth-msg');
        const nameWrap = el.querySelector('#auth-name-wrap');
        const submitBtn = el.querySelector('#auth-submit-btn');
        const forgotBtn = el.querySelector('#auth-forgot-btn');
        const googleBtn = el.querySelector('#auth-google-btn');

        function setMsg(text, isOk = false) {
          msgEl.textContent = text;
          msgEl.className = `auth-msg ${isOk ? 'is-ok' : 'is-err'}`;
          msgEl.hidden = !text;
        }

        function switchMode(next) {
          mode = next;
          el.querySelectorAll('[data-auth-tab]').forEach((b) => b.classList.toggle('is-active', b.dataset.authTab === mode));
          nameWrap.hidden = mode !== 'signup';
          forgotBtn.hidden = mode !== 'login';
          submitBtn.innerHTML = mode === 'signup'
            ? '<i data-lucide="user-plus"></i><span>Tạo tài khoản mới</span>'
            : '<i data-lucide="log-in"></i><span>Đăng nhập</span>';
          setMsg('');
          FC.utils.renderIcons();
        }

        el.querySelectorAll('[data-auth-tab]').forEach((btn) => {
          btn.addEventListener('click', () => switchMode(btn.dataset.authTab));
        });

        googleBtn.addEventListener('click', async () => {
          googleBtn.disabled = true;
          setMsg('');
          try {
            await signInWithGoogle();
          } catch (err) {
            googleBtn.disabled = false;
            setMsg(translateAuthError(err));
          }
        });

        forgotBtn.addEventListener('click', async () => {
          const email = el.querySelector('#auth-email').value.trim();
          if (!email) {
            setMsg('Nhập Email của bạn ở trên rồi bấm Quên mật khẩu.');
            el.querySelector('#auth-email').focus();
            return;
          }
          try {
            await resetPassword(email);
            setMsg(`Đã gửi email đặt lại mật khẩu tới ${esc(email)}.`, true);
          } catch (err) {
            setMsg(translateAuthError(err));
          }
        });

        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const email = el.querySelector('#auth-email').value.trim();
          const password = el.querySelector('#auth-password').value;
          const displayName = el.querySelector('#auth-name').value.trim();

          if (!email || !password) {
            setMsg('Vui lòng nhập đầy đủ Email và mật khẩu.');
            return;
          }
          if (mode === 'signup' && password.length < 6) {
            setMsg('Mật khẩu cần tối thiểu 6 ký tự.');
            return;
          }

          submitBtn.disabled = true;
          setMsg('');
          try {
            if (mode === 'signup') {
              const data = await signUp({ email, password, displayName });
              if (data?.session) {
                toast('Tạo tài khoản & đăng nhập thành công!', 'success');
                close();
              } else {
                setMsg('Đã tạo tài khoản! Hãy kiểm tra Email để xác nhận rồi đăng nhập.', true);
                submitBtn.disabled = false;
              }
            } else {
              await signInWithPassword({ email, password });
              toast('Đăng nhập thành công! Đã tải tiến độ của bạn.', 'success');
              close();
            }
          } catch (err) {
            setMsg(translateAuthError(err));
            submitBtn.disabled = false;
          }
        });
      },
    });
    return modal;
  }

  function openClaimAdminModal() {
    if (!hasSession()) {
      openAuthModal('login');
      return;
    }
    FC.modal.open({
      title: 'Kích hoạt quyền Admin',
      size: 'sm',
      body: `
        <form class="form" id="claim-admin-form" novalidate>
          <p class="modal__text">Nhập mã kích hoạt Admin một lần để mở trang quản trị <strong>#/admin</strong> (quản lý kho từ, thông báo trang chủ & thành viên).</p>
          <label class="field">
            <span class="field__label">Mã kích hoạt Admin <em>*</em></span>
            <input class="input" name="passkey" id="claim-admin-key" autocomplete="off" placeholder="TS-ADM-..." autofocus required />
          </label>
          <p class="auth-msg" id="claim-admin-msg" hidden></p>
          <div class="modal__actions">
            <button type="button" class="btn btn--ghost" data-modal-close>Huỷ</button>
            <button type="submit" class="btn btn--primary" id="claim-admin-submit"><i data-lucide="shield-check"></i>Kích hoạt ngay</button>
          </div>
        </form>`,
      onMount(el, close) {
        const form = el.querySelector('#claim-admin-form');
        const msgEl = el.querySelector('#claim-admin-msg');
        const submit = el.querySelector('#claim-admin-submit');

        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const key = el.querySelector('#claim-admin-key').value.trim();
          if (!key) return;
          submit.disabled = true;
          msgEl.hidden = true;
          try {
            await claimAdminAccess(key);
            FC.utils.toast('Đã kích hoạt quyền Admin thành công!', 'success');
            close();
            window.location.hash = '#/admin';
          } catch (err) {
            msgEl.textContent = err?.message || 'Mã kích hoạt không hợp lệ.';
            msgEl.className = 'auth-msg is-err';
            msgEl.hidden = false;
            submit.disabled = false;
          }
        });
      },
    });
  }

  FC.cloud = {
    SUPABASE_URL,
    getClient: initClient,
    init,
    subscribe,
    getSnapshot,
    isReady,
    isAuthenticated,
    hasSession,
    isGuest,
    isAdmin,
    isBanned,
    getUser,
    getProfile,
    getSiteSettings,
    getCatalogOverrides,
    fetchPublicConfig,
    scheduleSync,
    syncNow,
    signUp,
    signInWithPassword,
    signInWithGoogle,
    resetPassword,
    signOut,
    claimAdminAccess,
    saveSiteSettings,
    upsertCatalogOverride,
    deleteCatalogOverride,
    listMembers,
    setMemberRole,
    setMemberBanned,
    fetchLeaderboard,
    openAuthModal,
    openClaimAdminModal,
  };
})(window.FC);
