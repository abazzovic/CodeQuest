/**
 * CodeQuest — Split-Screen Authentication & Onboarding Gate (Sign In / Create Account)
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
      label: 'HTML / CSS',
      badge: 'Live Sandbox · +220 XP',
      code: `<article class="rank-card">\n  <h2>Elena_Web16</h2>\n  <span class="badge">Оценка 10</span>\n</article>\n\n<style>\n.rank-card {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}\n</style>`
    },
    java: {
      label: 'Java Drill',
      badge: 'Предвиди излез · +60 XP',
      code: `int x = 5;\nint y = 3;\nSystem.out.println(x + y * 2);\n// Точен излез: 11 (приоритет на *)`
    }
  };

  const AVATAR_SWATCHES = [
    { seed: 0, label: 'Индиго',  color: '#6366F1' },
    { seed: 1, label: 'Смарагд', color: '#10B981' },
    { seed: 2, label: 'Златна',  color: '#F59E0B' },
    { seed: 3, label: 'Виолет',  color: '#818CF8' },
    { seed: 4, label: 'Цијан',   color: '#06B6D4' },
    { seed: 5, label: 'Челик',   color: '#94A3B8' }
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

    const previewStudent = {
      username: regUsername.trim() || 'CQ',
      avatarSeed: regAvatarSeed
    };

    const showLoginPass = Boolean(auth.showLoginPass);
    const showRegPass = Boolean(auth.showRegPass);

    let mascotState = auth.mascotState || 'idle';
    if (auth.successState) mascotState = 'celebrating';
    else if (auth.passFocused) mascotState = (mode === 'login' ? showLoginPass : showRegPass) ? 'peek' : 'shy';
    else if (auth.error) mascotState = 'thinking';

    const mascotLine = mascotState === 'celebrating'
      ? 'Одлично! Влегуваме во CodeQuest!'
      : mascotState === 'shy'
        ? 'Не гледам — твојата лозинка е приватна.'
        : mascotState === 'peek'
          ? 'Само ѕиркам дали е точно напишана...'
          : mascotState === 'thinking'
            ? 'Провери ги полињата и обиди се повторно.'
            : mascotState === 'typing'
              ? 'Одлично корисничко име!'
              : mode === 'signup'
                ? 'Подготвен за твојот нов профил?'
                : 'Добредојде! Најави се и продолжи со вежбање.';

    return `
      <div class="auth-gate ${auth.exiting ? 'is-exiting' : ''}" id="auth-gate" role="main">
        <div class="auth-topbar-util">
          <button class="icon-btn" id="btn-toggle-theme" title="Темна / Светла тема" aria-label="Промени тема">
            ${CQ.Icons.ui(state.theme === 'dark' ? 'sun' : 'moon', 15)}
          </button>
        </div>

        <div class="auth-split">
          <!-- LEFT PANEL: Interactive Product Showcase -->
          <section class="auth-showcase" aria-label="Преглед на CodeQuest">
            <div class="auth-brand-row">
              <span class="brand-mark" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
              </span>
              <span class="brand-title">CodeQuest</span>
              <span class="eyebrow-pill">Информатика · 15–18 год.</span>
            </div>

            <div class="auth-headline-block">
              <h1 class="auth-headline">Усоврши HTML, CSS и програмирање.<br />Искачи се на врвот.</h1>
              <p class="auth-lead">
                Вежбај преку Drill &amp; Practice задачи, пишувај код во живо и освојувај автоматски оценки 6–10 и Топ 3% признанија.
              </p>
            </div>

            <!-- Interactive Mini Live Preview Card -->
            <div class="auth-preview-card">
              <div class="auth-preview-card__head">
                <div class="auth-preview-tabs" role="tablist" aria-label="Преглед на код">
                  <button type="button" class="auth-preview-tab ${showcaseTab === 'htmlcss' ? 'is-active' : ''}" data-auth-showcase="htmlcss">
                    HTML / CSS
                  </button>
                  <button type="button" class="auth-preview-tab ${showcaseTab === 'java' ? 'is-active' : ''}" data-auth-showcase="java">
                    Java Drill
                  </button>
                </div>
                <span class="xp-amber-pill auth-xp-bob tabular">${CQ.Icons.ui('bolt', 12)} ${escapeHtml(snippet.badge)}</span>
              </div>

              <pre class="auth-preview-code"><code>${CQ.highlightCode(snippet.code)}</code></pre>

              <!-- Live Mini-Ranking Teaser -->
              <div class="auth-rank-teaser">
                <div class="auth-rank-teaser__head">
                  <span class="muted-xs">Во живо · Топ 3 од ${totalStudents} ученици</span>
                  <span class="vanguard-inline">${CQ.Icons.vanguardDiamond(11)} ТОП 3% ПРИЗНАНИЕ</span>
                </div>
                <div class="auth-rank-teaser__rows">
                  ${top3.map((stu) => `
                    <div class="auth-teaser-row">
                      <span class="auth-teaser-rank tabular">${CQ.Icons.rankIndicator(stu.rank, 15)} #${stu.rank}</span>
                      ${CQ.Icons.avatar(stu, 24)}
                      <strong class="auth-teaser-name">${escapeHtml(stu.username)}</strong>
                      <span class="grade-pill grade-pill--${stu.officialGrade} tabular">Оценка ${stu.officialGrade}</span>
                      <span class="auth-teaser-xp tabular">${stu.totalXp.toLocaleString()} XP</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>

            <ul class="auth-highlights">
              <li>${CQ.Icons.ui('checkCircle', 14)} <span>9 теми по Информатика + Live HTML/CSS Sandbox</span></li>
              <li>${CQ.Icons.ui('shield', 14)} <span>Фер-плеј XP: 0 XP за случајно погодување</span></li>
              <li>${CQ.Icons.ui('trophy', 14)} <span>#1 = Оценка 10 · #2–#5 = Оценка 9 · Топ 3% Бонус</span></li>
            </ul>
          </section>

          <!-- RIGHT PANEL: Sleek Auth Card -->
          <section class="auth-form-panel" aria-label="Најава или регистрација">
            <div class="auth-card ${auth.shake ? 'is-shaking' : ''}" id="auth-card">
              <!-- Expressive CodeQuest Mentor Mascot Header -->
              <div class="auth-mascot-stage" id="auth-mascot-stage">
                ${CQ.Mascot ? CQ.Mascot.renderSvg({ state: mascotState, size: 74, id: 'auth-mascot-svg' }) : ''}
                <div class="auth-mascot-caption">
                  <span class="auth-mascot-name">Бит · CodeQuest Ментор</span>
                  <p id="auth-mascot-line">${escapeHtml(mascotLine)}</p>
                </div>
              </div>

              <div class="auth-segmented" role="tablist" aria-label="Режим на автентикација">
                <button type="button" class="auth-seg-btn ${mode === 'login' ? 'is-active' : ''}" data-auth-mode="login" role="tab" aria-selected="${mode === 'login'}">
                  ${CQ.Icons.ui('user', 14)} Најава
                </button>
                <button type="button" class="auth-seg-btn ${mode === 'signup' ? 'is-active' : ''}" data-auth-mode="signup" role="tab" aria-selected="${mode === 'signup'}">
                  ${CQ.Icons.ui('userPlus', 14)} Креирај профил
                </button>
              </div>

              ${mode === 'login' ? `
                <div class="auth-card__intro">
                  <h2>Добредојде назад</h2>
                  <p class="muted">Најави се со твојот ученички профил за да продолжиш со вежбање.</p>
                </div>

                <form id="auth-login-form" class="auth-form" novalidate>
                  <div class="auth-field">
                    <label for="auth-login-id">Корисничко име или е-пошта</label>
                    <input
                      type="text"
                      id="auth-login-id"
                      name="identifier"
                      placeholder="пр. Elena_Web16 или elena@codequest.mk"
                      value="${escapeHtml(auth.loginId || '')}"
                      autocomplete="username"
                      required
                    />
                  </div>

                  <div class="auth-field">
                    <label for="auth-login-pass">Лозинка</label>
                    <div class="auth-pass-wrap">
                      <input
                        type="${showLoginPass ? 'text' : 'password'}"
                        id="auth-login-pass"
                        name="password"
                        placeholder="Внеси лозинка (демо: codequest)"
                        value="${escapeHtml(auth.loginPass || '')}"
                        autocomplete="current-password"
                        required
                      />
                      <button type="button" class="auth-eye-btn" data-toggle-pass="login" aria-label="${showLoginPass ? 'Скриј лозинка' : 'Прикажи лозинка'}">
                        ${CQ.Icons.ui(showLoginPass ? 'eyeOff' : 'eye', 16)}
                      </button>
                    </div>
                  </div>

                  <div class="auth-options-row">
                    <label class="auth-check-label">
                      <input type="checkbox" id="auth-remember" ${auth.remember !== false ? 'checked' : ''} />
                      <span>Запомни ме на овој уред</span>
                    </label>
                    <span class="muted-xs tabular">Лозинка: <code>codequest</code></span>
                  </div>

                  ${auth.error ? `
                    <div class="auth-error-box reveal-anim" role="alert">
                      ${CQ.Icons.ui('alertCircle', 15)}
                      <span>${escapeHtml(auth.error)}</span>
                    </div>
                  ` : ''}

                  <button type="submit" class="btn btn--primary btn--lg auth-submit-btn ${auth.successState ? 'is-auth-success' : ''}" id="btn-auth-submit" ${auth.successState ? 'disabled' : ''}>
                    ${auth.successState
                      ? `${CQ.Icons.ui('checkCircle', 16)} Најавен! Вчитување...`
                      : `Најави се ${CQ.Icons.ui('arrowRight', 15)}`}
                  </button>
                </form>
              ` : `
                <div class="auth-card__intro">
                  <h2>Започни ја твојата CodeQuest авантура</h2>
                  <p class="muted">Ќе бидеш додаден на ранг-листата во твојот клас со 0 XP и 1 ден серија.</p>
                </div>

                <form id="auth-signup-form" class="auth-form" novalidate>
                  <div class="auth-avatar-builder">
                    <div class="auth-avatar-preview" id="auth-avatar-preview">
                      ${CQ.Icons.avatar(previewStudent, 52)}
                    </div>
                    <div class="auth-avatar-picker">
                      <span class="muted-xs">Избери стил на аватар (иницијали од името)</span>
                      <div class="avatar-swatches" role="radiogroup" aria-label="Боја на аватар">
                        ${AVATAR_SWATCHES.map((sw) => `
                          <button
                            type="button"
                            class="avatar-swatch ${regAvatarSeed === sw.seed ? 'is-selected' : ''}"
                            data-pick-avatar="${sw.seed}"
                            title="${sw.label}"
                            aria-label="${sw.label}"
                            style="--swatch:${sw.color}"
                          ></button>
                        `).join('')}
                      </div>
                    </div>
                  </div>

                  <div class="auth-field">
                    <div class="auth-field__label-row">
                      <label for="auth-reg-username">Корисничко име</label>
                      <span class="avail-badge avail-badge--${avail.status}" id="auth-username-status">
                        ${avail.status === 'available' ? `${CQ.Icons.ui('check', 12)} ${avail.message}` : avail.message}
                      </span>
                    </div>
                    <input
                      type="text"
                      id="auth-reg-username"
                      name="username"
                      placeholder="пр. Marko_Code17"
                      value="${escapeHtml(regUsername)}"
                      autocomplete="username"
                      maxlength="20"
                      required
                    />
                  </div>

                  <div class="auth-field">
                    <label>Клас</label>
                    <div class="auth-class-grid" role="radiogroup" aria-label="Избери клас">
                      ${['10A', '10B', '11A', '11B'].map((clsId) => `
                        <button type="button" class="auth-class-pill ${regClass === clsId ? 'is-active' : ''}" data-pick-class="${clsId}">
                          ${clsId}
                        </button>
                      `).join('')}
                    </div>
                  </div>

                  <div class="auth-field">
                    <label for="auth-reg-pass">Лозинка</label>
                    <div class="auth-pass-wrap">
                      <input
                        type="${showRegPass ? 'text' : 'password'}"
                        id="auth-reg-pass"
                        name="password"
                        placeholder="Најмалку 4 карактери"
                        value="${escapeHtml(auth.regPass || '')}"
                        autocomplete="new-password"
                        required
                      />
                      <button type="button" class="auth-eye-btn" data-toggle-pass="signup" aria-label="${showRegPass ? 'Скриј лозинка' : 'Прикажи лозинка'}">
                        ${CQ.Icons.ui(showRegPass ? 'eyeOff' : 'eye', 16)}
                      </button>
                    </div>
                  </div>

                  ${auth.error ? `
                    <div class="auth-error-box reveal-anim" role="alert">
                      ${CQ.Icons.ui('alertCircle', 15)}
                      <span>${escapeHtml(auth.error)}</span>
                    </div>
                  ` : ''}

                  <button type="submit" class="btn btn--primary btn--lg auth-submit-btn ${auth.successState ? 'is-auth-success' : ''}" id="btn-auth-submit" ${auth.successState ? 'disabled' : ''}>
                    ${auth.successState
                      ? `${CQ.Icons.ui('checkCircle', 16)} Профилот е креиран!`
                      : `${CQ.Icons.ui('rocket', 15)} Започни авантура (Start Quest)`}
                  </button>
                </form>
              `}

              <div class="auth-divider"><span>или брз пристап за тестирање</span></div>

              <button type="button" class="btn btn--subtle auth-demo-btn" id="btn-demo-login">
                ${CQ.Icons.avatar({ username: 'Elena_Web16', avatarSeed: 7 }, 24)}
                <span>Продолжи како демо ученик <strong>(Elena_Web16)</strong></span>
                ${CQ.Icons.ui('arrowRight', 14)}
              </button>
            </div>
          </section>
        </div>
      </div>
    `;
  };
})(window);
