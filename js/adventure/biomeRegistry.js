/* ==========================================================================
   adventure/biomeRegistry.js — Quản lý danh mục 66 Biomes Minecraft
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const DIMENSIONS = [
    { id: 'overworld', name: 'Overworld', nameVi: 'Thế giới Chính', expected: 55, icon: 'globe' },
    { id: 'nether', name: 'The Nether', nameVi: 'Địa Ngục', expected: 5, icon: 'flame' },
    { id: 'end', name: 'The End', nameVi: 'Vùng Kết Thúc', expected: 5, icon: 'sparkles' },
    { id: 'void', name: 'The Void', nameVi: 'Hư Không', expected: 1, icon: 'circle-dot' },
  ];

  const OVERWORLD_REGIONS = [
    { id: 'all', name: 'Tất cả', expected: 55 },
    { id: 'offshore', name: 'Offshore', nameVi: 'Biển & Đảo', expected: 10 },
    { id: 'highland', name: 'Highland', nameVi: 'Núi cao', expected: 10 },
    { id: 'woodland', name: 'Woodland', nameVi: 'Rừng rậm', expected: 13 },
    { id: 'wetland', name: 'Wetland', nameVi: 'Sông & Đầm lầy', expected: 7 },
    { id: 'flatland', name: 'Flatland', nameVi: 'Đồng bằng', expected: 4 },
    { id: 'arid', name: 'Arid-land', nameVi: 'Sa mạc & Đất khô', expected: 7 },
    { id: 'cave', name: 'Cave', nameVi: 'Hang động', expected: 4 },
  ];

  const biomes = [];
  const biomeMap = new Map();

  function register(biome) {
    if (!biome || !biome.id) return;
    const assetId = String(biome.assetId || biome.id).replace(/-/g, '_');
    biome.assetId = assetId;
    if (!biome.logoImage) biome.logoImage = `public/assets/biomes/logos/${assetId}.png`;
    if (!biome.backgroundImage) biome.backgroundImage = `public/assets/biomes/backgrounds/${assetId}.png`;
    if (biomeMap.has(biome.id)) {
      const idx = biomes.findIndex((b) => b.id === biome.id);
      if (idx !== -1) biomes[idx] = biome;
    } else {
      biomes.push(biome);
    }
    biomeMap.set(biome.id, biome);
  }

  function registerMany(list) {
    if (!Array.isArray(list)) return;
    list.forEach(register);
  }

  function getAll() {
    return [...biomes].sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  function getById(id) {
    return biomeMap.get(String(id || '').trim()) || null;
  }

  function getByOrder(order) {
    return biomes.find((b) => b.order === Number(order)) || null;
  }

  function getByDimension(dimension) {
    return getAll().filter((b) => b.dimension === dimension);
  }

  function getByRegion(region) {
    if (!region || region === 'all') return getByDimension('overworld');
    return getAll().filter((b) => b.region === region);
  }

  function getNextBiome(id) {
    const all = getAll();
    const idx = all.findIndex((b) => b.id === id);
    if (idx === -1 || idx + 1 >= all.length) return null;
    return all[idx + 1];
  }

  FC.biomes = {
    DIMENSIONS,
    OVERWORLD_REGIONS,
    register,
    registerMany,
    getAll,
    getById,
    getByOrder,
    getByDimension,
    getByRegion,
    getNextBiome,
  };
})(window.FC);
