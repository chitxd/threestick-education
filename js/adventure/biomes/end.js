/* ==========================================================================
   adventure/biomes/end.js — The End Biomes (Orders 62..66)
   ========================================================================== */
window.FC = window.FC || {};
(function (FC) {
  'use strict';

  FC.biomes.registerMany([
    {
      id: "the-end",
      order: 62,
      name: "The End",
      nameVi: "Vùng Kết Thúc",
      dimension: "end",
      region: "end",
      tier: 4,
      tagline: "Đảo chính End Stone với những trụ Obsidian và Rồng Ender thống trị bầu trời tím.",
      palette: {
        skyTop: "#1a0b2e",
        skyBottom: "#0c0417",
        groundColor: "#dbd49c",
        cardBg: "#130824",
        borderLight: "#c47aff",
        borderDark: "#080312",
        accent: "#e066ff",
        textPrimary: "#faf2ff",
        textSecondary: "#cfa8eb"
      },
      frameStyle: "obsidian",
      ambientEffect: "enderParticles",
      decorType: "end-main",
      iconType: "end-dragon",
      hazard: {
        id: "end-crystals",
        name: "Tinh thể hồi máu End",
        description: "Phải phá vỡ tinh thể bằng chuỗi đáp án chuẩn xác trong 12 giây mỗi câu.",
        timeLimit: 12,
        hearts: 3,
        xpMultiplier: 1.75,
        mechanic: "end-crystals"
      },
      boss: {
        name: "ENDER DRAGON",
        title: "Chúa Tể Rồng Vùng Kết Thúc",
        hp: 160,
        sprite: "ender-dragon",
        taunt: "Đây là trận chiến cuối cùng — hãy chứng minh bản lĩnh trước hơi thở rồng tím!"
      }
    },
    {
      id: "end-barrens",
      order: 63,
      name: "End barrens",
      nameVi: "Vùng Hoang Tàn End",
      dimension: "end",
      region: "end",
      tier: 4,
      tagline: "Rìa đảo hoang vắng treo lơ lửng trên biển hư vô không đáy.",
      palette: {
        skyTop: "#120821",
        skyBottom: "#07030f",
        groundColor: "#c7bf89",
        cardBg: "#0e061a",
        borderLight: "#a77ee6",
        borderDark: "#05020a",
        accent: "#c48cff",
        textPrimary: "#f7f0ff",
        textSecondary: "#c0a6de"
      },
      frameStyle: "end-stone",
      ambientEffect: "enderParticles",
      decorType: "end-island",
      iconType: "end",
      hazard: {
        id: "void-hardcore",
        name: "Vực thẳm vùng rìa",
        description: "Chỉ có 10 giây phản xạ trước khi rơi vào khoảng không vô tận.",
        timeLimit: 10,
        hearts: 3,
        xpMultiplier: 1.85,
        mechanic: "void-hardcore"
      },
      boss: {
        name: "Void Enderman",
        title: "Enderman Hư Vô",
        hp: 145,
        sprite: "enderman",
        taunt: "Một bước hụt chân ở vùng hoang tàn sẽ kéo ngươi xuống đáy hư vô!"
      }
    },
    {
      id: "end-highlands",
      order: 64,
      name: "End highlands",
      nameVi: "Cao nguyên End City",
      dimension: "end",
      region: "end",
      tier: 4,
      tagline: "Rừng cây Chorus tím biếc vươn cao bên những tòa tháp Purpur tráng lệ.",
      palette: {
        skyTop: "#5c3863",
        skyBottom: "#321c38",
        groundColor: "#cfc68f",
        cardBg: "#211126",
        borderLight: "#df94eb",
        borderDark: "#120714",
        accent: "#f29eff",
        textPrimary: "#fdf2ff",
        textSecondary: "#dfb3e8"
      },
      frameStyle: "purpur",
      ambientEffect: "enderParticles",
      decorType: "end-city",
      iconType: "chorus",
      hazard: {
        id: "levitation",
        name: "Đạn bay lơ lửng",
        description: "Hiệu ứng lơ lửng làm giao diện rung nhẹ; trả lời nhanh trong 12 giây.",
        timeLimit: 12,
        hearts: 3,
        xpMultiplier: 1.85,
        mechanic: "levitation"
      },
      boss: {
        name: "End City Shulker Lord",
        title: "Thủ Lĩnh Shulker Thành Cổ",
        hp: 150,
        sprite: "shulker",
        taunt: "Vỏ giáp Purpur sẽ mở ra nếu ngươi giải đúng mọi mật mã trên cao!"
      }
    },
    {
      id: "end-midlands",
      order: 65,
      name: "End midlands",
      nameVi: "Trung nguyên End",
      dimension: "end",
      region: "end",
      tier: 4,
      tagline: "Vùng bình nguyên đá End nối liền các hòn đảo và chiến hạm bay.",
      palette: {
        skyTop: "#4c3152",
        skyBottom: "#29182e",
        groundColor: "#d4cc96",
        cardBg: "#1b0f21",
        borderLight: "#cf8ae0",
        borderDark: "#0e0612",
        accent: "#e599ff",
        textPrimary: "#fcf2ff",
        textSecondary: "#d6aee0"
      },
      frameStyle: "purpur",
      ambientEffect: "enderParticles",
      decorType: "end-city",
      iconType: "end",
      hazard: {
        id: "shulker-time",
        name: "Xung lực Shulker",
        description: "Đạn Shulker rút ngắn nhịp thời gian xuống còn 12 giây mỗi lượt.",
        timeLimit: 12,
        hearts: 3,
        xpMultiplier: 1.85,
        mechanic: "shulker-time"
      },
      boss: {
        name: "Shulker Duo",
        title: "Cặp Song Sinh Shulker",
        hp: 145,
        sprite: "shulker",
        taunt: "Hai phát đạn truy đuổi cùng lúc — liệu trí nhớ của ngươi có theo kịp?"
      }
    },
    {
      id: "small-end-islands",
      order: 66,
      name: "Small end islands",
      nameVi: "Quần đảo End nhỏ",
      dimension: "end",
      region: "end",
      tier: 4,
      tagline: "Những mảnh đảo đá End cô độc trôi nổi giữa bầu trời sao hư không.",
      palette: {
        skyTop: "#190c29",
        skyBottom: "#0a0412",
        groundColor: "#c9c089",
        cardBg: "#10071c",
        borderLight: "#b482ff",
        borderDark: "#06020d",
        accent: "#cc99ff",
        textPrimary: "#f7f0ff",
        textSecondary: "#c4abeb"
      },
      frameStyle: "end-stone",
      ambientEffect: "voidStars",
      decorType: "end-island",
      iconType: "end",
      hazard: {
        id: "hardcore-2hp",
        name: "Đảo nhỏ sinh tử",
        description: "Chỉ có 2 tim và 11 giây mỗi câu trên những mảnh đảo chênh vênh; thưởng 2.0x XP.",
        timeLimit: 11,
        hearts: 2,
        xpMultiplier: 2.0,
        mechanic: "hardcore-2hp"
      },
      boss: {
        name: "Endermite Swarm",
        title: "Bầy Bọ Endermite",
        hp: 140,
        sprite: "endermite",
        taunt: "Chậm một nhịp là bầy Endermite sẽ đẩy ngươi khỏi rìa đảo!"
      }
    }
  ]);
})(window.FC);
