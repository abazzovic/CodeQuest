/**
 * CodeQuest — Integrated Dashboard, Lessons, Exercises & Projects, and Achievements Views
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

  /* ======================== DASHBOARD VIEW ======================== */
  CQ.renderDashboardView = function (state) {
    const overall = CQ.computeRankings(state.students, 'overall', 'ALL');
    const insights = CQ.getPersonalInsights(overall, state.activeStudentId, 'overall');
    const me = insights.me;
    const streakInfo = CQ.getStreakMultiplier(me.streak);

    return `
      <div class="view-dashboard">
        <header class="page-head-row">
          <div>
            <span class="eyebrow-pill">CodeQuest Student Hub</span>
            <h1 class="page-title">Welcome back, ${escapeHtml(me.username)}!</h1>
            <p class="page-subtitle">Your HTML &amp; CSS progress feeds directly into the live Leaderboard &amp; Grading System.</p>
          </div>
          <div class="head-cta-group">
            <button class="btn btn--primary" data-nav="leaderboard">${CQ.Icons.ui('trophy', 16)} Open Leaderboard (#${me.rank})</button>
          </div>
        </header>

        <section class="stat-grid-4">
          <div class="stat-card">
            <div class="stat-card__label">Overall Rank &amp; Grade</div>
            <div class="stat-card__value">#${me.rank} <span class="grade-pill grade-pill--${me.grade}">Grade ${me.grade}</span></div>
            <div class="stat-card__sub">${insights.above ? `+${insights.xpToNextRank} XP to pass #${insights.above.rank}` : 'Holding #1 Champion spot!'}</div>
          </div>
          <div class="stat-card">
            <div class="stat-card__label">Total XP &amp; Level</div>
            <div class="stat-card__value">${me.totalXp.toLocaleString()} XP</div>
            <div class="stat-card__sub">Lv. ${me.level} · ${escapeHtml(me.levelTitle)} (${me.levelProgressPct}%)</div>
          </div>
          <div class="stat-card">
            <div class="stat-card__label">Exercise Accuracy</div>
            <div class="stat-card__value">${me.accuracy}%</div>
            <div class="stat-card__sub">${me.lessonsCompleted}/${me.totalLessons} HTML/CSS lessons done</div>
          </div>
          <div class="stat-card">
            <div class="stat-card__label">Learning Streak</div>
            <div class="stat-card__value">${CQ.Icons.ui('flame', 22)} ${me.streak} Days</div>
            <div class="stat-card__sub">${streakInfo.label} active</div>
          </div>
        </section>

        <section class="dashboard-two-col">
          <div class="panel-card">
            <div class="panel-card__head">
              <h3>${CQ.Icons.ui('calendar', 18)} Daily Learning Quests</h3>
              <span class="muted-xs">Earn bonus XP through focused practice</span>
            </div>
            <div class="daily-tasks-list">
              ${CQ.DAILY_TASKS.map((task) => {
                const prog = state.dailyTaskProgress[task.id] || { count: 0, claimed: false };
                const pct = Math.min(100, Math.round((prog.count / task.targetCount) * 100));
                const ready = prog.count >= task.targetCount && !prog.claimed;
                return `
                  <div class="daily-task-item ${prog.claimed ? 'is-claimed' : ''}">
                    <div class="daily-task-item__info">
                      <div class="daily-task-item__top">
                        <strong>${escapeHtml(task.title)}</strong>
                        <span class="xp-rule-pill">+${task.xp} XP</span>
                      </div>
                      <p class="muted-xs">${escapeHtml(task.description)}</p>
                      <div class="mini-track"><div class="mini-fill" style="width:${pct}%"></div></div>
                    </div>
                    <div class="daily-task-item__action">
                      ${prog.claimed
                        ? `<span class="claimed-tag">${CQ.Icons.ui('check', 14)} Claimed</span>`
                        : ready
                          ? `<button class="btn btn--sm btn--primary" data-claim-task="${task.id}">Claim +${task.xp} XP</button>`
                          : `<button class="btn btn--sm btn--subtle" data-nav="${task.targetType === 'lesson' ? 'lessons' : 'exercises'}">${prog.count}/${task.targetCount} Go →</button>`}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-card__head">
              <h3>${CQ.Icons.ui('trophy', 18)} Live Top 5 Snapshot</h3>
              <button class="btn btn--xs btn--subtle" data-nav="leaderboard">Full Standings →</button>
            </div>
            <div class="mini-lb-list">
              ${overall.slice(0, 5).map((stu) => `
                <div class="mini-lb-row ${stu.id === state.activeStudentId ? 'is-me' : ''}">
                  <span class="mini-lb-rank">${CQ.Icons.rankIndicator(stu.rank, 22)}</span>
                  ${CQ.Icons.avatar(stu, 30)}
                  <div class="mini-lb-info">
                    <strong>${escapeHtml(stu.username)}</strong>
                    <span>Class ${escapeHtml(stu.classId)} · ${stu.accuracy}% acc</span>
                  </div>
                  <div class="mini-lb-right">
                    <strong>${stu.totalXp.toLocaleString()} XP</strong>
                    <span class="grade-pill grade-pill--${stu.grade}">Gr ${stu.grade}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </section>

        <section class="panel-card">
          <div class="panel-card__head">
            <h3>${CQ.Icons.ui('bolt', 18)} Recent XP &amp; Mastery Activity</h3>
            <span class="muted-xs">Live log synced with your Leaderboard score</span>
          </div>
          <div class="activity-feed">
            ${state.activityLog.slice(0, 6).map((item) => `
              <div class="activity-item">
                <span class="activity-dot activity-dot--${item.type || 'xp'}"></span>
                <div class="activity-item__text">
                  <strong>${escapeHtml(item.text)}</strong>
                  <span class="muted-xs">${escapeHtml(item.time)}</span>
                </div>
                ${item.xp > 0 ? `<span class="xp-gain-pill">+${item.xp} XP</span>` : ''}
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;
  };

  /* ======================== LESSONS VIEW ======================== */
  CQ.renderLessonsView = function (state, uiState) {
    const selectedId = uiState.activeLessonId || CQ.LESSONS[2].id;
    const activeLesson = CQ.LESSONS.find((l) => l.id === selectedId) || CQ.LESSONS[0];
    const isDone = state.completedLessons.includes(activeLesson.id);

    return `
      <div class="view-lessons">
        <header class="page-head-row">
          <div>
            <span class="eyebrow-pill">HTML5 &amp; CSS3 Curriculum</span>
            <h1 class="page-title">Interactive Lessons</h1>
            <p class="page-subtitle">Complete lessons to earn +80 XP (plus your streak bonus) and boost your Completed Lessons count on the Leaderboard.</p>
          </div>
          <button class="btn btn--subtle" data-nav="leaderboard">${CQ.Icons.ui('trophy', 16)} View Impact on Leaderboard</button>
        </header>

        <div class="lessons-layout">
          <aside class="lessons-sidebar">
            ${CQ.LESSONS.map((l) => {
              const done = state.completedLessons.includes(l.id);
              return `
                <button class="lesson-nav-item ${l.id === activeLesson.id ? 'is-active' : ''} ${done ? 'is-done' : ''}" data-select-lesson="${l.id}">
                  <div class="lesson-nav-item__top">
                    <span class="muted-xs">${escapeHtml(l.module)} · ${escapeHtml(l.duration)}</span>
                    ${done ? `<span class="done-badge">${CQ.Icons.ui('check', 12)} Done</span>` : `<span class="xp-mini">+${l.xp} XP</span>`}
                  </div>
                  <strong>${escapeHtml(l.title)}</strong>
                </button>
              `;
            }).join('')}
          </aside>

          <article class="panel-card lesson-reader">
            <div class="lesson-reader__meta">
              <span class="diff-pill diff-pill--${activeLesson.difficulty.toLowerCase()}">${escapeHtml(activeLesson.difficulty)}</span>
              <span class="muted-xs">${escapeHtml(activeLesson.module)} · ${escapeHtml(activeLesson.duration)}</span>
            </div>
            <h2>${escapeHtml(activeLesson.title)}</h2>
            <p class="lesson-summary">${escapeHtml(activeLesson.summary)}</p>

            <div class="code-block">
              <div class="code-block__head"><span>HTML / CSS Example</span><span>Clean Best Practice</span></div>
              <pre><code>${escapeHtml(activeLesson.snippet)}</code></pre>
            </div>

            <h4>Key Mastery Takeaways</h4>
            <ul class="takeaway-list">
              ${activeLesson.keyTakeaways.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
            </ul>

            <div class="lesson-reader__footer">
              ${isDone
                ? `<span class="claimed-tag">${CQ.Icons.ui('check', 15)} Lesson Mastered — XP Credited</span>
                   <button class="btn btn--primary" data-nav="exercises">Practice in Exercises →</button>`
                : `<button class="btn btn--primary" data-complete-lesson="${activeLesson.id}">
                     ${CQ.Icons.ui('check', 16)} Mark Lesson Complete (+${activeLesson.xp} XP)
                   </button>`}
            </div>
          </article>
        </div>
      </div>
    `;
  };

  /* ======================== EXERCISES & PROJECTS VIEW ======================== */
  CQ.renderExercisesView = function (state, uiState) {
    const activeProjectId = uiState.activeProjectId || CQ.PROJECTS[0].id;
    const project = CQ.PROJECTS.find((p) => p.id === activeProjectId) || CQ.PROJECTS[0];
    const draftCode = (uiState.projectDrafts && uiState.projectDrafts[project.id]) || project.starterCode;
    const projDone = state.completedProjects.includes(project.id);
    const projFeedback = uiState.projectFeedback && uiState.projectFeedback[project.id];

    return `
      <div class="view-exercises">
        <header class="page-head-row">
          <div>
            <span class="eyebrow-pill">Mastery Arena · Anti-Spam Protected</span>
            <h1 class="page-title">HTML &amp; CSS Exercises &amp; Practical Projects</h1>
            <p class="page-subtitle">Harder challenges award more XP. Wrong guesses award 0 XP and reduce accuracy—think before you submit!</p>
          </div>
          <button class="btn btn--subtle" data-nav="leaderboard">${CQ.Icons.ui('trophy', 16)} Check Live Rank</button>
        </header>

        <div class="fair-play-banner">
          <span>${CQ.Icons.ui('shield', 20)}</span>
          <div>
            <strong>Fair-Play Anti-Spam System Active:</strong>
            First-try accuracy earns bonus XP. Repeated wrong guesses award <strong>0 XP</strong>, lower Exercise Accuracy, and trigger an 8-second hint-review cooldown. Solved exercises enter Practice Mode (+0 XP).
          </div>
        </div>

        <section class="exercises-grid">
          ${CQ.EXERCISES.map((ex) => {
            const solved = state.solvedExercises[ex.id];
            const fb = uiState.exerciseFeedback && uiState.exerciseFeedback[ex.id];
            const att = state.exerciseAttempts[ex.id] || { wrongCount: 0, cooldownUntil: 0 };
            const now = Date.now();
            const cooldownSec = att.cooldownUntil && now < att.cooldownUntil
              ? Math.ceil((att.cooldownUntil - now) / 1000)
              : 0;

            return `
              <article class="panel-card exercise-card ${solved ? 'is-solved' : ''}">
                <div class="exercise-card__head">
                  <div class="exercise-card__badges">
                    <span class="diff-pill diff-pill--${ex.difficulty.toLowerCase()}">${escapeHtml(ex.difficulty)}</span>
                    <span class="muted-xs">${escapeHtml(ex.topic)}</span>
                  </div>
                  <span class="xp-rule-pill">
                    ${solved ? 'Mastered ✓' : `+${ex.baseXp} XP (+${ex.firstTryBonus} 1st-try)`}
                  </span>
                </div>

                <h3>${escapeHtml(ex.title)}</h3>
                <p class="exercise-prompt">${escapeHtml(ex.prompt)}</p>

                <pre class="code-mini"><code>${escapeHtml(ex.codeContext)}</code></pre>

                <div class="options-list">
                  ${ex.options.map((opt) => `
                    <button
                      class="option-btn ${solved && opt.id === ex.correctId ? 'is-correct' : ''}"
                      data-submit-ex="${ex.id}"
                      data-option-id="${opt.id}"
                      ${cooldownSec > 0 ? 'disabled' : ''}
                    >
                      <span class="option-key">${opt.id.toUpperCase()}</span>
                      <code>${escapeHtml(opt.label)}</code>
                    </button>
                  `).join('')}
                </div>

                ${cooldownSec > 0 ? `
                  <div class="ex-feedback ex-feedback--cooldown">
                    ${CQ.Icons.ui('lock', 15)} <strong>Reflection Cooldown (${cooldownSec}s):</strong> Read the hint below before trying again!
                    <div class="hint-line"><strong>Hint:</strong> ${escapeHtml(ex.hint)}</div>
                  </div>
                ` : fb ? `
                  <div class="ex-feedback ex-feedback--${fb.kind}">
                    <strong>${escapeHtml(fb.title)}</strong>
                    <p>${escapeHtml(fb.detail)}</p>
                    ${fb.hint ? `<div class="hint-line"><strong>Hint:</strong> ${escapeHtml(fb.hint)}</div>` : ''}
                  </div>
                ` : ''}
              </article>
            `;
          }).join('')}
        </section>

        <section class="panel-card project-workbench">
          <div class="panel-card__head">
            <div>
              <span class="diff-pill diff-pill--project">Practical Coding Project · +${project.xp} XP</span>
              <h3>${escapeHtml(project.title)}</h3>
              <p class="muted">${escapeHtml(project.brief)}</p>
            </div>
            <div class="project-switcher">
              ${CQ.PROJECTS.map((p, i) => `
                <button class="filter-pill ${p.id === project.id ? 'is-active' : ''}" data-select-project="${p.id}">
                  Project ${i + 1}${state.completedProjects.includes(p.id) ? ' ✓' : ''}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="workbench-grid">
            <div class="workbench-editor">
              <label for="project-code-input" class="muted-xs">HTML &amp; CSS Editor (Edit &amp; Verify)</label>
              <textarea id="project-code-input" data-project-id="${project.id}" spellcheck="false" rows="13">${escapeHtml(draftCode)}</textarea>
              <div class="workbench-actions">
                <button class="btn btn--primary" id="btn-verify-project" data-project-id="${project.id}">
                  ${CQ.Icons.ui('rocket', 16)} ${projDone ? 'Re-Verify Project (Practice)' : `Run Checks & Claim +${project.xp} XP`}
                </button>
              </div>
            </div>

            <div class="workbench-preview-col">
              <div class="muted-xs">Live Rendered Output</div>
              <iframe class="project-preview-frame" id="project-preview-frame" sandbox="" title="Live HTML/CSS Project Preview"></iframe>

              <div class="project-checks">
                <strong>Automated Quality Checks</strong>
                <ul>
                  ${project.checks.map((chk) => {
                    const res = projFeedback && projFeedback.checkResults.find((r) => r.id === chk.id);
                    const cls = res ? (res.passed ? 'chk-pass' : 'chk-fail') : '';
                    return `<li class="${cls}">${res ? (res.passed ? '✓' : '✕') : '○'} ${escapeHtml(chk.label)}</li>`;
                  }).join('')}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  };

  /* ======================== ACHIEVEMENTS & REWARDS VIEW ======================== */
  CQ.renderAchievementsView = function (state) {
    const overall = CQ.computeRankings(state.students, 'overall', 'ALL');
    const me = overall.find((s) => s.id === state.activeStudentId) || overall[0];
    const ctx = {
      overallRank: me.rank,
      isTop3Percent: me.isTop3Percent,
      rankDelta: me.rankDelta
    };

    const evaluated = CQ.ACHIEVEMENTS.map((a) => Object.assign({}, a, { unlocked: a.check(me, ctx) }));
    const unlockedCount = evaluated.filter((a) => a.unlocked).length;

    return `
      <div class="view-achievements">
        <header class="page-head-row">
          <div>
            <span class="eyebrow-pill">Honors, Badges &amp; Special Recognition</span>
            <h1 class="page-title">Achievements &amp; Unlocked Rewards</h1>
            <p class="page-subtitle">Celebrate milestones in mastery, accuracy, streaks, weekly improvement, and Top 3% distinction.</p>
          </div>
          <div class="achievement-summary-pill">
            <strong>${unlockedCount} / ${evaluated.length}</strong> Unlocked
          </div>
        </header>

        <section class="special-awards-showcase">
          <div class="award-banner ${me.rank === 1 ? 'is-unlocked' : ''}">
            ${CQ.Icons.trophy('gold', 46)}
            <div>
              <span class="grade-pill grade-pill--10">Grade 10 · 1st Place</span>
              <h3>Gold Trophy Champion Award</h3>
              <p>${me.rank === 1 ? 'UNLOCKED! You currently hold the #1 spot on CodeQuest.' : `Reach Rank #1 to unlock Grade 10 & Gold Trophy status.`}</p>
            </div>
          </div>

          <div class="award-banner ${me.rank <= 5 ? 'is-unlocked' : ''}">
            ${CQ.Icons.specialBadge(4, 44)}
            <div>
              <span class="grade-pill grade-pill--9">Grade 9 · Top 2–5</span>
              <h3>Top 5 Honor Roll Recognition</h3>
              <p>${me.rank <= 5 ? 'UNLOCKED! Your Top 5 standing secures Grade 9 Honors.' : `Break into Top 5 to earn Silver/Bronze Trophies or Elite 4th–5th Badges + Grade 9.`}</p>
            </div>
          </div>

          <div class="award-banner award-banner--vanguard ${me.isTop3Percent ? 'is-unlocked' : ''}">
            ${CQ.Icons.vanguardDiamond(42)}
            <div>
              <span class="vanguard-inline">Top 3% Distinction</span>
              <h3>CodeQuest Vanguard Bonus Award</h3>
              <p>${me.isTop3Percent ? 'UNLOCKED! You are in the Top 3% of all students (+250 Bonus XP & Vanguard Aura).' : `Finish inside Ranks #1–#${me.top3PercentCutoff} (Top 3% of ${overall.length} students) for the Vanguard Award.`}</p>
            </div>
          </div>
        </section>

        <section class="achievements-grid">
          ${evaluated.map((ach) => `
            <article class="panel-card ach-card ${ach.unlocked ? 'is-unlocked' : 'is-locked'}">
              <div class="ach-card__top">
                <span class="ach-icon">${CQ.Icons.ui(ach.icon, 24)}</span>
                <span class="rarity-pill rarity--${ach.rarity.toLowerCase()}">${escapeHtml(ach.rarity)}</span>
              </div>
              <h3>${escapeHtml(ach.name)}</h3>
              <p class="muted">${escapeHtml(ach.desc)}</p>
              <div class="ach-card__foot">
                <span class="xp-mini">+${ach.xpReward} XP Value</span>
                <span class="ach-status">${ach.unlocked ? '✓ Unlocked' : 'In Progress'}</span>
              </div>
            </article>
          `).join('')}
        </section>
      </div>
    `;
  };
})(window);
