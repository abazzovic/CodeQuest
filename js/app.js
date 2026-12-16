/**
 * CodeQuest — Main Application Controller, Event Wiring, Confetti & Live Timers
 */
(function (global) {
  'use strict';

  const CQ = (global.CodeQuest = global.CodeQuest || {});

  CQ.App = {
    state: null,
    ui: {
      view: 'leaderboard',      // 'leaderboard' | 'dashboard' | 'lessons' | 'exercises' | 'achievements'
      lbTab: 'overall',         // 'overall' | 'weekly' | 'class' | 'rules'
      classFilter: '10A',
      search: '',
      showAll: false,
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

    toast(title, detail, variant) {
      const stack = document.getElementById('toast-stack');
      if (!stack) return;
      const el = document.createElement('div');
      el.className = 'toast' + (variant ? ` toast--${variant}` : '');
      el.innerHTML = `<strong>${title}</strong><span>${detail || ''}</span>`;
      stack.appendChild(el);
      setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(8px)';
        el.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
        setTimeout(() => el.remove(), 260);
      }, 4200);
    },

    celebrateConfetti() {
      const canvas = document.getElementById('confetti-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const colors = ['#F5C451', '#7C5CFF', '#22D3EE', '#34D399', '#EC4899'];
      const particles = Array.from({ length: 72 }, () => ({
        x: canvas.width * (0.25 + Math.random() * 0.5),
        y: canvas.height * 0.25,
        vx: (Math.random() - 0.5) * 11,
        vy: -Math.random() * 10 - 3,
        size: 5 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.22,
        life: 75 + Math.random() * 35
      }));

      let frame = 0;
      function tick() {
        frame++;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let alive = 0;
        particles.forEach((p) => {
          if (p.life <= 0) return;
          alive++;
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.28;
          p.rot += p.vrot;
          p.life -= 1;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 25));
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        });
        if (alive > 0 && frame < 140) {
          requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
      requestAnimationFrame(tick);
    },

    notifyRankOutcome(result, baseTitle) {
      if (!result || !result.awarded) return;
      if (result.reachedFirst) {
        this.celebrateConfetti();
        this.toast('🏆 NEW #1 CHAMPION — GRADE 10!', `+${result.awarded} XP earned! You claimed the Gold Trophy and Grade 10!`, 'gold');
      } else if (result.enteredTop3Pct) {
        this.celebrateConfetti();
        this.toast('💎 TOP 3% VANGUARD UNLOCKED!', `+${result.awarded} XP! You climbed to #${result.newRank} and earned the Top 3% Bonus Award!`, 'gold');
      } else if (result.enteredTop5) {
        this.celebrateConfetti();
        this.toast('⭐ ENTERED TOP 5 — GRADE 9 UNLOCKED!', `+${result.awarded} XP! You jumped to Rank #${result.newRank} (Grade ${result.newGrade})!`, 'gold');
      } else if (result.rankedUp) {
        this.celebrateConfetti();
        this.toast(`🚀 RANK UP! #${result.oldRank} → #${result.newRank}`, `${baseTitle} (+${result.awarded} XP)`, 'success');
      } else {
        this.toast(baseTitle, `+${result.awarded} XP added to your Overall & Weekly standings!`, 'success');
      }
    },

    renderSidebar() {
      const overall = CQ.computeRankings(this.state.students, 'overall', 'ALL');
      const me = overall.find((s) => s.id === this.state.activeStudentId) || overall[0];
      const rankPill = document.getElementById('nav-rank-pill');
      if (rankPill && me) rankPill.textContent = '#' + me.rank;

      document.querySelectorAll('.nav-btn[data-nav]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-nav') === this.ui.view);
      });

      const card = document.getElementById('sidebar-student-card');
      if (card && me) {
        card.innerHTML = `
          <div class="sidebar-student-top">
            ${CQ.Icons.avatar(me, 38)}
            <div>
              <strong>${me.username}</strong>
              <span>#${me.rank} · Grade ${me.grade} · ${me.totalXp.toLocaleString()} XP</span>
            </div>
          </div>
          <div class="mini-track"><div class="mini-fill" style="width:${me.levelProgressPct}%"></div></div>
          <div class="sidebar-footer-actions">
            <button class="btn btn--xs btn--subtle" id="btn-toggle-theme" style="flex:1">
              ${CQ.Icons.ui(this.state.theme === 'dark' ? 'sun' : 'moon', 13)}
              ${this.state.theme === 'dark' ? 'Light' : 'Dark'}
            </button>
            <button class="btn btn--xs btn--subtle" id="btn-reset-demo" title="Reset demo progress">
              ${CQ.Icons.ui('refresh', 13)} Reset
            </button>
          </div>
        `;
      }
    },

    syncProjectPreview() {
      const frame = document.getElementById('project-preview-frame');
      const editor = document.getElementById('project-code-input');
      if (!frame || !editor) return;
      frame.srcdoc = `<!DOCTYPE html><html><body style="margin:12px;background:#0f172a;">${editor.value}</body></html>`;
    },

    render() {
      this.renderSidebar();
      const root = document.getElementById('app-main');
      if (!root) return;

      if (this.ui.view === 'leaderboard') {
        root.innerHTML = CQ.renderLeaderboardView(this.state, this.ui);
      } else if (this.ui.view === 'dashboard') {
        root.innerHTML = CQ.renderDashboardView(this.state);
      } else if (this.ui.view === 'lessons') {
        root.innerHTML = CQ.renderLessonsView(this.state, this.ui);
      } else if (this.ui.view === 'exercises') {
        root.innerHTML = CQ.renderExercisesView(this.state, this.ui);
        this.syncProjectPreview();
      } else if (this.ui.view === 'achievements') {
        root.innerHTML = CQ.renderAchievementsView(this.state);
      }
    },

    bindGlobalEvents() {
      document.addEventListener('click', (e) => {
        const target = e.target.closest('button, [data-class-filter]');
        if (!target) return;

        // Top-level navigation
        const nav = target.getAttribute('data-nav');
        if (nav) {
          this.ui.view = nav;
          this.render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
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

        // Class filter click (both pill & Class League card)
        const clsFilter = target.getAttribute('data-class-filter');
        if (clsFilter) {
          this.ui.lbTab = 'class';
          this.ui.classFilter = clsFilter;
          this.render();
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
          this.ui.lbTab = 'weekly';
          this.render();
          this.celebrateConfetti();
          this.toast(
            `Week ${res.weekNumber} Competition Started!`,
            `Last week's Top 3 (${res.winners.map((w) => w.username).join(', ')}) archived in Hall of Fame!`,
            'gold'
          );
          return;
        }

        // Theme toggle
        if (target.id === 'btn-toggle-theme') {
          this.state.theme = this.state.theme === 'dark' ? 'light' : 'dark';
          document.documentElement.setAttribute('data-theme', this.state.theme);
          CQ.saveState(this.state);
          this.renderSidebar();
          return;
        }

        // Reset demo state
        if (target.id === 'btn-reset-demo') {
          this.state = CQ.resetState();
          this.ui.exerciseFeedback = {};
          this.ui.projectFeedback = {};
          this.ui.projectDrafts = {};
          this.render();
          this.toast('Demo State Reset', 'All rankings, lessons, and exercises restored to initial values.', 'info');
          return;
        }

        // Select lesson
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
            this.notifyRankOutcome(res, `Lesson Mastered: ${res.lesson.title}`);
          }
          return;
        }

        // Claim Daily Task
        const claimTaskId = target.getAttribute('data-claim-task');
        if (claimTaskId) {
          const res = CQ.claimDailyTask(this.state, claimTaskId);
          this.render();
          if (res.status === 'claimed') {
            this.notifyRankOutcome(res, `Daily Quest Claimed: ${res.task.title}`);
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
              title: `Correct! +${res.awarded} XP${res.firstTry ? ' (includes 1st-try accuracy bonus!)' : ''}`,
              detail: res.explanation
            };
            this.render();
            this.notifyRankOutcome(res, 'Exercise Solved!');
          } else if (res.status === 'practice_correct') {
            this.ui.exerciseFeedback[exId] = {
              kind: 'info',
              title: 'Correct — Practice Mode (+0 XP)',
              detail: `${res.explanation} Already mastered exercises do not grant repeat XP.`
            };
            this.render();
          } else if (res.status === 'wrong') {
            this.ui.exerciseFeedback[exId] = {
              kind: 'error',
              title: `Incorrect (+0 XP · Accuracy now ${res.accuracy}%)`,
              detail: `${res.explanation} ${res.message}`,
              hint: res.hint
            };
            this.render();
            if (res.cooldownActivated) {
              this.toast('Fair-Play Cooldown Activated', 'Repeated wrong guesses pause submissions for 8s so you can review the hint.', 'warn');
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
            this.notifyRankOutcome(res, `Practical Project Completed!`);
          } else if (res.status === 'already_done') {
            this.toast('All Checks Passed!', res.message, 'info');
          } else {
            this.toast('Almost There!', 'Check the red items in the Automated Quality Checks list and refine your HTML/CSS.', 'warn');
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

      // Perspective switcher (View as #1 / #7 / #28)
      document.addEventListener('change', (e) => {
        if (e.target && e.target.id === 'perspective-select') {
          this.state.activeStudentId = e.target.value;
          const active = CQ.getActiveStudent(this.state);
          if (active) this.ui.classFilter = active.classId;
          CQ.saveState(this.state);
          this.render();
          this.toast('Perspective Switched', `Now viewing CodeQuest as ${active.username} (Class ${active.classId}).`, 'info');
        }
      });
    },

    startTimers() {
      setInterval(() => {
        // Update weekly countdown digits without touching the rest of the DOM
        const el = document.getElementById('weekly-countdown');
        if (el) {
          const cd = CQ.getWeeklyCountdown();
          el.innerHTML = `
            <span><strong>${String(cd.days).padStart(2, '0')}</strong><small>d</small></span>
            <span><strong>${String(cd.hours).padStart(2, '0')}</strong><small>h</small></span>
            <span><strong>${String(cd.minutes).padStart(2, '0')}</strong><small>m</small></span>
            <span><strong>${String(cd.seconds).padStart(2, '0')}</strong><small>s</small></span>
          `;
        }

        // If on exercises view and any cooldown is active, tick UI every second
        if (this.ui.view === 'exercises') {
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
