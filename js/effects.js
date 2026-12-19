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
