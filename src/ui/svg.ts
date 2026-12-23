// 酷词炼金屋 2.0 — 100% 原创矢量 SVG 组件库（严格零系统原生 Emoji）

export const ICONS: Record<string, (...args: any[]) => string> = {
  back: (size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
    <path d="M15 5L8 12L15 19" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  shield: (size = 16) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
    <path d="M12 2.5L4.5 5.5V11.5C4.5 16.4 7.7 20.6 12 22C16.3 20.6 19.5 16.4 19.5 11.5V5.5L12 2.5Z" fill="#78634E" stroke="#4D3D2E" stroke-width="1.8"/>
    <circle cx="12" cy="11" r="2.2" fill="#FFF8EC"/>
    <path d="M12 13V16" stroke="#FFF8EC" stroke-width="2" stroke-linecap="round"/>
  </svg>`,

  star: (size = 16, fill = "#FFB800") => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
    <path d="M12 2.4L14.9 8.3L21.4 9.2L16.7 13.8L17.8 20.2L12 17.2L6.2 20.2L7.3 13.8L2.6 9.2L9.1 8.3L12 2.4Z" fill="${fill}" stroke="#C47C00" stroke-width="1.6" stroke-linejoin="round"/>
  </svg>`,

  flame: (size = 15) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
    <path d="M12.6 2.5C13.5 6 10.5 7.5 10.5 10C10.5 11.3 11.4 12.2 12.5 12.2C14.2 12.2 15.2 10.5 15 8.5C17.6 10.2 19 12.8 19 15.3C19 19 15.9 21.5 12 21.5C8.1 21.5 5 18.8 5 15C5 10.8 8.3 6.2 12.6 2.5Z" fill="#FF7A21" stroke="#C94B00" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M12 14.5C13.3 15.5 14 16.8 14 18C14 19.3 13.1 20.2 12 20.2C10.9 20.2 10 19.3 10 18C10 16.8 10.7 15.5 12 14.5Z" fill="#FFE066"/>
  </svg>`,

  sound: (size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
    <path d="M4 9.5H8.5L14 5V19L8.5 14.5H4V9.5Z" fill="currentColor"/>
    <path d="M17.5 8.5C18.8 9.6 19.5 10.8 19.5 12C19.5 13.2 18.8 14.4 17.5 15.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`,

  hammer: (size = 22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
    <rect x="11" y="10" width="4" height="11" rx="2" transform="rotate(-35 11 10)" fill="#FFF3D1" stroke="#7A4400" stroke-width="1.6"/>
    <rect x="5" y="4" width="12" height="6.5" rx="2.5" transform="rotate(-35 5 4)" fill="#FFE066" stroke="#7A4400" stroke-width="1.6"/>
  </svg>`,

  pickaxe: (size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 28 28" fill="none">
    <path d="M7 22L18 11" stroke="#8C5320" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M8 7C13 5 18 7 21 12L18 14C15.5 10.5 12 9 8 10.5V7Z" fill="#38BDF8" stroke="#0C639E" stroke-width="1.8" stroke-linejoin="round"/>
  </svg>`,

  flask: (size = 22, color = "#18B89A") => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
    <path d="M9 3H15V7.5L19.2 16.4C19.9 17.9 18.8 19.8 17.1 19.8H6.9C5.2 19.8 4.1 17.9 4.8 16.4L9 7.5V3Z" fill="#FFFFFF" stroke="#3B2D26" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M6.8 14.2H17.2L18.4 16.8C18.7 17.5 18.2 18.4 17.4 18.4H6.6C5.8 18.4 5.3 17.5 5.6 16.8L6.8 14.2Z" fill="${color}"/>
    <circle cx="11" cy="11.5" r="1.2" fill="${color}"/>
    <path d="M8 3H16" stroke="#3B2D26" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`,

  mask: (size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 28 28" fill="none">
    <rect x="4" y="6" width="20" height="16" rx="6" fill="#FF7474" stroke="#B82B2B" stroke-width="2"/>
    <circle cx="10.5" cy="13" r="2" fill="#FFF8EC"/>
    <circle cx="17.5" cy="13" r="2" fill="#FFF8EC"/>
    <path d="M10 17.5C11.5 19.2 16.5 19.2 18 17.5" stroke="#FFF8EC" stroke-width="2" stroke-linecap="round"/>
  </svg>`,

  trophy: (size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 28 28" fill="none">
    <path d="M8 6H20V13C20 16.3 17.3 19 14 19C10.7 19 8 16.3 8 13V6Z" fill="#5EC23E" stroke="#2D7516" stroke-width="2"/>
    <path d="M14 19V22.5M10 22.5H18" stroke="#2D7516" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="14" cy="12" r="2.6" fill="#FFE066"/>
  </svg>`,

  check: (size = 15) => `<svg width="${size}" height="${size}" viewBox="0 0 20 20" fill="none">
    <circle cx="10" cy="10" r="8.5" fill="#5EC23E"/>
    <path d="M6.2 10.3L8.8 12.8L14 7.4" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  close: (size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
    <path d="M7 7L17 17M17 7L7 17" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
  </svg>`,

  moon: (size = 42) => `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none">
    <circle cx="32" cy="32" r="22" fill="#FFE08A" stroke="#C47C00" stroke-width="3"/>
    <circle cx="40" cy="26" r="16" fill="#2B2118" opacity="0.18"/>
    <circle cx="24" cy="30" r="2.2" fill="#7A4400"/>
    <circle cx="34" cy="30" r="2.2" fill="#7A4400"/>
    <path d="M24 40C28 44 36 44 40 40" stroke="#7A4400" stroke-width="2.6" stroke-linecap="round"/>
  </svg>`,

  loupe: (size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
    <circle cx="10.5" cy="10.5" r="6.5" fill="#D8F0FF" stroke="#1473CC" stroke-width="2.2"/>
    <path d="M15.6 15.6L20.5 20.5" stroke="#1473CC" stroke-width="2.8" stroke-linecap="round"/>
  </svg>`,

  statusRight: (light = false) => {
    const c = light ? "#FFFDF8" : "#2B2118";
    return `<svg width="46" height="12" viewBox="0 0 46 12" fill="none">
      <rect x="0" y="7" width="3" height="5" rx="1" fill="${c}"/>
      <rect x="5" y="4.5" width="3" height="7.5" rx="1" fill="${c}"/>
      <rect x="10" y="2" width="3" height="10" rx="1" fill="${c}"/>
      <rect x="19" y="1.5" width="22" height="9" rx="2.5" stroke="${c}" stroke-width="1.6"/>
      <rect x="21.5" y="3.8" width="15" height="4.4" rx="1" fill="${c}"/>
      <rect x="42.5" y="4" width="2" height="4" rx="1" fill="${c}"/>
    </svg>`;
  },
};

// 戴护目镜的炼金小精灵“咕噜”
export function mascotAvatar(size = 30): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="26" r="17" fill="#FFAE2B" stroke="#9C5600" stroke-width="2.5"/>
    <path d="M19 9C21 4 27 4 29 9" stroke="#18B89A" stroke-width="3" stroke-linecap="round"/>
    <rect x="9" y="16" width="30" height="12" rx="6" fill="#2E9AFE" stroke="#145699" stroke-width="2.2"/>
    <circle cx="17.5" cy="22" r="4.5" fill="#E8F8FF" stroke="#145699" stroke-width="1.8"/>
    <circle cx="30.5" cy="22" r="4.5" fill="#E8F8FF" stroke="#145699" stroke-width="1.8"/>
    <circle cx="18.2" cy="22" r="2" fill="#2B2118"/>
    <circle cx="31.2" cy="22" r="2" fill="#2B2118"/>
    <path d="M19 33C21.5 35.8 26.5 35.8 29 33" stroke="#7A3E00" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="13" cy="31" r="2.3" fill="#FF7B7B" opacity="0.7"/>
    <circle cx="35" cy="31" r="2.3" fill="#FF7B7B" opacity="0.7"/>
  </svg>`;
}

// S1 一屋即首页：立体炼金工坊背景与冒泡主坩埚
export function workshopRoomSvg(): string {
  return `<svg width="100%" height="100%" viewBox="0 0 370 360" preserveAspectRatio="xMidYMax meet" fill="none">
    <!-- 拱形阳光窗 -->
    <path d="M115 26C115 12 135 6 185 6C235 6 255 12 255 26V138H115V26Z" fill="#B6E6FF" stroke="#D99B58" stroke-width="6"/>
    <circle cx="218" cy="48" r="18" fill="#FFE680"/>
    <path d="M115 84H255M185 6V138" stroke="#D99B58" stroke-width="4.5"/>
    <!-- 左侧试剂架 -->
    <rect x="20" y="76" width="72" height="10" rx="4" fill="#C47A3C"/>
    <rect x="26" y="46" width="16" height="30" rx="6" fill="#27D0B0" stroke="#0E7561" stroke-width="2"/>
    <rect x="48" y="52" width="16" height="24" rx="6" fill="#FF7474" stroke="#B02C2C" stroke-width="2"/>
    <rect x="70" y="42" width="14" height="34" rx="6" fill="#FFC933" stroke="#B57D00" stroke-width="2"/>
    <!-- 右侧元素积木架 -->
    <rect x="274" y="76" width="76" height="10" rx="4" fill="#C47A3C"/>
    <rect x="286" y="48" width="24" height="28" rx="5" fill="#74D852" stroke="#35841C" stroke-width="2"/>
    <text x="298" y="67" text-anchor="middle" fill="#1C520C" font-size="11" font-weight="900">CO₂</text>
    <rect x="314" y="52" width="26" height="24" rx="5" fill="#845EF7" stroke="#4D29B5" stroke-width="2"/>
    <text x="327" y="69" text-anchor="middle" fill="#FFFFFF" font-size="11" font-weight="900">Na</text>

    <!-- 暖木工坊大桌台 -->
    <path d="M0 245H370V345H0V245Z" fill="#E8A965"/>
    <rect x="0" y="245" width="370" height="14" fill="#F5C78E"/>
    <rect x="0" y="335" width="370" height="12" fill="#BE7435"/>

    <!-- 中央发光冒泡炼金坩埚 -->
    <ellipse cx="185" cy="276" rx="84" ry="18" fill="#B56A2C" opacity="0.45"/>
    <!-- 气泡光晕 -->
    <circle cx="152" cy="144" r="10" fill="#7CF2DA" opacity="0.85"/>
    <circle cx="186" cy="122" r="14" fill="#FFE066" opacity="0.9"/>
    <circle cx="220" cy="146" r="8" fill="#FF9494" opacity="0.85"/>
    <circle cx="170" cy="166" r="7" fill="#FFFFFF" opacity="0.9"/>
    <!-- 坩埚本体 -->
    <path d="M118 192C118 182 252 182 252 192C258 242 232 276 185 276C138 276 112 242 118 192Z" fill="#3D314A" stroke="#231B2E" stroke-width="4"/>
    <ellipse cx="185" cy="192" rx="68" ry="15" fill="#18B89A" stroke="#231B2E" stroke-width="4"/>
    <ellipse cx="185" cy="192" rx="52" ry="9" fill="#5CEBD0"/>
    <!-- 坩埚笑脸徽章 -->
    <circle cx="168" cy="230" r="5" fill="#FFE066"/>
    <circle cx="202" cy="230" r="5" fill="#FFE066"/>
    <path d="M174 244C180 251 190 251 196 244" stroke="#FFE066" stroke-width="3.5" stroke-linecap="round"/>

    <!-- 桌边陪伴的炼金小精灵咕噜 -->
    <g transform="translate(260, 178)">
      <circle cx="34" cy="38" r="26" fill="#FFAE2B" stroke="#9C5600" stroke-width="3"/>
      <rect x="12" y="23" width="44" height="17" rx="8.5" fill="#2E9AFE" stroke="#145699" stroke-width="2.5"/>
      <circle cx="24" cy="31.5" r="6.5" fill="#E8F8FF" stroke="#145699" stroke-width="2"/>
      <circle cx="44" cy="31.5" r="6.5" fill="#E8F8FF" stroke="#145699" stroke-width="2"/>
      <circle cx="25" cy="31.5" r="2.6" fill="#2B2118"/>
      <circle cx="45" cy="31.5" r="2.6" fill="#2B2118"/>
      <path d="M27 48C31 52 37 52 41 48" stroke="#7A3E00" stroke-width="3" stroke-linecap="round"/>
    </g>

    <!-- 左侧烧瓶道具 -->
    <g transform="translate(36, 198)">
      <path d="M18 6H34V22L48 54C50 59 46 65 40 65H12C6 65 2 59 4 54L18 22V6Z" fill="#FFFFFF" stroke="#3B2D26" stroke-width="3"/>
      <path d="M10 42H42L46 54C47 57 44 61 40 61H12C8 61 5 57 6 54L10 42Z" fill="#FF7474"/>
      <rect x="14" y="2" width="24" height="6" rx="3" fill="#D98E4E" stroke="#3B2D26" stroke-width="2"/>
    </g>
  </svg>`;
}

// S2 炼金炉主舞台（step: 1选原矿 | 2敲碎 | 3投试剂 | 4炼成神兽）
export function cauldronStageSvg(step: number, hits = 0, liquidColor = "#18B89A"): string {
  const crackOpacity = step === 2 && hits > 0 ? 1 : 0;
  return `<svg width="240" height="190" viewBox="0 0 240 190" fill="none">
    <!-- 光环 -->
    <circle cx="120" cy="96" r="72" fill="#FFF2CC" opacity="0.7"/>
    <!-- 气泡与火花 -->
    ${step >= 3 ? `
      <circle cx="88" cy="40" r="9" fill="${liquidColor}" opacity="0.8"/>
      <circle cx="124" cy="24" r="12" fill="#FFD95A" opacity="0.9"/>
      <circle cx="154" cy="44" r="8" fill="#FF7474" opacity="0.8"/>
    ` : `
      <circle cx="96" cy="48" r="6" fill="#FFD95A" opacity="0.7"/>
      <circle cx="146" cy="42" r="7" fill="#7CF2DA" opacity="0.7"/>
    `}
    <!-- 坩埚底座 -->
    <ellipse cx="120" cy="172" rx="68" ry="12" fill="#DFC39B"/>
    <path d="M58 96C58 86 182 86 182 96C188 144 164 172 120 172C76 172 52 144 58 96Z" fill="#3D314A" stroke="#231B2E" stroke-width="4"/>
    <ellipse cx="120" cy="96" rx="62" ry="14" fill="${liquidColor}" stroke="#231B2E" stroke-width="4"/>
    <ellipse cx="120" cy="96" rx="46" ry="8" fill="#FFFFFF" opacity="0.35"/>

    <!-- 待提纯原矿方块 -->
    ${step <= 2 ? `
      <g transform="translate(86, 40)">
        <rect x="0" y="0" width="68" height="58" rx="14" fill="#6E5A4F" stroke="#2B2118" stroke-width="3.5"/>
        <rect x="8" y="8" width="18" height="12" rx="4" fill="#FF9F1C" opacity="0.85"/>
        <rect x="40" y="34" width="16" height="12" rx="4" fill="#FF5D5D" opacity="0.8"/>
        <path d="M20 4L34 28L26 42L44 54" stroke="#FFE066" stroke-width="3.5" stroke-linecap="round" opacity="${crackOpacity}"/>
      </g>
    ` : ''}

    <!-- 坩埚微笑 -->
    <circle cx="104" cy="134" r="4.5" fill="#FFE066"/>
    <circle cx="136" cy="134" r="4.5" fill="#FFE066"/>
    <path d="M108 146C114 152 126 152 132 146" stroke="#FFE066" stroke-width="3.2" stroke-linecap="round"/>
  </svg>`;
}

// 4 只原创可爱神兽矢量角色
export function creatureSvg(id: string, size = 84): string {
  if (id === 'volcano_lemon') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 96 96" fill="none">
      <rect x="18" y="24" width="60" height="56" rx="18" fill="#FF7452" stroke="#992A12" stroke-width="3"/>
      <path d="M36 24L48 8L60 24" fill="#FFD95A" stroke="#992A12" stroke-width="3" stroke-linejoin="round"/>
      <rect x="24" y="38" width="48" height="16" rx="8" fill="#2E9AFE" stroke="#145699" stroke-width="2.5"/>
      <circle cx="38" cy="46" r="5" fill="#FFFFFF"/><circle cx="58" cy="46" r="5" fill="#FFFFFF"/>
      <circle cx="39" cy="46" r="2.2" fill="#2B2118"/><circle cx="59" cy="46" r="2.2" fill="#2B2118"/>
      <path d="M40 64C44 69 52 69 56 64" stroke="#6E1B08" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  }
  if (id === 'rainbow_soda') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 96 96" fill="none">
      <path d="M18 68C18 36 32 22 48 22C64 22 78 36 78 68C78 78 70 82 48 82C26 82 18 78 18 68Z" fill="#845EF7" stroke="#4D29B5" stroke-width="3"/>
      <circle cx="34" cy="36" r="6" fill="#7CF2DA"/><circle cx="62" cy="38" r="5" fill="#FFE066"/>
      <circle cx="38" cy="54" r="4.5" fill="#FFFFFF"/><circle cx="58" cy="54" r="4.5" fill="#FFFFFF"/>
      <circle cx="39" cy="54" r="2" fill="#2B2118"/><circle cx="59" cy="54" r="2" fill="#2B2118"/>
      <path d="M41 66C45 71 51 71 55 66" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  }
  if (id === 'rainbow_lemon') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 96 96" fill="none">
      <rect x="20" y="22" width="56" height="58" rx="22" fill="#FFD93D" stroke="#B87A00" stroke-width="3"/>
      <path d="M48 8L40 24H50L44 38" stroke="#FF5D5D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="37" cy="50" r="4.5" fill="#2B2118"/><circle cx="59" cy="50" r="4.5" fill="#2B2118"/>
      <path d="M40 62C44 67 52 67 56 62" stroke="#8C5300" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  }
  if (id === 'volcano_soda') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 96 96" fill="none">
      <ellipse cx="48" cy="70" rx="28" ry="12" fill="#F4C27A" stroke="#A9622B" stroke-width="3"/>
      <path d="M22 62C22 38 34 24 48 24C62 24 74 38 74 62" fill="#FFF3D1" stroke="#A9622B" stroke-width="3"/>
      <circle cx="36" cy="50" r="5" fill="#FFFFFF"/><circle cx="60" cy="50" r="5" fill="#FFFFFF"/>
      <circle cx="37" cy="50" r="2.2" fill="#2B2118"/><circle cx="61" cy="50" r="2.2" fill="#2B2118"/>
      <path d="M40 62C44 67 52 67 56 62" stroke="#A9622B" stroke-width="3" stroke-linecap="round"/>
      <circle cx="30" cy="34" r="5" fill="#FFD95A"/><circle cx="50" cy="28" r="6" fill="#FFE066"/><circle cx="66" cy="36" r="4.5" fill="#FF9F1C"/>
    </svg>`;
  }
  if (id === 'volcano_rainbow') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 96 96" fill="none">
      <rect x="22" y="28" width="52" height="50" rx="16" fill="#FF8A4C" stroke="#992A12" stroke-width="3"/>
      <path d="M30 28L48 10L66 28" fill="#845EF7" stroke="#4D29B5" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="38" cy="50" r="5" fill="#FFFFFF"/><circle cx="58" cy="50" r="5" fill="#FFFFFF"/>
      <circle cx="39" cy="50" r="2.2" fill="#2B2118"/><circle cx="59" cy="50" r="2.2" fill="#2B2118"/>
      <path d="M40 64C44 69 52 69 56 64" stroke="#6E1B08" stroke-width="3" stroke-linecap="round"/>
      <rect x="18" y="54" width="10" height="18" rx="4" fill="#FFD95A" stroke="#B87A00" stroke-width="2"/>
    </svg>`;
  }
  // 默认：汽水火箭神兽
  return `<svg width="${size}" height="${size}" viewBox="0 0 96 96" fill="none">
    <path d="M26 76L14 82L22 60Z" fill="#FF5D5D" stroke="#A61E1E" stroke-width="2.5"/>
    <path d="M70 76L82 82L74 60Z" fill="#FF5D5D" stroke="#A61E1E" stroke-width="2.5"/>
    <rect x="24" y="22" width="48" height="58" rx="18" fill="#2E9AFE" stroke="#125B9E" stroke-width="3"/>
    <path d="M32 22C36 10 60 10 64 22Z" fill="#FF5D5D" stroke="#A61E1E" stroke-width="2.5"/>
    <circle cx="38" cy="48" r="5" fill="#FFFFFF"/><circle cx="58" cy="48" r="5" fill="#FFFFFF"/>
    <circle cx="39" cy="48" r="2.3" fill="#2B2118"/><circle cx="59" cy="48" r="2.3" fill="#2B2118"/>
    <circle cx="31" cy="56" r="3" fill="#FF9494"/><circle cx="65" cy="56" r="3" fill="#FF9494"/>
    <path d="M41 60C45 65 51 65 55 60" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
}

// S3 专注矿洞：像素元素矿石与小镐头舞台
export function mineStageSvg(progress = 60, oreSymbol = "CO₂"): string {
  return `<svg width="260" height="190" viewBox="0 0 260 190" fill="none">
    <!-- 矿洞暖光火把 -->
    <circle cx="36" cy="52" r="24" fill="#FFD95A" opacity="0.22"/>
    <rect x="32" y="54" width="8" height="28" rx="3" fill="#9E6230"/>
    <path d="M36 34C41 42 42 48 36 54C30 48 31 42 36 34Z" fill="#FF9F1C"/>

    <circle cx="224" cy="52" r="24" fill="#FFD95A" opacity="0.22"/>
    <rect x="220" y="54" width="8" height="28" rx="3" fill="#9E6230"/>
    <path d="M224 34C229 42 230 48 224 54C218 48 219 42 224 34Z" fill="#FF9F1C"/>

    <!-- 像素地面 -->
    <rect x="20" y="156" width="220" height="20" rx="8" fill="#59402B"/>
    <rect x="20" y="156" width="220" height="7" rx="4" fill="#7D5A3D"/>

    <!-- 巨型发光元素矿石方块 -->
    <g transform="translate(82, 46)">
      <rect x="0" y="0" width="96" height="96" rx="16" fill="#466375" stroke="#1E303B" stroke-width="4"/>
      <rect x="10" y="10" width="76" height="76" rx="10" fill="#587C91"/>
      <!-- 发光矿脉晶体 -->
      <rect x="18" y="18" width="22" height="18" rx="5" fill="#4CF2D0"/>
      <rect x="56" y="24" width="18" height="20" rx="5" fill="#FFD95A"/>
      <rect x="24" y="56" width="20" height="18" rx="5" fill="#52C4FF"/>
      <rect x="56" y="58" width="18" height="14" rx="4" fill="#4CF2D0"/>
      <!-- 元素符号牌 -->
      <rect x="26" y="34" width="44" height="28" rx="9" fill="#1A2C38" stroke="#FFD95A" stroke-width="2.5"/>
      <text x="48" y="53" text-anchor="middle" fill="#FFD95A" font-size="14" font-weight="900">${oreSymbol}</text>
    </g>

    <!-- 右侧挥动小镐头 -->
    <g transform="translate(174, 92) rotate(${progress % 2 === 0 ? -12 : 8})">
      <path d="M6 42L32 16" stroke="#C47A3C" stroke-width="6" stroke-linecap="round"/>
      <path d="M12 8C22 4 34 8 42 18L35 24C29 16 20 13 12 16V8Z" fill="#52C4FF" stroke="#0E5A8A" stroke-width="2.5" stroke-linejoin="round"/>
    </g>
  </svg>`;
}

// S4 不白吃风幽默漫画角色头像（mood: angry | sad | happy）
export function comicKidSvg(mood: "angry" | "sad" | "happy" | string = "angry", size = 56): string {
  const bg = mood === "angry" ? "#FFE0E0" : mood === "sad" ? "#E2F2FF" : "#E4FAD9";
  const stroke = mood === "angry" ? "#D63939" : mood === "sad" ? "#1473CC" : "#3E9423";
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none">
    <rect x="3" y="3" width="58" height="58" rx="18" fill="${bg}" stroke="${stroke}" stroke-width="3"/>
    <circle cx="32" cy="35" r="19" fill="#FFE0BD" stroke="#3B2D26" stroke-width="2.5"/>
    <!-- 呆毛头发 -->
    <path d="M16 28C18 14 46 14 48 28C40 22 24 22 16 28Z" fill="#3B2D26"/>
    ${mood === "angry" ? `
      <path d="M22 31L28 34M42 31L36 34" stroke="#3B2D26" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="25" cy="37" r="2.2" fill="#3B2D26"/><circle cx="39" cy="37" r="2.2" fill="#3B2D26"/>
      <path d="M26 46C29 42 35 42 38 46" stroke="#D63939" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M48 14L54 10M50 20L57 18" stroke="#FF5D5D" stroke-width="2.5" stroke-linecap="round"/>
    ` : mood === "sad" ? `
      <circle cx="25" cy="36" r="2.5" fill="#3B2D26"/><circle cx="39" cy="36" r="2.5" fill="#3B2D26"/>
      <circle cx="22" cy="41" r="2.2" fill="#52C4FF"/>
      <path d="M27 45C30 43 34 43 37 45" stroke="#3B2D26" stroke-width="2.4" stroke-linecap="round"/>
    ` : `
      <path d="M22 35C24 32 27 32 29 35M35 35C37 32 40 32 42 35" stroke="#3B2D26" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="21" cy="40" r="3" fill="#FF8C8C" opacity="0.7"/>
      <circle cx="43" cy="40" r="3" fill="#FF8C8C" opacity="0.7"/>
      <path d="M25 43C29 48 35 48 39 43" stroke="#D63939" stroke-width="2.8" stroke-linecap="round"/>
    `}
  </svg>`;
}
