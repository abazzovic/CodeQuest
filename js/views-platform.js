/**
 * CodeQuest — 16-Bit Retro Arcade World Map Dashboard, CRT Terminal ([PLAY]) & Trophy Cabinet ([TROPHIES])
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

  function renderPixelStars(pct) {
    const filled = pct >= 100 ? 3 : pct >= 60 ? 2 : pct >= 25 ? 1 : 0;
    let out = '<span class="pixel-stars" aria-label="' + filled + ' од 3 ѕвезди">';
    for (let i = 0; i < 3; i++) {
      out += `<span class="pixel-star ${i < filled ? 'is-lit' : ''}">★</span>`;
    }
    out += '</span>';
    return out;
  }

  /* ======================== LIVE CRT SPLIT-SCREEN SANDBOX (BOSS PROJECTS) ======================== */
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
      passed: CQ.evaluateSandboxCheck(chk, code)
    }));
    const passedCount = evaluated.filter((c) => c.passed).length;
    const allPassed = passedCount === checks.length;

    return `
      <div class="split-sandbox retro-crt-sandbox ${allPassed ? 'is-sandbox-complete' : ''}" data-sandbox-key="${escapeHtml(sandboxKey)}">
        <div class="retro-win__bar split-sandbox__bar">
          <div class="split-sandbox__bar-left">
            <span class="retro-win__dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="sandbox-label">${CQ.Icons.ui('code', 14)} ${escapeHtml(title || 'CQ-OS // HTML & CSS TERMINAL')}</span>
            <span class="sandbox-hint">TAB=INDENT · CTRL+ENTER=RUN</span>
          </div>
          <div class="split-sandbox__bar-right">
            <div class="preview-toggle" role="group" aria-label="Режим на преглед">
              <button class="preview-toggle__btn ${previewMode !== 'target' ? 'is-active' : ''}" data-preview-mode="live" data-sandbox-key="${escapeHtml(sandboxKey)}">
                LIVE CRT
              </button>
              <button class="preview-toggle__btn ${previewMode === 'target' ? 'is-active' : ''}" data-preview-mode="target" data-sandbox-key="${escapeHtml(sandboxKey)}">
                ${CQ.Icons.ui('eye', 12)} TARGET
              </button>
            </div>
            <button class="btn btn--xs btn--subtle" data-reset-sandbox="${escapeHtml(sandboxKey)}" title="Врати почетен код">
              ${CQ.Icons.ui('refresh', 12)} RESET
            </button>
          </div>
        </div>

        <div class="split-sandbox__panes">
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
                aria-label="Уредувач на HTML и CSS код"
              >${escapeHtml(code)}</textarea>
            </div>
          </div>

          <div class="preview-pane">
            <div class="preview-frame-wrap">
              <div class="preview-frame-chrome">
                <span class="retro-win__dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="preview-mode-tag" id="mode-tag-${escapeHtml(sandboxKey)}">
                  ${previewMode === 'target' ? 'TARGET MONITOR' : 'LIVE CRT OUTPUT'}
                </span>
              </div>
              <iframe class="sandbox-iframe" id="iframe-${escapeHtml(sandboxKey)}" sandbox="" title="${escapeHtml(title || 'Преглед во живо')}"></iframe>
            </div>

            <div class="goal-checklist" id="checks-${escapeHtml(sandboxKey)}">
              <div class="goal-checklist__head">
                <strong>BOSS CHECKLIST</strong>
                <span class="goal-count tabular ${passedCount === checks.length ? 'is-all-done' : ''}" id="check-count-${escapeHtml(sandboxKey)}">
                  ${passedCount}/${checks.length} CLEAR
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
            ? `<span class="claimed-tag">${CQ.Icons.ui('checkCircle', 14)} BOSS CLEARED — XP LOCKED (FREE PLAY)</span>`
            : `<span class="muted-xs">Помини ги сите проверки за да го поразиш Босот и да освоиш XP.</span>`}
          <button class="btn btn--emerald" ${actionBtnId ? `id="${actionBtnId}"` : ''} ${actionDataAttr}>
            ${CQ.Icons.ui('play', 14)} ${escapeHtml(actionLabel)}
          </button>
        </div>
      </div>
    `;
  }

  /* ======================== 1. WORLD MAP DASHBOARD ([MAP]) ======================== */
  CQ.renderDashboardView = function (state) {
    const overall = CQ.computeRankings(state.students, 'overall', 'ALL');
    const insights = CQ.getPersonalInsights(overall, state.activeStudentId, 'overall');
    const me = insights.me;
    const myIdx = overall.findIndex((s) => s.id === me.id);
    const streakInfo = CQ.getStreakMultiplier(me.streak);

    const topics = CQ.getAllTopicsProgress(state);
    const mistakeCount = (state.drillMistakes || []).length;
    const solvedTotal = Object.keys(state.solvedDrills || {}).length;
    const totalQuestions = (CQ.DRILL_QUESTIONS || []).length;
    const overallMasteryPct = Math.round((solvedTotal / Math.max(1, totalQuestions)) * 100);

    const customRival = state.rivalStudentId
      ? overall.find((s) => s.id === state.rivalStudentId && s.id !== me.id)
      : null;
    const targetRival = customRival || insights.above;
    const rivalXpGap = targetRival ? Math.max(1, targetRival.totalXp - me.totalXp + 1) : 0;

    let sliceStart = Math.max(0, myIdx - 1);
    if (sliceStart + 3 > overall.length) sliceStart = Math.max(0, overall.length - 3);
    const nearbyThree = overall.slice(sliceStart, sliceStart + 3);

    const diffLabel = (CQ.DIFFICULTY_META[state.adaptiveDifficulty] || CQ.DIFFICULTY_META.medium).label;

    // Determine which stage is the active bouncing "PRESS START" stage
    const activeStageIdx = topics.findIndex((t) => t.pct < 100);
    const currentStageIndex = activeStageIdx === -1 ? topics.length - 1 : activeStageIdx;

    const worlds = [
      { id: 'W1', label: 'WORLD 1 // CODE BASICS', color: 'sky', reverse: false, stages: topics.slice(0, 3), offset: 0 },
      { id: 'W2', label: 'WORLD 2 // LOOPS & SYSTEMS', color: 'lavender', reverse: true, stages: topics.slice(3, 6), offset: 3 },
      { id: 'W3', label: 'WORLD 3 // DATA & NETWORKS', color: 'emerald', reverse: false, stages: topics.slice(6, 9), offset: 6 }
    ];

    function renderStageNode(topic, worldNum, stageNum, globalIdx) {
      const code = `${worldNum}-${stageNum}`;
      const isCleared = topic.pct >= 100;
      const isCurrent = globalIdx === currentStageIndex && !isCleared;
      const isLockedLook = !isCleared && !isCurrent && topic.solved === 0 && globalIdx > currentStageIndex;
      const stateClass = isCleared
        ? 'stage-node--cleared'
        : isCurrent
          ? 'stage-node--current'
          : isLockedLook
            ? 'stage-node--locked'
            : 'stage-node--progress';

      return `
        <article class="stage-node ${stateClass}" data-start-topic="${topic.id}" role="button" tabindex="0" aria-label="Stage ${code}: ${escapeHtml(topic.name)} (${topic.pct}%)">
          ${isCurrent ? `<span class="press-start-badge">▶ PRESS START</span>` : ''}
          <div class="stage-node__top">
            <span class="stage-code tabular">${code}</span>
            ${isCleared
              ? `<span class="stage-status-chip stage-status-chip--clear">CLEAR</span>`
              : isLockedLook
                ? `<span class="stage-lock-icon" title="Отклучено за слободно вежбање">${CQ.Icons.ui('lock', 13)}</span>`
                : `<span class="stage-status-chip tabular">${topic.pct}%</span>`}
          </div>

          <div class="stage-node__emblem">
            ${CQ.Icons.ui(topic.icon, 20)}
          </div>

          <h3 class="stage-node__title">${escapeHtml(topic.shortName)}</h3>
          <p class="stage-node__desc">${escapeHtml(topic.desc)}</p>

          <div class="stage-node__foot">
            ${renderPixelStars(topic.pct)}
            <span class="stage-count tabular">${topic.solved}/${topic.total}</span>
          </div>
          ${topic.mistakes > 0 ? `<span class="stage-mistake-pill tabular">! ${topic.mistakes} ERR</span>` : ''}
        </article>
      `;
    }

    return `
      <div class="view-dashboard">
        <!-- COMPACT PLAYER STATUS CARTRIDGE -->
        <section class="retro-window player-hud-card" aria-label="Статус на играч">
          <div class="retro-win__bar retro-win__bar--dark">
            <div class="retro-win__title">
              <span class="retro-win__dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <span>P1 STATUS CARTRIDGE // ${escapeHtml(me.username.toUpperCase())}</span>
            </div>
            <span class="hud-adaptive-tag">ADAPTIVE: ${escapeHtml(diffLabel.toUpperCase())}</span>
          </div>

          <div class="player-hud-body">
            <div class="player-hud-identity">
              <div class="player-avatar-frame">
                ${CQ.Icons.avatar(me, 54)}
              </div>
              <div class="player-hud-meta">
                <div class="player-hud-chips">
                  <span class="arcade-chip arcade-chip--gold tabular">RANK #${me.rank}</span>
                  <span class="arcade-chip arcade-chip--emerald tabular">GRADE ${me.officialGrade}</span>
                  ${me.isOfficialTop3Percent ? `<span class="arcade-chip arcade-chip--lavender">TOP 3%</span>` : ''}
                  <span class="arcade-chip tabular">CLASS ${escapeHtml(me.classId)}</span>
                </div>
                <div class="player-hud-rival tabular">
                  ${targetRival && targetRival.totalXp >= me.totalXp
                    ? `<span class="rival-target-label">NEXT TARGET:</span> <strong>${rivalXpGap.toLocaleString()} XP</strong> TO PASS <button class="inline-inspect-link" data-inspect-student="${targetRival.id}">${escapeHtml(targetRival.username)} (#${targetRival.rank})</button>`
                    : `<span class="rival-target-label">CHAMPION:</span> <strong>#1 OVERALL · GRADE 10 CROWN</strong>`}
                </div>
                <div class="player-hud-xpbar">
                  <div class="pixel-bar"><div class="pixel-bar__fill pixel-bar__fill--gold" style="width:${overallMasteryPct}%"></div></div>
                  <span class="tabular">MAP ${solvedTotal}/${totalQuestions} (${overallMasteryPct}%) · STREAK ${me.streak}D ${streakInfo.mult > 1 ? `(+${Math.round((streakInfo.mult - 1) * 100)}%)` : ''}</span>
                </div>
              </div>
            </div>

            <div class="player-hud-actions">
              <button class="btn btn--gold" data-start-drill="random">
                ${CQ.Icons.ui('play', 14)} QUICK PLAY
              </button>
              <button class="btn ${mistakeCount > 0 ? 'btn--coral' : 'btn--subtle'}" data-start-drill="mistakes" ${mistakeCount === 0 ? 'disabled' : ''}>
                ${CQ.Icons.ui('refresh', 14)} RETRY (${mistakeCount})
              </button>
              <button class="btn btn--sky" data-open-boss-project="${CQ.PROJECTS[0].id}">
                ${CQ.Icons.ui('code', 14)} BOSS LAB
              </button>
            </div>
          </div>
        </section>

        <!-- INTERACTIVE WINDING 16-BIT ARCADE WORLD MAP -->
        <section class="retro-window world-map-window" aria-label="Arcade World Map">
          <div class="retro-win__bar">
            <div class="retro-win__title">
              <span class="retro-win__dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <span>WORLD MAP // SELECT STAGE TO PLAY</span>
            </div>
            <span class="retro-win__meta tabular">9 STAGES + 2 HTML/CSS BOSSES</span>
          </div>

          <div class="world-map-canvas">
            ${worlds.map((w, wIdx) => `
              <div class="map-world-band map-world-band--${w.color}">
                <div class="map-world-label">
                  <span class="world-flag">${w.id}</span>
                  <span>${w.label}</span>
                </div>
                <div class="map-stage-row ${w.reverse ? 'map-stage-row--reverse' : ''}">
                  ${w.stages.map((topic, sIdx) => `
                    ${renderStageNode(topic, wIdx + 1, sIdx + 1, w.offset + sIdx)}
                    ${sIdx < w.stages.length - 1 ? `<div class="map-connector-h" aria-hidden="true"></div>` : ''}
                  `).join('')}
                </div>
                ${wIdx < worlds.length - 1 ? `
                  <div class="map-turn-connector ${w.reverse ? 'map-turn-connector--left' : 'map-turn-connector--right'}" aria-hidden="true">
                    <span class="map-turn-dot"></span>
                  </div>
                ` : ''}
              </div>
            `).join('')}

            <!-- BOSS ARENA: PRACTICAL HTML/CSS LIVE SANDBOX PROJECTS -->
            <div class="map-turn-connector map-turn-connector--right" aria-hidden="true">
              <span class="map-turn-dot"></span>
            </div>
            <div class="map-world-band map-world-band--boss">
              <div class="map-world-label">
                <span class="world-flag world-flag--boss">BOSS</span>
                <span>FINAL ARENA // LIVE HTML &amp; CSS SANDBOX</span>
              </div>
              <div class="boss-stage-row">
                ${CQ.PROJECTS.map((proj, idx) => {
                  const done = state.completedProjects.includes(proj.id);
                  return `
                    <article class="stage-node stage-node--boss ${done ? 'stage-node--cleared' : ''}" data-open-boss-project="${proj.id}" role="button" tabindex="0">
                      <div class="stage-node__top">
                        <span class="stage-code stage-code--boss">BOSS ${idx + 1}</span>
                        <span class="arcade-chip arcade-chip--gold tabular">+${proj.xp} XP</span>
                      </div>
                      <h3 class="stage-node__title">${escapeHtml(proj.title)}</h3>
                      <p class="stage-node__desc">${escapeHtml(proj.brief)}</p>
                      <div class="stage-node__foot">
                        <span class="boss-status-tag">${done ? '★ BOSS DEFEATED' : '▶ ENTER LIVE CRT'}</span>
                        <span class="stage-count tabular">${proj.checks.length} CHECKS</span>
                      </div>
                    </article>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        </section>

        <!-- BOTTOM DECK: DAILY BOUNTIES + NEARBY RIVALS -->
        <section class="arcade-deck-pair" aria-label="Дневни мисии и блиски ривали">
          <div class="retro-window">
            <div class="retro-win__bar">
              <div class="retro-win__title">
                <span class="retro-win__dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span>DAILY BOUNTIES</span>
              </div>
              <span class="retro-win__meta">BONUS COINS</span>
            </div>

            <div class="retro-win__body daily-tasks-list">
              ${CQ.DAILY_TASKS.map((task) => {
                const prog = state.dailyTaskProgress[task.id] || { count: 0, claimed: false };
                const pct = Math.min(100, Math.round((prog.count / task.targetCount) * 100));
                const ready = prog.count >= task.targetCount && !prog.claimed;
                const actionAttr = prog.claimed
                  ? ''
                  : ready
                    ? `data-claim-task="${task.id}"`
                    : task.targetType === 'mistakes'
                      ? `data-start-drill="mistakes"`
                      : task.targetType === 'hard'
                        ? `data-start-drill-diff="hard"`
                        : `data-start-drill="random"`;
                return `
                  <div class="daily-task-item interactive-row ${prog.claimed ? 'is-claimed' : ''} ${ready ? 'is-ready' : ''}" ${actionAttr} role="button" tabindex="0">
                    <span class="quest-checkbox ${prog.claimed ? 'is-checked' : ready ? 'is-ready' : ''}" aria-hidden="true">
                      ${prog.claimed || ready ? CQ.Icons.ui('check', 13) : ''}
                    </span>
                    <div class="daily-task-item__info">
                      <div class="daily-task-item__top">
                        <strong class="quest-title">${escapeHtml(task.title)}</strong>
                        <span class="xp-coin-pill tabular">+${task.xp} XP</span>
                      </div>
                      <div class="pixel-bar pixel-bar--sm"><div class="pixel-bar__fill ${ready || prog.claimed ? 'pixel-bar__fill--emerald' : ''}" style="width:${pct}%"></div></div>
                    </div>
                    <div class="daily-task-item__action">
                      ${prog.claimed
                        ? `<span class="claimed-tag">DONE</span>`
                        : ready
                          ? `<span class="btn btn--xs btn--emerald">CLAIM!</span>`
                          : `<span class="btn btn--xs btn--subtle tabular">${prog.count}/${task.targetCount} ▶</span>`}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="retro-window">
            <div class="retro-win__bar">
              <div class="retro-win__title">
                <span class="retro-win__dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span>RIVAL RADAR</span>
              </div>
              <button class="retro-win__link" data-nav="leaderboard">ALL SCORES ▶</button>
            </div>

            <div class="retro-win__body nearby-list">
              ${nearbyThree.map((stu) => {
                const isMe = stu.id === me.id;
                const isRival = state.rivalStudentId === stu.id;
                const diffFromMe = stu.totalXp - me.totalXp;
                return `
                  <div class="nearby-row interactive-row ${isMe ? 'is-me' : ''} ${isRival ? 'is-rival' : ''}" data-inspect-student="${stu.id}" role="button" tabindex="0" title="Кликни за VS споредба">
                    <span class="nearby-row__rank tabular">${CQ.Icons.rankIndicator(stu.rank, 18)} ${stu.rank <= 5 ? `#${stu.rank}` : ''}</span>
                    ${CQ.Icons.avatar(stu, 34)}
                    <div class="nearby-row__info">
                      <div class="nearby-row__name">
                        <strong>${escapeHtml(stu.username)}</strong>
                        ${isMe ? '<span class="you-pill">P1</span>' : ''}
                        ${isRival ? '<span class="rival-pill">RIVAL</span>' : ''}
                      </div>
                      <span class="muted-xs tabular">GRADE ${stu.officialGrade} · ${stu.accuracy}% ACC</span>
                    </div>
                    <div class="nearby-row__right tabular">
                      <strong>${stu.totalXp.toLocaleString()} XP</strong>
                      <span class="nearby-gap ${isMe ? 'is-self' : diffFromMe > 0 ? 'is-ahead' : 'is-behind'}">
                        ${isMe ? 'YOU' : diffFromMe > 0 ? `+${diffFromMe} AHEAD` : `${Math.abs(diffFromMe)} BEHIND`}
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

  /* ======================== 2. RETRO TERMINAL ([PLAY]: DRILL & BOSS SANDBOX) ======================== */
  CQ.renderLearnView = function (state, uiState) {
    const tab = uiState.learnTab || 'drill';
    const mistakeCount = (state.drillMistakes || []).length;
    const combo = state.comboStreak || 0;

    const session = uiState.drillSession || { mode: 'topic', topicId: 'programming', difficulty: 'adaptive', queue: [], index: 0, finished: false, correctCount: 0, earnedXp: 0 };
    const currentQId = session.queue[session.index];
    const q = (CQ.DRILL_QUESTIONS || []).find((item) => item.id === currentQId);

    const activeProjectId = uiState.activeProjectId || CQ.PROJECTS[0].id;
    const project = CQ.PROJECTS.find((p) => p.id === activeProjectId) || CQ.PROJECTS[0];
    const projDone = state.completedProjects.includes(project.id);
    const projKey = 'project:' + project.id;
    const projCode = (uiState.sandboxDrafts && uiState.sandboxDrafts[projKey] !== undefined)
      ? uiState.sandboxDrafts[projKey]
      : project.starterCode;
    const projPreviewMode = (uiState.sandboxPreviewMode && uiState.sandboxPreviewMode[projKey]) || 'live';

    const adaptiveDiffLabel = (CQ.DIFFICULTY_META[state.adaptiveDifficulty] || CQ.DIFFICULTY_META.medium).label;

    function renderDrillQuestionCard() {
      if (session.mode === 'mistakes' && session.queue.length === 0) {
        return `
          <div class="retro-window drill-empty-card">
            <div class="retro-win__bar">
              <span class="retro-win__title">MISTAKE QUEUE // EMPTY</span>
            </div>
            <div class="retro-win__body drill-empty-body">
              <span class="drill-empty-icon">${CQ.Icons.ui('checkCircle', 36)}</span>
              <h2>ALL BUGS FIXED!</h2>
              <p class="muted">Немаш непоправени грешки. Избери нова стаза од World Map или пушти случаен квиз.</p>
              <div class="drill-empty-actions">
                <button class="btn btn--gold" data-start-drill="random">${CQ.Icons.ui('play', 14)} QUICK RANDOM</button>
                <button class="btn btn--subtle" data-nav="dashboard">BACK TO MAP</button>
              </div>
            </div>
          </div>
        `;
      }

      if (session.finished || !q) {
        const total = Math.max(1, session.queue.length);
        const sessPct = Math.round((session.correctCount / total) * 100);
        return `
          <div class="retro-window drill-summary-card reveal-anim">
            <div class="retro-win__bar retro-win__bar--emerald">
              <span class="retro-win__title">STAGE COMPLETE // RESULTS</span>
            </div>
            <div class="retro-win__body drill-empty-body">
              <span class="drill-empty-icon">${CQ.Icons.trophy('gold', 40)}</span>
              <h2>STAGE CLEARED!</h2>
              <p class="muted">Твоите поени, ѕвезди и ранг на High Scores се ажурирани во живо.</p>
              <div class="drill-summary-stats tabular">
                <div class="summary-stat-box"><span>SCORE</span><strong>${session.correctCount}/${total} (${sessPct}%)</strong></div>
                <div class="summary-stat-box"><span>XP EARNED</span><strong class="txt-gold">+${session.earnedXp} XP</strong></div>
                <div class="summary-stat-box"><span>ADAPTIVE</span><strong>${escapeHtml(adaptiveDiffLabel)}</strong></div>
              </div>
              <div class="drill-empty-actions">
                <button class="btn btn--gold" data-restart-drill="true">${CQ.Icons.ui('refresh', 14)} PLAY AGAIN</button>
                <button class="btn btn--sky" data-start-drill="random">RANDOM STAGE</button>
                ${mistakeCount > 0 ? `<button class="btn btn--coral" data-start-drill="mistakes">FIX BUGS (${mistakeCount})</button>` : ''}
                <button class="btn btn--subtle" data-nav="dashboard">WORLD MAP</button>
              </div>
            </div>
          </div>
        `;
      }

      const topicObj = (CQ.TOPICS || []).find((t) => t.id === q.topicId) || { name: 'Информатика', shortName: 'Информатика' };
      const typeMeta = CQ.TASK_TYPES[q.type] || { label: 'Задача', icon: 'code' };
      const diffMeta = CQ.DIFFICULTY_META[q.difficulty] || CQ.DIFFICULTY_META.medium;
      const bloomObj = (CQ.BLOOM_LEVELS || []).find((b) => b.id === q.bloom) || { label: 'Примена', activity: 'Решавање задачи' };
      const fb = uiState.drillFeedback;
      const showHint = Boolean(uiState.drillHintOpen);
      const draftAns = uiState.drillAnswerDraft;
      const isRetrySimilar = Boolean(session.insertedSimilarIds && session.insertedSimilarIds[q.id]);
      const att = state.drillAttempts[q.id] || { cooldownUntil: 0 };
      const now = Date.now();
      const cooldownSec = att.cooldownUntil && now < att.cooldownUntil ? Math.ceil((att.cooldownUntil - now) / 1000) : 0;

      const progPct = Math.round(((session.index + (fb && fb.kind === 'success' ? 1 : 0)) / Math.max(1, session.queue.length)) * 100);

      let inputUi = '';
      if (q.type === 'mcq' || q.type === 'output') {
        inputUi = `
          ${q.code ? `<pre class="code-mini crt-code-block"><code>${CQ.highlightCode(q.code)}</code></pre>` : ''}
          <div class="options-list">
            ${q.options.map((opt, idx) => {
              const selected = draftAns !== null && draftAns !== undefined && Number(draftAns) === idx;
              const isCorrectRevealed = fb && fb.kind === 'success' && idx === q.correctIndex;
              return `
                <button
                  class="option-btn ${selected ? 'is-staged' : ''} ${isCorrectRevealed ? 'is-correct' : ''}"
                  data-select-drill-answer="${idx}"
                  ${cooldownSec > 0 ? 'disabled' : ''}
                >
                  <span class="option-key tabular">${String.fromCharCode(65 + idx)}</span>
                  <span class="option-text">${escapeHtml(opt)}</span>
                  <span class="option-num-hint tabular">[${idx + 1}]</span>
                </button>
              `;
            }).join('')}
          </div>
        `;
      } else if (q.type === 'tf') {
        inputUi = `
          <div class="tf-grid">
            <button class="tf-btn ${draftAns === true ? 'is-staged' : ''} ${fb && fb.kind === 'success' && q.correctBool === true ? 'is-correct' : ''}" data-select-drill-answer="true" ${cooldownSec > 0 ? 'disabled' : ''}>
              ${CQ.Icons.ui('checkCircle', 18)}
              <strong>ТОЧНО (TRUE)</strong>
              <span class="option-num-hint tabular">[1]</span>
            </button>
            <button class="tf-btn ${draftAns === false ? 'is-staged' : ''} ${fb && fb.kind === 'success' && q.correctBool === false ? 'is-correct' : ''}" data-select-drill-answer="false" ${cooldownSec > 0 ? 'disabled' : ''}>
              ${CQ.Icons.ui('xCircle', 18)}
              <strong>НЕТОЧНО (FALSE)</strong>
              <span class="option-num-hint tabular">[2]</span>
            </button>
          </div>
        `;
      } else if (q.type === 'fill') {
        inputUi = `
          ${q.code ? `<pre class="code-mini crt-code-block"><code>${CQ.highlightCode(q.code)}</code></pre>` : ''}
          <div class="fill-input-wrap">
            <label for="drill-fill-input" class="terminal-prompt-lbl">&gt; ВНЕСИ ГО КОДОТ ШТО НЕДОСТАСУВА:</label>
            <input
              type="text"
              id="drill-fill-input"
              class="drill-fill-input"
              placeholder="${escapeHtml(q.placeholder || 'Внеси одговор...')}"
              value="${escapeHtml(typeof draftAns === 'string' ? draftAns : '')}"
              autocomplete="off"
              spellcheck="false"
              ${cooldownSec > 0 ? 'disabled' : ''}
            />
          </div>
        `;
      } else if (q.type === 'debug') {
        inputUi = `
          <div class="debug-code-box" role="radiogroup" aria-label="Избери го редот со грешка">
            <div class="debug-code-box__head">&gt; CLICK THE BUGGY LINE TO PATCH IT:</div>
            ${(q.codeLines || []).map((line, idx) => {
              const lineNum = idx + 1;
              const selected = Number(draftAns) === lineNum;
              const isCorrectRevealed = fb && fb.kind === 'success' && lineNum === q.correctLine;
              return `
                <button
                  class="debug-line-btn ${selected ? 'is-staged' : ''} ${isCorrectRevealed ? 'is-correct' : ''}"
                  data-select-drill-answer="${lineNum}"
                  ${cooldownSec > 0 ? 'disabled' : ''}
                >
                  <span class="debug-line-num tabular">${lineNum}</span>
                  <code>${CQ.highlightCode(line)}</code>
                  ${selected ? '<span class="debug-pick-tag">LOCKED</span>' : ''}
                </button>
              `;
            }).join('')}
          </div>
        `;
      }

      const canCheck = cooldownSec === 0 && draftAns !== null && draftAns !== undefined && String(draftAns).trim() !== '';
      const stagingClass = fb ? `is-staging-feedback pose-${fb.kind === 'success' ? 'success' : fb.kind === 'error' ? 'error' : 'idle'}` : 'pose-idle';

      return `
        <article class="retro-window drill-card ${stagingClass}">
          <div class="retro-win__bar retro-win__bar--dark">
            <div class="retro-win__title">
              <span class="retro-win__dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <span>CQ-TERMINAL // ${escapeHtml(topicObj.shortName.toUpperCase())}</span>
            </div>
            <div class="drill-bar-right tabular">
              <span>Q ${session.index + 1}/${session.queue.length}</span>
              <span class="xp-coin-pill">+${diffMeta.xp} XP</span>
            </div>
          </div>

          <div class="retro-win__body">
            <div class="drill-card__meta">
              <span class="diff-pill diff-pill--${q.difficulty}">${escapeHtml(diffMeta.label)}</span>
              <span class="task-type-pill">${CQ.Icons.ui(typeMeta.icon, 12)} ${escapeHtml(typeMeta.label)}</span>
              <span class="bloom-pill" title="Блумова таксономија: ${escapeHtml(bloomObj.activity)}">БЛУМ: ${escapeHtml(bloomObj.label)}</span>
              ${isRetrySimilar ? '<span class="similar-retry-pill">BONUS RETRY</span>' : ''}
            </div>

            <div class="pixel-bar" style="margin-bottom:18px;">
              <div class="pixel-bar__fill pixel-bar__fill--emerald" style="width:${progPct}%"></div>
            </div>

            <h2 class="drill-prompt">${escapeHtml(q.prompt)}</h2>

            ${inputUi}

            ${showHint ? `
              <div class="drill-hint-box reveal-anim">
                ${CQ.Icons.ui('info', 15)}
                <div><strong>HINT //</strong> ${escapeHtml(q.hint)}</div>
              </div>
            ` : ''}

            ${cooldownSec > 0 ? `
              <div class="ex-feedback ex-feedback--cooldown reveal-anim">
                <div class="ex-feedback__title">${CQ.Icons.ui('lock', 14)} <strong class="tabular">COOLDOWN: ${cooldownSec}s — READ HINT!</strong></div>
                <p>Без кликање на слепо! Прочитај ја помошта подолу и пробај пак.</p>
                <div class="hint-line"><strong>HINT:</strong> ${escapeHtml(q.hint)}</div>
              </div>
            ` : fb ? `
              <div class="ex-feedback ex-feedback--${fb.kind} reveal-anim">
                <div class="ex-feedback__head-row">
                  <strong>${escapeHtml(fb.title)}</strong>
                  ${fb.kind === 'success' ? '<span class="arcade-stamp arcade-stamp--emerald">1-UP!</span>' : fb.kind === 'error' ? '<span class="arcade-stamp arcade-stamp--coral">RETRY!</span>' : ''}
                </div>
                <p>${escapeHtml(fb.detail)}</p>
                ${fb.adaptiveNotice ? `<div class="adaptive-note">${CQ.Icons.ui('sliders', 13)} ${escapeHtml(fb.adaptiveNotice)}</div>` : ''}
                ${fb.similarQueued ? `<div class="similar-note">${CQ.Icons.ui('refresh', 13)} Додадовме слична задача веднаш потоа за да го утврдиш материјалот!</div>` : ''}
              </div>
            ` : ''}

            <div class="drill-card__footer">
              <button class="btn btn--subtle btn--sm" id="btn-toggle-hint">
                ${CQ.Icons.ui('info', 14)} ${showHint ? 'HIDE HINT [H]' : 'HINT [H]'}
              </button>

              <div class="drill-card__actions">
                ${fb && (fb.kind === 'success' || fb.kind === 'info')
                  ? `<button class="btn btn--gold" id="btn-next-drill">
                       ${session.index + 1 < session.queue.length ? `NEXT STAGE ▶` : 'FINISH STAGE ★'}
                     </button>`
                  : `
                    ${fb && fb.kind === 'error' && fb.similarQueued ? `<button class="btn btn--subtle" id="btn-next-drill">SIMILAR TASK ▶</button>` : ''}
                    <button class="btn btn--emerald" id="btn-check-drill" ${canCheck ? '' : 'disabled'}>
                      ${CQ.Icons.ui('play', 14)} RUN / CHECK
                    </button>
                  `}
              </div>
            </div>
          </div>
        </article>
      `;
    }

    return `
      <div class="view-learn">
        <header class="arcade-section-head">
          <div>
            <h1 class="arcade-title">PLAY TERMINAL</h1>
            <p class="arcade-sub">Решавај 5 типа задачи или кодирај во живиот HTML/CSS CRT терминал.</p>
          </div>
          <div class="cartridge-switcher" role="tablist" aria-label="Режими за вежбање">
            <button class="btn btn--sm ${tab === 'drill' ? 'btn--gold' : 'btn--subtle'}" data-learn-tab="drill">
              ${CQ.Icons.ui('layers', 14)} STAGE DRILL
            </button>
            <button class="btn btn--sm ${tab === 'projects' ? 'btn--gold' : 'btn--subtle'}" data-learn-tab="projects">
              ${CQ.Icons.ui('code', 14)} BOSS SANDBOX (${state.completedProjects.length}/${CQ.PROJECTS.length})
            </button>
          </div>
        </header>

        ${tab === 'drill' ? `
          <div class="drill-controls-bar">
            <div class="drill-controls-left">
              <div class="drill-select-wrap">
                <label for="drill-topic-select" class="arcade-lbl">STAGE:</label>
                <select id="drill-topic-select">
                  ${CQ.TOPICS.map((t) => {
                    const p = CQ.getTopicProgress(state, t.id);
                    return `<option value="${t.id}" ${session.mode === 'topic' && session.topicId === t.id ? 'selected' : ''}>${escapeHtml(t.name)} (${p.pct}%)</option>`;
                  }).join('')}
                </select>
              </div>

              <button class="filter-pill ${session.mode === 'random' ? 'is-active' : ''}" data-start-drill="random">
                ${CQ.Icons.ui('refresh', 13)} RANDOM
              </button>

              <button class="filter-pill ${session.mode === 'mistakes' ? 'is-active' : ''}" data-start-drill="mistakes">
                ${CQ.Icons.ui('alertCircle', 13)} BUGS <span class="tabular">(${mistakeCount})</span>
              </button>
            </div>

            <div class="drill-controls-right">
              <div class="diff-filter-pills" role="group" aria-label="Ниво на тежина">
                <button class="filter-pill ${session.difficulty === 'adaptive' ? 'is-active' : ''}" data-drill-diff="adaptive">
                  AUTO (${escapeHtml(adaptiveDiffLabel)})
                </button>
                <button class="filter-pill ${session.difficulty === 'easy' ? 'is-active' : ''}" data-drill-diff="easy">EASY</button>
                <button class="filter-pill ${session.difficulty === 'medium' ? 'is-active' : ''}" data-drill-diff="medium">MED</button>
                <button class="filter-pill ${session.difficulty === 'hard' ? 'is-active' : ''}" data-drill-diff="hard">HARD</button>
              </div>

              <div class="combo-pill ${combo >= 2 ? 'is-hot' : ''}" id="combo-streak-pill" title="Последователни точни одговори од прв обид">
                ${CQ.Icons.ui('flame', 14)}
                <span class="tabular">COMBO x${combo}</span>
              </div>
            </div>
          </div>

          <div class="kbd-hint-bar">
            ${CQ.Icons.ui('keyboard', 14)}
            <span>CONTROLS: <kbd>1</kbd>–<kbd>4</kbd> / <kbd>A</kbd>–<kbd>D</kbd> SELECT · <kbd>ENTER</kbd> RUN / NEXT · <kbd>H</kbd> HINT</span>
          </div>

          ${renderDrillQuestionCard()}
        ` : `
          <section class="retro-window project-workbench">
            <div class="retro-win__bar retro-win__bar--lavender">
              <div class="retro-win__title">
                <span class="retro-win__dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span>BOSS ARENA // ${escapeHtml(project.title.toUpperCase())}</span>
              </div>
              <div class="project-switcher">
                ${CQ.PROJECTS.map((p, i) => `
                  <button class="filter-pill ${p.id === project.id ? 'is-active' : ''}" data-select-project="${p.id}">
                    BOSS ${i + 1}${state.completedProjects.includes(p.id) ? ' ★' : ''}
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="project-brief-bar">
              <p>${escapeHtml(project.brief)}</p>
              <span class="xp-coin-pill tabular">+${project.xp} XP</span>
            </div>

            ${renderSplitSandbox({
              sandboxKey: projKey,
              code: projCode,
              checks: project.checks,
              previewMode: projPreviewMode,
              isCompleted: projDone,
              actionBtnId: 'btn-verify-project',
              actionDataAttr: `data-project-id="${project.id}"`,
              actionLabel: projDone ? 'RUN CHECK (FREE PLAY)' : `RUN / CHECK BOSS (+${project.xp} XP)`,
              title: `CQ-OS // ${project.title}`
            })}
          </section>
        `}
      </div>
    `;
  };

  /* ======================== 3. TROPHY CABINET ([TROPHIES]) ======================== */
  CQ.renderProfileView = function (state, uiState) {
    const overall = CQ.computeRankings(state.students, 'overall', 'ALL');
    const me = overall.find((s) => s.id === state.activeStudentId) || overall[0];
    const topics = CQ.getAllTopicsProgress(state);
    const bloomStats = CQ.getBloomStats(state);
    const masteredTopicsCount = topics.filter((t) => t.pct === 100).length;
    const solvedDrillsCount = Object.keys(state.solvedDrills || {}).length;
    const totalDrillsCount = (CQ.DRILL_QUESTIONS || []).length;

    const ctx = {
      overallRank: me.rank,
      isTop3Percent: me.isOfficialTop3Percent,
      rankDelta: me.rankDelta,
      solvedDrillsCount,
      masteredTopicsCount
    };

    const evaluated = CQ.ACHIEVEMENTS.map((a) => Object.assign({}, a, {
      unlocked: a.check(me, ctx),
      prog: a.progress ? a.progress(me, ctx) : { pct: 0, label: '', req: a.desc }
    }));
    const unlockedCount = evaluated.filter((a) => a.unlocked).length;
    const weeklyDiffSign = me.weeklyDelta >= 0 ? '+' : '';
    const expandedBadgeId = uiState && uiState.expandedBadgeId;
    const adaptiveLabel = (CQ.DIFFICULTY_META[state.adaptiveDifficulty] || CQ.DIFFICULTY_META.medium).label;

    const activity7d = state.dailyActivity7d || [];
    const maxDayXp = Math.max(250, ...activity7d.map((d) => d.xp));
    const total7dXp = activity7d.reduce((sum, d) => sum + d.xp, 0);

    return `
      <div class="view-profile">
        <!-- PLAYER CARTRIDGE HEADER -->
        <section class="retro-window esports-profile-card">
          <div class="retro-win__bar retro-win__bar--dark">
            <div class="retro-win__title">
              <span class="retro-win__dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <span>PLAYER CARD // ${escapeHtml(me.username.toUpperCase())}</span>
            </div>
            <button class="btn btn--xs btn--coral" data-sign-out="true" title="Одјави се (напредокот останува зачуван)">
              ${CQ.Icons.ui('logOut', 13)} SIGN OUT
            </button>
          </div>

          <div class="profile-card-grid">
            <div class="esports-profile-card__left">
              <div class="player-avatar-frame">${CQ.Icons.avatar(me, 64)}</div>
              <div>
                <div class="player-hud-chips">
                  <span class="arcade-chip arcade-chip--gold tabular">RANK #${me.rank} · GRADE ${me.officialGrade}</span>
                  ${me.isOfficialTop3Percent ? `<span class="arcade-chip arcade-chip--lavender">${CQ.Icons.vanguardDiamond(12)} TOP 3%</span>` : ''}
                  <span class="arcade-chip">CLASS ${escapeHtml(me.classId)}</span>
                </div>
                <h1 class="arcade-title" style="margin-top:8px;">${escapeHtml(me.username)}</h1>
                <p class="muted tabular">LV.${me.level} ${escapeHtml(me.levelTitle)} · ${me.totalXp.toLocaleString()} XP · ${me.accuracy}% ACC</p>
              </div>
            </div>

            <div class="esports-profile-card__right">
              <div class="profile-mini-stat">
                <span class="arcade-lbl">WEEKLY XP</span>
                <strong class="tabular">${me.weeklyXp} XP <em class="${me.weeklyDelta >= 0 ? 'pos' : 'neg'}">(${weeklyDiffSign}${me.weeklyDelta})</em></strong>
              </div>
              <div class="profile-mini-stat">
                <span class="arcade-lbl">TROPHIES</span>
                <strong class="tabular txt-gold">${unlockedCount} / ${evaluated.length}</strong>
              </div>
              <div class="profile-mini-stat">
                <span class="arcade-lbl">NEXT LV (${me.levelProgressPct}%)</span>
                <div class="pixel-bar pixel-bar--sm" style="margin-top:6px;"><div class="pixel-bar__fill pixel-bar__fill--emerald" style="width:${me.levelProgressPct}%"></div></div>
              </div>
            </div>
          </div>
        </section>

        <!-- 4-SLOT ARCADE STATS STRIP -->
        <section class="arcade-stats-strip" aria-label="Статистика за успешноста">
          <div class="arcade-stat-tile">
            <span class="arcade-lbl">ACCURACY</span>
            <strong class="tabular txt-emerald">${me.accuracy}%</strong>
          </div>
          <div class="arcade-stat-tile">
            <span class="arcade-lbl">DRILLS CLEAR</span>
            <strong class="tabular">${solvedDrillsCount}/${totalDrillsCount}</strong>
          </div>
          <div class="arcade-stat-tile">
            <span class="arcade-lbl">BUGS FIXED</span>
            <strong class="tabular txt-gold">${state.mistakesFixedCount || 0}</strong>
          </div>
          <div class="arcade-stat-tile">
            <span class="arcade-lbl">DIFFICULTY</span>
            <strong>${escapeHtml(adaptiveLabel)}</strong>
          </div>
        </section>

        <!-- BLOOM'S TAXONOMY + 7-DAY PIXEL HEATMAP -->
        <section class="arcade-deck-pair">
          <div class="retro-window">
            <div class="retro-win__bar">
              <div class="retro-win__title"><span>BLOOM'S TAXONOMY (6 LEVELS)</span></div>
              <span class="retro-win__meta">SKILL BARS</span>
            </div>
            <div class="retro-win__body bloom-list">
              ${bloomStats.map((b) => `
                <div class="bloom-row">
                  <div class="bloom-row__top">
                    <div>
                      <strong>${escapeHtml(b.label)}</strong>
                      <span class="muted-xs"> — ${escapeHtml(b.activity)}</span>
                    </div>
                    <span class="tabular"><strong>${b.pct}%</strong> <span class="muted-xs">(${b.solved}/${b.total})</span></span>
                  </div>
                  <div class="pixel-bar pixel-bar--sm"><div class="pixel-bar__fill ${b.pct >= 75 ? 'pixel-bar__fill--emerald' : ''}" style="width:${b.pct}%"></div></div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="retro-window">
            <div class="retro-win__bar">
              <div class="retro-win__title"><span>7-DAY ARCADE LOG</span></div>
              <span class="retro-win__meta tabular">+${total7dXp.toLocaleString()} XP</span>
            </div>
            <div class="retro-win__body">
              <div class="heatmap-grid">
                ${activity7d.map((day, idx) => {
                  const ratio = day.xp / maxDayXp;
                  const lvl = day.xp <= 0 ? 0 : ratio < 0.35 ? 1 : ratio < 0.65 ? 2 : ratio < 0.88 ? 3 : 4;
                  const barH = Math.max(16, Math.round(ratio * 100));
                  const isToday = idx === activity7d.length - 1;
                  return `
                    <div class="heatmap-day ${isToday ? 'is-today' : ''}" title="${escapeHtml(day.label)} (${escapeHtml(day.dateStr)}): +${day.xp} XP · ${day.actions} акции">
                      <div class="heatmap-bar-wrap">
                        <div class="heatmap-bar heatmap-lvl-${lvl}" style="height:${barH}%"></div>
                      </div>
                      <div class="heatmap-tile heatmap-lvl-${lvl} tabular">+${day.xp}</div>
                      <span class="heatmap-label">${escapeHtml(day.label)}</span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        </section>

        <!-- TROPHY CASE (INTERACTIVE BADGES) -->
        <div class="arcade-inline-head">
          <h2>TROPHY CABINET (${unlockedCount}/${evaluated.length})</h2>
          <span class="muted-xs">CLICK ANY CARTRIDGE FOR UNLOCK SPECS</span>
        </div>

        <section class="achievements-grid">
          ${evaluated.map((ach) => {
            const isExpanded = expandedBadgeId === ach.id;
            return `
              <article
                class="ach-card interactive-card card-3d ${ach.unlocked ? 'is-unlocked' : 'is-locked'} ${isExpanded ? 'is-expanded' : ''}"
                data-toggle-badge="${ach.id}"
                data-tilt-card="true"
                role="button"
                tabindex="0"
                aria-expanded="${isExpanded ? 'true' : 'false'}"
              >
                <div class="ach-card__top">
                  <span class="ach-icon">${CQ.Icons.ui(ach.icon, 18)}</span>
                  <span class="rarity-pill rarity--${ach.rarity === 'Легендарно' ? 'legendary' : ach.rarity === 'Епско' ? 'epic' : 'common'}">${escapeHtml(ach.rarity)}</span>
                </div>
                <h3>${escapeHtml(ach.name)}</h3>
                <p class="muted">${escapeHtml(ach.desc)}</p>

                <div class="ach-detail-drawer">
                  <div class="ach-progress-meta tabular">
                    <span>${escapeHtml(ach.prog.label)}</span>
                    <strong>${ach.prog.pct}%</strong>
                  </div>
                  <div class="pixel-bar pixel-bar--sm"><div class="pixel-bar__fill ${ach.unlocked ? 'pixel-bar__fill--emerald' : ''}" style="width:${ach.prog.pct}%"></div></div>
                  <p class="ach-req-note">УСЛОВ: ${escapeHtml(ach.prog.req)}</p>
                </div>

                <div class="ach-card__foot tabular">
                  <span class="xp-coin-pill">+${ach.xpReward} XP</span>
                  <span class="ach-status">${ach.unlocked ? '★ UNLOCKED' : `${ach.prog.pct}%`}</span>
                </div>
              </article>
            `;
          }).join('')}
        </section>

        <!-- RECENT BATTLE LOG -->
        <section class="retro-window" style="margin-top:20px;">
          <div class="retro-win__bar">
            <div class="retro-win__title"><span>RECENT QUEST LOG</span></div>
            <span class="retro-win__meta">LIVE SYNC</span>
          </div>
          <div class="retro-win__body activity-feed">
            ${state.activityLog.slice(0, 6).map((item) => `
              <div class="activity-item">
                <span class="activity-dot activity-dot--${item.type || 'xp'}"></span>
                <div class="activity-item__text">
                  <strong>${escapeHtml(item.text)}</strong>
                  <span class="muted-xs">${escapeHtml(item.time)}</span>
                </div>
                ${item.xp > 0 ? `<span class="xp-coin-pill tabular">+${item.xp} XP</span>` : ''}
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;
  };
})(window);
