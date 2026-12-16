/**
 * CodeQuest — Главен контролер за Drill & Practice, Адаптивно учење, Live Sandbox и Ранг-листа (МК)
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

  CQ.App = {
    state: null,
    ui: {
      view: 'dashboard',        // 'dashboard' | 'learn' | 'leaderboard' | 'profile'
      learnTab: 'drill',        // 'drill' | 'projects'
      lbTab: 'overall',         // 'overall' | 'weekly' | 'class' | 'rules'
      lbSort: 'xp',
      classFilter: 'ALL',
      search: '',
      showAll: false,
      demoOpen: false,
      inspectStudentId: null,
      expandedBadgeId: null,
      activeProjectId: 'proj-profile-card',
      sandboxDrafts: {},
      sandboxPreviewMode: {},
      sandboxPrevPassed: {},
      drillSession: null,
      drillAnswerDraft: null,
      drillFeedback: null,
      drillHintOpen: false
    },

    init() {
      this.state = CQ.loadState();
      document.documentElement.setAttribute('data-theme', this.state.theme || 'dark');
      this.startDrillSession({ mode: 'topic', topicId: 'programming', difficulty: 'adaptive', stayOnCurrentView: true });
      this.bindGlobalEvents();
      this.render();
      this.startTimers();
    },

    /* ---------------- Drill & Practice Session Management ---------------- */
    startDrillSession(opts) {
      const mode = (opts && opts.mode) || 'topic';
      const topicId = (opts && opts.topicId) || 'programming';
      const difficulty = (opts && opts.difficulty) || (this.state.adaptiveEnabled ? 'adaptive' : 'all');

      if (difficulty === 'adaptive') {
        this.state.adaptiveEnabled = true;
      } else if (difficulty === 'easy' || difficulty === 'medium' || difficulty === 'hard') {
        this.state.adaptiveEnabled = false;
      }

      const queue = CQ.buildDrillSession(this.state, { mode, topicId, difficulty });
      this.ui.drillSession = {
        mode,
        topicId,
        difficulty,
        queue,
        index: 0,
        finished: queue.length === 0,
        correctCount: 0,
        earnedXp: 0,
        insertedSimilarIds: {}
      };
      this.ui.drillAnswerDraft = null;
      this.ui.drillFeedback = null;
      this.ui.drillHintOpen = false;

      if (!(opts && opts.stayOnCurrentView)) {
        this.ui.view = 'learn';
        this.ui.learnTab = 'drill';
        this.render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },

    checkCurrentDrillAnswer(sourceEl) {
      const session = this.ui.drillSession;
      if (!session || session.finished) return;
      const qId = session.queue[session.index];
      if (!qId) return;

      const draft = this.ui.drillAnswerDraft;
      if (draft === null || draft === undefined || String(draft).trim() === '') return;

      const res = CQ.submitDrillAnswer(this.state, qId, draft);

      if (res.status === 'correct') {
        session.correctCount += 1;
        session.earnedXp += (res.awarded || 0);
        this.ui.drillFeedback = {
          kind: 'success',
          title: `Точен одговор! +${res.awarded} XP${res.firstTry ? ' (бонус за 1. обид)' : ''}${res.fixedMistake ? ' · Грешката е поправена!' : ''}`,
          detail: res.explanation,
          adaptiveNotice: res.adaptiveNotice
        };
        this.render();
        this.notifyRankOutcome(res, 'Успешно решена задача', sourceEl);
        if (res.comboStreak >= 2) {
          const comboEl = document.getElementById('combo-streak-pill');
          if (comboEl) {
            comboEl.classList.remove('combo-pop');
            void comboEl.offsetWidth;
            comboEl.classList.add('combo-pop');
          }
        }
      } else if (res.status === 'practice_correct') {
        session.correctCount += 1;
        this.ui.drillFeedback = {
          kind: 'info',
          title: 'Точен одговор — Режим за повторување (+0 XP)',
          detail: `${res.explanation} ${res.message}`,
          adaptiveNotice: res.adaptiveNotice
        };
        this.render();
      } else if (res.status === 'wrong') {
        // Автоматски додади слична задача веднаш потоа во редот за утврдување!
        let similarQueued = false;
        const similarQ = CQ.findSimilarDrillQuestion(qId, session.queue);
        if (similarQ && !session.insertedSimilarIds[similarQ.id]) {
          session.queue.splice(session.index + 1, 0, similarQ.id);
          session.insertedSimilarIds[similarQ.id] = true;
          similarQueued = true;
        }

        this.ui.drillFeedback = {
          kind: 'error',
          title: `Неточен одговор (+0 XP · Точност ${res.accuracy}%)`,
          detail: `${res.explanation}`,
          adaptiveNotice: res.adaptiveNotice,
          similarQueued
        };
        this.render();
        if (res.cooldownActivated) {
          this.toast('Кратка пауза за размислување', 'Прочитај го објаснувањето и помошта пред следниот обид (8с).', 'warn');
        }
      } else if (res.status === 'cooldown') {
        this.toast('Почекај малку', res.message, 'warn');
      }
    },

    advanceDrillQuestion() {
      const session = this.ui.drillSession;
      if (!session) return;
      if (session.index + 1 < session.queue.length) {
        session.index += 1;
      } else {
        session.finished = true;
      }
      this.ui.drillAnswerDraft = null;
      this.ui.drillFeedback = null;
      this.ui.drillHintOpen = false;
      this.render();
    },

    /* ---------------- Visual Feedback: Toasts, Rank-Up Banner, Floating XP & Counter ---------------- */
    toast(title, detail, variant, iconName) {
      const stack = document.getElementById('toast-stack');
      if (!stack) return;
      const defaultIcon = variant === 'gold' ? 'trophy'
        : variant === 'success' ? 'checkCircle'
          : variant === 'warn' ? 'alertCircle'
            : 'info';
      const el = document.createElement('div');
      el.className = 'toast' + (variant ? ` toast--${variant}` : '');
      el.innerHTML = `
        <span class="toast__icon">${CQ.Icons.ui(iconName || defaultIcon, 16)}</span>
        <div>
          <strong>${title}</strong>
          <span>${detail || ''}</span>
        </div>
      `;
      stack.appendChild(el);
      setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(4px)';
        el.style.transition = 'opacity 160ms ease, transform 160ms ease';
        setTimeout(() => el.remove(), 170);
      }, 3600);
    },

    showRankUpBanner(headline, subline, variant) {
      const root = document.getElementById('rankup-banner-root');
      if (!root) return;
      root.innerHTML = `
        <div class="rankup-banner rankup-banner--${variant || 'accent'}" role="status">
          <span class="rankup-banner__icon">${CQ.Icons.ui(variant === 'gold' ? 'trophy' : 'trending', 18)}</span>
          <div class="rankup-banner__body">
            <strong>${escapeHtml(headline)}</strong>
            <span>${escapeHtml(subline)}</span>
          </div>
          <button class="icon-btn" id="btn-close-rankup" aria-label="Затвори">${CQ.Icons.ui('x', 14)}</button>
        </div>
      `;
      clearTimeout(this._rankupTimer);
      this._rankupTimer = setTimeout(() => {
        const b = root.querySelector('.rankup-banner');
        if (b) {
          b.classList.add('is-leaving');
          setTimeout(() => { root.innerHTML = ''; }, 240);
        }
      }, 5400);
    },

    animateNumber(el, fromVal, toVal, suffix) {
      if (!el || fromVal === toVal) return;
      const start = performance.now();
      const duration = 520;
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const cur = Math.round(fromVal + (toVal - fromVal) * eased);
        el.textContent = cur.toLocaleString() + (suffix || '');
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },

    spawnFloatingXp(amount, sourceEl, oldXp, newXp) {
      if (!amount || amount <= 0) return;
      const xpPill = document.getElementById('topbar-xp-pill');
      const startRect = sourceEl && sourceEl.getBoundingClientRect
        ? sourceEl.getBoundingClientRect()
        : { left: window.innerWidth * 0.5, top: window.innerHeight * 0.45, width: 0, height: 0 };
      const endRect = xpPill
        ? xpPill.getBoundingClientRect()
        : { left: window.innerWidth - 140, top: 20, width: 80, height: 24 };

      const startX = startRect.left + startRect.width / 2;
      const startY = Math.max(70, startRect.top);
      const dx = (endRect.left + endRect.width / 2) - startX;
      const dy = (endRect.top + endRect.height / 2) - startY;

      const floater = document.createElement('div');
      floater.className = 'floating-xp-pill tabular';
      floater.textContent = `+${amount} XP`;
      floater.style.left = startX + 'px';
      floater.style.top = startY + 'px';
      document.body.appendChild(floater);

      requestAnimationFrame(() => {
        floater.style.transform = `translate(${dx}px, ${dy}px) scale(0.78)`;
        floater.style.opacity = '0';
      });

      setTimeout(() => {
        floater.remove();
        const freshPill = document.getElementById('topbar-xp-pill');
        const freshVal = document.getElementById('topbar-xp-value');
        if (freshPill) {
          freshPill.classList.remove('is-pulsing');
          void freshPill.offsetWidth;
          freshPill.classList.add('is-pulsing');
        }
        if (freshVal && typeof oldXp === 'number' && typeof newXp === 'number') {
          this.animateNumber(freshVal, oldXp, newXp, ' XP');
        }
        document.querySelectorAll('.progress-fill, .mini-fill').forEach((bar) => {
          bar.classList.remove('is-shimmering');
          void bar.offsetWidth;
          bar.classList.add('is-shimmering');
        });
      }, 620);
    },

    notifyRankOutcome(result, baseTitle, sourceEl) {
      if (!result || !result.awarded) return;
      this.spawnFloatingXp(result.awarded, sourceEl, result.oldXp, result.newXp);

      const passedNames = result.overtakenStudents && result.overtakenStudents.length > 0
        ? result.overtakenStudents[0]
        : null;

      if (result.reachedFirst) {
        this.showRankUpBanner(
          'Освоено 1. место — Оценка 10!',
          passedNames ? `Го престигна ${passedNames} за Златниот трофеј (+${result.awarded} XP).` : `Го освои 1. место вкупно (+${result.awarded} XP).`,
          'gold'
        );
      } else if (result.enteredTop3Pct) {
        this.showRankUpBanner(
          `Топ 3% Признание — Ранг #${result.newRank}!`,
          passedNames ? `Го престигна ${passedNames} и ја премина Топ 3% границата (+${result.awarded} XP).` : `Влезе во Топ 3% (+${result.awarded} XP).`,
          'gold'
        );
      } else if (result.enteredTop5) {
        this.showRankUpBanner(
          'Нов ранг! Влезе во Топ 5 — Оценка 9!',
          passedNames ? `Го престигна ${passedNames} за Ранг #${result.newRank} (+${result.awarded} XP).` : `Се искачи на Ранг #${result.newRank} (Оценка 9).`,
          'gold'
        );
      } else if (result.beatRivalName) {
        this.showRankUpBanner(
          `Ривалот е престигнат — ${result.beatRivalName}!`,
          `Се искачи на Ранг #${result.newRank} со +${result.awarded} XP.`,
          'accent'
        );
      } else if (result.rankedUp) {
        this.showRankUpBanner(
          `Напредок во пласман! #${result.oldRank} → #${result.newRank}`,
          passedNames ? `Го престигна ${passedNames} за Ранг #${result.newRank} (+${result.awarded} XP).` : `${baseTitle} (+${result.awarded} XP)`,
          'accent'
        );
      } else {
        this.toast(baseTitle, `+${result.awarded} XP додадени на твојот резултат.`, 'success', 'checkCircle');
      }
    },

    /* ---------------- Live Split-Screen Sandbox Engine ---------------- */
    getSandboxSpec(sandboxKey) {
      if (!sandboxKey) return null;
      if (sandboxKey.startsWith('project:')) {
        const id = sandboxKey.slice(8);
        const proj = CQ.PROJECTS.find((p) => p.id === id);
        if (!proj) return null;
        return {
          starterCode: proj.starterCode,
          targetCode: proj.targetCode || proj.starterCode,
          checks: proj.checks
        };
      }
      return null;
    },

    syncSandbox(sandboxKey, isLiveTyping) {
      const spec = this.getSandboxSpec(sandboxKey);
      if (!spec) return;
      const editor = document.getElementById('editor-' + sandboxKey);
      const hl = document.getElementById('hl-' + sandboxKey);
      const gutter = document.getElementById('gutter-' + sandboxKey);
      const iframe = document.getElementById('iframe-' + sandboxKey);
      const modeTag = document.getElementById('mode-tag-' + sandboxKey);
      const checksBox = document.getElementById('checks-' + sandboxKey);
      const countEl = document.getElementById('check-count-' + sandboxKey);

      const code = editor ? editor.value : (this.ui.sandboxDrafts[sandboxKey] !== undefined ? this.ui.sandboxDrafts[sandboxKey] : spec.starterCode);
      const mode = this.ui.sandboxPreviewMode[sandboxKey] || 'live';

      if (hl) {
        const codeEl = hl.querySelector('code');
        if (codeEl) codeEl.innerHTML = CQ.highlightCode(code);
      }
      if (gutter) {
        const count = code.split('\n').length;
        gutter.innerHTML = Array.from({ length: count }, (_, i) => `<span>${i + 1}</span>`).join('');
      }
      if (iframe) {
        const renderSrc = mode === 'target' ? spec.targetCode : code;
        iframe.srcdoc = `<!DOCTYPE html><html><body style="margin:14px;background:#0b0e14;">${renderSrc}</body></html>`;
      }
      if (modeTag) {
        modeTag.textContent = mode === 'target' ? 'Референтен целен изглед' : 'Преглед во прелистувач';
      }

      if (checksBox) {
        const prevMap = this.ui.sandboxPrevPassed[sandboxKey] || {};
        const nextMap = {};
        let passedCount = 0;

        spec.checks.forEach((chk) => {
          const passed = Boolean(chk.test(code));
          nextMap[chk.id] = passed;
          if (passed) passedCount += 1;

          const li = checksBox.querySelector(`[data-check-item="${chk.id}"]`);
          if (li) {
            const wasPassed = Boolean(prevMap[chk.id]);
            li.classList.toggle('chk-pass', passed);
            const iconSpan = li.querySelector('.chk-icon');
            if (iconSpan) {
              iconSpan.innerHTML = passed ? CQ.Icons.ui('checkCircle', 14) : CQ.Icons.ui('circle', 13);
            }
            if (isLiveTyping && passed && !wasPassed) {
              li.classList.remove('chk-pop');
              void li.offsetWidth;
              li.classList.add('chk-pop');
            }
          }
        });

        this.ui.sandboxPrevPassed[sandboxKey] = nextMap;
        if (countEl) {
          countEl.textContent = `${passedCount}/${spec.checks.length} поминати`;
          countEl.classList.toggle('is-all-done', passedCount === spec.checks.length);
        }
      }
    },

    syncAllVisibleSandboxes() {
      document.querySelectorAll('[data-sandbox-key]').forEach((node) => {
        if (node.classList.contains('split-sandbox')) {
          this.syncSandbox(node.getAttribute('data-sandbox-key'), false);
        }
      });
    },

    /* ---------------- Rendering ---------------- */
    renderTopbar() {
      const overall = CQ.computeRankings(this.state.students, 'overall', 'ALL');
      const me = overall.find((s) => s.id === this.state.activeStudentId) || overall[0];

      const rankPill = document.getElementById('nav-rank-pill');
      if (rankPill && me) rankPill.textContent = '#' + me.rank;

      const mistakesPill = document.getElementById('nav-mistakes-pill');
      const mCount = (this.state.drillMistakes || []).length;
      if (mistakesPill) {
        mistakesPill.hidden = mCount === 0;
        mistakesPill.textContent = String(mCount);
      }

      document.querySelectorAll('.topnav-tab[data-nav]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-nav') === this.ui.view);
      });

      const right = document.getElementById('topbar-right');
      if (right && me) {
        right.innerHTML = `
          <span class="topbar-metric topbar-metric--streak tabular" title="Активна серија">
            ${CQ.Icons.ui('flame', 14)} ${me.streak}д
          </span>
          <span class="topbar-metric topbar-metric--xp tabular" id="topbar-xp-pill" title="Вкупно XP">
            ${CQ.Icons.ui('bolt', 13)} <span id="topbar-xp-value">${me.totalXp.toLocaleString()} XP</span>
          </span>
          <button class="icon-btn" id="btn-toggle-theme" title="Темна / Светла тема" aria-label="Промени тема">
            ${CQ.Icons.ui(this.state.theme === 'dark' ? 'sun' : 'moon', 15)}
          </button>
          <button class="icon-btn ${this.ui.demoOpen ? 'is-open' : ''}" id="btn-toggle-demo" aria-expanded="${this.ui.demoOpen ? 'true' : 'false'}" title="Демо и наставнички контроли">
            ${CQ.Icons.ui('sliders', 14)}
            <span>Демо</span>
          </button>
        `;
      }

      const drawer = document.getElementById('demo-drawer');
      const drawerInner = document.getElementById('demo-drawer-inner');
      if (drawer && drawerInner) {
        drawer.hidden = !this.ui.demoOpen;
        if (this.ui.demoOpen) {
          const candidateDemos = [
            overall.find((s) => s.id === 'stu-me'),
            overall[0],
            overall[1],
            overall[27]
          ].filter(Boolean);
          const seen = new Set();
          const demoStudents = [];
          candidateDemos.forEach((s) => {
            if (!seen.has(s.id) && demoStudents.length < 3) {
              seen.add(s.id);
              demoStudents.push(s);
            }
          });

          drawerInner.innerHTML = `
            <span class="demo-drawer__label">
              ${CQ.Icons.ui('sliders', 14)} Демо / Наставнички контроли
            </span>
            <div class="demo-drawer__controls">
              <label for="perspective-select" class="muted-xs">Гледај како:</label>
              <select id="perspective-select" class="tabular">
                ${demoStudents.map((s) => `
                  <option value="${s.id}" ${s.id === this.state.activeStudentId ? 'selected' : ''}>
                    #${s.rank} ${escapeHtml(s.username)} (${s.id === 'stu-me' ? 'Ти' : s.rank === 1 ? 'Оценка 10' : 'Во подем'})
                  </option>
                `).join('')}
              </select>
              <button class="btn btn--sm btn--subtle" id="btn-simulate-reset">
                ${CQ.Icons.ui('refresh', 13)} Симулирај неделен ресет
              </button>
              <button class="btn btn--sm btn--subtle" id="btn-reset-demo">
                Ресетирај демо
              </button>
            </div>
          `;
        }
      }
    },

    renderInspectDrawer() {
      const root = document.getElementById('inspect-drawer-root');
      if (!root) return;
      root.innerHTML = CQ.renderInspectDrawer(this.state, this.ui);
    },

    render() {
      this.renderTopbar();
      const root = document.getElementById('app-main');
      if (!root) return;

      if (this.ui.view === 'dashboard') {
        root.innerHTML = CQ.renderDashboardView(this.state);
      } else if (this.ui.view === 'learn') {
        root.innerHTML = CQ.renderLearnView(this.state, this.ui);
        this.syncAllVisibleSandboxes();
      } else if (this.ui.view === 'leaderboard') {
        root.innerHTML = CQ.renderLeaderboardView(this.state, this.ui);
      } else if (this.ui.view === 'profile') {
        root.innerHTML = CQ.renderProfileView(this.state, this.ui);
      }

      this.renderInspectDrawer();
    },

    /* ---------------- Global Events & Keyboard Shortcuts ---------------- */
    bindGlobalEvents() {
      document.addEventListener('click', (e) => {
        if (e.target.closest('#btn-close-rankup')) {
          const root = document.getElementById('rankup-banner-root');
          if (root) root.innerHTML = '';
          return;
        }

        const closeInsp = e.target.closest('[data-close-inspect]');
        if (closeInsp) {
          if (closeInsp.id === 'inspect-backdrop' && e.target !== closeInsp) {
            // allow inner clicks
          } else {
            this.ui.inspectStudentId = null;
            this.renderInspectDrawer();
            if (!closeInsp.getAttribute('data-nav')) return;
          }
        }

        const rivalBtn = e.target.closest('[data-challenge-rival]');
        if (rivalBtn) {
          const targetId = rivalBtn.getAttribute('data-challenge-rival');
          const overall = CQ.computeRankings(this.state.students, 'overall', 'ALL');
          const targetStu = overall.find((s) => s.id === targetId);
          const newRivalId = CQ.setRival(this.state, targetId);
          this.render();
          if (newRivalId && targetStu) {
            this.toast('Активен ривал поставен', `Го следиш ${targetStu.username} (#${targetStu.officialRank}) на Почетна и Ранг-листа.`, 'accent', 'swords');
          } else {
            this.toast('Ривалот е отстранет', 'Автоматски се следи ученикот веднаш над тебе.', 'info');
          }
          return;
        }

        // Start specific Informatics topic Drill & Practice
        const startTopic = e.target.closest('[data-start-topic]');
        if (startTopic) {
          this.startDrillSession({ mode: 'topic', topicId: startTopic.getAttribute('data-start-topic'), difficulty: 'adaptive' });
          return;
        }

        // Start Random or Mistakes Drill & Practice
        const startDrill = e.target.closest('[data-start-drill]');
        if (startDrill) {
          this.startDrillSession({ mode: startDrill.getAttribute('data-start-drill'), difficulty: 'adaptive' });
          return;
        }

        // Start Drill at specific difficulty (e.g. from Hard daily quest)
        const startDrillDiff = e.target.closest('[data-start-drill-diff]');
        if (startDrillDiff) {
          this.startDrillSession({ mode: 'random', difficulty: startDrillDiff.getAttribute('data-start-drill-diff') });
          return;
        }

        // Switch difficulty pill inside Drill trainer
        const drillDiff = e.target.closest('[data-drill-diff]');
        if (drillDiff) {
          const cur = this.ui.drillSession || { mode: 'topic', topicId: 'programming' };
          this.startDrillSession({ mode: cur.mode, topicId: cur.topicId, difficulty: drillDiff.getAttribute('data-drill-diff') });
          return;
        }

        // Restart finished session
        if (e.target.closest('[data-restart-drill]')) {
          const cur = this.ui.drillSession || { mode: 'topic', topicId: 'programming', difficulty: 'adaptive' };
          this.startDrillSession({ mode: cur.mode, topicId: cur.topicId, difficulty: cur.difficulty });
          return;
        }

        // Select answer inside Drill card (mcq / output / tf / debug)
        const pickAns = e.target.closest('[data-select-drill-answer]');
        if (pickAns) {
          const raw = pickAns.getAttribute('data-select-drill-answer');
          if (raw === 'true') this.ui.drillAnswerDraft = true;
          else if (raw === 'false') this.ui.drillAnswerDraft = false;
          else this.ui.drillAnswerDraft = Number(raw);
          this.render();
          return;
        }

        // Toggle Hint
        if (e.target.closest('#btn-toggle-hint')) {
          this.ui.drillHintOpen = !this.ui.drillHintOpen;
          if (this.ui.drillHintOpen) {
            this.state.hintsUsedCount = (this.state.hintsUsedCount || 0) + 1;
            CQ.saveState(this.state);
          }
          this.render();
          return;
        }

        // Check Drill answer ("Провери одговор")
        const checkBtn = e.target.closest('#btn-check-drill');
        if (checkBtn) {
          this.checkCurrentDrillAnswer(checkBtn);
          return;
        }

        // Next Drill question
        if (e.target.closest('#btn-next-drill')) {
          this.advanceDrillQuestion();
          return;
        }

        // Preview mode toggle (Live Output vs Target Preview)
        const previewBtn = e.target.closest('[data-preview-mode]');
        if (previewBtn) {
          const key = previewBtn.getAttribute('data-sandbox-key');
          const mode = previewBtn.getAttribute('data-preview-mode');
          this.ui.sandboxPreviewMode[key] = mode;
          const wrap = previewBtn.closest('.preview-toggle');
          if (wrap) {
            wrap.querySelectorAll('.preview-toggle__btn').forEach((b) => {
              b.classList.toggle('is-active', b === previewBtn);
            });
          }
          this.syncSandbox(key, false);
          return;
        }

        // Reset sandbox code
        const resetSb = e.target.closest('[data-reset-sandbox]');
        if (resetSb) {
          const key = resetSb.getAttribute('data-reset-sandbox');
          const spec = this.getSandboxSpec(key);
          if (spec) {
            this.ui.sandboxDrafts[key] = spec.starterCode;
            const ed = document.getElementById('editor-' + key);
            if (ed) ed.value = spec.starterCode;
            this.syncSandbox(key, false);
            this.toast('Кодот е ресетиран', 'Вратен е почетниот HTML и CSS код.', 'info');
          }
          return;
        }

        // Interactive Badge expand
        const badgeCard = e.target.closest('[data-toggle-badge]');
        if (badgeCard) {
          const bid = badgeCard.getAttribute('data-toggle-badge');
          this.ui.expandedBadgeId = this.ui.expandedBadgeId === bid ? null : bid;
          this.render();
          return;
        }

        // Claim Daily Quest
        const claimTaskEl = e.target.closest('[data-claim-task]');
        if (claimTaskEl) {
          const claimTaskId = claimTaskEl.getAttribute('data-claim-task');
          const res = CQ.claimDailyTask(this.state, claimTaskId);
          this.render();
          if (res.status === 'claimed') {
            this.notifyRankOutcome(res, `Завршена дневна мисија: ${res.task.title}`, claimTaskEl);
          }
          return;
        }

        const target = e.target.closest('button, [data-class-pill], [data-inspect-student]');
        if (!target) return;

        // Open Student Quick-Inspect Drawer
        const inspectId = target.getAttribute('data-inspect-student');
        if (inspectId) {
          this.ui.inspectStudentId = inspectId;
          this.renderInspectDrawer();
          return;
        }

        // Top-level 4-tab navigation
        const nav = target.getAttribute('data-nav');
        if (nav) {
          this.ui.view = nav;
          this.render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        // Learn & Code sub-tab (Drill vs Projects)
        const learnTab = target.getAttribute('data-learn-tab');
        if (learnTab) {
          this.ui.learnTab = learnTab;
          this.render();
          return;
        }

        // Leaderboard sub-tab
        const lbTab = target.getAttribute('data-lb-tab');
        if (lbTab) {
          this.ui.view = 'leaderboard';
          this.ui.lbTab = lbTab;
          if (lbTab === 'weekly') this.ui.lbSort = 'weekly';
          else if (lbTab === 'overall') this.ui.lbSort = 'xp';
          this.render();
          return;
        }

        // Sort column header
        const sortBy = target.getAttribute('data-sort-by');
        if (sortBy) {
          this.ui.lbSort = sortBy;
          this.render();
          return;
        }

        // Class filter pill
        const clsPill = target.getAttribute('data-class-pill');
        if (clsPill) {
          this.ui.classFilter = clsPill;
          this.render();
          return;
        }

        // Toggle Demo Controls drawer
        if (target.id === 'btn-toggle-demo') {
          this.ui.demoOpen = !this.ui.demoOpen;
          this.renderTopbar();
          return;
        }

        // Toggle Show All / Top 15
        if (target.id === 'btn-toggle-show-all') {
          this.ui.showAll = !this.ui.showAll;
          this.render();
          return;
        }

        // Find My Rank
        if (target.id === 'btn-jump-me') {
          this.ui.showAll = true;
          this.ui.search = '';
          this.ui.classFilter = 'ALL';
          this.render();
          setTimeout(() => {
            const row = document.querySelector(`.lb-row[data-student-id="${this.state.activeStudentId}"]`);
            if (row) row.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 40);
          return;
        }

        // Simulate Weekly Reset
        if (target.id === 'btn-simulate-reset') {
          const res = CQ.performWeeklyReset(this.state);
          this.ui.view = 'leaderboard';
          this.ui.lbTab = 'weekly';
          this.ui.lbSort = 'weekly';
          this.render();
          this.toast(
            `Започна Недела ${res.weekNumber}`,
            `Минатонеделниот Топ 3 (${res.winners.map((w) => w.username).join(', ')}) е зачуван во Hall of Fame.`,
            'gold',
            'trophy'
          );
          return;
        }

        // Theme toggle
        if (target.id === 'btn-toggle-theme') {
          this.state.theme = this.state.theme === 'dark' ? 'light' : 'dark';
          document.documentElement.setAttribute('data-theme', this.state.theme);
          CQ.saveState(this.state);
          this.renderTopbar();
          return;
        }

        // Reset demo state
        if (target.id === 'btn-reset-demo') {
          this.state = CQ.resetState();
          this.ui.sandboxDrafts = {};
          this.ui.sandboxPrevPassed = {};
          this.ui.inspectStudentId = null;
          this.startDrillSession({ mode: 'topic', topicId: 'programming', difficulty: 'adaptive', stayOnCurrentView: true });
          this.render();
          this.toast('Податоците се ресетирани', 'Сите теми, грешки и рангови се вратени на почетна состојба.', 'info');
          return;
        }

        // Switch project
        const projSel = target.getAttribute('data-select-project');
        if (projSel) {
          this.ui.activeProjectId = projSel;
          this.render();
          return;
        }

        // Verify Practical Project
        if (target.id === 'btn-verify-project') {
          const projId = target.getAttribute('data-project-id');
          const key = 'project:' + projId;
          const editor = document.getElementById('editor-' + key);
          const code = editor ? editor.value : '';
          this.ui.sandboxDrafts[key] = code;
          const res = CQ.verifyProject(this.state, projId, code);
          this.render();
          if (res.status === 'completed') {
            this.notifyRankOutcome(res, 'Практичниот проект е успешно завршен!', target);
          } else if (res.status === 'already_done') {
            this.toast('Сите проверки поминаа', 'Проектот е веќе признаен (Режим за повторување).', 'info');
          } else {
            this.toast('Непоминати проверки', 'Пополни ги преостанатите барања во листата Автоматски проверки.', 'warn');
          }
        }
      });

      // Live Editor, Fill-in-the-blank & Leaderboard Search inputs
      document.addEventListener('input', (e) => {
        if (e.target && e.target.id === 'drill-fill-input') {
          this.ui.drillAnswerDraft = e.target.value;
          const btn = document.getElementById('btn-check-drill');
          if (btn) btn.disabled = e.target.value.trim() === '';
          return;
        }

        if (e.target && e.target.id === 'lb-search-input') {
          this.ui.search = e.target.value;
          const pos = e.target.selectionStart;
          this.render();
          const re = document.getElementById('lb-search-input');
          if (re) {
            re.focus();
            re.setSelectionRange(pos, pos);
          }
          return;
        }

        if (e.target && e.target.hasAttribute('data-sandbox-editor')) {
          const key = e.target.getAttribute('data-sandbox-editor');
          this.ui.sandboxDrafts[key] = e.target.value;
          if (this.ui.sandboxPreviewMode[key] === 'target') {
            this.ui.sandboxPreviewMode[key] = 'live';
            const wrap = e.target.closest('.split-sandbox');
            if (wrap) {
              wrap.querySelectorAll('.preview-toggle__btn').forEach((b) => {
                b.classList.toggle('is-active', b.getAttribute('data-preview-mode') === 'live');
              });
            }
          }
          this.syncSandbox(key, true);
        }
      });

      // Scroll sync for live editor
      document.addEventListener('scroll', (e) => {
        if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-sandbox-editor')) {
          const key = e.target.getAttribute('data-sandbox-editor');
          const hl = document.getElementById('hl-' + key);
          const gutter = document.getElementById('gutter-' + key);
          if (hl) {
            hl.scrollTop = e.target.scrollTop;
            hl.scrollLeft = e.target.scrollLeft;
          }
          if (gutter) gutter.scrollTop = e.target.scrollTop;
        }
      }, true);

      // Select dropdowns
      document.addEventListener('change', (e) => {
        if (e.target && e.target.id === 'drill-topic-select') {
          const curDiff = (this.ui.drillSession && this.ui.drillSession.difficulty) || 'adaptive';
          this.startDrillSession({ mode: 'topic', topicId: e.target.value, difficulty: curDiff });
        } else if (e.target && e.target.id === 'perspective-select') {
          this.state.activeStudentId = e.target.value;
          CQ.saveState(this.state);
          this.render();
          const active = CQ.getActiveStudent(this.state);
          this.toast('Променет преглед', `Сега гледаш како ${active.username} (Клас ${active.classId}).`, 'info');
        } else if (e.target && e.target.id === 'lb-sort-select') {
          this.ui.lbSort = e.target.value;
          this.render();
        }
      });

      // Keyboard Shortcuts (Tab indent, Enter in fill input, 1-4 / A-D / Enter / H in Drill, Escape)
      document.addEventListener('keydown', (e) => {
        if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-sandbox-editor') && e.key === 'Tab') {
          e.preventDefault();
          const ta = e.target;
          const start = ta.selectionStart;
          const end = ta.selectionEnd;
          if (e.shiftKey) {
            const lineStart = ta.value.lastIndexOf('\n', start - 1) + 1;
            if (ta.value.slice(lineStart, lineStart + 2) === '  ') {
              ta.value = ta.value.slice(0, lineStart) + ta.value.slice(lineStart + 2);
              ta.selectionStart = Math.max(lineStart, start - 2);
              ta.selectionEnd = Math.max(lineStart, end - 2);
            }
          } else {
            ta.value = ta.value.slice(0, start) + '  ' + ta.value.slice(end);
            ta.selectionStart = ta.selectionEnd = start + 2;
          }
          const key = ta.getAttribute('data-sandbox-editor');
          this.ui.sandboxDrafts[key] = ta.value;
          this.syncSandbox(key, true);
          return;
        }

        // Enter inside fill-in-the-blank input submits directly
        if (e.target && e.target.id === 'drill-fill-input' && e.key === 'Enter') {
          e.preventDefault();
          const btn = document.getElementById('btn-check-drill') || document.getElementById('btn-next-drill');
          if (btn && !btn.disabled) btn.click();
          return;
        }

        if (e.key === 'Escape' && this.ui.inspectStudentId) {
          this.ui.inspectStudentId = null;
          this.renderInspectDrawer();
          return;
        }

        const tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

        if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && e.target.getAttribute('role') === 'button') {
          e.preventDefault();
          e.target.click();
          return;
        }

        // Drill & Practice Keyboard Shortcuts
        if (this.ui.view === 'learn' && this.ui.learnTab === 'drill' && !this.ui.inspectStudentId) {
          const session = this.ui.drillSession;
          if (!session || session.finished) return;
          const q = (CQ.DRILL_QUESTIONS || []).find((item) => item.id === session.queue[session.index]);
          if (!q) return;

          if (e.key.toLowerCase() === 'h') {
            e.preventDefault();
            const hBtn = document.getElementById('btn-toggle-hint');
            if (hBtn) hBtn.click();
            return;
          }

          if (e.key === 'Enter') {
            e.preventDefault();
            const nextBtn = document.getElementById('btn-next-drill');
            const checkBtn = document.getElementById('btn-check-drill');
            if (nextBtn) nextBtn.click();
            else if (checkBtn && !checkBtn.disabled) checkBtn.click();
            return;
          }

          if (q.type === 'mcq' || q.type === 'output') {
            const idxMap = { '1': 0, '2': 1, '3': 2, '4': 3, 'a': 0, 'b': 1, 'c': 2, 'd': 3 };
            const picked = idxMap[e.key.toLowerCase()];
            if (picked !== undefined && picked < q.options.length) {
              e.preventDefault();
              this.ui.drillAnswerDraft = picked;
              this.render();
            }
          } else if (q.type === 'tf') {
            if (e.key === '1') { e.preventDefault(); this.ui.drillAnswerDraft = true; this.render(); }
            if (e.key === '2') { e.preventDefault(); this.ui.drillAnswerDraft = false; this.render(); }
          } else if (q.type === 'debug') {
            const num = Number(e.key);
            if (num >= 1 && num <= (q.codeLines || []).length) {
              e.preventDefault();
              this.ui.drillAnswerDraft = num;
              this.render();
            }
          }
        }
      });
    },

    startTimers() {
      setInterval(() => {
        const el = document.getElementById('weekly-countdown');
        if (el) {
          const cd = CQ.getWeeklyCountdown();
          el.textContent = `${String(cd.days).padStart(2, '0')}д ${String(cd.hours).padStart(2, '0')}ч ${String(cd.minutes).padStart(2, '0')}м ${String(cd.seconds).padStart(2, '0')}с`;
        }

        if (this.ui.view === 'learn' && this.ui.learnTab === 'drill') {
          const now = Date.now();
          const hasActiveCooldown = Object.values(this.state.drillAttempts || {}).some(
            (a) => a.cooldownUntil && now < a.cooldownUntil + 1200
          );
          if (hasActiveCooldown) this.render();
        }
      }, 1000);
    }
  };

  document.addEventListener('DOMContentLoaded', () => CQ.App.init());
})(window);
