/**
 * CodeQuest — Uniform 1.5px-Stroke SVG Iconography, Refined Metallic Trophies & Editorial Avatars
 */
(function (global) {
  'use strict';

  const CQ = (global.CodeQuest = global.CodeQuest || {});

  CQ.Icons = {
    /**
     * Refined metallic trophy (1.5px stroke + subtle tinted fill)
     */
    trophy(metal, size) {
      const s = size || 24;
      const palettes = {
        gold:   { stroke: '#F59E0B', fill: 'rgba(245, 158, 11, 0.14)' },
        silver: { stroke: '#94A3B8', fill: 'rgba(148, 163, 184, 0.14)' },
        bronze: { stroke: '#B45309', fill: 'rgba(180, 83, 9, 0.16)' }
      };
      const p = palettes[metal] || palettes.gold;
      return `
        <svg class="cq-trophy cq-trophy--${metal}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${p.stroke}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" fill="${p.fill}"/>
          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>
          <path d="M4 22h16"/>
        </svg>
      `;
    },

    /**
     * Disciplined editorial shield crest for 4th & 5th places
     */
    specialBadge(rank, size) {
      const s = size || 22;
      const isFourth = rank === 4;
      const stroke = isFourth ? '#6366F1' : '#818CF8';
      const fill = isFourth ? 'rgba(79, 70, 229, 0.14)' : 'rgba(99, 102, 241, 0.10)';
      return `
        <svg class="cq-special-badge cq-special-badge--${rank}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 2.5 19.5 6v6c0 5-3.4 8.5-7.5 9.5C7.9 20.5 4.5 17 4.5 12V6L12 2.5Z" fill="${fill}" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
          <text x="12" y="15" text-anchor="middle" fill="${stroke}" font-size="9" font-weight="600" font-family="'JetBrains Mono', ui-monospace, monospace">${rank}</text>
        </svg>
      `;
    },

    /**
     * Crisp 1.5px-stroke emerald diamond for Top 3% Vanguard Recognition
     */
    vanguardDiamond(size) {
      const s = size || 15;
      return `
        <svg class="cq-vanguard-icon" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6 3h12l4 6-10 13L2 9Z" fill="rgba(16, 185, 129, 0.14)"/>
          <path d="M11 3 8 9l4 13 4-13-3-6"/>
          <path d="M2 9h20"/>
        </svg>
      `;
    },

    rankIndicator(rank, size) {
      if (rank === 1) return CQ.Icons.trophy('gold', size || 18);
      if (rank === 2) return CQ.Icons.trophy('silver', size || 18);
      if (rank === 3) return CQ.Icons.trophy('bronze', size || 18);
      if (rank === 4 || rank === 5) return CQ.Icons.specialBadge(rank, size || 20);
      return `<span class="rank-num">#${rank}</span>`;
    },

    /**
     * Uniform 1.5px-stroke Lucide-style UI icons
     */
    ui(name, size) {
      const s = size || 16;
      const paths = {
        trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
        flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
        bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
        book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
        code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
        rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
        target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
        trending: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
        shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
        diamond: '<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>',
        calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
        check: '<polyline points="20 6 9 17 4 12"/>',
        checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
        xCircle: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
        circle: '<circle cx="12" cy="12" r="9"/>',
        x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
        home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
        award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
        users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
        search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
        moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
        info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
        refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
        lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
        sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/>',
        arrowUp: '<path d="m18 15-6-6-6 6"/>',
        arrowDown: '<path d="m6 9 6 6 6-6"/>',
        arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
        minus: '<line x1="5" y1="12" x2="19" y2="12"/>',
        star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
        alertCircle: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'
      };
      return `<svg class="cq-icon" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.info}</svg>`;
    },

    /**
     * Clean, muted SaaS-editorial SVG avatar (disciplined 8px rounded-square frame)
     */
    avatar(student, size) {
      const s = size || 36;
      const seed = student.avatarSeed || 1;
      const skinTones = ['#F5D0B5', '#E8BC98', '#D19972', '#AD7552', '#825238'];
      const hairColors = ['#18181B', '#3F2718', '#5C2C16', '#27272A', '#3B2F2F', '#1F2937'];
      const hoodieColors = ['#4F46E5', '#475569', '#0F766E', '#374151', '#4338CA', '#52525B', '#334155', '#047857'];
      const bgTones = ['#1E222B', '#1C232B', '#1D2422', '#23202B', '#25221E', '#1E2128'];

      const skin = skinTones[seed % skinTones.length];
      const hair = hairColors[(seed * 3) % hairColors.length];
      const hoodie = hoodieColors[(seed * 5) % hoodieColors.length];
      const bg = bgTones[seed % bgTones.length];
      const hasGlasses = seed % 3 === 0;
      const hasHeadphones = seed % 4 === 1;
      const hairStyle = seed % 3;

      let hairSvg = '';
      if (hairStyle === 0) {
        hairSvg = `<path d="M13 21C13 13.5 18 10 24 10C30 10 35 13.5 35 21C33 17.5 29.5 16 24 16C18.5 16 15 17.5 13 21Z" fill="${hair}"/>`;
      } else if (hairStyle === 1) {
        hairSvg = `<path d="M12.5 24C12.5 13.5 17 9 24 9C31 9 35.5 13.5 35.5 24V27.5H33V20C31 16 28 15 24 15C20 15 17 16 15 20V27.5H12.5V24Z" fill="${hair}"/>`;
      } else {
        hairSvg = `<path d="M13 20C13 12.5 18 9 25 9.5C31 10 35 13.5 35 20C32 16 27 14.5 21 16C17 17 15 18 13 20Z" fill="${hair}"/><circle cx="24" cy="10.5" r="3" fill="${hair}"/>`;
      }

      const glassesSvg = hasGlasses
        ? `<rect x="17" y="21.4" width="5.4" height="3.6" rx="1" stroke="#18181B" stroke-width="1.2" fill="#FFFFFF" fill-opacity="0.18"/>
           <rect x="25.6" y="21.4" width="5.4" height="3.6" rx="1" stroke="#18181B" stroke-width="1.2" fill="#FFFFFF" fill-opacity="0.18"/>
           <line x1="22.4" y1="23.1" x2="25.6" y2="23.1" stroke="#18181B" stroke-width="1.2"/>`
        : '';

      const headphonesSvg = hasHeadphones
        ? `<path d="M12.5 22C12.5 15 17.2 9.5 24 9.5C30.8 9.5 35.5 15 35.5 22" stroke="#9CA3AF" stroke-width="1.8" fill="none"/>
           <rect x="10" y="20" width="3.2" height="6.5" rx="1.4" fill="#6B7280"/>
           <rect x="34.8" y="20" width="3.2" height="6.5" rx="1.4" fill="#6B7280"/>`
        : '';

      return `
        <svg class="cq-avatar" width="${s}" height="${s}" viewBox="0 0 48 48" fill="none" role="img" aria-label="${student.username} avatar">
          <rect width="48" height="48" rx="8" fill="${bg}"/>
          <path d="M9 48C10 38.5 15.8 33.5 24 33.5C32.2 33.5 38 38.5 39 48H9Z" fill="${hoodie}"/>
          <path d="M19.5 33.5L24 38L28.5 33.5" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="21" y="29" width="6" height="5.5" rx="2" fill="${skin}"/>
          <ellipse cx="24" cy="22.8" rx="9.2" ry="9.8" fill="${skin}"/>
          ${hairSvg}
          ${headphonesSvg}
          <circle cx="20.2" cy="23.2" r="1.25" fill="#18181B"/>
          <circle cx="27.8" cy="23.2" r="1.25" fill="#18181B"/>
          ${glassesSvg}
          <path d="M21.4 27.2C22.6 28.2 25.4 28.2 26.6 27.2" stroke="#6B3A24" stroke-opacity="0.65" stroke-width="1.3" stroke-linecap="round"/>
        </svg>
      `;
    }
  };
})(window);
