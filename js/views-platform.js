/**
 * CodeQuest — 3-Second Clarity Dashboard, Unified Learn & Code Path, and Profile & Badges Views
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

  /* ======================== 1. DASHBOARD (3-SECOND CLARITY) ======================== */
  CQ.renderDashboardView = function (state) {
    const overall = CQ.computeRankings(state.students, 'overall', 'ALL');
    const insights = CQ.getPersonalInsights(overall, state.activeStudentId, 'overall');
    const me = insights.me;
    const myIdx = overall.findIndex((s) => s.id === me.id);
    const streakInfo = CQ.getStreakMultiplier(me.streak);

    // Determine next recommended action (next uncompleted lesson, else next unsolved exercise)
    const nextLesson = CQ.LESSONS.find((l) => !state.completedLessons.includes(l.id));
    const nextExercise = CQ.EXERCISES.find((e) => !state.solvedExercises[e.id]);
    const lessonPct = Math.round((me.lessonsCompleted / (me.totalLessons || 24)) * 100);

    let heroAction;
    if (nextLesson) {
      heroAction = {
        eyebrow: `Next Lesson · ${nextLesson.module}`,
        title: nextLesson.title,
        desc: nextLesson.summary,
        xp: `+${nextLesson.xp} XP`,
        difficulty: nextLesson.difficulty,
        ctaText: 'Continue Lesson',
        ctaAttr: `data-open-lesson="${nextLesson.id}"`
      };
    } else if (nextExercise) {
      heroAction = {
        eyebrow: `Next Coding Challenge · ${nextExercise.topic}`,
        title: nextExercise.title,
        desc: nextExercise.prompt,
        xp: `+${nextExercise.baseXp} XP`,
        difficulty: nextExercise.difficulty,
        ctaText: 'Continue Challenge',
        ctaAttr: `data-open-learn-tab="challenges"`
      };
    } else {
      heroAction = {
        eyebrow: 'Practical Build',
        title: 'Build a Responsive Student Rank Card',
        desc: 'Put your HTML5 & CSS3 mastery to the test in the live project workbench.',
        xp: '+220 XP',
        difficulty: 'Hard',
        ctaText: 'Open Workbench',
        ctaAttr: `data-open-learn-tab="projects"`
      };
    }

    // Exactly 3 students around the user: 1 above, user, 1 below (handles #1 and last gracefully)
    let sliceStart = Math.max(0, myIdx - 1);
    if (sliceStart + 3 > overall.length) {
      sliceStart = Math.max(0, overall.length - 3);
    }
    const nearbyThree = overall.slice(sliceStart, sliceStart + 3);

    return `
      <div class="view-dashboard">
        <!-- SECTION 1: Hero Action Card ("Continue Learning") -->
        <section class="hero-action-card" aria-label="Continue Learning">
          <div class="hero-action-card__main">
            <div class="hero-action-card__top">
              <span class="eyebrow-pill">${escapeHtml(heroAction.eyebrow)}</span>
              <span class="diff-pill diff-pill--${heroAction.difficulty.toLowerCase()}">${escapeHtml(heroAction.difficulty)}</span>
              <span class="xp-amber-pill tabular">${CQ.Icons.ui('bolt', 12)} ${heroAction.xp}</span>
            </div>
            <h1 class="hero-action-card__title">${escapeHtml(heroAction.title)}</h1>
            <p class="hero-action-card__desc">${escapeHtml(heroAction.desc)}</p>

            <div class="hero-action-card__progress">
              <div class="hero-action-card__progress-meta tabular">
                <span>HTML5 &amp; CSS3 Path Progress</span>
                <strong>${me.lessonsCompleted} / ${me.totalLessons} lessons (${lessonPct}%)</strong>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${lessonPct}%"></div>
              </div>
            </div>
          </div>

          <div class="hero-action-card__cta">
            <button class="btn btn--primary btn--lg" ${heroAction.ctaAttr}>
              ${CQ.Icons.ui('play', 15)} ${heroAction.ctaText}
            </button>
            <button class="btn btn--subtle btn--sm" data-open-learn-tab="challenges">
              or solve a quick challenge
            </button>
          </div>
        </section>

        <!-- SECTION 2: Compact Personal Status Strip (Exactly 4 Key Metrics) -->
        <section class="status-strip" aria-label="Personal Status">
          <div class="status-strip__cell">
            <span class="status-strip__label">Current Rank</span>
            <div class="status-strip__val tabular">
              <strong>#${me.rank}</strong>
              ${me.rankDelta > 0
                ? `<span class="delta delta--up">${CQ.Icons.ui('arrowUp', 12)}+${me.rankDelta}</span>`
                : me.rankDelta < 0
                  ? `<span class="delta delta--down">${CQ.Icons.ui('arrowDown', 12)}${Math.abs(me.rankDelta)}</span>`
                  : `<span class="muted-xs">Class ${escapeHtml(me.classId)}</span>`}
            </div>
          </div>

          <div class="status-strip__cell">
            <span class="status-strip__label">Current Grade</span>
            <div class="status-strip__val tabular">
              <strong>Grade ${me.grade}</strong>
              <span class="grade-dot grade-dot--${me.grade}">${me.isTop3Percent ? 'Top 3%' : me.rank <= 5 ? 'Top 5' : 'Mastery'}</span>
            </div>
          </div>

          <div class="status-strip__cell">
            <span class="status-strip__label">Active Streak</span>
            <div class="status-strip__val tabular">
              <span class="streak-accent">${CQ.Icons.ui('flame', 17)}</span>
              <strong>${me.streak} days</strong>
              <span class="muted-xs">${streakInfo.mult > 1 ? `+${Math.round((streakInfo.mult - 1) * 100)}% XP` : 'Keep going'}</span>
            </div>
          </div>

          <div class="status-strip__cell">
            <span class="status-strip__label">${insights.above ? `To Pass #${insights.above.rank}` : 'Leaderboard Lead'}</span>
            <div class="status-strip__val tabular">
              ${insights.above
                ? `<strong>${insights.xpToNextRank.toLocaleString()} XP</strong><span class="muted-xs">behind ${escapeHtml(insights.above.username)}</span>`
                : `<strong>#1 Overall</strong><span class="delta delta--up">Grade 10</span>`}
            </div>
          </div>
        </section>

        <!-- SECTION 3: Today's Quick Quests & Mini-Leaderboard (Side-by-Side) -->
        <section class="dashboard-pair" aria-label="Daily Quests and Nearby Standings">
          <div class="panel-card">
            <div class="panel-card__head">
              <h2>${CQ.Icons.ui('calendar', 16)} Today's Quick Quests</h2>
              <span class="muted-xs">Daily XP bonus</span>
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
                        <span class="xp-amber-pill tabular">+${task.xp} XP</span>
                      </div>
                      <div class="mini-track"><div class="mini-fill ${ready ? 'mini-fill--emerald' : ''}" style="width:${pct}%"></div></div>
                    </div>
                    <div class="daily-task-item__action">
                      ${prog.claimed
                        ? `<span class="claimed-tag">${CQ.Icons.ui('check', 14)} Done</span>`
                        : ready
                          ? `<button class="btn btn--sm btn--emerald" data-claim-task="${task.id}">Claim</button>`
                          : `<button class="btn btn--sm btn--subtle tabular" data-open-learn-tab="${task.targetType === 'lesson' ? 'path' : 'challenges'}">${prog.count}/${task.targetCount} ${CQ.Icons.ui('arrowRight', 12)}</button>`}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-card__head">
              <h2>${CQ.Icons.ui('trophy', 16)} Right Around You</h2>
              <button class="link-btn" data-nav="leaderboard">View Full Leaderboard ${CQ.Icons.ui('arrowRight', 13)}</button>
            </div>

            <div class="nearby-list">
              ${nearbyThree.map((stu) => {
                const isMe = stu.id === me.id;
                const diffFromMe = stu.totalXp - me.totalXp;
                return `
                  <div class="nearby-row ${isMe ? 'is-me' : ''}">
                    <span class="nearby-row__rank tabular">${CQ.Icons.rankIndicator(stu.rank, 18)} ${stu.rank <= 5 ? `#${stu.rank}` : ''}</span>
                    ${CQ.Icons.avatar(stu, 34)}
                    <div class="nearby-row__info">
                      <div class="nearby-row__name">
                        <strong>${escapeHtml(stu.username)}</strong>
                        ${isMe ? '<span class="you-pill">YOU</span>' : ''}
                      </div>
                      <span class="muted-xs tabular">Grade ${stu.grade} · ${stu.accuracy}% acc</span>
                    </div>
                    <div class="nearby-row__right tabular">
                      <strong>${stu.totalXp.toLocaleString()} XP</strong>
                      <span class="nearby-gap ${isMe ? 'is-self' : diffFromMe > 0 ? 'is-ahead' : 'is-behind'}">
                        ${isMe ? 'Your spot' : diffFromMe > 0 ? `+${diffFromMe} ahead` : `${Math.abs(diffFromMe)} behind`}
                      </span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </section>
      </div>
    `;
  };

  /* ======================== 2. LEARN & CODE (UNIFIED PATH) ======================== */
  CQ.renderLearnView = function (state, uiState) {
    const tab = uiState.learnTab || 'path';
    const selectedLessonId = uiState.activeLessonId || CQ.LESSONS[2].id;
    const activeLesson = CQ.LESSONS.find((l) => l.id === selectedLessonId) || CQ.LESSONS[0];
    const isLessonDone = state.completedLessons.includes(activeLesson.id);

    const diffFilter = uiState.exerciseDiff || 'ALL';
    const filteredExercises = diffFilter === 'ALL'
      ? CQ.EXERCISES
      : CQ.EXERCISES.filter((e) => e.difficulty.toLowerCase() === diffFilter.toLowerCase());

    const activeProjectId = uiState.activeProjectId || CQ.PROJECTS[0].id;
    const project = CQ.PROJECTS.find((p) => p.id === activeProjectId) || CQ.PROJECTS[0];
    const draftCode = (uiState.projectDrafts && uiState.projectDrafts[project.id]) || project.starterCode;
    const projDone = state.completedProjects.includes(project.id);
    const projFeedback = uiState.projectFeedback && uiState.projectFeedback[project.id];

    const completedLessonCount = state.completedLessons.length;
    const solvedExCount = Object.keys(state.solvedExercises || {}).length;

    return `
      <div class="view-learn">
        <header class="section-topbar">
          <div>
            <h1 class="page-title">Learn &amp; Code</h1>
            <p class="page-subtitle">Follow the HTML &amp; CSS skill path, conquer coding challenges, and ship practical mini-projects.</p>
          </div>
          <div class="segmented-tabs" role="tablist" aria-label="Learn & Code Sections">
            <button class="seg-tab ${tab === 'path' ? 'is-active' : ''}" data-learn-tab="path">
              ${CQ.Icons.ui('layers', 14)} Course Path <span class="tab-count tabular">${completedLessonCount}/${CQ.LESSONS.length}</span>
            </button>
            <button class="seg-tab ${tab === 'challenges' ? 'is-active' : ''}" data-learn-tab="challenges">
              ${CQ.Icons.ui('code', 14)} Challenges <span class="tab-count tabular">${solvedExCount}/${CQ.EXERCISES.length}</span>
            </button>
            <button class="seg-tab ${tab === 'projects' ? 'is-active' : ''}" data-learn-tab="projects">
              ${CQ.Icons.ui('rocket', 14)} Mini-Projects <span class="tab-count tabular">${state.completedProjects.length}/${CQ.PROJECTS.length}</span>
            </button>
          </div>
        </header>

        ${tab === 'path' ? `
          <div class="skill-path-layout">
            <aside class="skill-tree" aria-label="HTML and CSS Skill Path">
              ${CQ.LESSONS.map((lesson, idx) => {
                const done = state.completedLessons.includes(lesson.id);
                const pairedEx = CQ.EXERCISES[idx];
                const exSolved = pairedEx && Boolean(state.solvedExercises[pairedEx.id]);
                const active = lesson.id === activeLesson.id;
                return `
                  <div class="skill-node ${active ? 'is-active' : ''} ${done ? 'is-done' : ''}">
                    <div class="skill-node__rail">
                      <span class="skill-node__dot tabular">${done ? CQ.Icons.ui('check', 12) : idx + 1}</span>
                      ${idx < CQ.LESSONS.length - 1 ? '<span class="skill-node__line"></span>' : ''}
                    </div>
                    <button class="skill-node__card" data-select-lesson="${lesson.id}">
                      <div class="skill-node__meta">
                        <span class="diff-pill diff-pill--${lesson.difficulty.toLowerCase()}">${escapeHtml(lesson.difficulty)}</span>
                        <span class="muted-xs">${escapeHtml(lesson.module)} · ${escapeHtml(lesson.duration)}</span>
                        <span class="xp-amber-pill tabular">${done ? 'Done' : `+${lesson.xp} XP`}</span>
                      </div>
                      <strong class="skill-node__title">${escapeHtml(lesson.title)}</strong>
                      ${pairedEx ? `
                        <div class="skill-node__paired">
                          <span>Paired Challenge: ${escapeHtml(pairedEx.title)}</span>
                          <span class="${exSolved ? 'chk-pass' : 'muted-xs'} tabular">${exSolved ? 'Solved' : `+${pairedEx.baseXp} XP`}</span>
                        </div>
                      ` : ''}
                    </button>
                  </div>
                `;
              }).join('')}
            </aside>

            <article class="panel-card lesson-reader">
              <div class="lesson-reader__meta">
                <span class="diff-pill diff-pill--${activeLesson.difficulty.toLowerCase()}">${escapeHtml(activeLesson.difficulty)}</span>
                <span class="muted-xs">${escapeHtml(activeLesson.module)} · ${escapeHtml(activeLesson.duration)}</span>
                <span class="xp-amber-pill tabular">+${activeLesson.xp} XP</span>
              </div>
              <h2>${escapeHtml(activeLesson.title)}</h2>
              <p class="lesson-summary">${escapeHtml(activeLesson.summary)}</p>

              <div class="code-block">
                <div class="code-block__head"><span>HTML / CSS Pattern</span><span class="code-lang-tag">CSS3 / HTML5</span></div>
                <pre><code>${escapeHtml(activeLesson.snippet)}</code></pre>
              </div>

              <h4 class="subheading">Key Takeaways</h4>
              <ul class="takeaway-list">
                ${activeLesson.keyTakeaways.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
              </ul>

              <div class="lesson-reader__footer">
                ${isLessonDone
                  ? `<span class="claimed-tag">${CQ.Icons.ui('checkCircle', 15)} Lesson Completed — XP Credited</span>
                     <button class="btn btn--primary" data-learn-tab="challenges">Solve Paired Challenge ${CQ.Icons.ui('arrowRight', 14)}</button>`
                  : `<button class="btn btn--primary" data-complete-lesson="${activeLesson.id}">
                       ${CQ.Icons.ui('check', 15)} Complete Lesson (+${activeLesson.xp} XP)
                     </button>
                     <button class="btn btn--subtle" data-learn-tab="challenges">Skip to Challenges</button>`}
              </div>
            </article>
          </div>
        ` : ''}

        ${tab === 'challenges' ? `
          <div class="challenges-toolbar">
            <div class="fair-play-banner">
              <span class="fair-play-banner__icon">${CQ.Icons.ui('shield', 16)}</span>
              <div>
                <strong>Accuracy Counts:</strong> Harder challenges earn more XP + First-Try Bonus. Wrong guesses earn <strong>0 XP</strong> and trigger an 8s hint cooldown after 2 misses.
              </div>
            </div>
            <div class="diff-filter-pills" role="group" aria-label="Filter challenges by difficulty">
              ${['ALL', 'Easy', 'Medium', 'Hard'].map((d) => `
                <button class="filter-pill ${diffFilter === d ? 'is-active' : ''}" data-ex-diff="${d}">
                  ${d === 'ALL' ? 'All Levels' : d}
                </button>
              `).join('')}
            </div>
          </div>

          <section class="exercises-grid">
            ${filteredExercises.map((ex) => {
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
                    <span class="xp-amber-pill tabular">
                      ${solved ? `${CQ.Icons.ui('check', 12)} Mastered` : `+${ex.baseXp} XP (+${ex.firstTryBonus})`}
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
                        <span class="option-key tabular">${opt.id.toUpperCase()}</span>
                        <code>${escapeHtml(opt.label)}</code>
                      </button>
                    `).join('')}
                  </div>

                  ${cooldownSec > 0 ? `
                    <div class="ex-feedback ex-feedback--cooldown">
                      <div class="ex-feedback__title">${CQ.Icons.ui('lock', 14)} <strong class="tabular">Reflection Cooldown (${cooldownSec}s)</strong></div>
                      <p>Review the hint below instead of guessing.</p>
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
        ` : ''}

        ${tab === 'projects' ? `
          <section class="panel-card project-workbench">
            <div class="panel-card__head">
              <div>
                <div class="eyebrow-row" style="margin-bottom:6px;">
                  <span class="diff-pill diff-pill--project">Practical Coding Project</span>
                  <span class="xp-amber-pill tabular">+${project.xp} XP</span>
                </div>
                <h2>${escapeHtml(project.title)}</h2>
                <p class="muted">${escapeHtml(project.brief)}</p>
              </div>
              <div class="project-switcher">
                ${CQ.PROJECTS.map((p, i) => `
                  <button class="filter-pill ${p.id === project.id ? 'is-active' : ''}" data-select-project="${p.id}">
                    Project ${i + 1}${state.completedProjects.includes(p.id) ? ` ${CQ.Icons.ui('check', 12)}` : ''}
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="workbench-grid">
              <div class="workbench-editor">
                <label for="project-code-input" class="muted-xs">HTML &amp; CSS Editor</label>
                <textarea id="project-code-input" data-project-id="${project.id}" spellcheck="false" rows="14">${escapeHtml(draftCode)}</textarea>
                <div class="workbench-actions">
                  <button class="btn btn--primary" id="btn-verify-project" data-project-id="${project.id}">
                    ${CQ.Icons.ui('code', 15)} ${projDone ? 'Re-Verify (Practice Mode)' : `Run Checks & Claim +${project.xp} XP`}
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
                      const icon = res ? (res.passed ? CQ.Icons.ui('checkCircle', 14) : CQ.Icons.ui('xCircle', 14)) : CQ.Icons.ui('circle', 13);
                      return `<li class="${cls}">${icon} <span>${escapeHtml(chk.label)}</span></li>`;
                    }).join('')}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        ` : ''}
      </div>
    `;
  };

  /* ======================== 3. PROFILE & BADGES VIEW ======================== */
  CQ.renderProfileView = function (state) {
    const overall = CQ.computeRankings(state.students, 'overall', 'ALL');
    const me = overall.find((s) => s.id === state.activeStudentId) || overall[0];
    const ctx = {
      overallRank: me.rank,
      isTop3Percent: me.isTop3Percent,
      rankDelta: me.rankDelta
    };

    const evaluated = CQ.ACHIEVEMENTS.map((a) => Object.assign({}, a, { unlocked: a.check(me, ctx) }));
    const unlockedCount = evaluated.filter((a) => a.unlocked).length;
    const weeklyDiffSign = me.weeklyDelta >= 0 ? '+' : '';

    return `
      <div class="view-profile">
        <section class="esports-profile-card">
          <div class="esports-profile-card__left">
            ${CQ.Icons.avatar(me, 64)}
            <div>
              <div class="rank-tag-row">
                <span class="rank-esports-tag tabular">RANK #${me.rank} · GRADE ${me.grade}</span>
                ${me.isTop3Percent ? `<span class="vanguard-inline">${CQ.Icons.vanguardDiamond(12)} TOP 3% VANGUARD</span>` : ''}
                <span class="class-chip">Class ${escapeHtml(me.classId)}</span>
              </div>
              <h1 class="page-title" style="margin-top:4px;">${escapeHtml(me.username)}</h1>
              <p class="muted tabular">Lv. ${me.level} ${escapeHtml(me.levelTitle)} · ${me.totalXp.toLocaleString()} Total XP · ${me.accuracy}% Accuracy · ${me.streak}-day streak</p>
            </div>
          </div>

          <div class="esports-profile-card__right">
            <div class="profile-mini-stat">
              <span class="muted-xs">Weekly Progress</span>
              <strong class="tabular">${me.weeklyXp} XP <em class="${me.weeklyDelta >= 0 ? 'pos' : 'neg'}">(${weeklyDiffSign}${me.weeklyDelta} vs last wk)</em></strong>
            </div>
            <div class="profile-mini-stat">
              <span class="muted-xs">Badges Unlocked</span>
              <strong class="tabular">${unlockedCount} / ${evaluated.length}</strong>
            </div>
            <div class="profile-mini-stat">
              <span class="muted-xs">Next Level (${me.levelProgressPct}%)</span>
              <div class="mini-track" style="margin-top:6px;"><div class="mini-fill" style="width:${me.levelProgressPct}%"></div></div>
            </div>
          </div>
        </section>

        <section class="special-awards-showcase">
          <div class="award-banner award-banner--gold ${me.rank === 1 ? 'is-unlocked' : ''}">
            <div class="award-banner__icon">${CQ.Icons.trophy('gold', 22)}</div>
            <div>
              <span class="grade-pill grade-pill--10 tabular">GRADE 10 · 1ST PLACE</span>
              <h3>Gold Trophy Champion</h3>
              <p>${me.rank === 1 ? 'Unlocked — you currently hold #1 overall.' : 'Reach Rank #1 to claim Grade 10 and the Gold Trophy.'}</p>
            </div>
          </div>

          <div class="award-banner award-banner--honor ${me.rank <= 5 ? 'is-unlocked' : ''}">
            <div class="award-banner__icon">${CQ.Icons.specialBadge(4, 22)}</div>
            <div>
              <span class="grade-pill grade-pill--9 tabular">GRADE 9 · TOP 2–5</span>
              <h3>Top 5 Honor Roll</h3>
              <p>${me.rank <= 5 ? 'Unlocked — your Top 5 rank secures Grade 9.' : 'Finish inside Ranks #2–#5 for Grade 9 & Honor Badges.'}</p>
            </div>
          </div>

          <div class="award-banner award-banner--vanguard ${me.isTop3Percent ? 'is-unlocked' : ''}">
            <div class="award-banner__icon">${CQ.Icons.vanguardDiamond(20)}</div>
            <div>
              <span class="vanguard-inline">TOP 3% VANGUARD</span>
              <h3>Bonus Recognition Award</h3>
              <p class="tabular">${me.isTop3Percent ? 'Unlocked — +250 Bonus XP & Vanguard Distinction.' : `Cross the Top 3% line (Ranks #1–#${me.top3PercentCutoff} of ${overall.length}).`}</p>
            </div>
          </div>
        </section>

        <section class="achievements-grid">
          ${evaluated.map((ach) => `
            <article class="panel-card ach-card ${ach.unlocked ? 'is-unlocked' : 'is-locked'}">
              <div class="ach-card__top">
                <span class="ach-icon">${CQ.Icons.ui(ach.icon, 18)}</span>
                <span class="rarity-pill rarity--${ach.rarity.toLowerCase()}">${escapeHtml(ach.rarity)}</span>
              </div>
              <h3>${escapeHtml(ach.name)}</h3>
              <p class="muted">${escapeHtml(ach.desc)}</p>
              <div class="ach-card__foot tabular">
                <span class="xp-amber-pill">+${ach.xpReward} XP</span>
                <span class="ach-status">${ach.unlocked ? `${CQ.Icons.ui('check', 13)} Unlocked` : 'Locked'}</span>
              </div>
            </article>
          `).join('')}
        </section>

        <section class="panel-card" style="margin-top:16px;">
          <div class="panel-card__head">
            <h3>${CQ.Icons.ui('bolt', 16)} Recent XP Activity</h3>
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
                ${item.xp > 0 ? `<span class="xp-gain-pill tabular">+${item.xp} XP</span>` : ''}
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;
  };
})(window);
