/* ==========================================================================
   adventure/biomes/caveAndVoid.js — Cave (52..55) & Void (56) Biomes
   ========================================================================== */
window.FC = window.FC || {};
(function (FC) {
  'use strict';

  FC.biomes.registerMany([
    {
      id: "deep-dark",
      order: 52,
      name: "Deep dark",
      nameVi: "Vực sâu tăm tối",
      dimension: "overworld",
      region: "cave",
      tier: 4,
      tagline: "Thành cổ Sculk tĩnh mịch nơi mọi tiếng động đều đánh thức nỗi kinh hoàng.",
      palette: {
        skyTop: "#071014",
        skyBottom: "#03080a",
        groundColor: "#0c1f26",
        cardBg: "#061117",
        borderLight: "#2ad4cf",
        borderDark: "#020709",
        accent: "#3cf2e6",
        textPrimary: "#e8fcff",
        textSecondary: "#8fd4d6"
      },
      frameStyle: "sculk",
      ambientEffect: "sculkPulse",
      decorType: "sculk",
      iconType: "sculk",
      hazard: {
        id: "noise-meter",
        name: "Cảm biến âm thanh Sculk",
        description: "Trả lời sai sẽ làm tăng độ ồn đánh thức Warden; giới hạn 12 giây mỗi câu.",
        timeLimit: 12,
        hearts: 3,
        xpMultiplier: 1.5,
        mechanic: "noise-meter"
      },
      boss: {
        name: "The Warden",
        title: "Kẻ Canh Gác Vực Sâu",
        hp: 150,
        sprite: "warden",
        taunt: "Ta nghe thấy nhịp tim run rẩy của ngươi trong bóng tối..."
      }
    },
    {
      id: "dripstone-caves",
      order: 53,
      name: "Dripstone caves",
      nameVi: "Hang Nhũ Đá",
      dimension: "overworld",
      region: "cave",
      tier: 3,
      tagline: "Hang đá vôi sâu thẳm với nhũ đá sắc nhọn và quặng đồng lấp lánh.",
      palette: {
        skyTop: "#59463b",
        skyBottom: "#362922",
        groundColor: "#4a3930",
        cardBg: "#1f1713",
        borderLight: "#d98a5b",
        borderDark: "#120c09",
        accent: "#f09d67",
        textPrimary: "#fcf3ed",
        textSecondary: "#d6b7a3"
      },
      frameStyle: "copper",
      ambientEffect: "dripstoneDrops",
      decorType: "dripstone",
      iconType: "dripstone",
      hazard: {
        id: "timer",
        name: "Nhũ đá rơi",
        description: "Những mũi đá nhọn chực chờ rơi xuống trong đếm ngược 10 giây mỗi câu.",
        timeLimit: 10,
        hearts: 3,
        xpMultiplier: 1.5,
        mechanic: "timer"
      },
      boss: {
        name: "Copper Dripstone Golem",
        title: "Người Máy Đồng Nhũ Đá",
        hp: 130,
        sprite: "golem",
        taunt: "Giáp đồng oxy hóa và thạch nhũ sắc bén sẽ nghiền nát sự chần chừ!"
      }
    },
    {
      id: "lush-caves",
      order: 54,
      name: "Lush caves",
      nameVi: "Hang động Xanh Tươi",
      dimension: "overworld",
      region: "cave",
      tier: 2,
      tagline: "Thiên đường ngầm phủ rêu xanh, hoa bào tử phát sáng và dây leo rực rỡ.",
      palette: {
        skyTop: "#3d6922",
        skyBottom: "#223d13",
        groundColor: "#33591c",
        cardBg: "#12240b",
        borderLight: "#8ee05a",
        borderDark: "#091205",
        accent: "#a6f772",
        textPrimary: "#f1ffeb",
        textSecondary: "#b5e09d"
      },
      frameStyle: "oak",
      ambientEffect: "spores",
      decorType: "lush",
      iconType: "lush",
      hazard: {
        id: "heal-streak",
        name: "Sinh khí hang rêu",
        description: "Trả lời đúng liên tiếp giúp hồi phục sinh lực trong thời gian 15 giây mỗi câu.",
        timeLimit: 15,
        hearts: 3,
        xpMultiplier: 1.35,
        mechanic: "heal-streak"
      },
      boss: {
        name: "Giant Mossy Slime",
        title: "Slime Rêu Khổng Lồ",
        hp: 125,
        sprite: "slime",
        taunt: "Hang động xanh tươi này không dành cho những bước chân lơ là!"
      }
    },
    {
      id: "sulfur-caves",
      order: 55,
      name: "Sulfur caves",
      nameVi: "Hang Lưu Huỳnh",
      dimension: "overworld",
      region: "cave",
      tier: 3,
      tagline: "Khoang hang khoáng chất vàng rực bốc hơi lưu huỳnh dày đặc.",
      palette: {
        skyTop: "#8a7918",
        skyBottom: "#52460b",
        groundColor: "#6e6015",
        cardBg: "#211d08",
        borderLight: "#e6cf4c",
        borderDark: "#121004",
        accent: "#ffe657",
        textPrimary: "#fffce8",
        textSecondary: "#e0d38d"
      },
      frameStyle: "stone",
      ambientEffect: "sulfurMist",
      decorType: "sulfur",
      iconType: "sulfur",
      hazard: {
        id: "sulfur-fumes",
        name: "Khí độc lưu huỳnh",
        description: "Hơi lưu huỳnh làm mờ tầm nhìn; cần phản xạ chuẩn xác trong 12 giây.",
        timeLimit: 12,
        hearts: 3,
        xpMultiplier: 1.5,
        mechanic: "sulfur-fumes"
      },
      boss: {
        name: "Giant Sulfur Cube",
        title: "Khối Lưu Huỳnh Khổng Lồ",
        hp: 135,
        sprite: "magma-cube",
        taunt: "Hơi nóng lưu huỳnh sẽ thử thách bản lĩnh trí nhớ của ngươi!"
      }
    },
    {
      id: "the-void",
      order: 56,
      name: "The Void",
      nameVi: "Khoảng Không Vô Định",
      dimension: "void",
      region: "void",
      tier: 4,
      tagline: "Vực thẳm ngoài rìa thực tại, nơi chỉ còn ánh sao lạnh lẽo và hư vô.",
      palette: {
        skyTop: "#050507",
        skyBottom: "#010102",
        groundColor: "#0e0d14",
        cardBg: "#09080f",
        borderLight: "#9b7cff",
        borderDark: "#020203",
        accent: "#b79cff",
        textPrimary: "#f3f0ff",
        textSecondary: "#b8addb"
      },
      frameStyle: "void",
      ambientEffect: "voidStars",
      decorType: "void",
      iconType: "void",
      hazard: {
        id: "void-hardcore",
        name: "Hư vô tuyệt đối",
        description: "Chế độ khắc nghiệt chỉ với 2 tim và 12 giây mỗi câu; phần thưởng XP gấp đôi.",
        timeLimit: 12,
        hearts: 2,
        xpMultiplier: 2.0,
        mechanic: "void-hardcore"
      },
      boss: {
        name: "Void Shadow",
        title: "Bóng Tối Hư Vô",
        hp: 145,
        sprite: "void-shadow",
        taunt: "Mọi tri thức rơi vào khoảng không đều sẽ tan biến thành hư vô!"
      }
    }
  ]);
})(window.FC);
