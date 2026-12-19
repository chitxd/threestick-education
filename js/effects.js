/* ==========================================================================
   effects.js — Hệ thống hiệu ứng hạt Pixel Minecraft, chữ bay +XP & Confetti
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const PALETTES = {
    xp: ['#80C342', '#B9F66C', '#55A630', '#E6C15A'],
    gold: ['#E6C15A', '#FDE047', '#F59E0B', '#FFFBEB'],
    diamond: ['#38C8DE', '#67FFF2', '#A5F3FC', '#FFFFFF'],
    enchant: ['#C084FC', '#E879F9', '#A855F7', '#E6C15A'],
    confetti: ['#80C342', '#E6C15A', '#38C8DE', '#F97316', '#C084FC', '#EF4444'],
  };

  let initialized = false;
  let lastBurstAt = 0;

  function prefersReducedMotion() {
    try {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }

  function ensureLayer() {
    let layer = document.getElementById('mc-fx-layer');
    if (!layer && document.body) {
      layer = document.createElement('div');
      layer.id = 'mc-fx-layer';
      layer.className = 'mc-fx-layer';
      layer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(layer);
    }
    return layer;
  }

  function cloudSvg(variant) {
    if (variant === 1) {
      return `<svg viewBox="0 0 180 56" aria-hidden="true">
        <rect x="28" y="8" width="96" height="26" fill="#FFFFFF"/>
        <rect x="6" y="20" width="168" height="24" fill="#FFFFFF"/>
        <rect x="6" y="38" width="168" height="10" fill="#CFE7FA"/>
        <rect x="28" y="8" width="96" height="6" fill="#FFFFFF"/>
      </svg>`;
    }
    if (variant === 2) {
      return `<svg viewBox="0 0 140 48" aria-hidden="true">
        <rect x="22" y="6" width="76" height="22" fill="#FFFFFF"/>
        <rect x="6" y="16" width="128" height="22" fill="#FFFFFF"/>
        <rect x="6" y="32" width="128" height="8" fill="#CFE7FA"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 120 40" aria-hidden="true">
      <rect x="18" y="6" width="58" height="16" fill="#FFFFFF"/>
      <rect x="4" y="14" width="112" height="18" fill="#FFFFFF"/>
      <rect x="4" y="27" width="112" height="7" fill="#CFE7FA"/>
    </svg>`;
  }

  function mountWorldBackdrop() {
    if (document.querySelector('.mc-world-bg') || !document.body) return;
    const bg = document.createElement('div');
    bg.className = 'mc-world-bg';
    bg.setAttribute('aria-hidden', 'true');

    const starPositions = [
      [8, 9, 3], [16, 21, 4], [24, 12, 3], [33, 6, 4], [41, 18, 3], [52, 10, 3],
      [60, 22, 4], [68, 8, 3], [77, 15, 3], [86, 26, 4], [92, 11, 3], [11, 31, 3],
      [29, 28, 3], [47, 25, 4], [64, 33, 3], [74, 29, 3], [83, 7, 3], [95, 22, 4],
    ];
    const starsHtml = starPositions
      .map(([left, top, size], i) => {
        const dur = (2.6 + (i % 5) * 0.7).toFixed(1);
        const delay = (-i * 0.45).toFixed(2);
        return `<span class="mc-world-star" style="left:${left}%;top:${top}%;width:${size}px;height:${size}px;--tw-dur:${dur}s;--tw-delay:${delay}s"></span>`;
      })
      .join('');

    const clouds = [
      { top: 7, width: 176, dur: 74, delay: -14, variant: 1 },
      { top: 15, width: 138, dur: 96, delay: -52, variant: 2 },
      { top: 24, width: 118, dur: 118, delay: -30, variant: 3 },
      { top: 11, width: 152, dur: 84, delay: -68, variant: 2 },
    ];
    const cloudsHtml = clouds
      .map(
        (c) => `<div class="mc-world-cloud" style="top:${c.top}%;width:${c.width}px;--cloud-dur:${c.dur}s;--cloud-delay:${c.delay}s">${cloudSvg(c.variant)}</div>`
      )
      .join('');

    bg.innerHTML = `
      <div class="mc-world-bg__art mc-world-bg__art--night"></div>
      <div class="mc-world-bg__art mc-world-bg__art--day"></div>
      <div class="mc-world-bg__stars">${starsHtml}</div>
      <div class="mc-world-bg__clouds">${cloudsHtml}</div>
      <div class="mc-world-bg__scrim"></div>
    `;
    document.body.prepend(bg);
  }

  function mountAmbientMotes() {
    if (document.querySelector('.mc-ambient-layer') || !document.body) return;
    const ambient = document.createElement('div');
    ambient.className = 'mc-ambient-layer';
    ambient.setAttribute('aria-hidden', 'true');
    const tones = ['xp', 'gold', 'diamond', 'xp', 'gold'];

    for (let i = 0; i < 14; i++) {
      const mote = document.createElement('span');
      const tone = tones[i % tones.length];
      const left = Math.round(((i + 0.5) / 14) * 96 + (Math.random() * 4 - 2));
      const size = 4 + Math.floor(Math.random() * 4);
      const dur = (11 + Math.random() * 11).toFixed(1);
      const delay = (-Math.random() * 18).toFixed(1);
      const drift = Math.round(Math.random() * 44 - 22);
      mote.className = `mc-ambient-mote is-${tone}`;
      mote.style.cssText = `left:${Math.max(2, Math.min(98, left))}%;width:${size}px;height:${size}px;--dur:${dur}s;--delay:${delay}s;--drift:${drift}px`;
      ambient.appendChild(mote);
    }

    document.body.appendChild(ambient);
  }

  function burst(x, y, preset = 'xp', count = 14) {
    if (prefersReducedMotion()) return;
    const layer = ensureLayer();
    if (!layer) return;
    lastBurstAt = Date.now();
    const colors = PALETTES[preset] || PALETTES.xp;
    const safeCount = Math.max(1, Math.min(36, Number(count) || 14));

    for (let i = 0; i < safeCount; i++) {
      const p = document.createElement('span');
      const angle = (Math.PI * 2 * i) / safeCount + (Math.random() - 0.5) * 0.45;
      const dist = 34 + Math.random() * (preset === 'confetti' ? 88 : 54);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - (preset === 'confetti' ? 42 : 20);
      const rot = Math.round((Math.random() - 0.5) * 260);
      const size = preset === 'confetti' ? 6 + Math.floor(Math.random() * 4) : 4 + Math.floor(Math.random() * 4);
      const col = colors[i % colors.length];

      p.className = 'mc-fx-particle';
      p.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;background:${col};--dx:${dx.toFixed(1)}px;--dy:${dy.toFixed(1)}px;--rot:${rot}deg`;
      layer.appendChild(p);
      setTimeout(() => p.remove(), 760);
    }
  }

  function getElCenter(el) {
    if (el && typeof el.getBoundingClientRect === 'function') {
      const r = el.getBoundingClientRect();
      if (r.width > 0 || r.height > 0) {
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }
    }
    return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  }

  function burstFromEl(el, preset = 'xp', count = 14) {
    const pos = getElCenter(el);
    burst(pos.x, pos.y, preset, count);
  }

  function floatText(x, y, text, tone = 'xp') {
    if (prefersReducedMotion()) return;
    const layer = ensureLayer();
    if (!layer || !text) return;
    const node = document.createElement('span');
    node.className = `mc-fx-float is-${tone}`;
    node.textContent = String(text);
    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
    layer.appendChild(node);
    setTimeout(() => node.remove(), 980);
  }

  function floatTextFromEl(el, text, tone = 'xp') {
    const pos = getElCenter(el);
    floatText(pos.x, pos.y - 10, text, tone);
  }

  function celebrate() {
    if (prefersReducedMotion()) return;
    const w = window.innerWidth || 1024;
    const h = window.innerHeight || 720;
    const y = Math.max(120, Math.round(h * 0.28));
    burst(Math.round(w * 0.22), y, 'confetti', 18);
    setTimeout(() => burst(Math.round(w * 0.5), Math.max(90, y - 30), 'confetti', 22), 140);
    setTimeout(() => burst(Math.round(w * 0.78), y, 'confetti', 18), 280);
  }

  function init() {
    if (initialized) return;
    initialized = true;
    mountWorldBackdrop();
    if (prefersReducedMotion()) return;
    mountAmbientMotes();
    ensureLayer();

    document.addEventListener(
      'click',
      (e) => {
        const btn = e.target && e.target.closest ? e.target.closest('.btn--primary') : null;
        if (!btn || btn.disabled) return;
        if (Date.now() - lastBurstAt < 180) return;
        const x = e.clientX || getElCenter(btn).x;
        const y = e.clientY || getElCenter(btn).y;
        burst(x, y, 'xp', 6);
      },
      { passive: true }
    );
  }

  FC.fx = {
    init,
    burst,
    burstFromEl,
    floatText,
    floatTextFromEl,
    celebrate,
  };
})(window.FC);
