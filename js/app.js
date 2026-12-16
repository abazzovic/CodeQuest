/**
 * CodeQuest — Interactive Controller
 * Live Split-Screen Editor · Keyboard Shortcuts · Floating XP Popups ·
 * Animated Counters · Rank-Up Overtake Banners · Student Quick-Inspect Drawer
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
      learnTab: 'path',         // 'path' | 'challenges' | 'projects'
      exerciseDiff: 'ALL',      // 'ALL' | 'Easy' | 'Medium' | 'Hard'
      lbTab: 'overall',         // 'overall' | 'weekly' | 'class' | 'rules'
      lbSort: 'xp',             // 'xp' | 'weekly' | 'accuracy' | 'lessons'
      classFilter: 'ALL',
      search: '',
      showAll: false,
      demoOpen: false,
      inspectStudentId: null,
      expandedBadgeId: null,
      focusedExerciseId: null,
      stagedOptions: {},
      activeLessonId: 'css-flexbox',
      activeProjectId: 'proj-profile-card',
      sandboxDrafts: {},
      sandboxPreviewMode: {},
      sandboxPrevPassed: {},
      exerciseFeedback: {}
    },

    init() {
      this.state = CQ.loadState();
      document.documentElement.setAttribute('data-theme', this.state.theme || 'dark');
      this.bindGlobalEvents();
      this.render();
      this.startTimers();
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
          <button class="icon-btn" id="btn-close-rankup" aria-label="Dismiss">${CQ.Icons.ui('x', 14)}</button>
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
        // Trigger subtle progress bar shimmer across visible progress fills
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
          `Rank #1 Achieved — Grade 10 Unlocked!`,
          passedNames ? `You passed ${passedNames} for the #1 Gold Trophy spot (+${result.awarded} XP).` : `You claimed Rank #1 Overall (+${result.awarded} XP).`,
          'gold'
        );
      } else if (result.enteredTop3Pct) {
        this.showRankUpBanner(
          `Top 3% Vanguard Unlocked — Rank #${result.newRank}!`,
          passedNames ? `You passed ${passedNames} and crossed the Top 3% Bonus line (+${result.awarded} XP).` : `You crossed into the Top 3% Vanguard tier (+${result.awarded} XP).`,
          'gold'
        );
      } else if (result.enteredTop5) {
        this.showRankUpBanner(
          `Rank Up! Entered Top 5 — Grade 9 Unlocked!`,
          passedNames ? `You passed ${passedNames} for Rank #${result.newRank} (+${result.awarded} XP).` : `You climbed to Rank #${result.newRank} (Grade 9).`,
          'gold'
        );
      } else if (result.beatRivalName) {
        this.showRankUpBanner(
          `Rival Defeated — You Passed ${result.beatRivalName}!`,
          `You climbed to Rank #${result.newRank} with +${result.awarded} XP.`,
          'accent'
        );
      } else if (result.rankedUp) {
        this.showRankUpBanner(
          `Rank Up! #${result.oldRank} → #${result.newRank}`,
          passedNames ? `You passed ${passedNames} for Rank #${result.newRank} (+${result.awarded} XP).` : `${baseTitle} (+${result.awarded} XP)`,
          'accent'
        );
      } else {
        this.toast(baseTitle, `+${result.awarded} XP added to your standings.`, 'success', 'checkCircle');
      }
    },

    /* ---------------- Live Split-Screen Sandbox Engine ---------------- */
    getSandboxSpec(sandboxKey) {
      if (!sandboxKey) return null;
      if (sandboxKey.startsWith('lesson:')) {
        const id = sandboxKey.slice(7);
        const lesson = CQ.LESSONS.find((l) => l.id === id);
        if (!lesson || !lesson.sandbox) return null;
        return {
          starterCode: lesson.sandbox.starterCode,
          targetCode: lesson.sandbox.targetCode,
          checks: lesson.sandbox.checks
        };
      }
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
        modeTag.textContent = mode === 'target' ? 'Target Design Reference' : 'Live Browser Preview';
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
          countEl.textContent = `${passedCount}/${spec.checks.length} passed`;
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

      document.querySelectorAll('.topnav-tab[data-nav]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-nav') === this.ui.view);
      });

      const right = document.getElementById('topbar-right');
      if (right && me) {
        right.innerHTML = `
          <span class="topbar-metric topbar-metric--streak tabular" title="Active Learning Streak">
            ${CQ.Icons.ui('flame', 14)} ${me.streak}d
          </span>
          <span class="topbar-metric topbar-metric--xp tabular" id="topbar-xp-pill" title="Total XP">
            ${CQ.Icons.ui('bolt', 13)} <span id="topbar-xp-value">${me.totalXp.toLocaleString()} XP</span>
          </span>
          <button class="icon-btn" id="btn-toggle-theme" title="Toggle Dark / Light theme" aria-label="Toggle theme">
            ${CQ.Icons.ui(this.state.theme === 'dark' ? 'sun' : 'moon', 15)}
          </button>
          <button class="icon-btn ${this.ui.demoOpen ? 'is-open' : ''}" id="btn-toggle-demo" aria-expanded="${this.ui.demoOpen ? 'true' : 'false'}" title="Demo &amp; Teacher Controls">
            ${CQ.Icons.ui('sliders', 14)}
            <span>Demo</span>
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
              ${CQ.Icons.ui('sliders', 14)} Demo / Teacher Controls
            </span>
            <div class="demo-drawer__controls">
              <label for="perspective-select" class="muted-xs">View as:</label>
              <select id="perspective-select" class="tabular">
                ${demoStudents.map((s) => `
                  <option value="${s.id}" ${s.id === this.state.activeStudentId ? 'selected' : ''}>
                    #${s.rank} ${escapeHtml(s.username)} (${s.id === 'stu-me' ? 'You' : s.rank === 1 ? 'Grade 10' : 'Climbing'})
                  </option>
                `).join('')}
              </select>
              <button class="btn btn--sm btn--subtle" id="btn-simulate-reset">
                ${CQ.Icons.ui('refresh', 13)} Simulate Weekly Reset
              </button>
              <button class="btn btn--sm btn--subtle" id="btn-reset-demo">
                Reset Demo Data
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

    /* ---------------- Challenge Submission Helper ---------------- */
    handleChallengeSubmit(exId, optId, sourceEl) {
      const res = CQ.submitExerciseAnswer(this.state, exId, optId);
      delete this.ui.stagedOptions[exId];
      this.ui.focusedExerciseId = exId;

      if (res.status === 'correct') {
        this.ui.exerciseFeedback[exId] = {
          kind: 'success',
          title: `Correct! +${res.awarded} XP${res.firstTry ? ' (includes 1st-try bonus)' : ''}`,
          detail: res.explanation
        };
        this.render();
        this.notifyRankOutcome(res, 'Challenge solved', sourceEl);
        if (res.comboStreak >= 2) {
          const comboEl = document.getElementById('combo-streak-pill');
          if (comboEl) {
            comboEl.classList.remove('combo-pop');
            void comboEl.offsetWidth;
            comboEl.classList.add('combo-pop');
          }
        }
      } else if (res.status === 'practice_correct') {
        this.ui.exerciseFeedback[exId] = {
          kind: 'info',
          title: 'Correct — Practice Mode (+0 XP)',
          detail: `${res.explanation} Mastered challenges do not award repeat XP.`
        };
        this.render();
      } else if (res.status === 'wrong') {
        this.ui.exerciseFeedback[exId] = {
          kind: 'error',
          title: `Incorrect (+0 XP · Accuracy ${res.accuracy}%)`,
          detail: `${res.explanation} ${res.message}`,
          hint: res.hint
        };
        this.render();
        if (res.cooldownActivated) {
          this.toast('Reflection Cooldown Active', 'Repeated wrong guesses pause submissions for 8s so you can review the hint.', 'warn');
        }
      } else if (res.status === 'cooldown') {
        this.toast('Slow Down & Review', res.message, 'warn');
      }
    },

    /* ---------------- Global Events & Keyboard Shortcuts ---------------- */
    bindGlobalEvents() {
      document.addEventListener('click', (e) => {
        // Close Rank-Up banner
        if (e.target.closest('#btn-close-rankup')) {
          const root = document.getElementById('rankup-banner-root');
          if (root) root.innerHTML = '';
          return;
        }

        // Close Quick-Inspect Drawer (backdrop click or close button)
        const closeInsp = e.target.closest('[data-close-inspect]');
        if (closeInsp) {
          // Only close on backdrop click if clicked directly on backdrop (not inside aside)
          if (closeInsp.id === 'inspect-backdrop' && e.target !== closeInsp) {
            // Let inner clicks proceed
          } else {
            this.ui.inspectStudentId = null;
            this.renderInspectDrawer();
            if (!closeInsp.getAttribute('data-nav')) return;
          }
        }

        // Challenge Rival button inside Quick-Inspect Drawer
        const rivalBtn = e.target.closest('[data-challenge-rival]');
        if (rivalBtn) {
          const targetId = rivalBtn.getAttribute('data-challenge-rival');
          const overall = CQ.computeRankings(this.state.students, 'overall', 'ALL');
          const targetStu = overall.find((s) => s.id === targetId);
          const newRivalId = CQ.setRival(this.state, targetId);
          this.render();
          if (newRivalId && targetStu) {
            this.toast('Rival Target Set', `Now tracking ${targetStu.username} (#${targetStu.officialRank}) on your Dashboard and Leaderboard.`, 'accent', 'swords');
          } else {
            this.toast('Rival Cleared', 'Defaulting to the student directly above you.', 'info');
          }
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

        // Reset sandbox starter code
        const resetSb = e.target.closest('[data-reset-sandbox]');
        if (resetSb) {
          const key = resetSb.getAttribute('data-reset-sandbox');
          const spec = this.getSandboxSpec(key);
          if (spec) {
            this.ui.sandboxDrafts[key] = spec.starterCode;
            const ed = document.getElementById('editor-' + key);
            if (ed) ed.value = spec.starterCode;
            this.syncSandbox(key, false);
            this.toast('Code Reset', 'Starter HTML & CSS restored.', 'info');
          }
          return;
        }

        // Interactive Badge expand/flip
        const badgeCard = e.target.closest('[data-toggle-badge]');
        if (badgeCard) {
          const bid = badgeCard.getAttribute('data-toggle-badge');
          this.ui.expandedBadgeId = this.ui.expandedBadgeId === bid ? null : bid;
          this.render();
          return;
        }

        // Interactive Daily Quest claim or jump
        const claimTaskEl = e.target.closest('[data-claim-task]');
        if (claimTaskEl) {
          const claimTaskId = claimTaskEl.getAttribute('data-claim-task');
          const res = CQ.claimDailyTask(this.state, claimTaskId);
          this.render();
          if (res.status === 'claimed') {
            this.notifyRankOutcome(res, `Quest claimed: ${res.task.title}`, claimTaskEl);
          }
          return;
        }

        // Direct jump to specific challenge difficulty from Dashboard quest
        const openDiffEl = e.target.closest('[data-open-challenge-diff]');
        if (openDiffEl) {
          this.ui.view = 'learn';
          this.ui.learnTab = 'challenges';
          this.ui.exerciseDiff = openDiffEl.getAttribute('data-open-challenge-diff');
          this.render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        // Focus a challenge card on click
        const focusExCard = e.target.closest('[data-focus-ex]');
        if (focusExCard && !e.target.closest('[data-submit-ex]')) {
          const fid = focusExCard.getAttribute('data-focus-ex');
          if (this.ui.focusedExerciseId !== fid) {
            this.ui.focusedExerciseId = fid;
            this.render();
          }
          return;
        }

        const target = e.target.closest('button, [data-class-pill], [data-inspect-student], [data-open-learn-tab], [data-open-lesson]');
        if (!target) return;

        // Open Student Quick-Inspect Slide-Over Drawer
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

        // Open specific lesson from Dashboard Hero Card
        const openLesson = target.getAttribute('data-open-lesson');
        if (openLesson) {
          this.ui.view = 'learn';
          this.ui.learnTab = 'path';
          this.ui.activeLessonId = openLesson;
          this.render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        // Jump straight to Learn & Code sub-tab
        const openLearnTab = target.getAttribute('data-open-learn-tab');
        if (openLearnTab) {
          this.ui.view = 'learn';
          this.ui.learnTab = openLearnTab;
          this.render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        // Switch Learn & Code sub-tab
        const learnTab = target.getAttribute('data-learn-tab');
        if (learnTab) {
          this.ui.learnTab = learnTab;
          this.render();
          return;
        }

        // Filter challenges by difficulty
        const exDiff = target.getAttribute('data-ex-diff');
        if (exDiff) {
          this.ui.exerciseDiff = exDiff;
          this.render();
          return;
        }

        // Leaderboard sub-tab
        const lbTab = target.getAttribute('data-lb-tab');
        if (lbTab) {
          this.ui.view = 'leaderboard';
          this.ui.lbTab = lbTab;
          if (lbTab === 'weekly') {
            this.ui.lbSort = 'weekly';
          } else if (lbTab === 'overall') {
            this.ui.lbSort = 'xp';
          }
          this.render();
          return;
        }

        // Sort by column header button
        const sortBy = target.getAttribute('data-sort-by');
        if (sortBy) {
          this.ui.lbSort = sortBy;
          this.render();
          return;
        }

        // Class filter pill click (works across Overall, Weekly, and Class League!)
        const clsPill = target.getAttribute('data-class-pill');
        if (clsPill) {
          this.ui.classFilter = clsPill;
          this.render();
          return;
        }

        // Toggle Demo / Teacher Controls drawer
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
            `Week ${res.weekNumber} Started`,
            `Previous Top 3 (${res.winners.map((w) => w.username).join(', ')}) archived to Hall of Fame.`,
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
          this.ui.exerciseFeedback = {};
          this.ui.sandboxDrafts = {};
          this.ui.sandboxPrevPassed = {};
          this.ui.inspectStudentId = null;
          this.render();
          this.toast('Demo Data Reset', 'All rankings, lessons, and exercises restored.', 'info');
          return;
        }

        // Select lesson in skill path
        const lessonSelect = target.getAttribute('data-select-lesson');
        if (lessonSelect) {
          this.ui.activeLessonId = lessonSelect;
          this.render();
          return;
        }

        // Complete lesson
        const completeLessonId = target.getAttribute('data-complete-lesson');
        if (completeLessonId) {
          if (this.state.completedLessons.includes(completeLessonId)) {
            this.ui.learnTab = 'challenges';
            this.render();
            return;
          }
          const res = CQ.completeLesson(this.state, completeLessonId);
          this.render();
          if (res.status === 'completed') {
            this.notifyRankOutcome(res, `Lesson completed: ${res.lesson.title}`, target);
          }
          return;
        }

        // Submit exercise answer
        const exId = target.getAttribute('data-submit-ex');
        if (exId) {
          const optId = target.getAttribute('data-option-id');
          this.handleChallengeSubmit(exId, optId, target);
          return;
        }

        // Switch project
        const projSel = target.getAttribute('data-select-project');
        if (projSel) {
          this.ui.activeProjectId = projSel;
          this.render();
          return;
        }

        // Verify & Ship project
        if (target.id === 'btn-verify-project') {
          const projId = target.getAttribute('data-project-id');
          const key = 'project:' + projId;
          const editor = document.getElementById('editor-' + key);
          const code = editor ? editor.value : '';
          this.ui.sandboxDrafts[key] = code;
          const res = CQ.verifyProject(this.state, projId, code);
          this.render();
          if (res.status === 'completed') {
            this.notifyRankOutcome(res, 'Practical project shipped', target);
          } else if (res.status === 'already_done') {
            this.toast('All Checks Passed', res.message, 'info');
          } else {
            this.toast('Checks Incomplete', 'Complete the unchecked goals in the live Goal Checklist first.', 'warn');
          }
        }
      });

      // Live Editor Input (Zero re-render typing!) + Search Input
      document.addEventListener('input', (e) => {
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
          // Auto-switch back to live output when student starts editing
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

      // Scroll sync between code textarea, syntax backdrop, and line-number gutter
      document.addEventListener('scroll', (e) => {
        if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-sandbox-editor')) {
          const key = e.target.getAttribute('data-sandbox-editor');
          const hl = document.getElementById('hl-' + key);
          const gutter = document.getElementById('gutter-' + key);
          if (hl) {
            hl.scrollTop = e.target.scrollTop;
            hl.scrollLeft = e.target.scrollLeft;
          }
          if (gutter) {
            gutter.scrollTop = e.target.scrollTop;
          }
        }
      }, true);

      // Select dropdowns (Perspective Switcher & Leaderboard Sort)
      document.addEventListener('change', (e) => {
        if (e.target && e.target.id === 'perspective-select') {
          this.state.activeStudentId = e.target.value;
          CQ.saveState(this.state);
          this.render();
          const active = CQ.getActiveStudent(this.state);
          this.toast('Perspective Switched', `Viewing CodeQuest as ${active.username} (Class ${active.classId}).`, 'info');
        } else if (e.target && e.target.id === 'lb-sort-select') {
          this.ui.lbSort = e.target.value;
          this.render();
        }
      });

      // Keyboard Shortcuts: Tab indentation in Sandbox + 1-4/A-D/Enter in Challenges + Escape for Drawer
      document.addEventListener('keydown', (e) => {
        // Tab indentation in live code editor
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

        // Escape closes Quick-Inspect Drawer
        if (e.key === 'Escape' && this.ui.inspectStudentId) {
          this.ui.inspectStudentId = null;
          this.renderInspectDrawer();
          return;
        }

        // Ignore shortcuts while typing in inputs/textareas/selects
        const tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

        // Keyboard activate focused interactive cards/rows with Enter/Space
        if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && e.target.getAttribute('role') === 'button') {
          e.preventDefault();
          e.target.click();
          return;
        }

        // Multiple-Choice Challenge Shortcuts (A-D / 1-4 select, Enter submit, Up/Down switch)
        if (this.ui.view === 'learn' && this.ui.learnTab === 'challenges' && !this.ui.inspectStudentId) {
          const diffFilter = this.ui.exerciseDiff || 'ALL';
          const list = diffFilter === 'ALL'
            ? CQ.EXERCISES
            : CQ.EXERCISES.filter((ex) => ex.difficulty.toLowerCase() === diffFilter.toLowerCase());
          if (list.length === 0) return;

          let curIdx = list.findIndex((ex) => ex.id === this.ui.focusedExerciseId);
          if (curIdx === -1) {
            curIdx = list.findIndex((ex) => !this.state.solvedExercises[ex.id]);
            if (curIdx === -1) curIdx = 0;
          }
          const activeEx = list[curIdx];

          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            e.preventDefault();
            this.ui.focusedExerciseId = list[(curIdx + 1) % list.length].id;
            this.render();
            return;
          }
          if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            e.preventDefault();
            this.ui.focusedExerciseId = list[(curIdx - 1 + list.length) % list.length].id;
            this.render();
            return;
          }

          const keyMap = { '1': 'a', '2': 'b', '3': 'c', '4': 'd', 'a': 'a', 'b': 'b', 'c': 'c', 'd': 'd' };
          const mappedOpt = keyMap[e.key.toLowerCase()];
          if (mappedOpt && activeEx) {
            e.preventDefault();
            this.ui.focusedExerciseId = activeEx.id;
            this.ui.stagedOptions[activeEx.id] = mappedOpt;
            this.render();
            return;
          }

          if (e.key === 'Enter' && activeEx && this.ui.stagedOptions[activeEx.id]) {
            e.preventDefault();
            const optId = this.ui.stagedOptions[activeEx.id];
            const btnEl = document.querySelector(`[data-submit-ex="${activeEx.id}"][data-option-id="${optId}"]`);
            this.handleChallengeSubmit(activeEx.id, optId, btnEl);
          }
        }
      });
    },

    startTimers() {
      setInterval(() => {
        const el = document.getElementById('weekly-countdown');
        if (el) {
          const cd = CQ.getWeeklyCountdown();
          el.textContent = `${String(cd.days).padStart(2, '0')}d ${String(cd.hours).padStart(2, '0')}h ${String(cd.minutes).padStart(2, '0')}m ${String(cd.seconds).padStart(2, '0')}s`;
        }

        if (this.ui.view === 'learn' && this.ui.learnTab === 'challenges') {
          const now = Date.now();
          const hasActiveCooldown = Object.values(this.state.exerciseAttempts || {}).some(
            (a) => a.cooldownUntil && now < a.cooldownUntil + 1200
          );
          if (hasActiveCooldown) {
            this.render();
          }
        }
      }, 1000);
    }
  };

  document.addEventListener('DOMContentLoaded', () => CQ.App.init());
})(window);
