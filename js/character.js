/* ==========================================================================
   character.js — Hệ thống Custom Nhân Vật Pixel Art Phong Cách Minecraft
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const DEFAULT_CONFIG = {
    skin: '#E6B89C',
    hairStyle: 'classic',
    hairColor: '#4A2E1B',
    eyes: 'blue',
    hat: 'headband',
    shirt: 'steve',
    pants: '#2B3A67',
    cape: 'none',
    item: 'stick3',
    bg: 'forest',
    useCustomAvatar: true,
  };

  const OPTIONS = {
    skins: [
      { id: '#F7D5BA', name: 'Sáng ấm' },
      { id: '#E6B89C', name: 'Tự nhiên (Steve)' },
      { id: '#D69E76', name: 'Nâu sáng' },
      { id: '#B67B52', name: 'Bánh mật' },
      { id: '#7D4E32', name: 'Nâu đậm' },
      { id: '#4E3122', name: 'Sô-cô-la' },
      { id: '#6AA84F', name: 'Zombie Xanh' },
      { id: '#251E30', name: 'Enderman Tím' },
    ],
    hairStyles: [
      { id: 'classic', name: 'Cổ điển' },
      { id: 'side', name: 'Mái lệch (Alex)' },
      { id: 'spiky', name: 'Dựng gai' },
      { id: 'long', name: 'Tóc dài' },
      { id: 'hood', name: 'Ngắn gọn' },
      { id: 'bald', name: 'Không tóc' },
    ],
    hairColors: [
      { id: '#4A2E1B', name: 'Nâu gỗ' },
      { id: '#C86D2D', name: 'Cam đồng' },
      { id: '#1D1B1A', name: 'Đen than' },
      { id: '#E6C15A', name: 'Vàng rơm' },
      { id: '#C93838', name: 'Đỏ Redstone' },
      { id: '#2EA8C8', name: 'Xanh Kim Cương' },
      { id: '#7C4DFF', name: 'Tím Ender' },
      { id: '#E5E7EB', name: 'Bạch kim' },
    ],
    eyes: [
      { id: 'blue', name: 'Xanh lam', color: '#2E6B9E' },
      { id: 'green', name: 'Ngọc lục bảo', color: '#3E8E2E' },
      { id: 'brown', name: 'Nâu đất', color: '#613E24' },
      { id: 'purple', name: 'Tím Ender', color: '#A855F7' },
      { id: 'red', name: 'Đỏ Redstone', color: '#E04F4F' },
      { id: 'gold', name: 'Vàng Gold', color: '#E6C15A' },
      { id: 'glasses', name: 'Kính học giả', color: '#38BDF8' },
    ],
    hats: [
      { id: 'none', name: 'Không mũ' },
      { id: 'headband', name: 'Băng đô Ngọc' },
      { id: 'crown', name: 'Vương miện Vàng' },
      { id: 'helmet_iron', name: 'Mũ Sắt' },
      { id: 'helmet_diamond', name: 'Mũ Kim Cương' },
      { id: 'helmet_netherite', name: 'Mũ Netherite' },
      { id: 'creeper_hood', name: 'Mũ Creeper' },
    ],
    shirts: [
      { id: 'steve', name: 'Áo Steve Xanh' },
      { id: 'alex', name: 'Áo Alex Rêu' },
      { id: 'hoodie_red', name: 'Áo Redstone' },
      { id: 'hoodie_purple', name: 'Áo Phù Thủy' },
      { id: 'tunic_gold', name: 'Áo Choàng Vàng' },
      { id: 'armor_iron', name: 'Giáp Sắt' },
      { id: 'armor_gold', name: 'Giáp Vàng' },
      { id: 'armor_diamond', name: 'Giáp Kim Cương' },
      { id: 'armor_netherite', name: 'Giáp Netherite' },
    ],
    pants: [
      { id: '#2B3A67', name: 'Quần bò Steve' },
      { id: '#5C4028', name: 'Nâu thám hiểm' },
      { id: '#1F1D24', name: 'Đen Netherite' },
      { id: '#7A7F87', name: 'Xám Giáp Sắt' },
      { id: '#1E7E9C', name: 'Xanh Kim Cương' },
      { id: '#443440', name: 'Tím Obsidian' },
    ],
    capes: [
      { id: 'none', name: 'Không áo choàng' },
      { id: 'creeper', name: 'Áo choàng Creeper' },
      { id: 'migrator', name: 'Áo choàng Đỏ Vàng' },
      { id: 'end', name: 'Áo choàng Ender' },
      { id: 'cherry', name: 'Áo choàng Anh Đào' },
    ],
    items: [
      { id: 'none', name: 'Tay không' },
      { id: 'stick3', name: '3 Gậy ThreeStick' },
      { id: 'book', name: 'Sách Phù Phép' },
      { id: 'pickaxe_iron', name: 'Cuốc Sắt' },
      { id: 'sword_diamond', name: 'Kiếm Kim Cương' },
      { id: 'sword_netherite', name: 'Kiếm Netherite' },
      { id: 'torch', name: 'Đuốc Sáng' },
    ],
    bgs: [
      { id: 'forest', name: 'Rừng Sồi', fill: '#2B3A24', top: '#436932' },
      { id: 'cave', name: 'Hang Đá Sâu', fill: '#22252C', top: '#3B3F4A' },
      { id: 'nether', name: 'Địa Ngục Nether', fill: '#4A1818', top: '#78221D' },
      { id: 'end', name: 'Hư Không End', fill: '#1E112E', top: '#391D59' },
      { id: 'cherry', name: 'Rừng Anh Đào', fill: '#573348', top: '#945376' },
      { id: 'diamond', name: 'Hầm Kim Cương', fill: '#123142', top: '#1E5470' },
    ],
  };

  const PRESETS = [
    {
      id: 'steve',
      name: 'Steve Explorer',
      config: { ...DEFAULT_CONFIG },
    },
    {
      id: 'alex',
      name: 'Alex Ranger',
      config: {
        skin: '#F7D5BA',
        hairStyle: 'side',
        hairColor: '#C86D2D',
        eyes: 'green',
        hat: 'none',
        shirt: 'alex',
        pants: '#5C4028',
        cape: 'cherry',
        item: 'book',
        bg: 'forest',
        useCustomAvatar: true,
      },
    },
    {
      id: 'diamond_knight',
      name: 'Hiệp Sĩ Kim Cương',
      config: {
        skin: '#E6B89C',
        hairStyle: 'hood',
        hairColor: '#1D1B1A',
        eyes: 'blue',
        hat: 'helmet_diamond',
        shirt: 'armor_diamond',
        pants: '#1E7E9C',
        cape: 'creeper',
        item: 'sword_diamond',
        bg: 'diamond',
        useCustomAvatar: true,
      },
    },
    {
      id: 'netherite_lord',
      name: 'Chiến Binh Netherite',
      config: {
        skin: '#D69E76',
        hairStyle: 'spiky',
        hairColor: '#C93838',
        eyes: 'gold',
        hat: 'helmet_netherite',
        shirt: 'armor_netherite',
        pants: '#1F1D24',
        cape: 'migrator',
        item: 'sword_netherite',
        bg: 'nether',
        useCustomAvatar: true,
      },
    },
    {
      id: 'ender_mage',
      name: 'Phù Thủy End',
      config: {
        skin: '#251E30',
        hairStyle: 'long',
        hairColor: '#7C4DFF',
        eyes: 'purple',
        hat: 'crown',
        shirt: 'hoodie_purple',
        pants: '#443440',
        cape: 'end',
        item: 'book',
        bg: 'end',
        useCustomAvatar: true,
      },
    },
    {
      id: 'redstone_miner',
      name: 'Thợ Mỏ Đá Đỏ',
      config: {
        skin: '#B67B52',
        hairStyle: 'classic',
        hairColor: '#1D1B1A',
        eyes: 'glasses',
        hat: 'helmet_iron',
        shirt: 'hoodie_red',
        pants: '#7A7F87',
        cape: 'none',
        item: 'pickaxe_iron',
        bg: 'cave',
        useCustomAvatar: true,
      },
    },
  ];

  function pickValid(list, val, fallback) {
    return list.some((x) => x.id === val) ? val : fallback;
  }

  function normalizeConfig(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    return {
      skin: pickValid(OPTIONS.skins, src.skin, DEFAULT_CONFIG.skin),
      hairStyle: pickValid(OPTIONS.hairStyles, src.hairStyle, DEFAULT_CONFIG.hairStyle),
      hairColor: pickValid(OPTIONS.hairColors, src.hairColor, DEFAULT_CONFIG.hairColor),
      eyes: pickValid(OPTIONS.eyes, src.eyes, DEFAULT_CONFIG.eyes),
      hat: pickValid(OPTIONS.hats, src.hat, DEFAULT_CONFIG.hat),
      shirt: pickValid(OPTIONS.shirts, src.shirt, DEFAULT_CONFIG.shirt),
      pants: pickValid(OPTIONS.pants, src.pants, DEFAULT_CONFIG.pants),
      cape: pickValid(OPTIONS.capes, src.cape, DEFAULT_CONFIG.cape),
      item: pickValid(OPTIONS.items, src.item, DEFAULT_CONFIG.item),
      bg: pickValid(OPTIONS.bgs, src.bg, DEFAULT_CONFIG.bg),
      useCustomAvatar: src.useCustomAvatar !== false,
    };
  }

  function getConfig() {
    try {
      const raw = FC.store?.getSettings?.()?.character;
      return normalizeConfig(raw);
    } catch (e) {
      return { ...DEFAULT_CONFIG };
    }
  }

  function randomConfig() {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)].id;
    return normalizeConfig({
      skin: pick(OPTIONS.skins),
      hairStyle: pick(OPTIONS.hairStyles),
      hairColor: pick(OPTIONS.hairColors),
      eyes: pick(OPTIONS.eyes),
      hat: pick(OPTIONS.hats),
      shirt: pick(OPTIONS.shirts),
      pants: pick(OPTIONS.pants),
      cape: pick(OPTIONS.capes),
      item: pick(OPTIONS.items),
      bg: pick(OPTIONS.bgs),
      useCustomAvatar: true,
    });
  }

  function shadeHex(hex, delta) {
    const h = String(hex || '#888888').replace('#', '');
    if (h.length !== 6) return hex;
    const clamp = (n) => Math.max(0, Math.min(255, n));
    const r = clamp(parseInt(h.slice(0, 2), 16) + delta);
    const g = clamp(parseInt(h.slice(2, 4), 16) + delta);
    const b = clamp(parseInt(h.slice(4, 6), 16) + delta);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  function getShirtPalette(shirtId) {
    const map = {
      steve: { main: '#2B82A6', trim: '#1B5A75', sleeve: '#2B82A6', hi: '#4BB4DB' },
      alex: { main: '#5B8F36', trim: '#416924', sleeve: '#5B8F36', hi: '#7EBE4F' },
      hoodie_red: { main: '#B83232', trim: '#7D1E1E', sleeve: '#9E2828', hi: '#E04F4F' },
      hoodie_purple: { main: '#6039A8', trim: '#3D2273', sleeve: '#522E94', hi: '#9D7BFF' },
      tunic_gold: { main: '#D4A12A', trim: '#8F6412', sleeve: '#B8871B', hi: '#F5D56B' },
      armor_iron: { main: '#C4C8CE', trim: '#7A7F87', sleeve: '#A9AEB5', hi: '#F3F4F6' },
      armor_gold: { main: '#E8BC38', trim: '#9A6E11', sleeve: '#CFA223', hi: '#FEF08A' },
      armor_diamond: { main: '#38C8DE', trim: '#167E94', sleeve: '#29A8BF', hi: '#A5F3FC' },
      armor_netherite: { main: '#42393F', trim: '#E6C15A', sleeve: '#312A2F', hi: '#9D7BFF' },
    };
    return map[shirtId] || map.steve;
  }

  function renderHeadParts(c, ox, oy) {
    const skinShadow = shadeHex(c.skin, -22);
    const hairDark = shadeHex(c.hairColor, -24);
    const eyeMeta = OPTIONS.eyes.find((e) => e.id === c.eyes) || OPTIONS.eyes[0];
    const isDarkSkin = c.skin === '#251E30';
    const mouthColor = isDarkSkin ? '#7C3AED' : shadeHex(c.skin, -68);

    // Mặt cơ bản 8x8 tại (ox, oy)
    let svg = `
      <rect x="${ox - 1}" y="${oy - 1}" width="10" height="10" fill="#110C0A"/>
      <rect x="${ox}" y="${oy}" width="8" height="8" fill="${c.skin}"/>
      <rect x="${ox}" y="${oy + 2}" width="1" height="5" fill="${skinShadow}"/>
      <rect x="${ox + 7}" y="${oy + 2}" width="1" height="5" fill="${skinShadow}"/>
    `;

    // Tóc
    if (c.hairStyle === 'classic') {
      svg += `
        <rect x="${ox}" y="${oy}" width="8" height="2" fill="${c.hairColor}"/>
        <rect x="${ox}" y="${oy + 2}" width="1" height="2" fill="${c.hairColor}"/>
        <rect x="${ox + 7}" y="${oy + 2}" width="1" height="2" fill="${c.hairColor}"/>
      `;
    } else if (c.hairStyle === 'side') {
      svg += `
        <rect x="${ox}" y="${oy}" width="8" height="2" fill="${c.hairColor}"/>
        <rect x="${ox}" y="${oy + 2}" width="2" height="2" fill="${c.hairColor}"/>
        <rect x="${ox + 6}" y="${oy + 2}" width="2" height="1" fill="${c.hairColor}"/>
        <rect x="${ox}" y="${oy + 4}" width="1" height="3" fill="${hairDark}"/>
      `;
    } else if (c.hairStyle === 'spiky') {
      svg += `
        <rect x="${ox}" y="${oy - 1}" width="2" height="1" fill="${c.hairColor}"/>
        <rect x="${ox + 3}" y="${oy - 1}" width="2" height="1" fill="${c.hairColor}"/>
        <rect x="${ox + 6}" y="${oy - 1}" width="2" height="1" fill="${c.hairColor}"/>
        <rect x="${ox}" y="${oy}" width="8" height="2" fill="${c.hairColor}"/>
        <rect x="${ox}" y="${oy + 2}" width="1" height="1" fill="${hairDark}"/>
        <rect x="${ox + 7}" y="${oy + 2}" width="1" height="1" fill="${hairDark}"/>
      `;
    } else if (c.hairStyle === 'long') {
      svg += `
        <rect x="${ox}" y="${oy}" width="8" height="2" fill="${c.hairColor}"/>
        <rect x="${ox - 1}" y="${oy + 1}" width="1" height="7" fill="#110C0A"/>
        <rect x="${ox + 8}" y="${oy + 1}" width="1" height="7" fill="#110C0A"/>
        <rect x="${ox}" y="${oy + 2}" width="1" height="6" fill="${hairDark}"/>
        <rect x="${ox + 7}" y="${oy + 2}" width="1" height="6" fill="${hairDark}"/>
      `;
    } else if (c.hairStyle === 'hood') {
      svg += `
        <rect x="${ox}" y="${oy}" width="8" height="1" fill="${c.hairColor}"/>
        <rect x="${ox + 1}" y="${oy + 1}" width="6" height="1" fill="${hairDark}"/>
      `;
    }

    // Mắt
    if (c.eyes === 'glasses') {
      svg += `
        <rect x="${ox + 1}" y="${oy + 3}" width="6" height="2" fill="#110C0A"/>
        <rect x="${ox + 1}" y="${oy + 3}" width="2" height="1" fill="#38BDF8"/>
        <rect x="${ox + 5}" y="${oy + 3}" width="2" height="1" fill="#38BDF8"/>
        <rect x="${ox + 3}" y="${oy + 3}" width="2" height="1" fill="#E6C15A"/>
      `;
    } else {
      svg += `
        <rect x="${ox + 1}" y="${oy + 3}" width="2" height="1" fill="#FFFFFF"/>
        <rect x="${ox + 2}" y="${oy + 3}" width="1" height="1" fill="${eyeMeta.color}"/>
        <rect x="${ox + 5}" y="${oy + 3}" width="2" height="1" fill="#FFFFFF"/>
        <rect x="${ox + 5}" y="${oy + 3}" width="1" height="1" fill="${eyeMeta.color}"/>
      `;
    }

    // Mũi & miệng
    svg += `
      <rect x="${ox + 3}" y="${oy + 4}" width="2" height="1" fill="${skinShadow}"/>
      <rect x="${ox + 2}" y="${oy + 6}" width="4" height="1" fill="${mouthColor}"/>
    `;

    // Mũ / Giáp đầu
    if (c.hat === 'headband') {
      svg += `
        <rect x="${ox}" y="${oy + 1}" width="8" height="1" fill="#55A630"/>
        <rect x="${ox + 3}" y="${oy + 1}" width="2" height="1" fill="#E6C15A"/>
      `;
    } else if (c.hat === 'crown') {
      svg += `
        <rect x="${ox}" y="${oy - 2}" width="8" height="2" fill="#110C0A"/>
        <rect x="${ox}" y="${oy - 2}" width="1" height="2" fill="#E6C15A"/>
        <rect x="${ox + 3}" y="${oy - 2}" width="2" height="2" fill="#FDE047"/>
        <rect x="${ox + 7}" y="${oy - 2}" width="1" height="2" fill="#E6C15A"/>
        <rect x="${ox}" y="${oy - 1}" width="8" height="2" fill="#E6C15A"/>
        <rect x="${ox + 3}" y="${oy}" width="2" height="1" fill="#EF4444"/>
      `;
    } else if (c.hat === 'helmet_iron' || c.hat === 'helmet_diamond' || c.hat === 'helmet_netherite') {
      const pal =
        c.hat === 'helmet_iron'
          ? { main: '#C4C8CE', hi: '#F3F4F6', dark: '#6B7280' }
          : c.hat === 'helmet_diamond'
            ? { main: '#38C8DE', hi: '#A5F3FC', dark: '#157A8C' }
            : { main: '#42393F', hi: '#E6C15A', dark: '#231D21' };
      svg += `
        <rect x="${ox - 1}" y="${oy - 1}" width="10" height="3" fill="#110C0A"/>
        <rect x="${ox}" y="${oy - 1}" width="8" height="3" fill="${pal.main}"/>
        <rect x="${ox + 1}" y="${oy - 1}" width="6" height="1" fill="${pal.hi}"/>
        <rect x="${ox}" y="${oy + 2}" width="1" height="2" fill="${pal.dark}"/>
        <rect x="${ox + 7}" y="${oy + 2}" width="1" height="2" fill="${pal.dark}"/>
        <rect x="${ox + 3}" y="${oy + 1}" width="2" height="2" fill="${pal.dark}"/>
      `;
    } else if (c.hat === 'creeper_hood') {
      svg += `
        <rect x="${ox - 1}" y="${oy - 2}" width="10" height="4" fill="#110C0A"/>
        <rect x="${ox}" y="${oy - 1}" width="8" height="2" fill="#4FA834"/>
        <rect x="${ox + 1}" y="${oy - 1}" width="2" height="1" fill="#110C0A"/>
        <rect x="${ox + 5}" y="${oy - 1}" width="2" height="1" fill="#110C0A"/>
        <rect x="${ox + 3}" y="${oy}" width="2" height="1" fill="#110C0A"/>
      `;
    }

    return svg;
  }

  function renderAvatar(rawCfg) {
    const c = normalizeConfig(rawCfg);
    const bgObj = OPTIONS.bgs.find((b) => b.id === c.bg) || OPTIONS.bgs[0];
    const sp = getShirtPalette(c.shirt);

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <rect width="16" height="16" fill="${bgObj.fill}"/>
        <rect width="16" height="5" fill="${bgObj.top}"/>
        ${renderHeadParts(c, 4, 4)}
        <rect x="2" y="12" width="12" height="4" fill="#110C0A"/>
        <rect x="3" y="12" width="10" height="4" fill="${sp.main}"/>
        <rect x="6" y="12" width="4" height="3" fill="${sp.trim}"/>
        <rect x="4" y="13" width="2" height="1" fill="${sp.hi}"/>
        <rect x="10" y="13" width="2" height="1" fill="${sp.hi}"/>
      </svg>`;
  }

  function renderCape(capeId) {
    if (capeId === 'none') return '';
    const map = {
      creeper: { bg: '#3E8E2E', mark: '#110C0A' },
      migrator: { bg: '#B82525', mark: '#E6C15A' },
      end: { bg: '#2B1840', mark: '#C084FC' },
      cherry: { bg: '#DB7093', mark: '#FFE4EE' },
    };
    const cp = map[capeId] || map.creeper;
    return `
      <rect x="7" y="16" width="16" height="17" fill="#110C0A"/>
      <rect x="8" y="17" width="14" height="15" fill="${cp.bg}"/>
      <rect x="12" y="20" width="2" height="2" fill="${cp.mark}"/>
      <rect x="16" y="20" width="2" height="2" fill="${cp.mark}"/>
      <rect x="14" y="22" width="2" height="3" fill="${cp.mark}"/>
      <rect x="12" y="24" width="6" height="2" fill="${cp.mark}"/>
    `;
  }

  function renderHeldItem(itemId) {
    if (itemId === 'none') return '';
    if (itemId === 'stick3') {
      return `
        <rect x="23" y="14" width="7" height="12" fill="none"/>
        <rect x="24" y="22" width="2" height="2" fill="#3B2418"/>
        <rect x="25" y="20" width="2" height="2" fill="#C99C58"/>
        <rect x="26" y="18" width="2" height="2" fill="#996B2F"/>
        <rect x="27" y="16" width="2" height="2" fill="#C99C58"/>
        <rect x="23" y="20" width="2" height="2" fill="#996B2F"/>
        <rect x="24" y="18" width="2" height="2" fill="#C99C58"/>
        <rect x="26" y="23" width="2" height="2" fill="#C99C58"/>
        <rect x="27" y="21" width="2" height="2" fill="#996B2F"/>
      `;
    }
    if (itemId === 'book') {
      return `
        <rect x="22" y="19" width="7" height="8" fill="#110C0A"/>
        <rect x="23" y="20" width="5" height="6" fill="#7D2935"/>
        <rect x="24" y="21" width="3" height="4" fill="#F2E6C9"/>
        <rect x="25" y="22" width="1" height="2" fill="#8055D9"/>
        <rect x="22" y="20" width="1" height="6" fill="#E6C15A"/>
      `;
    }
    if (itemId === 'pickaxe_iron') {
      return `
        <rect x="24" y="19" width="2" height="8" fill="#76502E"/>
        <rect x="21" y="16" width="8" height="2" fill="#110C0A"/>
        <rect x="22" y="16" width="6" height="2" fill="#D1D5DB"/>
        <rect x="21" y="18" width="2" height="2" fill="#9CA3AF"/>
        <rect x="27" y="18" width="2" height="2" fill="#9CA3AF"/>
      `;
    }
    if (itemId === 'sword_diamond' || itemId === 'sword_netherite') {
      const blade = itemId === 'sword_diamond' ? '#38BDF8' : '#4B3E44';
      const shine = itemId === 'sword_diamond' ? '#BAE6FD' : '#C084FC';
      const guard = itemId === 'sword_diamond' ? '#0E7490' : '#E6C15A';
      return `
        <rect x="24" y="24" width="2" height="3" fill="#76502E"/>
        <rect x="22" y="22" width="6" height="2" fill="${guard}"/>
        <rect x="24" y="12" width="2" height="10" fill="#110C0A"/>
        <rect x="24" y="13" width="2" height="9" fill="${blade}"/>
        <rect x="24" y="13" width="1" height="7" fill="${shine}"/>
      `;
    }
    if (itemId === 'torch') {
      return `
        <rect x="24" y="19" width="2" height="7" fill="#76502E"/>
        <rect x="23" y="15" width="4" height="4" fill="#F97316"/>
        <rect x="24" y="16" width="2" height="2" fill="#FEF08A"/>
      `;
    }
    return '';
  }

  function renderFullBody(rawCfg) {
    const c = normalizeConfig(rawCfg);
    const sp = getShirtPalette(c.shirt);
    const pantsDark = shadeHex(c.pants, -22);
    const skinDark = shadeHex(c.skin, -18);
    const pedestalTop = c.bg === 'nether' ? '#9B2D2D' : c.bg === 'end' ? '#DED8A2' : c.bg === 'cherry' ? '#EC8DB0' : '#55A630';
    const pedestalBot = c.bg === 'nether' ? '#5C1B1B' : c.bg === 'end' ? '#999265' : '#76502E';

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 46" shape-rendering="crispEdges" aria-hidden="true">
        <!-- Bệ đứng Minecraft -->
        <rect x="4" y="38" width="22" height="7" fill="#110C0A"/>
        <rect x="5" y="39" width="20" height="2" fill="${pedestalTop}"/>
        <rect x="5" y="41" width="20" height="3" fill="${pedestalBot}"/>
        <rect x="8" y="42" width="3" height="1" fill="#110C0A" opacity="0.25"/>
        <rect x="17" y="41" width="4" height="2" fill="#110C0A" opacity="0.2"/>

        <!-- Áo choàng phía sau -->
        ${renderCape(c.cape)}

        <!-- Chân & Giày -->
        <rect x="10" y="27" width="10" height="12" fill="#110C0A"/>
        <rect x="11" y="28" width="4" height="8" fill="${c.pants}"/>
        <rect x="15" y="28" width="4" height="8" fill="${pantsDark}"/>
        <rect x="14" y="29" width="1" height="9" fill="#110C0A" opacity="0.45"/>
        <rect x="11" y="36" width="4" height="2" fill="#2A2624"/>
        <rect x="15" y="36" width="4" height="2" fill="#1A1716"/>

        <!-- Tay trái -->
        <rect x="6" y="16" width="5" height="12" fill="#110C0A"/>
        <rect x="7" y="17" width="3" height="6" fill="${sp.sleeve}"/>
        <rect x="7" y="23" width="3" height="4" fill="${c.skin}"/>

        <!-- Thân áo / Giáp -->
        <rect x="10" y="16" width="10" height="12" fill="#110C0A"/>
        <rect x="11" y="17" width="8" height="10" fill="${sp.main}"/>
        <rect x="13" y="17" width="4" height="6" fill="${sp.trim}"/>
        <rect x="11" y="25" width="8" height="2" fill="${sp.trim}"/>
        <rect x="14" y="25" width="2" height="2" fill="#E6C15A"/>
        <rect x="12" y="18" width="1" height="2" fill="${sp.hi}"/>
        <rect x="17" y="18" width="1" height="2" fill="${sp.hi}"/>

        <!-- Tay phải -->
        <rect x="19" y="16" width="5" height="12" fill="#110C0A"/>
        <rect x="20" y="17" width="3" height="6" fill="${sp.sleeve}"/>
        <rect x="20" y="23" width="3" height="4" fill="${skinDark}"/>

        <!-- Vật phẩm cầm tay -->
        ${renderHeldItem(c.item)}

        <!-- Đầu -->
        ${renderHeadParts(c, 11, 7)}
      </svg>`;
  }

  FC.character = {
    DEFAULT_CONFIG,
    OPTIONS,
    PRESETS,
    normalizeConfig,
    getConfig,
    randomConfig,
    renderAvatar,
    renderFullBody,
  };
})(window.FC);
