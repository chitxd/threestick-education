/* ==========================================================================
   adventure/biomes/woodland.js — Overworld: Woodland (13 biomes, orders 21..33)
   ========================================================================== */
window.FC = window.FC || {};
(function (FC) {
  'use strict';
  FC.biomes.registerMany([
    {
      id: "forest",
      order: 21,
      name: "Forest",
      nameVi: "Rừng Sồi",
      dimension: "overworld",
      region: "woodland",
      tier: 1,
      tagline: "Những tán sồi xanh mướt rì rào nắng gió, nơi đàn sói tuần tra lối mòn.",
      palette: {
        skyTop: "#59981a",
        skyBottom: "#2f5d15",
        groundColor: "#2b4d16",
        cardBg: "#16290e",
        borderLight: "#8ee04e",
        borderDark: "#0b1606",
        accent: "#a3f754",
        textPrimary: "#f2ffe8",
        textSecondary: "#bce69e"
      },
      frameStyle: "oak",
      ambientEffect: "sunbeams",
      decorType: "forest",
      iconType: "tree",
      hazard: {
        id: "timer",
        name: "Nhịp rừng xanh",
        description: "Trả lời nhanh trong 15 giây mỗi câu trước khi tiếng hú của đàn sói vang lên.",
        timeLimit: 15,
        hearts: 3,
        xpMultiplier: 1.2,
        mechanic: "timer"
      },
      boss: {
        name: "Alpha Timber Wolf",
        title: "Sói Đầu Đàn Rừng Sồi",
        hp: 105,
        sprite: "wolf",
        taunt: "Lãnh địa rừng sồi không dành cho kẻ chần chừ!"
      }
    },
    {
      id: "flower-forest",
      order: 22,
      name: "Flower forest",
      nameVi: "Rừng Hoa",
      dimension: "overworld",
      region: "woodland",
      tier: 1,
      tagline: "Thảm hoa tulip và mẫu đơn rực rỡ hương mật, ẩn chứa đàn ong bảo vệ tổ.",
      palette: {
        skyTop: "#65ab37",
        skyBottom: "#386b24",
        groundColor: "#335c1e",
        cardBg: "#192d14",
        borderLight: "#f48fb1",
        borderDark: "#0d1a0a",
        accent: "#ff9ebb",
        textPrimary: "#fff5f9",
        textSecondary: "#f7c2d6"
      },
      frameStyle: "oak",
      ambientEffect: "sunbeams",
      decorType: "meadow",
      iconType: "flower",
      hazard: {
        id: "shield-streak",
        name: "Khiên Phấn Hoa",
        description: "Trả lời đúng liên tiếp trong 15 giây để tích tụ khiên phấn hoa chặn sát thương.",
        timeLimit: 15,
        hearts: 3,
        xpMultiplier: 1.2,
        mechanic: "shield-streak"
      },
      boss: {
        name: "Flower Bee Swarm",
        title: "Bầy Ong Mật Rừng Hoa",
        hp: 105,
        sprite: "bee",
        taunt: "Đừng hòng chạm vào mật ngọt nếu vốn từ của ngươi còn non!"
      }
    },
    {
      id: "taiga",
      order: 23,
      name: "Taiga",
      nameVi: "Rừng Taiga",
      dimension: "overworld",
      region: "woodland",
      tier: 1,
      tagline: "Rừng thông lá kim se lạnh, gió bắc rít qua tán vân sam và tháp cướp bóc.",
      palette: {
        skyTop: "#2d4c3e",
        skyBottom: "#1b3027",
        groundColor: "#213a2e",
        cardBg: "#101e18",
        borderLight: "#5fa888",
        borderDark: "#08100c",
        accent: "#6fe3b0",
        textPrimary: "#e8fff5",
        textSecondary: "#a2d8c0"
      },
      frameStyle: "spruce",
      ambientEffect: "windLines",
      decorType: "pine",
      iconType: "spruce",
      hazard: {
        id: "puffer-thorns",
        name: "Gai Lá Kim",
        description: "Trả lời sai sẽ bị gai rừng đâm phản sát thương; giới hạn 14 giây mỗi câu.",
        timeLimit: 14,
        hearts: 3,
        xpMultiplier: 1.25,
        mechanic: "puffer-thorns"
      },
      boss: {
        name: "Taiga Pillager",
        title: "Kẻ Cướp Rừng Thông",
        hp: 115,
        sprite: "illager",
        taunt: "Mũi tên nỏ của ta luôn nhắm vào những kẻ trả lời sai!"
      }
    },
    {
      id: "old-growth-pine-taiga",
      order: 24,
      name: "Old growth pine taiga",
      nameVi: "Rừng thông cổ thụ",
      dimension: "overworld",
      region: "woodland",
      tier: 3,
      tagline: "Những thân thông khổng lồ phủ rêu podzol ngàn năm và tảng đá rêu cổ đại.",
      palette: {
        skyTop: "#4f3822",
        skyBottom: "#302114",
        groundColor: "#3d2a18",
        cardBg: "#1d140c",
        borderLight: "#b58550",
        borderDark: "#0e0905",
        accent: "#e3ab64",
        textPrimary: "#fff7ed",
        textSecondary: "#dec09a"
      },
      frameStyle: "spruce",
      ambientEffect: "spores",
      decorType: "pine",
      iconType: "spruce",
      hazard: {
        id: "hard-typing",
        name: "Thử Thách Cổ Thụ",
        description: "Yêu cầu gõ chính xác từ vựng tiếng Anh trong 15 giây giữa lớp sương bào tử.",
        timeLimit: 15,
        hearts: 3,
        xpMultiplier: 1.45,
        mechanic: "hard-typing"
      },
      boss: {
        name: "Mossy Giant",
        title: "Người Khổng Lồ Rêu Cổ",
        hp: 130,
        sprite: "golem",
        taunt: "Gõ sai một ký tự, nắm đấm đá rêu sẽ giáng xuống!"
      }
    },
    {
      id: "old-growth-spruce-taiga",
      order: 25,
      name: "Old growth spruce taiga",
      nameVi: "Rừng vân sam cổ thụ",
      dimension: "overworld",
      region: "woodland",
      tier: 3,
      tagline: "Vòm cây vân sam chọc trời che khuất ánh dương, giàu tinh hoa kinh nghiệm cổ xưa.",
      palette: {
        skyTop: "#263b2d",
        skyBottom: "#17261c",
        groundColor: "#1d3023",
        cardBg: "#0e1912",
        borderLight: "#69a87c",
        borderDark: "#060c08",
        accent: "#7ef2a1",
        textPrimary: "#ebfff1",
        textSecondary: "#a7dbb7"
      },
      frameStyle: "spruce",
      ambientEffect: "spores",
      decorType: "pine",
      iconType: "spruce",
      hazard: {
        id: "xp-boost",
        name: "Tinh Hoa Cổ Mộc",
        description: "Tăng 1.5x XP nhận được khi vượt qua thử thách trong 14 giây mỗi câu.",
        timeLimit: 14,
        hearts: 3,
        xpMultiplier: 1.5,
        mechanic: "xp-boost"
      },
      boss: {
        name: "Ancient Forest Spider",
        title: "Nhện Chúa Rừng Cổ",
        hp: 130,
        sprite: "spider",
        taunt: "Tơ nhện ngàn năm đã giăng kín lối ra của ngươi rồi!"
      }
    },
    {
      id: "snowy-taiga",
      order: 26,
      name: "Snowy taiga",
      nameVi: "Rừng Taiga tuyết",
      dimension: "overworld",
      region: "woodland",
      tier: 2,
      tagline: "Tuyết trắng phủ nặng tán thông xanh thẫm, cái rét buốt làm đồng hồ trôi nhanh hơn.",
      palette: {
        skyTop: "#35535c",
        skyBottom: "#1e323a",
        groundColor: "#29424a",
        cardBg: "#122026",
        borderLight: "#7fd2eb",
        borderDark: "#081014",
        accent: "#7ae6ff",
        textPrimary: "#eefaff",
        textSecondary: "#b0dfed"
      },
      frameStyle: "spruce",
      ambientEffect: "snowfall",
      decorType: "snowy",
      iconType: "spruce",
      hazard: {
        id: "frost-timer",
        name: "Giá Rét Bão Tuyết",
        description: "Khí lạnh rút ngắn thời gian suy nghĩ xuống còn 12 giây mỗi câu.",
        timeLimit: 12,
        hearts: 3,
        xpMultiplier: 1.35,
        mechanic: "frost-timer"
      },
      boss: {
        name: "Blizzard Stray",
        title: "Xạ Thủ Tuyết Lang Thang",
        hp: 125,
        sprite: "stray",
        taunt: "Mũi tên băng giá sẽ đóng băng kẻ nào do dự quá lâu!"
      }
    },
    {
      id: "birch-forest",
      order: 27,
      name: "Birch forest",
      nameVi: "Rừng Bạch Dương",
      dimension: "overworld",
      region: "woodland",
      tier: 1,
      tagline: "Những thân bạch dương trắng muốt đón ánh nắng ban mai, khuyến khích tốc độ phản xạ.",
      palette: {
        skyTop: "#6aa637",
        skyBottom: "#3d6b21",
        groundColor: "#365c1d",
        cardBg: "#182910",
        borderLight: "#d9e6b8",
        borderDark: "#0b1407",
        accent: "#d2f56b",
        textPrimary: "#f9fff0",
        textSecondary: "#d0e6a8"
      },
      frameStyle: "birch",
      ambientEffect: "sunbeams",
      decorType: "birch",
      iconType: "birch",
      hazard: {
        id: "fast-bonus",
        name: "Ánh Nắng Bạch Dương",
        description: "Trả lời thật nhanh trong 14 giây để nhận thêm điểm thưởng và sát thương chí mạng.",
        timeLimit: 14,
        hearts: 3,
        xpMultiplier: 1.25,
        mechanic: "fast-bonus"
      },
      boss: {
        name: "Birch Skeleton",
        title: "Bộ Xương Rừng Bạch Dương",
        hp: 105,
        sprite: "skeleton",
        taunt: "Khung xương trắng hòa lẫn thân bạch dương — ngươi có kịp né mũi tên?"
      }
    },
    {
      id: "old-growth-birch-forest",
      order: 28,
      name: "Old growth birch forest",
      nameVi: "Rừng Bạch Dương cổ thụ",
      dimension: "overworld",
      region: "woodland",
      tier: 2,
      tagline: "Rừng bạch dương cao vút ẩn giấu tàn tích cổ xưa và độc dược bí ẩn.",
      palette: {
        skyTop: "#7aa346",
        skyBottom: "#466325",
        groundColor: "#3c5420",
        cardBg: "#1b2610",
        borderLight: "#e1eba9",
        borderDark: "#0d1307",
        accent: "#e4ff78",
        textPrimary: "#fbfff2",
        textSecondary: "#d7e8a9"
      },
      frameStyle: "birch",
      ambientEffect: "sunbeams",
      decorType: "birch",
      iconType: "birch",
      hazard: {
        id: "hard-typing",
        name: "Ký Tự Tàn Tích",
        description: "Phải tự gõ chính xác từ vựng để giải mã tàn tích trong 15 giây mỗi câu.",
        timeLimit: 15,
        hearts: 3,
        xpMultiplier: 1.35,
        mechanic: "hard-typing"
      },
      boss: {
        name: "Trail Ruins Witch",
        title: "Phù Thủy Tàn Tích Cổ",
        hp: 120,
        sprite: "witch",
        taunt: "Chỉ một lỗi chính tả thôi, bình độc dược sẽ bay thẳng về phía ngươi!"
      }
    },
    {
      id: "dark-forest",
      order: 29,
      name: "Dark forest",
      nameVi: "Rừng Sồi Đen u ám",
      dimension: "overworld",
      region: "woodland",
      tier: 3,
      tagline: "Tán sồi đen dày đặc nuốt chửng ánh mặt trời, nơi dinh thự Illager ẩn mình.",
      palette: {
        skyTop: "#2b1e16",
        skyBottom: "#18100c",
        groundColor: "#211610",
        cardBg: "#110b08",
        borderLight: "#9e7054",
        borderDark: "#060403",
        accent: "#ff785a",
        textPrimary: "#fff2eb",
        textSecondary: "#d9b09a"
      },
      frameStyle: "dark-oak",
      ambientEffect: "none",
      decorType: "dark-forest",
      iconType: "dark-oak",
      hazard: {
        id: "dark-hunt",
        name: "Bóng Tối Dinh Thự",
        description: "Bóng đêm bao trùm chỉ cho phép 10 giây phản xạ mỗi câu trước cuộc săn đêm.",
        timeLimit: 10,
        hearts: 3,
        xpMultiplier: 1.5,
        mechanic: "dark-hunt"
      },
      boss: {
        name: "Mansion Evoker",
        title: "Pháp Sư Dinh Thự",
        hp: 135,
        sprite: "illager",
        taunt: "Hàm răng ma thuật và linh hồn Vex sẽ nuốt trọn kẻ chậm bước trong đêm!"
      }
    },
    {
      id: "pale-garden",
      order: 30,
      name: "Pale garden",
      nameVi: "Khu vườn Nhợt Nhạt",
      dimension: "overworld",
      region: "woodland",
      tier: 4,
      tagline: "Khu vườn sồi nhợt tĩnh lặng đến rợn người, nơi loài Creaking chỉ di chuyển khi bị rời mắt.",
      palette: {
        skyTop: "#4d5257",
        skyBottom: "#2b2e33",
        groundColor: "#363a40",
        cardBg: "#191b1f",
        borderLight: "#a7b1ba",
        borderDark: "#0b0c0e",
        accent: "#ff944d",
        textPrimary: "#f4f7fa",
        textSecondary: "#bec6cf"
      },
      frameStyle: "birch",
      ambientEffect: "none",
      decorType: "pale",
      iconType: "creaking",
      hazard: {
        id: "creaking-gaze",
        name: "Ánh Nhìn Rình Rập",
        description: "Giữ tập trung tuyệt đối và hoàn thành câu hỏi trong 12 giây trước khi quái gỗ áp sát.",
        timeLimit: 12,
        hearts: 3,
        xpMultiplier: 1.65,
        mechanic: "creaking-gaze"
      },
      boss: {
        name: "The Creaking",
        title: "Quái Vật Vỏ Cây Nhợt",
        hp: 145,
        sprite: "creaking",
        taunt: "Đừng chớp mắt... ngay khi ngươi quay đi, ta đã đứng sau lưng rồi!"
      }
    },
    {
      id: "jungle",
      order: 31,
      name: "Jungle",
      nameVi: "Rừng rậm nhiệt đới",
      dimension: "overworld",
      region: "woodland",
      tier: 2,
      tagline: "Dây leo chằng chịt, tán cây khổng lồ và ngôi đền cổ ẩn sâu trong màn mưa nhiệt đới.",
      palette: {
        skyTop: "#2e8b22",
        skyBottom: "#174f14",
        groundColor: "#1d5e19",
        cardBg: "#0d2b0b",
        borderLight: "#69e058",
        borderDark: "#061405",
        accent: "#7eff6b",
        textPrimary: "#edffea",
        textSecondary: "#a7e89e"
      },
      frameStyle: "oak",
      ambientEffect: "sunbeams",
      decorType: "jungle",
      iconType: "jungle",
      hazard: {
        id: "mixed-sprint",
        name: "Bứt Tốc Rừng Rậm",
        description: "Thử thách trắc nghiệm và gõ từ xen kẽ liên hoàn trong 13 giây mỗi câu.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.35,
        mechanic: "mixed-sprint"
      },
      boss: {
        name: "Jungle Temple Guardian",
        title: "Vệ Thần Đền Rừng Rậm",
        hp: 125,
        sprite: "golem",
        taunt: "Bẫy mũi tên trong đền cổ chỉ là khởi đầu, hãy thử vượt qua ta xem!"
      }
    },
    {
      id: "sparse-jungle",
      order: 32,
      name: "Sparse jungle",
      nameVi: "Rừng nhiệt đới thưa",
      dimension: "overworld",
      region: "woodland",
      tier: 2,
      tagline: "Rừng nhiệt đới thoáng đãng đầy dưa hấu rừng và những bóng Creeper ẩn sau dây leo.",
      palette: {
        skyTop: "#4ea832",
        skyBottom: "#285c19",
        groundColor: "#2e6b1d",
        cardBg: "#142b0d",
        borderLight: "#87e864",
        borderDark: "#091406",
        accent: "#9eff78",
        textPrimary: "#f1ffeb",
        textSecondary: "#b5eba0"
      },
      frameStyle: "oak",
      ambientEffect: "sunbeams",
      decorType: "jungle",
      iconType: "jungle",
      hazard: {
        id: "mixed-sprint",
        name: "Chạy Đua Dây Leo",
        description: "Các dạng câu hỏi biến đổi liên tục với giới hạn 13 giây mỗi câu.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.3,
        mechanic: "mixed-sprint"
      },
      boss: {
        name: "Vine Creeper",
        title: "Creeper Ngụy Trang",
        hp: 120,
        sprite: "creeper",
        taunt: "Xììì... Ngươi có nhận ra ta giữa tán lá xanh trước khi phát nổ không?"
      }
    },
    {
      id: "bamboo-jungle",
      order: 33,
      name: "Bamboo jungle",
      nameVi: "Rừng Tre Trúc",
      dimension: "overworld",
      region: "woodland",
      tier: 2,
      tagline: "Rừng trúc xanh ngút ngàn che khuất tầm nhìn, rèn luyện trí nhớ không cần gợi ý.",
      palette: {
        skyTop: "#58a82b",
        skyBottom: "#2d5e16",
        groundColor: "#336b19",
        cardBg: "#162b0b",
        borderLight: "#9ae359",
        borderDark: "#0a1405",
        accent: "#b7ff66",
        textPrimary: "#f4ffea",
        textSecondary: "#c0eb9b"
      },
      frameStyle: "bamboo",
      ambientEffect: "sunbeams",
      decorType: "bamboo",
      iconType: "bamboo",
      hazard: {
        id: "hide-hint",
        name: "Mê Cung Trúc Xanh",
        description: "Ẩn gợi ý từ vựng giữa rừng tre dày đặc; trả lời trong 13 giây mỗi câu.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.35,
        mechanic: "hide-hint"
      },
      boss: {
        name: "Bamboo Jockey",
        title: "Kỵ Sĩ Rừng Trúc",
        hp: 120,
        sprite: "skeleton",
        taunt: "Không có gợi ý nào xuyên qua được rừng trúc đâu, hãy tự tin vào trí nhớ!"
      }
    }
  ]);
})(window.FC);
