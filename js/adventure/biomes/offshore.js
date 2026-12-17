window.FC = window.FC || {};
(function (FC) {
  'use strict';

  FC.biomes.registerMany([
    {
      id: "ocean",
      order: 1,
      name: "Ocean",
      nameVi: "Đại dương",
      dimension: "overworld",
      region: "offshore",
      tier: 1,
      tagline: "Vùng biển xanh mênh mông khởi đầu hành trình vượt sóng.",
      palette: {
        skyTop: "#1d6fa5",
        skyBottom: "#0e3e63",
        groundColor: "#144f7a",
        cardBg: "#0f2e47",
        borderLight: "#5bb9eb",
        borderDark: "#071a2b",
        accent: "#38d2ff",
        textPrimary: "#eef8ff",
        textSecondary: "#9fd6f4"
      },
      frameStyle: "prismarine",
      ambientEffect: "bubbles",
      decorType: "ocean",
      iconType: "ocean",
      hazard: {
        id: "timer",
        name: "Dòng hải lưu",
        description: "Trả lời trước khi hết 15 giây mỗi câu dưới dòng nước biển.",
        timeLimit: 15,
        hearts: 3,
        xpMultiplier: 1.25,
        mechanic: "timer"
      },
      boss: {
        name: "Drowned Scout",
        title: "Trinh sát Chết đuối",
        hp: 100,
        sprite: "drowned",
        taunt: "Đáy đại dương đang chờ đón kẻ chậm chân!"
      }
    },
    {
      id: "deep-ocean",
      order: 2,
      name: "Deep ocean",
      nameVi: "Đại dương sâu",
      dimension: "overworld",
      region: "offshore",
      tier: 2,
      tagline: "Vực thẳm tối tăm nơi khe magma sục sôi dưới đáy biển.",
      palette: {
        skyTop: "#0b2c4d",
        skyBottom: "#051426",
        groundColor: "#0a223b",
        cardBg: "#0a1d33",
        borderLight: "#3b76a8",
        borderDark: "#040d17",
        accent: "#ff8c42",
        textPrimary: "#edf5ff",
        textSecondary: "#93bce0"
      },
      frameStyle: "stone",
      ambientEffect: "magmaPull",
      decorType: "magma",
      iconType: "ocean",
      hazard: {
        id: "magma-pull",
        name: "Xoáy nước Magma",
        description: "Lực hút từ khe đá nóng khiến thời gian chỉ còn 13 giây mỗi câu.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.3,
        mechanic: "magma-pull"
      },
      boss: {
        name: "Abyssal Drowned",
        title: "Kẻ Chết đuối Vực thẳm",
        hp: 115,
        sprite: "drowned",
        taunt: "Luồng xoáy magma sẽ kéo ngươi xuống đáy sâu!"
      }
    },
    {
      id: "warm-ocean",
      order: 3,
      name: "Warm ocean",
      nameVi: "Đại dương ấm",
      dimension: "overworld",
      region: "offshore",
      tier: 1,
      tagline: "Rạn san hô rực rỡ sắc màu nhưng ẩn chứa gai độc cá nóc.",
      palette: {
        skyTop: "#18a4bc",
        skyBottom: "#0d5d73",
        groundColor: "#147b8c",
        cardBg: "#0c3845",
        borderLight: "#5ce1e6",
        borderDark: "#062029",
        accent: "#ff7eb6",
        textPrimary: "#f0fcff",
        textSecondary: "#9ae3ee"
      },
      frameStyle: "prismarine",
      ambientEffect: "bubbles",
      decorType: "coral",
      iconType: "coral",
      hazard: {
        id: "puffer-thorns",
        name: "Gai độc Cá nóc",
        description: "Trả lời sai sẽ bị gai độc phản công dữ dội trong 15 giây suy nghĩ.",
        timeLimit: 15,
        hearts: 3,
        xpMultiplier: 1.25,
        mechanic: "puffer-thorns"
      },
      boss: {
        name: "Giant Pufferfish",
        title: "Cá nóc Khổng lồ",
        hp: 100,
        sprite: "pufferfish",
        taunt: "Đụng vào rạn san hô là lãnh đủ gai độc đấy!"
      }
    },
    {
      id: "lukewarm-ocean",
      order: 4,
      name: "Lukewarm ocean",
      nameVi: "Biển ôn hòa",
      dimension: "overworld",
      region: "offshore",
      tier: 1,
      tagline: "Làn nước êm đềm nhưng sương mù biển che khuất gợi ý.",
      palette: {
        skyTop: "#1c7c94",
        skyBottom: "#0e4759",
        groundColor: "#145b6e",
        cardBg: "#0c2f3b",
        borderLight: "#54bdd4",
        borderDark: "#061921",
        accent: "#4be3c1",
        textPrimary: "#eefaff",
        textSecondary: "#98d4e0"
      },
      frameStyle: "sandstone",
      ambientEffect: "bubbles",
      decorType: "ocean",
      iconType: "ocean",
      hazard: {
        id: "hide-hint",
        name: "Sóng khuất dấu",
        description: "Gợi ý hỗ trợ bị ẩn đi giữa dòng nước đục trong vòng 15 giây.",
        timeLimit: 15,
        hearts: 3,
        xpMultiplier: 1.25,
        mechanic: "hide-hint"
      },
      boss: {
        name: "Trident Drowned",
        title: "Chiến binh Đinh ba",
        hp: 105,
        sprite: "drowned",
        taunt: "Không có gợi ý đâu, hãy tự mình đón mũi đinh ba!"
      }
    },
    {
      id: "deep-lukewarm-ocean",
      order: 5,
      name: "Deep lukewarm ocean",
      nameVi: "Biển sâu ôn hòa",
      dimension: "overworld",
      region: "offshore",
      tier: 2,
      tagline: "Đền đài Hải dương uy nghi canh giữ bởi tia mắt Hộ vệ.",
      palette: {
        skyTop: "#0f4c5c",
        skyBottom: "#072630",
        groundColor: "#0c3a47",
        cardBg: "#0a252e",
        borderLight: "#3fa3b5",
        borderDark: "#041217",
        accent: "#ffd166",
        textPrimary: "#effaff",
        textSecondary: "#95cad6"
      },
      frameStyle: "prismarine",
      ambientEffect: "bubbles",
      decorType: "monument",
      iconType: "monument",
      hazard: {
        id: "mining-fatigue",
        name: "Mệt mỏi Đền biển",
        description: "Lời nguyền Hộ vệ làm chậm phản xạ với giới hạn 14 giây mỗi câu.",
        timeLimit: 14,
        hearts: 3,
        xpMultiplier: 1.3,
        mechanic: "mining-fatigue"
      },
      boss: {
        name: "Monument Guardian",
        title: "Hộ vệ Đền Hải dương",
        hp: 120,
        sprite: "guardian",
        taunt: "Ánh nhìn tia laser sẽ khiến trí óc ngươi tê liệt!"
      }
    },
    {
      id: "cold-ocean",
      order: 6,
      name: "Cold ocean",
      nameVi: "Biển lạnh",
      dimension: "overworld",
      region: "offshore",
      tier: 2,
      tagline: "Dòng hải lưu giá rét làm tê buốt từng giây suy nghĩ.",
      palette: {
        skyTop: "#163b6b",
        skyBottom: "#0b1e3b",
        groundColor: "#112f57",
        cardBg: "#0c203d",
        borderLight: "#4c82c4",
        borderDark: "#050f1f",
        accent: "#6ec1ff",
        textPrimary: "#eef6ff",
        textSecondary: "#9dc1eb"
      },
      frameStyle: "stone",
      ambientEffect: "bubbles",
      decorType: "ocean",
      iconType: "ocean",
      hazard: {
        id: "frost-timer",
        name: "Hải lưu Băng giá",
        description: "Cái lạnh cắt da siết chặt đồng hồ đếm ngược còn 14 giây.",
        timeLimit: 14,
        hearts: 3,
        xpMultiplier: 1.3,
        mechanic: "frost-timer"
      },
      boss: {
        name: "Frost Drowned",
        title: "Thủy quái Băng lạnh",
        hp: 115,
        sprite: "drowned",
        taunt: "Cơn rét từ biển sâu sẽ đóng băng từng nhịp tim của ngươi!"
      }
    },
    {
      id: "deep-cold-ocean",
      order: 7,
      name: "Deep cold ocean",
      nameVi: "Biển sâu lạnh giá",
      dimension: "overworld",
      region: "offshore",
      tier: 3,
      tagline: "Pháo đài ngầm u tối nơi Cổ Hộ vệ tăng tốc áp lực vực sâu.",
      palette: {
        skyTop: "#0a1d3b",
        skyBottom: "#040c1c",
        groundColor: "#081730",
        cardBg: "#071326",
        borderLight: "#3b659e",
        borderDark: "#020710",
        accent: "#5ce1ff",
        textPrimary: "#eef5ff",
        textSecondary: "#8fb3e0"
      },
      frameStyle: "prismarine",
      ambientEffect: "bubbles",
      decorType: "monument",
      iconType: "monument",
      hazard: {
        id: "abyss-accel",
        name: "Áp suất Vực sâu",
        description: "Thời gian trôi nhanh hơn dưới đáy lạnh với 13 giây quyết định.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.4,
        mechanic: "abyss-accel"
      },
      boss: {
        name: "Cold Elder Guardian",
        title: "Cổ Hộ vệ Biển Lạnh",
        hp: 130,
        sprite: "guardian",
        taunt: "Áp suất nghìn mét sẽ nghiền nát sự do dự của ngươi!"
      }
    },
    {
      id: "frozen-ocean",
      order: 8,
      name: "Frozen ocean",
      nameVi: "Đại dương đóng băng",
      dimension: "overworld",
      region: "offshore",
      tier: 2,
      tagline: "Mặt biển phủ đầy tảng băng trôi khiến các lựa chọn trơn trượt.",
      palette: {
        skyTop: "#6fb3d6",
        skyBottom: "#386b8a",
        groundColor: "#4884a8",
        cardBg: "#122b40",
        borderLight: "#a6dcf5",
        borderDark: "#081624",
        accent: "#7ce8ff",
        textPrimary: "#f2fbff",
        textSecondary: "#a7d9f0"
      },
      frameStyle: "ice",
      ambientEffect: "snowfall",
      decorType: "iceberg",
      iconType: "ice",
      hazard: {
        id: "slippery-shuffle",
        name: "Băng trơn Đảo chiều",
        description: "Mặt băng trơn trượt khiến vị trí đáp án bị xáo trộn sau mỗi 14 giây.",
        timeLimit: 14,
        hearts: 3,
        xpMultiplier: 1.3,
        mechanic: "slippery-shuffle"
      },
      boss: {
        name: "Arctic Polar Bear",
        title: "Gấu Bắc Cực Lãnh chúa",
        hp: 120,
        sprite: "polar-bear",
        taunt: "Đừng hòng đứng vững trên tảng băng của ta!"
      }
    },
    {
      id: "deep-frozen-ocean",
      order: 9,
      name: "Deep frozen ocean",
      nameVi: "Biển sâu băng giá",
      dimension: "overworld",
      region: "offshore",
      tier: 3,
      tagline: "Lòng biển đóng băng vĩnh cửu bị Cổ Hộ vệ Băng giá thống trị.",
      palette: {
        skyTop: "#102a47",
        skyBottom: "#071424",
        groundColor: "#0c2038",
        cardBg: "#09182b",
        borderLight: "#4c88bd",
        borderDark: "#030a14",
        accent: "#8be9fd",
        textPrimary: "#f0f7ff",
        textSecondary: "#99c3e8"
      },
      frameStyle: "packed-ice",
      ambientEffect: "none",
      decorType: "iceberg",
      iconType: "ice",
      hazard: {
        id: "mining-fatigue",
        name: "Sương giá Tê liệt",
        description: "Khí lạnh thấu xương kết hợp lời nguyền Cổ Hộ vệ giới hạn 12 giây.",
        timeLimit: 12,
        hearts: 3,
        xpMultiplier: 1.4,
        mechanic: "mining-fatigue"
      },
      boss: {
        name: "Iceberg Elder Guardian",
        title: "Cổ Hộ vệ Núi Băng",
        hp: 135,
        sprite: "guardian",
        taunt: "Dưới lớp băng dày nghìn năm, không ai thoát khỏi mắt ta!"
      }
    },
    {
      id: "mushroom-fields",
      order: 10,
      name: "Mushroom fields",
      nameVi: "Đảo Nấm",
      dimension: "overworld",
      region: "offshore",
      tier: 2,
      tagline: "Hòn đảo kỳ bí phủ đầy khuẩn ty và bào tử nấm hồi phục sinh lực.",
      palette: {
        skyTop: "#6f6270",
        skyBottom: "#3d333e",
        groundColor: "#574959",
        cardBg: "#261e29",
        borderLight: "#b59eb8",
        borderDark: "#140e17",
        accent: "#ff6b8b",
        textPrimary: "#fcf5ff",
        textSecondary: "#d8bede"
      },
      frameStyle: "mycelium",
      ambientEffect: "spores",
      decorType: "mushroom",
      iconType: "mushroom",
      hazard: {
        id: "heal-streak",
        name: "Bào tử Hồi sinh",
        description: "Chuỗi trả lời đúng giúp hồi phục tim trong 16 giây mỗi câu.",
        timeLimit: 16,
        hearts: 3,
        xpMultiplier: 1.25,
        mechanic: "heal-streak"
      },
      boss: {
        name: "Giant Mooshroom",
        title: "Bò Nấm Khổng lồ",
        hp: 120,
        sprite: "mooshroom",
        taunt: "Hãy thử thách bản lĩnh trước làn bào tử huyền bí!"
      }
    }
  ]);
})(window.FC);
