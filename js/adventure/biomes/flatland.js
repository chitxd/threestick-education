window.FC = window.FC || {};
(function (FC) {
  'use strict';

  FC.biomes.registerMany([
    {
      id: "plains",
      order: 41,
      name: "Plains",
      nameVi: "Đồng bằng",
      dimension: "overworld",
      region: "flatland",
      tier: 1,
      tagline: "Thảo nguyên rộng mở nơi đội quân Cướp bóc chuẩn bị tập kích.",
      palette: {
        skyTop: "#5ea832",
        skyBottom: "#2f6115",
        groundColor: "#468222",
        cardBg: "#162b10",
        borderLight: "#98db6e",
        borderDark: "#0b1708",
        accent: "#b5f24b",
        textPrimary: "#f4fff0",
        textSecondary: "#b2db9e"
      },
      frameStyle: "oak",
      ambientEffect: "sunbeams",
      decorType: "plains",
      iconType: "plains",
      hazard: {
        id: "mixed-sprint",
        name: "Đột kích Đồng bằng",
        description: "Các dạng câu hỏi luân phiên liên tục trong giới hạn 15 giây mỗi câu.",
        timeLimit: 15,
        hearts: 3,
        xpMultiplier: 1.25,
        mechanic: "mixed-sprint"
      },
      boss: {
        name: "Raid Captain",
        title: "Thủ lĩnh Đột kích",
        hp: 110,
        sprite: "illager",
        taunt: "Tù và tập kích đã vang lên, chuẩn bị đón nhận đội quân!"
      }
    },
    {
      id: "sunflower-plains",
      order: 42,
      name: "Sunflower plains",
      nameVi: "Cánh đồng Hướng Dương",
      dimension: "overworld",
      region: "flatland",
      tier: 1,
      tagline: "Biển hoa hướng dương rực nắng thưởng lớn cho tốc độ phản xạ.",
      palette: {
        skyTop: "#c4a216",
        skyBottom: "#6b5406",
        groundColor: "#96790e",
        cardBg: "#292008",
        borderLight: "#f2d65c",
        borderDark: "#141003",
        accent: "#ffe14d",
        textPrimary: "#fffcf0",
        textSecondary: "#e6d28a"
      },
      frameStyle: "oak",
      ambientEffect: "sunbeams",
      decorType: "sunflower",
      iconType: "sunflower",
      hazard: {
        id: "fast-bonus",
        name: "Ánh dương Tốc độ",
        description: "Trả lời nhanh trong 14 giây để kích hoạt thưởng sát thương và XP.",
        timeLimit: 14,
        hearts: 3,
        xpMultiplier: 1.3,
        mechanic: "fast-bonus"
      },
      boss: {
        name: "Sunburst Creeper",
        title: "Creeper Nổ Nắng",
        hp: 110,
        sprite: "creeper",
        taunt: "Xìii... Nhanh tay lên trước khi ánh nắng phát nổ!"
      }
    },
    {
      id: "snowy-plains",
      order: 43,
      name: "Snowy plains",
      nameVi: "Đồng bằng tuyết",
      dimension: "overworld",
      region: "flatland",
      tier: 2,
      tagline: "Bình nguyên tuyết trắng lạnh giá dưới bước chân Gấu Mẹ hung dữ.",
      palette: {
        skyTop: "#98bdd4",
        skyBottom: "#4b718a",
        groundColor: "#6d94ad",
        cardBg: "#152836",
        borderLight: "#cce6f7",
        borderDark: "#0a151c",
        accent: "#84e8ff",
        textPrimary: "#f2faff",
        textSecondary: "#b5d6eb"
      },
      frameStyle: "snow",
      ambientEffect: "snowfall",
      decorType: "snowy",
      iconType: "snow",
      hazard: {
        id: "frost-timer",
        name: "Bão tuyết Bình nguyên",
        description: "Cơn gió tuyết lạnh buốt rút ngắn đồng hồ còn 12 giây mỗi câu.",
        timeLimit: 12,
        hearts: 3,
        xpMultiplier: 1.35,
        mechanic: "frost-timer"
      },
      boss: {
        name: "Polar Bear Matriarch",
        title: "Gấu Trắng Mẫu hệ",
        hp: 125,
        sprite: "polar-bear",
        taunt: "Đừng hòng bước qua vùng tuyết bảo vệ đàn con của ta!"
      }
    },
    {
      id: "ice-spikes",
      order: 44,
      name: "Ice spikes",
      nameVi: "Cánh đồng Gai Băng",
      dimension: "overworld",
      region: "flatland",
      tier: 4,
      tagline: "Những cột băng nhọn hoắt trừng phạt sai lầm nhưng nhân đôi phần thưởng.",
      palette: {
        skyTop: "#4da8db",
        skyBottom: "#1d5882",
        groundColor: "#2f7cad",
        cardBg: "#0d2236",
        borderLight: "#8ce0ff",
        borderDark: "#06101c",
        accent: "#5cf2ff",
        textPrimary: "#f0fbff",
        textSecondary: "#9bd8f5"
      },
      frameStyle: "packed-ice",
      ambientEffect: "snowfall",
      decorType: "iceberg",
      iconType: "ice",
      hazard: {
        id: "hardcore-2hp",
        name: "Thử thách Gai Băng",
        description: "Chỉ có 2 tim sinh mạng và 12 giây mỗi câu, đổi lại thưởng 2.0x XP!",
        timeLimit: 12,
        hearts: 2,
        xpMultiplier: 2.0,
        mechanic: "hardcore-2hp"
      },
      boss: {
        name: "Ice Spike Stray Lord",
        title: "Chúa tể Xương Gai Băng",
        hp: 140,
        sprite: "stray",
        taunt: "Chỉ với 2 tim, một sai lầm nhỏ cũng đủ khiến ngươi đóng băng!"
      }
    }
  ]);
})(window.FC);
