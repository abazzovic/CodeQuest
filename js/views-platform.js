/**
 * CodeQuest — Почетна (9 теми по Информатика), Drill & Practice Тренер (5 типа задачи),
 * Практични HTML/CSS проекти (Live Sandbox) и Профил & Статистика (Блумова таксономија + 7-дневна карта)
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

  /* ======================== LIVE SPLIT-SCREEN SANDBOX (PRACTICAL PROJECTS) ======================== */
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
      <div class="split-sandbox ${allPassed ? 'is-sandbox-complete' : ''}" data-sandbox-key="${escapeHtml(sandboxKey)}">
        <div class="split-sandbox__bar">
          <div class="split-sandbox__bar-left">
            <span class="sandbox-label">${CQ.Icons.ui('code', 14)} ${escapeHtml(title || 'Интерактивен HTML / CSS едитор')}</span>
            <span class="sandbox-hint">Tab вовлекува · Ctrl+Enter проверува</span>
          </div>
          <div class="split-sandbox__bar-right">
            <div class="preview-toggle" role="group" aria-label="Режим на преглед">
              <button class="preview-toggle__btn ${previewMode !== 'target' ? 'is-active' : ''}" data-preview-mode="live" data-sandbox-key="${escapeHtml(sandboxKey)}">
                Резултат во живо
              </button>
              <button class="preview-toggle__btn ${previewMode === 'target' ? 'is-active' : ''}" data-preview-mode="target" data-sandbox-key="${escapeHtml(sandboxKey)}">
                ${CQ.Icons.ui('eye', 12)} Целен изглед
              </button>
            </div>
            <button class="btn btn--xs btn--subtle" data-reset-sandbox="${escapeHtml(sandboxKey)}" title="Врати почетен код">
              ${CQ.Icons.ui('refresh', 12)} Ресетирај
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
                <span class="chrome-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="preview-mode-tag" id="mode-tag-${escapeHtml(sandboxKey)}">
                  ${previewMode === 'target' ? 'Референтен целен изглед' : 'Преглед во прелистувач'}
                </span>
              </div>
              <iframe class="sandbox-iframe" id="iframe-${escapeHtml(sandboxKey)}" sandbox="" title="${escapeHtml(title || 'Преглед во живо')}"></iframe>
            </div>

            <div class="goal-checklist" id="checks-${escapeHtml(sandboxKey)}">
              <div class="goal-checklist__head">
                <strong>Автоматски проверки</strong>
                <span class="goal-count tabular ${passedCount === checks.length ? 'is-all-done' : ''}" id="check-count-${escapeHtml(sandboxKey)}">
                  ${passedCount}/${checks.length} поминати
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
            ? `<span class="claimed-tag">${CQ.Icons.ui('checkCircle', 15)} Завршено — XP доделени (Режим за повторување)</span>`
            : `<span class="muted-xs">Помини ги сите проверки за да освоиш XP награда.</span>`}
          <button class="btn btn--primary" ${actionBtnId ? `id="${actionBtnId}"` : ''} ${actionDataAttr}>
            ${CQ.Icons.ui('check', 15)} ${escapeHtml(actionLabel)}
          </button>
        </div>
      </div>
    `;
  }

  /* ======================== 1. ПОЧЕТНА (9 ТЕМИ + СТАТУС + МИСИИ) ======================== */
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

    return `
      <div class="view-dashboard">
        <!-- Заглавие и брзи акции -->
        <section class="hero-action-card" aria-label="Избери тема за вежбање">
          <div class="hero-action-card__main">
            <div class="hero-action-card__top">
              <span class="eyebrow-pill">Информатика · 15–18 години</span>
              <span class="diff-pill diff-pill--medium">Drill &amp; Practice</span>
              <span class="xp-amber-pill tabular">${CQ.Icons.ui('bolt', 12)} Адаптивно: ${diffLabel}</span>
            </div>
            <h1 class="hero-action-card__title">Избери тема за вежбање</h1>
            <p class="hero-action-card__desc">
              Утврди го знаењето по информатика преку повторување, непосредна повратна информација и прилагодлива тежина.
            </p>
            <div class="hero-action-card__progress">
              <div class="hero-action-card__progress-meta tabular">
                <span>Вкупен напредок низ 9 теми</span>
                <strong>${solvedTotal} / ${totalQuestions} задачи (${overallMasteryPct}%)</strong>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${overallMasteryPct}%"></div>
              </div>
            </div>
          </div>

          <div class="hero-action-card__cta">
            <button class="btn btn--primary btn--lg" data-start-drill="random">
              ${CQ.Icons.ui('play', 15)} Случаен квиз
            </button>
            <button class="btn ${mistakeCount > 0 ? 'btn--emerald' : 'btn--subtle'} btn--sm" data-start-drill="mistakes" ${mistakeCount === 0 ? 'disabled' : ''}>
              ${CQ.Icons.ui('refresh', 14)} Повтори грешки (${mistakeCount})
            </button>
          </div>
        </section>

        <!-- Компактен Статус-појас (4 клучни метрики) -->
        <section class="status-strip" aria-label="Личен статус">
          <div class="status-strip__cell">
            <span class="status-strip__label">Моментален ранг</span>
            <div class="status-strip__val tabular">
              <strong>#${me.rank}</strong>
              ${me.rankDelta > 0
                ? `<span class="delta delta--up">${CQ.Icons.ui('arrowUp', 12)}+${me.rankDelta}</span>`
                : `<span class="muted-xs">${escapeHtml(me.classId)}</span>`}
            </div>
          </div>

          <div class="status-strip__cell">
            <span class="status-strip__label">Официјална оценка</span>
            <div class="status-strip__val tabular">
              <strong>Оценка ${me.officialGrade}</strong>
              <span class="grade-dot grade-dot--${me.officialGrade}">${me.isOfficialTop3Percent ? 'Топ 3%' : me.officialRank <= 5 ? 'Топ 5' : 'Знаење'}</span>
            </div>
          </div>

          <div class="status-strip__cell">
            <span class="status-strip__label">Серија (Streak)</span>
            <div class="status-strip__val tabular">
              <span class="streak-accent">${CQ.Icons.ui('flame', 17)}</span>
              <strong>${me.streak} дена</strong>
              <span class="muted-xs">${streakInfo.mult > 1 ? `+${Math.round((streakInfo.mult - 1) * 100)}% XP` : 'Вежбај'}</span>
            </div>
          </div>

          <div class="status-strip__cell ${customRival ? 'status-strip__cell--rival' : ''}">
            <span class="status-strip__label">
              ${customRival ? `Активен ривал (#${customRival.rank})` : targetRival ? `До ранг #${targetRival.rank}` : 'Водство'}
            </span>
            <div class="status-strip__val tabular">
              ${targetRival && targetRival.totalXp >= me.totalXp
                ? `<strong>${rivalXpGap.toLocaleString()} XP</strong><button class="inline-inspect-link" data-inspect-student="${targetRival.id}">против ${escapeHtml(targetRival.username)}</button>`
                : `<strong>#1 Вкупно</strong><span class="delta delta--up">Оценка 10</span>`}
            </div>
          </div>
        </section>

        <!-- Мрежа од 9 теми по Информатика -->
        <section class="topics-section" aria-label="Теми по Информатика">
          <div class="section-inline-head">
            <h2>Теми по Информатика (9 области)</h2>
            <span class="muted-xs">Кликни на тема за да започнеш Drill &amp; Practice сесија</span>
          </div>
          <div class="topics-grid">
            ${topics.map((t) => `
              <article class="topic-card interactive-card topic-card--${t.accent}" data-start-topic="${t.id}" role="button" tabindex="0">
                <div class="topic-card__top">
                  <span class="topic-card__icon">${CQ.Icons.ui(t.icon, 18)}</span>
                  <div class="topic-card__badges">
                    ${t.mistakes > 0 ? `<span class="topic-mistake-tag tabular">${t.mistakes} грешки</span>` : ''}
                    <span class="topic-pct-tag tabular ${t.pct === 100 ? 'is-complete' : ''}">${t.pct}%</span>
                  </div>
                </div>
                <h3 class="topic-card__title">${escapeHtml(t.name)}</h3>
                <p class="topic-card__desc">${escapeHtml(t.desc)}</p>
                <div class="topic-card__foot">
                  <div class="topic-card__progress-meta tabular">
                    <span>Напредок: <strong>${t.pct}%</strong></span>
                    <span class="muted-xs">${t.solved}/${t.total} задачи</span>
                  </div>
                  <div class="mini-track">
                    <div class="mini-fill ${t.pct === 100 ? 'mini-fill--emerald' : ''}" style="width:${t.pct}%"></div>
                  </div>
                </div>
              </article>
            `).join('')}
          </div>
        </section>

        <!-- Дневни мисии & Блиски ученици -->
        <section class="dashboard-pair" aria-label="Дневни мисии и близок пласман">
          <div class="panel-card">
            <div class="panel-card__head">
              <h2>${CQ.Icons.ui('calendar', 16)} Дневни мисии</h2>
              <span class="muted-xs">Кликни за вежбање или награда</span>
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
                    : task.targetType === 'mistakes'
                      ? `data-start-drill="mistakes"`
                      : task.targetType === 'hard'
                        ? `data-start-drill-diff="hard"`
                        : `data-start-drill="random"`;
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
                        ? `<span class="claimed-tag">Преземено</span>`
                        : ready
                          ? `<span class="btn btn--sm btn--emerald">Земи XP</span>`
                          : `<span class="btn btn--sm btn--subtle tabular">${prog.count}/${task.targetCount} ${CQ.Icons.ui('arrowRight', 12)}</span>`}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-card__head">
              <h2>${CQ.Icons.ui('trophy', 16)} Ученици околу тебе</h2>
              <button class="link-btn" data-nav="leaderboard">Цела ранг-листа ${CQ.Icons.ui('arrowRight', 13)}</button>
            </div>

            <div class="nearby-list">
              ${nearbyThree.map((stu) => {
                const isMe = stu.id === me.id;
                const isRival = state.rivalStudentId === stu.id;
                const diffFromMe = stu.totalXp - me.totalXp;
                return `
                  <div class="nearby-row interactive-row ${isMe ? 'is-me' : ''} ${isRival ? 'is-rival' : ''}" data-inspect-student="${stu.id}" role="button" tabindex="0" title="Кликни за споредба">
                    <span class="nearby-row__rank tabular">${CQ.Icons.rankIndicator(stu.rank, 18)} ${stu.rank <= 5 ? `#${stu.rank}` : ''}</span>
                    ${CQ.Icons.avatar(stu, 34)}
                    <div class="nearby-row__info">
                      <div class="nearby-row__name">
                        <strong>${escapeHtml(stu.username)}</strong>
                        ${isMe ? '<span class="you-pill">ТИ</span>' : ''}
                        ${isRival ? '<span class="rival-pill">РИВАЛ</span>' : ''}
                      </div>
                      <span class="muted-xs tabular">Оценка ${stu.officialGrade} · ${stu.accuracy}% точност</span>
                    </div>
                    <div class="nearby-row__right tabular">
                      <strong>${stu.totalXp.toLocaleString()} XP</strong>
                      <span class="nearby-gap ${isMe ? 'is-self' : diffFromMe > 0 ? 'is-ahead' : 'is-behind'}">
                        ${isMe ? 'Твоја позиција' : diffFromMe > 0 ? `+${diffFromMe} пред тебе` : `${Math.abs(diffFromMe)} зад тебе`}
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

  /* ======================== 2. ВЕЖБАЈ (DRILL & PRACTICE + ПРАКТИЧНИ ПРОЕКТИ) ======================== */
  CQ.renderLearnView = function (state, uiState) {
    const tab = uiState.learnTab || 'drill';
    const mistakeCount = (state.drillMistakes || []).length;
    const combo = state.comboStreak || 0;

    // Active Drill session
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
          <div class="panel-card drill-empty-card">
            <span class="drill-empty-icon">${CQ.Icons.ui('checkCircle', 32)}</span>
            <h2>Немаш непоправени грешки!</h2>
            <p class="muted">Сите претходни грешки се успешно совладани. Продолжи со случаен микс или избери тема.</p>
            <div class="drill-empty-actions">
              <button class="btn btn--primary" data-start-drill="random">${CQ.Icons.ui('play', 14)} Случаен квиз</button>
              <button class="btn btn--subtle" data-nav="dashboard">Назад кон 9-те теми</button>
            </div>
          </div>
        `;
      }

      if (session.finished || !q) {
        const total = Math.max(1, session.queue.length);
        const sessPct = Math.round((session.correctCount / total) * 100);
        return `
          <div class="panel-card drill-summary-card reveal-anim">
            <span class="drill-empty-icon">${CQ.Icons.trophy('gold', 34)}</span>
            <h2>Сесијата е завршена!</h2>
            <p class="muted">Одлично вежбање — твојот напредок и ранг-листата се ажурирани во живо.</p>
            <div class="drill-summary-stats tabular">
              <div><span>Точни одговори</span><strong>${session.correctCount} / ${total} (${sessPct}%)</strong></div>
              <div><span>Освоени XP</span><strong>+${session.earnedXp} XP</strong></div>
              <div><span>Адаптивно ниво</span><strong>${adaptiveDiffLabel}</strong></div>
            </div>
            <div class="drill-empty-actions">
              <button class="btn btn--primary" data-restart-drill="true">${CQ.Icons.ui('refresh', 14)} Нова сесија</button>
              <button class="btn btn--subtle" data-start-drill="random">Случаен микс</button>
              ${mistakeCount > 0 ? `<button class="btn btn--emerald" data-start-drill="mistakes">Повтори грешки (${mistakeCount})</button>` : ''}
              <button class="btn btn--subtle" data-nav="leaderboard">Види ранг-листа</button>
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
          ${q.code ? `<pre class="code-mini"><code>${CQ.highlightCode(q.code)}</code></pre>` : ''}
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
                  <span>${escapeHtml(opt)}</span>
                  <span class="option-num-hint tabular">${idx + 1}</span>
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
              <strong>Точно</strong>
              <span class="option-num-hint tabular">1</span>
            </button>
            <button class="tf-btn ${draftAns === false ? 'is-staged' : ''} ${fb && fb.kind === 'success' && q.correctBool === false ? 'is-correct' : ''}" data-select-drill-answer="false" ${cooldownSec > 0 ? 'disabled' : ''}>
              ${CQ.Icons.ui('xCircle', 18)}
              <strong>Неточно</strong>
              <span class="option-num-hint tabular">2</span>
            </button>
          </div>
        `;
      } else if (q.type === 'fill') {
        inputUi = `
          ${q.code ? `<pre class="code-mini"><code>${CQ.highlightCode(q.code)}</code></pre>` : ''}
          <div class="fill-input-wrap">
            <label for="drill-fill-input" class="muted-xs">Внеси го делот од кодот што недостасува:</label>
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
            <div class="debug-code-box__head">Кликни на редот каде се наоѓа грешката:</div>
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
                  ${selected ? '<span class="debug-pick-tag">Избрано</span>' : ''}
                </button>
              `;
            }).join('')}
          </div>
        `;
      }

      const canCheck = cooldownSec === 0 && draftAns !== null && draftAns !== undefined && String(draftAns).trim() !== '';
      const stagingClass = fb ? `is-staging-feedback pose-${fb.kind === 'success' ? 'success' : fb.kind === 'error' ? 'error' : 'idle'}` : 'pose-idle';

      return `
        <article class="panel-card drill-card ${stagingClass}">
          <div class="drill-card__header">
            <div class="drill-card__meta">
              <span class="eyebrow-pill">CodeQuest · ${escapeHtml(topicObj.shortName)}</span>
              <span class="diff-pill diff-pill--${q.difficulty}">${diffMeta.label}</span>
              <span class="task-type-pill">${CQ.Icons.ui(typeMeta.icon, 12)} ${typeMeta.label}</span>
              <span class="bloom-pill" title="Блумова таксономија: ${escapeHtml(bloomObj.activity)}">Блум: ${escapeHtml(bloomObj.label)}</span>
              ${isRetrySimilar ? '<span class="similar-retry-pill">Слична задача за утврдување</span>' : ''}
            </div>
            <div class="drill-card__counter tabular">
              <span>Прашање <strong>${session.index + 1}</strong> од <strong>${session.queue.length}</strong></span>
              <span class="xp-amber-pill">+${diffMeta.xp} XP</span>
            </div>
          </div>

          <div class="progress-track" style="margin-bottom:18px;">
            <div class="progress-fill" style="width:${progPct}%"></div>
          </div>

          <h2 class="drill-prompt">${escapeHtml(q.prompt)}</h2>

          ${inputUi}

          ${showHint ? `
            <div class="drill-hint-box reveal-anim">
              ${CQ.Icons.ui('info', 15)}
              <div><strong>Помош (Hint):</strong> ${escapeHtml(q.hint)}</div>
            </div>
          ` : ''}

          ${cooldownSec > 0 ? `
            <div class="ex-feedback ex-feedback--cooldown reveal-anim">
              <div class="ex-feedback__title">${CQ.Icons.ui('lock', 14)} <strong class="tabular">Пауза за размислување (${cooldownSec}с)</strong></div>
              <p>Прочитај ја помошта и објаснувањето пред следниот обид.</p>
              <div class="hint-line"><strong>Помош:</strong> ${escapeHtml(q.hint)}</div>
            </div>
          ` : fb ? `
            <div class="ex-feedback ex-feedback--${fb.kind} reveal-anim">
              <strong>${escapeHtml(fb.title)}</strong>
              <p>${escapeHtml(fb.detail)}</p>
              ${fb.adaptiveNotice ? `<div class="adaptive-note">${CQ.Icons.ui('sliders', 13)} ${escapeHtml(fb.adaptiveNotice)}</div>` : ''}
              ${fb.similarQueued ? `<div class="similar-note">${CQ.Icons.ui('refresh', 13)} Додадена е слична задача веднаш потоа за целосно совладување!</div>` : ''}
            </div>
          ` : ''}

          <div class="drill-card__footer">
            <button class="btn btn--subtle btn--sm" id="btn-toggle-hint">
              ${CQ.Icons.ui('info', 14)} ${showHint ? 'Скриј помош' : 'Прикажи помош (Hint)'}
            </button>

            <div class="drill-card__actions">
              ${fb && (fb.kind === 'success' || fb.kind === 'info')
                ? `<button class="btn btn--primary" id="btn-next-drill">
                     ${session.index + 1 < session.queue.length ? `Следно прашање ${CQ.Icons.ui('arrowRight', 14)}` : 'Заврши сесија'}
                   </button>`
                : `
                  ${fb && fb.kind === 'error' && fb.similarQueued ? `<button class="btn btn--subtle" id="btn-next-drill">Премини на слична задача ${CQ.Icons.ui('arrowRight', 14)}</button>` : ''}
                  <button class="btn btn--primary" id="btn-check-drill" ${canCheck ? '' : 'disabled'}>
                    Провери одговор
                  </button>
                `}
            </div>
          </div>
        </article>
      `;
    }

    return `
      <div class="view-learn">
        <header class="section-topbar">
          <div>
            <h1 class="page-title">Вежбање — Drill &amp; Practice</h1>
            <p class="page-subtitle">5 типови интерактивни задачи, адаптивна тежина, повторување грешки и преглед во живо.</p>
          </div>
          <div class="segmented-tabs" role="tablist" aria-label="Режими за вежбање">
            <button class="seg-tab ${tab === 'drill' ? 'is-active' : ''}" data-learn-tab="drill">
              ${CQ.Icons.ui('layers', 14)} Drill &amp; Practice
            </button>
            <button class="seg-tab ${tab === 'projects' ? 'is-active' : ''}" data-learn-tab="projects">
              ${CQ.Icons.ui('code', 14)} Практични проекти <span class="tab-count tabular">${state.completedProjects.length}/${CQ.PROJECTS.length}</span>
            </button>
          </div>
        </header>

        ${tab === 'drill' ? `
          <div class="drill-controls-bar">
            <div class="drill-controls-left">
              <div class="drill-select-wrap">
                <label for="drill-topic-select" class="muted-xs">Тема:</label>
                <select id="drill-topic-select">
                  ${CQ.TOPICS.map((t) => {
                    const p = CQ.getTopicProgress(state, t.id);
                    return `<option value="${t.id}" ${session.mode === 'topic' && session.topicId === t.id ? 'selected' : ''}>${escapeHtml(t.name)} (${p.pct}%)</option>`;
                  }).join('')}
                </select>
              </div>

              <button class="filter-pill ${session.mode === 'random' ? 'is-active' : ''}" data-start-drill="random">
                ${CQ.Icons.ui('refresh', 13)} Случаен избор
              </button>

              <button class="filter-pill ${session.mode === 'mistakes' ? 'is-active' : ''}" data-start-drill="mistakes">
                ${CQ.Icons.ui('alertCircle', 13)} Повтори грешки <span class="tabular">(${mistakeCount})</span>
              </button>
            </div>

            <div class="drill-controls-right">
              <div class="diff-filter-pills" role="group" aria-label="Ниво на тежина">
                <button class="filter-pill ${session.difficulty === 'adaptive' ? 'is-active' : ''}" data-drill-diff="adaptive" title="Автоматски приспособува тежина според знаењето">
                  Адаптивно (${adaptiveDiffLabel})
                </button>
                <button class="filter-pill ${session.difficulty === 'easy' ? 'is-active' : ''}" data-drill-diff="easy">Лесно</button>
                <button class="filter-pill ${session.difficulty === 'medium' ? 'is-active' : ''}" data-drill-diff="medium">Средно</button>
                <button class="filter-pill ${session.difficulty === 'hard' ? 'is-active' : ''}" data-drill-diff="hard">Напредно</button>
              </div>

              <div class="combo-pill ${combo >= 2 ? 'is-hot' : ''}" id="combo-streak-pill" title="Последователни точни одговори од прв обид">
                ${CQ.Icons.ui('flame', 14)}
                <span class="tabular">${combo}x Серија</span>
              </div>
            </div>
          </div>

          <div class="kbd-hint-bar">
            ${CQ.Icons.ui('keyboard', 14)}
            <span>Кратенки: <kbd>1</kbd>–<kbd>4</kbd> или <kbd>A</kbd>–<kbd>D</kbd> за избор · <kbd>Enter</kbd> за „Провери одговор“ / „Следно прашање“ · <kbd>H</kbd> за помош.</span>
          </div>

          ${renderDrillQuestionCard()}
        ` : `
          <section class="panel-card project-workbench">
            <div class="panel-card__head">
              <div>
                <div class="eyebrow-row">
                  <span class="diff-pill diff-pill--project">Практичен код-проект (HTML/CSS)</span>
                  <span class="xp-amber-pill tabular">+${project.xp} XP</span>
                </div>
                <h2>${escapeHtml(project.title)}</h2>
                <p class="muted">${escapeHtml(project.brief)}</p>
              </div>
              <div class="project-switcher">
                ${CQ.PROJECTS.map((p, i) => `
                  <button class="filter-pill ${p.id === project.id ? 'is-active' : ''}" data-select-project="${p.id}">
                    Проект ${i + 1}${state.completedProjects.includes(p.id) ? ` ${CQ.Icons.ui('check', 12)}` : ''}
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
              actionLabel: projDone ? 'Повторна проверка (Вежба)' : `Провери проект и земи +${project.xp} XP`,
              title: `Код-едитор · ${project.title}`
            })}
          </section>
        `}
      </div>
    `;
  };

  /* ======================== 3. ПРОФИЛ & СТАТИСТИКА (БЛУМ + 9 ТЕМИ + 7-ДНЕВНА КАРТА + БЕЏЕВИ) ======================== */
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
        <section class="esports-profile-card">
          <div class="esports-profile-card__left">
            ${CQ.Icons.avatar(me, 64)}
            <div>
              <div class="rank-tag-row">
                <span class="rank-esports-tag tabular">РАНГ #${me.rank} · ОЦЕНКА ${me.officialGrade}</span>
                ${me.isOfficialTop3Percent ? `<span class="vanguard-inline">${CQ.Icons.vanguardDiamond(12)} ТОП 3% ПРИЗНАНИЕ</span>` : ''}
                <span class="class-chip">Клас ${escapeHtml(me.classId)}</span>
              </div>
              <h1 class="page-title" style="margin-top:4px;">${escapeHtml(me.username)}</h1>
              <p class="muted tabular">Ниво ${me.level} · ${escapeHtml(me.levelTitle)} · ${me.totalXp.toLocaleString()} XP · ${me.accuracy}% точност</p>
            </div>
          </div>

          <div class="esports-profile-card__right">
            <div class="profile-mini-stat">
              <span class="muted-xs">Неделен напредок</span>
              <strong class="tabular">${me.weeklyXp} XP <em class="${me.weeklyDelta >= 0 ? 'pos' : 'neg'}">(${weeklyDiffSign}${me.weeklyDelta})</em></strong>
            </div>
            <div class="profile-mini-stat">
              <span class="muted-xs">Освоени награди</span>
              <strong class="tabular">${unlockedCount} / ${evaluated.length}</strong>
            </div>
            <div class="profile-mini-stat">
              <span class="muted-xs">Следно ниво (${me.levelProgressPct}%)</span>
              <div class="mini-track" style="margin-top:6px;"><div class="mini-fill" style="width:${me.levelProgressPct}%"></div></div>
            </div>
          </div>
          <div class="profile-signout-col">
            <button class="btn btn--sm btn--subtle" data-sign-out="true" title="Одјави се (напредокот останува зачуван)">
              ${CQ.Icons.ui('logOut', 14)} Одјава
            </button>
          </div>
        </section>

        <!-- Статистика за успешноста -->
        <section class="status-strip" style="margin-bottom:16px;" aria-label="Статистика за успешноста">
          <div class="status-strip__cell">
            <span class="status-strip__label">Точност на одговори</span>
            <div class="status-strip__val tabular"><strong>${me.accuracy}%</strong><span class="muted-xs">прецизност</span></div>
          </div>
          <div class="status-strip__cell">
            <span class="status-strip__label">Совладани задачи</span>
            <div class="status-strip__val tabular"><strong>${solvedDrillsCount}/${totalDrillsCount}</strong><span class="muted-xs">${Math.round((solvedDrillsCount / Math.max(1, totalDrillsCount)) * 100)}%</span></div>
          </div>
          <div class="status-strip__cell">
            <span class="status-strip__label">Поправени грешки</span>
            <div class="status-strip__val tabular"><strong>${state.mistakesFixedCount || 0}</strong><span class="muted-xs">${(state.drillMistakes || []).length} активни</span></div>
          </div>
          <div class="status-strip__cell">
            <span class="status-strip__label">Адаптивна тежина</span>
            <div class="status-strip__val"><strong>${adaptiveLabel}</strong><span class="muted-xs">автоматски</span></div>
          </div>
        </section>

        <!-- Педагошки цели според Блумовата таксономија + 7-дневна активност -->
        <section class="dashboard-pair" style="margin-bottom:16px;">
          <div class="panel-card">
            <div class="panel-card__head">
              <h3>${CQ.Icons.ui('target', 16)} Блумова таксономија (6 нивоа)</h3>
              <span class="muted-xs">Когнитивен напредок</span>
            </div>
            <div class="bloom-list">
              ${bloomStats.map((b) => `
                <div class="bloom-row">
                  <div class="bloom-row__top">
                    <div>
                      <strong>${escapeHtml(b.label)}</strong>
                      <span class="muted-xs"> — ${escapeHtml(b.activity)}</span>
                    </div>
                    <span class="tabular"><strong>${b.pct}%</strong> <span class="muted-xs">(${b.solved}/${b.total})</span></span>
                  </div>
                  <div class="mini-track"><div class="mini-fill ${b.pct >= 75 ? 'mini-fill--emerald' : ''}" style="width:${b.pct}%"></div></div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-card__head">
              <h3>${CQ.Icons.ui('flame', 16)} 7-дневна активност</h3>
              <span class="muted-xs tabular"><strong>${total7dXp.toLocaleString()} XP</strong> последни 7 дена</span>
            </div>
            <div class="heatmap-grid">
              ${activity7d.map((day, idx) => {
                const ratio = day.xp / maxDayXp;
                const lvl = day.xp <= 0 ? 0 : ratio < 0.35 ? 1 : ratio < 0.65 ? 2 : ratio < 0.88 ? 3 : 4;
                const barH = Math.max(16, Math.round(ratio * 100));
                const isToday = idx === activity7d.length - 1;
                return `
                  <div class="heatmap-day ${isToday ? 'is-today' : ''}" title="${escapeHtml(day.label)} (${escapeHtml(day.dateStr)}): +${day.xp} XP · ${day.actions} активности">
                    <div class="heatmap-bar-wrap">
                      <div class="heatmap-bar heatmap-lvl-${lvl}" style="height:${barH}%"></div>
                    </div>
                    <div class="heatmap-tile heatmap-lvl-${lvl} tabular">+${day.xp}</div>
                    <span class="heatmap-label">${escapeHtml(day.label)}</span>
                    <span class="heatmap-sub tabular">${day.actions} зад.</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </section>

        <!-- Интерактивни достигнувања (Беџеви) -->
        <div class="section-inline-head">
          <h3>Достигнувања и награди (Achievements)</h3>
          <span class="muted-xs">Кликни на награда за детали и напредок</span>
        </div>

        <section class="achievements-grid">
          ${evaluated.map((ach) => {
            const isExpanded = expandedBadgeId === ach.id;
            return `
              <article
                class="panel-card ach-card interactive-card card-3d ${ach.unlocked ? 'is-unlocked' : 'is-locked'} ${isExpanded ? 'is-expanded' : ''}"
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
                  <div class="mini-track"><div class="mini-fill ${ach.unlocked ? 'mini-fill--emerald' : ''}" style="width:${ach.prog.pct}%"></div></div>
                  <p class="ach-req-note">Услов: ${escapeHtml(ach.prog.req)}</p>
                </div>

                <div class="ach-card__foot tabular">
                  <span class="xp-amber-pill">+${ach.xpReward} XP</span>
                  <span class="ach-status">${ach.unlocked ? `${CQ.Icons.ui('check', 13)} Отклучено` : `${ach.prog.pct}%`}</span>
                </div>
              </article>
            `;
          }).join('')}
        </section>

        <section class="panel-card" style="margin-top:16px;">
          <div class="panel-card__head">
            <h3>${CQ.Icons.ui('bolt', 16)} Последна активност</h3>
            <span class="muted-xs">Синхронизирано во живо со ранг-листата</span>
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
