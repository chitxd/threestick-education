/* ==========================================================================
   adventure/atmosphere.js — Dynamic Biome Theme Engine (CSS FX + Pixel SVGs)
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const esc = (v) => (FC.utils ? FC.utils.escapeHtml(v) : String(v ?? ''));

  function themeVars(biome) {
    const p = biome?.palette || {};
    return [
      `--adv-sky-top:${p.skyTop || '#1d6fa5'}`,
      `--adv-sky-bottom:${p.skyBottom || '#0e3e63'}`,
      `--adv-ground:${p.groundColor || '#144f7a'}`,
      `--adv-card:${p.cardBg || '#141b24'}`,
      `--adv-border-light:${p.borderLight || '#74c0fc'}`,
      `--adv-border-dark:${p.borderDark || '#0b0e14'}`,
      `--adv-accent:${p.accent || '#80C342'}`,
      `--adv-text:${p.textPrimary || '#F2E6C9'}`,
      `--adv-text-muted:${p.textSecondary || '#B8B0A0'}`,
    ].join(';');
  }

  function particles(count, extraFn) {
    let html = '';
    for (let i = 0; i < count; i++) {
      const left = ((i * 37 + 13) % 94) + 3;
      const delay = ((i * 0.43) % 4.5).toFixed(2);
      const dur = (3.4 + ((i * 0.71) % 3.6)).toFixed(2);
      const size = 4 + ((i * 3) % 6);
      const style = `--fx-left:${left}%;--fx-delay:${delay}s;--fx-dur:${dur}s;--fx-size:${size}px;${extraFn ? extraFn(i) : ''}`;
      html += `<span class="adv-p" style="${style}"></span>`;
    }
    return html;
  }

  function renderAmbient(effect) {
    const fx = effect || 'none';
    if (fx === 'none') return '<div class="adv-fx adv-fx--none" aria-hidden="true"></div>';

    if (fx === 'powderSnowFrost' || fx === 'sculkPulse' || fx === 'sunbeams' || fx === 'sandHaze' || fx === 'sulfurMist') {
      return `<div class="adv-fx adv-fx--${fx}" aria-hidden="true"><div class="adv-fx__veil"></div>${particles(10)}</div>`;
    }
    if (fx === 'windLines') {
      return `<div class="adv-fx adv-fx--windLines" aria-hidden="true">${particles(9, (i) => `--fx-top:${10 + ((i * 11) % 75)}%;`)}</div>`;
    }
    return `<div class="adv-fx adv-fx--${fx}" aria-hidden="true">${particles(14)}</div>`;
  }

  function renderBiomeIcon(biome) {
    const fallbackSvg = (FC.biomeArt && typeof FC.biomeArt.renderBiomeEmblem === 'function')
      ? FC.biomeArt.renderBiomeEmblem(biome)
      : (() => {
          const t = biome?.iconType || biome?.region || 'ocean';
          const accent = biome?.palette?.accent || '#80C342';
          const sky = biome?.palette?.skyTop || '#2d4c3e';
          return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><rect width="24" height="24" fill="${sky}"/><rect x="4" y="6" width="16" height="12" fill="${accent}" data-icon="${esc(t)}"/></svg>`;
        })();

    const logoSrc = biome?.logoImage || (biome?.id ? `public/assets/biomes/logos/${String(biome.id).replace(/-/g, '_')}.png` : '');
    if (!logoSrc) return fallbackSvg;

    return `
      <div class="adv-biome-img-wrap">
        <div class="adv-biome-fallback">${fallbackSvg}</div>
        <img class="adv-biome-logo-img" src="${esc(logoSrc)}" alt="${esc(biome?.name || 'Biome')}" loading="lazy" decoding="async"
          onload="this.classList.add('is-loaded');if(this.previousElementSibling)this.previousElementSibling.hidden=true;"
          onerror="this.remove();" />
      </div>`;
  }

  function renderBackdrop(biome) {
    const fallbackSvg = (FC.biomeArt && typeof FC.biomeArt.renderBiomeBackdrop === 'function')
      ? FC.biomeArt.renderBiomeBackdrop(biome)
      : '';
    const bgSrc = biome?.backgroundImage || (biome?.id ? `public/assets/biomes/backgrounds/${String(biome.id).replace(/-/g, '_')}.png` : '');

    return `
      <div class="adv-backdrop" aria-hidden="true">
        ${fallbackSvg}
        ${bgSrc ? `<img class="adv-backdrop__img" src="${esc(bgSrc)}" alt="" decoding="async" onload="this.classList.add('is-loaded');" onerror="this.remove();" />` : ''}
      </div>`;
  }

  function renderDecorStrip(biome) {
    const p = biome?.palette || {};
    const dt = biome?.decorType || 'plains';
    const ground = p.groundColor || '#26421d';
    const accent = p.accent || '#80C342';
    const light = p.borderLight || '#74c0fc';

    let shapes = '';
    if (dt === 'ocean' || dt === 'coral' || dt === 'monument' || dt === 'magma') {
      shapes = `
        <rect x="0" y="34" width="320" height="14" fill="${ground}"/>
        <rect x="20" y="16" width="6" height="20" fill="#2e8b57"/>
        <rect x="34" y="22" width="6" height="14" fill="#3aa86b"/>
        <rect x="130" y="18" width="8" height="18" fill="${dt === 'coral' ? '#ff6b9d' : '#2e8b57'}"/>
        <rect x="148" y="24" width="8" height="12" fill="${dt === 'coral' ? '#ffca3a' : light}"/>
        <rect x="250" y="14" width="6" height="22" fill="#2e8b57"/>
        <rect x="275" y="24" width="10" height="12" fill="${dt === 'magma' ? '#ff5900' : accent}"/>`;
    } else if (dt === 'peaks' || dt === 'iceberg' || dt === 'snowy' || dt === 'gravel') {
      shapes = `
        <polygon points="0,48 45,10 90,48" fill="${ground}"/>
        <polygon points="75,48 135,6 195,48" fill="${light}" opacity="0.5"/>
        <polygon points="180,48 240,12 300,48" fill="${ground}"/>
        <rect x="0" y="38" width="320" height="10" fill="${ground}"/>`;
    } else if (dt === 'sculk' || dt === 'void' || dt === 'end-main' || dt === 'end-city' || dt === 'end-island') {
      shapes = `
        <rect x="0" y="36" width="320" height="12" fill="${ground}"/>
        <rect x="24" y="10" width="16" height="28" fill="#181224"/>
        <rect x="29" y="4" width="6" height="6" fill="${accent}"/>
        <rect x="150" y="18" width="20" height="20" fill="#181224"/>
        <rect x="268" y="8" width="16" height="30" fill="#181224"/>
        <rect x="273" y="2" width="6" height="6" fill="${accent}"/>`;
    } else if (dt === 'nether' || dt === 'soul' || dt === 'crimson' || dt === 'warped' || dt === 'basalt') {
      shapes = `
        <rect x="0" y="36" width="320" height="12" fill="${ground}"/>
        <rect x="18" y="14" width="10" height="24" fill="${light}" opacity="0.7"/>
        <rect x="92" y="22" width="16" height="14" fill="${accent}"/>
        <rect x="210" y="12" width="12" height="26" fill="${light}" opacity="0.7"/>
        <rect x="270" y="20" width="14" height="16" fill="${accent}"/>`;
    } else {
      shapes = `
        <rect x="0" y="36" width="320" height="12" fill="${ground}"/>
        <rect x="28" y="18" width="6" height="18" fill="#5c3b20"/>
        <rect x="18" y="8" width="26" height="12" fill="${accent}"/>
        <rect x="154" y="28" width="6" height="8" fill="${light}"/>
        <rect x="268" y="16" width="6" height="20" fill="#5c3b20"/>
        <rect x="256" y="6" width="30" height="12" fill="${accent}"/>`;
    }
    return `<svg class="adv-decor-strip" viewBox="0 0 320 48" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">${shapes}</svg>`;
  }

  function renderBossSvg(boss, biome) {
    const sp = boss?.sprite || 'warden';
    const accent = biome?.palette?.accent || '#ff4d4d';

    const SPRITES = {
      warden: `<rect x="4" y="4" width="24" height="24" fill="#0d232b"/><rect x="2" y="6" width="4" height="6" fill="#00d4c8"/><rect x="26" y="6" width="4" height="6" fill="#00d4c8"/><rect x="8" y="18" width="16" height="8" fill="#00f0e0"/><rect x="11" y="20" width="10" height="4" fill="#0a161c"/><rect x="8" y="10" width="16" height="4" fill="#133d4a"/>`,
      'ender-dragon': `<rect x="4" y="8" width="24" height="18" fill="#15121c"/><rect x="8" y="3" width="4" height="6" fill="#2e2a3d"/><rect x="20" y="3" width="4" height="6" fill="#2e2a3d"/><rect x="7" y="13" width="6" height="4" fill="#d946ef"/><rect x="19" y="13" width="6" height="4" fill="#d946ef"/><rect x="10" y="21" width="12" height="5" fill="#2a2438"/>`,
      drowned: `<rect x="5" y="4" width="22" height="24" fill="#2d6e68"/><rect x="8" y="11" width="5" height="3" fill="#70fff2"/><rect x="19" y="11" width="5" height="3" fill="#70fff2"/><rect x="10" y="19" width="12" height="4" fill="#18423e"/>`,
      guardian: `<rect x="5" y="5" width="22" height="22" fill="#3a8f85"/><rect x="1" y="14" width="4" height="4" fill="#f5a623"/><rect x="27" y="14" width="4" height="4" fill="#f5a623"/><rect x="14" y="1" width="4" height="4" fill="#f5a623"/><rect x="10" y="10" width="12" height="12" fill="#f5f5f5"/><rect x="13" y="13" width="6" height="6" fill="#d9381e"/>`,
      pufferfish: `<rect x="5" y="6" width="22" height="20" fill="#f5c518"/><rect x="2" y="10" width="3" height="3" fill="#d49e00"/><rect x="27" y="10" width="3" height="3" fill="#d49e00"/><rect x="8" y="12" width="4" height="4" fill="#111"/><rect x="20" y="12" width="4" height="4" fill="#111"/><rect x="11" y="19" width="10" height="5" fill="#fff3c4"/>`,
      'polar-bear': `<rect x="5" y="5" width="22" height="22" fill="#f2f6fa"/><rect x="4" y="4" width="5" height="5" fill="#dce5ed"/><rect x="23" y="4" width="5" height="5" fill="#dce5ed"/><rect x="9" y="12" width="4" height="3" fill="#1a1f24"/><rect x="19" y="12" width="4" height="3" fill="#1a1f24"/><rect x="12" y="17" width="8" height="6" fill="#d6e0ea"/><rect x="14" y="18" width="4" height="2" fill="#1a1f24"/>`,
      mooshroom: `<rect x="5" y="6" width="22" height="21" fill="#b82525"/><rect x="8" y="9" width="5" height="5" fill="#fff5f5"/><rect x="19" y="8" width="4" height="4" fill="#fff5f5"/><rect x="8" y="15" width="4" height="3" fill="#111"/><rect x="20" y="15" width="4" height="3" fill="#111"/><rect x="10" y="20" width="12" height="6" fill="#e6b8b8"/>`,
      goat: `<rect x="6" y="7" width="20" height="20" fill="#e8e2d5"/><rect x="7" y="2" width="4" height="6" fill="#706659"/><rect x="21" y="2" width="4" height="6" fill="#706659"/><rect x="8" y="14" width="4" height="3" fill="#1f1d1a"/><rect x="20" y="14" width="4" height="3" fill="#1f1d1a"/><rect x="12" y="20" width="8" height="6" fill="#c7bfb0"/>`,
      stray: `<rect x="5" y="5" width="22" height="22" fill="#9fb5bd"/><rect x="8" y="12" width="5" height="4" fill="#dcf6ff"/><rect x="19" y="12" width="5" height="4" fill="#dcf6ff"/><rect x="11" y="20" width="10" height="3" fill="#2c3e45"/>`,
      ravager: `<rect x="4" y="5" width="24" height="22" fill="#5e5b59"/><rect x="2" y="9" width="4" height="6" fill="#d9d0b8"/><rect x="26" y="9" width="4" height="6" fill="#d9d0b8"/><rect x="8" y="12" width="4" height="3" fill="#55e655"/><rect x="20" y="12" width="4" height="3" fill="#55e655"/><rect x="10" y="19" width="12" height="6" fill="#423f3d"/>`,
      bee: `<rect x="5" y="6" width="22" height="20" fill="#f5c518"/><rect x="5" y="18" width="22" height="5" fill="#2b2116"/><rect x="7" y="10" width="5" height="5" fill="#111"/><rect x="20" y="10" width="5" height="5" fill="#111"/><rect x="9" y="11" width="2" height="2" fill="#63d2ff"/><rect x="21" y="11" width="2" height="2" fill="#63d2ff"/>`,
      wolf: `<rect x="5" y="6" width="22" height="21" fill="#b8b5b0"/><rect x="5" y="3" width="5" height="5" fill="#8f8c87"/><rect x="22" y="3" width="5" height="5" fill="#8f8c87"/><rect x="8" y="13" width="4" height="3" fill="#e03131"/><rect x="20" y="13" width="4" height="3" fill="#e03131"/><rect x="11" y="19" width="10" height="6" fill="#e6e2dc"/>`,
      illager: `<rect x="5" y="4" width="22" height="24" fill="#8a8f91"/><rect x="7" y="10" width="18" height="3" fill="#2c3032"/><rect x="8" y="13" width="4" height="3" fill="#2e8b57"/><rect x="20" y="13" width="4" height="3" fill="#2e8b57"/><rect x="13" y="17" width="6" height="8" fill="#6e7375"/>`,
      golem: `<rect x="5" y="4" width="22" height="24" fill="#c9c2b8"/><rect x="8" y="11" width="5" height="3" fill="#e04338"/><rect x="19" y="11" width="5" height="3" fill="#e04338"/><rect x="13" y="15" width="6" height="9" fill="#a8a095"/><rect x="5" y="4" width="22" height="4" fill="#4f8a3e"/>`,
      spider: `<rect x="4" y="8" width="24" height="18" fill="#242024"/><rect x="6" y="14" width="4" height="3" fill="#e02424"/><rect x="12" y="14" width="3" height="3" fill="#e02424"/><rect x="17" y="14" width="3" height="3" fill="#e02424"/><rect x="22" y="14" width="4" height="3" fill="#e02424"/>`,
      creaking: `<rect x="6" y="3" width="20" height="26" fill="#484b4f"/><rect x="9" y="9" width="4" height="4" fill="#ff8c24"/><rect x="19" y="9" width="4" height="4" fill="#ff8c24"/><rect x="14" y="17" width="4" height="4" fill="#ff8c24"/>`,
      creeper: `<rect x="5" y="4" width="22" height="24" fill="#45a832"/><rect x="8" y="10" width="5" height="5" fill="#111"/><rect x="19" y="10" width="5" height="5" fill="#111"/><rect x="13" y="15" width="6" height="5" fill="#111"/><rect x="10" y="18" width="3" height="6" fill="#111"/><rect x="19" y="18" width="3" height="6" fill="#111"/>`,
      slime: `<rect x="4" y="4" width="24" height="24" fill="#70c954" opacity="0.85"/><rect x="7" y="7" width="18" height="18" fill="#4f9e36"/><rect x="9" y="11" width="4" height="4" fill="#111"/><rect x="19" y="11" width="4" height="4" fill="#111"/><rect x="14" y="18" width="4" height="3" fill="#111"/>`,
      witch: `<rect x="5" y="10" width="22" height="18" fill="#8f8b85"/><rect x="3" y="8" width="26" height="4" fill="#2c2436"/><rect x="9" y="2" width="14" height="6" fill="#3a2f4a"/><rect x="10" y="14" width="4" height="3" fill="#4a1d6b"/><rect x="18" y="14" width="4" height="3" fill="#4a1d6b"/><rect x="13" y="18" width="6" height="7" fill="#75716b"/>`,
      skeleton: `<rect x="5" y="4" width="22" height="24" fill="#d9d9d9"/><rect x="8" y="12" width="5" height="4" fill="#1a1a1a"/><rect x="19" y="12" width="5" height="4" fill="#1a1a1a"/><rect x="14" y="17" width="4" height="2" fill="#4a4a4a"/><rect x="9" y="21" width="14" height="3" fill="#262626"/>`,
      phantom: `<rect x="4" y="8" width="24" height="16" fill="#3f529c"/><rect x="8" y="12" width="5" height="4" fill="#40ff63"/><rect x="19" y="12" width="5" height="4" fill="#40ff63"/><rect x="10" y="19" width="12" height="3" fill="#d9d0c1"/>`,
      ghast: `<rect x="4" y="4" width="24" height="24" fill="#f0f0f0"/><rect x="8" y="11" width="4" height="4" fill="#d92b2b"/><rect x="20" y="11" width="4" height="4" fill="#d92b2b"/><rect x="12" y="18" width="8" height="6" fill="#c94b4b"/>`,
      'wither-skeleton': `<rect x="5" y="4" width="22" height="24" fill="#262628"/><rect x="8" y="12" width="5" height="4" fill="#8c8c94"/><rect x="19" y="12" width="5" height="4" fill="#8c8c94"/><rect x="9" y="21" width="14" height="3" fill="#111"/>`,
      piglin: `<rect x="5" y="5" width="22" height="22" fill="#d99b7e"/><rect x="10" y="15" width="12" height="7" fill="#f0b699"/><rect x="8" y="11" width="4" height="3" fill="#fff"/><rect x="20" y="11" width="4" height="3" fill="#fff"/><rect x="10" y="19" width="3" height="3" fill="#fff3c4"/><rect x="19" y="19" width="3" height="3" fill="#fff3c4"/>`,
      enderman: `<rect x="5" y="4" width="22" height="24" fill="#141217"/><rect x="7" y="13" width="6" height="3" fill="#d946ef"/><rect x="19" y="13" width="6" height="3" fill="#d946ef"/><rect x="9" y="14" width="2" height="1" fill="#f5d0fe"/><rect x="21" y="14" width="2" height="1" fill="#f5d0fe"/>`,
      'magma-cube': `<rect x="5" y="5" width="22" height="22" fill="#330d0d"/><rect x="8" y="11" width="4" height="4" fill="#ff9900"/><rect x="20" y="11" width="4" height="4" fill="#ff9900"/><rect x="5" y="18" width="22" height="3" fill="#ff4500"/>`,
      shulker: `<rect x="4" y="4" width="24" height="9" fill="#9c66a1"/><rect x="4" y="19" width="24" height="9" fill="#84528a"/><rect x="9" y="12" width="14" height="8" fill="#f2e6a7"/><rect x="11" y="14" width="3" height="3" fill="#111"/><rect x="18" y="14" width="3" height="3" fill="#111"/>`,
      endermite: `<rect x="6" y="10" width="20" height="14" fill="#4f375e"/><rect x="10" y="14" width="12" height="4" fill="#c93662"/>`,
      'void-shadow': `<rect x="5" y="4" width="22" height="24" fill="#07070a"/><rect x="8" y="12" width="5" height="3" fill="#ffffff"/><rect x="19" y="12" width="5" height="3" fill="#ffffff"/><rect x="11" y="19" width="10" height="2" fill="#6b6b80"/>`,
    };

    const body = SPRITES[sp] || SPRITES.warden;
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
        <rect width="32" height="32" fill="#0c0e14"/>
        <rect x="0.5" y="0.5" width="31" height="31" fill="none" stroke="${accent}" stroke-width="1"/>
        ${body}
      </svg>`;
  }

  /** Trái tim pixel 9x9 chuẩn Minecraft (đầy hoặc rỗng, tọa độ tuyệt đối bằng rect) */
  function renderHeartSvg(state = true) {
    const mode = state === true ? 'full' : state === false ? 'empty' : state;
    const outline =
      '<rect x="2" y="0" width="2" height="1"/><rect x="5" y="0" width="2" height="1"/>' +
      '<rect x="1" y="1" width="1" height="1"/><rect x="4" y="1" width="1" height="1"/><rect x="7" y="1" width="1" height="1"/>' +
      '<rect x="0" y="2" width="1" height="3"/><rect x="8" y="2" width="1" height="3"/>' +
      '<rect x="1" y="5" width="1" height="1"/><rect x="7" y="5" width="1" height="1"/>' +
      '<rect x="2" y="6" width="1" height="1"/><rect x="6" y="6" width="1" height="1"/>' +
      '<rect x="3" y="7" width="1" height="1"/><rect x="5" y="7" width="1" height="1"/>' +
      '<rect x="4" y="8" width="1" height="1"/>';

    const baseFill =
      '<rect x="2" y="1" width="2" height="1"/><rect x="5" y="1" width="2" height="1"/>' +
      '<rect x="1" y="2" width="7" height="3"/>' +
      '<rect x="2" y="5" width="5" height="1"/>' +
      '<rect x="3" y="6" width="3" height="1"/>' +
      '<rect x="4" y="7" width="1" height="1"/>';

    const innerDark =
      '<rect x="2" y="2" width="1" height="1"/><rect x="6" y="2" width="1" height="1"/>' +
      '<rect x="2" y="3" width="2" height="1"/><rect x="5" y="3" width="2" height="1"/>' +
      '<rect x="3" y="4" width="1" height="1"/><rect x="5" y="4" width="1" height="1"/>';

    if (mode === 'empty') {
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true">
          <g fill="#000000">${outline}</g>
          <g fill="#2c2c32">${baseFill}</g>
          <g fill="#1a1a1f">${innerDark}</g>
        </svg>`;
    }

    if (mode === 'half') {
      const leftFill =
        '<rect x="2" y="1" width="2" height="1"/>' +
        '<rect x="1" y="2" width="4" height="3"/>' +
        '<rect x="2" y="5" width="3" height="1"/>' +
        '<rect x="3" y="6" width="2" height="1"/>' +
        '<rect x="4" y="7" width="1" height="1"/>';
      const leftRim =
        '<rect x="1" y="4" width="1" height="1"/><rect x="2" y="5" width="1" height="1"/>' +
        '<rect x="3" y="6" width="1" height="1"/><rect x="4" y="7" width="1" height="1"/>';
      const leftEye =
        '<rect x="2" y="2" width="1" height="1"/><rect x="2" y="3" width="2" height="1"/><rect x="3" y="4" width="1" height="1"/>';
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true">
          <g fill="#000000">${outline}</g>
          <g fill="#2c2c32">${baseFill}</g>
          <g fill="#1a1a1f">${innerDark}</g>
          <g fill="#ff0000">${leftFill}</g>
          <g fill="#bb1414">${leftRim}</g>
          <g fill="#600000">${leftEye}</g>
        </svg>`;
    }

    const rimShade =
      '<rect x="1" y="4" width="1" height="1"/><rect x="7" y="4" width="1" height="1"/>' +
      '<rect x="2" y="5" width="1" height="1"/><rect x="6" y="5" width="1" height="1"/>' +
      '<rect x="3" y="6" width="1" height="1"/><rect x="5" y="6" width="1" height="1"/>' +
      '<rect x="4" y="7" width="1" height="1"/>';

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true">
        <g fill="#000000">${outline}</g>
        <g fill="#ff0000">${baseFill}</g>
        <g fill="#bb1414">${rimShade}</g>
        <g fill="#600000">${innerDark}</g>
      </svg>`;
  }

  FC.adventureAtmosphere = {
    themeVars,
    renderAmbient,
    renderBackdrop,
    renderBiomeIcon,
    renderDecorStrip,
    renderBossSvg,
    renderHeartSvg,
  };
})(window.FC);
