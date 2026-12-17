/* ==========================================================================
   adventure/biomes/nether.js — The Nether Biomes (Orders 57..61)
   ========================================================================== */
window.FC = window.FC || {};
(function (FC) {
  'use strict';

  FC.biomes.registerMany([
    {
      id: "nether-wastes",
      order: 57,
      name: "Nether wastes",
      nameVi: "Vùng đất Hoang Địa Ngục",
      dimension: "nether",
      region: "nether",
      tier: 3,
      tagline: "Vùng đất Netherrack đỏ thẫm bập bùng biển dung nham và tiếng gào Ghast.",
      palette: {
        skyTop: "#6b1d1d",
        skyBottom: "#3d0d0d",
        groundColor: "#591818",
        cardBg: "#240909",
        borderLight: "#f06543",
        borderDark: "#140404",
        accent: "#ff7847",
        textPrimary: "#fff0eb",
        textSecondary: "#f0a999"
      },
      frameStyle: "netherrack",
      ambientEffect: "lavaEmbers",
      decorType: "nether",
      iconType: "nether",
      hazard: {
        id: "ghast-fireball",
        name: "Cầu lửa Ghast",
        description: "Đòn cầu lửa bay tới cực nhanh; phản công chính xác trong 9 giây mỗi câu.",
        timeLimit: 9,
        hearts: 3,
        xpMultiplier: 1.65,
        mechanic: "ghast-fireball"
      },
      boss: {
        name: "Nether Ghast",
        title: "Ác Linh Cầu Lửa Địa Ngục",
        hp: 140,
        sprite: "ghast",
        taunt: "Đánh bật cầu lửa bằng tốc độ trả lời của ngươi đi!"
      }
    },
    {
      id: "soul-sand-valley",
      order: 58,
      name: "Soul sand valley",
      nameVi: "Thung lũng Cát Linh Hồn",
      dimension: "nether",
      region: "nether",
      tier: 4,
      tagline: "Thung lũng xương hóa thạch cháy bập bùng ngọn lửa xanh lam huyền bí.",
      palette: {
        skyTop: "#2d3a40",
        skyBottom: "#171f24",
        groundColor: "#2e241d",
        cardBg: "#11191e",
        borderLight: "#4ee0f0",
        borderDark: "#080c0f",
        accent: "#5ef2ff",
        textPrimary: "#eafcff",
        textSecondary: "#99cfd9"
      },
      frameStyle: "soul-sand",
      ambientEffect: "soulFire",
      decorType: "soul",
      iconType: "soul",
      hazard: {
        id: "soul-slow",
        name: "Linh hồn níu chân",
        description: "Cát linh hồn làm chậm thao tác dưới áp lực 11 giây và hiệu ứng Wither.",
        timeLimit: 11,
        hearts: 3,
        xpMultiplier: 1.75,
        mechanic: "soul-slow"
      },
      boss: {
        name: "Wither Skeleton Lord",
        title: "Chúa Tể Xương Khô Héo",
        hp: 150,
        sprite: "wither-skeleton",
        taunt: "Thanh kiếm đá đen sẽ hút cạn sinh lực của kẻ yếu ớt!"
      }
    },
    {
      id: "crimson-forest",
      order: 59,
      name: "Crimson forest",
      nameVi: "Rừng Nấm Đỏ",
      dimension: "nether",
      region: "nether",
      tier: 3,
      tagline: "Khu rừng nấm khổng lồ đỏ thẫm rực ánh bào tử và pháo đài Piglin.",
      palette: {
        skyTop: "#7d162c",
        skyBottom: "#470a17",
        groundColor: "#631325",
        cardBg: "#240710",
        borderLight: "#f0567a",
        borderDark: "#140308",
        accent: "#ff6b8b",
        textPrimary: "#ffedf2",
        textSecondary: "#eb9eb0"
      },
      frameStyle: "crimson",
      ambientEffect: "spores",
      decorType: "crimson",
      iconType: "crimson",
      hazard: {
        id: "gold-barter",
        name: "Giao kèo Vàng Piglin",
        description: "Giữ chuỗi đáp án đúng trong 13 giây để trao đổi vàng lấy lợi thế.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.65,
        mechanic: "gold-barter"
      },
      boss: {
        name: "Piglin Brute",
        title: "Chiến Binh Piglin Cuồng Bạo",
        hp: 145,
        sprite: "piglin",
        taunt: "Không có vàng và kiến thức thì đừng hòng bước qua khu rừng đỏ!"
      }
    },
    {
      id: "warped-forest",
      order: 60,
      name: "Warped forest",
      nameVi: "Rừng Nấm Xanh Ma Quái",
      dimension: "nether",
      region: "nether",
      tier: 3,
      tagline: "Rừng nấm ngọc lam tĩnh lặng đầy sương bào tử và bóng dáng Enderman.",
      palette: {
        skyTop: "#147a74",
        skyBottom: "#0a4743",
        groundColor: "#115e59",
        cardBg: "#072422",
        borderLight: "#45f0df",
        borderDark: "#031413",
        accent: "#54ffec",
        textPrimary: "#e8fffc",
        textSecondary: "#94ded6"
      },
      frameStyle: "warped",
      ambientEffect: "spores",
      decorType: "warped",
      iconType: "warped",
      hazard: {
        id: "ender-teleport",
        name: "Dịch chuyển tức thời",
        description: "Vị trí lựa chọn có thể xáo trộn bất ngờ trong 12 giây mỗi câu hỏi.",
        timeLimit: 12,
        hearts: 3,
        xpMultiplier: 1.65,
        mechanic: "ender-teleport"
      },
      boss: {
        name: "Warped Enderman",
        title: "Enderman Rừng Biến Dị",
        hp: 145,
        sprite: "enderman",
        taunt: "Đừng nhìn thẳng vào mắt ta nếu chưa thuộc lòng từ vựng!"
      }
    },
    {
      id: "basalt-deltas",
      order: 61,
      name: "Basalt deltas",
      nameVi: "Đồng bằng Đá Bazan",
      dimension: "nether",
      region: "nether",
      tier: 4,
      tagline: "Vùng núi lửa cổ với cột đá bazan lởm chởm và mưa tro bụi trắng xóa.",
      palette: {
        skyTop: "#2c2b30",
        skyBottom: "#17161a",
        groundColor: "#38363d",
        cardBg: "#151418",
        borderLight: "#a6a3b5",
        borderDark: "#0a090c",
        accent: "#ff8c42",
        textPrimary: "#f5f4fa",
        textSecondary: "#c2bfd1"
      },
      frameStyle: "basalt",
      ambientEffect: "ashFall",
      decorType: "basalt",
      iconType: "basalt",
      hazard: {
        id: "ash-typing",
        name: "Bão tro núi lửa",
        description: "Tro bụi che mờ gợi ý; cần gõ từ chuẩn xác trong 13 giây.",
        timeLimit: 13,
        hearts: 3,
        xpMultiplier: 1.75,
        mechanic: "ash-typing"
      },
      boss: {
        name: "Colossal Magma Cube",
        title: "Khối Dung Nham Khổng Lồ",
        hp: 150,
        sprite: "magma-cube",
        taunt: "Giữa biển bazan nóng rực, sai một chữ là rơi xuống hồ dung nham!"
      }
    }
  ]);
})(window.FC);
