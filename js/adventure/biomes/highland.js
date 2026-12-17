window.FC = window.FC || {};
(function (FC) {
  'use strict';

  FC.biomes.registerMany([
    {
      id: "jagged-peaks",
      order: 11,
      name: "Jagged peaks",
      nameVi: "Đỉnh núi lởm chởm",
      dimension: "overworld",
      region: "highland",
      tier: 3,
      tagline: "Những đỉnh đá sắc nhọn vươn thẳng lên tầng mây lộng gió.",
      palette: {
        skyTop: "#7b8f9e",
        skyBottom: "#3d4d59",
        groundColor: "#546573",
        cardBg: "#1c262e",
        borderLight: "#b4c6d4",
        borderDark: "#0d1317",
        accent: "#88d4ff",
        textPrimary: "#f2f7fa",
        textSecondary: "#b8cad6"
      },
      frameStyle: "stone",
      ambientEffect: "windLines",
      decorType: "peaks",
      iconType: "mountain",
      hazard: {
        id: "timer",
        name: "Gió rít Đỉnh núi",
        description: "Không khí loãng trên đỉnh cao chỉ cho phép 12 giây mỗi câu.",
        timeLimit: 12,
        hearts: 3,
        xpMultiplier: 1.4,
        mechanic: "timer"
      },
      boss: {
        name: "Alpine Goat King",
        title: "Vua Dê Núi Đỉnh cao",
        hp: 125,
        sprite: "goat",
        taunt: "Một cú húc từ vách đá sẽ tiễn kẻ yếu ớt xuống vực!"
      }
    },
    {
      id: "frozen-peaks",
      order: 12,
      name: "Frozen peaks",
      nameVi: "Đỉnh núi băng giá",
      dimension: "overworld",
      region: "highland",
      tier: 3,
      tagline: "Khối băng hà khổng lồ đóng cứng mọi thanh âm trên chóp núi.",
      palette: {
        skyTop: "#6baed6",
        skyBottom: "#306485",
        groundColor: "#4682a6",
        cardBg: "#132a3d",
        borderLight: "#a6dcfa",
        borderDark: "#08141f",
        accent: "#72f2ff",
        textPrimary: "#f0faff",
        textSecondary: "#a3d5f0"
      },
      frameStyle: "packed-ice",
      ambientEffect: "powderSnowFrost",
      decorType: "peaks",
      iconType: "ice",
      hazard: {
        id: "frost-timer",
        name: "Băng phong Chóp núi",
        description: "Sương tuyết mù mịt siết chặt thời gian trả lời còn 12 giây.",
        timeLimit: 12,
        hearts: 3,
        xpMultiplier: 1.4,
        mechanic: "frost-timer"
      },
      boss: {
        name: "Glacial Stray",
        title: "Xạ thủ Băng hà",
        hp: 125,
        sprite: "stray",
        taunt: "Mũi tên băng giá của ta luôn găm trúng kẻ chậm chạp!"
      }
    },
    {
      id: "stony-peaks",
      order: 13,
      name: "Stony peaks",
      nameVi: "Đỉnh núi đá trọc",
      dimension: "overworld",
      region: "highland",
      tier: 2,
      tagline: "Dãy núi đá xám trơ trọi rung chuyển bởi bước chân quái thú.",
      palette: {
        skyTop: "#8c8a85",
        skyBottom: "#4a4845",
        groundColor: "#66645f",
        cardBg: "#242321",
        borderLight: "#bfbdb6",
        borderDark: "#121110",
        accent: "#f5b841",
        textPrimary: "#faf9f5",
        textSecondary: "#ccc9c0"
      },
      frameStyle: "stone",
      ambientEffect: "windLines",
      decorType: "peaks",
      iconType: "mountain",
      hazard: {
        id: "shake-warning",
        name: "Địa chấn Núi đá",
        description: "Mặt đất rung lắc khi thời gian cạn dần trong giới hạn 13 giây.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.3,
        mechanic: "shake-warning"
      },
      boss: {
        name: "Stone Ravager",
        title: "Quái thú Húc đá",
        hp: 125,
        sprite: "ravager",
        taunt: "Mặt núi đá sẽ rung chuyển dưới cặp sừng của ta!"
      }
    },
    {
      id: "meadow",
      order: 14,
      name: "Meadow",
      nameVi: "Thảo nguyên núi cao",
      dimension: "overworld",
      region: "highland",
      tier: 1,
      tagline: "Triền cỏ xanh ngập tràn hoa dại và những đàn ong cần mẫn.",
      palette: {
        skyTop: "#5fa34b",
        skyBottom: "#2f5c23",
        groundColor: "#447a34",
        cardBg: "#162e18",
        borderLight: "#98db7f",
        borderDark: "#0b1a0c",
        accent: "#ffd93d",
        textPrimary: "#f4fff2",
        textSecondary: "#b0e0a8"
      },
      frameStyle: "oak",
      ambientEffect: "sunbeams",
      decorType: "meadow",
      iconType: "flower",
      hazard: {
        id: "angry-bees",
        name: "Bầy ong Phẫn nộ",
        description: "Trả lời sai sẽ chọc giận đàn ong tấn công trong 14 giây mỗi câu.",
        timeLimit: 14,
        hearts: 3,
        xpMultiplier: 1.25,
        mechanic: "angry-bees"
      },
      boss: {
        name: "Meadow Queen Bee",
        title: "Ong Chúa Thảo nguyên",
        hp: 105,
        sprite: "bee",
        taunt: "Đừng làm kinh động vườn hoa của đàn ong chúng ta!"
      }
    },
    {
      id: "cherry-grove",
      order: 15,
      name: "Cherry grove",
      nameVi: "Rừng Hoa Anh Đào",
      dimension: "overworld",
      region: "highland",
      tier: 1,
      tagline: "Cánh hoa anh đào bay trong gió mang lại nguồn cảm hứng dồi dào.",
      palette: {
        skyTop: "#e89cb8",
        skyBottom: "#964f6b",
        groundColor: "#bd6d8c",
        cardBg: "#2e1623",
        borderLight: "#ffc7dc",
        borderDark: "#1a0a13",
        accent: "#ff85b3",
        textPrimary: "#fff2f7",
        textSecondary: "#f2bfd3"
      },
      frameStyle: "cherry",
      ambientEffect: "cherryPetals",
      decorType: "cherry",
      iconType: "cherry",
      hazard: {
        id: "xp-boost",
        name: "Phúc lành Anh đào",
        description: "Làn hoa rơi tăng 1.5x kinh nghiệm nhận được trong 16 giây mỗi câu.",
        timeLimit: 16,
        hearts: 3,
        xpMultiplier: 1.5,
        mechanic: "xp-boost"
      },
      boss: {
        name: "Sakura Guardian",
        title: "Người đá Hoa Đào",
        hp: 110,
        sprite: "golem",
        taunt: "Hãy chứng minh tâm trí tĩnh tại giữa rừng hoa rơi!"
      }
    },
    {
      id: "grove",
      order: 16,
      name: "Grove",
      nameVi: "Rừng thông tuyết sườn núi",
      dimension: "overworld",
      region: "highland",
      tier: 2,
      tagline: "Rừng vân sam cổ thụ phủ tuyết xốp ẩn chứa bẫy lún lạnh giá.",
      palette: {
        skyTop: "#2e473b",
        skyBottom: "#15241d",
        groundColor: "#21362c",
        cardBg: "#12211b",
        borderLight: "#6ba388",
        borderDark: "#08120e",
        accent: "#88e3b9",
        textPrimary: "#f0fff8",
        textSecondary: "#a2cfb8"
      },
      frameStyle: "spruce",
      ambientEffect: "powderSnowFrost",
      decorType: "pine",
      iconType: "spruce",
      hazard: {
        id: "powder-snow",
        name: "Bẫy Tuyết xốp",
        description: "Lớp tuyết mịn làm mờ tầm nhìn và rút ngắn thời gian còn 13 giây.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.3,
        mechanic: "powder-snow"
      },
      boss: {
        name: "Frost Wolf Alpha",
        title: "Sói Đầu đàn Tuyết trắng",
        hp: 120,
        sprite: "wolf",
        taunt: "Bầy sói sườn núi đã đánh hơi thấy bước chân ngươi!"
      }
    },
    {
      id: "snowy-slopes",
      order: 17,
      name: "Snowy slopes",
      nameVi: "Sườn dốc tuyết phủ",
      dimension: "overworld",
      region: "highland",
      tier: 2,
      tagline: "Triền dốc tuyết trắng nơi dê núi lao xuống như trận tuyết lở.",
      palette: {
        skyTop: "#90b8d1",
        skyBottom: "#466f8a",
        groundColor: "#618fab",
        cardBg: "#162a38",
        borderLight: "#c5e4f7",
        borderDark: "#0b161f",
        accent: "#7ee8fa",
        textPrimary: "#f4fbff",
        textSecondary: "#b5d6eb"
      },
      frameStyle: "snow",
      ambientEffect: "snowfall",
      decorType: "snowy",
      iconType: "snow",
      hazard: {
        id: "ram-shake",
        name: "Cú húc Tuyết lở",
        description: "Chấn động bất ngờ làm rung màn hình trong giới hạn 13 giây.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.3,
        mechanic: "ram-shake"
      },
      boss: {
        name: "Ramming Mountain Goat",
        title: "Dê Núi Lao Dốc",
        hp: 120,
        sprite: "goat",
        taunt: "Hãy coi chừng cú húc bất thình lình trên sườn tuyết!"
      }
    },
    {
      id: "windswept-hills",
      order: 18,
      name: "Windswept hills",
      nameVi: "Đồi lộng gió",
      dimension: "overworld",
      region: "highland",
      tier: 2,
      tagline: "Những ngọn đồi đá xanh rêu bị gió lốc thổi nghiêng ngả.",
      palette: {
        skyTop: "#5e7463",
        skyBottom: "#2e3d32",
        groundColor: "#46594b",
        cardBg: "#18241b",
        borderLight: "#98b59e",
        borderDark: "#0b120d",
        accent: "#a5e887",
        textPrimary: "#f2faf4",
        textSecondary: "#b2ccb8"
      },
      frameStyle: "stone",
      ambientEffect: "windLines",
      decorType: "peaks",
      iconType: "mountain",
      hazard: {
        id: "wind-sway",
        name: "Gió lốc Chao đảo",
        description: "Cơn gió mạnh làm các thẻ đáp án lay động trong 13 giây suy nghĩ.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.3,
        mechanic: "wind-sway"
      },
      boss: {
        name: "Wind Illusioner",
        title: "Ảo thuật gia Cuồng phong",
        hp: 125,
        sprite: "illager",
        taunt: "Gió núi sẽ thổi bay mọi ảo tưởng tự tin của ngươi!"
      }
    },
    {
      id: "windswept-gravelly-hills",
      order: 19,
      name: "Windswept gravelly hills",
      nameVi: "Đồi sỏi lộng gió",
      dimension: "overworld",
      region: "highland",
      tier: 2,
      tagline: "Sườn đồi sỏi đá sạt lở liên tục cuốn trôi từng giây quý giá.",
      palette: {
        skyTop: "#6b6967",
        skyBottom: "#363533",
        groundColor: "#52504e",
        cardBg: "#1f1e1d",
        borderLight: "#adaaa6",
        borderDark: "#0f0e0e",
        accent: "#f2a65a",
        textPrimary: "#f7f6f5",
        textSecondary: "#c4c1bd"
      },
      frameStyle: "stone",
      ambientEffect: "fallingGravel",
      decorType: "gravel",
      iconType: "mountain",
      hazard: {
        id: "gravel-accel",
        name: "Sạt lở Đá sỏi",
        description: "Đá sỏi rơi dồn dập khiến đồng hồ 13 giây trôi nhanh hơn.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.3,
        mechanic: "gravel-accel"
      },
      boss: {
        name: "Gravel Golem",
        title: "Người đá Sỏi lở",
        hp: 125,
        sprite: "golem",
        taunt: "Mỗi giây chần chừ, sườn sỏi lại sụp xuống thêm một tấc!"
      }
    },
    {
      id: "windswept-forest",
      order: 20,
      name: "Windswept forest",
      nameVi: "Rừng đồi lộng gió",
      dimension: "overworld",
      region: "highland",
      tier: 2,
      tagline: "Tán rừng thưa trên đỉnh đồi chìm trong sương mù mờ ảo.",
      palette: {
        skyTop: "#4a6b46",
        skyBottom: "#223820",
        groundColor: "#365233",
        cardBg: "#142413",
        borderLight: "#85b380",
        borderDark: "#0a1209",
        accent: "#9be564",
        textPrimary: "#f2faf0",
        textSecondary: "#aad1a5"
      },
      frameStyle: "spruce",
      ambientEffect: "windLines",
      decorType: "forest",
      iconType: "tree",
      hazard: {
        id: "mist-fade",
        name: "Sương mù Phai nhạt",
        description: "Màn sương rừng làm mờ chữ câu hỏi nếu không trả lời trong 13 giây.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.3,
        mechanic: "mist-fade"
      },
      boss: {
        name: "Highland Sniper",
        title: "Xạ thủ Xương Cao nguyên",
        hp: 120,
        sprite: "skeleton",
        taunt: "Trong làn sương mù này, cung tên của ta không bao giờ trượt!"
      }
    }
  ]);
})(window.FC);
