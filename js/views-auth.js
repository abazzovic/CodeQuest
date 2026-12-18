/**
 * CodeQuest — 16-Bit Retro Arcade Title Screen ("INSERT COIN // PLAYER SELECT")
 */
(function (global) {
  'use strict';

  const CQ = (global.CodeQuest = global.CodeQuest || {});

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const SHOWCASE_SNIPPETS = {
    htmlcss: {
      badge: 'BOSS STAGE · +220 XP',
      code: `<article class="rank-card">\n  <h2>Elena_Web16</h2>\n  <span class="xp">GRADE 10</span>\n</article>\n\n<style>\n.rank-card {\n  display: flex;\n  justify-content: space-between;\n}\n</style>`
    },
    java: {
      badge: 'STAGE 1-1 · +60 XP',
      code: `int x = 5;\nint y = 3;\nSystem.out.println(x + y * 2);\n// OUTPUT => 11`
    }
  };

  const AVATAR_CHARACTERS = [
    { seed: 0, name: 'CORAL',  color: '#EF476F' },
    { seed: 1, name: '1-UP',   color: '#06D6A0' },
    { seed: 2, name: 'COIN',   color: '#FFD166' },
    { seed: 3, name: 'SKY',    color: '#118AB2' },
    { seed: 4, name: 'PIXEL',  color: '#8338EC' },
    { seed: 5, name: 'STEEL',  color: '#A5A8C7' }
  ];

  CQ.renderAuthGate = function (state, uiState) {
    const auth = uiState.auth || {};
    const mode = auth.mode === 'signup' ? 'signup' : 'login';
    const showcaseTab = auth.showcaseTab === 'java' ? 'java' : 'htmlcss';
    const snippet = SHOWCASE_SNIPPETS[showcaseTab];
    const top3 = CQ.computeRankings(state.students, 'overall', 'ALL').slice(0, 3);
    const totalStudents = state.students.length;

    const regUsername = auth.regUsername || '';
    const regClass = auth.regClass || '10A';
    const regAvatarSeed = typeof auth.regAvatarSeed === 'number' ? auth.regAvatarSeed : 0;
    const avail = CQ.checkUsernameAvailability(state, regUsername);

    const showLoginPass = Boolean(auth.showLoginPass);
    const showRegPass = Boolean(auth.showRegPass);

    let mascotState = auth.mascotState || 'idle';
    if (auth.successState) mascotState = 'celebrating';
    else if (auth.passFocused) mascotState = (mode === 'login' ? showLoginPass : showRegPass) ? 'peek' : 'shy';
    else if (auth.error) mascotState = 'thinking';

    const mascotLine = mascotState === 'celebrating'
      ? 'PLAYER READY! LOADING WORLD MAP...'
      : mascotState === 'shy'
        ? 'EYES COVERED! YOUR SECRET CODE IS SAFE.'
        : mascotState === 'peek'
          ? 'PEEKING TO CHECK FOR TYPOS...'
          : mascotState === 'thinking'
            ? 'RETRY! CHECK USERNAME OR PASSWORD.'
            : mascotState === 'typing'
              ? 'NICE HANDLE! READY FOR HIGH SCORES.'
              : mode === 'signup'
                ? 'PICK YOUR CHARACTER & ENTER THE ARCADE!'
                : 'INSERT COIN OR SIGN IN TO CONTINUE QUEST.';

    return `
      <div class="arcade-auth-screen ${auth.exiting ? 'is-exiting' : ''}" id="auth-gate" role="main">
        <div class="auth-util-bar">
          <span class="pixel-blink-tag">● INSERT COIN · CREDIT 99</span>
          <div class="auth-util-btns">
            <button type="button" class="arcade-btn arcade-btn--xs ${global.CQAudio && global.CQAudio.isEnabled() ? 'arcade-btn--emerald' : ''}" id="btn-toggle-sfx" title="Toggle 8-Bit Arcade Sound Effects">
              SFX: ${global.CQAudio && global.CQAudio.isEnabled() ? 'ON' : 'OFF'}
            </button>
            <button type="button" class="arcade-btn arcade-btn--xs" id="btn-toggle-crt" title="Toggle CRT Scanlines">CRT</button>
            <button type="button" class="arcade-btn arcade-btn--xs" id="btn-toggle-theme" title="Toggle Arcade Dark / Light Theme">
              ${state.theme === 'dark' ? 'LIGHT' : 'DARK'}
            </button>
          </div>
        </div>

        <div class="arcade-title-marquee">
          <div class="arcade-title-sub">16-BIT CODING STUDIO · INFORMATICS &amp; WEB</div>
          <h1 class="arcade-main-logo">CODEQUEST <span>//</span> ARCADE</h1>
        </div>

        <div class="arcade-auth-grid">
          <!-- LEFT CABINET SCREEN: CRT LIVE MONITOR & HIGH SCORE TEASER -->
          <section class="retro-window" aria-label="Arcade Cabinet Preview">
            <div class="retro-window__bar">
              <span class="retro-window__title">CRT-01 // LIVE DEMO</span>
              <span class="retro-win-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            </div>

            <div class="retro-window__body">
              <div class="crt-tab-row">
                <button type="button" class="arcade-btn arcade-btn--xs ${showcaseTab === 'htmlcss' ? 'arcade-btn--gold' : ''}" data-auth-showcase="htmlcss">HTML/CSS</button>
                <button type="button" class="arcade-btn arcade-btn--xs ${showcaseTab === 'java' ? 'arcade-btn--gold' : ''}" data-auth-showcase="java">JAVA DRILL</button>
                <span class="pixel-chip pixel-chip--emerald tabular">${escapeHtml(snippet.badge)}</span>
              </div>

              <pre class="crt-code-screen"><code>${CQ.highlightCode(snippet.code)}</code></pre>

              <div class="cabinet-scores-box">
                <div class="cabinet-scores-head">
                  <span class="pixel-label-gold">TOP 3 HIGH SCORES (${totalStudents} PLAYERS)</span>
                  <span class="pixel-chip pixel-chip--emerald">TOP 3% AWARD</span>
                </div>
                <div class="cabinet-scores-list">
                  ${top3.map((stu, idx) => `
                    <div class="cabinet-score-row">
                      <span class="cabinet-rank cabinet-rank--${idx + 1} tabular">${idx === 0 ? '1ST' : idx === 1 ? '2ND' : '3RD'}</span>
                      ${CQ.Icons.avatar(stu, 24)}
                      <strong class="cabinet-name">${escapeHtml(stu.username)}</strong>
                      <span class="pixel-grade-chip pixel-grade-chip--${stu.officialGrade} tabular">GR.${stu.officialGrade}</span>
                      <span class="cabinet-xp tabular">${stu.totalXp.toLocaleString()} XP</span>
                    </div>
                  `).join('')}
                </div>
              </div>

              <div class="arcade-rules-mini">
                <span>★ #1 = GRADE 10</span>
                <span>★ #2–#5 = GRADE 9</span>
                <span>★ 0 XP FOR GUESSING</span>
              </div>
            </div>
          </section>

          <!-- RIGHT CABINET SCREEN: START GAME / PLAYER SELECT -->
          <section class="retro-window ${auth.shake ? 'is-shaking' : ''}" id="auth-card" aria-label="Player Select">
            <div class="retro-window__bar retro-window__bar--accent">
              <span class="retro-window__title">${mode === 'login' ? '1P START // SIGN IN' : 'PLAYER SELECT // NEW GAME'}</span>
              <span class="retro-win-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            </div>

            <div class="retro-window__body">
              <div class="auth-mascot-box">
                ${CQ.Mascot ? CQ.Mascot.renderSvg({ state: mascotState, size: 68, id: 'auth-mascot-svg' }) : ''}
                <div class="auth-mascot-dialog">
                  <span class="pixel-label-sky">BIT // ARCADE MENTOR</span>
                  <p id="auth-mascot-line">${escapeHtml(mascotLine)}</p>
                </div>
              </div>

              <div class="arcade-mode-switch" role="tablist" aria-label="Auth Mode">
                <button type="button" class="arcade-btn ${mode === 'login' ? 'arcade-btn--gold' : ''}" data-auth-mode="login" role="tab" aria-selected="${mode === 'login'}">
                  START GAME
                </button>
                <button type="button" class="arcade-btn ${mode === 'signup' ? 'arcade-btn--emerald' : ''}" data-auth-mode="signup" role="tab" aria-selected="${mode === 'signup'}">
                  NEW PLAYER
                </button>
              </div>

              ${mode === 'login' ? `
                <form id="auth-login-form" class="arcade-form" novalidate>
                  <div class="arcade-field">
                    <label for="auth-login-id">PLAYER NAME OR EMAIL</label>
                    <input type="text" id="auth-login-id" name="identifier" placeholder="Elena_Web16" value="${escapeHtml(auth.loginId || '')}" autocomplete="username" required />
                  </div>

                  <div class="arcade-field">
                    <label for="auth-login-pass">SECRET PASSWORD</label>
                    <div class="arcade-pass-wrap">
                      <input type="${showLoginPass ? 'text' : 'password'}" id="auth-login-pass" name="password" placeholder="codequest" value="${escapeHtml(auth.loginPass || '')}" autocomplete="current-password" required />
                      <button type="button" class="arcade-eye-btn" data-toggle-pass="login" aria-label="Toggle password">
                        ${CQ.Icons.ui(showLoginPass ? 'eyeOff' : 'eye', 16)}
                      </button>
                    </div>
                  </div>

                  <div class="arcade-form-meta">
                    <label class="arcade-checkbox">
                      <input type="checkbox" id="auth-remember" ${auth.remember !== false ? 'checked' : ''} />
                      <span>SAVE MEMORY CARD</span>
                    </label>
                    <span class="demo-pass-hint">PASS: codequest</span>
                  </div>

                  ${auth.error ? `<div class="arcade-alert arcade-alert--red" role="alert">${escapeHtml(auth.error)}</div>` : ''}

                  <button type="submit" class="arcade-btn arcade-btn--primary arcade-btn--full ${auth.successState ? 'arcade-btn--emerald' : ''}" id="btn-auth-submit" ${auth.successState ? 'disabled' : ''}>
                    ${auth.successState ? '✓ PLAYER LOADED!' : '▶ PRESS START (SIGN IN)'}
                  </button>
                </form>
              ` : `
                <form id="auth-signup-form" class="arcade-form" novalidate>
                  <div class="arcade-field">
                    <label>CHARACTER SELECT</label>
                    <div class="char-select-grid" role="radiogroup" aria-label="Select Character Avatar">
                      ${AVATAR_CHARACTERS.map((ch) => `
                        <button type="button" class="char-slot ${regAvatarSeed === ch.seed ? 'is-selected' : ''}" data-pick-avatar="${ch.seed}" style="--char-color:${ch.color}">
                          <span class="char-slot__avatar" ${regAvatarSeed === ch.seed ? 'id="auth-avatar-preview"' : ''}>
                            ${CQ.Icons.avatar({ username: regUsername.trim() || 'P1', avatarSeed: ch.seed }, 34)}
                          </span>
                          <span class="char-slot__name">${ch.name}</span>
                        </button>
                      `).join('')}
                    </div>
                  </div>

                  <div class="arcade-field">
                    <div class="arcade-field__row">
                      <label for="auth-reg-username">PLAYER HANDLE</label>
                      <span class="avail-badge avail-badge--${avail.status}" id="auth-username-status">${escapeHtml(avail.message)}</span>
                    </div>
                    <input type="text" id="auth-reg-username" name="username" placeholder="Marko_16Bit" value="${escapeHtml(regUsername)}" autocomplete="username" maxlength="20" required />
                  </div>

                  <div class="arcade-field">
                    <label>SELECT CLASS GUILD</label>
                    <div class="class-select-4" role="radiogroup" aria-label="Select Class">
                      ${['10A', '10B', '11A', '11B'].map((clsId) => `
                        <button type="button" class="arcade-btn arcade-btn--xs ${regClass === clsId ? 'arcade-btn--lavender' : ''}" data-pick-class="${clsId}">${clsId}</button>
                      `).join('')}
                    </div>
                  </div>

                  <div class="arcade-field">
                    <label for="auth-reg-pass">SECRET PASSWORD</label>
                    <div class="arcade-pass-wrap">
                      <input type="${showRegPass ? 'text' : 'password'}" id="auth-reg-pass" name="password" placeholder="Min 4 chars" value="${escapeHtml(auth.regPass || '')}" autocomplete="new-password" required />
                      <button type="button" class="arcade-eye-btn" data-toggle-pass="signup" aria-label="Toggle password">
                        ${CQ.Icons.ui(showRegPass ? 'eyeOff' : 'eye', 16)}
                      </button>
                    </div>
                  </div>

                  ${auth.error ? `<div class="arcade-alert arcade-alert--red" role="alert">${escapeHtml(auth.error)}</div>` : ''}

                  <button type="submit" class="arcade-btn arcade-btn--emerald arcade-btn--full" id="btn-auth-submit" ${auth.successState ? 'disabled' : ''}>
                    ${auth.successState ? '✓ CHARACTER CREATED!' : '▶ CREATE PLAYER & START'}
                  </button>
                </form>
              `}

              <div class="arcade-demo-strip">
                <button type="button" class="arcade-demo-blink" id="btn-demo-login">
                  &gt;&gt; CONTINUE AS DEMO PLAYER (Elena_Web16) &lt;&lt;
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    `;
  };
})(window);
