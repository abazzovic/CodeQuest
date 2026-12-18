/**
 * CodeQuest — 16-Bit ARCADE HIGH SCORES Cabinet, Top 3 Pedestals, Elite 4th/5th & Player VS Player Modal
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

  function renderRivalAlert(insights, overallRanked, state) {
    if (!insights) return '';
    const { me, above, xpToNextRank, quickTip } = insights;

    const customRival = state.rivalStudentId
      ? overallRanked.find((s) => s.id === state.rivalStudentId && s.id !== me.id)
      : null;

    if (customRival && customRival.totalXp >= me.totalXp) {
      const gap = Math.max(1, customRival.totalXp - me.totalXp + 1);
      return `
        <section class="rival-alert rival-alert--custom" aria-label="Активен ривал">
          <div class="rival-alert__left">
            <span class="rival-alert__icon">${CQ.Icons.ui('swords', 18)}</span>
            <p class="tabular">
              <strong>RIVAL LOCKED:</strong> Ти фалат уште <strong>${gap.toLocaleString()} XP</strong> за да го престигнеш
              <strong>${escapeHtml(customRival.username)}</strong> (RANK #${customRival.officialRank} · GRADE ${customRival.officialGrade}).
            </p>
          </div>
          <div class="rival-alert__actions">
            <button class="btn btn--xs btn--subtle" data-inspect-student="${customRival.id}">P1 VS P2</button>
            <button class="btn btn--xs btn--gold" data-start-drill="random">
              ${CQ.Icons.ui('play', 12)} PLAY NOW
            </button>
          </div>
        </section>
      `;
    }

    if (!above) {
      return `
        <section class="rival-alert rival-alert--champion" aria-label="Шампионски статус">
          <div class="rival-alert__left">
            <span class="rival-alert__icon">${CQ.Icons.trophy('gold', 20)}</span>
            <p class="tabular">
              <strong>HIGH SCORE CHAMPION (#1 · GRADE 10)!</strong>
              Чувај ја точноста од ${me.accuracy}% и серијата од ${me.streak} дена за да останеш на врвот.
            </p>
          </div>
          <button class="btn btn--xs btn--gold" data-start-drill="random">DEFEND CROWN ▶</button>
        </section>
      `;
    }

    return `
      <section class="rival-alert" aria-label="Известување за ривал">
        <div class="rival-alert__left">
          <span class="rival-alert__mascot">${CQ.Mascot ? CQ.Mascot.renderSvg({ state: 'idle', size: 36 }) : CQ.Icons.ui('target', 16)}</span>
          <p class="tabular">
            <strong>RIVAL ALERT:</strong> Само <strong>${xpToNextRank.toLocaleString()} XP</strong> зад
            <strong>${escapeHtml(above.username)}</strong> за <strong>RANK #${above.rank}</strong> — ${escapeHtml(quickTip)}
          </p>
        </div>
        <div class="rival-alert__actions">
          <button class="btn btn--xs btn--subtle" data-inspect-student="${above.id}">P1 VS P2</button>
          <button class="btn btn--xs btn--gold" data-start-drill="random">
            ${CQ.Icons.ui('play', 12)} OVERTAKE
          </button>
        </div>
      </section>
    `;
  }

  function renderGradingStrip(totalStudents, isWeekly) {
    const top3Count = Math.max(1, Math.ceil(totalStudents * 0.03));
    return `
      <section class="grading-strip" aria-label="Правила за оценување">
        <div class="grading-strip__items tabular">
          ${isWeekly ? `
            <span class="grading-strip__item">
              ${CQ.Icons.trophy('gold', 15)}
              <strong>WEEKLY TOP 5</strong> = +40 TO +150 BONUS XP
            </span>
            <span class="grading-strip__sep" aria-hidden="true">//</span>
            <span class="grading-strip__item muted-xs">
              OFFICIAL GRADES (6–10) FOLLOW OVERALL HIGH SCORES
            </span>
          ` : `
            <span class="grading-strip__item">
              ${CQ.Icons.trophy('gold', 15)}
              <strong>1ST</strong> = GRADE 10
            </span>
            <span class="grading-strip__sep" aria-hidden="true">//</span>
            <span class="grading-strip__item">
              ${CQ.Icons.trophy('silver', 15)}
              <strong>2ND–5TH</strong> = GRADE 9
            </span>
            <span class="grading-strip__sep" aria-hidden="true">//</span>
            <span class="grading-strip__item">
              ${CQ.Icons.vanguardDiamond(14)}
              <strong>TOP 3% (#1–#${top3Count})</strong> = VANGUARD (+250 XP)
            </span>
          `}
        </div>
        <button class="retro-win__link" data-lb-tab="rules">RULES &amp; XP ▶</button>
      </section>
    `;
  }

  function renderTopFiveShowcase(ranked, mode) {
    const top5 = ranked.slice(0, 5);
    if (top5.length === 0) return '';

    const first = top5[0];
    const second = top5[1];
    const third = top5[2];
    const fourth = top5[3];
    const fifth = top5[4];
    const isWeekly = mode === 'weekly';
    const xpLabel = isWeekly ? 'WEEKLY XP' : 'TOTAL XP';

    function podiumCard(stu, placeClass, metal, rankNum) {
      if (!stu) return '';
      const isMe = stu.id === CQ.App.state.activeStudentId;
      const isRival = stu.id === CQ.App.state.rivalStudentId;
      const ord = rankNum === 1 ? '1ST' : rankNum === 2 ? '2ND' : '3RD';
      const tagText = isWeekly
        ? `${ord} · +${stu.weeklyBonusXp} BONUS`
        : `${ord} · GRADE ${stu.officialGrade}`;

      return `
        <article class="podium-pedestal card-3d podium-pedestal--${placeClass} ${isMe ? 'is-me' : ''} ${isRival ? 'is-rival' : ''}" data-inspect-student="${stu.id}" data-tilt-card="true" role="button" tabindex="0" title="Кликни за P1 VS P2 споредба">
          <div class="podium-pedestal__banner">
            <span class="podium-rank-tag tabular">${CQ.Icons.trophy(metal, 16)} ${tagText}</span>
            ${(!isWeekly && stu.isTop3Percent) ? `<span class="arcade-chip arcade-chip--lavender">TOP 3%</span>` : ''}
          </div>

          <div class="podium-pedestal__body">
            <div class="podium-pedestal__avatar">
              ${CQ.Icons.avatar(stu, 48)}
            </div>
            <div class="podium-pedestal__name-row">
              <h3 class="podium-card__name">${escapeHtml(stu.username)}</h3>
              ${isMe ? '<span class="you-pill">P1</span>' : ''}
              ${isRival ? '<span class="rival-pill">RIVAL</span>' : ''}
            </div>
            <p class="podium-card__meta tabular">CLASS ${escapeHtml(stu.classId)} · LV.${stu.level}</p>

            <div class="podium-pedestal__score tabular">
              <strong>${stu.metricXp.toLocaleString()}</strong>
              <span>${xpLabel}</span>
            </div>

            <div class="podium-pedestal__stats tabular">
              <div><span>STAGES</span><strong>${stu.lessonsCompleted}/${stu.totalLessons}</strong></div>
              <div><span>ACC</span><strong>${stu.accuracy}%</strong></div>
              <div><span>STREAK</span><strong>${stu.streak}D</strong></div>
            </div>
          </div>

          <div class="podium-pedestal__base tabular">${ord} PLACE</div>
        </article>
      `;
    }

    function eliteCard(stu, rankNum, badgeTitle) {
      if (!stu) return '';
      const isMe = stu.id === CQ.App.state.activeStudentId;
      const isRival = stu.id === CQ.App.state.rivalStudentId;
      return `
        <article class="elite-card elite-card--rank${rankNum} ${isMe ? 'is-me' : ''} ${isRival ? 'is-rival' : ''}" data-inspect-student="${stu.id}" role="button" tabindex="0" title="Кликни за P1 VS P2 споредба">
          <div class="elite-card__badge">${CQ.Icons.specialBadge(rankNum, 30)}</div>
          <div class="elite-card__avatar">${CQ.Icons.avatar(stu, 36)}</div>
          <div class="elite-card__info">
            <div class="elite-card__title-row">
              <strong>${escapeHtml(stu.username)}</strong>
              ${isMe ? '<span class="you-pill">P1</span>' : ''}
              ${isRival ? '<span class="rival-pill">RIVAL</span>' : ''}
              <span class="special-tag">${isWeekly ? `BONUS +${stu.weeklyBonusXp} XP` : badgeTitle}</span>
              <span class="grade-pill grade-pill--${stu.officialGrade} tabular">GRADE ${stu.officialGrade}</span>
            </div>
            <div class="elite-card__sub tabular">
              CLASS ${escapeHtml(stu.classId)} · LV.${stu.level} · ${stu.lessonsCompleted}/${stu.totalLessons} · ${stu.accuracy}% ACC
            </div>
          </div>
          <div class="elite-card__xp tabular">
            <strong>${stu.metricXp.toLocaleString()} XP</strong>
            <span>${xpLabel}</span>
          </div>
        </article>
      `;
    }

    return `
      <section class="top5-section" aria-label="Топ 5 шампиони">
        <div class="podium-arcade-grid">
          ${podiumCard(second, 'second', 'silver', 2)}
          ${podiumCard(first, 'first', 'gold', 1)}
          ${podiumCard(third, 'third', 'bronze', 3)}
        </div>

        ${(fourth || fifth) ? `
          <div class="elite-grid">
            ${eliteCard(fourth, 4, '4TH · ELITE BADGE')}
            ${eliteCard(fifth, 5, '5TH · HONOR BADGE')}
          </div>
        ` : ''}
      </section>
    `;
  }

  function renderRankingsTable(ranked, uiState, state) {
    const query = (uiState.search || '').trim();
    const filtered = query ? CQ.filterLeaderboardStudents(ranked, query) : ranked;

    const showAll = uiState.showAll || Boolean(query);
    const activeId = state.activeStudentId;
    const displayRows = showAll ? filtered : filtered.slice(0, 15);
    const meInDisplay = displayRows.some((s) => s.id === activeId);
    const meFull = filtered.find((s) => s.id === activeId);
    const isWeekly = uiState.lbTab === 'weekly';
    const sortBy = uiState.lbSort || (isWeekly ? 'weekly' : 'xp');
    const isDefaultOrder = (!query) && ((isWeekly && sortBy === 'weekly') || (!isWeekly && sortBy === 'xp'));
    const top3Cutoff = ranked[0] ? ranked[0].top3PercentCutoff : 3;

    function buildRow(stu, extraClass) {
      const isMe = stu.id === activeId;
      const isRival = stu.id === state.rivalStudentId;
      const lessonPct = Math.round((stu.lessonsCompleted / (stu.totalLessons || 24)) * 100);
      const accClass = stu.accuracy >= 90 ? 'acc--high' : stu.accuracy >= 80 ? 'acc--mid' : 'acc--low';
      const deltaBadge = stu.rankDelta > 0
        ? `<span class="trend trend--up tabular">▲${stu.rankDelta}</span>`
        : stu.rankDelta < 0
          ? `<span class="trend trend--down tabular">▼${Math.abs(stu.rankDelta)}</span>`
          : `<span class="trend trend--flat">-</span>`;

      let html = `
        <tr class="lb-row ${isMe ? 'lb-row--me' : ''} ${isRival ? 'lb-row--rival' : ''} ${extraClass || ''}" data-student-id="${stu.id}" data-inspect-student="${stu.id}" tabindex="0" title="Кликни за P1 VS P2 споредба">
          <td class="col-pos">
            <div class="pos-cell tabular">
              <span class="pos-indicator">${CQ.Icons.rankIndicator(stu.rank, 18)}</span>
              ${stu.rank <= 5 ? `<span class="pos-num-sub">#${stu.rank}</span>` : ''}
              ${deltaBadge}
            </div>
          </td>
          <td class="col-student">
            <div class="student-cell">
              ${CQ.Icons.avatar(stu, 32)}
              <div class="student-cell__body">
                <div class="student-cell__name">
                  <strong>${escapeHtml(stu.username)}</strong>
                  ${isMe ? '<span class="you-pill">P1</span>' : ''}
                  ${isRival ? '<span class="rival-pill">RIVAL</span>' : ''}
                  ${(!isWeekly && stu.rank === 4) ? '<span class="special-tag">ELITE</span>' : ''}
                  ${(!isWeekly && stu.rank === 5) ? '<span class="special-tag">HONOR</span>' : ''}
                  ${(isWeekly && stu.weeklyBonusEligible) ? `<span class="weekly-bonus-pill tabular">+${stu.weeklyBonusXp}</span>` : ''}
                  ${(!isWeekly && stu.isTop3Percent) ? `<span class="vanguard-inline">TOP 3%</span>` : ''}
                </div>
                <div class="student-cell__sub tabular">CLASS ${escapeHtml(stu.classId)} · ${stu.streak}D STREAK</div>
              </div>
            </div>
          </td>
          <td class="col-level">
            <span class="level-badge tabular">LV.${stu.level}</span>
          </td>
          <td class="col-lessons">
            <div class="lessons-cell">
              <span class="tabular"><strong>${stu.lessonsCompleted}</strong><span class="muted-xs">/${stu.totalLessons}</span></span>
              <div class="pixel-bar pixel-bar--xs"><div class="pixel-bar__fill" style="width:${lessonPct}%"></div></div>
            </div>
          </td>
          <td class="col-accuracy num-col">
            <span class="acc-pill ${accClass} tabular">${stu.accuracy}%</span>
          </td>
          <td class="col-xp num-col">
            <div class="xp-cell tabular">
              <strong>${sortBy === 'weekly' ? `+${stu.weeklyXp.toLocaleString()}` : `${stu.totalXp.toLocaleString()}`} XP</strong>
              <span class="muted-xs">${sortBy === 'weekly' ? `${stu.totalXp.toLocaleString()} tot` : `+${stu.weeklyXp} wk`}</span>
            </div>
          </td>
          <td class="col-grade num-col">
            <span class="grade-pill grade-pill--${stu.officialGrade} tabular" title="${escapeHtml(stu.officialGradeReason)}">GR.${stu.officialGrade}</span>
          </td>
        </tr>
      `;

      if (isDefaultOrder && !extraClass) {
        if (!isWeekly && stu.rank === top3Cutoff) {
          html += `
            <tr class="cutoff-row cutoff-row--vanguard" aria-label="Топ 3% граница">
              <td colspan="7">
                <div class="cutoff-line">
                  <span>▲ TOP 3% VANGUARD LINE — RANK #1–#${top3Cutoff} OF ${ranked.length} PLAYERS (+250 BONUS XP) ▲</span>
                </div>
              </td>
            </tr>
          `;
        }
        if (stu.rank === 5 && ranked.length > 5) {
          html += `
            <tr class="cutoff-row cutoff-row--grade9" aria-label="Топ 5 граница">
              <td colspan="7">
                <div class="cutoff-line">
                  <span>▲ ${isWeekly ? 'WEEKLY BONUS CUTOFF — TOP 5 WIN EXTRA XP' : 'TOP 5 · GRADE 9 CUTOFF LINE — CROSS THIS LINE FOR GRADE 9'} ▲</span>
                </div>
              </td>
            </tr>
          `;
        }
      }

      return html;
    }

    const activeCls = uiState.classFilter || 'ALL';

    return `
      <section class="retro-window lb-table-card" aria-label="Табела со High Scores">
        <div class="retro-win__bar retro-win__bar--dark">
          <div class="retro-win__title">
            <span class="retro-win__dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span>SCOREBOARD // ${filtered.length} PLAYERS</span>
          </div>
          <span class="retro-win__meta">CLICK ANY ROW FOR P1 VS P2</span>
        </div>

        <div class="lb-table-toolbar">
          <div class="class-filter-pills" role="group" aria-label="Филтер по клас">
            <button class="filter-pill ${activeCls === 'ALL' ? 'is-active' : ''}" data-class-pill="ALL">ALL</button>
            ${CQ.CLASSES.map((c) => `
              <button class="filter-pill ${activeCls === c.id ? 'is-active' : ''}" data-class-pill="${c.id}">
                ${escapeHtml(c.id)}
              </button>
            `).join('')}
          </div>

          <div class="lb-table-toolbar__right">
            <div class="sort-control">
              <label for="lb-sort-select" class="arcade-lbl">SORT:</label>
              <select id="lb-sort-select">
                <option value="xp" ${sortBy === 'xp' ? 'selected' : ''}>TOTAL XP</option>
                <option value="weekly" ${sortBy === 'weekly' ? 'selected' : ''}>WEEKLY XP</option>
                <option value="accuracy" ${sortBy === 'accuracy' ? 'selected' : ''}>ACCURACY %</option>
                <option value="lessons" ${sortBy === 'lessons' ? 'selected' : ''}>STAGES</option>
              </select>
            </div>
            <label class="search-box" title="Име, #ранг, клас (пр. 10A) · Кратенка: /">
              ${CQ.Icons.ui('search', 14)}
              <input type="search" id="lb-search-input" placeholder="FIND PLAYER, #6, 10A..." value="${escapeHtml(uiState.search || '')}" />
              <kbd class="search-kbd" aria-hidden="true">/</kbd>
            </label>
            <button class="btn btn--xs btn--sky" id="btn-jump-me">FIND P1</button>
          </div>
        </div>

        <div class="table-scroll">
          <table class="lb-table">
            <thead>
              <tr>
                <th>RANK</th>
                <th>PLAYER</th>
                <th>LVL</th>
                <th><button class="th-sort-btn ${sortBy === 'lessons' ? 'is-active' : ''}" data-sort-by="lessons">STAGES</button></th>
                <th class="num-col"><button class="th-sort-btn ${sortBy === 'accuracy' ? 'is-active' : ''}" data-sort-by="accuracy">ACC%</button></th>
                <th class="num-col"><button class="th-sort-btn ${sortBy === 'xp' || sortBy === 'weekly' ? 'is-active' : ''}" data-sort-by="${sortBy === 'weekly' ? 'xp' : 'weekly'}">${sortBy === 'weekly' ? 'WK XP' : 'XP'}</button></th>
                <th class="num-col">GRADE</th>
              </tr>
            </thead>
            <tbody class="table-fade-in">
              ${displayRows.length > 0
                ? displayRows.map((s) => buildRow(s)).join('')
                : `<tr><td colspan="7" class="empty-row">NO PLAYERS FOUND FOR "${escapeHtml(uiState.search)}".</td></tr>`}
              ${(!meInDisplay && meFull) ? `
                <tr class="lb-separator-row"><td colspan="7">▼ YOUR POSITION (P1) ▼</td></tr>
                ${buildRow(meFull, 'lb-row--pinned')}
              ` : ''}
            </tbody>
          </table>
        </div>

        ${(!query && filtered.length > 15) ? `
          <div class="lb-table-footer">
            <button class="btn btn--sm btn--subtle" id="btn-toggle-show-all">
              ${showAll ? 'SHOW TOP 15 ▲' : `SHOW ALL ${filtered.length} PLAYERS ▼`}
            </button>
          </div>
        ` : ''}
      </section>
    `;
  }

  function renderClassStandingsPanel(state, uiState) {
    const standings = CQ.computeClassStandings(state.students);
    const maxWeekly = Math.max(...standings.map((c) => c.avgWeeklyXp), 1);

    return `
      <section class="retro-window class-league-card" aria-label="Класна лига">
        <div class="retro-win__bar retro-win__bar--sky">
          <div class="retro-win__title"><span>CLASS GUILDS // LEAGUE STANDINGS</span></div>
          <span class="retro-win__meta">CLICK CLASS TO FILTER</span>
        </div>
        <div class="retro-win__body class-league-grid">
          ${standings.map((cls, idx) => `
            <div class="class-league-item ${uiState.classFilter === cls.id ? 'is-selected' : ''}" data-class-pill="${cls.id}" role="button" tabindex="0">
              <div class="class-league-item__top">
                <span class="arcade-chip arcade-chip--gold tabular">#${idx + 1}</span>
                <strong>${escapeHtml(cls.name)}</strong>
                <span class="muted-xs tabular">${cls.memberCount}P</span>
              </div>
              <p class="class-league-item__track">${escapeHtml(cls.track)}</p>
              <div class="pixel-bar pixel-bar--sm"><div class="pixel-bar__fill pixel-bar__fill--emerald" style="width:${Math.round((cls.avgWeeklyXp / maxWeekly) * 100)}%"></div></div>
              <div class="class-league-item__metrics tabular">
                <span>AVG/WK: <strong>${cls.avgWeeklyXp} XP</strong></span>
                <span>ACC: <strong>${cls.avgAccuracy}%</strong></span>
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderRisingStarsAndHallOfFame(overallRanked, state) {
    const rising = overallRanked
      .slice()
      .sort((a, b) => b.rankDelta - a.rankDelta || b.weeklyDelta - a.weeklyDelta)
      .slice(0, 4);

    return `
      <section class="arcade-deck-pair">
        <div class="retro-window">
          <div class="retro-win__bar">
            <div class="retro-win__title"><span>HOT STREAKS // WEEKLY CLIMBERS</span></div>
          </div>
          <div class="retro-win__body rising-list">
            ${rising.map((s) => `
              <div class="rising-item interactive-row ${s.id === state.activeStudentId ? 'is-me' : ''}" data-inspect-student="${s.id}" role="button" tabindex="0">
                ${CQ.Icons.avatar(s, 32)}
                <div class="rising-item__info">
                  <strong>${escapeHtml(s.username)} ${s.id === state.activeStudentId ? '<span class="you-pill">P1</span>' : ''}</strong>
                  <span class="tabular">RANK #${s.rank} · ${escapeHtml(s.classId)} · ${s.accuracy}% ACC</span>
                </div>
                <div class="rising-item__badge tabular">
                  <span class="trend trend--up">▲${Math.max(1, s.rankDelta)}</span>
                  <small>+${s.weeklyXp} XP</small>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="retro-window">
          <div class="retro-win__bar">
            <div class="retro-win__title"><span>HALL OF FAME // PAST WEEKS</span></div>
            <span class="retro-win__meta">SUN 23:59</span>
          </div>
          <div class="retro-win__body hof-list">
            ${state.hallOfFame.map((w) => `
              <div class="hof-week">
                <div class="hof-week__label">${escapeHtml(w.week)}</div>
                <div class="hof-winners">
                  <div class="hof-winner hof-winner--gold"><span>1ST</span><strong>${escapeHtml(w.first.username)}</strong><em class="tabular">${w.first.weeklyXp} XP</em></div>
                  <div class="hof-winner hof-winner--silver"><span>2ND</span><strong>${escapeHtml(w.second.username)}</strong><em class="tabular">${w.second.weeklyXp} XP</em></div>
                  <div class="hof-winner hof-winner--bronze"><span>3RD</span><strong>${escapeHtml(w.third.username)}</strong><em class="tabular">${w.third.weeklyXp} XP</em></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function renderXpAndFairPlayTab(state) {
    const overall = CQ.computeRankings(state.students, 'overall', 'ALL');
    const top3Cutoff = Math.max(1, Math.ceil(overall.length * 0.03));

    return `
      <section class="arcade-deck-pair">
        <div class="retro-window">
          <div class="retro-win__bar retro-win__bar--gold">
            <div class="retro-win__title"><span>XP SCORING TABLE</span></div>
          </div>
          <div class="retro-win__body xp-rules-list">
            ${CQ.XP_RULES.map((r) => `
              <div class="xp-rule-row">
                <span class="xp-rule-icon">${CQ.Icons.ui(r.icon, 16)}</span>
                <div class="xp-rule-row__text">
                  <strong>${escapeHtml(r.label)}</strong>
                  <span>${escapeHtml(r.detail)}</span>
                </div>
                <span class="xp-coin-pill tabular">${escapeHtml(r.xp)}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="retro-window">
          <div class="retro-win__bar retro-win__bar--emerald">
            <div class="retro-win__title"><span>GRADING &amp; ANTI-SPAM RULES</span></div>
          </div>
          <div class="retro-win__body">
            <ul class="fair-play-list">
              <li><strong>1ST PLACE = GRADE 10:</strong> Златен трофеј и оценка 10 за #1 играчот.</li>
              <li><strong>2ND–5TH = GRADE 9:</strong> Сребрен (#2), Бронзен (#3) и Елитни значки (#4–#5).</li>
              <li><strong>TOP 3% VANGUARD:</strong> Играчите на <strong>#1–#${top3Cutoff}</strong> (од ${overall.length}) добиваат посебно признание и +250 бонус XP.</li>
              <li><strong>DRILL &amp; PRACTICE:</strong> При грешка добиваш 0 XP, објаснување и автоматска слична задача.</li>
              <li><strong>NO BUTTON MASHING:</strong> 2 последователни грешки активираат 8-секундна пауза за читање помош.</li>
            </ul>
            <button class="btn btn--gold" data-start-drill="random" style="margin-top:14px;">START PLAYING ▶</button>
          </div>
        </div>
      </section>
    `;
  }

  /* ======================== PLAYER VS PLAYER (P1 VS P2) RETRO MODAL ======================== */
  CQ.renderInspectDrawer = function (state, uiState) {
    const stuId = uiState.inspectStudentId;
    if (!stuId) return '';

    const overall = CQ.computeRankings(state.students, 'overall', 'ALL');
    const target = overall.find((s) => s.id === stuId);
    const me = overall.find((s) => s.id === state.activeStudentId) || overall[0];
    if (!target || !me) return '';

    const isSelf = target.id === me.id;
    const isRival = state.rivalStudentId === target.id;
    const xpDiff = target.totalXp - me.totalXp;

    const targetBadges = CQ.ACHIEVEMENTS.filter((a) => a.check(target, {
      overallRank: target.officialRank,
      isTop3Percent: target.isOfficialTop3Percent,
      rankDelta: target.rankDelta
    }));

    const myLessonPct = Math.round((me.lessonsCompleted / (me.totalLessons || 24)) * 100);
    const tgtLessonPct = Math.round((target.lessonsCompleted / (target.totalLessons || 24)) * 100);

    return `
      <div class="drawer-backdrop" id="inspect-backdrop" data-close-inspect="true">
        <aside class="retro-window vs-modal" role="dialog" aria-modal="true" aria-label="Player VS Player Споредба">
          <div class="retro-win__bar retro-win__bar--coral">
            <div class="retro-win__title">
              <span>${isSelf ? 'PLAYER 1 // SELF INSPECT' : 'VERSUS SCREEN // P1 VS P2'}</span>
            </div>
            <button class="retro-close-btn" data-close-inspect="true" aria-label="Затвори">✕</button>
          </div>

          <div class="vs-modal__body">
            <!-- P1 vs P2 Fighter Header -->
            <div class="vs-fighters">
              <div class="vs-fighter vs-fighter--p1">
                <span class="vs-corner-tag">P1 · YOU</span>
                ${CQ.Icons.avatar(me, 52)}
                <strong>${escapeHtml(me.username)}</strong>
                <span class="muted-xs tabular">#${me.officialRank} · GR.${me.officialGrade}</span>
              </div>

              <div class="vs-bolt" aria-hidden="true">VS</div>

              <div class="vs-fighter vs-fighter--p2">
                <span class="vs-corner-tag vs-corner-tag--p2">${isSelf ? 'P1' : 'P2 · RIVAL'}</span>
                ${CQ.Icons.avatar(target, 52)}
                <strong>${escapeHtml(target.username)}</strong>
                <span class="muted-xs tabular">#${target.officialRank} · GR.${target.officialGrade}</span>
              </div>
            </div>

            ${!isSelf ? `
              <div class="vs-gap-banner ${xpDiff > 0 ? 'is-ahead' : 'is-behind'} tabular">
                ${xpDiff > 0
                  ? `${escapeHtml(target.username)} LEADS BY +${xpDiff.toLocaleString()} XP`
                  : xpDiff < 0
                    ? `YOU LEAD BY +${Math.abs(xpDiff).toLocaleString()} XP`
                    : 'EXACT XP TIE!'}
              </div>
            ` : ''}

            <div class="vs-bars-section">
              <div class="vs-bar-group">
                <div class="vs-bar-head tabular">
                  <span>ACCURACY</span>
                  <span>P1 ${me.accuracy}% // P2 ${target.accuracy}%</span>
                </div>
                <div class="dual-bar-row"><span>P1</span><div class="pixel-bar pixel-bar--sm"><div class="pixel-bar__fill pixel-bar__fill--gold" style="width:${me.accuracy}%"></div></div><strong class="tabular">${me.accuracy}%</strong></div>
                <div class="dual-bar-row"><span>P2</span><div class="pixel-bar pixel-bar--sm"><div class="pixel-bar__fill pixel-bar__fill--emerald" style="width:${target.accuracy}%"></div></div><strong class="tabular">${target.accuracy}%</strong></div>
              </div>

              <div class="vs-bar-group">
                <div class="vs-bar-head tabular">
                  <span>STAGES CLEARED</span>
                  <span>P1 ${me.lessonsCompleted} // P2 ${target.lessonsCompleted}</span>
                </div>
                <div class="dual-bar-row"><span>P1</span><div class="pixel-bar pixel-bar--sm"><div class="pixel-bar__fill pixel-bar__fill--gold" style="width:${myLessonPct}%"></div></div><strong class="tabular">${me.lessonsCompleted}/24</strong></div>
                <div class="dual-bar-row"><span>P2</span><div class="pixel-bar pixel-bar--sm"><div class="pixel-bar__fill pixel-bar__fill--emerald" style="width:${tgtLessonPct}%"></div></div><strong class="tabular">${target.lessonsCompleted}/24</strong></div>
              </div>
            </div>

            <div class="compare-stats-row tabular">
              <div class="compare-stat-box">
                <span class="arcade-lbl">TOTAL XP</span>
                <strong>${target.totalXp.toLocaleString()}</strong>
                <small>P1: ${me.totalXp.toLocaleString()}</small>
              </div>
              <div class="compare-stat-box">
                <span class="arcade-lbl">WEEKLY</span>
                <strong class="txt-emerald">+${target.weeklyXp}</strong>
                <small>P1: +${me.weeklyXp}</small>
              </div>
              <div class="compare-stat-box">
                <span class="arcade-lbl">STREAK</span>
                <strong class="txt-gold">${target.streak}D</strong>
                <small>P1: ${me.streak}D</small>
              </div>
            </div>

            <div class="inspect-badges">
              <div class="arcade-lbl" style="margin-bottom:8px;">P2 TROPHIES (${targetBadges.length})</div>
              <div class="inspect-badge-chips">
                ${targetBadges.length > 0
                  ? targetBadges.map((b) => `<span class="inspect-badge-chip">${CQ.Icons.ui(b.icon, 13)} ${escapeHtml(b.name)}</span>`).join('')
                  : '<span class="muted-xs">NO TROPHIES YET</span>'}
              </div>
            </div>

            <div class="vs-modal__foot">
              ${!isSelf ? `
                <button class="btn ${isRival ? 'btn--subtle' : 'btn--coral'}" style="width:100%" data-challenge-rival="${target.id}">
                  ${CQ.Icons.ui('swords', 15)}
                  ${isRival ? 'CLEAR RIVAL LOCK' : `LOCK ${escapeHtml(target.username.toUpperCase())} AS RIVAL!`}
                </button>
              ` : `
                <button class="btn btn--gold" style="width:100%" data-nav="profile" data-close-inspect="true">
                  OPEN TROPHY CABINET ▶
                </button>
              `}
            </div>
          </div>
        </aside>
      </div>
    `;
  };

  CQ.renderLeaderboardView = function (state, uiState) {
    const mode = uiState.lbTab === 'weekly' ? 'weekly' : 'overall';
    const classFilter = uiState.classFilter || 'ALL';
    const sortBy = uiState.lbSort || (mode === 'weekly' ? 'weekly' : 'xp');

    const ranked = CQ.computeRankings(state.students, mode, classFilter, sortBy);
    const overallRanked = CQ.computeRankings(state.students, 'overall', 'ALL');
    const insights = CQ.getPersonalInsights(ranked, state.activeStudentId, mode)
      || CQ.getPersonalInsights(overallRanked, state.activeStudentId, 'overall');
    const cd = CQ.getWeeklyCountdown();

    return `
      <div class="view-leaderboard">
        <!-- ARCADE HIGH SCORES MARQUEE HEADER -->
        <header class="arcade-highscore-header">
          <div class="arcade-highscore-header__left">
            <h1 class="arcade-title arcade-title--gold">★ HIGH SCORES ★</h1>
            <div class="weekly-reset-ticker">
              <span class="blink-dot" aria-hidden="true"></span>
              <span>WEEK ${state.weekNumber} RESET IN</span>
              <strong class="tabular" id="weekly-countdown">${String(cd.days).padStart(2, '0')}д ${String(cd.hours).padStart(2, '0')}ч ${String(cd.minutes).padStart(2, '0')}м ${String(cd.seconds).padStart(2, '0')}с</strong>
            </div>
          </div>

          <div class="cartridge-switcher" role="tablist" aria-label="Погледи на ранг-листата">
            <button class="btn btn--sm ${uiState.lbTab === 'overall' ? 'btn--gold' : 'btn--subtle'}" data-lb-tab="overall" role="tab">
              OVERALL
            </button>
            <button class="btn btn--sm ${uiState.lbTab === 'weekly' ? 'btn--gold' : 'btn--subtle'}" data-lb-tab="weekly" role="tab">
              WEEKLY BONUS
            </button>
            <button class="btn btn--sm ${uiState.lbTab === 'class' ? 'btn--gold' : 'btn--subtle'}" data-lb-tab="class" role="tab">
              CLASSES
            </button>
            <button class="btn btn--sm ${uiState.lbTab === 'rules' ? 'btn--gold' : 'btn--subtle'}" data-lb-tab="rules" role="tab">
              RULES
            </button>
          </div>
        </header>

        ${renderRivalAlert(insights, overallRanked, state)}
        ${renderGradingStrip(ranked.length, mode === 'weekly')}

        ${uiState.lbTab === 'rules'
          ? renderXpAndFairPlayTab(state)
          : `
            ${uiState.lbTab === 'class' ? renderClassStandingsPanel(state, uiState) : ''}
            ${renderTopFiveShowcase(ranked, mode)}
            ${renderRankingsTable(ranked, uiState, state)}
            ${renderRisingStarsAndHallOfFame(overallRanked, state)}
          `}
      </div>
    `;
  };
})(window);
