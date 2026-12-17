/* ==========================================================================
   adventure/biomes/arid.js — Overworld Arid Biomes (Orders 45..51)
   ========================================================================== */
window.FC = window.FC || {};
(function (FC) {
  'use strict';

  FC.biomes.registerMany([
    {
      id: "desert",
      order: 45,
      name: "Desert",
      nameVi: "Sa mạc",
      dimension: "overworld",
      region: "arid",
      tier: 2,
      tagline: "Biển cát vàng mênh mông rực nắng cùng kim tự tháp sa mạc cổ đại.",
      palette: {
        skyTop: "#b5913d",
        skyBottom: "#7d5e21",
        groundColor: "#d9bd71",
        cardBg: "#2e2210",
        borderLight: "#f0d37d",
        borderDark: "#1a1207",
        accent: "#ffd15c",
        textPrimary: "#fff9eb",
        textSecondary: "#ebd69b"
      },
      frameStyle: "sandstone",
      ambientEffect: "sandHaze",
      decorType: "desert",
      iconType: "cactus",
      hazard: {
        id: "hunger-drain",
        name: "Cơn khát sa mạc",
        description: "Nắng gắt làm tiêu hao thể lực nhanh chóng; trả lời trong 13 giây để giữ nhịp.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.35,
        mechanic: "hunger-drain"
      },
      boss: {
        name: "Desert Husk Pharaoh",
        title: "Pharaoh Xác khô Sa mạc",
        hp: 125,
        sprite: "skeleton",
        taunt: "Cát bụi ngàn năm sẽ chôn vùi kẻ quên mặt chữ!"
      }
    },
    {
      id: "savanna",
      order: 46,
      name: "Savanna",
      nameVi: "Thảo nguyên Savanna",
      dimension: "overworld",
      region: "arid",
      tier: 2,
      tagline: "Đồng cỏ vàng úa dưới bóng cây keo tán rộng và ánh nắng xiên chiều.",
      palette: {
        skyTop: "#8f7f38",
        skyBottom: "#5c4f1f",
        groundColor: "#7c7536",
        cardBg: "#292312",
        borderLight: "#d1ba62",
        borderDark: "#171308",
        accent: "#f5c542",
        textPrimary: "#fcf8eb",
        textSecondary: "#dfd29f"
      },
      frameStyle: "terracotta",
      ambientEffect: "sunbeams",
      decorType: "savanna",
      iconType: "savanna",
      hazard: {
        id: "mixed-sprint",
        name: "Cuộc rượt đuổi thảo nguyên",
        description: "Thử thách trắc nghiệm và gõ từ xen kẽ liên tục trong 13 giây mỗi câu.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.35,
        mechanic: "mixed-sprint"
      },
      boss: {
        name: "Savanna Ravager",
        title: "Quái thú Thảo nguyên",
        hp: 125,
        sprite: "ravager",
        taunt: "Tiếng bước chân rung chuyển đồng cỏ đang lao tới!"
      }
    },
    {
      id: "savanna-plateau",
      order: 47,
      name: "Savanna Plateau",
      nameVi: "Cao nguyên Savanna",
      dimension: "overworld",
      region: "arid",
      tier: 2,
      tagline: "Bình nguyên đất đỏ vươn cao đón gió khô và mây chiều rực lửa.",
      palette: {
        skyTop: "#a86e39",
        skyBottom: "#6b411d",
        groundColor: "#8a5a32",
        cardBg: "#2b1a10",
        borderLight: "#e09d5e",
        borderDark: "#180d07",
        accent: "#ff9e44",
        textPrimary: "#fff5ec",
        textSecondary: "#ebc29d"
      },
      frameStyle: "terracotta",
      ambientEffect: "windLines",
      decorType: "savanna",
      iconType: "savanna",
      hazard: {
        id: "hard-typing",
        name: "Gió cao nguyên khắc nghiệt",
        description: "Bắt buộc gõ chính xác từ vựng trong 14 giây giữa luồng gió cao nguyên.",
        timeLimit: 14,
        hearts: 3,
        xpMultiplier: 1.4,
        mechanic: "hard-typing"
      },
      boss: {
        name: "Plateau Phantom",
        title: "Bóng ma Cao nguyên",
        hp: 125,
        sprite: "phantom",
        taunt: "Từ trên tầng mây cao, ta nhìn thấu mọi lỗi chính tả!"
      }
    },
    {
      id: "windswept-savanna",
      order: 48,
      name: "Windswept savanna",
      nameVi: "Thảo nguyên lộng gió",
      dimension: "overworld",
      region: "arid",
      tier: 3,
      tagline: "Vách đá dựng đứng chẻ mây cùng những cơn gió xoáy dữ dội.",
      palette: {
        skyTop: "#7d6a49",
        skyBottom: "#4c3f2a",
        groundColor: "#635742",
        cardBg: "#211d16",
        borderLight: "#b8a178",
        borderDark: "#110e0a",
        accent: "#e8c474",
        textPrimary: "#f9f5ec",
        textSecondary: "#d4c4a3"
      },
      frameStyle: "stone",
      ambientEffect: "windLines",
      decorType: "peaks",
      iconType: "mountain",
      hazard: {
        id: "creaking-gaze",
        name: "Ánh nhìn trong bão gió",
        description: "Giữ tập trung cao độ và hoàn tất đáp án trước 12 giây.",
        timeLimit: 12,
        hearts: 3,
        xpMultiplier: 1.5,
        mechanic: "creaking-gaze"
      },
      boss: {
        name: "Storm Skeleton",
        title: "Xạ thủ Xương Bão gió",
        hp: 130,
        sprite: "skeleton",
        taunt: "Mũi tên nương theo gió lốc sẽ không bao giờ trượt đích!"
      }
    },
    {
      id: "badlands",
      order: 49,
      name: "Badlands",
      nameVi: "Vùng đất xấu Terracotta",
      dimension: "overworld",
      region: "arid",
      tier: 3,
      tagline: "Những dải đất nung cam đỏ xếp tầng rực rỡ giữa hẻm núi khô cằn.",
      palette: {
        skyTop: "#a8472a",
        skyBottom: "#662514",
        groundColor: "#9c4d2d",
        cardBg: "#29120c",
        borderLight: "#e37b54",
        borderDark: "#170905",
        accent: "#ff7747",
        textPrimary: "#fff2ed",
        textSecondary: "#ebb09b"
      },
      frameStyle: "terracotta",
      ambientEffect: "sandHaze",
      decorType: "badlands",
      iconType: "badlands",
      hazard: {
        id: "mixed-sprint",
        name: "Hẻm núi đa biến",
        description: "Câu hỏi đổi dạng liên tục giữa hẻm đất nung trong 12 giây mỗi lượt.",
        timeLimit: 12,
        hearts: 3,
        xpMultiplier: 1.5,
        mechanic: "mixed-sprint"
      },
      boss: {
        name: "Badlands Cave Spider Queen",
        title: "Nữ hoàng Nhện Hầm mỏ",
        hp: 135,
        sprite: "spider",
        taunt: "Mạng nhện vàng trong hầm mỏ bỏ hoang đã giăng kín lối!"
      }
    },
    {
      id: "wooded-badlands",
      order: 50,
      name: "Wooded badlands",
      nameVi: "Cao nguyên đất nung có rừng",
      dimension: "overworld",
      region: "arid",
      tier: 3,
      tagline: "Đỉnh đất nung phân tầng đội mũ rừng sồi khô xanh thẫm.",
      palette: {
        skyTop: "#87442c",
        skyBottom: "#522516",
        groundColor: "#754328",
        cardBg: "#24130d",
        borderLight: "#cc7654",
        borderDark: "#140905",
        accent: "#f28c4b",
        textPrimary: "#fff4ed",
        textSecondary: "#e0b39d"
      },
      frameStyle: "terracotta",
      ambientEffect: "sandHaze",
      decorType: "badlands",
      iconType: "badlands",
      hazard: {
        id: "timer",
        name: "Bụi đỏ hẻm núi",
        description: "Đếm ngược gấp gáp chỉ 11 giây mỗi câu hỏi trên đỉnh đất nung.",
        timeLimit: 11,
        hearts: 3,
        xpMultiplier: 1.5,
        mechanic: "timer"
      },
      boss: {
        name: "Canyon Pillager",
        title: "Kẻ cướp Hẻm núi",
        hp: 130,
        sprite: "illager",
        taunt: "Nộp toàn bộ kinh nghiệm nếu không giải nổi mật mã!"
      }
    },
    {
      id: "eroded-badlands",
      order: 51,
      name: "Eroded badlands",
      nameVi: "Tháp đất nung xói mòn",
      dimension: "overworld",
      region: "arid",
      tier: 3,
      tagline: "Các cột tháp terracotta nhọn hoắt cháy nắng như ngọn lửa hóa đá.",
      palette: {
        skyTop: "#b8551a",
        skyBottom: "#70300c",
        groundColor: "#a64c19",
        cardBg: "#2b1307",
        borderLight: "#f08a46",
        borderDark: "#170903",
        accent: "#ff9b3d",
        textPrimary: "#fff4eb",
        textSecondary: "#f0bc92"
      },
      frameStyle: "terracotta",
      ambientEffect: "sandHaze",
      decorType: "badlands",
      iconType: "badlands",
      hazard: {
        id: "heat-wave",
        name: "Sóng nhiệt tháp đỏ",
        description: "Nhiệt độ thiêu đốt ép giới hạn trả lời xuống còn 10 giây mỗi câu.",
        timeLimit: 10,
        hearts: 3,
        xpMultiplier: 1.6,
        mechanic: "heat-wave"
      },
      boss: {
        name: "Terracotta Golem",
        title: "Người khổng lồ Đất nung",
        hp: 135,
        sprite: "golem",
        taunt: "Thân xác nung dưới mặt trời ngàn độ không dễ bị khuất phục!"
      }
    }
  ]);
})(window.FC);
