/**
 * CodeQuest — Интерактивна ранг-листа, систем на оценки (6–10), сортирање и Quick-Inspect споредба (МК)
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
            <span class="rival-alert__icon">${CQ.Icons.ui('swords', 16)}</span>
            <p class="tabular">
              <strong>Активен ривал:</strong> Ти недостигаат <strong>${gap.toLocaleString()} XP</strong> за да го престигнеш
              <strong>${escapeHtml(customRival.username)}</strong> (Ранг #${customRival.officialRank}, Оценка ${customRival.officialGrade}).
            </p>
          </div>
          <div class="rival-alert__actions">
            <button class="btn btn--sm btn--subtle" data-inspect-student="${customRival.id}">Спореди</button>
            <button class="btn btn--sm btn--primary" data-start-drill="random">
              ${CQ.Icons.ui('code', 14)} Вежбај и престигни
            </button>
          </div>
        </section>
      `;
    }

    if (!above) {
      return `
        <section class="rival-alert rival-alert--champion" aria-label="Шампионски статус">
          <div class="rival-alert__left">
            <span class="rival-alert__icon">${CQ.Icons.trophy('gold', 18)}</span>
            <p class="tabular">
              <strong>Го држиш 1. место (Оценка 10).</strong>
              Одржувај ја точноста од ${me.accuracy}% и серијата од ${me.streak} дена за да го задржиш Златниот трофеј.
            </p>
          </div>
          <button class="btn btn--sm btn--subtle" data-start-drill="random">Продолжи со вежбање</button>
        </section>
      `;
    }

    return `
      <section class="rival-alert" aria-label="Известување за ривал">
        <div class="rival-alert__left">
          <span class="rival-alert__mascot">${CQ.Mascot ? CQ.Mascot.renderSvg({ state: 'idle', size: 38 }) : CQ.Icons.ui('target', 16)}</span>
          <p class="tabular">
            <strong>Близу си до престигнување:</strong> Само <strong>${xpToNextRank.toLocaleString()} XP</strong> зад
            <strong>${escapeHtml(above.username)}</strong> за <strong>Ранг #${above.rank}</strong> — ${escapeHtml(quickTip)}
          </p>
        </div>
        <div class="rival-alert__actions">
          <button class="btn btn--sm btn--subtle" data-inspect-student="${above.id}">Спореди</button>
          <button class="btn btn--sm btn--primary" data-start-drill="random">
            ${CQ.Icons.ui('code', 14)} Престигни сега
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
              ${CQ.Icons.trophy('gold', 14)}
              <strong>Неделен Топ 5</strong> = Неделен бонус (+40 до +150 XP)
            </span>
            <span class="grading-strip__sep" aria-hidden="true"></span>
            <span class="grading-strip__item muted-xs">
              Официјалните оценки (6–10) секогаш го следат Вкупниот пласман
            </span>
          ` : `
            <span class="grading-strip__item">
              ${CQ.Icons.trophy('gold', 14)}
              <strong>#1 место</strong> = Оценка 10
            </span>
            <span class="grading-strip__sep" aria-hidden="true"></span>
            <span class="grading-strip__item">
              ${CQ.Icons.trophy('silver', 14)}
              <strong>#2–#5 место</strong> = Оценка 9
            </span>
            <span class="grading-strip__sep" aria-hidden="true"></span>
            <span class="grading-strip__item">
              ${CQ.Icons.vanguardDiamond(14)}
              <strong>Топ 3% (#1–#${top3Count})</strong> = Посебно признание (+250 XP)
            </span>
            <span class="grading-strip__sep" aria-hidden="true"></span>
            <span class="grading-strip__item muted-xs">
              ${CQ.Icons.ui('shield', 13)} Автоматско рангирање · 0 XP за погодување
            </span>
          `}
        </div>
        <button class="link-btn" data-lb-tab="rules">Правила и XP ${CQ.Icons.ui('arrowRight', 12)}</button>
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
    const xpLabel = isWeekly ? 'Неделни XP' : 'Вкупно XP';

    function podiumCard(stu, placeClass, metal, rankNum) {
      if (!stu) return '';
      const isMe = stu.id === CQ.App.state.activeStudentId;
      const isRival = stu.id === CQ.App.state.rivalStudentId;
      const tagText = isWeekly
        ? `НЕДЕЛЕН #${rankNum} · +${stu.weeklyBonusXp} БОНУС`
        : `РАНГ #${rankNum} · ОЦЕНКА ${stu.officialGrade}`;

      return `
        <article class="podium-card interactive-card card-3d podium-card--${placeClass} ${isMe ? 'is-me' : ''} ${isRival ? 'is-rival' : ''}" data-inspect-student="${stu.id}" data-tilt-card="true" role="button" tabindex="0" title="Кликни за споредба на статистика">
          <div class="podium-card__top">
            <span class="rank-esports-tag rank-esports-tag--${placeClass} tabular">
              ${CQ.Icons.trophy(metal, 14)} ${tagText}
            </span>
            ${(!isWeekly && stu.isTop3Percent) ? `<span class="vanguard-inline" title="Топ 3% Посебно признание">${CQ.Icons.vanguardDiamond(12)} ТОП 3%</span>` : ''}
            ${isWeekly ? `<span class="grade-pill grade-pill--${stu.officialGrade} tabular">Оц. ${stu.officialGrade}</span>` : ''}
          </div>

          <div class="podium-card__identity">
            ${CQ.Icons.avatar(stu, 44)}
            <div class="podium-card__identity-text">
              <div class="podium-card__name-row">
                <h3 class="podium-card__name">${escapeHtml(stu.username)}</h3>
                ${isMe ? '<span class="you-pill">ТИ</span>' : ''}
                ${isRival ? '<span class="rival-pill">РИВАЛ</span>' : ''}
              </div>
              <p class="podium-card__meta">Клас ${escapeHtml(stu.classId)} · Ниво ${stu.level} ${escapeHtml(stu.levelTitle)}</p>
            </div>
          </div>

          <div class="podium-card__xp tabular">
            <strong>${stu.metricXp.toLocaleString()}</strong>
            <span>${xpLabel}</span>
          </div>

          <div class="podium-card__stats tabular">
            <div><span>Задачи</span><strong>${stu.lessonsCompleted}/${stu.totalLessons}</strong></div>
            <div><span>Точност</span><strong>${stu.accuracy}%</strong></div>
            <div><span>Серија</span><strong>${stu.streak}д</strong></div>
          </div>
        </article>
      `;
    }

    function eliteCard(stu, rankNum, badgeTitle) {
      if (!stu) return '';
      const isMe = stu.id === CQ.App.state.activeStudentId;
      const isRival = stu.id === CQ.App.state.rivalStudentId;
      return `
        <article class="elite-card interactive-card elite-card--rank${rankNum} ${isMe ? 'is-me' : ''} ${isRival ? 'is-rival' : ''}" data-inspect-student="${stu.id}" role="button" tabindex="0" title="Кликни за споредба">
          <div class="elite-card__badge">${CQ.Icons.specialBadge(rankNum, 28)}</div>
          <div class="elite-card__avatar">${CQ.Icons.avatar(stu, 36)}</div>
          <div class="elite-card__info">
            <div class="elite-card__title-row">
              <strong>${escapeHtml(stu.username)}</strong>
              ${isMe ? '<span class="you-pill">ТИ</span>' : ''}
              ${isRival ? '<span class="rival-pill">РИВАЛ</span>' : ''}
              <span class="special-tag">${isWeekly ? `НЕДЕЛЕН БОНУС +${stu.weeklyBonusXp} XP` : badgeTitle}</span>
              <span class="grade-pill grade-pill--${stu.officialGrade} tabular">ОЦЕНКА ${stu.officialGrade}</span>
            </div>
            <div class="elite-card__sub tabular">
              Клас ${escapeHtml(stu.classId)} · Ниво ${stu.level} · ${stu.lessonsCompleted}/${stu.totalLessons} целини · ${stu.accuracy}% точност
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
      <section class="top5-section" aria-label="Топ 5 ученици">
        <div class="podium-grid">
          ${podiumCard(first, 'first', 'gold', 1)}
          ${podiumCard(second, 'second', 'silver', 2)}
          ${podiumCard(third, 'third', 'bronze', 3)}
        </div>

        ${(fourth || fifth) ? `
          <div class="elite-grid">
            ${eliteCard(fourth, 4, '4. МЕСТО · ЕЛИТНА ЗНАЧКА')}
            ${eliteCard(fifth, 5, '5. МЕСТО · ПОЧЕСНА ЗНАЧКА')}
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
        ? `<span class="trend trend--up tabular" title="Подобрување за +${stu.rankDelta} места">${CQ.Icons.ui('arrowUp', 12)}${stu.rankDelta}</span>`
        : stu.rankDelta < 0
          ? `<span class="trend trend--down tabular" title="Пад за ${Math.abs(stu.rankDelta)} места">${CQ.Icons.ui('arrowDown', 12)}${Math.abs(stu.rankDelta)}</span>`
          : `<span class="trend trend--flat" title="Без промена">${CQ.Icons.ui('minus', 11)}</span>`;

      let html = `
        <tr class="lb-row ${isMe ? 'lb-row--me' : ''} ${isRival ? 'lb-row--rival' : ''} ${extraClass || ''}" data-student-id="${stu.id}" data-inspect-student="${stu.id}" tabindex="0" title="Кликни за споредба и предизвик">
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
                  ${isMe ? '<span class="you-pill">ТИ</span>' : ''}
                  ${isRival ? '<span class="rival-pill">РИВАЛ</span>' : ''}
                  ${(!isWeekly && stu.rank === 4) ? '<span class="special-tag">Елитна значка</span>' : ''}
                  ${(!isWeekly && stu.rank === 5) ? '<span class="special-tag">Почесна значка</span>' : ''}
                  ${(isWeekly && stu.weeklyBonusEligible) ? `<span class="weekly-bonus-pill tabular">Бонус +${stu.weeklyBonusXp}</span>` : ''}
                  ${(!isWeekly && stu.isTop3Percent) ? `<span class="vanguard-inline" title="Топ 3% Посебно признание">${CQ.Icons.vanguardDiamond(11)} ТОП 3%</span>` : ''}
                </div>
                <div class="student-cell__sub tabular">Клас ${escapeHtml(stu.classId)} · ${stu.streak}д серија</div>
              </div>
            </div>
          </td>
          <td class="col-level">
            <div class="level-cell">
              <span class="level-badge tabular">Нв. ${stu.level}</span>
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
                ? `<span class="muted-xs">${stu.totalXp.toLocaleString()} вкупно</span>`
                : `<span class="muted-xs">+${stu.weeklyXp} нед.</span>`}
            </div>
          </td>
          <td class="col-grade num-col">
            <span class="grade-pill grade-pill--${stu.officialGrade} tabular" title="${escapeHtml(stu.officialGradeReason)}">Оценка ${stu.officialGrade}</span>
          </td>
        </tr>
      `;

      if (isDefaultOrder && !extraClass) {
        if (!isWeekly && stu.rank === top3Cutoff) {
          html += `
            <tr class="cutoff-row cutoff-row--vanguard" aria-label="Топ 3% граница">
              <td colspan="7">
                <div class="cutoff-line">
                  <span>${CQ.Icons.vanguardDiamond(13)} ГРАНИЦА ЗА ТОП 3% ПОСЕБНО ПРИЗНАНИЕ — РАНГ #1–#${top3Cutoff} ОД ${ranked.length} УЧЕНИЦИ</span>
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
                  <span>${CQ.Icons.ui('award', 13)} ${isWeekly ? 'НЕДЕЛЕН БОНУС — ТОП 5 ОСВОЈУВААТ ДОПОЛНИТЕЛНИ XP' : 'ТОП 5 · ЛИНИЈА ЗА ОЦЕНКА 9 — ПРЕМИНИ НАД ОВАА ЛИНИЈА ЗА ОЦЕНКА 9'}</span>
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
      <section class="lb-table-card" aria-label="Табела со пласман">
        <div class="lb-table-toolbar">
          <div class="lb-table-toolbar__left">
            <h3>Пласман <span class="count-pill tabular">${filtered.length}</span></h3>
            <div class="class-filter-pills" role="group" aria-label="Филтер по клас">
              <button class="filter-pill ${activeCls === 'ALL' ? 'is-active' : ''}" data-class-pill="ALL">Сите класови</button>
              ${CQ.CLASSES.map((c) => `
                <button class="filter-pill ${activeCls === c.id ? 'is-active' : ''}" data-class-pill="${c.id}">
                  ${escapeHtml(c.id)}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="lb-table-toolbar__right">
            <div class="sort-control">
              <label for="lb-sort-select" class="muted-xs">${CQ.Icons.ui('arrowUpDown', 13)} Подреди</label>
              <select id="lb-sort-select">
                <option value="xp" ${sortBy === 'xp' ? 'selected' : ''}>Вкупно XP</option>
                <option value="weekly" ${sortBy === 'weekly' ? 'selected' : ''}>Неделен раст</option>
                <option value="accuracy" ${sortBy === 'accuracy' ? 'selected' : ''}>Точност %</option>
                <option value="lessons" ${sortBy === 'lessons' ? 'selected' : ''}>Решени целини</option>
              </select>
            </div>
            <label class="search-box" title="Прифаќа име, #ранг, клас (пр. 10A) или оценка · Кратенка: /">
              ${CQ.Icons.ui('search', 14)}
              <input type="search" id="lb-search-input" placeholder="Име, #6, 10A..." value="${escapeHtml(uiState.search || '')}" />
              <kbd class="search-kbd" aria-hidden="true">/</kbd>
            </label>
            <button class="btn btn--sm btn--subtle" id="btn-jump-me">Најди ме</button>
          </div>
        </div>

        <div class="table-scroll">
          <table class="lb-table">
            <thead>
              <tr>
                <th>Ранг</th>
                <th>Ученик <span class="th-hint">(кликни за споредба)</span></th>
                <th>Ниво</th>
                <th><button class="th-sort-btn ${sortBy === 'lessons' ? 'is-active' : ''}" data-sort-by="lessons">Напредок ${sortBy === 'lessons' ? CQ.Icons.ui('arrowDown', 12) : ''}</button></th>
                <th class="num-col"><button class="th-sort-btn ${sortBy === 'accuracy' ? 'is-active' : ''}" data-sort-by="accuracy">Точност ${sortBy === 'accuracy' ? CQ.Icons.ui('arrowDown', 12) : ''}</button></th>
                <th class="num-col"><button class="th-sort-btn ${sortBy === 'xp' || sortBy === 'weekly' ? 'is-active' : ''}" data-sort-by="${sortBy === 'weekly' ? 'xp' : 'weekly'}">${sortBy === 'weekly' ? 'Неделни XP' : 'Вкупно XP'} ${(sortBy === 'xp' || sortBy === 'weekly') ? CQ.Icons.ui('arrowDown', 12) : ''}</button></th>
                <th class="num-col">Оценка</th>
              </tr>
            </thead>
            <tbody class="table-fade-in">
              ${displayRows.length > 0
                ? displayRows.map((s) => buildRow(s)).join('')
                : `<tr><td colspan="7" class="empty-row">Нема пронајдено ученици за „${escapeHtml(uiState.search)}“.</td></tr>`}
              ${(!meInDisplay && meFull) ? `
                <tr class="lb-separator-row"><td colspan="7">Твоја позиција</td></tr>
                ${buildRow(meFull, 'lb-row--pinned')}
              ` : ''}
            </tbody>
          </table>
        </div>

        ${(!query && filtered.length > 15) ? `
          <div class="lb-table-footer">
            <button class="btn btn--sm btn--subtle" id="btn-toggle-show-all">
              ${showAll ? 'Прикажи Топ 15' : `Прикажи ги сите ${filtered.length} ученици`}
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
      <section class="class-league-card" aria-label="Класна лига">
        <div class="panel-card__head">
          <h3>${CQ.Icons.ui('users', 16)} Пласман по класови</h3>
          <span class="muted-xs">Кликни на клас за филтрирање</span>
        </div>
        <div class="class-league-grid">
          ${standings.map((cls, idx) => `
            <div class="class-league-item interactive-card ${uiState.classFilter === cls.id ? 'is-selected' : ''}" data-class-pill="${cls.id}" role="button" tabindex="0">
              <div class="class-league-item__top">
                <span class="class-rank-tag tabular">#${idx + 1}</span>
                <strong>${escapeHtml(cls.name)}</strong>
                <span class="muted-xs tabular">${cls.memberCount} уч.</span>
              </div>
              <p class="class-league-item__track">${escapeHtml(cls.track)}</p>
              <div class="mini-track"><div class="mini-fill" style="width:${Math.round((cls.avgWeeklyXp / maxWeekly) * 100)}%"></div></div>
              <div class="class-league-item__metrics tabular">
                <span>Просек/нед: <strong>${cls.avgWeeklyXp} XP</strong></span>
                <span>Точност: <strong>${cls.avgAccuracy}%</strong></span>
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
            <h3>${CQ.Icons.ui('trending', 16)} Најголем напредок оваа недела</h3>
            <span class="muted-xs">Напредок на секое ниво</span>
          </div>
          <div class="rising-list">
            ${rising.map((s) => `
              <div class="rising-item interactive-row ${s.id === state.activeStudentId ? 'is-me' : ''}" data-inspect-student="${s.id}" role="button" tabindex="0">
                ${CQ.Icons.avatar(s, 32)}
                <div class="rising-item__info">
                  <strong>${escapeHtml(s.username)} ${s.id === state.activeStudentId ? '<span class="you-pill">ТИ</span>' : ''}</strong>
                  <span class="tabular">Ранг #${s.rank} · Клас ${escapeHtml(s.classId)} · ${s.accuracy}% точ.</span>
                </div>
                <div class="rising-item__badge tabular">
                  <span class="delta delta--up">${CQ.Icons.ui('arrowUp', 12)}+${Math.max(1, s.rankDelta)}</span>
                  <small>+${s.weeklyXp} XP/нед</small>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="panel-card">
          <div class="panel-card__head">
            <h3>${CQ.Icons.ui('trophy', 16)} Неделни победници (Hall of Fame)</h3>
            <span class="muted-xs">Ресет во недела 23:59</span>
          </div>
          <div class="hof-list">
            ${state.hallOfFame.map((w) => `
              <div class="hof-week">
                <div class="hof-week__label">${escapeHtml(w.week)}</div>
                <div class="hof-winners">
                  <div class="hof-winner hof-winner--gold"><span>1. МЕСТО</span><strong>${escapeHtml(w.first.username)}</strong><em class="tabular">${w.first.weeklyXp} XP</em></div>
                  <div class="hof-winner hof-winner--silver"><span>2. МЕСТО</span><strong>${escapeHtml(w.second.username)}</strong><em class="tabular">${w.second.weeklyXp} XP</em></div>
                  <div class="hof-winner hof-winner--bronze"><span>3. МЕСТО</span><strong>${escapeHtml(w.third.username)}</strong><em class="tabular">${w.third.weeklyXp} XP</em></div>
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
            <h3>${CQ.Icons.ui('bolt', 16)} Како се освојуваат XP поени</h3>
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
            <h3>${CQ.Icons.ui('shield', 16)} Правила за оценување и фер-плеј</h3>
          </div>
          <ul class="fair-play-list">
            <li><strong>1. место = Оценка 10:</strong> Златен трофеј и оценка 10 за водечкиот ученик.</li>
            <li><strong>2–5. место = Оценка 9:</strong> Сребрен (#2), Бронзен (#3) и Почесни значки (#4–#5).</li>
            <li><strong>Топ 3% Признание:</strong> Учениците на <strong>#1–#${top3Cutoff}</strong> (од ${overall.length}) добиваат посебно признание и +250 бонус XP.</li>
            <li><strong>Drill &amp; Practice повторување:</strong> При грешен одговор добиваш 0 XP, објаснување и автоматска слична задача додека не ја совладаш темата.</li>
            <li><strong>Без спамирање одговори:</strong> Две последователни грешки активираат 8-секундна пауза за читање на помошта (Hint).</li>
          </ul>
          <button class="btn btn--primary" data-start-drill="random">Започни вежбање</button>
        </div>
      </section>
    `;
  }

  /* ======================== QUICK-INSPECT СПОРЕДБА НА УЧЕНИК ======================== */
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
        <aside class="inspect-drawer" role="dialog" aria-modal="true" aria-label="Споредба на ученик">
          <div class="inspect-drawer__head">
            <span class="eyebrow-pill">Брза споредба</span>
            <button class="icon-btn" data-close-inspect="true" aria-label="Затвори">
              ${CQ.Icons.ui('x', 16)}
            </button>
          </div>

          <div class="inspect-profile">
            ${CQ.Icons.avatar(target, 56)}
            <div>
              <div class="rank-tag-row">
                <span class="rank-esports-tag tabular">РАНГ #${target.officialRank} · ОЦЕНКА ${target.officialGrade}</span>
                ${target.isOfficialTop3Percent ? `<span class="vanguard-inline">${CQ.Icons.vanguardDiamond(11)} ТОП 3%</span>` : ''}
              </div>
              <h2>${escapeHtml(target.username)} ${isSelf ? '<span class="you-pill">ТИ</span>' : ''}</h2>
              <p class="muted-xs tabular">Клас ${escapeHtml(target.classId)} · Ниво ${target.level} ${escapeHtml(target.levelTitle)}</p>
            </div>
          </div>

          ${!isSelf ? `
            <div class="inspect-gap-card ${xpDiff > 0 ? 'is-ahead' : 'is-behind'} tabular">
              <span>Разлика во XP поени</span>
              <strong>
                ${xpDiff > 0
                  ? `${escapeHtml(target.username)} води пред тебе за ${xpDiff.toLocaleString()} XP`
                  : xpDiff < 0
                    ? `Водиш пред ${escapeHtml(target.username)} за ${Math.abs(xpDiff).toLocaleString()} XP`
                    : 'Идентичен број на XP!'}
              </strong>
            </div>
          ` : ''}

          <div class="compare-section">
            <div class="compare-block">
              <div class="compare-block__head">
                <span>Точност на одговори</span>
                <span class="tabular"><strong>Ти ${me.accuracy}%</strong> наспроти ${target.accuracy}%</span>
              </div>
              <div class="dual-bars">
                <div class="dual-bar-row"><span>Ти</span><div class="mini-track"><div class="mini-fill" style="width:${me.accuracy}%"></div></div><strong class="tabular">${me.accuracy}%</strong></div>
                <div class="dual-bar-row"><span>${escapeHtml(target.username.split('_')[0])}</span><div class="mini-track"><div class="mini-fill mini-fill--emerald" style="width:${target.accuracy}%"></div></div><strong class="tabular">${target.accuracy}%</strong></div>
              </div>
            </div>

            <div class="compare-block">
              <div class="compare-block__head">
                <span>Совладани целини</span>
                <span class="tabular"><strong>Ти ${me.lessonsCompleted}</strong> наспроти ${target.lessonsCompleted}</span>
              </div>
              <div class="dual-bars">
                <div class="dual-bar-row"><span>Ти</span><div class="mini-track"><div class="mini-fill" style="width:${myLessonPct}%"></div></div><strong class="tabular">${me.lessonsCompleted}/24</strong></div>
                <div class="dual-bar-row"><span>${escapeHtml(target.username.split('_')[0])}</span><div class="mini-track"><div class="mini-fill mini-fill--emerald" style="width:${tgtLessonPct}%"></div></div><strong class="tabular">${target.lessonsCompleted}/24</strong></div>
              </div>
            </div>

            <div class="compare-stats-row tabular">
              <div class="compare-stat-box">
                <span class="muted-xs">Вкупно XP</span>
                <strong>${target.totalXp.toLocaleString()}</strong>
                <small>Ти: ${me.totalXp.toLocaleString()}</small>
              </div>
              <div class="compare-stat-box">
                <span class="muted-xs">Неделни XP</span>
                <strong>+${target.weeklyXp}</strong>
                <small>Ти: +${me.weeklyXp}</small>
              </div>
              <div class="compare-stat-box">
                <span class="muted-xs">Серија</span>
                <strong>${target.streak}д</strong>
                <small>Ти: ${me.streak}д</small>
              </div>
            </div>
          </div>

          <div class="inspect-badges">
            <div class="muted-xs" style="margin-bottom:8px;">Освоени награди (${targetBadges.length})</div>
            <div class="inspect-badge-chips">
              ${targetBadges.length > 0
                ? targetBadges.map((b) => `<span class="inspect-badge-chip">${CQ.Icons.ui(b.icon, 13)} ${escapeHtml(b.name)}</span>`).join('')
                : '<span class="muted-xs">На пат кон првата награда</span>'}
            </div>
          </div>

          <div class="inspect-drawer__foot">
            ${!isSelf ? `
              <button class="btn ${isRival ? 'btn--subtle' : 'btn--primary'}" style="width:100%" data-challenge-rival="${target.id}">
                ${CQ.Icons.ui('swords', 15)}
                ${isRival ? 'Активен ривал (Кликни за откажување)' : `Постави го ${escapeHtml(target.username)} како цел`}
              </button>
            ` : `
              <button class="btn btn--primary" style="width:100%" data-nav="profile" data-close-inspect="true">
                Отвори мој профил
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
              <span class="eyebrow-pill tabular">Недела ${state.weekNumber}</span>
              <span class="eyebrow-meta">Неделен ресет за <strong class="tabular" id="weekly-countdown">${String(cd.days).padStart(2, '0')}д ${String(cd.hours).padStart(2, '0')}ч ${String(cd.minutes).padStart(2, '0')}м ${String(cd.seconds).padStart(2, '0')}с</strong></span>
            </div>
            <h1 class="page-title">Ранг-листа и оценки</h1>
          </div>

          <div class="segmented-tabs" role="tablist" aria-label="Погледи на ранг-листата">
            <button class="seg-tab ${uiState.lbTab === 'overall' ? 'is-active' : ''}" data-lb-tab="overall" role="tab">
              ${CQ.Icons.ui('trophy', 14)} Вкупно
            </button>
            <button class="seg-tab ${uiState.lbTab === 'weekly' ? 'is-active' : ''}" data-lb-tab="weekly" role="tab">
              ${CQ.Icons.ui('flame', 14)} Неделен бонус
            </button>
            <button class="seg-tab ${uiState.lbTab === 'class' ? 'is-active' : ''}" data-lb-tab="class" role="tab">
              ${CQ.Icons.ui('users', 14)} Класови
            </button>
            <button class="seg-tab ${uiState.lbTab === 'rules' ? 'is-active' : ''}" data-lb-tab="rules" role="tab">
              ${CQ.Icons.ui('info', 14)} Правила &amp; XP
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
