/* ==========================================================================
   adventure/biomes/wetland.js — Overworld: Wetland (7 biomes, orders 34..40)
   ========================================================================== */
window.FC = window.FC || {};
(function (FC) {
  'use strict';
  FC.biomes.registerMany([
    {
      id: "river",
      order: 34,
      name: "River",
      nameVi: "Dòng sông",
      dimension: "overworld",
      region: "wetland",
      tier: 1,
      tagline: "Dòng nước ngọt uốn lượn chia cắt các lục địa, nơi cá hồi và Drowned rình rập.",
      palette: {
        skyTop: "#2980b9",
        skyBottom: "#174b70",
        groundColor: "#1b5882",
        cardBg: "#0d293d",
        borderLight: "#66c2f5",
        borderDark: "#06131c",
        accent: "#5ce1ff",
        textPrimary: "#eefaff",
        textSecondary: "#a8dcf5"
      },
      frameStyle: "oak",
      ambientEffect: "bubbles",
      decorType: "river",
      iconType: "water",
      hazard: {
        id: "timer",
        name: "Nước Chảy Xiết",
        description: "Vượt qua dòng nước xiết bằng cách trả lời trong 14 giây mỗi câu.",
        timeLimit: 14,
        hearts: 3,
        xpMultiplier: 1.2,
        mechanic: "timer"
      },
      boss: {
        name: "River Drowned",
        title: "Chết Đuối Dòng Sông",
        hp: 105,
        sprite: "drowned",
        taunt: "Dòng sông này sẽ cuốn trôi những ai quên nghĩa từ vựng!"
      }
    },
    {
      id: "frozen-river",
      order: 35,
      name: "Frozen river",
      nameVi: "Dòng sông đóng băng",
      dimension: "overworld",
      region: "wetland",
      tier: 2,
      tagline: "Mặt sông kết băng xanh biếc dễ nứt vỡ dưới bước chân người lữ hành.",
      palette: {
        skyTop: "#649cb5",
        skyBottom: "#315b70",
        groundColor: "#3c6f87",
        cardBg: "#152a36",
        borderLight: "#9be0fc",
        borderDark: "#09141a",
        accent: "#9ef0ff",
        textPrimary: "#f0fbff",
        textSecondary: "#b8e6f7"
      },
      frameStyle: "ice",
      ambientEffect: "snowfall",
      decorType: "iceberg",
      iconType: "ice",
      hazard: {
        id: "ice-crack",
        name: "Mặt Băng Nứt Vỡ",
        description: "Mỗi câu trả lời chậm hoặc sai làm nứt mặt băng; hoàn thành trong 13 giây.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.3,
        mechanic: "ice-crack"
      },
      boss: {
        name: "Ice River Drowned",
        title: "Kẻ Chết Đuối Sông Băng",
        hp: 120,
        sprite: "drowned",
        taunt: "Lớp băng dưới chân ngươi đang rạn nứt theo từng giây đếm ngược!"
      }
    },
    {
      id: "swamp",
      order: 36,
      name: "Swamp",
      nameVi: "Đầm lầy",
      dimension: "overworld",
      region: "wetland",
      tier: 2,
      tagline: "Vùng nước đục phủ bèo tấm và đom đóm lập lòe quanh túp lều phù thủy.",
      palette: {
        skyTop: "#435737",
        skyBottom: "#26331e",
        groundColor: "#2d3d24",
        cardBg: "#151d10",
        borderLight: "#8eb86e",
        borderDark: "#090d07",
        accent: "#b5f26b",
        textPrimary: "#f2ffeb",
        textSecondary: "#bddba6"
      },
      frameStyle: "mud",
      ambientEffect: "fireflies",
      decorType: "swamp",
      iconType: "swamp",
      hazard: {
        id: "swamp-poison",
        name: "Chướng Khí Đầm Lầy",
        description: "Trả lời sai sẽ kích hoạt độc tố đầm lầy rút máu; giới hạn 14 giây mỗi câu.",
        timeLimit: 14,
        hearts: 3,
        xpMultiplier: 1.35,
        mechanic: "swamp-poison"
      },
      boss: {
        name: "Swamp Witch",
        title: "Phù Thủy Đầm Lầy",
        hp: 125,
        sprite: "witch",
        taunt: "Hít một hơi chướng khí đi, rồi thử đọc đúng từ vựng xem nào!"
      }
    },
    {
      id: "mangrove-swamp",
      order: 37,
      name: "Mangrove swamp",
      nameVi: "Đầm lầy Rừng Đước",
      dimension: "overworld",
      region: "wetland",
      tier: 3,
      tagline: "Rễ đước đỏ thẫm đan xen giữa lớp bùn lầy đặc quánh và bầy ếch đầm lầy.",
      palette: {
        skyTop: "#5c2828",
        skyBottom: "#361515",
        groundColor: "#421b1b",
        cardBg: "#210c0c",
        borderLight: "#c76b6b",
        borderDark: "#100505",
        accent: "#ff8c7a",
        textPrimary: "#fff0ed",
        textSecondary: "#e6b3ab"
      },
      frameStyle: "mud",
      ambientEffect: "fireflies",
      decorType: "mangrove",
      iconType: "swamp",
      hazard: {
        id: "mud-slow",
        name: "Bùn Lầy Rễ Đước",
        description: "Lớp bùn sâu làm chậm nhịp phản ứng; giữ vững phong độ trong 14 giây mỗi câu.",
        timeLimit: 14,
        hearts: 3,
        xpMultiplier: 1.45,
        mechanic: "mud-slow"
      },
      boss: {
        name: "Mud Slime King",
        title: "Vua Slime Bùn Lầy",
        hp: 130,
        sprite: "slime",
        taunt: "Bước chân càng lún sâu trong bùn, ngươi càng khó thoát khỏi ta!"
      }
    },
    {
      id: "beach",
      order: 38,
      name: "Beach",
      nameVi: "Bãi biển cát vàng",
      dimension: "overworld",
      region: "wetland",
      tier: 1,
      tagline: "Bãi cát vàng óng ánh sóng vỗ, nơi những rương kho báu chôn vùi mang lại XP gấp đôi.",
      palette: {
        skyTop: "#c4ab5e",
        skyBottom: "#6e5c2c",
        groundColor: "#78632e",
        cardBg: "#2b220e",
        borderLight: "#f5d77f",
        borderDark: "#140f05",
        accent: "#ffe066",
        textPrimary: "#fffbeb",
        textSecondary: "#f0d999"
      },
      frameStyle: "sandstone",
      ambientEffect: "sunbeams",
      decorType: "beach",
      iconType: "beach",
      hazard: {
        id: "treasure-x2",
        name: "Kho Báu Bãi Cát",
        description: "Nhân đôi (2.0x) lượng XP thu được khi chiến thắng trong 15 giây mỗi câu.",
        timeLimit: 15,
        hearts: 3,
        xpMultiplier: 2.0,
        mechanic: "treasure-x2"
      },
      boss: {
        name: "Treasure Skeleton",
        title: "Bộ Xương Giữ Kho Báu",
        hp: 110,
        sprite: "skeleton",
        taunt: "Kho báu hải tặc chỉ thuộc về người giải mã đúng toàn bộ từ vựng!"
      }
    },
    {
      id: "snowy-beach",
      order: 39,
      name: "Snowy beach",
      nameVi: "Bãi biển tuyết",
      dimension: "overworld",
      region: "wetland",
      tier: 2,
      tagline: "Bờ cát phủ tuyết trắng gặp làn nước biển buốt giá dưới bầu trời xám bạc.",
      palette: {
        skyTop: "#7b9aad",
        skyBottom: "#3a5466",
        groundColor: "#466378",
        cardBg: "#182530",
        borderLight: "#b4d6eb",
        borderDark: "#0b1218",
        accent: "#8ee6ff",
        textPrimary: "#f2faff",
        textSecondary: "#bedbed"
      },
      frameStyle: "snow",
      ambientEffect: "snowfall",
      decorType: "snowy",
      iconType: "snow",
      hazard: {
        id: "frost-timer",
        name: "Gió Biển Băng Giá",
        description: "Cơn gió biển lạnh cóng giới hạn thời gian trả lời còn 13 giây mỗi câu.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.3,
        mechanic: "frost-timer"
      },
      boss: {
        name: "Frostbite Stray",
        title: "Xạ Thủ Băng Giá Bờ Biển",
        hp: 120,
        sprite: "stray",
        taunt: "Sóng lạnh và mũi tên băng đang cùng lúc áp sát!"
      }
    },
    {
      id: "stony-shore",
      order: 40,
      name: "Stony shore",
      nameVi: "Bờ đá gồ ghề",
      dimension: "overworld",
      region: "wetland",
      tier: 2,
      tagline: "Vách đá sỏi dựng đứng chắn sóng đại dương, rung chuyển theo từng đợt sóng đập.",
      palette: {
        skyTop: "#63686b",
        skyBottom: "#35393d",
        groundColor: "#42464a",
        cardBg: "#1c1e21",
        borderLight: "#a7b0b8",
        borderDark: "#0d0e10",
        accent: "#ffd166",
        textPrimary: "#f5f7fa",
        textSecondary: "#c4cbd4"
      },
      frameStyle: "stone",
      ambientEffect: "windLines",
      decorType: "peaks",
      iconType: "mountain",
      hazard: {
        id: "shake-warning",
        name: "Sóng Đập Vách Đá",
        description: "Sóng lớn làm rung chuyển màn hình cảnh báo khi sắp hết 13 giây mỗi câu.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.35,
        mechanic: "shake-warning"
      },
      boss: {
        name: "Cliffside Pillager",
        title: "Kẻ Cướp Vách Đá",
        hp: 120,
        sprite: "illager",
        taunt: "Vách đá cheo leo này không có chỗ cho một bước sẩy chân!"
      }
    }
  ]);
})(window.FC);
