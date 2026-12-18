/**
 * CodeQuest — Reusable Animated Inline SVG Coding Mentor Mascot ("Bit")
 * 5 expressive pose states: idle | typing | thinking | celebrating | shy / peek
 * Pure inline SVG + CSS transforms (zero external assets, Dark/Light & reduced-motion aware).
 */
(function (global) {
  'use strict';

  const CQ = (global.CodeQuest = global.CodeQuest || {});

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  CQ.Mascot = {
    /**
     * Render the geometric CodeQuest Tech-Bot Mentor SVG
     * @param {Object} opts - { state: 'idle'|'typing'|'thinking'|'celebrating'|'shy'|'peek', size: number, id: string }
     */
    renderSvg(opts) {
      const o = opts || {};
      const pose = o.state || 'idle';
      const size = o.size || 76;
      const idAttr = o.id ? ` id="${escapeHtml(o.id)}"` : '';

      return `
        <svg${idAttr} class="cq-mascot mascot--${escapeHtml(pose)}" width="${size}" height="${size}" viewBox="0 0 96 96" fill="none" role="img" aria-label="CodeQuest Ментор (${escapeHtml(pose)})">
          <!-- Celebratory geometric sparkles & checkmark burst -->
          <g class="m-sparkles" aria-hidden="true">
            <path d="M16 20L18 14L20 20L26 22L20 24L18 30L16 24L10 22Z" fill="#FFD166"/>
            <path d="M77 16L78.5 11.5L80 16L84.5 17.5L80 19L78.5 23.5L77 19L72.5 17.5Z" fill="#06D6A0"/>
            <circle cx="82" cy="34" r="2.6" fill="#EF476F"/>
            <circle cx="14" cy="38" r="2.2" fill="#118AB2"/>
          </g>

          <!-- Thinking subtle pulsing indicator -->
          <g class="m-thought" aria-hidden="true">
            <circle class="m-dot m-dot-1" cx="73" cy="24" r="2.2" fill="#FFD166"/>
            <circle class="m-dot m-dot-2" cx="80" cy="18" r="2.8" fill="#EF476F"/>
            <circle class="m-dot m-dot-3" cx="87" cy="12" r="3.4" fill="#8338EC"/>
          </g>

          <!-- Ground shadow (scales subtly with floating/jumping) -->
          <ellipse class="m-shadow" cx="48" cy="87" rx="20" ry="3.5" fill="currentColor" fill-opacity="0.16"/>

          <!-- Main animated body group -->
          <g class="m-body">
            <!-- Torso / Hoodie Core -->
            <rect class="m-torso" x="28" y="61" width="40" height="20" rx="4" fill="var(--mascot-shell)" stroke="var(--mascot-stroke)" stroke-width="2.4"/>
            <path d="M40 67L36 71L40 75" stroke="#06D6A0" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter"/>
            <path d="M56 67L60 71L56 75" stroke="#06D6A0" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter"/>
            <line x1="50" y1="66" x2="46" y2="76" stroke="#FFD166" stroke-width="1.8" stroke-linecap="square"/>

            <!-- Head group (tilts in thinking, nods in typing) -->
            <g class="m-head">
              <!-- Minimalist antenna node -->
              <line x1="48" y1="19" x2="48" y2="12" stroke="var(--mascot-stroke)" stroke-width="2.4" stroke-linecap="square"/>
              <circle class="m-led" cx="48" cy="10" r="3.6" fill="#FFD166" stroke="#000000" stroke-width="1.4"/>

              <!-- Side ear pods -->
              <rect x="19" y="34" width="5" height="14" rx="1.5" fill="var(--mascot-accent)" stroke="var(--mascot-stroke)" stroke-width="2"/>
              <rect x="72" y="34" width="5" height="14" rx="1.5" fill="var(--mascot-accent)" stroke="var(--mascot-stroke)" stroke-width="2"/>

              <!-- Geometric helmet/head shell -->
              <rect x="23" y="20" width="50" height="39" rx="6" fill="var(--mascot-shell)" stroke="var(--mascot-stroke)" stroke-width="2.4"/>
              <!-- Specular top highlight -->
              <path d="M31 24H65" stroke="#FFFFFF" stroke-opacity="0.24" stroke-width="2" stroke-linecap="square"/>

              <!-- CRT visor screen -->
              <rect x="29" y="28" width="38" height="23" rx="3" fill="#0B0D18" stroke="#06D6A0" stroke-width="1.6"/>

              <!-- Minimalist pixel-glasses rim accent -->
              <rect x="31" y="31" width="15" height="14" rx="2" stroke="#118AB2" stroke-opacity="0.55" stroke-width="1.2"/>
              <rect x="50" y="31" width="15" height="14" rx="2" stroke="#118AB2" stroke-opacity="0.55" stroke-width="1.2"/>

              <!-- Standard expressive eyes (with cursor/input pupil tracking + blink) -->
              <g class="m-eyes-normal">
                <g class="m-pupils">
                  <rect class="m-eye-l" x="36" y="34.5" width="5.5" height="7" rx="1" fill="#06D6A0"/>
                  <rect class="m-eye-r" x="54.5" y="34.5" width="5.5" height="7" rx="1" fill="#06D6A0"/>
                  <rect x="37" y="35.5" width="2" height="2" fill="#FFFFFF"/>
                  <rect x="55.5" y="35.5" width="2" height="2" fill="#FFFFFF"/>
                </g>
              </g>

              <!-- Happy curved eyes (shown only in celebrating state) -->
              <g class="m-eyes-happy">
                <path d="M34.5 39C36.5 35.5 41 35.5 43 39" stroke="#FFD166" stroke-width="2.6" stroke-linecap="round"/>
                <path d="M53 39C55 35.5 59.5 35.5 61.5 39" stroke="#FFD166" stroke-width="2.6" stroke-linecap="round"/>
              </g>

              <!-- Subtle digital mouth line -->
              <path class="m-mouth-idle" d="M44 46.5Q48 48.5 52 46.5" stroke="#06D6A0" stroke-width="1.8" stroke-linecap="square"/>
              <path class="m-mouth-happy" d="M42.5 45.5Q48 50.5 53.5 45.5" stroke="#FFD166" stroke-width="2" stroke-linecap="round"/>
            </g>

            <!-- Mini floating code-pad (visible during typing) -->
            <g class="m-pad">
              <rect x="31" y="69" width="34" height="12" rx="2" fill="#0B0D18" stroke="#FFD166" stroke-width="1.6"/>
              <line x1="36" y1="73.5" x2="48" y2="73.5" stroke="#06D6A0" stroke-width="1.8" stroke-linecap="square"/>
              <line x1="36" y1="77" x2="57" y2="77" stroke="#EF476F" stroke-width="1.6" stroke-linecap="square"/>
            </g>

            <!-- Floating Articulated Hands (cover eyes in shy/peek, tap in typing, chin in thinking) -->
            <g class="m-hand-l">
              <rect x="14" y="61" width="12" height="9" rx="2" fill="var(--mascot-hand)" stroke="var(--mascot-stroke)" stroke-width="2"/>
            </g>
            <g class="m-hand-r">
              <rect x="70" y="61" width="12" height="9" rx="2" fill="var(--mascot-hand)" stroke="var(--mascot-stroke)" stroke-width="2"/>
            </g>
          </g>
        </svg>
      `;
    },

    /**
     * Floating Mentor Companion widget (collapsible so it never blocks code)
     */
    renderCompanion(config) {
      const c = config || {};
      const pose = c.state || 'idle';
      const minimized = Boolean(c.minimized);
      const message = c.message || 'Подготвен за чист код?';
      const label = c.label || 'Бит · Ментор';

      if (minimized) {
        return `
          <div class="mentor-dock mentor-dock--minimized" aria-label="Отвори CodeQuest Ментор">
            <button type="button" class="mentor-mini-btn" data-toggle-mentor="true" title="Отвори го CodeQuest Менторот">
              ${CQ.Mascot.renderSvg({ state: pose, size: 36, id: 'companion-mascot-svg' })}
              <span class="mentor-mini-dot" aria-hidden="true"></span>
            </button>
          </div>
        `;
      }

      return `
        <aside class="mentor-dock" aria-label="CodeQuest Ментор">
          <div class="mentor-bubble ${c.highlight ? `mentor-bubble--${escapeHtml(c.highlight)}` : ''}">
            <div class="mentor-bubble__head">
              <span class="mentor-bubble__name">${escapeHtml(label)}</span>
              <button type="button" class="mentor-min-btn" data-toggle-mentor="true" title="Скриј го менторот за фокус" aria-label="Скриј ментор">
                ${CQ.Icons.ui('minus', 12)}
              </button>
            </div>
            <p class="mentor-bubble__text">${escapeHtml(message)}</p>
          </div>
          <button type="button" class="mentor-avatar-trigger" data-toggle-mentor="true" title="Кликни за минимализирање">
            ${CQ.Mascot.renderSvg({ state: pose, size: 62, id: 'companion-mascot-svg' })}
          </button>
        </aside>
      `;
    }
  };
})(window);
