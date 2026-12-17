/* ==========================================================================
   achievementsData.js â€” 100 ThÃ nh tá»±u Minecraft (8 nhÃ³m, tá»± theo dÃµi + nháº­n thÆ°á»Ÿng)
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const CATEGORIES = [
    { id: 'vocab', name: 'Tá»« vá»±ng & Ghi nhá»›', icon: 'book-open' },
    { id: 'streak', name: 'Chuá»—i ngÃ y & KiÃªn trÃ¬', icon: 'flame' },
    { id: 'quiz', name: 'Quiz & Luyá»‡n táº­p', icon: 'target' },
    { id: 'adventure', name: 'PhiÃªu lÆ°u 66 Biomes', icon: 'compass' },
    { id: 'loot', name: 'RÆ°Æ¡ng & SÆ°u táº§m', icon: 'package' },
    { id: 'rank', name: 'Rank Quáº·ng', icon: 'gem' },
    { id: 'npc', name: 'Nhiá»‡m vá»¥ NPC', icon: 'scroll' },
    { id: 'studio', name: 'SÃ¡ng táº¡o & NhÃ¢n váº­t', icon: 'pen-tool' },
  ];

  // [id, category, metric, target, title, desc, icon, tone, xp, chest?, shards?, extra?]
  const RAW = [
    // ---- Tá»« vá»±ng & Ghi nhá»› (15)
    ['rev-1', 'vocab', 'reviews', 1, 'BÆ°á»›c chÃ¢n Ä‘áº§u tiÃªn', 'HoÃ n thÃ nh lÆ°á»£t Ã´n Flashcard Ä‘áº§u tiÃªn.', 'sparkles', 'blue', 20],
    ['rev-50', 'vocab', 'reviews', 50, 'NgÆ°á»i chÄƒm chá»‰', 'Äáº¡t 50 lÆ°á»£t Ã´n táº­p Flashcard.', 'book-open', 'blue', 50],
    ['rev-250', 'vocab', 'reviews', 250, 'Má»t sÃ¡ch cá»§a lÃ ng', 'Äáº¡t 250 lÆ°á»£t Ã´n táº­p Flashcard.', 'library', 'blue', 120, 'stone'],
    ['rev-1000', 'vocab', 'reviews', 1000, 'Thá»§ thÆ° táº­p sá»±', 'Äáº¡t 1.000 lÆ°á»£t Ã´n táº­p Flashcard.', 'library', 'purple', 300, 'iron'],
    ['rev-5000', 'vocab', 'reviews', 5000, 'Äáº¡i há»c giáº£ Ender', 'Äáº¡t 5.000 lÆ°á»£t Ã´n táº­p Flashcard.', 'graduation-cap', 'yellow', 800, 'diamond'],
    ['mas-1', 'vocab', 'mastered', 1, 'Tá»« Ä‘áº§u tiÃªn vÃ o kho', 'Thuá»™c 1 tá»« vá»±ng.', 'check', 'green', 20],
    ['mas-10', 'vocab', 'mastered', 10, 'NgÆ°á»i sÆ°u táº§m tá»« vá»±ng', 'Thuá»™c 10 tá»« vá»±ng.', 'book-open', 'green', 60],
    ['mas-30', 'vocab', 'mastered', 30, 'Kho tá»« vá»±ng vá»¯ng cháº¯c', 'Thuá»™c 30 tá»« vá»±ng.', 'award', 'green', 120, 'wood'],
    ['mas-100', 'vocab', 'mastered', 100, 'Báº­c tháº§y ngÃ´n tá»«', 'Thuá»™c 100 tá»« vá»±ng.', 'crown', 'purple', 250, 'iron'],
    ['mas-250', 'vocab', 'mastered', 250, 'RÆ°Æ¡ng chá»¯ Ä‘áº§y áº¯p', 'Thuá»™c 250 tá»« vá»±ng.', 'package', 'purple', 400, 'gold'],
    ['mas-500', 'vocab', 'mastered', 500, 'Tá»« Ä‘iá»ƒn biáº¿t Ä‘i', 'Thuá»™c 500 tá»« vá»±ng.', 'brain', 'yellow', 600, 'emerald'],
    ['mas-1000', 'vocab', 'mastered', 1000, 'Huyá»n thoáº¡i tá»« vá»±ng', 'Thuá»™c 1.000 tá»« vá»±ng.', 'gem', 'yellow', 1000, 'netherite'],
    ['deck-1', 'vocab', 'completedDecks', 1, 'Chinh phá»¥c trá»n bá»™', 'Thuá»™c 100% tháº» trong 1 bá»™ tá»« vá»±ng.', 'trophy', 'green', 150, 'iron'],
    ['deck-3', 'vocab', 'completedDecks', 3, 'Bá»™ ba hoÃ n háº£o', 'Thuá»™c 100% tháº» trong 3 bá»™ tá»« vá»±ng.', 'trophy', 'purple', 300, 'gold'],
    ['deck-10', 'vocab', 'completedDecks', 10, 'ThÆ° viá»‡n Woodland', 'Thuá»™c 100% tháº» trong 10 bá»™ tá»« vá»±ng.', 'castle', 'yellow', 700, 'diamond'],

    // ---- Chuá»—i ngÃ y & KiÃªn trÃ¬ (12)
    ['stk-3', 'streak', 'bestStreak', 3, 'Ngá»n lá»­a bá»n bá»‰', 'Äáº¡t chuá»—i há»c 3 ngÃ y liÃªn tiáº¿p.', 'flame', 'orange', 60],
    ['stk-7', 'streak', 'bestStreak', 7, 'Chiáº¿n binh tuáº§n lá»…', 'Äáº¡t chuá»—i há»c 7 ngÃ y liÃªn tiáº¿p.', 'zap', 'orange', 150, 'stone'],
    ['stk-14', 'streak', 'bestStreak', 14, 'Hai tuáº§n khÃ´ng táº¯t lá»­a', 'Äáº¡t chuá»—i há»c 14 ngÃ y liÃªn tiáº¿p.', 'flame', 'orange', 250, 'iron'],
    ['stk-21', 'streak', 'bestStreak', 21, 'ThÃ³i quen sáº¯t Ä‘Ã¡', 'Äáº¡t chuá»—i há»c 21 ngÃ y liÃªn tiáº¿p.', 'shield', 'yellow', 350, 'iron'],
    ['stk-30', 'streak', 'bestStreak', 30, 'LÃ² nung khÃ´ng nghá»‰', 'Äáº¡t chuá»—i há»c 30 ngÃ y liÃªn tiáº¿p.', 'flame', 'yellow', 500, 'gold'],
    ['stk-60', 'streak', 'bestStreak', 60, 'Ngá»n Ä‘uá»‘c vÄ©nh cá»­u', 'Äáº¡t chuá»—i há»c 60 ngÃ y liÃªn tiáº¿p.', 'sun', 'purple', 800, 'emerald'],
    ['stk-100', 'streak', 'bestStreak', 100, 'TrÃ¡i tim Nether báº¥t diá»‡t', 'Äáº¡t chuá»—i há»c 100 ngÃ y liÃªn tiáº¿p.', 'heart', 'yellow', 1500, 'netherite'],
    ['day-5', 'streak', 'studyDays', 5, 'NÄƒm ngÃ y khai hoang', 'CÃ³ hoáº¡t Ä‘á»™ng há»c trong 5 ngÃ y khÃ¡c nhau.', 'calendar', 'blue', 50],
    ['day-15', 'streak', 'studyDays', 15, 'Ná»­a thÃ¡ng chÄƒm chá»‰', 'CÃ³ hoáº¡t Ä‘á»™ng há»c trong 15 ngÃ y khÃ¡c nhau.', 'calendar', 'blue', 120, 'wood'],
    ['day-30', 'streak', 'studyDays', 30, 'Má»™t thÃ¡ng á»Ÿ lÃ ng', 'CÃ³ hoáº¡t Ä‘á»™ng há»c trong 30 ngÃ y khÃ¡c nhau.', 'calendar-check', 'green', 250, 'iron'],
    ['day-60', 'streak', 'studyDays', 60, 'CÆ° dÃ¢n lÃ¢u nÄƒm', 'CÃ³ hoáº¡t Ä‘á»™ng há»c trong 60 ngÃ y khÃ¡c nhau.', 'calendar-check', 'purple', 500, 'gold'],
    ['goal-1', 'streak', 'goalDays', 1, 'HoÃ n thÃ nh má»¥c tiÃªu ngÃ y', 'Äáº¡t Ä‘á»§ má»¥c tiÃªu sá»‘ lÆ°á»£t há»c trong 1 ngÃ y.', 'target', 'green', 60],

    // ---- Quiz & Luyá»‡n táº­p (12)
    ['quiz-1', 'quiz', 'quizzes', 1, 'Thá»­ thÃ¡ch Ä‘áº§u tiÃªn', 'HoÃ n thÃ nh 1 bÃ i Quiz.', 'target', 'blue', 30],
    ['quiz-5', 'quiz', 'quizzes', 5, 'Há»c viÃªn phÃ¡p sÆ°', 'HoÃ n thÃ nh 5 bÃ i Quiz.', 'wand-sparkles', 'blue', 70],
    ['quiz-10', 'quiz', 'quizzes', 10, 'PhÃ¹ thá»§y táº­p sá»±', 'HoÃ n thÃ nh 10 bÃ i Quiz.', 'wand-sparkles', 'purple', 120, 'stone'],
    ['quiz-25', 'quiz', 'quizzes', 25, 'PhÃ¡p sÆ° bÃ n phÃ©p', 'HoÃ n thÃ nh 25 bÃ i Quiz.', 'sparkles', 'purple', 250, 'iron'],
    ['quiz-50', 'quiz', 'quizzes', 50, 'Äáº¡i phÃ¡p sÆ°', 'HoÃ n thÃ nh 50 bÃ i Quiz.', 'sparkles', 'yellow', 450, 'gold'],
    ['quiz-100', 'quiz', 'quizzes', 100, 'Báº­c tháº§y Enchanting', 'HoÃ n thÃ nh 100 bÃ i Quiz.', 'crown', 'yellow', 800, 'diamond'],
    ['perfect-1', 'quiz', 'perfectQuizzes', 1, 'Äiá»ƒm tuyá»‡t Ä‘á»‘i', 'Äáº¡t 100% má»™t bÃ i Quiz.', 'star', 'green', 80],
    ['perfect-5', 'quiz', 'perfectQuizzes', 5, 'KhÃ´ng má»™t váº¿t xÆ°á»›c', 'Äáº¡t 100% trong 5 bÃ i Quiz.', 'star', 'green', 200, 'iron'],
    ['perfect-10', 'quiz', 'perfectQuizzes', 10, 'Máº¯t Ender tinh tÆ°á»ng', 'Äáº¡t 100% trong 10 bÃ i Quiz.', 'eye', 'purple', 350, 'gold'],
    ['perfect-25', 'quiz', 'perfectQuizzes', 25, 'Tháº§n Ä‘á»“ng Quiz', 'Äáº¡t 100% trong 25 bÃ i Quiz.', 'medal', 'yellow', 700, 'emerald'],
    ['session-1', 'quiz', 'studySessions', 1, 'PhiÃªn há»c Ä‘áº§u tiÃªn', 'HoÃ n thÃ nh trá»n 1 phiÃªn há»c Flashcard.', 'layers', 'blue', 30],
    ['session-25', 'quiz', 'studySessions', 25, 'Ká»· luáº­t thÃ©p', 'HoÃ n thÃ nh trá»n 25 phiÃªn há»c Flashcard.', 'dumbbell', 'orange', 300, 'iron'],

    // ---- PhiÃªu lÆ°u 66 Biomes (16)
    ['stage-1', 'adventure', 'stages', 1, 'BÆ°á»›c ra tháº¿ giá»›i', 'VÆ°á»£t qua 1 mÃ n PhiÃªu lÆ°u.', 'footprints', 'green', 30],
    ['stage-10', 'adventure', 'stages', 10, 'NhÃ  thÃ¡m hiá»ƒm', 'VÆ°á»£t qua 10 mÃ n PhiÃªu lÆ°u khÃ¡c nhau.', 'compass', 'green', 100, 'wood'],
    ['stage-30', 'adventure', 'stages', 30, 'NgÆ°á»i váº½ báº£n Ä‘á»“', 'VÆ°á»£t qua 30 mÃ n PhiÃªu lÆ°u khÃ¡c nhau.', 'map', 'blue', 200, 'iron'],
    ['stage-100', 'adventure', 'stages', 100, 'Lá»¯ khÃ¡ch trÄƒm mÃ n', 'VÆ°á»£t qua 100 mÃ n PhiÃªu lÆ°u khÃ¡c nhau.', 'map', 'purple', 450, 'gold'],
    ['stage-200', 'adventure', 'stages', 200, 'Káº» lang thang báº¥t táº­n', 'VÆ°á»£t qua 200 mÃ n PhiÃªu lÆ°u khÃ¡c nhau.', 'globe', 'purple', 700, 'emerald'],
    ['stage-330', 'adventure', 'stages', 330, 'Chinh phá»¥c 330 mÃ n', 'VÆ°á»£t qua toÃ n bá»™ 330 mÃ n PhiÃªu lÆ°u.', 'globe', 'yellow', 1500, 'netherite'],
    ['boss-1', 'adventure', 'bosses', 1, 'Háº¡ gá»¥c Boss Ä‘áº§u tiÃªn', 'ÄÃ¡nh báº¡i 1 Boss Biome (MÃ n 5).', 'swords', 'orange', 100, 'iron'],
    ['boss-10', 'adventure', 'bosses', 10, 'Thá»£ sÄƒn Boss', 'ÄÃ¡nh báº¡i 10 Boss Biome.', 'swords', 'orange', 300, 'gold'],
    ['boss-33', 'adventure', 'bosses', 33, 'Ná»­a tháº¿ giá»›i quá»³ gá»‘i', 'ÄÃ¡nh báº¡i 33 Boss Biome.', 'skull', 'purple', 700, 'diamond'],
    ['boss-66', 'adventure', 'bosses', 66, 'ChÃºa tá»ƒ 66 Biomes', 'ÄÃ¡nh báº¡i toÃ n bá»™ 66 Boss Biome.', 'crown', 'yellow', 2000, 'netherite'],
    ['stars-100', 'adventure', 'stars', 100, 'TrÄƒm ngÃ´i sao', 'Thu tháº­p 100â˜… trong PhiÃªu lÆ°u.', 'star', 'yellow', 250, 'iron'],
    ['stars-990', 'adventure', 'stars', 990, 'Báº§u trá»i Ä‘áº§y sao', 'Thu tháº­p trá»n 990â˜… cá»§a 330 mÃ n.', 'sparkles', 'yellow', 2000, 'netherite'],
    ['region-offshore', 'adventure', 'region:offshore', 10, 'ChÃºa tá»ƒ Ä‘áº¡i dÆ°Æ¡ng', 'Háº¡ toÃ n bá»™ Boss vÃ¹ng Offshore.', 'waves', 'blue', 500, 'emerald'],
    ['region-cave', 'adventure', 'region:cave', 4, 'Thá»£ má» hang sÃ¢u', 'Háº¡ toÃ n bá»™ Boss vÃ¹ng Hang Ä‘á»™ng.', 'pickaxe', 'blue', 500, 'diamond'],
    ['region-nether', 'adventure', 'region:nether', 5, 'Káº» chinh phá»¥c Nether', 'Háº¡ toÃ n bá»™ Boss cá»§a The Nether.', 'flame', 'orange', 700, 'diamond'],
    ['region-end', 'adventure', 'region:end', 5, 'Káº» diá»‡t Rá»“ng', 'Háº¡ toÃ n bá»™ Boss cá»§a The End.', 'castle', 'purple', 1000, 'netherite'],

    // ---- RÆ°Æ¡ng & SÆ°u táº§m (15)
    ['chest-1', 'loot', 'chestsOpened', 1, 'Má»Ÿ rÆ°Æ¡ng Ä‘áº§u tiÃªn', 'Má»Ÿ 1 rÆ°Æ¡ng pháº§n thÆ°á»Ÿng.', 'package-open', 'green', 30, null, 0, { chestIcon: 'wood' }],
    ['chest-5', 'loot', 'chestsOpened', 5, 'Tay má»Ÿ rÆ°Æ¡ng', 'Má»Ÿ 5 rÆ°Æ¡ng pháº§n thÆ°á»Ÿng.', 'package-open', 'green', 60, null, 10, { chestIcon: 'stone' }],
    ['chest-15', 'loot', 'chestsOpened', 15, 'Thá»£ sÄƒn kho bÃ¡u', 'Má»Ÿ 15 rÆ°Æ¡ng pháº§n thÆ°á»Ÿng.', 'package-open', 'blue', 150, null, 20, { chestIcon: 'iron' }],
    ['chest-50', 'loot', 'chestsOpened', 50, 'Kho bÃ¡u cháº¥t Ä‘á»‘ng', 'Má»Ÿ 50 rÆ°Æ¡ng pháº§n thÆ°á»Ÿng.', 'package-open', 'purple', 400, 'gold', 0, { chestIcon: 'gold' }],
    ['chest-100', 'loot', 'chestsOpened', 100, 'Vua rÆ°Æ¡ng bÃ¡u', 'Má»Ÿ 100 rÆ°Æ¡ng pháº§n thÆ°á»Ÿng.', 'package-open', 'yellow', 800, 'diamond', 0, { chestIcon: 'diamond' }],
    ['shards-100', 'loot', 'maxShards', 100, 'TÃºi Máº£nh Quáº·ng', 'TÃ­ch lÅ©y cÃ¹ng lÃºc 100 Máº£nh Quáº·ng.', 'coins', 'yellow', 100],
    ['craft-1', 'loot', 'chestsCrafted', 1, 'LÃ² rÃ¨n Ä‘áº§u tiÃªn', 'Cháº¿ táº¡o 1 rÆ°Æ¡ng báº±ng Máº£nh Quáº·ng.', 'hammer', 'orange', 100, null, 0, { chestIcon: 'emerald' }],
    ['item-1', 'loot', 'itemsOwned', 1, 'MÃ³n Ä‘á»“ Ä‘áº§u tiÃªn', 'Sá»Ÿ há»¯u 1 mÃ³n trang bá»‹.', 'shirt', 'green', 30],
    ['item-5', 'loot', 'itemsOwned', 5, 'Tá»§ Ä‘á»“ khá»Ÿi Ä‘áº§u', 'Sá»Ÿ há»¯u 5 mÃ³n trang bá»‹.', 'shirt', 'green', 80],
    ['item-10', 'loot', 'itemsOwned', 10, 'NhÃ  sÆ°u táº§m', 'Sá»Ÿ há»¯u 10 mÃ³n trang bá»‹.', 'shirt', 'blue', 160, 'iron'],
    ['item-20', 'loot', 'itemsOwned', 20, 'Kho vÅ© khÃ­ lÃ ng', 'Sá»Ÿ há»¯u 20 mÃ³n trang bá»‹.', 'sword', 'purple', 350, 'gold'],
    ['item-all', 'loot', 'itemsOwned', 41, 'Bá»™ sÆ°u táº­p trá»n váº¹n', 'Sá»Ÿ há»¯u toÃ n bá»™ trang bá»‹ trong game.', 'crown', 'yellow', 1500, 'netherite', 0, { dynamicTarget: 'itemsTotal' }],
    ['rare-1', 'loot', 'rareItems', 1, 'Ãnh xanh hiáº¿m cÃ³', 'Sá»Ÿ há»¯u 1 trang bá»‹ báº­c Hiáº¿m trá»Ÿ lÃªn.', 'gem', 'blue', 80],
    ['epic-1', 'loot', 'epicItems', 1, 'Sáº¯c tÃ­m Sá»­ thi', 'Sá»Ÿ há»¯u 1 trang bá»‹ báº­c Sá»­ thi trá»Ÿ lÃªn.', 'gem', 'purple', 200],
    ['legend-1', 'loot', 'legendaryItems', 1, 'Huyá»n thoáº¡i trong tay', 'Sá»Ÿ há»¯u 1 trang bá»‹ báº­c Huyá»n thoáº¡i.', 'gem', 'yellow', 400],

    // ---- Rank Quáº·ng (12)
    ['rank-wood', 'rank', 'rankIndex', 1, 'Rank Gá»—', 'Äáº¡t Rank Gá»— (100 XP).', 'medal', 'orange', 20, null, 0, { ore: 'wood' }],
    ['rank-stone', 'rank', 'rankIndex', 2, 'Rank ÄÃ¡', 'Äáº¡t Rank ÄÃ¡ (250 XP).', 'medal', 'blue', 30, null, 0, { ore: 'stone' }],
    ['rank-coal', 'rank', 'rankIndex', 3, 'Rank Than ÄÃ¡', 'Äáº¡t Rank Than ÄÃ¡ (500 XP).', 'medal', 'blue', 40, 'wood', 0, { ore: 'coal' }],
    ['rank-copper', 'rank', 'rankIndex', 4, 'Rank Äá»“ng', 'Äáº¡t Rank Äá»“ng (900 XP).', 'medal', 'orange', 60, 'stone', 0, { ore: 'copper' }],
    ['rank-iron', 'rank', 'rankIndex', 5, 'Rank Sáº¯t', 'Äáº¡t Rank Sáº¯t (1.500 XP).', 'medal', 'blue', 80, 'iron', 0, { ore: 'iron' }],
    ['rank-lapis', 'rank', 'rankIndex', 6, 'Rank LÆ°u Ly', 'Äáº¡t Rank LÆ°u Ly (2.500 XP).', 'medal', 'blue', 100, 'iron', 0, { ore: 'lapis' }],
    ['rank-redstone', 'rank', 'rankIndex', 7, 'Rank ÄÃ¡ Äá»', 'Äáº¡t Rank ÄÃ¡ Äá» (4.000 XP).', 'medal', 'orange', 120, 'gold', 0, { ore: 'redstone' }],
    ['rank-gold', 'rank', 'rankIndex', 8, 'Rank VÃ ng', 'Äáº¡t Rank VÃ ng (6.500 XP).', 'medal', 'yellow', 150, 'gold', 0, { ore: 'gold' }],
    ['rank-emerald', 'rank', 'rankIndex', 9, 'Rank Ngá»c Lá»¥c Báº£o', 'Äáº¡t Rank Ngá»c Lá»¥c Báº£o (10.500 XP).', 'medal', 'green', 200, 'emerald', 0, { ore: 'emerald' }],
    ['rank-diamond', 'rank', 'rankIndex', 10, 'Rank Kim CÆ°Æ¡ng', 'Äáº¡t Rank Kim CÆ°Æ¡ng (16.000 XP).', 'medal', 'blue', 250, 'diamond', 0, { ore: 'diamond' }],
    ['rank-netherite', 'rank', 'rankIndex', 11, 'Rank Netherite', 'Äáº¡t Rank Netherite tá»‘i thÆ°á»£ng (25.000 XP).', 'medal', 'purple', 300, 'netherite', 0, { ore: 'netherite' }],
    ['armor-20', 'rank', 'armorPoints', 20, 'Chiáº¿n binh bá»c thÃ©p', 'Äáº¡t 20 Ä‘iá»ƒm giÃ¡p trÃªn nhÃ¢n váº­t.', 'shield', 'blue', 300, 'diamond'],

    // ---- Nhiá»‡m vá»¥ NPC (10)
    ['npc-accept', 'npc', 'questsAccepted', 1, 'Lá»i chÃ o dÃ¢n lÃ ng', 'Nháº­n nhiá»‡m vá»¥ NPC Ä‘áº§u tiÃªn.', 'message-circle', 'green', 20],
    ['npc-1', 'npc', 'questsClaimed', 1, 'NgÆ°á»i giÃºp viá»‡c lÃ ng', 'HoÃ n thÃ nh 1 nhiá»‡m vá»¥ NPC.', 'scroll', 'green', 40],
    ['npc-5', 'npc', 'questsClaimed', 5, 'Báº¡n cá»§a dÃ¢n lÃ ng', 'HoÃ n thÃ nh 5 nhiá»‡m vá»¥ NPC.', 'scroll', 'blue', 100, 'stone'],
    ['npc-10', 'npc', 'questsClaimed', 10, 'Anh hÃ¹ng cá»§a lÃ ng', 'HoÃ n thÃ nh 10 nhiá»‡m vá»¥ NPC.', 'scroll', 'blue', 200, 'iron'],
    ['npc-25', 'npc', 'questsClaimed', 25, 'Hero of the Village', 'HoÃ n thÃ nh 25 nhiá»‡m vá»¥ NPC.', 'flag', 'purple', 450, 'gold'],
    ['npc-50', 'npc', 'questsClaimed', 50, 'Huyá»n thoáº¡i thÃ´n lÃ ng', 'HoÃ n thÃ nh 50 nhiá»‡m vá»¥ NPC.', 'crown', 'yellow', 900, 'diamond'],
    ['npc-daily-10', 'npc', 'dailyClaimed', 10, 'KhÃ¡ch quen má»—i ngÃ y', 'HoÃ n thÃ nh 10 nhiá»‡m vá»¥ háº±ng ngÃ y.', 'calendar-check', 'green', 200, 'iron'],
    ['npc-all5', 'npc', 'npcsDone', 5, 'Káº¿t thÃ¢n cáº£ lÃ ng', 'HoÃ n thÃ nh nhiá»‡m vá»¥ cá»§a cáº£ 5 NPC.', 'users', 'purple', 300, 'gold'],
    ['npc-sweep-1', 'npc', 'dailySweeps', 1, 'Má»™t ngÃ y trá»n váº¹n', 'Tráº£ Ä‘á»§ 5 nhiá»‡m vá»¥ háº±ng ngÃ y trong 1 ngÃ y.', 'list-checks', 'orange', 200, 'iron'],
    ['npc-sweep-7', 'npc', 'dailySweeps', 7, 'Tuáº§n lá»… hoÃ n háº£o', 'Tráº£ Ä‘á»§ 5 nhiá»‡m vá»¥ háº±ng ngÃ y trong 7 ngÃ y.', 'list-checks', 'yellow', 700, 'emerald'],

    // ---- SÃ¡ng táº¡o & NhÃ¢n váº­t (8)
    ['deck-new', 'studio', 'decksCreated', 1, 'Kiáº¿n trÃºc sÆ° tri thá»©c', 'Tá»± táº¡o 1 bá»™ tháº» má»›i.', 'layers', 'purple', 40],
    ['card-1', 'studio', 'cardsCreated', 1, 'ViÃªn gáº¡ch Ä‘áº§u tiÃªn', 'Tá»± thÃªm 1 tháº» tá»« vá»±ng.', 'plus-square', 'green', 20],
    ['card-10', 'studio', 'cardsCreated', 10, 'Thá»£ xÃ¢y tá»« vá»±ng', 'Tá»± thÃªm 10 tháº» tá»« vá»±ng.', 'plus-square', 'blue', 80],
    ['card-100', 'studio', 'cardsCreated', 100, 'Ká»¹ sÆ° Redstone ngÃ´n ngá»¯', 'Tá»± thÃªm 100 tháº» tá»« vá»±ng.', 'pen-tool', 'yellow', 400, 'gold'],
    ['speak-50', 'studio', 'speak', 50, 'ÄÃ´i tai Allay', 'Nghe phÃ¡t Ã¢m 50 láº§n.', 'volume-2', 'blue', 100],
    ['char-save', 'studio', 'characterSaved', 1, 'Diá»‡n máº¡o má»›i', 'LÆ°u nhÃ¢n váº­t Minecraft cá»§a báº¡n.', 'user-round-cog', 'green', 30],
    ['char-full', 'studio', 'equippedCount', 6, 'Trang bá»‹ táº­n rÄƒng', 'Trang bá»‹ Ä‘á»§ cáº£ 6 Ã´: mÅ©, giÃ¡p, quáº§n, giÃ y, vÅ© khÃ­, khiÃªn.', 'shield-check', 'purple', 250, 'iron'],
    ['char-banner', 'studio', 'bannerShield', 1, 'KhiÃªn mang Banner', 'Cáº§m má»™t KhiÃªn Banner trÃªn tay.', 'flag', 'orange', 100],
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
    if (!item) return { ok: false, error: 'ThÃ nh tá»±u khÃ´ng tá»“n táº¡i.' };
    if (!item.claimable) return { ok: false, error: item.claimed ? 'Báº¡n Ä‘Ã£ nháº­n thÆ°á»Ÿng rá»“i.' : 'ThÃ nh tá»±u chÆ°a má»Ÿ khÃ³a.' };
    const st = FC.quests.getState();
    st.achClaimed[id] = Date.now();
    FC.quests.track('achievementClaimed', 1, { persist: false });
    const gained = FC.quests.grantReward({ xp: item.xp, chest: item.chest, shards: item.shards }, `ThÃ nh tá»±u: ${item.title}`);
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
    chests.forEach((c) => FC.rewards?.grantChest?.(c, 1, 'Nháº­n thÆ°á»Ÿng thÃ nh tá»±u'));
    FC.quests.grantReward({ xp, shards }, 'Nháº­n thÆ°á»Ÿng thÃ nh tá»±u');
    return { ok: true, count: ready.length, xp, shards, chests };
  }

  const claimableCount = () => getAll().filter((a) => a.claimable).length;

  FC.achievements = { CATEGORIES, DEFS, getAll, claim, claimAll, claimableCount };
})(window.FC);
