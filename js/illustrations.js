/* ==========================================================================
   illustrations.js — Minh họa Pixel Art Minecraft cho ThreeStick Education
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  /** Logo 3 gậy gỗ Minecraft (đồng bộ với assets/logo.svg) */
  function logo() {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
        <rect width="32" height="32" fill="#1D192B"/>
        <rect x="0.5" y="0.5" width="31" height="31" fill="none" stroke="#110C0A" stroke-width="1"/>
        <!-- Gậy 1 -->
        <path fill="#3b220a" d="M6 18h1v1H6zm1-1h1v1H7zm1-1h1v1H8zm1-1h1v1H9zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1z"/>
        <path fill="#2c1807" d="M7 19h1v1H7zm1-1h1v1H8zm1-1h1v1H9zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1z"/>
        <path fill="#c99c58" d="M7 18h1v1H7zm2-2h1v1H9zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1zm1-1h1v1h-1z"/>
        <path fill="#996b2f" d="M8 17h1v1H8zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1z"/>
        <rect x="10" y="15" width="1" height="1" fill="#6e491c"/>
        <rect x="14" y="11" width="1" height="1" fill="#6e491c"/>
        <!-- Gậy 2 -->
        <path fill="#3b220a" d="M7 23h1v1H7zm1-1h1v1H8zm1-1h1v1H9zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1z"/>
        <path fill="#2c1807" d="M8 24h1v1H8zm1-1h1v1H9zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1z"/>
        <path fill="#c99c58" d="M8 23h1v1H8zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1zm1-1h1v1h-1z"/>
        <path fill="#996b2f" d="M9 22h1v1H9zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1z"/>
        <rect x="11" y="20" width="1" height="1" fill="#6e491c"/>
        <rect x="15" y="16" width="1" height="1" fill="#6e491c"/>
        <rect x="19" y="12" width="1" height="1" fill="#6e491c"/>
        <!-- Gậy 3 -->
        <path fill="#3b220a" d="M12 24h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1z"/>
        <path fill="#2c1807" d="M13 25h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1zm1-1h1v1h-1z"/>
        <path fill="#c99c58" d="M13 24h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1zm1-1h1v1h-1z"/>
        <path fill="#996b2f" d="M14 23h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1zm2-2h1v1h-1z"/>
        <rect x="16" y="21" width="1" height="1" fill="#6e491c"/>
        <rect x="20" y="17" width="1" height="1" fill="#6e491c"/>
      </svg>`;
  }

  /** Avatar học viên khối vuông phong cách Minecraft */
  function avatar(cfg) {
    if (FC.character && typeof FC.character.renderAvatar === 'function') {
      return FC.character.renderAvatar(cfg || FC.character.getConfig());
    }
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <rect width="16" height="16" fill="#2B3A24"/>
        <!-- Tóc nâu sẫm -->
        <rect x="2" y="2" width="12" height="12" fill="#110C0A"/>
        <rect x="3" y="3" width="10" height="3" fill="#4A2E1B"/>
        <rect x="3" y="5" width="1" height="2" fill="#4A2E1B"/>
        <rect x="12" y="5" width="1" height="2" fill="#4A2E1B"/>
        <!-- Băng đô ngọc lục bảo -->
        <rect x="3" y="4" width="10" height="1" fill="#55A630"/>
        <rect x="7" y="4" width="2" height="1" fill="#E6C15A"/>
        <!-- Da mặt khối vuông -->
        <rect x="4" y="6" width="8" height="6" fill="#E6B89C"/>
        <rect x="3" y="7" width="1" height="4" fill="#D49E7D"/>
        <rect x="12" y="7" width="1" height="4" fill="#D49E7D"/>
        <!-- Mắt & miệng -->
        <rect x="5" y="8" width="2" height="1" fill="#FFFFFF"/>
        <rect x="6" y="8" width="1" height="1" fill="#2E6B9E"/>
        <rect x="9" y="8" width="2" height="1" fill="#FFFFFF"/>
        <rect x="9" y="8" width="1" height="1" fill="#2E6B9E"/>
        <rect x="7" y="9" width="2" height="1" fill="#C48B6B"/>
        <rect x="6" y="10" width="4" height="1" fill="#8C533B"/>
        <!-- Áo xanh lam Steve -->
        <rect x="3" y="12" width="10" height="3" fill="#2B82A6"/>
        <rect x="6" y="12" width="4" height="2" fill="#1F627D"/>
      </svg>`;
  }

  /** Mascot Cú Học Giả Pixel Art Minecraft cầm sách phép */
  function mascotOwl() {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true">
        <!-- Viền ngoài -->
        <path fill="#110C0A" d="M4 2h3v1h6V2h3v3h1v9h-1v3h-2v1H6v-1H4v-3H3V5h1z"/>
        <!-- Lông đầu & tai cú -->
        <path fill="#76502E" d="M5 3h2v1h6V3h2v2h1v8h-1v3H5v-3H4V5h1z"/>
        <path fill="#A87946" d="M5 4h2v1h6V4h2v2H5z"/>
        <!-- Mặt & kính trí thức -->
        <rect x="5" y="6" width="4" height="4" fill="#F2E6C9"/>
        <rect x="11" y="6" width="4" height="4" fill="#F2E6C9"/>
        <rect x="5" y="6" width="4" height="1" fill="#110C0A"/>
        <rect x="11" y="6" width="4" height="1" fill="#110C0A"/>
        <rect x="9" y="7" width="2" height="1" fill="#110C0A"/>
        <rect x="7" y="7" width="1" height="2" fill="#110C0A"/>
        <rect x="12" y="7" width="1" height="2" fill="#110C0A"/>
        <!-- Mỏ vàng -->
        <rect x="9" y="9" width="2" height="2" fill="#E6C15A"/>
        <!-- Bụng sáng -->
        <rect x="7" y="11" width="6" height="4" fill="#DFC89E"/>
        <!-- Sách phép màu tím -->
        <rect x="5" y="13" width="10" height="5" fill="#110C0A"/>
        <rect x="6" y="14" width="4" height="3" fill="#F2E6C9"/>
        <rect x="10" y="14" width="4" height="3" fill="#D6C6A3"/>
        <rect x="9" y="14" width="2" height="3" fill="#8055D9"/>
        <!-- Viên XP nhỏ bay bên cạnh -->
        <rect x="1" y="3" width="2" height="2" fill="#80C342"/>
        <rect x="17" y="4" width="2" height="2" fill="#E6C15A"/>
      </svg>`;
  }

  /** Minh họa Bàn Phù Phép & Đảo Cỏ Minecraft cho Hero Banner */
  function heroArtwork() {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 36" shape-rendering="crispEdges" aria-hidden="true">
        <!-- Bầu trời đêm sao & viên XP -->
        <rect x="6" y="5" width="2" height="2" fill="#E6C15A"/>
        <rect x="39" y="4" width="2" height="2" fill="#80C342"/>
        <rect x="42" y="11" width="2" height="2" fill="#4DD4E6"/>
        <rect x="4" y="14" width="1" height="1" fill="#F2E6C9"/>
        <rect x="36" y="9" width="1" height="1" fill="#F2E6C9"/>

        <!-- Sách phép thuật bay lơ lửng phía trên Bàn Phù Phép -->
        <rect x="17" y="4" width="14" height="9" fill="#110C0A"/>
        <rect x="18" y="5" width="12" height="7" fill="#7D2935"/>
        <rect x="19" y="6" width="4" height="5" fill="#F2E6C9"/>
        <rect x="25" y="6" width="4" height="5" fill="#DFC89E"/>
        <rect x="23" y="6" width="2" height="6" fill="#E6C15A"/>
        <rect x="20" y="7" width="2" height="1" fill="#8055D9"/>
        <rect x="26" y="8" width="2" height="1" fill="#8055D9"/>

        <!-- Tia phép thuật -->
        <rect x="21" y="14" width="1" height="1" fill="#A78BFA"/>
        <rect x="26" y="15" width="1" height="1" fill="#80C342"/>
        <rect x="23" y="13" width="2" height="1" fill="#4DD4E6"/>

        <!-- Bàn Phù Phép (Enchanting Table) -->
        <rect x="15" y="17" width="18" height="9" fill="#110C0A"/>
        <!-- Khăn phủ đỏ -->
        <rect x="16" y="18" width="16" height="3" fill="#B82525"/>
        <rect x="18" y="18" width="12" height="1" fill="#E04F4F"/>
        <!-- Khối Obsidian & 2 góc kim cương -->
        <rect x="16" y="21" width="16" height="4" fill="#2A2038"/>
        <rect x="16" y="21" width="3" height="2" fill="#4DD4E6"/>
        <rect x="29" y="21" width="3" height="2" fill="#4DD4E6"/>
        <rect x="21" y="22" width="6" height="2" fill="#483663"/>

        <!-- Đuốc sáng bên trái -->
        <rect x="10" y="19" width="2" height="7" fill="#110C0A"/>
        <rect x="10" y="17" width="2" height="3" fill="#E86A17"/>
        <rect x="10" y="16" width="2" height="2" fill="#FDE047"/>
        <rect x="10" y="20" width="2" height="5" fill="#76502E"/>

        <!-- Ngọc lục bảo bên phải -->
        <rect x="35" y="19" width="5" height="6" fill="#110C0A"/>
        <rect x="36" y="20" width="3" height="4" fill="#55A630"/>
        <rect x="36" y="20" width="2" height="2" fill="#80C342"/>

        <!-- Nền đảo khối cỏ & đất Minecraft -->
        <rect x="6" y="25" width="36" height="10" fill="#110C0A"/>
        <!-- Lớp cỏ xanh -->
        <rect x="7" y="26" width="34" height="3" fill="#55A630"/>
        <rect x="7" y="26" width="34" height="1" fill="#80C342"/>
        <rect x="11" y="29" width="3" height="1" fill="#55A630"/>
        <rect x="22" y="29" width="4" height="1" fill="#55A630"/>
        <rect x="33" y="29" width="3" height="1" fill="#55A630"/>
        <!-- Lớp đất & đá -->
        <rect x="7" y="29" width="34" height="5" fill="#76502E"/>
        <rect x="9" y="30" width="3" height="1" fill="#5C3D21"/>
        <rect x="17" y="31" width="4" height="1" fill="#996B2F"/>
        <rect x="27" y="30" width="3" height="2" fill="#5C3D21"/>
        <rect x="12" y="33" width="24" height="1" fill="#525252"/>
      </svg>`;
  }

  FC.art = { logo, avatar, mascotOwl, heroArtwork };
})(window.FC);
