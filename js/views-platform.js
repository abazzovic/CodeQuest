/**
 * CodeQuest — Interactive Dashboard, Live Split-Screen Learn & Code Sandbox, and Profile & Badges Views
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

  /**
   * Reusable Live HTML/CSS Split-Screen Editor + Target Preview Toggle + Live Goal Checklist
   */
  function renderSplitSandbox(config) {
    const {
      sandboxKey,
      code,
      checks,
      previewMode,
      isCompleted,
      actionBtnId,
      actionDataAttr,
      actionLabel,
      title
    } = config;

    const lines = String(code || '').split('\n');
    const lineNums = lines.map((_, i) => `<span>${i + 1}</span>`).join('');
    const evaluated = checks.map((chk) => ({
      id: chk.id,
      label: chk.label,
      passed: Boolean(chk.test(code))
    }));
    const passedCount = evaluated.filter((c) => c.passed).length;

    return `
      <div class="split-sandbox" data-sandbox-key="${escapeHtml(sandboxKey)}">
        <div class="split-sandbox__bar">
          <div class="split-sandbox__bar-left">
            <span class="sandbox-label">${CQ.Icons.ui('code', 14)} ${escapeHtml(title || 'Live HTML / CSS Sandbox')}</span>
            <span class="sandbox-hint">Tab indents · Live auto-preview</span>
          </div>
          <div class="split-sandbox__bar-right">
            <div class="preview-toggle" role="group" aria-label="Preview Mode">
              <button class="preview-toggle__btn ${previewMode !== 'target' ? 'is-active' : ''}" data-preview-mode="live" data-sandbox-key="${escapeHtml(sandboxKey)}">
                Live Output
              </button>
              <button class="preview-toggle__btn ${previewMode === 'target' ? 'is-active' : ''}" data-preview-mode="target" data-sandbox-key="${escapeHtml(sandboxKey)}">
                ${CQ.Icons.ui('eye', 12)} Target Preview
              </button>
            </div>
            <button class="btn btn--xs btn--subtle" data-reset-sandbox="${escapeHtml(sandboxKey)}" title="Reset starter code">
              ${CQ.Icons.ui('refresh', 12)} Reset
            </button>
          </div>
        </div>

        <div class="split-sandbox__panes">
          <!-- Left Pane: Line-Numbered Syntax-Highlighted Editor -->
          <div class="code-editor-wrap">
            <div class="code-gutter tabular" id="gutter-${escapeHtml(sandboxKey)}" aria-hidden="true">${lineNums}</div>
            <div class="code-stage">
              <pre class="code-highlight" id="hl-${escapeHtml(sandboxKey)}" aria-hidden="true"><code>${CQ.highlightCode(code)}</code></pre>
              <textarea
                class="code-textarea"
                id="editor-${escapeHtml(sandboxKey)}"
                data-sandbox-editor="${escapeHtml(sandboxKey)}"
                spellcheck="false"
                autocomplete="off"
                autocorrect="off"
                autocapitalize="off"
                aria-label="HTML and CSS code editor"
              >${escapeHtml(code)}</textarea>
            </div>
          </div>

          <!-- Right Pane: Live / Target Browser Preview + Live Goal Checklist -->
          <div class="preview-pane">
            <div class="preview-frame-wrap">
              <div class="preview-frame-chrome">
                <span class="chrome-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="preview-mode-tag" id="mode-tag-${escapeHtml(sandboxKey)}">
                  ${previewMode === 'target' ? 'Target Design Reference' : 'Live Browser Preview'}
                </span>
              </div>
              <iframe
                class="sandbox-iframe"
                id="iframe-${escapeHtml(sandboxKey)}"
                sandbox=""
                title="${escapeHtml(title || 'Live Preview')}"
              ></iframe>
            </div>

            <div class="goal-checklist" id="checks-${escapeHtml(sandboxKey)}">
              <div class="goal-checklist__head">
                <strong>Goal Checklist</strong>
                <span class="goal-count tabular ${passedCount === checks.length ? 'is-all-done' : ''}" id="check-count-${escapeHtml(sandboxKey)}">
                  ${passedCount}/${checks.length} passed
                </span>
              </div>
              <ul>
                ${evaluated.map((chk) => `
                  <li class="${chk.passed ? 'chk-pass' : ''}" data-check-item="${escapeHtml(chk.id)}">
                    <span class="chk-icon">${chk.passed ? CQ.Icons.ui('checkCircle', 14) : CQ.Icons.ui('circle', 13)}</span>
                    <span>${escapeHtml(chk.label)}</span>
                  </li>
                `).join('')}
              </ul>
            </div>
          </div>
        </div>

        <div class="split-sandbox__footer">
          ${isCompleted
            ? `<span class="claimed-tag">${CQ.Icons.ui('checkCircle', 15)} Completed — XP Credited (Practice Mode)</span>`
            : `<span class="muted-xs">Pass all checks or mark ready to claim your XP reward.</span>`}
          <button class="btn btn--primary" ${actionBtnId ? `id="${actionBtnId}"` : ''} ${actionDataAttr}>
            ${CQ.Icons.ui('check', 15)} ${escapeHtml(actionLabel)}
          </button>
        </div>
      </div>
    `;
  }

  /* ======================== 1. DASHBOARD (3-SECOND CLARITY) ======================== */
  CQ.renderDashboardView = function (state) {
    const overall = CQ.computeRankings(state.students, 'overall', 'ALL');
    const insights = CQ.getPersonalInsights(overall, state.activeStudentId, 'overall');
    const me = insights.me;
    const myIdx = overall.findIndex((s) => s.id === me.id);
    const streakInfo = CQ.getStreakMultiplier(me.streak);

    // Custom Rival Target (if chosen via Leaderboard Quick-Inspect)
    const customRival = state.rivalStudentId
      ? overall.find((s) => s.id === state.rivalStudentId && s.id !== me.id)
      : null;
    const targetRival = customRival || insights.above;
    const rivalXpGap = targetRival ? Math.max(1, targetRival.totalXp - me.totalXp + 1) : 0;

    // Next recommended HTML/CSS action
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
        desc: 'Put your HTML5 & CSS3 mastery to the test in the live split-screen sandbox.',
        xp: '+220 XP',
        difficulty: 'Hard',
        ctaText: 'Open Sandbox',
        ctaAttr: `data-open-learn-tab="projects"`
      };
    }

    // Exactly 3 students around user: 1 above, user, 1 below
    let sliceStart = Math.max(0, myIdx - 1);
    if (sliceStart + 3 > overall.length) {
      sliceStart = Math.max(0, overall.length - 3);
    }
    const nearbyThree = overall.slice(sliceStart, sliceStart + 3);

    return `
      <div class="view-dashboard">
        <!-- SECTION 1: Hero Action Card ("Continue Learning") -->
        <section class="hero-action-card interactive-card" aria-label="Continue Learning">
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

        <!-- SECTION 2: Compact Personal Status Strip (4 Key Metrics) -->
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
            <span class="status-strip__label">Official Grade</span>
            <div class="status-strip__val tabular">
              <strong>Grade ${me.officialGrade}</strong>
              <span class="grade-dot grade-dot--${me.officialGrade}">${me.isOfficialTop3Percent ? 'Top 3%' : me.officialRank <= 5 ? 'Top 5' : 'Mastery'}</span>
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

          <div class="status-strip__cell ${customRival ? 'status-strip__cell--rival' : ''}">
            <span class="status-strip__label">
              ${customRival ? `Active Rival (#${customRival.rank})` : targetRival ? `To Pass #${targetRival.rank}` : 'Leaderboard Lead'}
            </span>
            <div class="status-strip__val tabular">
              ${targetRival && targetRival.totalXp >= me.totalXp
                ? `<strong>${rivalXpGap.toLocaleString()} XP</strong><button class="inline-inspect-link" data-inspect-student="${targetRival.id}">vs ${escapeHtml(targetRival.username)}</button>`
                : `<strong>#1 Overall</strong><span class="delta delta--up">Grade 10</span>`}
            </div>
          </div>
        </section>

        <!-- SECTION 3: Today's Quick Quests & Mini-Leaderboard Preview -->
        <section class="dashboard-pair" aria-label="Daily Quests and Nearby Standings">
          <div class="panel-card">
            <div class="panel-card__head">
              <h2>${CQ.Icons.ui('calendar', 16)} Today's Quick Quests</h2>
              <span class="muted-xs">Click any quest to act</span>
            </div>

            <div class="daily-tasks-list">
              ${CQ.DAILY_TASKS.map((task) => {
                const prog = state.dailyTaskProgress[task.id] || { count: 0, claimed: false };
                const pct = Math.min(100, Math.round((prog.count / task.targetCount) * 100));
                const ready = prog.count >= task.targetCount && !prog.claimed;
                const actionAttr = prog.claimed
                  ? ''
                  : ready
                    ? `data-claim-task="${task.id}"`
                    : task.targetType === 'lesson'
                      ? `data-open-learn-tab="path"`
                      : task.targetType === 'hard'
                        ? `data-open-challenge-diff="Hard"`
                        : `data-open-learn-tab="challenges"`;
                return `
                  <div class="daily-task-item interactive-row ${prog.claimed ? 'is-claimed' : ''} ${ready ? 'is-ready' : ''}" ${actionAttr} role="button" tabindex="0">
                    <span class="quest-checkbox ${prog.claimed ? 'is-checked' : ready ? 'is-ready' : ''}" aria-hidden="true">
                      ${prog.claimed || ready ? CQ.Icons.ui('check', 12) : ''}
                    </span>
                    <div class="daily-task-item__info">
                      <div class="daily-task-item__top">
                        <strong class="quest-title">${escapeHtml(task.title)}</strong>
                        <span class="xp-amber-pill tabular">+${task.xp} XP</span>
                      </div>
                      <div class="mini-track"><div class="mini-fill ${ready || prog.claimed ? 'mini-fill--emerald' : ''}" style="width:${pct}%"></div></div>
                    </div>
                    <div class="daily-task-item__action">
                      ${prog.claimed
                        ? `<span class="claimed-tag">Claimed</span>`
                        : ready
                          ? `<span class="btn btn--sm btn--emerald">Claim</span>`
                          : `<span class="btn btn--sm btn--subtle tabular">${prog.count}/${task.targetCount} ${CQ.Icons.ui('arrowRight', 12)}</span>`}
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
                const isRival = state.rivalStudentId === stu.id;
                const diffFromMe = stu.totalXp - me.totalXp;
                return `
                  <div class="nearby-row interactive-row ${isMe ? 'is-me' : ''} ${isRival ? 'is-rival' : ''}" data-inspect-student="${stu.id}" role="button" tabindex="0" title="Click to compare stats">
                    <span class="nearby-row__rank tabular">${CQ.Icons.rankIndicator(stu.rank, 18)} ${stu.rank <= 5 ? `#${stu.rank}` : ''}</span>
                    ${CQ.Icons.avatar(stu, 34)}
                    <div class="nearby-row__info">
                      <div class="nearby-row__name">
                        <strong>${escapeHtml(stu.username)}</strong>
                        ${isMe ? '<span class="you-pill">YOU</span>' : ''}
                        ${isRival ? '<span class="rival-pill">RIVAL</span>' : ''}
                      </div>
                      <span class="muted-xs tabular">Grade ${stu.officialGrade} · ${stu.accuracy}% acc</span>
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

  /* ======================== 2. LEARN & CODE (LIVE SANDBOX + COMBO CHALLENGES) ======================== */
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
    const projDone = state.completedProjects.includes(project.id);

    const completedLessonCount = state.completedLessons.length;
    const solvedExCount = Object.keys(state.solvedExercises || {}).length;
    const combo = state.comboStreak || 0;

    // Sandbox keys & drafts
    const lessonKey = 'lesson:' + activeLesson.id;
    const lessonCode = (uiState.sandboxDrafts && uiState.sandboxDrafts[lessonKey] !== undefined)
      ? uiState.sandboxDrafts[lessonKey]
      : activeLesson.sandbox.starterCode;
    const lessonPreviewMode = (uiState.sandboxPreviewMode && uiState.sandboxPreviewMode[lessonKey]) || 'live';

    const projKey = 'project:' + project.id;
    const projCode = (uiState.sandboxDrafts && uiState.sandboxDrafts[projKey] !== undefined)
      ? uiState.sandboxDrafts[projKey]
      : project.starterCode;
    const projPreviewMode = (uiState.sandboxPreviewMode && uiState.sandboxPreviewMode[projKey]) || 'live';

    // Active focused challenge for keyboard shortcuts (1-4 / A-D / Enter)
    const focusedExId = (uiState.focusedExerciseId && filteredExercises.some((e) => e.id === uiState.focusedExerciseId))
      ? uiState.focusedExerciseId
      : (filteredExercises.find((e) => !state.solvedExercises[e.id]) || filteredExercises[0] || {}).id;

    return `
      <div class="view-learn">
        <header class="section-topbar">
          <div>
            <h1 class="page-title">Learn &amp; Code</h1>
            <p class="page-subtitle">Code live in split-screen HTML/CSS sandboxes, build first-try streaks, and ship projects.</p>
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
                        <span class="muted-xs">${escapeHtml(lesson.module)}</span>
                        <span class="xp-amber-pill tabular">${done ? 'Done' : `+${lesson.xp} XP`}</span>
                      </div>
                      <strong class="skill-node__title">${escapeHtml(lesson.title)}</strong>
                      ${pairedEx ? `
                        <div class="skill-node__paired">
                          <span>Challenge: ${escapeHtml(pairedEx.title)}</span>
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

              <ul class="takeaway-list takeaway-list--compact">
                ${activeLesson.keyTakeaways.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
              </ul>

              ${renderSplitSandbox({
                sandboxKey: lessonKey,
                code: lessonCode,
                checks: activeLesson.sandbox.checks,
                previewMode: lessonPreviewMode,
                isCompleted: isLessonDone,
                actionBtnId: '',
                actionDataAttr: `data-complete-lesson="${activeLesson.id}"`,
                actionLabel: isLessonDone ? 'Practice Paired Challenge' : `Complete Lesson (+${activeLesson.xp} XP)`,
                title: `Try It Live · ${activeLesson.module}`
              })}
            </article>
          </div>
        ` : ''}

        ${tab === 'challenges' ? `
          <div class="challenges-toolbar">
            <div class="fair-play-banner">
              <span class="fair-play-banner__icon">${CQ.Icons.ui('shield', 16)}</span>
              <div>
                <strong>Anti-Spam Protected:</strong> 1st-try answers build your Combo Streak. Wrong guesses earn <strong>0 XP</strong> &amp; trigger an 8s hint cooldown after 2 misses.
              </div>
            </div>

            <div class="challenges-right-tools">
              <div class="combo-pill ${combo >= 2 ? 'is-hot' : ''}" id="combo-streak-pill" title="Consecutive first-try correct answers">
                ${CQ.Icons.ui('flame', 14)}
                <span class="tabular">${combo > 0 ? `${combo}x First-Try Streak` : '0x Streak'}</span>
              </div>
              <div class="diff-filter-pills" role="group" aria-label="Filter challenges by difficulty">
                ${['ALL', 'Easy', 'Medium', 'Hard'].map((d) => `
                  <button class="filter-pill ${diffFilter === d ? 'is-active' : ''}" data-ex-diff="${d}">
                    ${d === 'ALL' ? 'All' : d}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="kbd-hint-bar">
            ${CQ.Icons.ui('keyboard', 14)}
            <span>Shortcuts: Press <kbd>A</kbd>–<kbd>D</kbd> or <kbd>1</kbd>–<kbd>4</kbd> to choose an option on the highlighted challenge, <kbd>Enter</kbd> to submit, <kbd>↑</kbd>/<kbd>↓</kbd> to switch challenges.</span>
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
              const isFocused = ex.id === focusedExId;
              const stagedOpt = uiState.stagedOptions && uiState.stagedOptions[ex.id];

              return `
                <article class="panel-card exercise-card interactive-card ${solved ? 'is-solved' : ''} ${isFocused ? 'is-kbd-focused' : ''}" data-focus-ex="${ex.id}">
                  <div class="exercise-card__head">
                    <div class="exercise-card__badges">
                      <span class="diff-pill diff-pill--${ex.difficulty.toLowerCase()}">${escapeHtml(ex.difficulty)}</span>
                      <span class="muted-xs">${escapeHtml(ex.topic)}</span>
                      ${isFocused ? '<span class="kbd-active-tag">Active</span>' : ''}
                    </div>
                    <span class="xp-amber-pill tabular">
                      ${solved ? `${CQ.Icons.ui('check', 12)} Mastered` : `+${ex.baseXp} XP (+${ex.firstTryBonus})`}
                    </span>
                  </div>

                  <h3>${escapeHtml(ex.title)}</h3>
                  <p class="exercise-prompt">${escapeHtml(ex.prompt)}</p>

                  <pre class="code-mini"><code>${CQ.highlightCode(ex.codeContext)}</code></pre>

                  <div class="options-list">
                    ${ex.options.map((opt, idx) => `
                      <button
                        class="option-btn ${solved && opt.id === ex.correctId ? 'is-correct' : ''} ${stagedOpt === opt.id ? 'is-staged' : ''}"
                        data-submit-ex="${ex.id}"
                        data-option-id="${opt.id}"
                        ${cooldownSec > 0 ? 'disabled' : ''}
                      >
                        <span class="option-key tabular">${opt.id.toUpperCase()}</span>
                        <code>${escapeHtml(opt.label)}</code>
                        <span class="option-num-hint tabular">${idx + 1}</span>
                      </button>
                    `).join('')}
                  </div>

                  ${cooldownSec > 0 ? `
                    <div class="ex-feedback ex-feedback--cooldown reveal-anim">
                      <div class="ex-feedback__title">${CQ.Icons.ui('lock', 14)} <strong class="tabular">Reflection Cooldown (${cooldownSec}s)</strong></div>
                      <p>Review the hint below instead of guessing.</p>
                      <div class="hint-line"><strong>Hint:</strong> ${escapeHtml(ex.hint)}</div>
                    </div>
                  ` : fb ? `
                    <div class="ex-feedback ex-feedback--${fb.kind} reveal-anim">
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
                <div class="eyebrow-row">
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

            ${renderSplitSandbox({
              sandboxKey: projKey,
              code: projCode,
              checks: project.checks,
              previewMode: projPreviewMode,
              isCompleted: projDone,
              actionBtnId: 'btn-verify-project',
              actionDataAttr: `data-project-id="${project.id}"`,
              actionLabel: projDone ? 'Re-Verify Project (Practice)' : `Ship Project & Claim +${project.xp} XP`,
              title: `Project Editor · ${project.title}`
            })}
          </section>
        ` : ''}
      </div>
    `;
  };

  /* ======================== 3. PROFILE & BADGES (7-DAY HEATMAP + INTERACTIVE BADGES) ======================== */
  CQ.renderProfileView = function (state, uiState) {
    const overall = CQ.computeRankings(state.students, 'overall', 'ALL');
    const me = overall.find((s) => s.id === state.activeStudentId) || overall[0];
    const ctx = {
      overallRank: me.rank,
      isTop3Percent: me.isTop3Percent,
      rankDelta: me.rankDelta
    };

    const evaluated = CQ.ACHIEVEMENTS.map((a) => Object.assign({}, a, {
      unlocked: a.check(me, ctx),
      prog: a.progress ? a.progress(me, ctx) : { pct: 0, label: '', req: a.desc }
    }));
    const unlockedCount = evaluated.filter((a) => a.unlocked).length;
    const weeklyDiffSign = me.weeklyDelta >= 0 ? '+' : '';
    const expandedBadgeId = uiState && uiState.expandedBadgeId;

    const activity7d = state.dailyActivity7d || [];
    const maxDayXp = Math.max(250, ...activity7d.map((d) => d.xp));
    const total7dXp = activity7d.reduce((sum, d) => sum + d.xp, 0);

    return `
      <div class="view-profile">
        <section class="esports-profile-card">
          <div class="esports-profile-card__left">
            ${CQ.Icons.avatar(me, 64)}
            <div>
              <div class="rank-tag-row">
                <span class="rank-esports-tag tabular">RANK #${me.rank} · GRADE ${me.officialGrade}</span>
                ${me.isOfficialTop3Percent ? `<span class="vanguard-inline">${CQ.Icons.vanguardDiamond(12)} TOP 3% VANGUARD</span>` : ''}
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

        <!-- 7-Day Activity Heatmap / Streak Visualizer -->
        <section class="panel-card heatmap-card" aria-label="7-Day Coding Activity Streak">
          <div class="panel-card__head">
            <h3>${CQ.Icons.ui('flame', 16)} 7-Day Activity Heatmap &amp; Streak</h3>
            <div class="heatmap-summary tabular">
              <span><strong>${me.streak}-day</strong> active streak</span>
              <span class="grading-strip__sep" aria-hidden="true"></span>
              <span><strong>${total7dXp.toLocaleString()} XP</strong> last 7 days</span>
            </div>
          </div>

          <div class="heatmap-grid">
            ${activity7d.map((day, idx) => {
              const ratio = day.xp / maxDayXp;
              const lvl = day.xp <= 0 ? 0 : ratio < 0.35 ? 1 : ratio < 0.65 ? 2 : ratio < 0.88 ? 3 : 4;
              const barH = Math.max(16, Math.round(ratio * 100));
              const isToday = idx === activity7d.length - 1;
              return `
                <div class="heatmap-day ${isToday ? 'is-today' : ''}" title="${escapeHtml(day.label)} (${escapeHtml(day.dateStr)}): +${day.xp} XP · ${day.actions} completed activities">
                  <div class="heatmap-bar-wrap">
                    <div class="heatmap-bar heatmap-lvl-${lvl}" style="height:${barH}%"></div>
                  </div>
                  <div class="heatmap-tile heatmap-lvl-${lvl} tabular">+${day.xp}</div>
                  <span class="heatmap-label">${escapeHtml(day.label)}</span>
                  <span class="heatmap-sub tabular">${day.actions} acts</span>
                </div>
              `;
            }).join('')}
          </div>
        </section>

        <section class="special-awards-showcase">
          <div class="award-banner award-banner--gold ${me.rank === 1 ? 'is-unlocked' : ''}">
            <div class="award-banner__icon">${CQ.Icons.trophy('gold', 22)}</div>
            <div>
              <span class="grade-pill grade-pill--10 tabular">GRADE 10 · 1ST PLACE</span>
              <h3>Gold Trophy Champion</h3>
              <p>${me.rank === 1 ? 'Unlocked — you hold #1 overall.' : 'Reach Rank #1 to claim Grade 10 and the Gold Trophy.'}</p>
            </div>
          </div>

          <div class="award-banner award-banner--honor ${me.rank <= 5 ? 'is-unlocked' : ''}">
            <div class="award-banner__icon">${CQ.Icons.specialBadge(4, 22)}</div>
            <div>
              <span class="grade-pill grade-pill--9 tabular">GRADE 9 · TOP 2–5</span>
              <h3>Top 5 Honor Roll</h3>
              <p>${me.rank <= 5 ? 'Unlocked — Top 5 rank secures Grade 9.' : 'Finish inside Ranks #2–#5 for Grade 9 & Honor Badges.'}</p>
            </div>
          </div>

          <div class="award-banner award-banner--vanguard ${me.isOfficialTop3Percent ? 'is-unlocked' : ''}">
            <div class="award-banner__icon">${CQ.Icons.vanguardDiamond(20)}</div>
            <div>
              <span class="vanguard-inline">TOP 3% VANGUARD</span>
              <h3>Bonus Recognition Award</h3>
              <p class="tabular">${me.isOfficialTop3Percent ? 'Unlocked — +250 Bonus XP & Vanguard Distinction.' : `Cross the Top 3% line (Ranks #1–#${me.top3PercentCutoff} of ${overall.length}).`}</p>
            </div>
          </div>
        </section>

        <div class="section-inline-head">
          <h3>Interactive Badge Showcase</h3>
          <span class="muted-xs">Click any badge to inspect unlock requirements &amp; live progress</span>
        </div>

        <section class="achievements-grid">
          ${evaluated.map((ach) => {
            const isExpanded = expandedBadgeId === ach.id;
            return `
              <article
                class="panel-card ach-card interactive-card ${ach.unlocked ? 'is-unlocked' : 'is-locked'} ${isExpanded ? 'is-expanded' : ''}"
                data-toggle-badge="${ach.id}"
                role="button"
                tabindex="0"
                aria-expanded="${isExpanded ? 'true' : 'false'}"
              >
                <div class="ach-card__top">
                  <span class="ach-icon">${CQ.Icons.ui(ach.icon, 18)}</span>
                  <span class="rarity-pill rarity--${ach.rarity.toLowerCase()}">${escapeHtml(ach.rarity)}</span>
                </div>
                <h3>${escapeHtml(ach.name)}</h3>
                <p class="muted">${escapeHtml(ach.desc)}</p>

                <div class="ach-detail-drawer">
                  <div class="ach-progress-meta tabular">
                    <span>${escapeHtml(ach.prog.label)}</span>
                    <strong>${ach.prog.pct}%</strong>
                  </div>
                  <div class="mini-track"><div class="mini-fill ${ach.unlocked ? 'mini-fill--emerald' : ''}" style="width:${ach.prog.pct}%"></div></div>
                  <p class="ach-req-note">Requirement: ${escapeHtml(ach.prog.req)}</p>
                </div>

                <div class="ach-card__foot tabular">
                  <span class="xp-amber-pill">+${ach.xpReward} XP</span>
                  <span class="ach-status">${ach.unlocked ? `${CQ.Icons.ui('check', 13)} Unlocked` : `${ach.prog.pct}%`}</span>
                </div>
              </article>
            `;
          }).join('')}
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
