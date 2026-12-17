/* ==========================================================================
   achievementsData.js — 100 Thành tựu Minecraft (8 nhóm, tự theo dõi + nhận thưởng)
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const CATEGORIES = [
    { id: 'vocab', name: 'Từ vựng & Ghi nhớ', icon: 'book-open' },
    { id: 'streak', name: 'Chuỗi ngày & Kiên trì', icon: 'flame' },
    { id: 'quiz', name: 'Quiz & Luyện tập', icon: 'target' },
    { id: 'adventure', name: 'Phiêu lưu 66 Biomes', icon: 'compass' },
    { id: 'loot', name: 'Rương & Sưu tầm', icon: 'package' },
    { id: 'rank', name: 'Rank Quặng', icon: 'gem' },
    { id: 'npc', name: 'Nhiệm vụ NPC', icon: 'scroll' },
    { id: 'studio', name: 'Sáng tạo & Nhân vật', icon: 'pen-tool' },
  ];

  // [id, category, metric, target, title, desc, icon, tone, xp, chest?, shards?, extra?]
  const RAW = [
    // ---- Từ vựng & Ghi nhớ (15)
    ['rev-1', 'vocab', 'reviews', 1, 'Bước chân đầu tiên', 'Hoàn thành lượt ôn Flashcard đầu tiên.', 'sparkles', 'blue', 20],
    ['rev-50', 'vocab', 'reviews', 50, 'Người chăm chỉ', 'Đạt 50 lượt ôn tập Flashcard.', 'book-open', 'blue', 50],
    ['rev-250', 'vocab', 'reviews', 250, 'Mọt sách của làng', 'Đạt 250 lượt ôn tập Flashcard.', 'library', 'blue', 120, 'stone'],
    ['rev-1000', 'vocab', 'reviews', 1000, 'Thủ thư tập sự', 'Đạt 1.000 lượt ôn tập Flashcard.', 'library', 'purple', 300, 'iron'],
    ['rev-5000', 'vocab', 'reviews', 5000, 'Đại học giả Ender', 'Đạt 5.000 lượt ôn tập Flashcard.', 'graduation-cap', 'yellow', 800, 'diamond'],
    ['mas-1', 'vocab', 'mastered', 1, 'Từ đầu tiên vào kho', 'Thuộc 1 từ vựng.', 'check', 'green', 20],
    ['mas-10', 'vocab', 'mastered', 10, 'Người sưu tầm từ vựng', 'Thuộc 10 từ vựng.', 'book-open', 'green', 60],
    ['mas-30', 'vocab', 'mastered', 30, 'Kho từ vựng vững chắc', 'Thuộc 30 từ vựng.', 'award', 'green', 120, 'wood'],
    ['mas-100', 'vocab', 'mastered', 100, 'Bậc thầy ngôn từ', 'Thuộc 100 từ vựng.', 'crown', 'purple', 250, 'iron'],
    ['mas-250', 'vocab', 'mastered', 250, 'Rương chữ đầy ắp', 'Thuộc 250 từ vựng.', 'package', 'purple', 400, 'gold'],
    ['mas-500', 'vocab', 'mastered', 500, 'Từ điển biết đi', 'Thuộc 500 từ vựng.', 'brain', 'yellow', 600, 'emerald'],
    ['mas-1000', 'vocab', 'mastered', 1000, 'Huyền thoại từ vựng', 'Thuộc 1.000 từ vựng.', 'gem', 'yellow', 1000, 'netherite'],
    ['deck-1', 'vocab', 'completedDecks', 1, 'Chinh phục trọn bộ', 'Thuộc 100% thẻ trong 1 bộ từ vựng.', 'trophy', 'green', 150, 'iron'],
    ['deck-3', 'vocab', 'completedDecks', 3, 'Bộ ba hoàn hảo', 'Thuộc 100% thẻ trong 3 bộ từ vựng.', 'trophy', 'purple', 300, 'gold'],
    ['deck-10', 'vocab', 'completedDecks', 10, 'Thư viện Woodland', 'Thuộc 100% thẻ trong 10 bộ từ vựng.', 'castle', 'yellow', 700, 'diamond'],

    // ---- Chuỗi ngày & Kiên trì (12)
    ['stk-3', 'streak', 'bestStreak', 3, 'Ngọn lửa bền bỉ', 'Đạt chuỗi học 3 ngày liên tiếp.', 'flame', 'orange', 60],
    ['stk-7', 'streak', 'bestStreak', 7, 'Chiến binh tuần lễ', 'Đạt chuỗi học 7 ngày liên tiếp.', 'zap', 'orange', 150, 'stone'],
    ['stk-14', 'streak', 'bestStreak', 14, 'Hai tuần không tắt lửa', 'Đạt chuỗi học 14 ngày liên tiếp.', 'flame', 'orange', 250, 'iron'],
    ['stk-21', 'streak', 'bestStreak', 21, 'Thói quen sắt đá', 'Đạt chuỗi học 21 ngày liên tiếp.', 'shield', 'yellow', 350, 'iron'],
    ['stk-30', 'streak', 'bestStreak', 30, 'Lò nung không nghỉ', 'Đạt chuỗi học 30 ngày liên tiếp.', 'flame', 'yellow', 500, 'gold'],
    ['stk-60', 'streak', 'bestStreak', 60, 'Ngọn đuốc vĩnh cửu', 'Đạt chuỗi học 60 ngày liên tiếp.', 'sun', 'purple', 800, 'emerald'],
    ['stk-100', 'streak', 'bestStreak', 100, 'Trái tim Nether bất diệt', 'Đạt chuỗi học 100 ngày liên tiếp.', 'heart', 'yellow', 1500, 'netherite'],
    ['day-5', 'streak', 'studyDays', 5, 'Năm ngày khai hoang', 'Có hoạt động học trong 5 ngày khác nhau.', 'calendar', 'blue', 50],
    ['day-15', 'streak', 'studyDays', 15, 'Nửa tháng chăm chỉ', 'Có hoạt động học trong 15 ngày khác nhau.', 'calendar', 'blue', 120, 'wood'],
    ['day-30', 'streak', 'studyDays', 30, 'Một tháng ở làng', 'Có hoạt động học trong 30 ngày khác nhau.', 'calendar-check', 'green', 250, 'iron'],
    ['day-60', 'streak', 'studyDays', 60, 'Cư dân lâu năm', 'Có hoạt động học trong 60 ngày khác nhau.', 'calendar-check', 'purple', 500, 'gold'],
    ['goal-1', 'streak', 'goalDays', 1, 'Hoàn thành mục tiêu ngày', 'Đạt đủ mục tiêu số lượt học trong 1 ngày.', 'target', 'green', 60],

    // ---- Quiz & Luyện tập (12)
    ['quiz-1', 'quiz', 'quizzes', 1, 'Thử thách đầu tiên', 'Hoàn thành 1 bài Quiz.', 'target', 'blue', 30],
    ['quiz-5', 'quiz', 'quizzes', 5, 'Học viên pháp sư', 'Hoàn thành 5 bài Quiz.', 'wand-sparkles', 'blue', 70],
    ['quiz-10', 'quiz', 'quizzes', 10, 'Phù thủy tập sự', 'Hoàn thành 10 bài Quiz.', 'wand-sparkles', 'purple', 120, 'stone'],
    ['quiz-25', 'quiz', 'quizzes', 25, 'Pháp sư bàn phép', 'Hoàn thành 25 bài Quiz.', 'sparkles', 'purple', 250, 'iron'],
    ['quiz-50', 'quiz', 'quizzes', 50, 'Đại pháp sư', 'Hoàn thành 50 bài Quiz.', 'sparkles', 'yellow', 450, 'gold'],
    ['quiz-100', 'quiz', 'quizzes', 100, 'Bậc thầy Enchanting', 'Hoàn thành 100 bài Quiz.', 'crown', 'yellow', 800, 'diamond'],
    ['perfect-1', 'quiz', 'perfectQuizzes', 1, 'Điểm tuyệt đối', 'Đạt 100% một bài Quiz.', 'star', 'green', 80],
    ['perfect-5', 'quiz', 'perfectQuizzes', 5, 'Không một vết xước', 'Đạt 100% trong 5 bài Quiz.', 'star', 'green', 200, 'iron'],
    ['perfect-10', 'quiz', 'perfectQuizzes', 10, 'Mắt Ender tinh tường', 'Đạt 100% trong 10 bài Quiz.', 'eye', 'purple', 350, 'gold'],
    ['perfect-25', 'quiz', 'perfectQuizzes', 25, 'Thần đồng Quiz', 'Đạt 100% trong 25 bài Quiz.', 'medal', 'yellow', 700, 'emerald'],
    ['session-1', 'quiz', 'studySessions', 1, 'Phiên học đầu tiên', 'Hoàn thành trọn 1 phiên học Flashcard.', 'layers', 'blue', 30],
    ['session-25', 'quiz', 'studySessions', 25, 'Kỷ luật thép', 'Hoàn thành trọn 25 phiên học Flashcard.', 'dumbbell', 'orange', 300, 'iron'],

    // ---- Phiêu lưu 66 Biomes (16)
    ['stage-1', 'adventure', 'stages', 1, 'Bước ra thế giới', 'Vượt qua 1 màn Phiêu lưu.', 'footprints', 'green', 30],
    ['stage-10', 'adventure', 'stages', 10, 'Nhà thám hiểm', 'Vượt qua 10 màn Phiêu lưu khác nhau.', 'compass', 'green', 100, 'wood'],
    ['stage-30', 'adventure', 'stages', 30, 'Người vẽ bản đồ', 'Vượt qua 30 màn Phiêu lưu khác nhau.', 'map', 'blue', 200, 'iron'],
    ['stage-100', 'adventure', 'stages', 100, 'Lữ khách trăm màn', 'Vượt qua 100 màn Phiêu lưu khác nhau.', 'map', 'purple', 450, 'gold'],
    ['stage-200', 'adventure', 'stages', 200, 'Kẻ lang thang bất tận', 'Vượt qua 200 màn Phiêu lưu khác nhau.', 'globe', 'purple', 700, 'emerald'],
    ['stage-330', 'adventure', 'stages', 330, 'Chinh phục 330 màn', 'Vượt qua toàn bộ 330 màn Phiêu lưu.', 'globe', 'yellow', 1500, 'netherite'],
    ['boss-1', 'adventure', 'bosses', 1, 'Hạ gục Boss đầu tiên', 'Đánh bại 1 Boss Biome (Màn 5).', 'swords', 'orange', 100, 'iron'],
    ['boss-10', 'adventure', 'bosses', 10, 'Thợ săn Boss', 'Đánh bại 10 Boss Biome.', 'swords', 'orange', 300, 'gold'],
    ['boss-33', 'adventure', 'bosses', 33, 'Nửa thế giới quỳ gối', 'Đánh bại 33 Boss Biome.', 'skull', 'purple', 700, 'diamond'],
    ['boss-66', 'adventure', 'bosses', 66, 'Chúa tể 66 Biomes', 'Đánh bại toàn bộ 66 Boss Biome.', 'crown', 'yellow', 2000, 'netherite'],
    ['stars-100', 'adventure', 'stars', 100, 'Trăm ngôi sao', 'Thu thập 100★ trong Phiêu lưu.', 'star', 'yellow', 250, 'iron'],
    ['stars-990', 'adventure', 'stars', 990, 'Bầu trời đầy sao', 'Thu thập trọn 990★ của 330 màn.', 'sparkles', 'yellow', 2000, 'netherite'],
    ['region-offshore', 'adventure', 'region:offshore', 10, 'Chúa tể đại dương', 'Hạ toàn bộ Boss vùng Offshore.', 'waves', 'blue', 500, 'emerald'],
    ['region-cave', 'adventure', 'region:cave', 4, 'Thợ mỏ hang sâu', 'Hạ toàn bộ Boss vùng Hang động.', 'pickaxe', 'blue', 500, 'diamond'],
    ['region-nether', 'adventure', 'region:nether', 5, 'Kẻ chinh phục Nether', 'Hạ toàn bộ Boss của The Nether.', 'flame', 'orange', 700, 'diamond'],
    ['region-end', 'adventure', 'region:end', 5, 'Kẻ diệt Rồng', 'Hạ toàn bộ Boss của The End.', 'castle', 'purple', 1000, 'netherite'],

    // ---- Rương & Sưu tầm (15)
    ['chest-1', 'loot', 'chestsOpened', 1, 'Mở rương đầu tiên', 'Mở 1 rương phần thưởng.', 'package-open', 'green', 30, null, 0, { chestIcon: 'wood' }],
    ['chest-5', 'loot', 'chestsOpened', 5, 'Tay mở rương', 'Mở 5 rương phần thưởng.', 'package-open', 'green', 60, null, 10, { chestIcon: 'stone' }],
    ['chest-15', 'loot', 'chestsOpened', 15, 'Thợ săn kho báu', 'Mở 15 rương phần thưởng.', 'package-open', 'blue', 150, null, 20, { chestIcon: 'iron' }],
    ['chest-50', 'loot', 'chestsOpened', 50, 'Kho báu chất đống', 'Mở 50 rương phần thưởng.', 'package-open', 'purple', 400, 'gold', 0, { chestIcon: 'gold' }],
    ['chest-100', 'loot', 'chestsOpened', 100, 'Vua rương báu', 'Mở 100 rương phần thưởng.', 'package-open', 'yellow', 800, 'diamond', 0, { chestIcon: 'diamond' }],
    ['shards-100', 'loot', 'maxShards', 100, 'Túi Mảnh Quặng', 'Tích lũy cùng lúc 100 Mảnh Quặng.', 'coins', 'yellow', 100],
    ['craft-1', 'loot', 'chestsCrafted', 1, 'Lò rèn đầu tiên', 'Chế tạo 1 rương bằng Mảnh Quặng.', 'hammer', 'orange', 100, null, 0, { chestIcon: 'emerald' }],
    ['item-1', 'loot', 'itemsOwned', 1, 'Món đồ đầu tiên', 'Sở hữu 1 món trang bị.', 'shirt', 'green', 30],
    ['item-5', 'loot', 'itemsOwned', 5, 'Tủ đồ khởi đầu', 'Sở hữu 5 món trang bị.', 'shirt', 'green', 80],
    ['item-10', 'loot', 'itemsOwned', 10, 'Nhà sưu tầm', 'Sở hữu 10 món trang bị.', 'shirt', 'blue', 160, 'iron'],
    ['item-20', 'loot', 'itemsOwned', 20, 'Kho vũ khí làng', 'Sở hữu 20 món trang bị.', 'sword', 'purple', 350, 'gold'],
    ['item-all', 'loot', 'itemsOwned', 41, 'Bộ sưu tập trọn vẹn', 'Sở hữu toàn bộ trang bị trong game.', 'crown', 'yellow', 1500, 'netherite', 0, { dynamicTarget: 'itemsTotal' }],
    ['rare-1', 'loot', 'rareItems', 1, 'Ánh xanh hiếm có', 'Sở hữu 1 trang bị bậc Hiếm trở lên.', 'gem', 'blue', 80],
    ['epic-1', 'loot', 'epicItems', 1, 'Sắc tím Sử thi', 'Sở hữu 1 trang bị bậc Sử thi trở lên.', 'gem', 'purple', 200],
    ['legend-1', 'loot', 'legendaryItems', 1, 'Huyền thoại trong tay', 'Sở hữu 1 trang bị bậc Huyền thoại.', 'gem', 'yellow', 400],

    // ---- Rank Quặng (12)
    ['rank-wood', 'rank', 'rankIndex', 1, 'Rank Gỗ', 'Đạt Rank Gỗ (1.000 XP).', 'medal', 'orange', 20, null, 0, { ore: 'wood' }],
    ['rank-stone', 'rank', 'rankIndex', 2, 'Rank Đá', 'Đạt Rank Đá (3.500 XP).', 'medal', 'blue', 30, null, 0, { ore: 'stone' }],
    ['rank-coal', 'rank', 'rankIndex', 3, 'Rank Than Đá', 'Đạt Rank Than Đá (8.000 XP).', 'medal', 'blue', 40, 'wood', 0, { ore: 'coal' }],
    ['rank-copper', 'rank', 'rankIndex', 4, 'Rank Đồng', 'Đạt Rank Đồng (18.000 XP).', 'medal', 'orange', 60, 'stone', 0, { ore: 'copper' }],
    ['rank-iron', 'rank', 'rankIndex', 5, 'Rank Sắt', 'Đạt Rank Sắt (35.000 XP).', 'medal', 'blue', 80, 'iron', 0, { ore: 'iron' }],
    ['rank-lapis', 'rank', 'rankIndex', 6, 'Rank Lưu Ly', 'Đạt Rank Lưu Ly (65.000 XP).', 'medal', 'blue', 100, 'iron', 0, { ore: 'lapis' }],
    ['rank-redstone', 'rank', 'rankIndex', 7, 'Rank Đá Đỏ', 'Đạt Rank Đá Đỏ (120.000 XP).', 'medal', 'orange', 120, 'gold', 0, { ore: 'redstone' }],
    ['rank-gold', 'rank', 'rankIndex', 8, 'Rank Vàng', 'Đạt Rank Vàng (220.000 XP).', 'medal', 'yellow', 150, 'gold', 0, { ore: 'gold' }],
    ['rank-emerald', 'rank', 'rankIndex', 9, 'Rank Ngọc Lục Bảo', 'Đạt Rank Ngọc Lục Bảo (400.000 XP).', 'medal', 'green', 200, 'emerald', 0, { ore: 'emerald' }],
    ['rank-diamond', 'rank', 'rankIndex', 10, 'Rank Kim Cương', 'Đạt Rank Kim Cương (680.000 XP).', 'medal', 'blue', 250, 'diamond', 0, { ore: 'diamond' }],
    ['rank-netherite', 'rank', 'rankIndex', 11, 'Rank Netherite', 'Đạt Rank Netherite tối thượng (1.000.000 XP).', 'medal', 'purple', 300, 'netherite', 0, { ore: 'netherite' }],
    ['armor-20', 'rank', 'armorPoints', 20, 'Chiến binh bọc thép', 'Đạt 20 điểm giáp trên nhân vật.', 'shield', 'blue', 300, 'diamond'],

    // ---- Nhiệm vụ NPC (10)
    ['npc-accept', 'npc', 'questsAccepted', 1, 'Lời chào dân làng', 'Nhận nhiệm vụ NPC đầu tiên.', 'message-circle', 'green', 20],
    ['npc-1', 'npc', 'questsClaimed', 1, 'Người giúp việc làng', 'Hoàn thành 1 nhiệm vụ NPC.', 'scroll', 'green', 40],
    ['npc-5', 'npc', 'questsClaimed', 5, 'Bạn của dân làng', 'Hoàn thành 5 nhiệm vụ NPC.', 'scroll', 'blue', 100, 'stone'],
    ['npc-10', 'npc', 'questsClaimed', 10, 'Anh hùng của làng', 'Hoàn thành 10 nhiệm vụ NPC.', 'scroll', 'blue', 200, 'iron'],
    ['npc-25', 'npc', 'questsClaimed', 25, 'Hero of the Village', 'Hoàn thành 25 nhiệm vụ NPC.', 'flag', 'purple', 450, 'gold'],
    ['npc-50', 'npc', 'questsClaimed', 50, 'Huyền thoại thôn làng', 'Hoàn thành 50 nhiệm vụ NPC.', 'crown', 'yellow', 900, 'diamond'],
    ['npc-daily-10', 'npc', 'dailyClaimed', 10, 'Khách quen mỗi ngày', 'Hoàn thành 10 nhiệm vụ hằng ngày.', 'calendar-check', 'green', 200, 'iron'],
    ['npc-all5', 'npc', 'npcsDone', 5, 'Kết thân cả làng', 'Hoàn thành nhiệm vụ của cả 5 NPC.', 'users', 'purple', 300, 'gold'],
    ['npc-sweep-1', 'npc', 'dailySweeps', 1, 'Một ngày trọn vẹn', 'Trả đủ 5 nhiệm vụ hằng ngày trong 1 ngày.', 'list-checks', 'orange', 200, 'iron'],
    ['npc-sweep-7', 'npc', 'dailySweeps', 7, 'Tuần lễ hoàn hảo', 'Trả đủ 5 nhiệm vụ hằng ngày trong 7 ngày.', 'list-checks', 'yellow', 700, 'emerald'],

    // ---- Sáng tạo & Nhân vật (8)
    ['deck-new', 'studio', 'decksCreated', 1, 'Kiến trúc sư tri thức', 'Tự tạo 1 bộ thẻ mới.', 'layers', 'purple', 40],
    ['card-1', 'studio', 'cardsCreated', 1, 'Viên gạch đầu tiên', 'Tự thêm 1 thẻ từ vựng.', 'plus-square', 'green', 20],
    ['card-10', 'studio', 'cardsCreated', 10, 'Thợ xây từ vựng', 'Tự thêm 10 thẻ từ vựng.', 'plus-square', 'blue', 80],
    ['card-100', 'studio', 'cardsCreated', 100, 'Kỹ sư Redstone ngôn ngữ', 'Tự thêm 100 thẻ từ vựng.', 'pen-tool', 'yellow', 400, 'gold'],
    ['speak-50', 'studio', 'speak', 50, 'Đôi tai Allay', 'Nghe phát âm 50 lần.', 'volume-2', 'blue', 100],
    ['char-save', 'studio', 'characterSaved', 1, 'Diện mạo mới', 'Lưu nhân vật Minecraft của bạn.', 'user-round-cog', 'green', 30],
    ['char-full', 'studio', 'equippedCount', 6, 'Trang bị tận răng', 'Trang bị đủ cả 6 ô: mũ, giáp, quần, giày, vũ khí, khiên.', 'shield-check', 'purple', 250, 'iron'],
    ['char-banner', 'studio', 'bannerShield', 1, 'Khiên mang Banner', 'Cầm một Khiên Banner trên tay.', 'flag', 'orange', 100],
  ];

  const DEFS = RAW.map(([id, category, metric, target, title, desc, icon, tone, xp, chest = null, shards = 0, extra = {}]) => ({
    id, category, metric, target, title, desc, icon, tone, xp, chest, shards, ...extra,
  }));

  function evaluateAll() {
    const Qs = FC.quests;
    const snap = Qs.snapshot();
    const claimedMap = Qs.getState().achClaimed;
    return DEFS.map((d) => {
      let target = d.target;
      if (d.dynamicTarget) target = Math.max(1, Number(snap[d.dynamicTarget]) || d.target);
      if (d.metric.startsWith('region:')) target = Math.max(1, snap.regions?.[d.metric.slice(7)]?.total || d.target);
      const raw = Qs.metricValue(snap, d.metric);
      const claimed = !!claimedMap[d.id];
      const current = claimed ? target : Math.min(raw, target);
      const unlocked = claimed || raw >= target;
      const percent = Math.min(100, Math.round((current / target) * 100));
      return { ...d, target, current, unlocked, claimed, claimable: unlocked && !claimed, percent };
    });
  }

  function getAll() {
    if (!FC.quests || !FC.store) return [];
    try { return evaluateAll(); } catch (e) { console.warn('[achievements]', e); return []; }
  }

  function claim(id) {
    const item = getAll().find((a) => a.id === id);
    if (!item) return { ok: false, error: 'Thành tựu không tồn tại.' };
    if (!item.claimable) return { ok: false, error: item.claimed ? 'Bạn đã nhận thưởng rồi.' : 'Thành tựu chưa mở khóa.' };
    const st = FC.quests.getState();
    st.achClaimed[id] = Date.now();
    FC.quests.track('achievementClaimed', 1, { persist: false });
    const gained = FC.quests.grantReward({ xp: item.xp, chest: item.chest, shards: item.shards }, `Thành tựu: ${item.title}`);
    return { ok: true, item, gained };
  }

  function claimAll() {
    const ready = getAll().filter((a) => a.claimable);
    if (!ready.length) return { ok: false, count: 0 };
    const st = FC.quests.getState();
    let xp = 0;
    let shards = 0;
    const chests = [];
    ready.forEach((a) => {
      st.achClaimed[a.id] = Date.now();
      xp += a.xp;
      shards += a.shards || 0;
      if (a.chest) chests.push(a.chest);
    });
    FC.quests.track('achievementClaimed', ready.length, { persist: false });
    chests.forEach((c) => FC.rewards?.grantChest?.(c, 1, 'Nhận thưởng thành tựu'));
    FC.quests.grantReward({ xp, shards }, 'Nhận thưởng thành tựu');
    return { ok: true, count: ready.length, xp, shards, chests };
  }

  const claimableCount = () => getAll().filter((a) => a.claimable).length;

  FC.achievements = { CATEGORIES, DEFS, getAll, claim, claimAll, claimableCount };
})(window.FC);
