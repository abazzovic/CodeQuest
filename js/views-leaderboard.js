/**
 * CodeQuest — Interactive Leaderboard, Sorting/Filtering & Student Quick-Inspect Slide-Over Drawer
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
        <section class="rival-alert rival-alert--custom" aria-label="Active Rival Target">
          <div class="rival-alert__left">
            <span class="rival-alert__icon">${CQ.Icons.ui('swords', 16)}</span>
            <p class="tabular">
              <strong>Active Rival Target:</strong> You need <strong>${gap.toLocaleString()} XP</strong> to beat
              <strong>${escapeHtml(customRival.username)}</strong> (Rank #${customRival.officialRank}, Grade ${customRival.officialGrade}).
            </p>
          </div>
          <div class="rival-alert__actions">
            <button class="btn btn--sm btn--subtle" data-inspect-student="${customRival.id}">Compare</button>
            <button class="btn btn--sm btn--primary" data-open-learn-tab="challenges">
              ${CQ.Icons.ui('code', 14)} Overtake Now
            </button>
          </div>
        </section>
      `;
    }

    if (!above) {
      return `
        <section class="rival-alert rival-alert--champion" aria-label="Champion Status">
          <div class="rival-alert__left">
            <span class="rival-alert__icon">${CQ.Icons.trophy('gold', 18)}</span>
            <p class="tabular">
              <strong>You hold Rank #1 (Grade 10).</strong>
              Keep your ${me.accuracy}% accuracy and ${me.streak}-day streak sharp to defend the Gold Trophy.
            </p>
          </div>
          <button class="btn btn--sm btn--subtle" data-open-learn-tab="challenges">Keep Practicing</button>
        </section>
      `;
    }

    return `
      <section class="rival-alert" aria-label="Rival Alert">
        <div class="rival-alert__left">
          <span class="rival-alert__icon">${CQ.Icons.ui('target', 16)}</span>
          <p class="tabular">
            <strong>Rival Alert:</strong> You are only <strong>${xpToNextRank.toLocaleString()} XP</strong> behind
            <strong>${escapeHtml(above.username)}</strong> for <strong>Rank #${above.rank}</strong> — ${escapeHtml(quickTip)}
          </p>
        </div>
        <div class="rival-alert__actions">
          <button class="btn btn--sm btn--subtle" data-inspect-student="${above.id}">Inspect</button>
          <button class="btn btn--sm btn--primary" data-open-learn-tab="challenges">
            ${CQ.Icons.ui('code', 14)} Overtake Now
          </button>
        </div>
      </section>
    `;
  }

  function renderGradingStrip(totalStudents, isWeekly) {
    const top3Count = Math.max(1, Math.ceil(totalStudents * 0.03));
    return `
      <section class="grading-strip" aria-label="Grading Rules Summary">
        <div class="grading-strip__items tabular">
          ${isWeekly ? `
            <span class="grading-strip__item">
              ${CQ.Icons.trophy('gold', 14)}
              <strong>Weekly Top 5</strong> = Weekly Bonus XP (+40 to +150 XP)
            </span>
            <span class="grading-strip__sep" aria-hidden="true"></span>
            <span class="grading-strip__item muted-xs">
              Official Grades (6–10) always follow Overall Standings
            </span>
          ` : `
            <span class="grading-strip__item">
              ${CQ.Icons.trophy('gold', 14)}
              <strong>#1</strong> = Grade 10
            </span>
            <span class="grading-strip__sep" aria-hidden="true"></span>
            <span class="grading-strip__item">
              ${CQ.Icons.trophy('silver', 14)}
              <strong>#2–#5</strong> = Grade 9
            </span>
            <span class="grading-strip__sep" aria-hidden="true"></span>
            <span class="grading-strip__item">
              ${CQ.Icons.vanguardDiamond(14)}
              <strong>Top 3% (#1–#${top3Count})</strong> = Vanguard Bonus (+250 XP)
            </span>
            <span class="grading-strip__sep" aria-hidden="true"></span>
            <span class="grading-strip__item muted-xs">
              ${CQ.Icons.ui('shield', 13)} Auto-ranked · 0 XP for guessing
            </span>
          `}
        </div>
        <button class="link-btn" data-lb-tab="rules">Full Rules ${CQ.Icons.ui('arrowRight', 12)}</button>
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
    const xpLabel = isWeekly ? 'Weekly XP' : 'Total XP';

    function podiumCard(stu, placeClass, metal, rankNum) {
      if (!stu) return '';
      const isMe = stu.id === CQ.App.state.activeStudentId;
      const isRival = stu.id === CQ.App.state.rivalStudentId;
      const tagText = isWeekly
        ? `WEEKLY #${rankNum} · +${stu.weeklyBonusXp} BONUS`
        : `RANK #${rankNum} · GRADE ${stu.officialGrade}`;

      return `
        <article class="podium-card interactive-card podium-card--${placeClass} ${isMe ? 'is-me' : ''} ${isRival ? 'is-rival' : ''}" data-inspect-student="${stu.id}" role="button" tabindex="0" title="Click to inspect & compare stats">
          <div class="podium-card__top">
            <span class="rank-esports-tag rank-esports-tag--${placeClass} tabular">
              ${CQ.Icons.trophy(metal, 14)} ${tagText}
            </span>
            ${(!isWeekly && stu.isTop3Percent) ? `<span class="vanguard-inline" title="Top 3% Vanguard Bonus Award">${CQ.Icons.vanguardDiamond(12)} TOP 3%</span>` : ''}
            ${isWeekly ? `<span class="grade-pill grade-pill--${stu.officialGrade} tabular">Gr ${stu.officialGrade}</span>` : ''}
          </div>

          <div class="podium-card__identity">
            ${CQ.Icons.avatar(stu, 44)}
            <div class="podium-card__identity-text">
              <div class="podium-card__name-row">
                <h3 class="podium-card__name">${escapeHtml(stu.username)}</h3>
                ${isMe ? '<span class="you-pill">YOU</span>' : ''}
                ${isRival ? '<span class="rival-pill">RIVAL</span>' : ''}
              </div>
              <p class="podium-card__meta">Class ${escapeHtml(stu.classId)} · Lv. ${stu.level} ${escapeHtml(stu.levelTitle)}</p>
            </div>
          </div>

          <div class="podium-card__xp tabular">
            <strong>${stu.metricXp.toLocaleString()}</strong>
            <span>${xpLabel}</span>
          </div>

          <div class="podium-card__stats tabular">
            <div><span>Lessons</span><strong>${stu.lessonsCompleted}/${stu.totalLessons}</strong></div>
            <div><span>Accuracy</span><strong>${stu.accuracy}%</strong></div>
            <div><span>Streak</span><strong>${stu.streak}d</strong></div>
          </div>
        </article>
      `;
    }

    function eliteCard(stu, rankNum, badgeTitle) {
      if (!stu) return '';
      const isMe = stu.id === CQ.App.state.activeStudentId;
      const isRival = stu.id === CQ.App.state.rivalStudentId;
      return `
        <article class="elite-card interactive-card elite-card--rank${rankNum} ${isMe ? 'is-me' : ''} ${isRival ? 'is-rival' : ''}" data-inspect-student="${stu.id}" role="button" tabindex="0" title="Click to inspect & compare stats">
          <div class="elite-card__badge">${CQ.Icons.specialBadge(rankNum, 28)}</div>
          <div class="elite-card__avatar">${CQ.Icons.avatar(stu, 36)}</div>
          <div class="elite-card__info">
            <div class="elite-card__title-row">
              <strong>${escapeHtml(stu.username)}</strong>
              ${isMe ? '<span class="you-pill">YOU</span>' : ''}
              ${isRival ? '<span class="rival-pill">RIVAL</span>' : ''}
              <span class="special-tag">${isWeekly ? `WEEKLY BONUS +${stu.weeklyBonusXp} XP` : badgeTitle}</span>
              <span class="grade-pill grade-pill--${stu.officialGrade} tabular">GRADE ${stu.officialGrade}</span>
            </div>
            <div class="elite-card__sub tabular">
              Class ${escapeHtml(stu.classId)} · Lv. ${stu.level} · ${stu.lessonsCompleted}/${stu.totalLessons} lessons · ${stu.accuracy}% accuracy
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
      <section class="top5-section" aria-label="Top 5 Ranked Students">
        <div class="podium-grid">
          ${podiumCard(first, 'first', 'gold', 1)}
          ${podiumCard(second, 'second', 'silver', 2)}
          ${podiumCard(third, 'third', 'bronze', 3)}
        </div>

        ${(fourth || fifth) ? `
          <div class="elite-grid">
            ${eliteCard(fourth, 4, 'RANK #4 · ELITE CREST')}
            ${eliteCard(fifth, 5, 'RANK #5 · HONOR CREST')}
          </div>
        ` : ''}
      </section>
    `;
  }

  function renderRankingsTable(ranked, uiState, state) {
    const query = (uiState.search || '').trim().toLowerCase();
    const filtered = query
      ? ranked.filter((s) => s.username.toLowerCase().includes(query) || s.classId.toLowerCase().includes(query) || s.levelTitle.toLowerCase().includes(query))
      : ranked;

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
        ? `<span class="trend trend--up tabular" title="Up ${stu.rankDelta} spots since last week">${CQ.Icons.ui('arrowUp', 12)}${stu.rankDelta}</span>`
        : stu.rankDelta < 0
          ? `<span class="trend trend--down tabular" title="Down ${Math.abs(stu.rankDelta)} spots since last week">${CQ.Icons.ui('arrowDown', 12)}${Math.abs(stu.rankDelta)}</span>`
          : `<span class="trend trend--flat" title="Steady">${CQ.Icons.ui('minus', 11)}</span>`;

      let html = `
        <tr class="lb-row ${isMe ? 'lb-row--me' : ''} ${isRival ? 'lb-row--rival' : ''} ${extraClass || ''}" data-student-id="${stu.id}" data-inspect-student="${stu.id}" tabindex="0" title="Click to inspect &amp; challenge">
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
                  ${isMe ? '<span class="you-pill">YOU</span>' : ''}
                  ${isRival ? '<span class="rival-pill">RIVAL</span>' : ''}
                  ${(!isWeekly && stu.rank === 4) ? '<span class="special-tag">Elite Crest</span>' : ''}
                  ${(!isWeekly && stu.rank === 5) ? '<span class="special-tag">Honor Crest</span>' : ''}
                  ${(isWeekly && stu.weeklyBonusEligible) ? `<span class="weekly-bonus-pill tabular">Weekly Bonus +${stu.weeklyBonusXp}</span>` : ''}
                  ${(!isWeekly && stu.isTop3Percent) ? `<span class="vanguard-inline" title="Top 3% Vanguard Bonus Award">${CQ.Icons.vanguardDiamond(11)} TOP 3%</span>` : ''}
                </div>
                <div class="student-cell__sub tabular">Class ${escapeHtml(stu.classId)} · ${stu.streak}d streak</div>
              </div>
            </div>
          </td>
          <td class="col-level">
            <div class="level-cell">
              <span class="level-badge tabular">Lv. ${stu.level}</span>
              <span class="level-name">${escapeHtml(stu.levelTitle)}</span>
            </div>
          </td>
          <td class="col-lessons">
            <div class="lessons-cell">
              <span class="tabular"><strong>${stu.lessonsCompleted}</strong><span class="muted-xs">/${stu.totalLessons}</span></span>
              <div class="mini-track"><div class="mini-fill" style="width:${lessonPct}%"></div></div>
            </div>
          </td>
          <td class="col-accuracy num-col">
            <span class="acc-pill ${accClass} tabular">${stu.accuracy}%</span>
          </td>
          <td class="col-xp num-col">
            <div class="xp-cell tabular">
              <strong>${sortBy === 'weekly' ? `+${stu.weeklyXp.toLocaleString()} XP` : `${stu.totalXp.toLocaleString()} XP`}</strong>
              ${sortBy === 'weekly'
                ? `<span class="muted-xs">${stu.totalXp.toLocaleString()} total</span>`
                : `<span class="muted-xs">+${stu.weeklyXp} wk</span>`}
            </div>
          </td>
          <td class="col-grade num-col">
            <span class="grade-pill grade-pill--${stu.officialGrade} tabular" title="${escapeHtml(stu.officialGradeReason)}">Grade ${stu.officialGrade}</span>
          </td>
        </tr>
      `;

      if (isDefaultOrder && !extraClass) {
        if (!isWeekly && stu.rank === top3Cutoff) {
          html += `
            <tr class="cutoff-row cutoff-row--vanguard" aria-label="Top 3% Vanguard Cutoff">
              <td colspan="7">
                <div class="cutoff-line">
                  <span>${CQ.Icons.vanguardDiamond(13)} TOP 3% VANGUARD BONUS CUTOFF — RANKS #1–#${top3Cutoff} OF ${ranked.length}</span>
                </div>
              </td>
            </tr>
          `;
        }
        if (stu.rank === 5 && ranked.length > 5) {
          html += `
            <tr class="cutoff-row cutoff-row--grade9" aria-label="Top 5 Cutoff">
              <td colspan="7">
                <div class="cutoff-line">
                  <span>${CQ.Icons.ui('award', 13)} ${isWeekly ? 'WEEKLY BONUS CUTOFF — TOP 5 EARN EXTRA BONUS XP' : 'TOP 5 · GRADE 9 PROMOTION LINE — CROSS ABOVE THIS LINE FOR GRADE 9'}</span>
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
      <section class="lb-table-card" aria-label="Student Rankings Table">
        <div class="lb-table-toolbar">
          <div class="lb-table-toolbar__left">
            <h3>Standings <span class="count-pill tabular">${filtered.length}</span></h3>
            <div class="class-filter-pills" role="group" aria-label="Filter by Class">
              <button class="filter-pill ${activeCls === 'ALL' ? 'is-active' : ''}" data-class-pill="ALL">All Classes</button>
              ${CQ.CLASSES.map((c) => `
                <button class="filter-pill ${activeCls === c.id ? 'is-active' : ''}" data-class-pill="${c.id}">
                  ${escapeHtml(c.id)}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="lb-table-toolbar__right">
            <div class="sort-control">
              <label for="lb-sort-select" class="muted-xs">${CQ.Icons.ui('arrowUpDown', 13)} Sort</label>
              <select id="lb-sort-select">
                <option value="xp" ${sortBy === 'xp' ? 'selected' : ''}>Total XP</option>
                <option value="weekly" ${sortBy === 'weekly' ? 'selected' : ''}>Weekly Gain</option>
                <option value="accuracy" ${sortBy === 'accuracy' ? 'selected' : ''}>Accuracy %</option>
                <option value="lessons" ${sortBy === 'lessons' ? 'selected' : ''}>Lessons Done</option>
              </select>
            </div>
            <label class="search-box">
              ${CQ.Icons.ui('search', 14)}
              <input type="search" id="lb-search-input" placeholder="Search student..." value="${escapeHtml(uiState.search || '')}" />
            </label>
            <button class="btn btn--sm btn--subtle" id="btn-jump-me">Find Me</button>
          </div>
        </div>

        <div class="table-scroll">
          <table class="lb-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Student <span class="th-hint">(click row to inspect)</span></th>
                <th>Level</th>
                <th><button class="th-sort-btn ${sortBy === 'lessons' ? 'is-active' : ''}" data-sort-by="lessons">Lessons</button></th>
                <th class="num-col"><button class="th-sort-btn ${sortBy === 'accuracy' ? 'is-active' : ''}" data-sort-by="accuracy">Accuracy</button></th>
                <th class="num-col"><button class="th-sort-btn ${sortBy === 'xp' || sortBy === 'weekly' ? 'is-active' : ''}" data-sort-by="${sortBy === 'weekly' ? 'xp' : 'weekly'}">${sortBy === 'weekly' ? 'Weekly XP' : 'Total XP'}</button></th>
                <th class="num-col">Official Grade</th>
              </tr>
            </thead>
            <tbody class="table-fade-in">
              ${displayRows.length > 0
                ? displayRows.map((s) => buildRow(s)).join('')
                : `<tr><td colspan="7" class="empty-row">No students matched "${escapeHtml(uiState.search)}".</td></tr>`}
              ${(!meInDisplay && meFull) ? `
                <tr class="lb-separator-row"><td colspan="7">Your Position</td></tr>
                ${buildRow(meFull, 'lb-row--pinned')}
              ` : ''}
            </tbody>
          </table>
        </div>

        ${(!query && filtered.length > 15) ? `
          <div class="lb-table-footer">
            <button class="btn btn--sm btn--subtle" id="btn-toggle-show-all">
              ${showAll ? 'Show Top 15' : `Show All ${filtered.length} Students`}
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
      <section class="class-league-card" aria-label="Class vs Class Competition">
        <div class="panel-card__head">
          <h3>${CQ.Icons.ui('users', 16)} Class League Standings</h3>
          <span class="muted-xs">Click any class to filter its roster</span>
        </div>
        <div class="class-league-grid">
          ${standings.map((cls, idx) => `
            <div class="class-league-item interactive-card ${uiState.classFilter === cls.id ? 'is-selected' : ''}" data-class-pill="${cls.id}" role="button" tabindex="0">
              <div class="class-league-item__top">
                <span class="class-rank-tag tabular">#${idx + 1}</span>
                <strong>${escapeHtml(cls.name)}</strong>
                <span class="muted-xs tabular">${cls.memberCount} students</span>
              </div>
              <p class="class-league-item__track">${escapeHtml(cls.track)}</p>
              <div class="mini-track"><div class="mini-fill" style="width:${Math.round((cls.avgWeeklyXp / maxWeekly) * 100)}%"></div></div>
              <div class="class-league-item__metrics tabular">
                <span>Avg Weekly: <strong>${cls.avgWeeklyXp} XP</strong></span>
                <span>Accuracy: <strong>${cls.avgAccuracy}%</strong></span>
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
      <section class="lb-bottom-grid">
        <div class="panel-card">
          <div class="panel-card__head">
            <h3>${CQ.Icons.ui('trending', 16)} Most Improved This Week</h3>
            <span class="muted-xs">Biggest climbers</span>
          </div>
          <div class="rising-list">
            ${rising.map((s) => `
              <div class="rising-item interactive-row ${s.id === state.activeStudentId ? 'is-me' : ''}" data-inspect-student="${s.id}" role="button" tabindex="0">
                ${CQ.Icons.avatar(s, 32)}
                <div class="rising-item__info">
                  <strong>${escapeHtml(s.username)} ${s.id === state.activeStudentId ? '<span class="you-pill">YOU</span>' : ''}</strong>
                  <span class="tabular">Rank #${s.rank} · Class ${escapeHtml(s.classId)} · ${s.accuracy}% acc</span>
                </div>
                <div class="rising-item__badge tabular">
                  <span class="delta delta--up">${CQ.Icons.ui('arrowUp', 12)}+${Math.max(1, s.rankDelta)}</span>
                  <small>+${s.weeklyXp} XP/wk</small>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="panel-card">
          <div class="panel-card__head">
            <h3>${CQ.Icons.ui('trophy', 16)} Weekly Hall of Fame</h3>
            <span class="muted-xs">Resets Sunday 23:59</span>
          </div>
          <div class="hof-list">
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
      <section class="rules-guide-grid">
        <div class="panel-card">
          <div class="panel-card__head">
            <h3>${CQ.Icons.ui('bolt', 16)} How Students Earn XP</h3>
          </div>
          <div class="xp-rules-list">
            ${CQ.XP_RULES.map((r) => `
              <div class="xp-rule-row">
                <span class="xp-rule-icon">${CQ.Icons.ui(r.icon, 16)}</span>
                <div class="xp-rule-row__text">
                  <strong>${escapeHtml(r.label)}</strong>
                  <span>${escapeHtml(r.detail)}</span>
                </div>
                <span class="xp-amber-pill tabular">${escapeHtml(r.xp)}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="panel-card">
          <div class="panel-card__head">
            <h3>${CQ.Icons.ui('shield', 16)} Official Grading &amp; Anti-Spam Rules</h3>
          </div>
          <ul class="fair-play-list">
            <li><strong>1st Place = Grade 10:</strong> Awarded to the #1 overall student along with the Gold Trophy.</li>
            <li><strong>2nd–5th Place = Grade 9:</strong> Silver (#2), Bronze (#3), and Elite/Honor Crest Badges (#4–#5).</li>
            <li><strong>Top 3% Vanguard Bonus:</strong> Ranks <strong>#1–#${top3Cutoff}</strong> (of ${overall.length}) receive Special Recognition &amp; +250 Bonus XP.</li>
            <li><strong>Weekly Top 5 Bonus:</strong> Weekly sprints award extra Bonus XP without altering Official Grades 6–10.</li>
            <li><strong>Zero XP for Guessing:</strong> Wrong guesses grant 0 XP, lower accuracy, and trigger an 8-second reflection cooldown after 2 misses.</li>
          </ul>
          <button class="btn btn--primary" data-open-learn-tab="challenges">Practice Fair-Play Challenges</button>
        </div>
      </section>
    `;
  }

  /**
   * Interactive Student Quick-Inspect Slide-Over Drawer (Side-by-Side Comparison + Challenge to Beat)
   */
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
        <aside class="inspect-drawer" role="dialog" aria-modal="true" aria-label="Student Comparison">
          <div class="inspect-drawer__head">
            <span class="eyebrow-pill">Quick Inspect</span>
            <button class="icon-btn" data-close-inspect="true" aria-label="Close drawer">
              ${CQ.Icons.ui('x', 16)}
            </button>
          </div>

          <div class="inspect-profile">
            ${CQ.Icons.avatar(target, 56)}
            <div>
              <div class="rank-tag-row">
                <span class="rank-esports-tag tabular">RANK #${target.officialRank} · GRADE ${target.officialGrade}</span>
                ${target.isOfficialTop3Percent ? `<span class="vanguard-inline">${CQ.Icons.vanguardDiamond(11)} TOP 3%</span>` : ''}
              </div>
              <h2>${escapeHtml(target.username)} ${isSelf ? '<span class="you-pill">YOU</span>' : ''}</h2>
              <p class="muted-xs tabular">Class ${escapeHtml(target.classId)} · Lv. ${target.level} ${escapeHtml(target.levelTitle)}</p>
            </div>
          </div>

          ${!isSelf ? `
            <div class="inspect-gap-card ${xpDiff > 0 ? 'is-ahead' : 'is-behind'} tabular">
              <span>Head-to-Head XP Gap</span>
              <strong>
                ${xpDiff > 0
                  ? `${escapeHtml(target.username)} leads you by ${xpDiff.toLocaleString()} XP`
                  : xpDiff < 0
                    ? `You lead ${escapeHtml(target.username)} by ${Math.abs(xpDiff).toLocaleString()} XP`
                    : 'Exact XP tie!'}
              </strong>
            </div>
          ` : ''}

          <div class="compare-section">
            <div class="compare-block">
              <div class="compare-block__head">
                <span>Exercise Accuracy</span>
                <span class="tabular"><strong>You ${me.accuracy}%</strong> vs ${target.accuracy}%</span>
              </div>
              <div class="dual-bars">
                <div class="dual-bar-row"><span>You</span><div class="mini-track"><div class="mini-fill" style="width:${me.accuracy}%"></div></div><strong class="tabular">${me.accuracy}%</strong></div>
                <div class="dual-bar-row"><span>${escapeHtml(target.username.split('_')[0])}</span><div class="mini-track"><div class="mini-fill mini-fill--emerald" style="width:${target.accuracy}%"></div></div><strong class="tabular">${target.accuracy}%</strong></div>
              </div>
            </div>

            <div class="compare-block">
              <div class="compare-block__head">
                <span>Completed Lessons</span>
                <span class="tabular"><strong>You ${me.lessonsCompleted}</strong> vs ${target.lessonsCompleted}</span>
              </div>
              <div class="dual-bars">
                <div class="dual-bar-row"><span>You</span><div class="mini-track"><div class="mini-fill" style="width:${myLessonPct}%"></div></div><strong class="tabular">${me.lessonsCompleted}/24</strong></div>
                <div class="dual-bar-row"><span>${escapeHtml(target.username.split('_')[0])}</span><div class="mini-track"><div class="mini-fill mini-fill--emerald" style="width:${tgtLessonPct}%"></div></div><strong class="tabular">${target.lessonsCompleted}/24</strong></div>
              </div>
            </div>

            <div class="compare-stats-row tabular">
              <div class="compare-stat-box">
                <span class="muted-xs">Total XP</span>
                <strong>${target.totalXp.toLocaleString()}</strong>
                <small>You: ${me.totalXp.toLocaleString()}</small>
              </div>
              <div class="compare-stat-box">
                <span class="muted-xs">Weekly XP</span>
                <strong>+${target.weeklyXp}</strong>
                <small>You: +${me.weeklyXp}</small>
              </div>
              <div class="compare-stat-box">
                <span class="muted-xs">Streak</span>
                <strong>${target.streak}d</strong>
                <small>You: ${me.streak}d</small>
              </div>
            </div>
          </div>

          <div class="inspect-badges">
            <div class="muted-xs" style="margin-bottom:8px;">Unlocked Badges (${targetBadges.length})</div>
            <div class="inspect-badge-chips">
              ${targetBadges.length > 0
                ? targetBadges.map((b) => `<span class="inspect-badge-chip">${CQ.Icons.ui(b.icon, 13)} ${escapeHtml(b.name)}</span>`).join('')
                : '<span class="muted-xs">Working toward first badge</span>'}
            </div>
          </div>

          <div class="inspect-drawer__foot">
            ${!isSelf ? `
              <button class="btn ${isRival ? 'btn--subtle' : 'btn--primary'}" style="width:100%" data-challenge-rival="${target.id}">
                ${CQ.Icons.ui('swords', 15)}
                ${isRival ? 'Active Rival Target (Click to Clear)' : `Challenge ${escapeHtml(target.username)} to Beat`}
              </button>
            ` : `
              <button class="btn btn--primary" style="width:100%" data-nav="profile" data-close-inspect="true">
                Open My Full Profile
              </button>
            `}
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
        ${renderRivalAlert(insights, overallRanked, state)}

        <header class="section-topbar">
          <div>
            <div class="eyebrow-row">
              <span class="eyebrow-pill tabular">Week ${state.weekNumber}</span>
              <span class="eyebrow-meta">Weekly bonus resets in <strong class="tabular" id="weekly-countdown">${String(cd.days).padStart(2, '0')}d ${String(cd.hours).padStart(2, '0')}h ${String(cd.minutes).padStart(2, '0')}m ${String(cd.seconds).padStart(2, '0')}s</strong></span>
            </div>
            <h1 class="page-title">Leaderboard</h1>
          </div>

          <div class="segmented-tabs" role="tablist" aria-label="Leaderboard Views">
            <button class="seg-tab ${uiState.lbTab === 'overall' ? 'is-active' : ''}" data-lb-tab="overall" role="tab">
              ${CQ.Icons.ui('trophy', 14)} Overall
            </button>
            <button class="seg-tab ${uiState.lbTab === 'weekly' ? 'is-active' : ''}" data-lb-tab="weekly" role="tab">
              ${CQ.Icons.ui('flame', 14)} Weekly Bonus
            </button>
            <button class="seg-tab ${uiState.lbTab === 'class' ? 'is-active' : ''}" data-lb-tab="class" role="tab">
              ${CQ.Icons.ui('users', 14)} Class League
            </button>
            <button class="seg-tab ${uiState.lbTab === 'rules' ? 'is-active' : ''}" data-lb-tab="rules" role="tab">
              ${CQ.Icons.ui('info', 14)} Rules &amp; XP
            </button>
          </div>
        </header>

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
