/* ==========================================================================
   character.js — Hệ thống Custom Nhân Vật & Trang Bị Minecraft (Áo giáp, Vũ khí, Khiên Banner)
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const DEFAULT_CONFIG = {
    skin: '#E6B89C',
    hairStyle: 'classic',
    hairColor: '#4A2E1B',
    eyes: 'blue',
    shirt: 'steve',
    pants: '#2B3A67',
    cape: 'none',
    bg: 'forest',
    helmet: 'none',
    chestplate: 'none',
    leggings: 'none',
    boots: 'none',
    weapon: 'none',
    shield: 'none',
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
    shirts: [
      { id: 'steve', name: 'Áo Steve Xanh' },
      { id: 'alex', name: 'Áo Alex Rêu' },
      { id: 'hoodie_red', name: 'Áo Đỏ Redstone' },
      { id: 'hoodie_purple', name: 'Áo Phù Thủy' },
      { id: 'tunic_gold', name: 'Áo Vàng Hoàng Kim' },
    ],
    pants: [
      { id: '#2B3A67', name: 'Quần bò Steve', color: '#2B3A67' },
      { id: '#5C4028', name: 'Nâu thám hiểm', color: '#5C4028' },
      { id: '#1F1D24', name: 'Đen than', color: '#1F1D24' },
      { id: '#443440', name: 'Tím Obsidian', color: '#443440' },
      { id: 'stick3', name: 'Quần 3 Gậy (3D)', color: '#C99C58' },
    ],
    capes: [
      { id: 'none', name: 'Không áo choàng' },
      { id: 'creeper', name: 'Áo choàng Creeper' },
      { id: 'migrator', name: 'Áo choàng Đỏ Vàng' },
      { id: 'end', name: 'Áo choàng Ender' },
      { id: 'cherry', name: 'Áo choàng Anh Đào' },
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

  const MATERIAL_PALETTES = {
    leather: { main: '#965A38', hi: '#B9784E', dark: '#5E341D', trim: '#3B2012' },
    iron: { main: '#C4C8CE', hi: '#F3F4F6', dark: '#7A7F87', trim: '#4B5563' },
    gold: { main: '#E8BC38', hi: '#FEF08A', dark: '#9A6E11', trim: '#713F12' },
    diamond: { main: '#38C8DE', hi: '#A5F3FC', dark: '#167E94', trim: '#0E4F5E' },
    netherite: { main: '#42393F', hi: '#C084FC', dark: '#231D21', trim: '#E6C15A' },
    stick3: { main: '#332A47', hi: '#C99C58', dark: '#1E182C', trim: '#E6C15A' },
  };

  const BANNER_SHIELD_PALETTES = {
    shield_wood: { border: '#7A7F87', bg: '#8B5A2B', bg2: '#6B421D', mark: '#A87946', pattern: 'wood' },
    shield_vn: { border: '#E6C15A', bg: '#C62828', bg2: '#991B1B', mark: '#FDE047', pattern: 'star' },
    shield_creeper: { border: '#388E3C', bg: '#55A630', bg2: '#3D7A22', mark: '#110C0A', pattern: 'creeper' },
    shield_diamond: { border: '#A5F3FC', bg: '#0E7490', bg2: '#155E75', mark: '#38BDF8', pattern: 'diamond' },
    shield_ender: { border: '#C084FC', bg: '#2B1840', bg2: '#1B0D2B', mark: '#E879F9', pattern: 'eye' },
    shield_nether: { border: '#E6C15A', bg: '#7F1D1D', bg2: '#450A0A', mark: '#F97316', pattern: 'flame' },
    shield_cherry: { border: '#FBCFE8', bg: '#9D174D', bg2: '#831843', mark: '#F9A8D4', pattern: 'flower' },
    shield_gold: { border: '#FDE047', bg: '#1E3A8A', bg2: '#172554', mark: '#F5C518', pattern: 'crown' },
  };

  const ITEMS = [
    // Mũ (Helmets)
    { id: 'headband', slot: 'helmet', category: 'armor', rarity: 'common', name: 'Băng Đô Ngọc', material: 'emerald', armor: 1, damage: 0, desc: 'Băng đô xanh gắn ngọc vàng ThreeStick.' },
    { id: 'helmet_leather', slot: 'helmet', category: 'armor', rarity: 'common', name: 'Mũ Da Thuộc', material: 'leather', armor: 1, damage: 0, desc: 'Nhẹ nhàng, thích hợp cho tân thủ.' },
    { id: 'helmet_iron', slot: 'helmet', category: 'armor', rarity: 'uncommon', name: 'Mũ Sắt', material: 'iron', armor: 2, damage: 0, desc: 'Mũ giáp rèn từ quặng Sắt bền bỉ.' },
    { id: 'helmet_gold', slot: 'helmet', category: 'armor', rarity: 'rare', name: 'Mũ Vàng', material: 'gold', armor: 2, damage: 0, desc: 'Mũ giáp Vàng óng ánh chống Piglin.' },
    { id: 'helmet_diamond', slot: 'helmet', category: 'armor', rarity: 'epic', name: 'Mũ Kim Cương', material: 'diamond', armor: 3, damage: 0, desc: 'Trang bị tinh anh từ quặng Kim Cương.' },
    { id: 'helmet_netherite', slot: 'helmet', category: 'armor', rarity: 'legendary', name: 'Mũ Netherite', material: 'netherite', armor: 3, damage: 0, desc: 'Giáp đầu tối thượng chống lửa Nether.' },
    { id: 'crown', slot: 'helmet', category: 'armor', rarity: 'rare', name: 'Vương Miện Vàng', material: 'gold', armor: 2, damage: 0, desc: 'Biểu tượng vinh quang của học viên chăm chỉ.' },
    { id: 'creeper_hood', slot: 'helmet', category: 'armor', rarity: 'common', name: 'Đầu Creeper', material: 'creeper', armor: 1, damage: 0, desc: 'Mặt nạ Creeper xanh nổi bật.' },

    // Áo Giáp (Chestplates)
    { id: 'armor_leather', slot: 'chestplate', category: 'armor', rarity: 'common', name: 'Áo Giáp Da', material: 'leather', armor: 3, damage: 0, desc: 'Áo giáp da mộc mạc dễ di chuyển.' },
    { id: 'armor_iron', slot: 'chestplate', category: 'armor', rarity: 'uncommon', name: 'Áo Giáp Sắt', material: 'iron', armor: 6, damage: 0, desc: 'Giáp ngực Sắt bảo vệ vững chắc.' },
    { id: 'armor_gold', slot: 'chestplate', category: 'armor', rarity: 'rare', name: 'Áo Giáp Vàng', material: 'gold', armor: 5, damage: 0, desc: 'Giáp Vàng hoàng gia rực rỡ.' },
    { id: 'armor_diamond', slot: 'chestplate', category: 'armor', rarity: 'epic', name: 'Áo Giáp Kim Cương', material: 'diamond', armor: 8, damage: 0, desc: 'Áo giáp Kim Cương xanh ngọc cực hiếm.' },
    { id: 'armor_netherite', slot: 'chestplate', category: 'armor', rarity: 'legendary', name: 'Áo Giáp Netherite', material: 'netherite', armor: 8, damage: 0, desc: 'Giáp Netherite viền vàng bất khả xâm phạm.' },

    // Quần Giáp (Leggings)
    { id: 'legs_leather', slot: 'leggings', category: 'armor', rarity: 'common', name: 'Quần Giáp Da', material: 'leather', armor: 2, damage: 0, desc: 'Quần da bền chắc cho thám hiểm.' },
    { id: 'legs_iron', slot: 'leggings', category: 'armor', rarity: 'uncommon', name: 'Quần Giáp Sắt', material: 'iron', armor: 5, damage: 0, desc: 'Quần giáp Sắt chống đòn mạnh.' },
    { id: 'legs_gold', slot: 'leggings', category: 'armor', rarity: 'rare', name: 'Quần Giáp Vàng', material: 'gold', armor: 3, damage: 0, desc: 'Quần giáp Vàng lấp lánh.' },
    { id: 'legs_diamond', slot: 'leggings', category: 'armor', rarity: 'epic', name: 'Quần Giáp Kim Cương', material: 'diamond', armor: 6, damage: 0, desc: 'Quần giáp Kim Cương siêu cứng.' },
    { id: 'legs_netherite', slot: 'leggings', category: 'armor', rarity: 'legendary', name: 'Quần Giáp Netherite', material: 'netherite', armor: 6, damage: 0, desc: 'Quần giáp Netherite đẳng cấp huyền thoại.' },
    { id: 'legs_stick3', slot: 'leggings', category: 'armor', rarity: 'epic', name: 'Quần Giáp 3 Gậy', material: 'stick3', armor: 6, damage: 0, desc: 'Quần giáp độc quyền ThreeStick nổi khối 3 gậy gỗ 3D ngay mặt trước!' },

    // Giày (Boots)
    { id: 'boots_leather', slot: 'boots', category: 'armor', rarity: 'common', name: 'Giày Da', material: 'leather', armor: 1, damage: 0, desc: 'Giày da nhẹ giúp băng rừng êm ái.' },
    { id: 'boots_iron', slot: 'boots', category: 'armor', rarity: 'uncommon', name: 'Giày Sắt', material: 'iron', armor: 2, damage: 0, desc: 'Giày Sắt bảo vệ đôi chân.' },
    { id: 'boots_gold', slot: 'boots', category: 'armor', rarity: 'rare', name: 'Giày Vàng', material: 'gold', armor: 1, damage: 0, desc: 'Giày Vàng quý tộc.' },
    { id: 'boots_diamond', slot: 'boots', category: 'armor', rarity: 'epic', name: 'Giày Kim Cương', material: 'diamond', armor: 3, damage: 0, desc: 'Giày Kim Cương lấp lánh dưới chân.' },
    { id: 'boots_netherite', slot: 'boots', category: 'armor', rarity: 'legendary', name: 'Giày Netherite', material: 'netherite', armor: 3, damage: 0, desc: 'Giày Netherite bước qua dung nham.' },

    // Vũ khí & Công cụ (Weapons)
    { id: 'stick3', slot: 'weapon', category: 'weapon', rarity: 'common', name: '3 Gậy ThreeStick', material: 'wood', armor: 0, damage: 4, desc: 'Vũ khí biểu tượng độc quyền của ThreeStick.' },
    { id: 'sword_iron', slot: 'weapon', category: 'weapon', rarity: 'uncommon', name: 'Kiếm Sắt', material: 'iron', armor: 0, damage: 6, desc: 'Thanh kiếm Sắt tin cậy trong mọi trận chiến.' },
    { id: 'sword_gold', slot: 'weapon', category: 'weapon', rarity: 'rare', name: 'Kiếm Vàng', material: 'gold', armor: 0, damage: 5, desc: 'Thanh kiếm Vàng tỏa sáng.' },
    { id: 'sword_diamond', slot: 'weapon', category: 'weapon', rarity: 'epic', name: 'Kiếm Kim Cương', material: 'diamond', armor: 0, damage: 7, desc: 'Thanh kiếm Kim Cương sắc bén.' },
    { id: 'sword_netherite', slot: 'weapon', category: 'weapon', rarity: 'legendary', name: 'Kiếm Netherite', material: 'netherite', armor: 0, damage: 8, desc: 'Kiếm Netherite mạnh nhất Minecraft.' },
    { id: 'pickaxe_iron', slot: 'weapon', category: 'weapon', rarity: 'common', name: 'Cuốc Sắt', material: 'iron', armor: 0, damage: 4, desc: 'Cuốc đào quặng Kim Cương & Redstone.' },
    { id: 'pickaxe_diamond', slot: 'weapon', category: 'weapon', rarity: 'epic', name: 'Cuốc Kim Cương', material: 'diamond', armor: 0, damage: 5, desc: 'Cuốc đào Hắc Diện Thạch cực nhanh.' },
    { id: 'axe_netherite', slot: 'weapon', category: 'weapon', rarity: 'legendary', name: 'Rìu Netherite', material: 'netherite', armor: 0, damage: 10, desc: 'Rìu chiến Netherite uy lực tối đa.' },
    { id: 'book', slot: 'weapon', category: 'weapon', rarity: 'rare', name: 'Sách Phù Phép', material: 'magic', armor: 0, damage: 5, desc: 'Cuốn sách tri thức ẩn chứa 5.000 từ vựng.' },
    { id: 'torch', slot: 'weapon', category: 'weapon', rarity: 'common', name: 'Đuốc Sáng', material: 'wood', armor: 0, damage: 2, desc: 'Thắp sáng hang động Deep Dark.' },

    // Khiên & Khiên Banner (Banner Shields)
    { id: 'shield_wood', slot: 'shield', category: 'shield', rarity: 'common', name: 'Khiên Gỗ Cổ Điển', material: 'wood', armor: 2, damage: 0, desc: 'Khiên gỗ viền sắt cơ bản chống đòn.' },
    { id: 'shield_vn', slot: 'shield', category: 'shield', rarity: 'rare', name: 'Khiên Banner Sao Vàng', material: 'gold', armor: 3, damage: 0, desc: 'Khiên gắn cờ đỏ sao vàng năm cánh rực rỡ.' },
    { id: 'shield_creeper', slot: 'shield', category: 'shield', rarity: 'uncommon', name: 'Khiên Banner Creeper', material: 'emerald', armor: 3, damage: 0, desc: 'Khiên gắn biểu tượng Creeper xanh lá.' },
    { id: 'shield_diamond', slot: 'shield', category: 'shield', rarity: 'epic', name: 'Khiên Banner Kim Cương', material: 'diamond', armor: 4, damage: 0, desc: 'Khiên gắn huy hiệu Kim Cương phát sáng.' },
    { id: 'shield_ender', slot: 'shield', category: 'shield', rarity: 'legendary', name: 'Khiên Banner Ender', material: 'netherite', armor: 4, damage: 0, desc: 'Khiên gắn con mắt Ender tím huyền bí.' },
    { id: 'shield_nether', slot: 'shield', category: 'shield', rarity: 'legendary', name: 'Khiên Banner Nether', material: 'netherite', armor: 4, damage: 0, desc: 'Khiên lửa đỏ thẫm khắc viền vàng cổ đại.' },
    { id: 'shield_cherry', slot: 'shield', category: 'shield', rarity: 'uncommon', name: 'Khiên Banner Anh Đào', material: 'cherry', armor: 3, damage: 0, desc: 'Khiên hoa anh đào Cherry Grove dịu mắt.' },
    { id: 'shield_gold', slot: 'shield', category: 'shield', rarity: 'epic', name: 'Khiên Banner Hoàng Gia', material: 'gold', armor: 4, damage: 0, desc: 'Khiên xanh hoàng gia đội vương miện vàng.' },
  ];

  const ITEM_MAP = new Map(ITEMS.map((it) => [it.id, it]));
  const SLOT_LABELS = {
    helmet: 'Mũ / Giáp đầu',
    chestplate: 'Áo giáp',
    leggings: 'Quần giáp',
    boots: 'Giày',
    weapon: 'Vũ khí (Tay chính)',
    shield: 'Khiên Banner (Tay phụ)',
  };

  const HOTBAR_IDS = [
    'stick3',
    'sword_diamond',
    'sword_netherite',
    'pickaxe_diamond',
    'axe_netherite',
    'shield_vn',
    'shield_creeper',
    'shield_diamond',
    'shield_ender',
  ];

  const PRESETS = [
    {
      id: 'steve',
      name: 'Steve Cơ Bản',
      appearance: {
        skin: '#E6B89C',
        hairStyle: 'classic',
        hairColor: '#4A2E1B',
        eyes: 'blue',
        shirt: 'steve',
        pants: '#2B3A67',
        cape: 'none',
        bg: 'forest',
      },
    },
    {
      id: 'alex',
      name: 'Alex Rừng Xanh',
      appearance: {
        skin: '#F7D5BA',
        hairStyle: 'side',
        hairColor: '#C86D2D',
        eyes: 'green',
        shirt: 'alex',
        pants: '#5C4028',
        cape: 'cherry',
        bg: 'cherry',
      },
    },
    {
      id: 'enderman',
      name: 'Phù Thủy Ender',
      appearance: {
        skin: '#251E30',
        hairStyle: 'long',
        hairColor: '#7C4DFF',
        eyes: 'purple',
        shirt: 'hoodie_purple',
        pants: '#443440',
        cape: 'end',
        bg: 'end',
      },
    },
    {
      id: 'crimson',
      name: 'Thám Hiểm Nether',
      appearance: {
        skin: '#D69E76',
        hairStyle: 'spiky',
        hairColor: '#C93838',
        eyes: 'gold',
        shirt: 'hoodie_red',
        pants: '#1F1D24',
        cape: 'migrator',
        bg: 'nether',
      },
    },
    {
      id: 'zombie',
      name: 'Chiến Binh Rêu',
      appearance: {
        skin: '#6AA84F',
        hairStyle: 'classic',
        hairColor: '#1D1B1A',
        eyes: 'red',
        shirt: 'tunic_gold',
        pants: '#2B3A67',
        cape: 'creeper',
        bg: 'cave',
      },
    },
  ];

  function pickValid(list, val, fallback) {
    return list.some((x) => x.id === val) ? val : fallback;
  }

  function pickItemForSlot(slot, val, fallback) {
    if (val === 'none') return 'none';
    const it = ITEM_MAP.get(val);
    return it && it.slot === slot ? it.id : fallback;
  }

  function normalizeConfig(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    // Tương thích ngược với cấu hình hat/item cũ
    const rawHelmet = src.helmet !== undefined ? src.helmet : src.hat;
    const rawWeapon = src.weapon !== undefined ? src.weapon : src.item;
    let mappedChest = src.chestplate;
    if (mappedChest === undefined && src.shirt && ITEM_MAP.get(src.shirt)?.slot === 'chestplate') {
      mappedChest = src.shirt;
    }

    return {
      skin: pickValid(OPTIONS.skins, src.skin, DEFAULT_CONFIG.skin),
      hairStyle: pickValid(OPTIONS.hairStyles, src.hairStyle, DEFAULT_CONFIG.hairStyle),
      hairColor: pickValid(OPTIONS.hairColors, src.hairColor, DEFAULT_CONFIG.hairColor),
      eyes: pickValid(OPTIONS.eyes, src.eyes, DEFAULT_CONFIG.eyes),
      shirt: pickValid(OPTIONS.shirts, src.shirt, DEFAULT_CONFIG.shirt),
      pants: pickValid(OPTIONS.pants, src.pants, DEFAULT_CONFIG.pants),
      cape: pickValid(OPTIONS.capes, src.cape, DEFAULT_CONFIG.cape),
      bg: pickValid(OPTIONS.bgs, src.bg, DEFAULT_CONFIG.bg),
      helmet: pickItemForSlot('helmet', rawHelmet, DEFAULT_CONFIG.helmet),
      chestplate: pickItemForSlot('chestplate', mappedChest, DEFAULT_CONFIG.chestplate),
      leggings: pickItemForSlot('leggings', src.leggings, DEFAULT_CONFIG.leggings),
      boots: pickItemForSlot('boots', src.boots, DEFAULT_CONFIG.boots),
      weapon: pickItemForSlot('weapon', rawWeapon, DEFAULT_CONFIG.weapon),
      shield: pickItemForSlot('shield', src.shield, DEFAULT_CONFIG.shield),
      useCustomAvatar: src.useCustomAvatar !== false,
    };
  }

  function sanitizeEquipped(rawCfg, ownedSet) {
    const c = normalizeConfig(rawCfg);
    if (!ownedSet) return c;
    ['helmet', 'chestplate', 'leggings', 'boots', 'weapon', 'shield'].forEach((slot) => {
      if (c[slot] !== 'none' && !ownedSet.has(c[slot])) {
        c[slot] = 'none';
      }
    });
    return c;
  }

  function getConfig() {
    try {
      const raw = FC.store?.getSettings?.()?.character;
      const ownedSet = FC.rewards?.getOwnedSet ? FC.rewards.getOwnedSet() : null;
      return sanitizeEquipped(raw, ownedSet);
    } catch (e) {
      return { ...DEFAULT_CONFIG };
    }
  }

  function randomConfig(ownedSet) {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)].id;
    const set = ownedSet || (FC.rewards?.getOwnedSet ? FC.rewards.getOwnedSet() : new Set());
    const pickSlot = (slot) => {
      const pool = ITEMS.filter((i) => i.slot === slot && set.has(i.id));
      return pool.length ? pool[Math.floor(Math.random() * pool.length)].id : 'none';
    };
    return normalizeConfig({
      skin: pick(OPTIONS.skins),
      hairStyle: pick(OPTIONS.hairStyles),
      hairColor: pick(OPTIONS.hairColors),
      eyes: pick(OPTIONS.eyes),
      shirt: pick(OPTIONS.shirts),
      pants: pick(OPTIONS.pants),
      cape: pick(OPTIONS.capes),
      bg: pick(OPTIONS.bgs),
      helmet: pickSlot('helmet'),
      chestplate: pickSlot('chestplate'),
      leggings: pickSlot('leggings'),
      boots: pickSlot('boots'),
      weapon: pickSlot('weapon'),
      shield: pickSlot('shield'),
      useCustomAvatar: true,
    });
  }

  function getItem(id) {
    return ITEM_MAP.get(id) || null;
  }

  function getGearStats(rawCfg) {
    const c = normalizeConfig(rawCfg);
    const slotKeys = ['helmet', 'chestplate', 'leggings', 'boots', 'shield', 'weapon'];
    let armorPoints = 0;
    let attackDamage = 1;
    let equippedCount = 0;
    slotKeys.forEach((k) => {
      const it = ITEM_MAP.get(c[k]);
      if (it) {
        equippedCount += 1;
        armorPoints += Number(it.armor) || 0;
        if (k === 'weapon') attackDamage = Math.max(1, Number(it.damage) || 1);
      }
    });
    const effectiveArmor = Math.min(24, armorPoints);
    const damageReduction = Math.min(0.60, Math.round(effectiveArmor * 2.5) / 100);
    const damageReductionPct = Math.round(damageReduction * 100);
    const hasShield = Boolean(c.shield && c.shield !== 'none' && ITEM_MAP.get(c.shield));
    return { armorPoints, attackDamage, equippedCount, damageReduction, damageReductionPct, hasShield };
  }

  function mitigateDamage(rawDmg, rawCfg, opts = {}) {
    const dmg = Math.max(0, Number(rawDmg) || 0);
    if (!dmg) return { finalDmg: 0, blocked: 0, reductionPct: 0 };
    const stats = getGearStats(rawCfg);
    const cap = Number.isFinite(opts.maxReduction) ? opts.maxReduction : 0.60;
    const red = Math.min(cap, stats.damageReduction);
    const finalDmg = Math.max(1, Math.round(dmg * (1 - red)));
    return { finalDmg, blocked: Math.max(0, dmg - finalDmg), reductionPct: Math.round(red * 100) };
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
    };
    return map[shirtId] || map.steve;
  }

  function armorMaterialKeyFromId(id) {
    if (!id || id === 'none') return null;
    if (id.includes('leather')) return 'leather';
    if (id.includes('iron')) return 'iron';
    if (id.includes('gold')) return 'gold';
    if (id.includes('diamond')) return 'diamond';
    if (id.includes('netherite')) return 'netherite';
    if (id.includes('stick3')) return 'stick3';
    return null;
  }

  function armorMaterialFromId(id) {
    const key = armorMaterialKeyFromId(id);
    return key ? MATERIAL_PALETTES[key] : null;
  }

  /* ---------------- Placeholder ô trống chuẩn Minecraft ---------------- */

  function renderSlotPlaceholder(slot, size = 24) {
    const s = Number(size) || 24;
    const c = '#6A6A6A';
    const d = '#585858';
    const shapes = {
      helmet: `
        <rect x="4" y="4" width="8" height="2" fill="${c}"/>
        <rect x="3" y="5" width="10" height="5" fill="${c}"/>
        <rect x="5" y="7" width="6" height="4" fill="${d}"/>
        <rect x="6" y="11" width="4" height="1" fill="${c}"/>`,
      chestplate: `
        <rect x="2" y="4" width="4" height="4" fill="${c}"/>
        <rect x="10" y="4" width="4" height="4" fill="${c}"/>
        <rect x="4" y="4" width="8" height="8" fill="${c}"/>
        <rect x="6" y="4" width="4" height="2" fill="${d}"/>`,
      leggings: `
        <rect x="4" y="3" width="8" height="3" fill="${c}"/>
        <rect x="4" y="6" width="3" height="7" fill="${c}"/>
        <rect x="9" y="6" width="3" height="7" fill="${c}"/>`,
      boots: `
        <rect x="3" y="6" width="3" height="4" fill="${c}"/>
        <rect x="2" y="10" width="5" height="2" fill="${c}"/>
        <rect x="10" y="6" width="3" height="4" fill="${c}"/>
        <rect x="9" y="10" width="5" height="2" fill="${c}"/>`,
      shield: `
        <rect x="4" y="3" width="8" height="7" fill="${c}"/>
        <rect x="5" y="10" width="6" height="2" fill="${c}"/>
        <rect x="6" y="12" width="4" height="1" fill="${c}"/>
        <rect x="6" y="5" width="4" height="5" fill="${d}"/>`,
      weapon: `
        <rect x="11" y="3" width="2" height="2" fill="${c}"/>
        <rect x="9" y="5" width="2" height="2" fill="${c}"/>
        <rect x="7" y="7" width="2" height="2" fill="${c}"/>
        <rect x="4" y="7" width="2" height="2" fill="${c}"/>
        <rect x="6" y="9" width="2" height="2" fill="${c}"/>
        <rect x="7" y="11" width="2" height="2" fill="${c}"/>
        <rect x="3" y="11" width="2" height="2" fill="${c}"/>`,
    };
    return `<svg width="${s}" height="${s}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${shapes[slot] || ''}</svg>`;
  }

  /* ---------------- Icon Vật Phẩm 16×16 chuẩn Minecraft ---------------- */

  function renderBannerPattern(bp, x, y, w, h) {
    let svg = `
      <rect x="${x - 1}" y="${y - 1}" width="${w + 2}" height="${h + 2}" fill="#110C0A"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bp.border}"/>
      <rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" fill="${bp.bg}"/>
      <rect x="${x + 1}" y="${y + h - 3}" width="${w - 2}" height="2" fill="${bp.bg2}"/>
    `;
    const cx = x + Math.floor(w / 2);
    const cy = y + Math.floor(h / 2);
    if (bp.pattern === 'star') {
      svg += `
        <rect x="${cx - 1}" y="${cy - 2}" width="2" height="5" fill="${bp.mark}"/>
        <rect x="${cx - 2}" y="${cy - 1}" width="4" height="2" fill="${bp.mark}"/>
        <rect x="${cx - 2}" y="${cy + 2}" width="1" height="1" fill="${bp.mark}"/>
        <rect x="${cx + 1}" y="${cy + 2}" width="1" height="1" fill="${bp.mark}"/>`;
    } else if (bp.pattern === 'creeper') {
      svg += `
        <rect x="${cx - 2}" y="${cy - 2}" width="1" height="1" fill="${bp.mark}"/>
        <rect x="${cx + 1}" y="${cy - 2}" width="1" height="1" fill="${bp.mark}"/>
        <rect x="${cx - 1}" y="${cy - 1}" width="2" height="2" fill="${bp.mark}"/>
        <rect x="${cx - 2}" y="${cy}" width="1" height="2" fill="${bp.mark}"/>
        <rect x="${cx + 1}" y="${cy}" width="1" height="2" fill="${bp.mark}"/>`;
    } else if (bp.pattern === 'diamond') {
      svg += `
        <rect x="${cx - 1}" y="${cy - 2}" width="2" height="4" fill="${bp.mark}"/>
        <rect x="${cx - 2}" y="${cy - 1}" width="4" height="2" fill="${bp.mark}"/>
        <rect x="${cx - 1}" y="${cy - 1}" width="1" height="1" fill="#FFFFFF"/>`;
    } else if (bp.pattern === 'eye') {
      svg += `
        <rect x="${cx - 2}" y="${cy - 1}" width="4" height="2" fill="#FFFFFF"/>
        <rect x="${cx - 1}" y="${cy - 1}" width="2" height="2" fill="${bp.mark}"/>`;
    } else if (bp.pattern === 'flame') {
      svg += `
        <rect x="${cx - 1}" y="${cy - 2}" width="2" height="4" fill="${bp.mark}"/>
        <rect x="${cx - 2}" y="${cy}" width="4" height="2" fill="${bp.mark}"/>
        <rect x="${cx - 1}" y="${cy}" width="2" height="1" fill="#FDE047"/>`;
    } else if (bp.pattern === 'flower') {
      svg += `
        <rect x="${cx - 2}" y="${cy - 2}" width="4" height="4" fill="${bp.mark}"/>
        <rect x="${cx - 1}" y="${cy - 1}" width="2" height="2" fill="#FDE047"/>`;
    } else if (bp.pattern === 'crown') {
      svg += `
        <rect x="${cx - 2}" y="${cy - 2}" width="1" height="2" fill="${bp.mark}"/>
        <rect x="${cx + 1}" y="${cy - 2}" width="1" height="2" fill="${bp.mark}"/>
        <rect x="${cx - 2}" y="${cy}" width="4" height="2" fill="${bp.mark}"/>
        <rect x="${cx - 1}" y="${cy - 1}" width="2" height="1" fill="${bp.mark}"/>`;
    } else {
      svg += `<rect x="${cx - 1}" y="${cy - 2}" width="2" height="5" fill="${bp.mark}"/>`;
    }
    return svg;
  }

  function renderItemIcon(itemId, size = 34) {
    const it = ITEM_MAP.get(itemId);
    if (!it) return '';
    const s = Number(size) || 34;
    let body = '';

    // Mũ
    if (it.slot === 'helmet') {
      if (it.id === 'headband') {
        body = `
          <rect x="2" y="6" width="12" height="4" fill="#110C0A"/>
          <rect x="3" y="7" width="10" height="2" fill="#55A630"/>
          <rect x="6" y="7" width="4" height="2" fill="#E6C15A"/>`;
      } else if (it.id === 'crown') {
        body = `
          <rect x="2" y="5" width="12" height="7" fill="#110C0A"/>
          <rect x="3" y="5" width="2" height="4" fill="#E6C15A"/>
          <rect x="7" y="4" width="2" height="5" fill="#FDE047"/>
          <rect x="11" y="5" width="2" height="4" fill="#E6C15A"/>
          <rect x="3" y="8" width="10" height="3" fill="#E6C15A"/>
          <rect x="7" y="9" width="2" height="1" fill="#EF4444"/>`;
      } else if (it.id === 'creeper_hood') {
        body = `
          <rect x="3" y="3" width="10" height="10" fill="#110C0A"/>
          <rect x="4" y="4" width="8" height="8" fill="#4FA834"/>
          <rect x="5" y="6" width="2" height="2" fill="#110C0A"/>
          <rect x="9" y="6" width="2" height="2" fill="#110C0A"/>
          <rect x="7" y="8" width="2" height="2" fill="#110C0A"/>
          <rect x="6" y="9" width="1" height="2" fill="#110C0A"/>
          <rect x="9" y="9" width="1" height="2" fill="#110C0A"/>`;
      } else {
        const p = armorMaterialFromId(it.id) || MATERIAL_PALETTES.iron;
        body = `
          <rect x="3" y="4" width="10" height="8" fill="#110C0A"/>
          <rect x="4" y="5" width="8" height="5" fill="${p.main}"/>
          <rect x="5" y="5" width="6" height="2" fill="${p.hi}"/>
          <rect x="4" y="9" width="2" height="3" fill="${p.dark}"/>
          <rect x="10" y="9" width="2" height="3" fill="${p.dark}"/>
          <rect x="7" y="7" width="2" height="2" fill="${p.trim}"/>`;
      }
    } else if (it.slot === 'chestplate') {
      const p = armorMaterialFromId(it.id) || MATERIAL_PALETTES.iron;
      body = `
        <rect x="1" y="3" width="14" height="10" fill="#110C0A"/>
        <rect x="2" y="4" width="3" height="4" fill="${p.dark}"/>
        <rect x="11" y="4" width="3" height="4" fill="${p.dark}"/>
        <rect x="4" y="4" width="8" height="8" fill="${p.main}"/>
        <rect x="6" y="4" width="4" height="2" fill="#110C0A"/>
        <rect x="5" y="6" width="2" height="2" fill="${p.hi}"/>
        <rect x="9" y="6" width="2" height="2" fill="${p.hi}"/>
        <rect x="5" y="10" width="6" height="2" fill="${p.trim}"/>`;
    } else if (it.slot === 'leggings') {
      if (it.id === 'legs_stick3') {
        body = `
          <rect x="3" y="2" width="10" height="12" fill="#110C0A"/>
          <rect x="4" y="3" width="8" height="2" fill="#E6C15A"/>
          <rect x="4" y="5" width="3" height="8" fill="#332A47"/>
          <rect x="9" y="5" width="3" height="8" fill="#241D38"/>
          <rect x="7" y="5" width="2" height="8" fill="#110C0A"/>
          <path fill="#C99C58" d="M5 8h1v1H5zm1-1h1v1H6zm1-1h1v1H7z"/>
          <path fill="#E2B978" d="M5 11h1v1H5zm1-1h1v1H6zm1-1h1v1H7zm1-1h1v1H8zm1-1h1v1H9zm1-1h1v1h1z"/>
          <path fill="#996B2F" d="M8 10h1v1H8zm1-1h1v1H9zm1-1h1v1h1z"/>`;
      } else {
        const p = armorMaterialFromId(it.id) || MATERIAL_PALETTES.iron;
        body = `
          <rect x="3" y="2" width="10" height="12" fill="#110C0A"/>
          <rect x="4" y="3" width="8" height="3" fill="${p.main}"/>
          <rect x="5" y="3" width="6" height="1" fill="${p.hi}"/>
          <rect x="4" y="6" width="3" height="7" fill="${p.main}"/>
          <rect x="9" y="6" width="3" height="7" fill="${p.dark}"/>
          <rect x="7" y="6" width="2" height="7" fill="#110C0A"/>`;
      }
    } else if (it.slot === 'boots') {
      const p = armorMaterialFromId(it.id) || MATERIAL_PALETTES.iron;
      body = `
        <rect x="2" y="5" width="5" height="7" fill="#110C0A"/>
        <rect x="9" y="5" width="5" height="7" fill="#110C0A"/>
        <rect x="3" y="6" width="3" height="3" fill="${p.main}"/>
        <rect x="2" y="9" width="4" height="2" fill="${p.hi}"/>
        <rect x="10" y="6" width="3" height="3" fill="${p.dark}"/>
        <rect x="10" y="9" width="4" height="2" fill="${p.main}"/>`;
    } else if (it.slot === 'shield') {
      const bp = BANNER_SHIELD_PALETTES[it.id] || BANNER_SHIELD_PALETTES.shield_wood;
      body = renderBannerPattern(bp, 4, 2, 8, 12);
    } else if (it.slot === 'weapon') {
      if (it.id === 'stick3') {
        body = `
          <path fill="#3B220A" d="M2 11h2v2H2zm2-2h2v2H4zm2-2h2v2H6zm2-2h2v2H8zm2-2h2v2h-2z"/>
          <path fill="#C99C58" d="M3 10h2v2H3zm2-2h2v2H5zm2-2h2v2H7zm2-2h2v2H9zm2-2h2v2h-2z"/>
          <path fill="#996B2F" d="M6 12h2v2H6zm2-2h2v2H8zm2-2h2v2h-2zm2-2h2v2h-2z"/>
          <path fill="#C99C58" d="M7 11h2v2H7zm2-2h2v2H9zm2-2h2v2h-2zm2-2h2v2h-2z"/>`;
      } else if (it.id === 'book') {
        body = `
          <rect x="3" y="2" width="10" height="12" fill="#110C0A"/>
          <rect x="4" y="3" width="8" height="10" fill="#55A630"/>
          <rect x="5" y="4" width="6" height="8" fill="#80C342"/>
          <rect x="4" y="3" width="2" height="10" fill="#3B2418"/>
          <rect x="7" y="6" width="3" height="3" fill="#E6C15A"/>`;
      } else if (it.id === 'torch') {
        body = `
          <rect x="6" y="7" width="4" height="7" fill="#110C0A"/>
          <rect x="7" y="7" width="2" height="6" fill="#76502E"/>
          <rect x="5" y="2" width="6" height="5" fill="#F97316"/>
          <rect x="6" y="3" width="4" height="3" fill="#FDE047"/>`;
      } else if (it.id.startsWith('pickaxe_')) {
        const p = armorMaterialFromId(it.id) || MATERIAL_PALETTES.iron;
        body = `
          <rect x="7" y="10" width="2" height="3" fill="#76502E"/>
          <rect x="5" y="8" width="2" height="2" fill="#76502E"/>
          <rect x="3" y="12" width="2" height="2" fill="#5C3D21"/>
          <rect x="4" y="3" width="8" height="2" fill="#110C0A"/>
          <rect x="5" y="3" width="6" height="2" fill="${p.main}"/>
          <rect x="10" y="5" width="3" height="5" fill="${p.dark}"/>
          <rect x="3" y="5" width="2" height="2" fill="${p.hi}"/>`;
      } else if (it.id === 'axe_netherite') {
        const p = MATERIAL_PALETTES.netherite;
        body = `
          <rect x="3" y="11" width="2" height="2" fill="#5C3D21"/>
          <rect x="5" y="9" width="2" height="2" fill="#76502E"/>
          <rect x="7" y="7" width="2" height="2" fill="#76502E"/>
          <rect x="8" y="3" width="5" height="6" fill="#110C0A"/>
          <rect x="9" y="4" width="3" height="4" fill="${p.main}"/>
          <rect x="11" y="4" width="1" height="4" fill="${p.trim}"/>`;
      } else {
        const p = armorMaterialFromId(it.id) || MATERIAL_PALETTES.iron;
        body = `
          <rect x="2" y="11" width="3" height="3" fill="#76502E"/>
          <rect x="4" y="9" width="3" height="3" fill="${p.dark}"/>
          <rect x="3" y="7" width="2" height="2" fill="${p.trim}"/>
          <rect x="7" y="11" width="2" height="2" fill="${p.trim}"/>
          <rect x="6" y="7" width="3" height="3" fill="${p.main}"/>
          <rect x="8" y="5" width="3" height="3" fill="${p.main}"/>
          <rect x="10" y="3" width="3" height="3" fill="${p.hi}"/>
          <rect x="12" y="2" width="2" height="2" fill="${p.hi}"/>`;
      }
    }

    return `<svg width="${s}" height="${s}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${body}</svg>`;
  }

  /* ---------------- Render Nhân vật (Avatar 16x16 & Full Body 32x46) ---------------- */

  function renderHeadParts(c, ox, oy, opts = {}) {
    const skipHelmet = Boolean(opts && opts.skipHelmet);
    const skinShadow = shadeHex(c.skin, -22);
    const hairDark = shadeHex(c.hairColor, -24);
    const eyeMeta = OPTIONS.eyes.find((e) => e.id === c.eyes) || OPTIONS.eyes[0];
    const isDarkSkin = c.skin === '#251E30';
    const mouthColor = isDarkSkin ? '#7C3AED' : shadeHex(c.skin, -68);

    let svg = `
      <rect x="${ox - 1}" y="${oy - 1}" width="10" height="10" fill="#110C0A"/>
      <rect x="${ox}" y="${oy}" width="8" height="8" fill="${c.skin}"/>
      <rect x="${ox}" y="${oy + 2}" width="1" height="5" fill="${skinShadow}"/>
      <rect x="${ox + 7}" y="${oy + 2}" width="1" height="5" fill="${skinShadow}"/>
    `;

    if (c.hairStyle === 'classic') {
      svg += `
        <rect x="${ox}" y="${oy}" width="8" height="2" fill="${c.hairColor}"/>
        <rect x="${ox}" y="${oy + 2}" width="1" height="2" fill="${c.hairColor}"/>
        <rect x="${ox + 7}" y="${oy + 2}" width="1" height="2" fill="${c.hairColor}"/>`;
    } else if (c.hairStyle === 'side') {
      svg += `
        <rect x="${ox}" y="${oy}" width="8" height="2" fill="${c.hairColor}"/>
        <rect x="${ox}" y="${oy + 2}" width="2" height="2" fill="${c.hairColor}"/>
        <rect x="${ox + 6}" y="${oy + 2}" width="2" height="1" fill="${c.hairColor}"/>
        <rect x="${ox}" y="${oy + 4}" width="1" height="3" fill="${hairDark}"/>`;
    } else if (c.hairStyle === 'spiky') {
      svg += `
        <rect x="${ox}" y="${oy - 1}" width="2" height="1" fill="${c.hairColor}"/>
        <rect x="${ox + 3}" y="${oy - 1}" width="2" height="1" fill="${c.hairColor}"/>
        <rect x="${ox + 6}" y="${oy - 1}" width="2" height="1" fill="${c.hairColor}"/>
        <rect x="${ox}" y="${oy}" width="8" height="2" fill="${c.hairColor}"/>`;
    } else if (c.hairStyle === 'long') {
      svg += `
        <rect x="${ox}" y="${oy}" width="8" height="2" fill="${c.hairColor}"/>
        <rect x="${ox - 1}" y="${oy + 1}" width="1" height="7" fill="#110C0A"/>
        <rect x="${ox + 8}" y="${oy + 1}" width="1" height="7" fill="#110C0A"/>
        <rect x="${ox}" y="${oy + 2}" width="1" height="6" fill="${hairDark}"/>
        <rect x="${ox + 7}" y="${oy + 2}" width="1" height="6" fill="${hairDark}"/>`;
    } else if (c.hairStyle === 'hood') {
      svg += `
        <rect x="${ox}" y="${oy}" width="8" height="1" fill="${c.hairColor}"/>
        <rect x="${ox + 1}" y="${oy + 1}" width="6" height="1" fill="${hairDark}"/>`;
    }

    if (c.eyes === 'glasses') {
      svg += `
        <rect x="${ox + 1}" y="${oy + 3}" width="6" height="2" fill="#110C0A"/>
        <rect x="${ox + 1}" y="${oy + 3}" width="2" height="1" fill="#38BDF8"/>
        <rect x="${ox + 5}" y="${oy + 3}" width="2" height="1" fill="#38BDF8"/>
        <rect x="${ox + 3}" y="${oy + 3}" width="2" height="1" fill="#E6C15A"/>`;
    } else {
      svg += `
        <rect x="${ox + 1}" y="${oy + 3}" width="2" height="1" fill="#FFFFFF"/>
        <rect x="${ox + 2}" y="${oy + 3}" width="1" height="1" fill="${eyeMeta.color}"/>
        <rect x="${ox + 5}" y="${oy + 3}" width="2" height="1" fill="#FFFFFF"/>
        <rect x="${ox + 5}" y="${oy + 3}" width="1" height="1" fill="${eyeMeta.color}"/>`;
    }

    svg += `
      <rect x="${ox + 3}" y="${oy + 4}" width="2" height="1" fill="${skinShadow}"/>
      <rect x="${ox + 2}" y="${oy + 6}" width="4" height="1" fill="${mouthColor}"/>`;

    // Mũ / Giáp đầu đang trang bị (bỏ qua khi vẽ lớp đầu bên trong mũ 3D)
    if (skipHelmet) return svg;
    if (c.helmet === 'headband') {
      svg += `
        <rect x="${ox}" y="${oy + 1}" width="8" height="1" fill="#55A630"/>
        <rect x="${ox + 3}" y="${oy + 1}" width="2" height="1" fill="#E6C15A"/>`;
    } else if (c.helmet === 'crown') {
      svg += `
        <rect x="${ox}" y="${oy - 2}" width="8" height="2" fill="#110C0A"/>
        <rect x="${ox}" y="${oy - 2}" width="1" height="2" fill="#E6C15A"/>
        <rect x="${ox + 3}" y="${oy - 2}" width="2" height="2" fill="#FDE047"/>
        <rect x="${ox + 7}" y="${oy - 2}" width="1" height="2" fill="#E6C15A"/>
        <rect x="${ox}" y="${oy - 1}" width="8" height="2" fill="#E6C15A"/>
        <rect x="${ox + 3}" y="${oy}" width="2" height="1" fill="#EF4444"/>`;
    } else if (c.helmet === 'creeper_hood') {
      svg += `
        <rect x="${ox - 1}" y="${oy - 2}" width="10" height="4" fill="#110C0A"/>
        <rect x="${ox}" y="${oy - 1}" width="8" height="2" fill="#4FA834"/>
        <rect x="${ox + 1}" y="${oy - 1}" width="2" height="1" fill="#110C0A"/>
        <rect x="${ox + 5}" y="${oy - 1}" width="2" height="1" fill="#110C0A"/>
        <rect x="${ox + 3}" y="${oy}" width="2" height="1" fill="#110C0A"/>`;
    } else {
      const pal = armorMaterialFromId(c.helmet);
      if (pal) {
        svg += `
          <rect x="${ox - 1}" y="${oy - 1}" width="10" height="3" fill="#110C0A"/>
          <rect x="${ox}" y="${oy - 1}" width="8" height="3" fill="${pal.main}"/>
          <rect x="${ox + 1}" y="${oy - 1}" width="6" height="1" fill="${pal.hi}"/>
          <rect x="${ox}" y="${oy + 2}" width="1" height="2" fill="${pal.dark}"/>
          <rect x="${ox + 7}" y="${oy + 2}" width="1" height="2" fill="${pal.dark}"/>
          <rect x="${ox + 3}" y="${oy + 1}" width="2" height="2" fill="${pal.dark}"/>`;
      }
    }

    return svg;
  }

  function renderAvatar(rawCfg) {
    const c = normalizeConfig(rawCfg);
    const bgObj = OPTIONS.bgs.find((b) => b.id === c.bg) || OPTIONS.bgs[0];
    const armorPal = armorMaterialFromId(c.chestplate);
    const sp = armorPal
      ? { main: armorPal.main, trim: armorPal.dark, hi: armorPal.hi }
      : getShirtPalette(c.shirt);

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

  /* ---------------- SVG 3D Góc 3/4 & Mô hình Voxel 3D Xoay 360° ---------------- */

  function box3dIso(x, y, w, h, dx, dy, frontCol, sideCol, topCol) {
    const x2 = x + w;
    const y2 = y + h;
    return `
      <polygon points="${x2},${y} ${x2 + dx},${y - dy} ${x2 + dx},${y2 - dy} ${x2},${y2}" fill="${sideCol}"/>
      <polygon points="${x},${y} ${x + dx},${y - dy} ${x2 + dx},${y - dy} ${x2},${y}" fill="${topCol}"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${frontCol}"/>`;
  }

  function renderHeldWeapon3d(weaponId, x, y) {
    if (!weaponId || weaponId === 'none') return '';
    return `<g transform="translate(${x},${y}) scale(1.22) rotate(-14 8 8)">${renderItemIcon(weaponId, 16)}</g>`;
  }

  function renderEquippedShield3d(shieldId, x, y) {
    const bp = BANNER_SHIELD_PALETTES[shieldId];
    if (!bp) return '';
    return `
      <g transform="translate(${x},${y}) scale(1.38)">
        <polygon points="-1.6,0.8 0,0 0,15 -1.6,14.2" fill="#5C3D21"/>
        ${renderBannerPattern(bp, 0, 0, 9, 15)}
      </g>`;
  }

  function renderFullBody(rawCfg) {
    const c = normalizeConfig(rawCfg);
    const baseShirt = getShirtPalette(c.shirt);
    const chestPal = armorMaterialFromId(c.chestplate);
    const legsPal = armorMaterialFromId(c.leggings);
    const bootsPal = armorMaterialFromId(c.boots);
    const helmetPal = armorMaterialFromId(c.helmet);

    const sp = chestPal
      ? { main: chestPal.main, trim: chestPal.dark, sleeve: chestPal.dark, hi: chestPal.hi }
      : baseShirt;
    const basePantsHex = c.pants === 'stick3' ? '#241D38' : c.pants;
    const legsMain = legsPal ? legsPal.main : basePantsHex;
    const legsDark = legsPal ? legsPal.dark : shadeHex(basePantsHex, -22);
    const legsTop = legsPal ? legsPal.hi : shadeHex(basePantsHex, 14);
    const bootMain = bootsPal ? bootsPal.main : '#2E2926';
    const bootDark = bootsPal ? bootsPal.dark : '#1A1715';
    const bootTop = bootsPal ? bootsPal.hi : '#443E3A';
    const skinDark = shadeHex(c.skin, -20);
    const skinTop = shadeHex(c.skin, 12);

    const pedTop = c.bg === 'nether' ? '#B93838' : c.bg === 'end' ? '#EBE4B0' : c.bg === 'cherry' ? '#F49EC0' : '#65C43A';
    const pedFront = c.bg === 'nether' ? '#702020' : c.bg === 'end' ? '#B8B07B' : '#76502E';
    const pedSide = shadeHex(pedFront, -22);

    const capeMap = {
      creeper: { bg: '#3E8E2E', side: '#265B1C', mark: '#110C0A' },
      migrator: { bg: '#B82525', side: '#7A1616', mark: '#E6C15A' },
      end: { bg: '#2B1840', side: '#190C29', mark: '#C084FC' },
      cherry: { bg: '#DB7093', side: '#9E4665', mark: '#FFE4EE' },
    };
    const cp = c.cape !== 'none' ? (capeMap[c.cape] || capeMap.creeper) : null;
    const headTopCol = c.helmet === 'creeper_hood'
      ? '#4FA834'
      : helmetPal
        ? helmetPal.hi
        : c.hairStyle !== 'bald'
          ? c.hairColor
          : skinTop;
    const headSideCol = c.helmet === 'creeper_hood'
      ? '#327520'
      : helmetPal
        ? helmetPal.dark
        : c.hairStyle !== 'bald'
          ? shadeHex(c.hairColor, -22)
          : skinDark;

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 0 46 54" shape-rendering="crispEdges" aria-hidden="true">
        <!-- Bệ đứng 3D -->
        ${box3dIso(6, 44, 24, 5, 5, 3, pedFront, pedSide, pedTop)}
        <rect x="6.4" y="44.2" width="23.2" height="1.5" fill="${pedTop}"/>

        <!-- Áo choàng 3D phía sau -->
        ${cp ? `
          <polygon points="10,18 14,16 14,35 9,37" fill="${cp.side}"/>
          <rect x="14" y="18" width="9" height="17" fill="${cp.bg}"/>
        ` : ''}

        <!-- Tay phải phía sau & Vũ khí -->
        ${box3dIso(24, 18, 4.5, 11.5, 2.5, 1.5, sp.sleeve, shadeHex(sp.sleeve, -24), sp.hi)}
        <rect x="24.2" y="24.5" width="4.1" height="4.8" fill="${skinDark}"/>
        ${renderHeldWeapon3d(c.weapon, 21.5, 12.5)}

        <!-- Chân phải & Chân trái 3D (Quần giáp + Giày tách lớp) -->
        ${box3dIso(19.5, 30, 5, 10, 2.6, 1.6, legsDark, shadeHex(legsDark, -20), legsTop)}
        ${box3dIso(13.5, 30, 5.2, 10, 2.6, 1.6, legsMain, legsDark, legsTop)}
        ${legsPal ? `
          <rect x="13.2" y="30.0" width="11.8" height="2.2" fill="${legsPal.trim}"/>
          <rect x="14.0" y="33.4" width="3.8" height="2.6" fill="${legsPal.hi}"/>
          <rect x="20.0" y="33.4" width="3.8" height="2.6" fill="${legsPal.main}"/>
          <rect x="14.0" y="33.4" width="3.8" height="0.8" fill="#FFFFFF" opacity="0.22"/>
        ` : ''}
        ${c.leggings === 'legs_stick3' || (!legsPal && c.pants === 'stick3') ? `
          <rect x="14.2" y="31.5" width="9.8" height="7.5" fill="#1A1429"/>
          <rect x="14.2" y="31.5" width="9.8" height="0.8" fill="#E6C15A"/>
          <rect x="14.2" y="38.2" width="9.8" height="0.8" fill="#E6C15A"/>
          <line x1="15.2" y1="35.6" x2="18.2" y2="32.6" stroke="#C99C58" stroke-width="1.2"/>
          <line x1="16.2" y1="37.6" x2="21.4" y2="32.4" stroke="#E2B978" stroke-width="1.4"/>
          <line x1="19.6" y1="37.6" x2="22.8" y2="34.4" stroke="#C99C58" stroke-width="1.2"/>
        ` : ''}
        <!-- Giày (nổi nhẹ ra ngoài ở mắt cá) -->
        ${box3dIso(19.2, 39.2, 5.4, 4.8, 2.8, 1.5, bootDark, shadeHex(bootDark, -18), bootTop)}
        ${box3dIso(13.2, 39.2, 5.6, 4.8, 2.8, 1.5, bootMain, bootDark, bootTop)}
        ${bootsPal ? `<rect x="13.2" y="39.2" width="5.4" height="1.2" fill="${bootsPal.hi}"/><rect x="19.2" y="39.2" width="5.2" height="1.2" fill="${bootsPal.main}"/>` : ''}

        <!-- Thân 3D (Áo hoặc Giáp ngực nổi) -->
        ${box3dIso(chestPal ? 12.2 : 13, 18, chestPal ? 12.6 : 11, 12.5, 3.4, 2.1, sp.main, shadeHex(sp.main, -24), sp.hi)}
        <rect x="15.5" y="18.3" width="5.5" height="6.5" fill="${sp.trim}"/>
        ${chestPal ? `<rect x="13.5" y="19.6" width="9.8" height="4.4" fill="${chestPal.main}" opacity="0.85"/><rect x="13.5" y="19.6" width="9.8" height="0.9" fill="${chestPal.hi}"/>` : ''}
        <rect x="13.0" y="28.0" width="11.2" height="2.2" fill="${sp.trim}"/>
        <rect x="17.2" y="27.8" width="2.6" height="2.4" fill="#E6C15A"/>
        <rect x="14" y="19.2" width="1.2" height="2.5" fill="${sp.hi}"/>
        <rect x="21.5" y="19.2" width="1.2" height="2.5" fill="${sp.hi}"/>

        <!-- Đầu 3D + Tóc + Mũ -->
        ${box3dIso(13.5, 7.5, 10, 10, 3.2, 2.2, c.skin, headSideCol, headTopCol)}
        <g transform="translate(13.5,7.5) scale(1.25)">
          ${renderHeadParts(c, 0, 0).replace(/<rect x="-1" y="-1" width="10" height="10" fill="#110C0A"\/>/, '')}
        </g>

        <!-- Tay trái phía trước + Giáp vai + Khiên Banner 3D -->
        ${box3dIso(7.5, 18.5, 5, 11.5, 2.5, 1.5, sp.sleeve, shadeHex(sp.sleeve, -22), sp.hi)}
        <rect x="7.8" y="24.5" width="4.4" height="5.2" fill="${c.skin}"/>
        ${chestPal ? `<rect x="7.1" y="18.0" width="5.8" height="3.8" fill="${chestPal.main}"/><rect x="7.1" y="18.0" width="5.8" height="1.1" fill="${chestPal.hi}"/>` : ''}
        ${renderEquippedShield3d(c.shield, 0.5, 16.5)}
      </svg>`;
  }

  /* ---------------- Mô hình 3D CSS Voxel Xoay 360° (Inventory) ---------------- */

  function faceDiv(cls, val) {
    if (val && typeof val === 'object') {
      return `<div class="mc3d-face mc3d-face--${cls}" style="background:${val.bg || 'transparent'}">${val.html || ''}</div>`;
    }
    return `<div class="mc3d-face mc3d-face--${cls}" style="background:${val || '#222'}"></div>`;
  }

  function box3dHtml(cls, w, h, d, faces, transformCss = '') {
    const tr = transformCss ? `;transform:${transformCss}` : '';
    return `
      <div class="mc3d-box ${cls}" style="--w:${w}px;--h:${h}px;--d:${d}px${tr}">
        ${faceDiv('front', faces.front)}
        ${faceDiv('back', faces.back)}
        ${faceDiv('right', faces.right)}
        ${faceDiv('left', faces.left)}
        ${faceDiv('top', faces.top)}
        ${faceDiv('bottom', faces.bottom)}
      </div>`;
  }

  function solidCube(w, h, d, tx, ty, tz, front, side, top, rot = '') {
    const s = side || shadeHex(front, -22);
    const t = top || shadeHex(front, 16);
    const b = shadeHex(front, -34);
    const tr = `translate3d(${tx}px, ${ty}px, ${tz}px)${rot ? ' ' + rot : ''}`;
    return box3dHtml('mc3d-sub', w, h, d, { front, back: front, left: s, right: s, top: t, bottom: b }, tr);
  }

  const SWORD_GRID_16 = [
    '.............DDD',
    '............DHMD',
    '...........DHMHD',
    '..........DHMHD.',
    '.........DHMHD..',
    '........DHMHD...',
    '..DD...DHMHD....',
    '..DGD.DHMHD.....',
    '...DGDHMHD......',
    '....DGMHD.......',
    '....DMGD........',
    '...BWDDGD.......',
    '..BWB..DGD......',
    'DDDB....DD......',
    'DMD.............',
    'DDD.............',
  ];

  const SWORD_PALETTES = {
    iron:      { D: '#3F444D', M: '#D8DDE6', H: '#FFFFFF', G: '#7A828F', W: '#996B2F', B: '#5C3D21' },
    gold:      { D: '#78480A', M: '#FACC15', H: '#FEF08A', G: '#D97706', W: '#996B2F', B: '#5C3D21' },
    diamond:   { D: '#0D5C58', M: '#2BC0BC', H: '#67FFF2', G: '#13827C', W: '#996B2F', B: '#5C3D21' },
    netherite: { D: '#241C20', M: '#6B5A62', H: '#A18E98', G: '#C084FC', W: '#5C3D21', B: '#3B2418' },
  };

  function extrudeVoxelGrid(grid, palette, pixelSize = 3, depth = 5) {
    const rows = grid.length;
    const cols = grid[0].length;
    const size = cols * pixelSize;
    const halfD = depth / 2;
    let svgRects = '';
    let edges = '';

    for (let y = 0; y < rows; y++) {
      const row = grid[y];
      for (let x = 0; x < cols; x++) {
        const ch = row[x];
        if (ch === '.') continue;
        const col = palette[ch] || palette.D;
        svgRects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${col}"/>`;

        const px = x * pixelSize;
        const py = y * pixelSize;
        const pOver = pixelSize + 0.5;
        const dOver = depth + 0.5;
        if (y === 0 || grid[y - 1][x] === '.') {
          edges += `<div class="mc3d-vedge" style="width:${pOver}px;height:${dOver}px;left:${px - 0.25}px;top:${py - halfD - 0.25}px;background:${shadeHex(col, 10)};transform:rotateX(90deg)"></div>`;
        }
        if (y === rows - 1 || grid[y + 1][x] === '.') {
          edges += `<div class="mc3d-vedge" style="width:${pOver}px;height:${dOver}px;left:${px - 0.25}px;top:${py + pixelSize - halfD - 0.25}px;background:${shadeHex(col, -24)};transform:rotateX(-90deg)"></div>`;
        }
        if (x === 0 || row[x - 1] === '.') {
          edges += `<div class="mc3d-vedge" style="width:${dOver}px;height:${pOver}px;left:${px - halfD - 0.25}px;top:${py - 0.25}px;background:${shadeHex(col, -12)};transform:rotateY(-90deg)"></div>`;
        }
        if (x === cols - 1 || row[x + 1] === '.') {
          edges += `<div class="mc3d-vedge" style="width:${dOver}px;height:${pOver}px;left:${px + pixelSize - halfD - 0.25}px;top:${py - 0.25}px;background:${shadeHex(col, -20)};transform:rotateY(90deg)"></div>`;
        }
      }
    }

    const frontFaceSvg = `<svg viewBox="0 0 ${cols} ${rows}" shape-rendering="crispEdges">${svgRects}</svg>`;
    const backFaceSvg = `<svg viewBox="0 0 ${cols} ${rows}" shape-rendering="crispEdges"><g transform="translate(${cols},0) scale(-1,1)">${svgRects}</g></svg>`;
    return `
      <div class="mc3d-voxel-grid" style="--size:${size}px">
        <div class="mc3d-vface" style="transform:translateZ(${halfD}px)">${frontFaceSvg}</div>
        <div class="mc3d-vface" style="transform:rotateY(180deg) translateZ(${halfD}px);filter:brightness(0.85)">${backFaceSvg}</div>
        ${edges}
      </div>`;
  }

  function renderWeapon3D(weaponId) {
    if (!weaponId || weaponId === 'none') return '';
    if (weaponId === 'stick3') {
      return [
        solidCube(4, 28, 4, -5, -10, -1, '#C99C58', '#996B2F', '#E2B978', 'rotateZ(-18deg)'),
        solidCube(4, 30, 4, 0, -12, 1, '#B8874D', '#76502E', '#D6A461', 'rotateZ(0deg)'),
        solidCube(4, 28, 4, 5, -10, 3, '#C99C58', '#996B2F', '#E2B978', 'rotateZ(18deg)'),
      ].join('');
    }
    if (weaponId === 'torch') {
      return [
        solidCube(5, 24, 5, 0, -6, 0, '#76502E', '#5C3D21', '#996B2F'),
        solidCube(6, 6, 6, 0, -21, 0, '#F97316', '#EA580C', '#FEF08A'),
      ].join('');
    }
    if (weaponId === 'book') {
      return [
        solidCube(14, 18, 6, 0, -5, 0, '#55A630', '#F2E6C9', '#F2E6C9'),
        solidCube(4, 18, 7, -5, -5, 0, '#8055D9', '#5B3FA6', '#A78BFA'),
      ].join('');
    }
    if (weaponId.startsWith('pickaxe_')) {
      const p = armorMaterialFromId(weaponId) || MATERIAL_PALETTES.iron;
      return [
        solidCube(4, 32, 4, 0, -10, 0, '#76502E', '#5C3D21', '#996B2F'),
        solidCube(26, 5, 5, 0, -24, 0, p.main, p.dark, p.hi),
        solidCube(5, 7, 5, -11, -19, 0, p.dark, shadeHex(p.dark, -18), p.main),
        solidCube(5, 7, 5, 11, -19, 0, p.dark, shadeHex(p.dark, -18), p.main),
      ].join('');
    }
    if (weaponId === 'axe_netherite') {
      const p = MATERIAL_PALETTES.netherite;
      return [
        solidCube(4, 32, 4, 0, -10, 0, '#76502E', '#5C3D21', '#996B2F'),
        solidCube(12, 12, 5, 5, -21, 0, p.main, p.dark, p.hi),
        solidCube(4, 10, 4, 11, -21, 0, p.hi, p.main, '#E6C15A'),
      ].join('');
    }
    const matKey = weaponId.replace('sword_', '');
    const pal = SWORD_PALETTES[matKey] || SWORD_PALETTES.iron;
    return `<div class="mc3d-voxel-sword">${extrudeVoxelGrid(SWORD_GRID_16, pal, 3, 5)}</div>`;
  }

  function renderShield3D(shieldId) {
    const bp = BANNER_SHIELD_PALETTES[shieldId];
    if (!bp) return '';
    const frontSvg = `<svg viewBox="0 0 10 18" preserveAspectRatio="none" shape-rendering="crispEdges">${renderBannerPattern(bp, 0, 0, 10, 18)}</svg>`;
    const backSvg = `<svg viewBox="0 0 10 18" preserveAspectRatio="none" shape-rendering="crispEdges">
      <rect width="10" height="18" fill="#5C3D21"/>
      <rect x="1" y="1" width="8" height="16" fill="#6B4423"/>
      <rect x="4" y="1" width="1" height="16" fill="#4A3018"/>
      <rect x="1" y="4" width="8" height="2" fill="#7A7F87"/>
      <rect x="1" y="12" width="8" height="2" fill="#7A7F87"/>
    </svg>`;
    return (
      box3dHtml('mc3d-sub', 38, 68, 6, {
        front: { bg: bp.border, html: frontSvg },
        back: { bg: '#5C3D21', html: backSvg },
        left: '#4A3018',
        right: '#76502E',
        top: '#8A6035',
        bottom: '#3B2418',
      }) +
      solidCube(6, 16, 7, 0, 0, -5, '#4A3018', '#3B2418', '#76502E')
    );
  }

  function torsoFaceSvg(sp, isChestArmor, isBack) {
    if (isBack) {
      return `<svg viewBox="0 0 8 12" shape-rendering="crispEdges">
        <rect width="8" height="12" fill="${sp.main}"/>
        <rect x="1" y="1" width="6" height="4" fill="${sp.trim}" opacity="0.65"/>
        <rect x="0" y="9" width="8" height="2" fill="${sp.trim}"/>
        ${isChestArmor ? `<rect x="2" y="2" width="4" height="2" fill="${sp.hi}" opacity="0.7"/>` : ''}
      </svg>`;
    }
    return `<svg viewBox="0 0 8 12" shape-rendering="crispEdges">
      <rect width="8" height="12" fill="${sp.main}"/>
      <rect x="2" y="0" width="4" height="6" fill="${sp.trim}"/>
      <rect x="1" y="2" width="1" height="3" fill="${sp.hi}"/>
      <rect x="6" y="2" width="1" height="3" fill="${sp.hi}"/>
      <rect x="0" y="9" width="8" height="2" fill="${sp.trim}"/>
      <rect x="3" y="9" width="2" height="2" fill="#E6C15A"/>
    </svg>`;
  }

  function legFaceSvg(legsMain, legsTrim, bootMain, bootHi, hasLegArmor, hasBootArmor) {
    return `<svg viewBox="0 0 4 12" shape-rendering="crispEdges">
      <rect width="4" height="9" fill="${legsMain}"/>
      ${hasLegArmor ? `<rect width="4" height="2" fill="${legsTrim}"/><rect x="1" y="4" width="2" height="2" fill="${legsTrim}"/>` : ''}
      <rect y="8" width="4" height="4" fill="${bootMain}"/>
      ${hasBootArmor ? `<rect y="8" width="4" height="1" fill="${bootHi}"/>` : ''}
    </svg>`;
  }

  function armFaceSvg(sleeve, skin, hi, hasArmor) {
    return `<svg viewBox="0 0 4 12" shape-rendering="crispEdges">
      <rect width="4" height="7" fill="${sleeve}"/>
      ${hasArmor ? `<rect width="4" height="3" fill="${hi}"/><rect x="0" y="5" width="4" height="1" fill="${hi}"/>` : ''}
      <rect y="7" width="4" height="5" fill="${skin}"/>
    </svg>`;
  }

  const ARMOR_3D_PALETTES = {
    leather:   { main: '#965A38', hi: '#C28258', dark: '#5E341D', trim: '#3B2012', accent: '#E6C15A' },
    iron:      { main: '#C4C8CE', hi: '#F3F4F6', dark: '#7A7F87', trim: '#4B5563', accent: '#FFFFFF' },
    gold:      { main: '#E8BC38', hi: '#FEF08A', dark: '#9A6E11', trim: '#713F12', accent: '#FFFBEB' },
    diamond:   { main: '#2BC0BC', hi: '#7AFDF5', dark: '#127D78', trim: '#0B4A48', accent: '#E0F2FE' },
    netherite: { main: '#4A4046', hi: '#72646D', dark: '#292226', trim: '#171316', accent: '#C084FC' },
    stick3:    { main: '#332A47', hi: '#C99C58', dark: '#1E182C', trim: '#E6C15A', accent: '#E2B978' },
  };

  function armor3dPal(key) {
    return key ? (ARMOR_3D_PALETTES[key] || MATERIAL_PALETTES[key] || null) : null;
  }

  function armorClass(matKey) {
    return 'mc3d-part mc3d-armor' + ((matKey === 'diamond' || matKey === 'netherite' || matKey === 'stick3') ? ' mc3d-enchanted' : '');
  }

  function renderPantsStick3Front3D(zFront, isArmor) {
    const out = [];
    if (!isArmor) {
      out.push(armorPlateCube('mc3d-part mc3d-armor', 46, 6, 24, 0, 32, 0, '#1E182C', '#141020', '#E6C15A'));
    }
    const plaqueFront = {
      bg: '#241D38',
      html: `<svg viewBox="0 0 14 12" preserveAspectRatio="none" shape-rendering="crispEdges">
        <rect width="14" height="12" fill="#E6C15A"/>
        <rect x="1" y="1" width="12" height="10" fill="#241D38"/>
        <rect x="2" y="2" width="10" height="8" fill="#1A1429"/>
      </svg>`,
    };
    const plaqueCls = isArmor ? 'mc3d-part mc3d-armor mc3d-enchanted' : 'mc3d-part mc3d-armor';
    out.push(armorPlateCube(plaqueCls, 28, 24, 4, 0, 44, zFront + 1.5, plaqueFront, '#171324', '#E6C15A'));
    // 3 gậy gỗ Minecraft nổi khối 3D chéo trước mặt quần
    out.push(armorPlateCube('mc3d-part mc3d-armor', 4, 18, 4, -5.5, 40.5, zFront + 5.5, '#C99C58', '#8B5A2B', '#E2B978', 'rotateZ(45deg)'));
    out.push(armorPlateCube('mc3d-part mc3d-armor', 4.5, 25, 5, 0, 44, zFront + 6.5, '#E2B978', '#996B2F', '#FFF0C2', 'rotateZ(45deg)'));
    out.push(armorPlateCube('mc3d-part mc3d-armor', 4, 18, 4, 5.5, 47.5, zFront + 5.5, '#C99C58', '#8B5A2B', '#E2B978', 'rotateZ(45deg)'));
    return out.join('');
  }

  function armorCuirassSvg(pal, isBack, matKey) {
    const accent = pal.accent || pal.hi;
    if (isBack) {
      return `<svg viewBox="0 0 12 13" preserveAspectRatio="none" shape-rendering="crispEdges">
        <rect width="12" height="13" fill="${pal.dark}"/>
        <rect x="1" y="1" width="10" height="10" fill="${pal.main}"/>
        <rect x="1" y="1" width="10" height="1" fill="${pal.hi}"/>
        <rect x="5" y="1" width="2" height="10" fill="${pal.dark}"/>
        <rect x="2" y="2" width="1" height="1" fill="${accent}"/>
        <rect x="9" y="2" width="1" height="1" fill="${accent}"/>
        <rect x="0" y="10" width="12" height="3" fill="${pal.trim}"/>
        ${matKey === 'netherite' ? `<rect x="3" y="4" width="6" height="1" fill="${accent}" opacity="0.75"/>` : ''}
      </svg>`;
    }
    return `<svg viewBox="0 0 12 13" preserveAspectRatio="none" shape-rendering="crispEdges">
      <rect width="12" height="13" fill="${pal.main}"/>
      <rect x="3" y="0" width="6" height="2" fill="${pal.trim}"/>
      <rect x="0" y="0" width="12" height="1" fill="${pal.hi}"/>
      <rect x="1" y="2" width="4" height="5" fill="${pal.hi}" opacity="0.32"/>
      <rect x="7" y="2" width="4" height="5" fill="${pal.hi}" opacity="0.32"/>
      <rect x="5" y="2" width="2" height="7" fill="${pal.dark}"/>
      <rect x="1" y="6" width="10" height="1" fill="${pal.dark}"/>
      <rect x="1" y="2" width="1" height="1" fill="${accent}"/>
      <rect x="10" y="2" width="1" height="1" fill="${accent}"/>
      <rect x="2" y="8" width="8" height="1" fill="${pal.hi}" opacity="0.5"/>
      <rect x="0" y="10" width="12" height="3" fill="${pal.trim}"/>
      ${matKey === 'netherite' ? `<rect x="2" y="4" width="2" height="1" fill="${accent}"/><rect x="8" y="4" width="2" height="1" fill="${accent}"/>` : ''}
    </svg>`;
  }

  function armorPauldronSvg(pal) {
    const accent = pal.accent || pal.hi;
    return `<svg viewBox="0 0 6 6" preserveAspectRatio="none" shape-rendering="crispEdges">
      <rect width="6" height="6" fill="${pal.main}"/>
      <rect width="6" height="1" fill="${pal.hi}"/>
      <rect y="5" width="6" height="1" fill="${pal.trim}"/>
      <rect x="1" y="2" width="4" height="2" fill="${pal.dark}" opacity="0.45"/>
      <rect x="1" y="1" width="1" height="1" fill="${accent}"/>
      <rect x="4" y="1" width="1" height="1" fill="${accent}"/>
    </svg>`;
  }

  function armorHelmetFrontSvg(pal) {
    const accent = pal.accent || pal.hi;
    return `<svg viewBox="0 0 10 4" preserveAspectRatio="none" shape-rendering="crispEdges">
      <rect width="10" height="4" fill="${pal.main}"/>
      <rect width="10" height="1" fill="${pal.hi}"/>
      <rect y="3" width="10" height="1" fill="${pal.trim}"/>
      <rect x="1" y="2" width="8" height="1" fill="${pal.dark}" opacity="0.5"/>
      <rect x="4" y="1" width="2" height="1" fill="${accent}"/>
    </svg>`;
  }

  function armorGreaveSvg(pal) {
    const accent = pal.accent || pal.hi;
    return `<svg viewBox="0 0 6 9" preserveAspectRatio="none" shape-rendering="crispEdges">
      <rect width="6" height="9" fill="${pal.main}"/>
      <rect width="6" height="1" fill="${pal.hi}"/>
      <rect x="1" y="2" width="4" height="3" fill="${pal.dark}" opacity="0.3"/>
      <rect x="1" y="5" width="4" height="1" fill="${pal.hi}" opacity="0.6"/>
      <rect x="2" y="2" width="2" height="1" fill="${accent}" opacity="0.8"/>
      <rect y="8" width="6" height="1" fill="${pal.trim}"/>
    </svg>`;
  }

  function armorBootSvg(pal) {
    const accent = pal.accent || pal.hi;
    return `<svg viewBox="0 0 6 5" preserveAspectRatio="none" shape-rendering="crispEdges">
      <rect width="6" height="5" fill="${pal.main}"/>
      <rect width="6" height="1" fill="${pal.hi}"/>
      <rect x="1" y="2" width="4" height="1" fill="${accent}" opacity="0.7"/>
      <rect y="3" width="6" height="2" fill="${pal.dark}"/>
      <rect y="4" width="6" height="1" fill="${pal.trim}"/>
    </svg>`;
  }

  function armorPlateCube(cls, w, h, d, tx, ty, tz, front, side, top, rot = '') {
    const s = side || shadeHex(front, -22);
    const t = top || shadeHex(front, 16);
    const b = shadeHex(front, -34);
    const tr = `translate3d(${tx}px, ${ty}px, ${tz}px)${rot ? ' ' + rot : ''}`;
    return box3dHtml(cls, w, h, d, { front, back: front, left: s, right: s, top: t, bottom: b }, tr);
  }

  function renderArmor3D(c) {
    const parts = [];

    // 1. Mũ 3D nổi khối
    const helmKey = armorMaterialKeyFromId(c.helmet);
    const helmPal = armor3dPal(helmKey);
    if (helmPal) {
      const cls = armorClass(helmKey);
      const hFront = { bg: helmPal.main, html: armorHelmetFrontSvg(helmPal) };
      parts.push(box3dHtml(cls, 50, 18, 50, {
        front: hFront,
        back: helmPal.dark,
        left: hFront,
        right: hFront,
        top: helmPal.hi,
        bottom: helmPal.trim,
      }, 'translate3d(0, -68px, 0)'));
      parts.push(armorPlateCube(cls, 8, 12, 5, 0, -54, 24.5, helmPal.main, helmPal.dark, helmPal.hi));
      parts.push(armorPlateCube(cls, 6, 24, 26, -23, -49, 9, helmPal.main, helmPal.dark, helmPal.hi));
      parts.push(armorPlateCube(cls, 6, 24, 26, 23, -49, 9, helmPal.main, helmPal.dark, helmPal.hi));
      parts.push(armorPlateCube(cls, 50, 24, 7, 0, -49, -22.5, helmPal.dark, shadeHex(helmPal.dark, -14), helmPal.main));
      if (helmKey === 'gold' || helmKey === 'diamond' || helmKey === 'netherite') {
        parts.push(armorPlateCube(cls, 8, 5, 44, 0, -79.5, 0, helmPal.accent || helmPal.hi, helmPal.main, helmPal.hi));
      }
    } else if (c.helmet === 'crown') {
      const cls = 'mc3d-part mc3d-armor';
      parts.push(armorPlateCube(cls, 48, 8, 48, 0, -75, 0, '#E6C15A', '#B89228', '#FEF08A'));
      parts.push(armorPlateCube(cls, 8, 8, 6, -16, -82, 22, '#E6C15A', '#B89228', '#FEF08A'));
      parts.push(armorPlateCube(cls, 8, 10, 6, 0, -83, 22, '#FDE047', '#E6C15A', '#FFFBEB'));
      parts.push(armorPlateCube(cls, 8, 8, 6, 16, -82, 22, '#E6C15A', '#B89228', '#FEF08A'));
      parts.push(armorPlateCube(cls, 8, 8, 6, 0, -82, -22, '#E6C15A', '#B89228', '#FEF08A'));
      parts.push(armorPlateCube(cls, 8, 6, 4, 0, -75, 24.5, '#EF4444', '#991B1B', '#FCA5A5'));
    } else if (c.helmet === 'headband') {
      const cls = 'mc3d-part mc3d-armor';
      parts.push(armorPlateCube(cls, 48, 8, 48, 0, -65, 0, '#55A630', '#3D7A22', '#80C342'));
      parts.push(armorPlateCube(cls, 10, 10, 5, 0, -65, 24.5, '#E6C15A', '#9A6E11', '#FEF08A'));
    } else if (c.helmet === 'creeper_hood') {
      const cls = 'mc3d-part mc3d-armor';
      const cFront = { bg: '#4FA834', html: '<svg viewBox="0 0 10 4" preserveAspectRatio="none" shape-rendering="crispEdges"><rect width="10" height="4" fill="#4FA834"/><rect x="1" y="1" width="2" height="2" fill="#110C0A"/><rect x="7" y="1" width="2" height="2" fill="#110C0A"/><rect x="4" y="2" width="2" height="2" fill="#110C0A"/></svg>' };
      parts.push(box3dHtml(cls, 50, 18, 50, { front: cFront, back: '#327520', left: '#3E8E2E', right: '#3E8E2E', top: '#65C43A', bottom: '#265B1C' }, 'translate3d(0, -68px, 0)'));
      parts.push(armorPlateCube(cls, 6, 20, 48, -23, -50, 0, '#3E8E2E', '#265B1C', '#4FA834'));
      parts.push(armorPlateCube(cls, 6, 20, 48, 23, -50, 0, '#3E8E2E', '#265B1C', '#4FA834'));
    }

    // 2. Giáp ngực + Cầu vai + Bao tay 3D
    const chestKey = armorMaterialKeyFromId(c.chestplate);
    const chestPal = armor3dPal(chestKey);
    if (chestPal) {
      const cls = armorClass(chestKey);
      parts.push(box3dHtml(cls, 50, 54, 28, {
        front: { bg: chestPal.main, html: armorCuirassSvg(chestPal, false, chestKey) },
        back: { bg: chestPal.dark, html: armorCuirassSvg(chestPal, true, chestKey) },
        left: chestPal.dark,
        right: chestPal.dark,
        top: chestPal.hi,
        bottom: chestPal.trim,
      }, 'translate3d(0, -2px, 0)'));
      // Tấm giáp ngực & giáp lưng nổi khối
      parts.push(armorPlateCube(cls, 38, 22, 4, 0, -11, 15.5, { bg: chestPal.main, html: `<svg viewBox="0 0 10 6" preserveAspectRatio="none" shape-rendering="crispEdges"><rect width="10" height="6" fill="${chestPal.main}"/><rect width="10" height="1" fill="${chestPal.hi}"/><rect y="5" width="10" height="1" fill="${chestPal.dark}"/><rect x="4" y="1" width="2" height="4" fill="${chestPal.dark}" opacity="0.65"/><rect x="1" y="2" width="2" height="1" fill="${chestPal.accent}"/><rect x="7" y="2" width="2" height="1" fill="${chestPal.accent}"/></svg>` }, chestPal.dark, chestPal.hi));
      parts.push(armorPlateCube(cls, 34, 24, 4, 0, -10, -15.5, chestPal.dark, shadeHex(chestPal.dark, -14), chestPal.main));
      // Thắt lưng giáp & khóa vàng
      parts.push(armorPlateCube(cls, 52, 9, 30, 0, 22, 0, chestPal.trim, chestPal.dark, chestPal.main));
      parts.push(armorPlateCube('mc3d-part mc3d-armor', 12, 11, 4, 0, 22, 16.5, '#E6C15A', '#9A6E11', '#FEF08A'));
      // Cầu vai 3D dày (trái & phải)
      const pFace = { bg: chestPal.main, html: armorPauldronSvg(chestPal) };
      parts.push(box3dHtml(cls, 27, 24, 27, { front: pFace, back: pFace, left: pFace, right: pFace, top: chestPal.hi, bottom: chestPal.trim }, 'translate3d(-34.5px, -18px, 0)'));
      parts.push(box3dHtml(cls, 27, 24, 27, { front: pFace, back: pFace, left: pFace, right: pFace, top: chestPal.hi, bottom: chestPal.trim }, 'translate3d(34.5px, -18px, 0)'));
      parts.push(armorPlateCube(cls, 23, 4, 23, -34.5, -31.5, 0, chestPal.hi, chestPal.main, chestPal.hi));
      parts.push(armorPlateCube(cls, 23, 4, 23, 34.5, -31.5, 0, chestPal.hi, chestPal.main, chestPal.hi));
      // Bao cổ tay 3D
      parts.push(armorPlateCube(cls, 24, 10, 24, -34, 6, 0, chestPal.main, chestPal.dark, chestPal.hi));
      parts.push(armorPlateCube(cls, 24, 10, 24, 34, 6, 0, chestPal.main, chestPal.dark, chestPal.hi));
    }

    // 3. Quần giáp & giáp gối 3D
    const legsKey = armorMaterialKeyFromId(c.leggings);
    const legsPal = armor3dPal(legsKey);
    if (legsPal) {
      const cls = armorClass(legsKey);
      const gFace = { bg: legsPal.main, html: armorGreaveSvg(legsPal) };
      parts.push(armorPlateCube(cls, 49, 14, 27, 0, 34, 0, legsPal.dark, shadeHex(legsPal.dark, -14), legsPal.main));
      parts.push(box3dHtml(cls, 25, 38, 25, { front: gFace, back: gFace, left: gFace, right: gFace, top: legsPal.hi, bottom: legsPal.trim }, 'translate3d(-11px, 50px, 0)'));
      parts.push(box3dHtml(cls, 25, 38, 25, { front: gFace, back: gFace, left: gFace, right: gFace, top: legsPal.hi, bottom: legsPal.trim }, 'translate3d(11px, 50px, 0)'));
      if (legsKey === 'stick3') {
        parts.push(armorPlateCube(cls, 15, 8, 4, -11, 61, 14, legsPal.hi, legsPal.main, legsPal.accent || legsPal.hi));
        parts.push(armorPlateCube(cls, 15, 8, 4, 11, 61, 14, legsPal.hi, legsPal.main, legsPal.accent || legsPal.hi));
        parts.push(renderPantsStick3Front3D(13, true));
      } else {
        parts.push(armorPlateCube(cls, 15, 12, 4, -11, 56, 14, legsPal.hi, legsPal.main, legsPal.accent || legsPal.hi));
        parts.push(armorPlateCube(cls, 15, 12, 4, 11, 56, 14, legsPal.hi, legsPal.main, legsPal.accent || legsPal.hi));
      }
    } else if (c.pants === 'stick3') {
      parts.push(renderPantsStick3Front3D(10.5, false));
    }

    // 4. Giày giáp 3D dày
    const bootsKey = armorMaterialKeyFromId(c.boots);
    const bootsPal = armor3dPal(bootsKey);
    if (bootsPal) {
      const cls = armorClass(bootsKey);
      const bFace = { bg: bootsPal.main, html: armorBootSvg(bootsPal) };
      parts.push(box3dHtml(cls, 26, 20, 28, { front: bFace, back: bFace, left: bFace, right: bFace, top: bootsPal.hi, bottom: '#1A1715' }, 'translate3d(-11px, 78px, 1.5px)'));
      parts.push(box3dHtml(cls, 26, 20, 28, { front: bFace, back: bFace, left: bFace, right: bFace, top: bootsPal.hi, bottom: '#1A1715' }, 'translate3d(11px, 78px, 1.5px)'));
      parts.push(armorPlateCube(cls, 27, 6, 27, -11, 68, 0.5, bootsPal.hi, bootsPal.main, bootsPal.accent || bootsPal.hi));
      parts.push(armorPlateCube(cls, 27, 6, 27, 11, 68, 0.5, bootsPal.hi, bootsPal.main, bootsPal.accent || bootsPal.hi));
    }

    return parts.join('');
  }

  function headFront3dSvg(c, skipHelmet = false) {
    const inner = renderHeadParts(c, 0, 0, { skipHelmet })
      .replace(/<rect x="-1" y="-1" width="10" height="10" fill="#110C0A"\/>/, '');
    return `<svg viewBox="0 0 8 8" shape-rendering="crispEdges">${inner}</svg>`;
  }

  function capeBackSvg(capeId) {
    const map = {
      creeper: { bg: '#3E8E2E', mark: '#110C0A' },
      migrator: { bg: '#B82525', mark: '#E6C15A' },
      end: { bg: '#2B1840', mark: '#C084FC' },
      cherry: { bg: '#DB7093', mark: '#FFE4EE' },
    };
    const cp = map[capeId] || map.creeper;
    return `<svg viewBox="0 0 10 15" shape-rendering="crispEdges">
      <rect width="10" height="15" fill="${cp.bg}"/>
      <rect x="2" y="3" width="2" height="2" fill="${cp.mark}"/>
      <rect x="6" y="3" width="2" height="2" fill="${cp.mark}"/>
      <rect x="4" y="5" width="2" height="3" fill="${cp.mark}"/>
      <rect x="2" y="8" width="6" height="2" fill="${cp.mark}"/>
    </svg>`;
  }

  function renderFullBody3D(rawCfg, opts = {}) {
    const c = normalizeConfig(rawCfg);
    const rotX = Number.isFinite(Number(opts.rotX)) ? Number(opts.rotX) : -8;
    const rotY = Number.isFinite(Number(opts.rotY)) ? Number(opts.rotY) : -24;

    const baseShirt = getShirtPalette(c.shirt);
    const sp = baseShirt;
    const basePantsHex = c.pants === 'stick3' ? '#241D38' : c.pants;
    const legsMain = basePantsHex;
    const legsDark = shadeHex(basePantsHex, -20);
    const legsTrim = shadeHex(basePantsHex, 14);
    const bootMain = '#2E2926';
    const bootDark = '#1A1715';
    const bootHi = '#4A4440';
    const skinDark = shadeHex(c.skin, -16);

    const headMainCol = c.hairStyle !== 'bald' ? c.hairColor : c.skin;
    const headSideCol = c.hairStyle !== 'bald' ? shadeHex(c.hairColor, -18) : skinDark;
    const headTopCol = headMainCol;

    const pedTop = c.bg === 'nether' ? '#9B2D2D' : c.bg === 'end' ? '#DED8A2' : c.bg === 'cherry' ? '#EC8DB0' : '#55A630';
    const pedSide = c.bg === 'nether' ? '#5C1B1B' : c.bg === 'end' ? '#999265' : '#76502E';

    const hasHelmet3d = Boolean(c.helmet && c.helmet !== 'none');
    const headBox = box3dHtml('mc3d-part mc3d-head', 44, 44, 44, {
      front: { bg: c.skin, html: headFront3dSvg(c, hasHelmet3d) },
      back: headMainCol,
      left: { bg: c.skin, html: `<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><rect width="8" height="8" fill="${c.skin}"/><rect width="8" height="2" fill="${headSideCol}"/>${c.hairStyle === 'long' ? `<rect width="2" height="8" fill="${headSideCol}"/>` : ''}</svg>` },
      right: { bg: c.skin, html: `<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><rect width="8" height="8" fill="${c.skin}"/><rect width="8" height="2" fill="${headSideCol}"/>${c.hairStyle === 'long' ? `<rect x="6" width="2" height="8" fill="${headSideCol}"/>` : ''}</svg>` },
      top: headTopCol,
      bottom: skinDark,
    });

    const torsoBox = box3dHtml('mc3d-part mc3d-torso', 44, 60, 22, {
      front: { bg: sp.main, html: torsoFaceSvg(sp, false, false) },
      back: { bg: sp.main, html: torsoFaceSvg(sp, false, true) },
      left: shadeHex(sp.main, -18),
      right: shadeHex(sp.main, -18),
      top: sp.hi,
      bottom: sp.trim,
    });

    const armHtml = armFaceSvg(sp.sleeve, c.skin, sp.hi, false);
    const armSideHtml = armFaceSvg(shadeHex(sp.sleeve, -16), skinDark, sp.main, false);
    const armRBox = box3dHtml('mc3d-part mc3d-arm-r', 20, 58, 20, {
      front: { bg: sp.sleeve, html: armHtml },
      back: { bg: sp.sleeve, html: armHtml },
      left: { bg: sp.sleeve, html: armSideHtml },
      right: { bg: sp.sleeve, html: armSideHtml },
      top: sp.hi,
      bottom: skinDark,
    });
    const armLBox = box3dHtml('mc3d-part mc3d-arm-l', 20, 58, 20, {
      front: { bg: sp.sleeve, html: armHtml },
      back: { bg: sp.sleeve, html: armHtml },
      left: { bg: sp.sleeve, html: armSideHtml },
      right: { bg: sp.sleeve, html: armSideHtml },
      top: sp.hi,
      bottom: skinDark,
    });

    const legFront = legFaceSvg(legsMain, legsTrim, bootMain, bootHi, false, false);
    const legSide = legFaceSvg(legsDark, legsMain, bootDark, bootMain, false, false);
    const legRBox = box3dHtml('mc3d-part mc3d-leg-r', 21, 58, 21, {
      front: { bg: legsMain, html: legFront },
      back: { bg: legsDark, html: legSide },
      left: { bg: legsDark, html: legSide },
      right: { bg: legsDark, html: legSide },
      top: legsTrim,
      bottom: bootDark,
    });
    const legLBox = box3dHtml('mc3d-part mc3d-leg-l', 21, 58, 21, {
      front: { bg: legsMain, html: legFront },
      back: { bg: legsDark, html: legSide },
      left: { bg: legsDark, html: legSide },
      right: { bg: legsDark, html: legSide },
      top: legsTrim,
      bottom: bootDark,
    });

    const pedBox = box3dHtml('mc3d-part mc3d-pedestal', 86, 12, 54, {
      front: pedSide,
      back: shadeHex(pedSide, -16),
      left: shadeHex(pedSide, -12),
      right: shadeHex(pedSide, -12),
      top: pedTop,
      bottom: '#1A120D',
    });

    const weaponHtml = c.weapon && c.weapon !== 'none'
      ? `<div class="mc3d-weapon-rig">${renderWeapon3D(c.weapon)}</div>`
      : '';
    const shieldHtml = c.shield && c.shield !== 'none'
      ? `<div class="mc3d-shield-rig">${renderShield3D(c.shield)}</div>`
      : '';
    const capeHtml = c.cape && c.cape !== 'none'
      ? `<div class="mc3d-attach mc3d-cape">${capeBackSvg(c.cape)}</div>`
      : '';
    const armorHtml = renderArmor3D(c);

    return `
      <div class="mc3d-scene">
        <div class="mc3d-rig" style="--rx:${rotX}deg;--ry:${rotY}deg">
          ${pedBox}
          ${legRBox}
          ${legLBox}
          ${torsoBox}
          ${capeHtml}
          ${armRBox}
          ${armLBox}
          ${headBox}
          ${armorHtml}
          ${weaponHtml}
          ${shieldHtml}
        </div>
      </div>`;
  }

  FC.character = {
    DEFAULT_CONFIG,
    OPTIONS,
    ITEMS,
    HOTBAR_IDS,
    SLOT_LABELS,
    PRESETS,
    normalizeConfig,
    sanitizeEquipped,
    getConfig,
    randomConfig,
    getItem,
    getGearStats,
    mitigateDamage,
    renderSlotPlaceholder,
    renderItemIcon,
    renderAvatar,
    renderFullBody,
    renderFullBody3D,
  };
})(window.FC);
