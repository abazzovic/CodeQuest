/**
 * CodeQuest — Application Controller, 4-Tab Router, Demo Controls Drawer & Live Timers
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
      classFilter: '10A',
      search: '',
      showAll: false,
      demoOpen: false,
      activeLessonId: 'css-flexbox',
      activeProjectId: 'proj-profile-card',
      projectDrafts: {},
      projectFeedback: {},
      exerciseFeedback: {}
    },

    init() {
      this.state = CQ.loadState();
      document.documentElement.setAttribute('data-theme', this.state.theme || 'dark');
      this.bindGlobalEvents();
      this.render();
      this.startTimers();
    },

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

    notifyRankOutcome(result, baseTitle) {
      if (!result || !result.awarded) return;
      if (result.reachedFirst) {
        this.toast('Rank #1 Achieved — Grade 10', `+${result.awarded} XP earned. You claimed the Gold Trophy.`, 'gold', 'trophy');
      } else if (result.enteredTop3Pct) {
        this.toast('Top 3% Vanguard Unlocked', `+${result.awarded} XP earned. You crossed into #${result.newRank} (Vanguard Bonus).`, 'gold', 'diamond');
      } else if (result.enteredTop5) {
        this.toast('Entered Top 5 — Grade 9 Unlocked', `+${result.awarded} XP earned. Moved up to Rank #${result.newRank}.`, 'gold', 'award');
      } else if (result.rankedUp) {
        this.toast(`Ranked up: #${result.oldRank} to #${result.newRank}`, `${baseTitle} (+${result.awarded} XP)`, 'success', 'trending');
      } else {
        this.toast(baseTitle, `+${result.awarded} XP added to your standings.`, 'success', 'checkCircle');
      }
    },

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
          <span class="topbar-metric topbar-metric--xp tabular" title="Total XP">
            ${CQ.Icons.ui('bolt', 13)} ${me.totalXp.toLocaleString()} XP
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

      // Collapsible Demo / Teacher Controls drawer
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

    syncProjectPreview() {
      const frame = document.getElementById('project-preview-frame');
      const editor = document.getElementById('project-code-input');
      if (!frame || !editor) return;
      frame.srcdoc = `<!DOCTYPE html><html><body style="margin:12px;background:#0b0e14;">${editor.value}</body></html>`;
    },

    render() {
      this.renderTopbar();
      const root = document.getElementById('app-main');
      if (!root) return;

      if (this.ui.view === 'dashboard') {
        root.innerHTML = CQ.renderDashboardView(this.state);
      } else if (this.ui.view === 'learn') {
        root.innerHTML = CQ.renderLearnView(this.state, this.ui);
        if (this.ui.learnTab === 'projects') this.syncProjectPreview();
      } else if (this.ui.view === 'leaderboard') {
        root.innerHTML = CQ.renderLeaderboardView(this.state, this.ui);
      } else if (this.ui.view === 'profile') {
        root.innerHTML = CQ.renderProfileView(this.state);
      }
    },

    bindGlobalEvents() {
      document.addEventListener('click', (e) => {
        const target = e.target.closest('button, [data-class-filter]');
        if (!target) return;

        // Top-level 4-tab navigation
        const nav = target.getAttribute('data-nav');
        if (nav) {
          this.ui.view = nav;
          this.render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        // Open a specific lesson from Dashboard Hero Card
        const openLesson = target.getAttribute('data-open-lesson');
        if (openLesson) {
          this.ui.view = 'learn';
          this.ui.learnTab = 'path';
          this.ui.activeLessonId = openLesson;
          this.render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        // Jump straight to a Learn & Code sub-tab (from Dashboard or Rival Alert)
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
          if (lbTab === 'class') {
            const me = CQ.getActiveStudent(this.state);
            this.ui.classFilter = me ? me.classId : '10A';
          }
          this.render();
          return;
        }

        // Class filter click
        const clsFilter = target.getAttribute('data-class-filter');
        if (clsFilter) {
          this.ui.lbTab = 'class';
          this.ui.classFilter = clsFilter;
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
          this.ui.projectFeedback = {};
          this.ui.projectDrafts = {};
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
          const res = CQ.completeLesson(this.state, completeLessonId);
          this.render();
          if (res.status === 'completed') {
            this.notifyRankOutcome(res, `Lesson completed: ${res.lesson.title}`);
          }
          return;
        }

        // Claim Daily Task
        const claimTaskId = target.getAttribute('data-claim-task');
        if (claimTaskId) {
          const res = CQ.claimDailyTask(this.state, claimTaskId);
          this.render();
          if (res.status === 'claimed') {
            this.notifyRankOutcome(res, `Quest claimed: ${res.task.title}`);
          }
          return;
        }

        // Submit exercise answer
        const exId = target.getAttribute('data-submit-ex');
        if (exId) {
          const optId = target.getAttribute('data-option-id');
          const res = CQ.submitExerciseAnswer(this.state, exId, optId);
          if (res.status === 'correct') {
            this.ui.exerciseFeedback[exId] = {
              kind: 'success',
              title: `Correct! +${res.awarded} XP${res.firstTry ? ' (includes 1st-try bonus)' : ''}`,
              detail: res.explanation
            };
            this.render();
            this.notifyRankOutcome(res, 'Challenge solved');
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
              this.toast('Reflection Cooldown Active', 'Repeated wrong guesses pause submissions for 8s so you can read the hint.', 'warn');
            }
          } else if (res.status === 'cooldown') {
            this.toast('Slow Down & Review', res.message, 'warn');
          }
          return;
        }

        // Switch project
        const projSel = target.getAttribute('data-select-project');
        if (projSel) {
          this.ui.activeProjectId = projSel;
          this.render();
          return;
        }

        // Verify project
        if (target.id === 'btn-verify-project') {
          const projId = target.getAttribute('data-project-id');
          const editor = document.getElementById('project-code-input');
          const code = editor ? editor.value : '';
          this.ui.projectDrafts[projId] = code;
          const res = CQ.verifyProject(this.state, projId, code);
          this.ui.projectFeedback[projId] = res;
          this.render();
          if (res.status === 'completed') {
            this.notifyRankOutcome(res, 'Practical project shipped');
          } else if (res.status === 'already_done') {
            this.toast('All Checks Passed', res.message, 'info');
          } else {
            this.toast('Checks Incomplete', 'Review the failed items in Automated Quality Checks and refine your code.', 'warn');
          }
        }
      });

      // Search input & Project code live preview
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
        } else if (e.target && e.target.id === 'project-code-input') {
          const projId = e.target.getAttribute('data-project-id');
          this.ui.projectDrafts[projId] = e.target.value;
          this.syncProjectPreview();
        }
      });

      // Perspective switcher inside Demo Controls drawer
      document.addEventListener('change', (e) => {
        if (e.target && e.target.id === 'perspective-select') {
          this.state.activeStudentId = e.target.value;
          const active = CQ.getActiveStudent(this.state);
          if (active) this.ui.classFilter = active.classId;
          CQ.saveState(this.state);
          this.render();
          this.toast('Perspective Switched', `Viewing CodeQuest as ${active.username} (Class ${active.classId}).`, 'info');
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
