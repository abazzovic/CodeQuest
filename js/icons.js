/**
 * CodeQuest — Crisp 1.5px-Stroke SVG Iconography, Refined Rank Badges & Modern Geometric Esports Avatars
 */
(function (global) {
  'use strict';

  const CQ = (global.CodeQuest = global.CodeQuest || {});

  CQ.Icons = {
    trophy(metal, size) {
      const s = size || 22;
      const palettes = {
        gold:   { stroke: '#FFD166', fill: 'rgba(255, 209, 102, 0.25)' },
        silver: { stroke: '#CBD5E1', fill: 'rgba(203, 213, 225, 0.22)' },
        bronze: { stroke: '#F4845F', fill: 'rgba(244, 132, 95, 0.22)' }
      };
      const p = palettes[metal] || palettes.gold;
      return `
        <svg class="cq-trophy cq-trophy--${metal}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${p.stroke}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" fill="${p.fill}"/>
          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>
          <path d="M4 22h16"/>
        </svg>
      `;
    },

    specialBadge(rank, size) {
      const s = size || 24;
      const isFourth = rank === 4;
      const stroke = isFourth ? '#8338EC' : '#118AB2';
      const fill = isFourth ? 'rgba(131, 56, 236, 0.22)' : 'rgba(17, 138, 178, 0.22)';
      return `
        <svg class="cq-special-badge cq-special-badge--${rank}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 2.5 19.5 6v6c0 5-3.4 8.5-7.5 9.5C7.9 20.5 4.5 17 4.5 12V6L12 2.5Z" fill="${fill}" stroke="${stroke}" stroke-width="1.55" stroke-linejoin="round"/>
          <text x="12" y="15" text-anchor="middle" fill="${stroke}" font-size="9" font-weight="700" font-family="'JetBrains Mono', ui-monospace, monospace">${rank}</text>
        </svg>
      `;
    },

    vanguardDiamond(size) {
      const s = size || 15;
      return `
        <svg class="cq-vanguard-icon" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#06D6A0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6 3h12l4 6-10 13L2 9Z" fill="rgba(6, 214, 160, 0.22)"/>
          <path d="M11 3 8 9l4 13 4-13-3-6"/>
          <path d="M2 9h20"/>
        </svg>
      `;
    },

    /**
     * Hand-drawn SVG marker squiggle underline (used sparingly under focal words)
     */
    squiggle(width, color) {
      const w = width || 110;
      const c = color || 'currentColor';
      return `
        <svg class="hand-squiggle" width="${w}" height="10" viewBox="0 0 120 10" fill="none" preserveAspectRatio="none" aria-hidden="true">
          <path d="M2 7.5C22 2.2 44 8.8 66 4.2C84 1.2 102 6.8 118 3.5" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>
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
        award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
        users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
        search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
        moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
        info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
        refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
        lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
        play: '<polygon points="6 4 20 12 6 20 6 4"/>',
        sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="2" y1="14" x2="6" y2="14"/><line x1="10" y1="8" x2="14" y2="8"/><line x1="18" y1="16" x2="22" y2="16"/>',
        arrowUp: '<path d="m18 15-6-6-6 6"/>',
        arrowDown: '<path d="m6 9 6 6 6-6"/>',
        arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
        minus: '<line x1="5" y1="12" x2="19" y2="12"/>',
        alertCircle: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
        layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
        x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
        eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
        eyeOff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/>',
        logOut: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
        user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
        userPlus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>',
        keyboard: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01"/><path d="M10 8h.01"/><path d="M14 8h.01"/><path d="M18 8h.01"/><path d="M8 12h.01"/><path d="M12 12h.01"/><path d="M16 12h.01"/><path d="M7 16h10"/>',
        swords: '<polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" y1="14" x2="9" y2="18"/><line x1="7" y1="17" x2="4" y2="20"/><line x1="3" y1="19" x2="5" y2="21"/>',
        chevronDown: '<path d="m6 9 6 6 6-6"/>',
        arrowUpDown: '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>'
      };
      return `<svg class="cq-icon" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.info}</svg>`;
    },

    /**
     * Modern geometric gaming/esports avatar (crisp Gen-Z aesthetic, zero cartoonish clutter)
     */
    avatar(student, size) {
      const s = size || 38;
      const seed = student.avatarSeed || 1;
      const palettes = [
        { bg: '#1A1B2E', shape: '#FFD166', accent: '#EF476F', hi: '#FFF7D6' },
        { bg: '#112224', shape: '#06D6A0', accent: '#FFD166', hi: '#D4FFF1' },
        { bg: '#261426', shape: '#EF476F', accent: '#FFD166', hi: '#FFD6E0' },
        { bg: '#122236', shape: '#118AB2', accent: '#06D6A0', hi: '#D0F0FF' },
        { bg: '#1E1533', shape: '#8338EC', accent: '#FFD166', hi: '#EAD8FF' },
        { bg: '#231D15', shape: '#FFD166', accent: '#118AB2', hi: '#FFF4CC' }
      ];
      const pal = palettes[seed % palettes.length];
      const pattern = seed % 4;
      const initials = (student.username || 'CQ').slice(0, 2).toUpperCase();

      let geo = '';
      if (pattern === 0) {
        geo = `
          <polygon points="0,48 48,14 48,48" fill="${pal.shape}" fill-opacity="0.22"/>
          <polygon points="0,0 26,0 0,26" fill="${pal.accent}" fill-opacity="0.26"/>
          <path d="M10 34L24 10L38 34H10Z" fill="none" stroke="${pal.shape}" stroke-width="1.8" stroke-opacity="0.75"/>
          <circle cx="24" cy="25" r="9" fill="${pal.bg}" stroke="${pal.hi}" stroke-width="1.2" stroke-opacity="0.5"/>
        `;
      } else if (pattern === 1) {
        geo = `
          <rect x="24" y="0" width="24" height="24" fill="${pal.shape}" fill-opacity="0.22"/>
          <rect x="0" y="24" width="24" height="24" fill="${pal.accent}" fill-opacity="0.22"/>
          <polygon points="24,6 40,15 40,33 24,42 8,33 8,15" fill="${pal.bg}" stroke="${pal.shape}" stroke-width="1.7"/>
        `;
      } else if (pattern === 2) {
        geo = `
          <circle cx="40" cy="8" r="18" fill="${pal.accent}" fill-opacity="0.22"/>
          <circle cx="8" cy="42" r="16" fill="${pal.shape}" fill-opacity="0.25"/>
          <rect x="10" y="10" width="28" height="28" rx="6" transform="rotate(45 24 24)" fill="${pal.bg}" stroke="${pal.shape}" stroke-width="1.6"/>
        `;
      } else {
        geo = `
          <path d="M0 32L48 16V48H0V32Z" fill="${pal.shape}" fill-opacity="0.22"/>
          <path d="M0 16L48 0V12L0 28V16Z" fill="${pal.accent}" fill-opacity="0.18"/>
          <rect x="11" y="11" width="26" height="26" rx="7" fill="${pal.bg}" stroke="${pal.hi}" stroke-width="1.4" stroke-opacity="0.65"/>
        `;
      }

      return `
        <svg class="cq-avatar" width="${s}" height="${s}" viewBox="0 0 48 48" fill="none" role="img" aria-label="${student.username} avatar">
          <rect width="48" height="48" rx="4" fill="${pal.bg}"/>
          ${geo}
          <rect x="1.5" y="1.5" width="45" height="45" rx="3" stroke="#000000" stroke-width="3"/>
          <text x="24" y="29" text-anchor="middle" fill="${pal.hi}" font-size="13.5" font-weight="700" font-family="'JetBrains Mono', ui-monospace, monospace" letter-spacing="-0.03em">${initials}</text>
        </svg>
      `;
    }
  };
})(window);
