/**
 * CodeQuest — Competitive Leaderboard & Grading System View Renderer
 * Editorial, high-craft SaaS layout inspired by Linear, Vercel, Raycast, and GitHub.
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

  function renderTopFiveShowcase(ranked, mode) {
    const top5 = ranked.slice(0, 5);
    if (top5.length === 0) return '';

    const first = top5[0];
    const second = top5[1];
    const third = top5[2];
    const fourth = top5[3];
    const fifth = top5[4];
    const xpLabel = mode === 'weekly' ? 'Weekly XP' : 'Total XP';

    function podiumCard(stu, placeClass, metal, rankNum, placeLabel) {
      if (!stu) return '';
      const isMe = stu.id === CQ.App.state.activeStudentId;
      return `
        <article class="podium-card podium-card--${placeClass} ${isMe ? 'is-me' : ''}">
          <div class="podium-card__top">
            <div class="podium-card__rank-group">
              ${CQ.Icons.trophy(metal, 18)}
              <span class="podium-rank-num tabular">#${rankNum}</span>
              <span class="podium-rank-label">${placeLabel}</span>
            </div>
            <span class="grade-pill grade-pill--${stu.grade} tabular">Grade ${stu.grade}</span>
          </div>

          <div class="podium-card__identity">
            ${CQ.Icons.avatar(stu, 44)}
            <div class="podium-card__identity-text">
              <div class="podium-card__name-row">
                <h3 class="podium-card__name">${escapeHtml(stu.username)}</h3>
                ${isMe ? '<span class="you-pill">You</span>' : ''}
              </div>
              <p class="podium-card__meta">Class ${escapeHtml(stu.classId)} · Lv. ${stu.level} ${escapeHtml(stu.levelTitle)}</p>
            </div>
          </div>

          <div class="podium-card__metric-row">
            <div class="podium-card__xp">
              <strong class="tabular">${stu.metricXp.toLocaleString()}</strong>
              <span>${xpLabel}</span>
            </div>
            ${stu.isTop3Percent ? `<span class="vanguard-inline" title="Top 3% Special Recognition &amp; Bonus Award">${CQ.Icons.vanguardDiamond(13)} Top 3%</span>` : ''}
          </div>

          <div class="podium-card__stats">
            <div>
              <span>Lessons</span>
              <strong class="tabular">${stu.lessonsCompleted}/${stu.totalLessons}</strong>
            </div>
            <div>
              <span>Accuracy</span>
              <strong class="tabular">${stu.accuracy}%</strong>
            </div>
            <div>
              <span>Streak</span>
              <strong class="tabular">${stu.streak}d</strong>
            </div>
          </div>
        </article>
      `;
    }

    function eliteCard(stu, rankNum, badgeTitle) {
      if (!stu) return '';
      const isMe = stu.id === CQ.App.state.activeStudentId;
      return `
        <article class="elite-card elite-card--rank${rankNum} ${isMe ? 'is-me' : ''}">
          <div class="elite-card__badge">${CQ.Icons.specialBadge(rankNum, 28)}</div>
          <div class="elite-card__avatar">${CQ.Icons.avatar(stu, 36)}</div>
          <div class="elite-card__info">
            <div class="elite-card__title-row">
              <strong>${escapeHtml(stu.username)}</strong>
              ${isMe ? '<span class="you-pill">You</span>' : ''}
              <span class="special-tag">${badgeTitle}</span>
              <span class="grade-pill grade-pill--${stu.grade} tabular">Grade ${stu.grade}</span>
              ${stu.isTop3Percent ? `<span class="vanguard-inline">${CQ.Icons.vanguardDiamond(12)} Top 3%</span>` : ''}
            </div>
            <div class="elite-card__sub tabular">
              Class ${escapeHtml(stu.classId)} · Lv. ${stu.level} ${escapeHtml(stu.levelTitle)} · ${stu.lessonsCompleted}/${stu.totalLessons} lessons · ${stu.accuracy}% accuracy
            </div>
          </div>
          <div class="elite-card__xp">
            <strong class="tabular">${stu.metricXp.toLocaleString()} XP</strong>
            <span>${xpLabel}</span>
          </div>
        </article>
      `;
    }

    return `
      <section class="top5-section" aria-label="Top 5 Ranked Students">
        <div class="section-header-row">
          <div>
            <h2>Top 5 Standings</h2>
            <p class="muted">1st earns Grade 10 with Gold Trophy · 2nd–5th earn Grade 9 with Silver, Bronze, or Honor Crest badges.</p>
          </div>
          <div class="top3-cutoff-pill tabular">
            ${CQ.Icons.vanguardDiamond(14)}
            <span>Top 3% Bonus Cutoff: <strong>#1–#${first.top3PercentCutoff}</strong> of ${ranked.length}</span>
          </div>
        </div>

        <div class="podium-grid">
          ${podiumCard(first, 'first', 'gold', 1, 'Gold')}
          ${podiumCard(second, 'second', 'silver', 2, 'Silver')}
          ${podiumCard(third, 'third', 'bronze', 3, 'Bronze')}
        </div>

        ${(fourth || fifth) ? `
          <div class="elite-grid">
            ${eliteCard(fourth, 4, 'Elite Crest')}
            ${eliteCard(fifth, 5, 'Honor Crest')}
          </div>
        ` : ''}
      </section>
    `;
  }

  function renderPersonalMotivationPanel(insights) {
    if (!insights) return '';
    const { me, above, xpToNextRank, xpToTop5, xpToFirst, xpToTop3Pct, nextRankProgressPct, quickTip, encouragement } = insights;
    const streakInfo = CQ.getStreakMultiplier(me.streak);

    const rankDeltaText = me.rankDelta > 0
      ? `<span class="delta delta--up tabular">${CQ.Icons.ui('arrowUp', 13)} +${me.rankDelta} ${me.rankDelta === 1 ? 'spot' : 'spots'} vs last week</span>`
      : me.rankDelta < 0
        ? `<span class="delta delta--neutral tabular">${CQ.Icons.ui('arrowDown', 13)} ${Math.abs(me.rankDelta)} spots vs last week</span>`
        : `<span class="delta delta--steady">${CQ.Icons.ui('minus', 13)} Steady vs last week</span>`;

    const weeklyDiffSign = me.weeklyDelta >= 0 ? '+' : '';
    const prevBarPct = Math.min(100, Math.round((me.prevWeeklyXp / Math.max(me.weeklyXp, me.prevWeeklyXp, 1)) * 100));
    const currBarPct = Math.min(100, Math.round((me.weeklyXp / Math.max(me.weeklyXp, me.prevWeeklyXp, 1)) * 100));

    return `
      <section class="personal-hero" aria-label="Personal Ranking and Motivation">
        <div class="personal-hero__left">
          <div class="personal-identity">
            <div class="personal-avatar-ring">
              ${CQ.Icons.avatar(me, 48)}
              <span class="personal-rank-float tabular">#${me.rank}</span>
            </div>
            <div>
              <div class="personal-name-row">
                <h2>${escapeHtml(me.username)}</h2>
                <span class="class-chip">Class ${escapeHtml(me.classId)}</span>
                <span class="grade-pill grade-pill--${me.grade} tabular">Grade ${me.grade}</span>
                ${me.isTop3Percent ? `<span class="vanguard-inline">${CQ.Icons.vanguardDiamond(13)} Top 3% Award</span>` : ''}
              </div>
              <p class="personal-level-line tabular">
                Lv. ${me.level} ${escapeHtml(me.levelTitle)} · ${me.totalXp.toLocaleString()} XP · ${me.accuracy}% accuracy ·
                <span class="inline-meta-icon">${CQ.Icons.ui('flame', 13)} ${me.streak}d streak (${streakInfo.label})</span>
              </p>
            </div>
          </div>

          <div class="encouragement-box">
            <span class="encouragement-box__icon">${CQ.Icons.ui('trending', 15)}</span>
            <p>${escapeHtml(encouragement)}</p>
          </div>

          <div class="milestone-chips">
            ${above ? `
              <div class="milestone-chip">
                <span class="milestone-chip__label">Next Rank (#${above.rank})</span>
                <strong class="tabular">+${xpToNextRank.toLocaleString()} XP</strong>
              </div>
            ` : `
              <div class="milestone-chip milestone-chip--gold">
                <span class="milestone-chip__label">Standing</span>
                <strong>#1 · Grade 10</strong>
              </div>
            `}
            ${xpToTop5 > 0 ? `
              <div class="milestone-chip">
                <span class="milestone-chip__label">To Top 5 (Grade 9)</span>
                <strong class="tabular">+${xpToTop5.toLocaleString()} XP</strong>
              </div>
            ` : `
              <div class="milestone-chip milestone-chip--success">
                <span class="milestone-chip__label">Top 5 Honors</span>
                <strong>Unlocked (Grade ${me.grade})</strong>
              </div>
            `}
            ${xpToTop3Pct > 0 ? `
              <div class="milestone-chip">
                <span class="milestone-chip__label">To Top 3% Bonus</span>
                <strong class="tabular">+${xpToTop3Pct.toLocaleString()} XP</strong>
              </div>
            ` : `
              <div class="milestone-chip milestone-chip--vanguard">
                <span class="milestone-chip__label">Top 3% Vanguard</span>
                <strong>Unlocked</strong>
              </div>
            `}
            ${xpToFirst > 0 ? `
              <div class="milestone-chip">
                <span class="milestone-chip__label">To #1 (Grade 10)</span>
                <strong class="tabular">+${xpToFirst.toLocaleString()} XP</strong>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="personal-hero__right">
          <div class="next-rank-card">
            <div class="next-rank-card__head">
              <span>${above ? `Progress to #${above.rank} (${escapeHtml(above.username)})` : 'Defending #1 Overall'}</span>
              <strong class="tabular">${above ? `${xpToNextRank.toLocaleString()} XP needed` : 'Leading'}</strong>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${nextRankProgressPct}%"></div>
            </div>
            <p class="next-rank-card__tip">${escapeHtml(quickTip)}</p>
          </div>

          <div class="weekly-growth-card">
            <div class="weekly-growth-card__head">
              <span>Weekly Improvement</span>
              ${rankDeltaText}
            </div>
            <div class="growth-bars">
              <div class="growth-bar-row">
                <span class="muted-xs">Last week</span>
                <div class="mini-track"><div class="mini-fill mini-fill--muted" style="width:${prevBarPct}%"></div></div>
                <strong class="tabular">${me.prevWeeklyXp} XP</strong>
              </div>
              <div class="growth-bar-row">
                <span class="muted-xs">This week</span>
                <div class="mini-track"><div class="mini-fill mini-fill--emerald" style="width:${currBarPct}%"></div></div>
                <strong class="tabular">${me.weeklyXp} XP <em class="${me.weeklyDelta >= 0 ? 'pos' : 'neg'}">(${weeklyDiffSign}${me.weeklyDelta})</em></strong>
              </div>
            </div>
          </div>

          <div class="personal-actions">
            <button class="btn btn--primary" data-nav="exercises">${CQ.Icons.ui('code', 15)} Solve Exercises</button>
            <button class="btn btn--subtle" data-nav="lessons">${CQ.Icons.ui('book', 15)} Complete Lesson (+80 XP)</button>
          </div>
        </div>
      </section>
    `;
  }

  function renderGradingRulesBanner(totalStudents) {
    const top3Count = Math.max(1, Math.ceil(totalStudents * 0.03));
    return `
      <section class="grading-rules-panel" aria-label="Grading System Rules">
        <div class="grading-rules-panel__head">
          <div>
            <h3>Grading &amp; Recognition Policy</h3>
            <p class="muted">Rankings update automatically from earned XP, exercise accuracy, and completed HTML/CSS lessons.</p>
          </div>
          <button class="btn btn--sm btn--subtle" data-lb-tab="rules">XP &amp; Fair-Play Policy</button>
        </div>

        <div class="grading-cards">
          <div class="grade-rule-card grade-rule-card--gold">
            <div class="grade-rule-card__top">
              <span class="grade-rule-card__label">${CQ.Icons.trophy('gold', 16)} 1st Place</span>
              <span class="grade-pill grade-pill--10 tabular">Grade 10</span>
            </div>
            <p>Gold Trophy and Grade 10 awarded to the #1 overall ranked student.</p>
          </div>

          <div class="grade-rule-card grade-rule-card--silver">
            <div class="grade-rule-card__top">
              <span class="grade-rule-card__label">${CQ.Icons.trophy('silver', 16)} 2nd – 5th Place</span>
              <span class="grade-pill grade-pill--9 tabular">Grade 9</span>
            </div>
            <p>Silver (#2), Bronze (#3), and Honor Crest badges (#4–#5) earn Grade 9.</p>
          </div>

          <div class="grade-rule-card grade-rule-card--vanguard">
            <div class="grade-rule-card__top">
              <span class="grade-rule-card__label">${CQ.Icons.vanguardDiamond(15)} Top 3% Students</span>
              <span class="vanguard-inline">Bonus Award</span>
            </div>
            <p class="tabular">Currently Ranks #1–#${top3Count} (of ${totalStudents}) earn Vanguard Distinction &amp; +250 Bonus XP.</p>
          </div>

          <div class="grade-rule-card">
            <div class="grade-rule-card__top">
              <span class="grade-rule-card__label">${CQ.Icons.ui('shield', 15)} Mastery Standing</span>
              <span class="grade-pill grade-pill--8 tabular">Grades 6–8</span>
            </div>
            <p>Ranks 6+ earn grades from real accuracy &amp; lesson mastery. Random guesses earn 0 XP.</p>
          </div>
        </div>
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

    const xpHeader = uiState.lbTab === 'weekly' ? 'Weekly XP' : 'Total XP';

    function buildRow(stu, extraClass) {
      const isMe = stu.id === activeId;
      const lessonPct = Math.round((stu.lessonsCompleted / (stu.totalLessons || 24)) * 100);
      const accClass = stu.accuracy >= 90 ? 'acc--high' : stu.accuracy >= 80 ? 'acc--mid' : 'acc--low';
      const deltaBadge = stu.rankDelta > 0
        ? `<span class="trend trend--up tabular" title="Up ${stu.rankDelta} spots since last week">${CQ.Icons.ui('arrowUp', 12)}${stu.rankDelta}</span>`
        : stu.rankDelta < 0
          ? `<span class="trend trend--down tabular" title="Down ${Math.abs(stu.rankDelta)} spots since last week">${CQ.Icons.ui('arrowDown', 12)}${Math.abs(stu.rankDelta)}</span>`
          : `<span class="trend trend--flat" title="No rank change">${CQ.Icons.ui('minus', 11)}</span>`;

      const rowTierClass = stu.rank <= 5 ? `row-rank-${stu.rank}` : '';

      return `
        <tr class="lb-row ${rowTierClass} ${isMe ? 'lb-row--me' : ''} ${extraClass || ''}" data-student-id="${stu.id}">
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
                  ${isMe ? '<span class="you-pill">You</span>' : ''}
                  ${stu.rank === 4 ? '<span class="special-tag">Elite Crest</span>' : ''}
                  ${stu.rank === 5 ? '<span class="special-tag">Honor Crest</span>' : ''}
                  ${stu.isTop3Percent ? `<span class="vanguard-inline" title="Top 3% Special Recognition">${CQ.Icons.vanguardDiamond(12)} Top 3%</span>` : ''}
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
              <strong>${stu.metricXp.toLocaleString()} XP</strong>
              ${uiState.lbTab === 'weekly'
                ? `<span class="muted-xs">${stu.totalXp.toLocaleString()} total</span>`
                : `<span class="muted-xs">+${stu.weeklyXp} wk</span>`}
            </div>
          </td>
          <td class="col-grade num-col">
            <span class="grade-pill grade-pill--${stu.grade} tabular" title="${escapeHtml(stu.gradeReason)}">Grade ${stu.grade}</span>
          </td>
        </tr>
      `;
    }

    return `
      <section class="lb-table-card" aria-label="Student Rankings Table">
        <div class="lb-table-toolbar">
          <div class="lb-table-toolbar__left">
            <h3>Standings <span class="count-pill tabular">${filtered.length}</span></h3>
            ${uiState.lbTab === 'class' ? `
              <div class="class-filter-pills" role="group" aria-label="Filter by Class">
                ${CQ.CLASSES.map((c) => `
                  <button class="filter-pill ${uiState.classFilter === c.id ? 'is-active' : ''}" data-class-filter="${c.id}">
                    ${escapeHtml(c.name)}
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>
          <div class="lb-table-toolbar__right">
            <label class="search-box">
              ${CQ.Icons.ui('search', 14)}
              <input type="search" id="lb-search-input" placeholder="Filter by student or class..." value="${escapeHtml(uiState.search || '')}" />
            </label>
            <button class="btn btn--sm btn--subtle" id="btn-jump-me">Find My Rank</button>
          </div>
        </div>

        <div class="table-scroll">
          <table class="lb-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Student</th>
                <th>Level</th>
                <th>Lessons</th>
                <th class="num-col">Accuracy</th>
                <th class="num-col">${xpHeader}</th>
                <th class="num-col">Grade</th>
              </tr>
            </thead>
            <tbody>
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

  function renderClassStandingsPanel(state) {
    const standings = CQ.computeClassStandings(state.students);
    const maxWeekly = Math.max(...standings.map((c) => c.avgWeeklyXp), 1);

    return `
      <section class="class-league-card" aria-label="Class vs Class Competition">
        <div class="section-header-row">
          <div>
            <h3>Class League Standings</h3>
            <p class="muted">Compare average weekly XP and exercise accuracy across classes.</p>
          </div>
        </div>
        <div class="class-league-grid">
          ${standings.map((cls, idx) => `
            <div class="class-league-item ${CQ.App.ui.classFilter === cls.id ? 'is-selected' : ''}" data-class-filter="${cls.id}">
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
              ${cls.leader ? `<div class="class-league-item__leader tabular">Leader: <strong>${escapeHtml(cls.leader.username)}</strong> (${cls.leader.totalXp.toLocaleString()} XP)</div>` : ''}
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
            <span class="muted-xs">Growth recognized at every rank</span>
          </div>
          <div class="rising-list">
            ${rising.map((s) => `
              <div class="rising-item ${s.id === state.activeStudentId ? 'is-me' : ''}">
                ${CQ.Icons.avatar(s, 32)}
                <div class="rising-item__info">
                  <strong>${escapeHtml(s.username)} ${s.id === state.activeStudentId ? '<span class="you-pill">You</span>' : ''}</strong>
                  <span class="tabular">Rank #${s.rank} · Class ${escapeHtml(s.classId)} · ${s.accuracy}% accuracy</span>
                </div>
                <div class="rising-item__badge tabular">
                  <span class="delta delta--up">${CQ.Icons.ui('arrowUp', 12)} +${Math.max(1, s.rankDelta)}</span>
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
                  <div class="hof-winner hof-winner--gold"><span>1st</span><strong>${escapeHtml(w.first.username)}</strong><em class="tabular">${w.first.weeklyXp} XP</em></div>
                  <div class="hof-winner hof-winner--silver"><span>2nd</span><strong>${escapeHtml(w.second.username)}</strong><em class="tabular">${w.second.weeklyXp} XP</em></div>
                  <div class="hof-winner hof-winner--bronze"><span>3rd</span><strong>${escapeHtml(w.third.username)}</strong><em class="tabular">${w.third.weeklyXp} XP</em></div>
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
          <p class="muted" style="margin-bottom: 14px;">XP rewards genuine HTML &amp; CSS understanding, harder problem-solving, and steady practice.</p>
          <div class="xp-rules-list">
            ${CQ.XP_RULES.map((r) => `
              <div class="xp-rule-row">
                <span class="xp-rule-icon">${CQ.Icons.ui(r.icon, 16)}</span>
                <div class="xp-rule-row__text">
                  <strong>${escapeHtml(r.label)}</strong>
                  <span>${escapeHtml(r.detail)}</span>
                </div>
                <span class="xp-rule-pill tabular">${escapeHtml(r.xp)}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="panel-card">
          <div class="panel-card__head">
            <h3>${CQ.Icons.ui('shield', 16)} Anti-Spam &amp; Academic Integrity</h3>
          </div>
          <p class="muted">CodeQuest ensures leaderboard standings reflect actual coding knowledge rather than random guessing:</p>
          <ul class="fair-play-list">
            <li><strong>Zero XP for Wrong Guesses:</strong> Incorrect answers earn 0 XP and reduce your Exercise Accuracy percentage.</li>
            <li><strong>Reflection Cooldown:</strong> Two consecutive incorrect answers activate an 8-second cooldown and reveal an educational hint.</li>
            <li><strong>Difficulty &amp; Precision Weighting:</strong> Hard CSS Grid &amp; Accessibility challenges award over 4x the XP of Easy questions, plus a First-Try Bonus.</li>
            <li><strong>No XP Farming:</strong> Retaking completed exercises runs in Practice Mode (+0 XP) for stress-free review.</li>
            <li><strong>Automatic Grading:</strong> Ties break by Accuracy, then Completed Lessons. #1 earns <strong>Grade 10</strong>, #2–#5 earn <strong>Grade 9</strong>, and the <strong>Top 3% (Ranks #1–#${top3Cutoff})</strong> earn the Vanguard Bonus Award.</li>
          </ul>
          <div class="fair-play-cta">
            <button class="btn btn--primary" data-nav="exercises">Practice in Exercises</button>
          </div>
        </div>
      </section>
    `;
  }

  CQ.renderLeaderboardView = function (state, uiState) {
    const mode = uiState.lbTab === 'weekly' ? 'weekly' : 'overall';
    const classFilter = uiState.lbTab === 'class' ? uiState.classFilter : 'ALL';

    const ranked = CQ.computeRankings(state.students, mode, classFilter);
    const overallRanked = CQ.computeRankings(state.students, 'overall', 'ALL');
    const insights = CQ.getPersonalInsights(ranked, state.activeStudentId, mode)
      || CQ.getPersonalInsights(overallRanked, state.activeStudentId, 'overall');
    const cd = CQ.getWeeklyCountdown();

    const candidateDemos = [
      overallRanked.find((s) => s.id === 'stu-me'),
      overallRanked[0],
      overallRanked[1],
      overallRanked[27]
    ].filter(Boolean);
    const seenIds = new Set();
    const demoStudents = [];
    candidateDemos.forEach((s) => {
      if (!seenIds.has(s.id) && demoStudents.length < 3) {
        seenIds.add(s.id);
        demoStudents.push(s);
      }
    });

    return `
      <div class="view-leaderboard">
        <header class="lb-hero-bar">
          <div>
            <div class="eyebrow-row">
              <span class="eyebrow-pill tabular">Week ${state.weekNumber}</span>
              <span class="eyebrow-meta">HTML5 &amp; CSS3 League · Ages 15–18</span>
            </div>
            <h1 class="page-title">Leaderboard &amp; Grading</h1>
            <p class="page-subtitle">Track rankings, grades, accuracy, and weekly improvement across CodeQuest.</p>
          </div>

          <div class="weekly-timer-card">
            <div class="weekly-timer-card__top">
              <span class="weekly-timer-card__label">Weekly Reset</span>
              <button class="btn btn--xs btn--subtle" id="btn-simulate-reset" title="Archive Top 3 &amp; start fresh weekly sprint">
                ${CQ.Icons.ui('refresh', 12)} Simulate Reset
              </button>
            </div>
            <div class="countdown-digits tabular" id="weekly-countdown">
              <span><strong>${String(cd.days).padStart(2, '0')}</strong><small>d</small></span>
              <span><strong>${String(cd.hours).padStart(2, '0')}</strong><small>h</small></span>
              <span><strong>${String(cd.minutes).padStart(2, '0')}</strong><small>m</small></span>
              <span><strong>${String(cd.seconds).padStart(2, '0')}</strong><small>s</small></span>
            </div>
          </div>
        </header>

        ${renderPersonalMotivationPanel(insights)}
        ${renderGradingRulesBanner(ranked.length)}

        <div class="lb-tabs-bar">
          <div class="segmented-tabs" role="tablist" aria-label="Leaderboard Modes">
            <button class="seg-tab ${uiState.lbTab === 'overall' ? 'is-active' : ''}" data-lb-tab="overall" role="tab">
              ${CQ.Icons.ui('trophy', 14)} Overall
            </button>
            <button class="seg-tab ${uiState.lbTab === 'weekly' ? 'is-active' : ''}" data-lb-tab="weekly" role="tab">
              ${CQ.Icons.ui('flame', 14)} Weekly Sprint
            </button>
            <button class="seg-tab ${uiState.lbTab === 'class' ? 'is-active' : ''}" data-lb-tab="class" role="tab">
              ${CQ.Icons.ui('users', 14)} Class Rankings
            </button>
            <button class="seg-tab ${uiState.lbTab === 'rules' ? 'is-active' : ''}" data-lb-tab="rules" role="tab">
              ${CQ.Icons.ui('info', 14)} XP &amp; Fair Play
            </button>
          </div>

          <div class="perspective-switcher" title="Preview how the leaderboard adapts for students at different ranks">
            <label for="perspective-select">View as</label>
            <select id="perspective-select" class="tabular">
              ${demoStudents.map((s) => `
                <option value="${s.id}" ${s.id === state.activeStudentId ? 'selected' : ''}>
                  #${s.rank} ${escapeHtml(s.username)} (${s.id === 'stu-me' ? 'You' : s.rank === 1 ? 'Grade 10' : 'Climbing'})
                </option>
              `).join('')}
            </select>
          </div>
        </div>

        ${uiState.lbTab === 'rules'
          ? renderXpAndFairPlayTab(state)
          : `
            ${uiState.lbTab === 'class' ? renderClassStandingsPanel(state) : ''}
            ${renderTopFiveShowcase(ranked, mode)}
            ${renderRankingsTable(ranked, uiState, state)}
            ${renderRisingStarsAndHallOfFame(overallRanked, state)}
          `}
      </div>
    `;
  };
})(window);
