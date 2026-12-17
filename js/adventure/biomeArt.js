/* ==========================================================================
   adventure/biomeArt.js — Minh họa SVG Emblem & Toàn cảnh 16:9 cho 66 Biomes
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const { escapeHtml: esc } = FC.utils;

  const MATERIALS = {
    cherry: { fLight: '#b36b58', fMid: '#854638', fDark: '#57281e', grain: '#4a2118', mLight: '#ffe066', mMid: '#e6a825', mDark: '#9e680c', gLight: '#b8ffcf', gMid: '#38d975', gDark: '#168742', stone: '#9e978f', sDark: '#6b645c', pLight: '#a66844', pDark: '#59331d', tFill: '#ff9ec4', tFill2: '#ffd166' },
    oak: { fLight: '#b07b46', fMid: '#825529', fDark: '#543415', grain: '#472a0f', mLight: '#ffe066', mMid: '#e6a825', mDark: '#9e680c', gLight: '#b8ffcf', gMid: '#38d975', gDark: '#168742', stone: '#9c968e', sDark: '#68625b', pLight: '#946134', pDark: '#4f3117', tFill: '#8be04e', tFill2: '#ffd166' },
    spruce: { fLight: '#825736', fMid: '#593a22', fDark: '#382312', grain: '#2b190b', mLight: '#ffe066', mMid: '#d99b26', mDark: '#8f5d0b', gLight: '#a8f7ff', gMid: '#2dc2e0', gDark: '#12738a', stone: '#8f9499', sDark: '#595e63', pLight: '#734a2b', pDark: '#3b2413', tFill: '#a3e6b4', tFill2: '#ffe066' },
    birch: { fLight: '#f2ede0', fMid: '#d6cfb8', fDark: '#9c9581', grain: '#2e2c27', mLight: '#ffe066', mMid: '#e6a825', mDark: '#9e680c', gLight: '#d9ff8f', gMid: '#7acc29', gDark: '#46820e', stone: '#8a8d91', sDark: '#575a5e', pLight: '#8f6339', pDark: '#4a3118', tFill: '#b5ed6b', tFill2: '#ffe066' },
    'dark-oak': { fLight: '#66432a', fMid: '#452b19', fDark: '#26160b', grain: '#1a0e06', mLight: '#ffe066', mMid: '#d49422', mDark: '#87550a', gLight: '#ffd18a', gMid: '#f27d2e', gDark: '#9c4009', stone: '#7a7775', sDark: '#4a4745', pLight: '#5c3b24', pDark: '#2e1b0f', tFill: '#f5c26b', tFill2: '#e68a45' },
    bamboo: { fLight: '#a3d94e', fMid: '#75ad26', fDark: '#47700f', grain: '#375908', mLight: '#ffe066', mMid: '#e6a825', mDark: '#9e680c', gLight: '#d4ff9e', gMid: '#6be03b', gDark: '#2e8712', stone: '#999588', sDark: '#635f54', pLight: '#875d32', pDark: '#472e14', tFill: '#b3ff66', tFill2: '#ffe066' },
    prismarine: { fLight: '#52c7b8', fMid: '#2b8a84', fDark: '#164d4a', grain: '#0f3836', mLight: '#fff3a1', mMid: '#e6b830', mDark: '#99700e', gLight: '#b3fffb', gMid: '#22e3d9', gDark: '#0b857e', stone: '#689c97', sDark: '#365c58', pLight: '#286e6b', pDark: '#113836', tFill: '#7df9ff', tFill2: '#ffe066' },
    ice: { fLight: '#cff2ff', fMid: '#8ad4f5', fDark: '#478fb8', grain: '#ffffff', mLight: '#e3f7ff', mMid: '#7bc7ed', mDark: '#377399', gLight: '#ffffff', gMid: '#5ce1ff', gDark: '#1988b3', stone: '#9dc2d6', sDark: '#5b7d91', pLight: '#497ca1', pDark: '#214059', tFill: '#c7f4ff', tFill2: '#ffe066' },
    'packed-ice': { fLight: '#b5e7ff', fMid: '#6cb8e6', fDark: '#326f99', grain: '#e6f8ff', mLight: '#e0f4ff', mMid: '#74c0fc', mDark: '#2f6f9e', gLight: '#e0ffff', gMid: '#45d4ff', gDark: '#15779c', stone: '#8fb4cc', sDark: '#52738a', pLight: '#36688f', pDark: '#193752', tFill: '#aee8ff', tFill2: '#ffd166' },
    snow: { fLight: '#ffffff', fMid: '#dcebf5', fDark: '#8eb1c7', grain: '#b9d6e8', mLight: '#ffe066', mMid: '#e6a825', mDark: '#9e680c', gLight: '#c9f7ff', gMid: '#4cd3f5', gDark: '#19799c', stone: '#a4b7c2', sDark: '#697c87', pLight: '#597487', pDark: '#2c3d4a', tFill: '#e6f7ff', tFill2: '#ffd166' },
    sandstone: { fLight: '#f7e5ad', fMid: '#d9bc73', fDark: '#997d3d', grain: '#82672d', mLight: '#ffe066', mMid: '#e6a825', mDark: '#9e680c', gLight: '#b8ffcf', gMid: '#38d975', gDark: '#168742', stone: '#bfb08e', sDark: '#857758', pLight: '#ad8644', pDark: '#5e451e', tFill: '#ffe380', tFill2: '#ffb84d' },
    terracotta: { fLight: '#e38d5b', fMid: '#b8572c', fDark: '#752d10', grain: '#5e2109', mLight: '#ffe066', mMid: '#e69b25', mDark: '#9e5d0c', gLight: '#fff099', gMid: '#ffae33', gDark: '#ad580a', stone: '#ba8975', sDark: '#7d5242', pLight: '#9c4b27', pDark: '#54230e', tFill: '#ffc278', tFill2: '#ffe680' },
    copper: { fLight: '#e0895e', fMid: '#b85e35', fDark: '#703115', grain: '#45b89d', mLight: '#a6fff0', mMid: '#3ec7ac', mDark: '#197864', gLight: '#c7ffe8', gMid: '#4be8a9', gDark: '#198f5e', stone: '#8c7a6e', sDark: '#57483f', pLight: '#8c5132', pDark: '#472513', tFill: '#ffb37a', tFill2: '#6bf2d5' },
    mycelium: { fLight: '#a896ab', fMid: '#7c6a80', fDark: '#4d3e52', grain: '#3a2d3d', mLight: '#ffe066', mMid: '#e6a825', mDark: '#9e680c', gLight: '#ffb8c6', gMid: '#ff4d6d', gDark: '#9e1932', stone: '#998b9c', sDark: '#635666', pLight: '#73576b', pDark: '#3d2a38', tFill: '#ff8ca3', tFill2: '#ffd97d' },
    mud: { fLight: '#7d5852', fMid: '#593732', fDark: '#331c19', grain: '#261311', mLight: '#ffe066', mMid: '#d99b26', mDark: '#8f5d0b', gLight: '#e2ff99', gMid: '#94db37', gDark: '#4b820e', stone: '#6e6569', sDark: '#453e42', pLight: '#5e3c36', pDark: '#2e1a17', tFill: '#b8f26b', tFill2: '#ffd166' },
    stone: { fLight: '#b3b8bd', fMid: '#80858a', fDark: '#4c5054', grain: '#3c4043', mLight: '#ffe066', mMid: '#e6a825', mDark: '#9e680c', gLight: '#b8ffcf', gMid: '#38d975', gDark: '#168742', stone: '#9ea3a8', sDark: '#61666b', pLight: '#6b7075', pDark: '#363a3d', tFill: '#e8eef2', tFill2: '#ffe066' },
    sculk: { fLight: '#1c4d59', fMid: '#0e2c36', fDark: '#06151a', grain: '#00d4c8', mLight: '#80fff7', mMid: '#00d4c8', mDark: '#006e68', gLight: '#c7fffc', gMid: '#00f5e6', gDark: '#00877f', stone: '#263840', sDark: '#111d24', pLight: '#123842', pDark: '#071b21', tFill: '#4df7ec', tFill2: '#ffd166' },
    netherrack: { fLight: '#ab3232', fMid: '#781d1d', fDark: '#450b0b', grain: '#2e0505', mLight: '#ffe066', mMid: '#ff9524', mDark: '#a34705', gLight: '#ffcf80', gMid: '#ff6a1a', gDark: '#a82800', stone: '#5e4343', sDark: '#362222', pLight: '#752222', pDark: '#3b0c0c', tFill: '#ff8e52', tFill2: '#ffe066' },
    'soul-sand': { fLight: '#786255', fMid: '#524138', fDark: '#2e221d', grain: '#211814', mLight: '#9cf4ff', mMid: '#38e4ff', mDark: '#0e7e99', gLight: '#c7fbff', gMid: '#38e4ff', gDark: '#0d849e', stone: '#615650', sDark: '#38302c', pLight: '#473932', pDark: '#241b17', tFill: '#6eeeff', tFill2: '#ffd166' },
    crimson: { fLight: '#b82a49', fMid: '#85162f', fDark: '#4a0817', grain: '#33030e', mLight: '#ffe066', mMid: '#f5a623', mDark: '#9e5d06', gLight: '#fff09e', gMid: '#ffba3b', gDark: '#a86508', stone: '#6e454f', sDark: '#3d2228', pLight: '#801b32', pDark: '#3d0814', tFill: '#ff8da6', tFill2: '#ffe066' },
    warped: { fLight: '#24aba0', fMid: '#13756d', fDark: '#08423e', grain: '#042926', mLight: '#b8fff6', mMid: '#38e4c8', mDark: '#0e8571', gLight: '#f0b8ff', gMid: '#c94dff', gDark: '#6b1299', stone: '#3f6e6a', sDark: '#1e3d3b', pLight: '#176e67', pDark: '#093632', tFill: '#6bf7e6', tFill2: '#f0a6ff' },
    basalt: { fLight: '#615e69', fMid: '#3e3c45', fDark: '#1f1e24', grain: '#141317', mLight: '#ffb870', mMid: '#ff731a', mDark: '#9e3203', gLight: '#ffd180', gMid: '#ff5900', gDark: '#992200', stone: '#524f59', sDark: '#2e2c33', pLight: '#3d3b42', pDark: '#1a191f', tFill: '#ffb870', tFill2: '#ff7340' },
    'end-stone': { fLight: '#ede6ad', fMid: '#cfc684', fDark: '#8a8248', grain: '#706832', mLight: '#f0abff', mMid: '#b54ee0', mDark: '#5e1780', gLight: '#f7c7ff', gMid: '#d946ef', gDark: '#7a1294', stone: '#948d68', sDark: '#575239', pLight: '#472a57', pDark: '#22102b', tFill: '#f2e89d', tFill2: '#ea80fc' },
    purpur: { fLight: '#c28bc7', fMid: '#945a99', fDark: '#592e5e', grain: '#421e47', mLight: '#fff099', mMid: '#e6b830', mDark: '#8f620a', gLight: '#f7c7ff', gMid: '#d946ef', gDark: '#7a1294', stone: '#9e82a3', sDark: '#5c4661', pLight: '#6b3b70', pDark: '#361938', tFill: '#f2b8ff', tFill2: '#ffe066' },
    obsidian: { fLight: '#4b3b6b', fMid: '#281d3d', fDark: '#120a21', grain: '#090412', mLight: '#f5b8ff', mMid: '#c040e0', mDark: '#691285', gLight: '#ffd1ff', gMid: '#e040fb', gDark: '#880e9c', stone: '#403457', sDark: '#1e162e', pLight: '#36214d', pDark: '#170a24', tFill: '#eb99ff', tFill2: '#ffe066' },
    void: { fLight: '#5a5a66', fMid: '#303038', fDark: '#121217', grain: '#08080a', mLight: '#d9d9e6', mMid: '#8a8a99', mDark: '#42424d', gLight: '#ffffff', gMid: '#b8b8cc', gDark: '#555566', stone: '#4d4d57', sDark: '#24242b', pLight: '#282830', pDark: '#0d0d12', tFill: '#e6e6f2', tFill2: '#9999b3' },
  };

  function matFor(biome) {
    return MATERIALS[biome?.frameStyle] || MATERIALS.oak;
  }

  function safeId(str) {
    return String(str || 'b').replace(/[^a-zA-Z0-9_-]/g, '_');
  }

  function cloudBlock(x, y, s = 1, fill = '#ffffff', shade = '#e6eef5') {
    const w1 = 44 * s;
    const h1 = 14 * s;
    const w2 = 24 * s;
    const h2 = 9 * s;
    return `
      <g transform="translate(${x},${y})">
        <rect x="0" y="${h2}" width="${w1}" height="${h1}" rx="3" fill="${shade}" stroke="#2a1810" stroke-width="1.2" opacity="0.92"/>
        <rect x="${(w1 - w2) * 0.45}" y="0" width="${w2}" height="${h2 + 4 * s}" rx="3" fill="${fill}" stroke="#2a1810" stroke-width="1.2" opacity="0.96"/>
        <rect x="2" y="${h2 + 1}" width="${w1 - 4}" height="${h1 * 0.55}" rx="2" fill="${fill}"/>
      </g>`;
  }

  function voxelBlock(x, y, w, h, capColor, sideColor, darkColor, capH = 8) {
    return `
      <g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${sideColor}" stroke="#24150e" stroke-width="1.6"/>
        <rect x="${x + w * 0.12}" y="${y + capH + 4}" width="${w * 0.22}" height="${Math.max(4, h * 0.18)}" fill="${darkColor}" opacity="0.55"/>
        <rect x="${x + w * 0.56}" y="${y + capH + 8}" width="${w * 0.26}" height="${Math.max(4, h * 0.16)}" fill="${darkColor}" opacity="0.45"/>
        <rect x="${x}" y="${y}" width="${w}" height="${capH}" fill="${capColor}" stroke="#24150e" stroke-width="1.6"/>
      </g>`;
  }

  function beeSprite(x, y, scale = 1) {
    return `
      <g transform="translate(${x},${y}) scale(${scale})">
        <ellipse cx="10" cy="4" rx="6" ry="3.5" fill="#dff5ff" stroke="#24150e" stroke-width="1.2" opacity="0.9"/>
        <ellipse cx="16" cy="4" rx="6" ry="3.5" fill="#dff5ff" stroke="#24150e" stroke-width="1.2" opacity="0.9"/>
        <rect x="4" y="6" width="18" height="12" rx="3" fill="#ffcf33" stroke="#24150e" stroke-width="1.5"/>
        <rect x="11" y="6" width="4" height="12" fill="#3a2315"/>
        <rect x="17" y="6" width="3.5" height="12" fill="#3a2315"/>
        <rect x="5.5" y="10" width="3" height="4" rx="1" fill="#1a110b"/>
        <rect x="6" y="10.5" width="1.2" height="1.2" fill="#ffffff"/>
        <rect x="5.5" y="14.2" width="2.5" height="1.4" fill="#ff7aa8"/>
      </g>`;
  }

  function foxSprite(x, y, scale = 1) {
    return `
      <g transform="translate(${x},${y}) scale(${scale})">
        <ellipse cx="26" cy="18" rx="13" ry="8" fill="#e86a17" stroke="#24150e" stroke-width="1.5"/>
        <path d="M32 14 Q42 14 40 22 Q34 25 28 21 Z" fill="#f27d2e" stroke="#24150e" stroke-width="1.4"/>
        <circle cx="38" cy="20" r="3" fill="#fff5e6"/>
        <rect x="4" y="7" width="18" height="14" rx="4" fill="#f27d2e" stroke="#24150e" stroke-width="1.5"/>
        <polygon points="5,8 9,1 12,8" fill="#e86a17" stroke="#24150e" stroke-width="1.3"/>
        <polygon points="15,8 18,1 21,8" fill="#e86a17" stroke="#24150e" stroke-width="1.3"/>
        <rect x="7" y="15" width="12" height="5" rx="2" fill="#fff5e6"/>
        <path d="M7 13 Q9 11 11 13 M15 13 Q17 11 19 13" fill="none" stroke="#24150e" stroke-width="1.4" stroke-linecap="round"/>
        <circle cx="13" cy="17" r="1.4" fill="#24150e"/>
      </g>`;
  }

  function canopyTree(x, y, trunkC, leafLight, leafMid, leafDark, withFlowers, hive) {
    return `
      <g transform="translate(${x},${y})">
        <rect x="24" y="42" width="16" height="44" fill="${trunkC}" stroke="#24150e" stroke-width="1.8"/>
        <path d="M24 55 L14 46 L17 42 L25 49 Z" fill="${trunkC}" stroke="#24150e" stroke-width="1.4"/>
        ${hive ? `<rect x="42" y="46" width="12" height="15" rx="2" fill="#f2b84b" stroke="#24150e" stroke-width="1.5"/>
          <line x1="42" y1="51" x2="54" y2="51" stroke="#9e6416" stroke-width="1.4"/>
          <line x1="42" y1="56" x2="54" y2="56" stroke="#9e6416" stroke-width="1.4"/>
          <rect x="46" y="52" width="4" height="3" fill="#24150e"/>` : ''}
        <rect x="2" y="18" width="60" height="28" rx="4" fill="${leafDark}" stroke="#24150e" stroke-width="1.8"/>
        <rect x="8" y="6" width="48" height="26" rx="4" fill="${leafMid}" stroke="#24150e" stroke-width="1.8"/>
        <rect x="16" y="0" width="32" height="18" rx="4" fill="${leafLight}" stroke="#24150e" stroke-width="1.6"/>
        ${withFlowers ? `
          <circle cx="14" cy="22" r="3" fill="#ff7aa8"/><circle cx="14" cy="22" r="1.1" fill="#fff099"/>
          <circle cx="32" cy="12" r="3.2" fill="#ff7aa8"/><circle cx="32" cy="12" r="1.2" fill="#fff099"/>
          <circle cx="48" cy="26" r="3" fill="#ff7aa8"/><circle cx="48" cy="26" r="1.1" fill="#fff099"/>
          <circle cx="24" cy="34" r="2.6" fill="#ffc2d9"/>
        ` : ''}
      </g>`;
  }

  function pineTree(x, y, trunkC, l1, l2, snowy) {
    return `
      <g transform="translate(${x},${y})">
        <rect x="20" y="62" width="10" height="24" fill="${trunkC}" stroke="#1c110a" stroke-width="1.6"/>
        <polygon points="4,64 25,38 46,64" fill="${l1}" stroke="#1c110a" stroke-width="1.6"/>
        <polygon points="8,46 25,20 42,46" fill="${l2}" stroke="#1c110a" stroke-width="1.6"/>
        <polygon points="13,28 25,4 37,28" fill="${snowy ? '#f2f8fc' : l2}" stroke="#1c110a" stroke-width="1.6"/>
        ${snowy ? `<polygon points="14,42 25,22 36,42" fill="#e6f3fa" opacity="0.85"/>` : ''}
      </g>`;
  }

  function splitTitle(name) {
    const up = String(name || 'BIOME').toUpperCase();
    if (up.length <= 12) return [up];
    const words = up.split(/\s+/);
    let line1 = '';
    let line2 = '';
    for (const w of words) {
      if ((line1 + ' ' + w).trim().length <= 13 || !line1) line1 = (line1 + ' ' + w).trim();
      else line2 = (line2 + ' ' + w).trim();
    }
    return line2 ? [line1, line2] : [line1];
  }

  function renderInnerScene(biome, w, h, isWide) {
    const d = biome?.decorType || 'plains';
    const p = biome?.palette || {};
    const skyT = p.skyTop || '#5ea832';
    const skyB = p.skyBottom || '#a3d9ff';
    const acc = p.accent || '#80C342';
    const sx = w / 180;
    const sy = h / 164;

    const isUnderwater = ['ocean', 'coral', 'monument', 'magma'].includes(d);
    const isCave = ['sculk', 'dripstone', 'lush', 'sulfur'].includes(d);
    const isNether = ['nether', 'soul', 'crimson', 'warped', 'basalt'].includes(d);
    const isEnd = ['end-main', 'end-city', 'end-island', 'void'].includes(d);

    let skyLayer = '';
    if (isUnderwater) {
      skyLayer = `
        <rect width="${w}" height="${h}" fill="${skyT}"/>
        <polygon points="${w * 0.12},0 ${w * 0.34},0 ${w * 0.45},${h} ${w * 0.02},${h}" fill="#ffffff" opacity="0.12"/>
        <polygon points="${w * 0.58},0 ${w * 0.82},0 ${w * 0.92},${h} ${w * 0.48},${h}" fill="#ffffff" opacity="0.09"/>`;
    } else if (isCave || isNether || isEnd) {
      skyLayer = `<rect width="${w}" height="${h}" fill="${skyT}"/>`;
      if (isEnd) {
        skyLayer += `<circle cx="${w * 0.22}" cy="${h * 0.22}" r="2.2" fill="#fff"/><circle cx="${w * 0.78}" cy="${h * 0.18}" r="2.5" fill="#f0abff"/><circle cx="${w * 0.52}" cy="${h * 0.14}" r="1.8" fill="#fff"/>`;
      }
      if (isCave) {
        skyLayer += `<path d="M0 0 L${w} 0 L${w} ${h * 0.16} L${w * 0.75} ${h * 0.08} L${w * 0.45} ${h * 0.18} L${w * 0.18} ${h * 0.09} L0 ${h * 0.15} Z" fill="#090c10" opacity="0.6"/>`;
      }
    } else {
      skyLayer = `
        <rect width="${w}" height="${h}" fill="url(#sky_${safeId(biome.id)}_${isWide ? 'w' : 'e'})"/>
        <polygon points="${w * 0.72},0 ${w},0 ${w * 0.62},${h} ${w * 0.36},${h}" fill="#fff8cc" opacity="0.18"/>
        ${cloudBlock(w * 0.06, h * 0.09, isWide ? 1.55 : 0.72)}
        ${cloudBlock(w * 0.46, h * 0.06, isWide ? 1.4 : 0.62)}
        ${isWide ? cloudBlock(w * 0.78, h * 0.11, 1.35) : ''}`;
    }

    let mountainLayer = '';
    if (!isCave && !isNether && !isEnd && !isUnderwater) {
      const mColor = d === 'badlands' ? '#b84c27' : d === 'desert' ? '#d9b566' : '#7b878f';
      const capC = ['cherry', 'peaks', 'snowy', 'iceberg', 'meadow'].includes(d) ? '#f2f8fc' : (d === 'badlands' ? '#f0b654' : mColor);
      mountainLayer = `
        <g opacity="0.88">
          <polygon points="${w * 0.36},${h * 0.66} ${w * 0.56},${h * 0.24} ${w * 0.78},${h * 0.66}" fill="${mColor}" stroke="#2a1810" stroke-width="1.4"/>
          <polygon points="${w * 0.5},${h * 0.37} ${w * 0.56},${h * 0.24} ${w * 0.63},${h * 0.37}" fill="${capC}"/>
          <polygon points="${w * 0.64},${h * 0.66} ${w * 0.82},${h * 0.18} ${w * 1.02},${h * 0.66}" fill="${mColor}" stroke="#2a1810" stroke-width="1.4"/>
          <polygon points="${w * 0.75},${h * 0.34} ${w * 0.82},${h * 0.18} ${w * 0.89},${h * 0.34}" fill="${capC}"/>
        </g>`;
    } else if (d === 'monument') {
      mountainLayer = `
        <g opacity="0.72">
          <rect x="${w * 0.52}" y="${h * 0.34}" width="${w * 0.34}" height="${h * 0.3}" fill="#286e6b" stroke="#10302e" stroke-width="1.8"/>
          <rect x="${w * 0.59}" y="${h * 0.24}" width="${w * 0.2}" height="${h * 0.12}" fill="#378f8a" stroke="#10302e" stroke-width="1.6"/>
          <rect x="${w * 0.66}" y="${h * 0.28}" width="${w * 0.06}" height="${h * 0.06}" fill="#fff3a1"/>
        </g>`;
    } else if (d === 'end-city') {
      mountainLayer = `
        <g opacity="0.82">
          <rect x="${w * 0.66}" y="${h * 0.18}" width="${w * 0.12}" height="${h * 0.44}" fill="#a36ea8" stroke="#1a0b2e" stroke-width="1.8"/>
          <rect x="${w * 0.62}" y="${h * 0.14}" width="${w * 0.2}" height="${h * 0.08}" fill="#d1a1d6" stroke="#1a0b2e" stroke-width="1.8"/>
        </g>`;
    } else if (d === 'end-main') {
      mountainLayer = `
        <g>
          <rect x="${w * 0.22}" y="${h * 0.22}" width="${w * 0.07}" height="${h * 0.44}" fill="#1a1426" stroke="#08040f" stroke-width="1.6"/>
          <rect x="${w * 0.235}" y="${h * 0.15}" width="${w * 0.04}" height="${w * 0.04}" transform="rotate(45 ${w * 0.255} ${h * 0.15 + w * 0.02})" fill="#e040fb" stroke="#fff"/>
          <rect x="${w * 0.72}" y="${h * 0.18}" width="${w * 0.08}" height="${h * 0.48}" fill="#1a1426" stroke="#08040f" stroke-width="1.6"/>
          <rect x="${w * 0.74}" y="${h * 0.11}" width="${w * 0.04}" height="${w * 0.04}" transform="rotate(45 ${w * 0.76} ${h * 0.11 + w * 0.02})" fill="#e040fb" stroke="#fff"/>
        </g>`;
    }

    // Terrain colors
    let cap = '#68b83b';
    let side = '#7a5230';
    let dark = '#52341c';
    let pathC = '#d9b982';
    let waterC = '';
    if (d === 'cherry') { cap = '#78c246'; side = '#7a5230'; waterC = isWide ? '#52b8e8' : ''; }
    else if (isUnderwater) { cap = d === 'magma' ? '#ff6a1a' : '#d6c182'; side = '#454a4f'; dark = '#24272b'; pathC = '#256c8f'; }
    else if (['snowy', 'iceberg'].includes(d)) { cap = '#f0f7fc'; side = d === 'iceberg' ? '#6cb8e6' : '#856549'; dark = '#457aa1'; pathC = '#b8dcf2'; }
    else if (d === 'mushroom') { cap = '#7d6e80'; side = '#5e4433'; pathC = '#968399'; }
    else if (['peaks', 'gravel'].includes(d)) { cap = d === 'gravel' ? '#85827f' : '#9aa2a8'; side = '#5f6366'; pathC = '#707375'; }
    else if (d === 'desert' || d === 'beach') { cap = '#ebd48a'; side = '#c9a959'; pathC = '#f5e3a8'; waterC = d === 'beach' ? '#2daae0' : ''; }
    else if (d === 'badlands') { cap = '#cf653a'; side = '#a84724'; dark = '#e39a4b'; pathC = '#e0895e'; }
    else if (d === 'swamp' || d === 'mangrove') { cap = d === 'mangrove' ? '#4a5c32' : '#4f6e33'; side = '#473c3a'; waterC = '#3e5e41'; }
    else if (d === 'river') { cap = '#62b03a'; waterC = '#3594d4'; }
    else if (d === 'sculk') { cap = '#0a333b'; side = '#0d191f'; dark = '#00d4c8'; pathC = '#0b2229'; }
    else if (d === 'dripstone') { cap = '#7a6355'; side = '#59463b'; pathC = '#695346'; }
    else if (d === 'lush') { cap = '#5ea632'; side = '#524438'; waterC = '#3ea6c4'; }
    else if (d === 'sulfur') { cap = '#d9c430'; side = '#8a7224'; waterC = '#e6d94c'; }
    else if (isNether) {
      cap = d === 'crimson' ? '#a61c3c' : d === 'warped' ? '#179c92' : d === 'soul' ? '#5e4b40' : d === 'basalt' ? '#47454f' : '#8a2323';
      side = '#4a1414';
      pathC = d === 'soul' ? '#3d3129' : '#631d1d';
      waterC = '#ff6a1a';
    } else if (isEnd) {
      cap = d === 'void' ? '#33333d' : '#ded8a2';
      side = d === 'void' ? '#1a1a21' : '#b8b074';
      pathC = d === 'void' ? '#24242b' : '#c9c183';
    }

    const gY = h * 0.64;
    let terrain = `
      <rect x="0" y="${gY}" width="${w}" height="${h - gY}" fill="${cap}"/>
      <path d="M${w * 0.38} ${gY} Q${w * 0.56} ${gY + h * 0.14} ${w * 0.32} ${h} L${w * 0.64} ${h} Q${w * 0.72} ${gY + h * 0.12} ${w * 0.52} ${gY} Z" fill="${pathC}" opacity="0.92"/>
      ${waterC ? `<path d="M${w * 0.64} ${gY + h * 0.08} Q${w * 0.78} ${gY + h * 0.18} ${w * 0.88} ${h} L${w} ${h} L${w} ${gY + h * 0.1} Z" fill="${waterC}" stroke="#24150e" stroke-width="1.2"/>` : ''}
      ${voxelBlock(0, gY - h * 0.04, w * 0.28, h * 0.42, cap, side, dark, Math.max(5, 8 * sy))}
      ${voxelBlock(w * 0.76, gY + h * 0.02, w * 0.26, h * 0.38, cap, side, dark, Math.max(5, 8 * sy))}
      ${isWide ? voxelBlock(w * 0.16, gY + h * 0.1, w * 0.18, h * 0.32, cap, side, dark, 10) : ''}`;

    // Centerpiece flora & creatures
    let flora = '';
    const tScale = isWide ? 1.55 : 0.92;
    const tLeftX = isWide ? 95 : 14;
    const tLeftY = gY - 82 * tScale;
    const tRightX = isWide ? 930 : w - 66;
    const tRightY = gY - 76 * tScale;

    if (d === 'cherry') {
      flora = `
        <g transform="translate(${tLeftX},${tLeftY}) scale(${tScale})">${canopyTree(0, 0, '#6e4033', '#ffc2d9', '#ffa3c4', '#eb7aa3', true, true)}</g>
        ${isWide ? `<g transform="translate(${tRightX},${tRightY}) scale(1.42)">${canopyTree(0, 0, '#6e4033', '#ffc2d9', '#ffa3c4', '#eb7aa3', true, true)}</g>` : ''}
        <g transform="translate(${w * 0.54},${h * 0.42}) scale(${isWide ? 1.5 : 0.95})">${beeSprite(0, 0, 1)}</g>
        <g transform="translate(${w * 0.6},${h * 0.68}) scale(${isWide ? 1.45 : 0.92})">${foxSprite(0, 0, 1)}</g>
        <circle cx="${w * 0.14}" cy="${h * 0.85}" r="${3.5 * sx}" fill="#ff7aa8"/><circle cx="${w * 0.21}" cy="${h * 0.88}" r="${3 * sx}" fill="#ffcf33"/>`;
    } else if (['pine', 'snowy'].includes(d)) {
      flora = `
        <g transform="translate(${tLeftX},${tLeftY}) scale(${tScale})">${pineTree(0, 0, '#4a311e', '#1e402e', '#2d5c43', d === 'snowy')}</g>
        ${isWide ? `<g transform="translate(${tRightX},${tRightY}) scale(1.45)">${pineTree(0, 0, '#4a311e', '#1e402e', '#2d5c43', d === 'snowy')}</g>` : ''}
        <rect x="${w * 0.62}" y="${h * 0.68}" width="${20 * sx}" height="${16 * sy}" rx="3" fill="#b8b5b0" stroke="#24150e" stroke-width="1.4"/>`;
    } else if (d === 'bamboo') {
      flora = `
        <rect x="${w * 0.14}" y="${h * 0.18}" width="${8 * sx}" height="${h * 0.54}" fill="#6bc936" stroke="#24150e" stroke-width="1.4"/>
        <rect x="${w * 0.24}" y="${h * 0.12}" width="${9 * sx}" height="${h * 0.58}" fill="#52ad23" stroke="#24150e" stroke-width="1.4"/>
        ${isWide ? `<rect x="${w * 0.82}" y="${h * 0.16}" width="${12}" height="${h * 0.54}" fill="#6bc936" stroke="#24150e" stroke-width="1.6"/>` : ''}
        <rect x="${w * 0.64}" y="${h * 0.64}" width="${22 * sx}" height="${18 * sy}" rx="4" fill="#ffffff" stroke="#24150e" stroke-width="1.6"/>
        <circle cx="${w * 0.68}" cy="${h * 0.7}" r="${2.5 * sx}" fill="#1a1a1a"/><circle cx="${w * 0.74}" cy="${h * 0.7}" r="${2.5 * sx}" fill="#1a1a1a"/>`;
    } else if (d === 'mushroom') {
      flora = `
        <g transform="translate(${tLeftX},${tLeftY + 12}) scale(${tScale})">
          <rect x="24" y="34" width="14" height="44" fill="#e6dcc8" stroke="#24150e" stroke-width="1.8"/>
          <rect x="4" y="8" width="54" height="28" rx="6" fill="#c92a2a" stroke="#24150e" stroke-width="1.8"/>
          <circle cx="16" cy="20" r="5" fill="#fff"/><circle cx="36" cy="14" r="6" fill="#fff"/><circle cx="48" cy="26" r="4" fill="#fff"/>
        </g>`;
    } else if (d === 'desert' || d === 'savanna' || d === 'badlands') {
      flora = d === 'desert' ? `
        <g transform="translate(${w * 0.12},${h * 0.34}) scale(${tScale})">
          <rect x="14" y="0" width="12" height="54" rx="2" fill="#3d8a35" stroke="#1c3b18" stroke-width="1.6"/>
          <rect x="2" y="14" width="12" height="9" fill="#3d8a35" stroke="#1c3b18" stroke-width="1.5"/>
          <rect x="2" y="4" width="7" height="14" fill="#3d8a35" stroke="#1c3b18" stroke-width="1.5"/>
          <rect x="26" y="18" width="12" height="9" fill="#3d8a35" stroke="#1c3b18" stroke-width="1.5"/>
          <rect x="31" y="7" width="7" height="15" fill="#3d8a35" stroke="#1c3b18" stroke-width="1.5"/>
        </g>` : `
        <g transform="translate(${tLeftX},${tLeftY + 10}) scale(${tScale})">
          ${canopyTree(0, 0, '#6e4f3a', d === 'badlands' ? '#cf653a' : '#9ab545', d === 'badlands' ? '#a84724' : '#7a942e', '#596e1d', false, false)}
        </g>`;
    } else if (isUnderwater) {
      flora = `
        <rect x="${w * 0.14}" y="${h * 0.28}" width="${7 * sx}" height="${h * 0.42}" fill="#2ea85a" stroke="#124022" stroke-width="1.4"/>
        <rect x="${w * 0.22}" y="${h * 0.36}" width="${6 * sx}" height="${h * 0.34}" fill="#ff6b9d" stroke="#591730" stroke-width="1.4"/>
        <rect x="${w * 0.78}" y="${h * 0.34}" width="${8 * sx}" height="${h * 0.36}" fill="#ffca3a" stroke="#664b00" stroke-width="1.4"/>
        <ellipse cx="${w * 0.56}" cy="${h * 0.44}" rx="${10 * sx}" ry="${6 * sy}" fill="#ff922b" stroke="#24150e" stroke-width="1.4"/>`;
    } else if (isNether) {
      flora = `
        <g transform="translate(${tLeftX},${tLeftY + 10}) scale(${tScale})">
          ${canopyTree(0, 0, d === 'warped' ? '#17756d' : '#7d1e33', d === 'warped' ? '#38e4c8' : '#e03558', d === 'warped' ? '#149e91' : '#a81938', '#420816', false, false)}
        </g>
        <rect x="${w * 0.58}" y="${h * 0.26}" width="${18 * sx}" height="${18 * sy}" rx="3" fill="${d === 'soul' ? '#38e4ff' : '#ffd13b'}" stroke="#24150e" stroke-width="1.5"/>`;
    } else if (d === 'sculk') {
      flora = `
        <circle cx="${w * 0.22}" cy="${h * 0.56}" r="${9 * sx}" fill="#00d4c8" opacity="0.8"/>
        <circle cx="${w * 0.76}" cy="${h * 0.58}" r="${7 * sx}" fill="#00f0e0" opacity="0.7"/>
        <rect x="${w * 0.44}" y="${h * 0.28}" width="${w * 0.12}" height="${h * 0.36}" fill="#0f2a33" stroke="#00d4c8" stroke-width="1.6"/>`;
    } else if (d === 'sunflower') {
      flora = `
        <g transform="translate(${tLeftX},${tLeftY}) scale(${tScale})">${canopyTree(0, 0, '#6e4926', '#7ed43b', '#5cb324', '#3b7d14', false, false)}</g>
        <circle cx="${w * 0.62}" cy="${h * 0.64}" r="${9 * sx}" fill="#ffcf24" stroke="#24150e" stroke-width="1.4"/>
        <circle cx="${w * 0.62}" cy="${h * 0.64}" r="${4 * sx}" fill="#5c3618"/>
        <circle cx="${w * 0.74}" cy="${h * 0.66}" r="${8 * sx}" fill="#ffcf24" stroke="#24150e" stroke-width="1.4"/>`;
    } else {
      flora = `
        <g transform="translate(${tLeftX},${tLeftY}) scale(${tScale})">${canopyTree(0, 0, d === 'birch' ? '#e8e4d8' : '#6e4926', acc, p.borderLight || '#55A630', '#2b5416', d === 'meadow', d === 'meadow')}</g>
        ${isWide ? `<g transform="translate(${tRightX},${tRightY}) scale(1.45)">${canopyTree(0, 0, d === 'birch' ? '#e8e4d8' : '#6e4926', acc, p.borderLight || '#55A630', '#2b5416', false, false)}</g>` : ''}
        ${d === 'pale' ? `<rect x="${w * 0.26}" y="${h * 0.44}" width="6" height="4" fill="#ff8c24"/><rect x="${w * 0.32}" y="${h * 0.44}" width="6" height="4" fill="#ff8c24"/>` : ''}`;
    }

    return `${skyLayer}${mountainLayer}${terrain}${flora}`;
  }

  function renderBiomeEmblem(biome) {
    const b = biome || {};
    const m = matFor(b);
    const id = safeId(b.id);
    const lines = splitTitle(b.name);
    const skyT = b?.palette?.skyTop || '#7dc8f5';
    const skyB = b?.palette?.skyBottom || '#dff4ff';
    const subTag = b.dimension === 'overworld' ? 'MINECRAFT BIOME' : String(b.dimension || 'BIOME').toUpperCase();

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" aria-hidden="true">
        <defs>
          <linearGradient id="sky_${id}_e" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${skyT}"/>
            <stop offset="100%" stop-color="${skyB}"/>
          </linearGradient>
          <linearGradient id="title_${id}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="55%" stop-color="${m.tFill}"/>
            <stop offset="100%" stop-color="${m.tFill2}"/>
          </linearGradient>
          <clipPath id="clip_${id}_e">
            <rect x="30" y="30" width="180" height="162" rx="8"/>
          </clipPath>
        </defs>

        <!-- Khung gỗ / vật liệu chính -->
        <rect x="16" y="16" width="208" height="190" rx="16" fill="${m.fMid}" stroke="#24150e" stroke-width="4"/>
        <rect x="23" y="23" width="194" height="176" rx="12" fill="none" stroke="${m.fLight}" stroke-width="2.5" opacity="0.75"/>
        <path d="M52 21 L82 21 M154 21 L186 21 M22 58 L22 86 M218 58 L218 86" stroke="${m.grain}" stroke-width="2" stroke-linecap="round" opacity="0.65"/>

        <!-- Tiểu cảnh Biome bên trong -->
        <g clip-path="url(#clip_${id}_e)">
          <g transform="translate(30,30)">
            ${renderInnerScene(b, 180, 162, false)}
          </g>
        </g>
        <rect x="30" y="30" width="180" height="162" rx="8" fill="none" stroke="#24150e" stroke-width="3.5"/>

        <!-- 3 khối đá khóa khung (Trên, Trái, Phải) -->
        <rect x="94" y="9" width="52" height="24" rx="5" fill="${m.stone}" stroke="#24150e" stroke-width="3"/>
        <path d="M106 11 L112 20 L108 30 M128 11 L124 22" fill="none" stroke="${m.sDark}" stroke-width="1.8" stroke-linecap="round"/>
        <rect x="8" y="88" width="24" height="48" rx="5" fill="${m.stone}" stroke="#24150e" stroke-width="3"/>
        <rect x="208" y="88" width="24" height="48" rx="5" fill="${m.stone}" stroke="#24150e" stroke-width="3"/>

        <!-- 4 góc kim loại & đá quý -->
        ${[[14, 14, 1], [226, 14, -1], [14, 208, 1], [226, 208, -1]].map(([cx, cy, sx], i) => {
          const sy = i < 2 ? 1 : -1;
          return `
            <g transform="translate(${cx},${cy}) scale(${sx},${sy})">
              <path d="M0 10 Q0 0 10 0 L34 0 L34 16 L18 16 L16 34 L0 34 Z" fill="${m.mMid}" stroke="#24150e" stroke-width="3" stroke-linejoin="round"/>
              <path d="M3 10 Q3 3 10 3 L30 3" fill="none" stroke="${m.mLight}" stroke-width="2" stroke-linecap="round"/>
              <polygon points="10,4 18,4 22,10 18,18 10,18 6,10" fill="${m.gMid}" stroke="#24150e" stroke-width="2"/>
              <polygon points="10,6 15,6 17,10 12,13 9,10" fill="${m.gLight}"/>
              <path d="M26 7 L28 4 L30 7 L28 10 Z" fill="#ffffff"/>
            </g>`;
        }).join('')}

        <!-- Bảng tên Biome ở đáy khung -->
        <rect x="44" y="182" width="152" height="48" rx="9" fill="${m.pDark}" stroke="#24150e" stroke-width="3.5"/>
        <rect x="48" y="186" width="144" height="40" rx="6" fill="${m.pLight}" stroke="#24150e" stroke-width="1.8"/>

        <!-- Ruy-băng MINECRAFT BIOME -->
        <rect x="66" y="172" width="108" height="16" rx="4" fill="#ffdf7a" stroke="#24150e" stroke-width="2.5"/>
        <text x="120" y="183.5" text-anchor="middle" font-family="'Chakra Petch', sans-serif" font-size="8.5" font-weight="700" fill="#2a1810">${esc(subTag)}</text>

        <!-- Tên Biome -->
        ${lines.length === 1 ? `
          <text x="120" y="214" text-anchor="middle" font-family="'Chakra Petch', sans-serif" font-size="${lines[0].length > 9 ? '15' : '18.5'}" font-weight="700" stroke="#24150e" stroke-width="4" paint-order="stroke" fill="url(#title_${id})">${esc(lines[0])}</text>
        ` : `
          <text x="120" y="203" text-anchor="middle" font-family="'Chakra Petch', sans-serif" font-size="13" font-weight="700" stroke="#24150e" stroke-width="3.5" paint-order="stroke" fill="url(#title_${id})">${esc(lines[0])}</text>
          <text x="120" y="219" text-anchor="middle" font-family="'Chakra Petch', sans-serif" font-size="13" font-weight="700" stroke="#24150e" stroke-width="3.5" paint-order="stroke" fill="url(#title_${id})">${esc(lines[1])}</text>
        `}
      </svg>`;
  }

  function renderBiomeBackdrop(biome) {
    const b = biome || {};
    const id = safeId(b.id);
    const skyT = b?.palette?.skyTop || '#7dc8f5';
    const skyB = b?.palette?.skyBottom || '#dff4ff';

    return `
      <svg class="adv-backdrop__svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="sky_${id}_w" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${skyT}"/>
            <stop offset="55%" stop-color="${skyB}"/>
            <stop offset="100%" stop-color="#fff4d6"/>
          </linearGradient>
        </defs>
        ${renderInnerScene(b, 1200, 675, true)}
      </svg>`;
  }

  FC.biomeArt = {
    MATERIALS,
    renderBiomeEmblem,
    renderBiomeBackdrop,
  };
})(window.FC);
