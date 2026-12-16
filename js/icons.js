/**
 * CodeQuest — Crisp Inline SVG Trophies, Special Badges, UI Icons & Student Avatars
 */
(function (global) {
  'use strict';

  const CQ = (global.CodeQuest = global.CodeQuest || {});

  CQ.Icons = {
    trophy(metal, size) {
      const s = size || 32;
      const palettes = {
        gold: { top: '#FFE885', mid: '#F5C451', dark: '#B47B14', base: '#784E07', glow: 'rgba(245,196,81,0.35)' },
        silver: { top: '#F8FAFC', mid: '#CBD5E1', dark: '#64748B', base: '#475569', glow: 'rgba(203,213,225,0.3)' },
        bronze: { top: '#FDBA8C', mid: '#D98A4E', dark: '#9A4E1C', base: '#6C3210', glow: 'rgba(217,138,78,0.3)' }
      };
      const p = palettes[metal] || palettes.gold;
      const uid = 'tr_' + metal + '_' + Math.floor(Math.random() * 1e6);
      return `
        <svg class="cq-trophy cq-trophy--${metal}" width="${s}" height="${s}" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="${uid}" x1="10" y1="6" x2="38" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="${p.top}"/>
              <stop offset="55%" stop-color="${p.mid}"/>
              <stop offset="100%" stop-color="${p.dark}"/>
            </linearGradient>
          </defs>
          <path d="M14 11H8.5C7.1 11 6 12.1 6 13.5C6 19.2 9.4 23.2 14.5 24" stroke="url(#${uid})" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M34 11H39.5C40.9 11 42 12.1 42 13.5C42 19.2 38.6 23.2 33.5 24" stroke="url(#${uid})" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M13 8H35V18C35 24.6 30.1 29.8 24 29.8C17.9 29.8 13 24.6 13 18V8Z" fill="url(#${uid})" stroke="${p.top}" stroke-opacity="0.55" stroke-width="1.2"/>
          <path d="M18 11.5H22V21.5C22 23.5 20.4 25 18.6 25.4" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2" stroke-linecap="round"/>
          <rect x="21" y="29" width="6" height="7" rx="1.5" fill="url(#${uid})"/>
          <path d="M16 36H32L34 41H14L16 36Z" fill="url(#${uid})"/>
          <rect x="13" y="40.5" width="22" height="3" rx="1.5" fill="${p.base}"/>
          <path d="M24 13.5L25.6 16.9L29.3 17.4L26.6 20L27.2 23.7L24 21.9L20.8 23.7L21.4 20L18.7 17.4L22.4 16.9L24 13.5Z" fill="#FFFDF5" fill-opacity="0.9"/>
        </svg>
      `;
    },

    specialBadge(rank, size) {
      const s = size || 28;
      const isFourth = rank === 4;
      const c1 = isFourth ? '#A78BFA' : '#67E8F9';
      const c2 = isFourth ? '#6D28D9' : '#0E7490';
      const uid = 'sb_' + rank + '_' + Math.floor(Math.random() * 1e6);
      return `
        <svg class="cq-special-badge cq-special-badge--${rank}" width="${s}" height="${s}" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="${uid}" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="${c1}"/>
              <stop offset="100%" stop-color="${c2}"/>
            </linearGradient>
          </defs>
          <path d="M20 3L34 9.5V20.5C34 28.4 27.9 34.4 20 37C12.1 34.4 6 28.4 6 20.5V9.5L20 3Z" fill="url(#${uid})" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="1.4"/>
          <path d="M20 10.5L22.4 15.4L27.8 16.2L23.9 20L24.8 25.4L20 22.8L15.2 25.4L16.1 20L12.2 16.2L17.6 15.4L20 10.5Z" fill="#FFFFFF" fill-opacity="0.92"/>
          <text x="20" y="32.5" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="800" font-family="system-ui, sans-serif">#${rank}</text>
        </svg>
      `;
    },

    vanguardDiamond(size) {
      const s = size || 18;
      const uid = 'vg_' + Math.floor(Math.random() * 1e6);
      return `
        <svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="${uid}" x1="2" y1="4" x2="22" y2="21" gradientUnits="userSpaceOnUse">
              <stop stop-color="#34D399"/>
              <stop offset="1" stop-color="#059669"/>
            </linearGradient>
          </defs>
          <path d="M6 4H18L22 9.5L12 21L2 9.5L6 4Z" fill="url(#${uid})" stroke="#A7F3D0" stroke-width="1.2"/>
          <path d="M2 9.5H22M12 21L8.5 9.5L12 4L15.5 9.5L12 21Z" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="1"/>
        </svg>
      `;
    },

    rankIndicator(rank, size) {
      if (rank === 1) return CQ.Icons.trophy('gold', size || 30);
      if (rank === 2) return CQ.Icons.trophy('silver', size || 28);
      if (rank === 3) return CQ.Icons.trophy('bronze', size || 28);
      if (rank === 4 || rank === 5) return CQ.Icons.specialBadge(rank, size || 26);
      return `<span class="rank-num">#${rank}</span>`;
    },

    ui(name, size) {
      const s = size || 18;
      const paths = {
        trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
        flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
        bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
        book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
        code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
        rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
        target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
        trending: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
        shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
        diamond: '<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>',
        calendar: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
        check: '<polyline points="20 6 9 17 4 12"/>',
        home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
        award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
        users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
        search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
        moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
        info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
        refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
        lock: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
        sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/>'
      };
      return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.sparkles}</svg>`;
    },

    /**
     * Generates a clean, stylized SVG avatar for each student (consistent by avatarSeed)
     */
    avatar(student, size) {
      const s = size || 40;
      const seed = student.avatarSeed || 1;
      const skinTones = ['#FBD3B6', '#F1C29B', '#D99B72', '#B77B55', '#8D583C'];
      const hairColors = ['#1E293B', '#451A03', '#7C2D12', '#1E1B4B', '#701A75', '#0F766E'];
      const hoodieColors = ['#7C5CFF', '#0EA5E9', '#10B981', '#F59E0B', '#EC4899', '#6366F1', '#14B8A6', '#EF4444'];
      const bgPairs = [
        ['#1E1B4B', '#312E81'],
        ['#083344', '#155E75'],
        ['#064E3B', '#047857'],
        ['#3B0764', '#6B21A8'],
        ['#451A03', '#92400E'],
        ['#1E293B', '#334155']
      ];

      const skin = skinTones[seed % skinTones.length];
      const hair = hairColors[(seed * 3) % hairColors.length];
      const hoodie = student.accent || hoodieColors[(seed * 5) % hoodieColors.length];
      const bg = bgPairs[seed % bgPairs.length];
      const hasGlasses = seed % 3 === 0;
      const hasHeadphones = seed % 4 === 1;
      const hairStyle = seed % 3;
      const uid = 'av_' + seed + '_' + Math.floor(Math.random() * 1e5);

      let hairSvg = '';
      if (hairStyle === 0) {
        hairSvg = `<path d="M13 21C13 13 18 9.5 24 9.5C30 9.5 35 13 35 21C33 17.5 29.5 16 24 16C18.5 16 15 17.5 13 21Z" fill="${hair}"/>`;
      } else if (hairStyle === 1) {
        hairSvg = `<path d="M12 24C12 13 17 8.5 24 8.5C31 8.5 36 13 36 24V28H33V20C31 16 28 15 24 15C20 15 17 16 15 20V28H12V24Z" fill="${hair}"/>`;
      } else {
        hairSvg = `<path d="M13 20C13 12 18 8.5 25 9C31 9.4 35 13 35 20C32 16 27 14 21 15.5C17 16.5 15 18 13 20Z" fill="${hair}"/><circle cx="24" cy="10" r="3.5" fill="${hair}"/>`;
      }

      const glassesSvg = hasGlasses
        ? `<rect x="16.8" y="21.2" width="5.6" height="3.8" rx="1.2" stroke="#0F172A" stroke-width="1.3" fill="#FFFFFF" fill-opacity="0.22"/>
           <rect x="25.6" y="21.2" width="5.6" height="3.8" rx="1.2" stroke="#0F172A" stroke-width="1.3" fill="#FFFFFF" fill-opacity="0.22"/>
           <line x1="22.4" y1="23" x2="25.6" y2="23" stroke="#0F172A" stroke-width="1.3"/>`
        : '';

      const headphonesSvg = hasHeadphones
        ? `<path d="M12 22C12 14.5 17 9 24 9C31 9 36 14.5 36 22" stroke="#E2E8F0" stroke-width="2.2" fill="none"/>
           <rect x="9.5" y="20" width="3.5" height="7" rx="1.7" fill="${hoodie}"/>
           <rect x="35" y="20" width="3.5" height="7" rx="1.7" fill="${hoodie}"/>`
        : '';

      return `
        <svg class="cq-avatar" width="${s}" height="${s}" viewBox="0 0 48 48" fill="none" role="img" aria-label="${student.username} avatar">
          <defs>
            <linearGradient id="${uid}" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
              <stop stop-color="${bg[0]}"/>
              <stop offset="1" stop-color="${bg[1]}"/>
            </linearGradient>
          </defs>
          <rect width="48" height="48" rx="14" fill="url(#${uid})"/>
          <path d="M9 48C10 38 15.8 33 24 33C32.2 33 38 38 39 48H9Z" fill="${hoodie}"/>
          <path d="M19 33L24 38.5L29 33" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="20.8" y="28.5" width="6.4" height="6" rx="2.5" fill="${skin}"/>
          <ellipse cx="24" cy="22.5" rx="9.5" ry="10.2" fill="${skin}"/>
          ${hairSvg}
          ${headphonesSvg}
          <circle cx="20" cy="23" r="1.35" fill="#0F172A"/>
          <circle cx="28" cy="23" r="1.35" fill="#0F172A"/>
          ${glassesSvg}
          <path d="M21.2 27.2C22.4 28.4 25.6 28.4 26.8 27.2" stroke="#7C2D12" stroke-opacity="0.7" stroke-width="1.4" stroke-linecap="round"/>
        </svg>
      `;
    }
  };
})(window);
