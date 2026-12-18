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
      userMenuOpen: false,
      inspectStudentId: null,
      expandedBadgeId: null,
      activeProjectId: 'proj-profile-card',
      sandboxDrafts: {},
      sandboxPreviewMode: {},
      sandboxPrevPassed: {},
      drillSession: null,
      drillAnswerDraft: null,
      drillFeedback: null,
      drillHintOpen: false,
      auth: {
        mode: 'login',
        showcaseTab: 'htmlcss',
        loginId: '',
        loginPass: '',
        remember: true,
        showLoginPass: false,
        showRegPass: false,
        regUsername: '',
        regClass: '10A',
        regAvatarSeed: 0,
        regPass: '',
        error: '',
        shake: false,
        successState: false,
        exiting: false,
        passFocused: false,
        mascotState: 'idle'
      },
      mentor: {
        state: 'idle',
        message: '',
        highlight: ''
      }
    },

    sfx(name, arg) {
      if (global.CQAudio && typeof global.CQAudio[name] === 'function') {
        global.CQAudio[name](arg);
      }
    },

    init() {
      this.state = CQ.loadState();
      document.documentElement.setAttribute('data-theme', this.state.theme || 'dark');
      document.body.classList.toggle('crt-on', !this.state.crtDisabled);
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
        if (res.comboStreak >= 2) this.sfx('combo', res.comboStreak);
        else this.sfx('correct');
        this.notifyRankOutcome(res, 'Успешно решена задача', sourceEl, { skipCoinSfx: true });
        this.setMentorState('celebrating', `Браво! +${res.awarded} XP заклучени на твојот профил.`, { highlight: 'success', autoResetMs: 3200 });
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
        this.sfx('correct');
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
        this.sfx('wrong');
        this.render();
        this.setMentorState('thinking', `За малку! Ѕирни во помошта: ${res.hint || 'Прочитај го објаснувањето и пробај со сличната задача.'}`, { highlight: 'warn', autoResetMs: 6500 });
        if (res.cooldownActivated) {
          this.toast('За малку — земи 8 секунди', 'Ѕирни во помошта, па пробај пак. Размислувањето носи многу повеќе XP!', 'warn');
        }
      } else if (res.status === 'cooldown') {
        this.sfx('wrong');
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

    prefersReducedMotion() {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    },

    /**
     * Anticipation (60–80ms wind-up) + Pose-to-Pose checking state before major action
     */
    runWithAnticipation(el, callback) {
      if (!el || this.prefersReducedMotion()) {
        callback();
        return;
      }
      el.classList.remove('is-anticipating');
      void el.offsetWidth;
      el.classList.add('is-anticipating');
      setTimeout(() => {
        el.classList.remove('is-anticipating');
        callback();
      }, 75);
    },

    /* ---------------- Visual Feedback: Toasts, Rank-Up Banner, Curved Arc XP & Counter ---------------- */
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
        el.classList.add('is-exiting');
        setTimeout(() => el.remove(), 170);
      }, 3600);
    },

    /* ---------------- Mascot Companion & Auth Mascot Reactivity ---------------- */
    getDefaultMentorMessage() {
      if (this.ui.view === 'learn' && this.ui.learnTab === 'projects') {
        return 'Заглави на Flexbox? Прво нацртај ги кутиите на хартија, па кодирај!';
      }
      if (this.ui.view === 'learn') {
        return 'Без кликање на слепо — размислувањето носи бонус XP!';
      }
      if (this.ui.view === 'leaderboard') {
        return 'Кликни на било кој ученик за да ги споредиш бројките.';
      }
      if (this.ui.view === 'profile') {
        return 'Кликни на било кој беџ за да видиш колку си блиску.';
      }
      return 'Избери тема од таблата и расчисти неколку задачи!';
    },

    renderMentorCompanion() {
      const root = document.getElementById('mentor-companion-root');
      if (!root || !CQ.Mascot) return;
      if (!CQ.isAuthenticated(this.state)) {
        root.innerHTML = '';
        return;
      }
      root.innerHTML = CQ.Mascot.renderCompanion({
        state: this.ui.mentor.state || 'idle',
        message: this.ui.mentor.message || this.getDefaultMentorMessage(),
        highlight: this.ui.mentor.highlight || '',
        minimized: Boolean(this.state.mentorMinimized)
      });
    },

    setMentorState(pose, message, opts) {
      const o = opts || {};
      clearTimeout(this._mentorResetTimer);
      this.ui.mentor.state = pose || 'idle';
      this.ui.mentor.message = message || this.getDefaultMentorMessage();
      this.ui.mentor.highlight = o.highlight || '';

      // Fast live DOM update without re-rendering whole page
      const svg = document.getElementById('companion-mascot-svg');
      const textEl = document.querySelector('#mentor-companion-root .mentor-bubble__text');
      const bubbleEl = document.querySelector('#mentor-companion-root .mentor-bubble');
      if (svg) {
        svg.className.baseVal = `cq-mascot mascot--${this.ui.mentor.state}`;
      }
      if (textEl) {
        textEl.textContent = this.ui.mentor.message;
      }
      if (bubbleEl) {
        bubbleEl.className = 'mentor-bubble' + (this.ui.mentor.highlight ? ` mentor-bubble--${this.ui.mentor.highlight}` : '');
      }
      if (!svg) this.renderMentorCompanion();

      if (o.autoResetMs) {
        this._mentorResetTimer = setTimeout(() => {
          this.setMentorState('idle', this.getDefaultMentorMessage(), { highlight: '' });
        }, o.autoResetMs);
      }
    },

    updateAuthMascotLive(pose, line, eyeX, eyeY) {
      const svg = document.getElementById('auth-mascot-svg');
      const lineEl = document.getElementById('auth-mascot-line');
      if (svg) {
        if (pose) svg.className.baseVal = `cq-mascot mascot--${pose}`;
        if (typeof eyeX === 'number') svg.style.setProperty('--eye-x', eyeX.toFixed(2) + 'px');
        if (typeof eyeY === 'number') svg.style.setProperty('--eye-y', eyeY.toFixed(2) + 'px');
      }
      if (lineEl && line) lineEl.textContent = line;
    },

    showRankUpBanner(headline, subline, variant) {
      const root = document.getElementById('rankup-banner-root');
      if (!root) return;
      const show = () => {
        this.sfx('rankUp');
        root.innerHTML = `
          <div class="rankup-banner rankup-banner--${variant || 'accent'} is-celebrating" role="status">
            <span class="rankup-banner__icon rankup-banner__mascot">${CQ.Mascot ? CQ.Mascot.renderSvg({ state: 'celebrating', size: 38 }) : CQ.Icons.ui(variant === 'gold' ? 'trophy' : 'trending', 18)}</span>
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
            setTimeout(() => { root.innerHTML = ''; }, 200);
          }
        }, 5400);
      };
      if (this.prefersReducedMotion()) show();
      else setTimeout(show, 70);
    },

    animateNumber(el, fromVal, toVal, suffix) {
      if (!el || fromVal === toVal) return;
      if (this.prefersReducedMotion()) {
        el.textContent = toVal.toLocaleString() + (suffix || '');
        return;
      }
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

    /**
     * Moving in Arcs (Quadratic Bezier curve) + Anticipation wind-up + Secondary Action landing flash
     */
    spawnFloatingXp(amount, sourceEl, oldXp, newXp) {
      if (!amount || amount <= 0) return;

      const triggerLanding = () => {
        const freshPill = document.getElementById('topbar-xp-pill');
        const freshVal = document.getElementById('topbar-xp-value');
        if (freshPill) {
          freshPill.classList.remove('is-pulsing', 'is-flashing');
          void freshPill.offsetWidth;
          freshPill.classList.add('is-pulsing', 'is-flashing');
        }
        if (freshVal && typeof oldXp === 'number' && typeof newXp === 'number') {
          this.animateNumber(freshVal, oldXp, newXp, ' XP');
        }
        document.querySelectorAll('.progress-fill, .mini-fill, .pixel-bar__fill').forEach((bar) => {
          bar.classList.remove('is-shimmering');
          void bar.offsetWidth;
          bar.classList.add('is-shimmering');
        });
      };

      if (this.prefersReducedMotion()) {
        triggerLanding();
        return;
      }

      const xpPill = document.getElementById('topbar-xp-pill');
      const startRect = sourceEl && sourceEl.getBoundingClientRect
        ? sourceEl.getBoundingClientRect()
        : { left: window.innerWidth * 0.5, top: window.innerHeight * 0.45, width: 0, height: 0 };
      const endRect = xpPill
        ? xpPill.getBoundingClientRect()
        : { left: window.innerWidth - 140, top: 20, width: 80, height: 24 };

      const x0 = startRect.left + startRect.width / 2;
      const y0 = Math.max(72, startRect.top);
      const x2 = endRect.left + endRect.width / 2;
      const y2 = endRect.top + endRect.height / 2;

      // Quadratic Bezier control point: curves gracefully upward and laterally
      const dx = x2 - x0;
      const dy = y2 - y0;
      const cx = (x0 + x2) * 0.5 + (dx >= 0 ? -Math.min(110, Math.abs(dx) * 0.25 + 45) : Math.min(110, Math.abs(dx) * 0.25 + 45));
      const cy = Math.min(y0, y2) - Math.min(120, Math.max(48, Math.abs(dy) * 0.28));

      const floater = document.createElement('div');
      floater.className = 'floating-xp-pill tabular';
      floater.textContent = `+${amount} XP`;
      floater.style.left = x0 + 'px';
      floater.style.top = y0 + 'px';
      document.body.appendChild(floater);

      // Build anticipation dip + 14-point Bezier arc keyframes
      const frames = [
        { transform: 'translate(-50%, -50%) scaleX(1.06) scaleY(0.92)', opacity: 0.95, offset: 0 },
        { transform: 'translate(-50%, calc(-50% + 7px)) scaleX(1.09) scaleY(0.88)', opacity: 1, offset: 0.12 }
      ];
      const steps = 14;
      for (let i = 1; i <= steps; i++) {
        const u = i / steps;
        // Slow-in / slow-out eased parameter along the Bezier curve
        const t = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        const bx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x2;
        const by = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y2;
        const relX = bx - x0;
        const relY = by - y0;
        const scale = 1 - 0.24 * u;
        const opacity = u > 0.82 ? Math.max(0, 1 - (u - 0.82) / 0.18) : 1;
        frames.push({
          transform: `translate(calc(-50% + ${relX.toFixed(1)}px), calc(-50% + ${relY.toFixed(1)}px)) scale(${scale.toFixed(2)})`,
          opacity,
          offset: 0.12 + u * 0.88
        });
      }

      if (typeof floater.animate === 'function') {
        const anim = floater.animate(frames, { duration: 640, easing: 'linear', fill: 'forwards' });
        anim.onfinish = () => {
          floater.remove();
          triggerLanding();
        };
      } else {
        setTimeout(() => {
          floater.remove();
          triggerLanding();
        }, 620);
      }
    },

    notifyRankOutcome(result, baseTitle, sourceEl, opts) {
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
        if (!(opts && opts.skipCoinSfx)) this.sfx('xpCoin');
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
        iframe.srcdoc = `<!DOCTYPE html><html><body style="margin:14px;background:#11131f;">${renderSrc}</body></html>`;
      }
      if (modeTag) {
        modeTag.textContent = mode === 'target' ? 'TARGET MONITOR' : 'LIVE CRT OUTPUT';
      }

      if (checksBox) {
        const prevMap = this.ui.sandboxPrevPassed[sandboxKey] || {};
        const nextMap = {};
        let passedCount = 0;
        let newlyPassed = false;

        spec.checks.forEach((chk) => {
          const passed = CQ.evaluateSandboxCheck(chk, code);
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
              newlyPassed = true;
              li.classList.remove('chk-pop');
              void li.offsetWidth;
              li.classList.add('chk-pop');
            }
          }
        });

        this.ui.sandboxPrevPassed[sandboxKey] = nextMap;
        const allDone = passedCount === spec.checks.length;
        if (countEl) {
          countEl.textContent = `${passedCount}/${spec.checks.length} поминати`;
          countEl.classList.toggle('is-all-done', allDone);
          if (newlyPassed) {
            countEl.classList.remove('goal-count-pop');
            void countEl.offsetWidth;
            countEl.classList.add('goal-count-pop');
          }
        }
        // Staging the Focus + Secondary Action when sandbox goals pass
        const sbRoot = checksBox.closest('.split-sandbox');
        if (sbRoot) sbRoot.classList.toggle('is-sandbox-complete', allDone);
        if (newlyPassed) {
          this.sfx('correct');
          document.querySelectorAll('.progress-fill, .mini-fill, .pixel-bar__fill').forEach((bar) => {
            bar.classList.remove('is-shimmering');
            void bar.offsetWidth;
            bar.classList.add('is-shimmering');
          });
          if (allDone) {
            this.setMentorState('celebrating', 'Чист код! Сите проверки поминаа — кликни за +XP!', { highlight: 'success', autoResetMs: 3600 });
          } else {
            this.setMentorState('celebrating', `Одлично! Помина ${passedCount} од ${spec.checks.length} цели.`, { highlight: 'success', autoResetMs: 2200 });
          }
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

      const lvChip = document.getElementById('hud-level-chip');
      if (lvChip && me) lvChip.textContent = 'LV.' + me.level;

      const mistakesPill = document.getElementById('nav-mistakes-pill');
      const mCount = (this.state.drillMistakes || []).length;
      if (mistakesPill) {
        mistakesPill.hidden = mCount === 0;
        mistakesPill.textContent = String(mCount);
      }

      document.querySelectorAll('.cartridge-tab[data-nav]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-nav') === this.ui.view);
      });

      const right = document.getElementById('topbar-right');
      if (right && me) {
        const crtOn = !this.state.crtDisabled;
        const sfxOn = !global.CQAudio || global.CQAudio.isEnabled();
        right.innerHTML = `
          <span class="hud-metric hud-metric--streak tabular" title="Активна серија">
            ${CQ.Icons.ui('flame', 14)} ${me.streak}D
          </span>
          <span class="hud-metric hud-metric--xp tabular" id="topbar-xp-pill" title="Вкупно XP">
            ${CQ.Icons.ui('bolt', 13)} <span id="topbar-xp-value">${me.totalXp.toLocaleString()} XP</span>
          </span>
          <button class="hud-btn ${sfxOn ? 'is-active' : ''}" id="btn-toggle-sfx" title="Toggle 8-Bit Sound Effects" aria-pressed="${sfxOn ? 'true' : 'false'}">
            SFX:${sfxOn ? 'ON' : 'OFF'}
          </button>
          <button class="hud-btn ${crtOn ? 'is-active' : ''}" id="btn-toggle-crt" title="CRT Scanlines On/Off">
            CRT
          </button>
          <button class="hud-btn" id="btn-toggle-theme" title="Dark Cabinet / Light Paper Theme" aria-label="Промени тема">
            ${CQ.Icons.ui(this.state.theme === 'dark' ? 'sun' : 'moon', 14)}
          </button>
          <button class="hud-btn ${this.ui.demoOpen ? 'is-active' : ''}" id="btn-toggle-demo" aria-expanded="${this.ui.demoOpen ? 'true' : 'false'}" title="Демо и наставнички контроли">
            DEMO
          </button>
          <div class="user-menu-wrap">
            <button class="user-avatar-btn ${this.ui.userMenuOpen ? 'is-open' : ''}" id="btn-toggle-user-menu" aria-expanded="${this.ui.userMenuOpen ? 'true' : 'false'}" aria-haspopup="menu" title="${escapeHtml(me.username)} · Профил и одјава">
              ${CQ.Icons.avatar(me, 26)}
            </button>
            ${this.ui.userMenuOpen ? `
              <div class="user-dropdown reveal-anim" role="menu">
                <div class="user-dropdown__head">
                  <strong>${escapeHtml(me.username)}</strong>
                  <span class="muted-xs tabular">CLASS ${escapeHtml(me.classId)} · #${me.rank} · GR.${me.officialGrade}</span>
                </div>
                <button class="user-dropdown__item" data-nav="profile" role="menuitem">
                  ${CQ.Icons.ui('trophy', 14)} TROPHY CABINET
                </button>
                <button class="user-dropdown__item user-dropdown__item--danger" data-sign-out="true" role="menuitem">
                  ${CQ.Icons.ui('logOut', 14)} SIGN OUT
                </button>
              </div>
            ` : ''}
          </div>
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

    closeInspectDrawer() {
      this.sfx('drawerClose');
      const backdrop = document.getElementById('inspect-backdrop');
      if (backdrop && !this.prefersReducedMotion()) {
        backdrop.classList.add('is-closing');
        document.body.classList.remove('has-focus-overlay');
        setTimeout(() => {
          this.ui.inspectStudentId = null;
          this.renderInspectDrawer();
        }, 160);
      } else {
        this.ui.inspectStudentId = null;
        this.renderInspectDrawer();
      }
    },

    renderInspectDrawer() {
      const root = document.getElementById('inspect-drawer-root');
      if (!root) return;
      root.innerHTML = CQ.renderInspectDrawer(this.state, this.ui);
      document.body.classList.toggle('has-focus-overlay', Boolean(this.ui.inspectStudentId));
    },

    /* ---------------- Authentication Transitions ---------------- */
    completeAuthSuccess(result, triggerBtn) {
      const finishTransition = () => {
        this.sfx('login');
        this.ui.auth.successState = true;
        this.ui.auth.error = '';
        this.renderAuthOnly();

        const doEnterDashboard = () => {
          this.ui.auth.successState = false;
          this.ui.auth.exiting = false;
          this.ui.auth.loginPass = '';
          this.ui.auth.regPass = '';
          this.ui.view = 'dashboard';
          this.ui.userMenuOpen = false;
          this.startDrillSession({ mode: 'topic', topicId: 'programming', difficulty: 'adaptive', stayOnCurrentView: true });
          this.render(true);

          const overall = CQ.computeRankings(this.state.students, 'overall', 'ALL');
          const me = overall.find((s) => s.id === result.student.id) || overall[0];
          const targetRank = me.rank > 1 ? me.rank - 1 : 1;
          const welcomeTitle = result.isNewUser
            ? `Добредојде во CodeQuest, ${me.username}!`
            : `Добредојде назад, ${me.username}!`;
          const welcomeSub = result.isNewUser
            ? `Твојот профил е додаден во Клас ${me.classId}. Реши ја првата задача за твоите први XP!`
            : me.rank === 1
              ? 'Го држиш 1. место (Оценка 10). Продолжи да го браниш врвот!'
              : `Моментално си #${me.rank}. Подготвен за напад на #${targetRank}?`;
          this.toast(welcomeTitle, welcomeSub, result.isNewUser ? 'gold' : 'success', result.isNewUser ? 'rocket' : 'checkCircle');
        };

        if (this.prefersReducedMotion()) {
          doEnterDashboard();
          return;
        }
        setTimeout(() => {
          this.ui.auth.exiting = true;
          const gate = document.getElementById('auth-gate');
          if (gate) gate.classList.add('is-exiting');
          setTimeout(doEnterDashboard, 260);
        }, 320);
      };

      this.runWithAnticipation(triggerBtn, finishTransition);
    },

    triggerAuthError(message) {
      this.sfx('wrong');
      this.ui.auth.error = message;
      this.ui.auth.shake = false;
      this.renderAuthOnly();
      if (!this.prefersReducedMotion()) {
        const card = document.getElementById('auth-card');
        if (card) {
          card.classList.remove('is-shaking');
          void card.offsetWidth;
          card.classList.add('is-shaking');
        }
      }
    },

    renderAuthOnly() {
      const authRoot = document.getElementById('auth-gate-root');
      if (authRoot) authRoot.innerHTML = CQ.renderAuthGate(this.state, this.ui);
    },

    render(animateView) {
      const authRoot = document.getElementById('auth-gate-root');
      const shellRoot = document.getElementById('app-shell-root');
      const isAuthed = CQ.isAuthenticated(this.state);

      if (!isAuthed) {
        if (shellRoot) shellRoot.hidden = true;
        if (authRoot) {
          authRoot.hidden = false;
          authRoot.innerHTML = CQ.renderAuthGate(this.state, this.ui);
        }
        document.body.classList.remove('has-focus-overlay');
        return;
      }

      if (authRoot) {
        authRoot.hidden = true;
        authRoot.innerHTML = '';
      }
      if (shellRoot) shellRoot.hidden = false;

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

      if (animateView && !this.prefersReducedMotion()) {
        root.classList.remove('view-enter');
        void root.offsetWidth;
        root.classList.add('view-enter');
      }

      this.renderInspectDrawer();
      this.renderMentorCompanion();
    },

    /* ---------------- Global Events & Keyboard Shortcuts ---------------- */
    bindGlobalEvents() {
      document.addEventListener('click', (e) => {
        // Close user menu dropdown when clicking outside
        if (this.ui.userMenuOpen && !e.target.closest('.user-menu-wrap')) {
          this.ui.userMenuOpen = false;
          this.renderTopbar();
        }

        // Toggle Mentor Companion minimized state (distraction-free mode)
        if (e.target.closest('[data-toggle-mentor]')) {
          this.sfx('click');
          this.state.mentorMinimized = !this.state.mentorMinimized;
          CQ.saveState(this.state);
          this.renderMentorCompanion();
          return;
        }

        // Toggle 8-Bit Retro SFX On / Off (works on both Auth Gate and main HUD!)
        if (e.target.closest('#btn-toggle-sfx')) {
          if (global.CQAudio) global.CQAudio.toggle();
          if (CQ.isAuthenticated(this.state)) this.renderTopbar();
          else this.renderAuthOnly();
          return;
        }

        // Toggle user avatar dropdown in topbar
        if (e.target.closest('#btn-toggle-user-menu')) {
          this.sfx('click');
          this.ui.userMenuOpen = !this.ui.userMenuOpen;
          this.renderTopbar();
          return;
        }

        // Sign Out (preserves all saved progress!)
        if (e.target.closest('[data-sign-out]')) {
          this.sfx('drawerClose');
          const active = CQ.getActiveStudent(this.state);
          CQ.logoutStudentAccount(this.state);
          this.ui.userMenuOpen = false;
          this.ui.demoOpen = false;
          this.ui.inspectStudentId = null;
          this.ui.auth.mode = 'login';
          this.ui.auth.error = '';
          this.ui.auth.successState = false;
          this.ui.auth.exiting = false;
          this.ui.auth.loginId = active ? active.username : '';
          this.ui.auth.loginPass = '';
          this.render();
          this.toast('Успешна одјава', 'Твојот напредок и XP се безбедно зачувани.', 'info', 'logOut');
          return;
        }

        // Auth Gate controls
        const authModeBtn = e.target.closest('[data-auth-mode]');
        if (authModeBtn) {
          this.sfx('click');
          this.ui.auth.mode = authModeBtn.getAttribute('data-auth-mode');
          this.ui.auth.error = '';
          this.ui.auth.shake = false;
          this.renderAuthOnly();
          return;
        }

        const authShowcaseBtn = e.target.closest('[data-auth-showcase]');
        if (authShowcaseBtn) {
          this.sfx('click');
          this.ui.auth.showcaseTab = authShowcaseBtn.getAttribute('data-auth-showcase');
          this.renderAuthOnly();
          return;
        }

        const togglePassBtn = e.target.closest('[data-toggle-pass]');
        if (togglePassBtn) {
          this.sfx('click');
          const which = togglePassBtn.getAttribute('data-toggle-pass');
          if (which === 'login') this.ui.auth.showLoginPass = !this.ui.auth.showLoginPass;
          else this.ui.auth.showRegPass = !this.ui.auth.showRegPass;
          this.renderAuthOnly();
          return;
        }

        const pickAvatarBtn = e.target.closest('[data-pick-avatar]');
        if (pickAvatarBtn) {
          this.sfx('click');
          this.ui.auth.regAvatarSeed = Number(pickAvatarBtn.getAttribute('data-pick-avatar'));
          this.renderAuthOnly();
          return;
        }

        const pickClassBtn = e.target.closest('[data-pick-class]');
        if (pickClassBtn) {
          this.sfx('click');
          this.ui.auth.regClass = pickClassBtn.getAttribute('data-pick-class');
          this.renderAuthOnly();
          return;
        }

        const demoLoginBtn = e.target.closest('#btn-demo-login');
        if (demoLoginBtn) {
          const res = CQ.loginAsDemoStudent(this.state, true);
          if (res.ok) this.completeAuthSuccess(res, demoLoginBtn);
          return;
        }

        if (e.target.closest('#btn-close-rankup')) {
          this.sfx('click');
          const root = document.getElementById('rankup-banner-root');
          if (root) root.innerHTML = '';
          return;
        }

        const closeInsp = e.target.closest('[data-close-inspect]');
        if (closeInsp) {
          if (closeInsp.id === 'inspect-backdrop' && e.target !== closeInsp) {
            // allow inner clicks
          } else {
            this.closeInspectDrawer();
            if (!closeInsp.getAttribute('data-nav')) return;
          }
        }

        const rivalBtn = e.target.closest('[data-challenge-rival]');
        if (rivalBtn) {
          this.sfx('click');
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

        // Open Boss Stage Live Sandbox project directly from World Map
        const bossProj = e.target.closest('[data-open-boss-project]');
        if (bossProj) {
          this.sfx('click');
          this.ui.activeProjectId = bossProj.getAttribute('data-open-boss-project');
          this.ui.view = 'learn';
          this.ui.learnTab = 'projects';
          this.render(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        // Start specific Informatics topic Drill & Practice
        const startTopic = e.target.closest('[data-start-topic]');
        if (startTopic) {
          this.sfx('click');
          this.startDrillSession({ mode: 'topic', topicId: startTopic.getAttribute('data-start-topic'), difficulty: 'adaptive' });
          return;
        }

        // Start Random or Mistakes Drill & Practice
        const startDrill = e.target.closest('[data-start-drill]');
        if (startDrill) {
          this.sfx('click');
          this.startDrillSession({ mode: startDrill.getAttribute('data-start-drill'), difficulty: 'adaptive' });
          return;
        }

        // Start Drill at specific difficulty (e.g. from Hard daily quest)
        const startDrillDiff = e.target.closest('[data-start-drill-diff]');
        if (startDrillDiff) {
          this.sfx('click');
          this.startDrillSession({ mode: 'random', difficulty: startDrillDiff.getAttribute('data-start-drill-diff') });
          return;
        }

        // Switch difficulty pill inside Drill trainer
        const drillDiff = e.target.closest('[data-drill-diff]');
        if (drillDiff) {
          this.sfx('click');
          const cur = this.ui.drillSession || { mode: 'topic', topicId: 'programming' };
          this.startDrillSession({ mode: cur.mode, topicId: cur.topicId, difficulty: drillDiff.getAttribute('data-drill-diff') });
          return;
        }

        // Restart finished session
        if (e.target.closest('[data-restart-drill]')) {
          this.sfx('click');
          const cur = this.ui.drillSession || { mode: 'topic', topicId: 'programming', difficulty: 'adaptive' };
          this.startDrillSession({ mode: cur.mode, topicId: cur.topicId, difficulty: cur.difficulty });
          return;
        }

        // Select answer inside Drill card (mcq / output / tf / debug)
        const pickAns = e.target.closest('[data-select-drill-answer]');
        if (pickAns) {
          this.sfx('click');
          const raw = pickAns.getAttribute('data-select-drill-answer');
          if (raw === 'true') this.ui.drillAnswerDraft = true;
          else if (raw === 'false') this.ui.drillAnswerDraft = false;
          else this.ui.drillAnswerDraft = Number(raw);
          this.render();
          return;
        }

        // Toggle Hint
        if (e.target.closest('#btn-toggle-hint')) {
          this.sfx('click');
          this.ui.drillHintOpen = !this.ui.drillHintOpen;
          if (this.ui.drillHintOpen) {
            this.state.hintsUsedCount = (this.state.hintsUsedCount || 0) + 1;
            CQ.saveState(this.state);
          }
          this.render();
          if (this.ui.drillHintOpen) {
            const sess = this.ui.drillSession;
            const curQ = sess && (CQ.DRILL_QUESTIONS || []).find((x) => x.id === sess.queue[sess.index]);
            this.setMentorState('thinking', curQ ? `Мала помош: ${curQ.hint}` : 'Размисли чекор по чекор!', { highlight: 'warn', autoResetMs: 5500 });
          }
          return;
        }

        // Check Drill answer ("Провери одговор") with brief anticipation wind-up
        const checkBtn = e.target.closest('#btn-check-drill');
        if (checkBtn && !checkBtn.disabled) {
          this.runWithAnticipation(checkBtn, () => this.checkCurrentDrillAnswer(checkBtn));
          return;
        }

        // Next Drill question
        if (e.target.closest('#btn-next-drill')) {
          this.sfx('click');
          this.advanceDrillQuestion();
          return;
        }

        // Preview mode toggle (Live Output vs Target Preview)
        const previewBtn = e.target.closest('[data-preview-mode]');
        if (previewBtn) {
          this.sfx('click');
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
          this.sfx('click');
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
          this.sfx('click');
          const bid = badgeCard.getAttribute('data-toggle-badge');
          this.ui.expandedBadgeId = this.ui.expandedBadgeId === bid ? null : bid;
          this.render();
          return;
        }

        // Claim Daily Quest with brief anticipation
        const claimTaskEl = e.target.closest('[data-claim-task]');
        if (claimTaskEl) {
          const claimTaskId = claimTaskEl.getAttribute('data-claim-task');
          this.runWithAnticipation(claimTaskEl, () => {
            const res = CQ.claimDailyTask(this.state, claimTaskId);
            this.render();
            if (res.status === 'claimed') {
              this.notifyRankOutcome(res, `Завршена дневна мисија: ${res.task.title}`, claimTaskEl);
              this.setMentorState('celebrating', `Мисијата е освоена! +${res.awarded} XP!`, { highlight: 'success', autoResetMs: 3200 });
            }
          });
          return;
        }

        const target = e.target.closest('button, [data-class-pill], [data-inspect-student]');
        if (!target) return;

        // Open Student Quick-Inspect Drawer
        const inspectId = target.getAttribute('data-inspect-student');
        if (inspectId) {
          this.sfx('drawerOpen');
          this.ui.inspectStudentId = inspectId;
          this.renderInspectDrawer();
          return;
        }

        // Top-level 4-tab navigation with crisp view transition
        const nav = target.getAttribute('data-nav');
        if (nav) {
          this.sfx('click');
          const changed = this.ui.view !== nav;
          this.ui.view = nav;
          if (changed) {
            this.ui.mentor.state = 'idle';
            this.ui.mentor.message = this.getDefaultMentorMessage();
            this.ui.mentor.highlight = '';
          }
          this.render(changed);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        // Learn & Code sub-tab (Drill vs Projects)
        const learnTab = target.getAttribute('data-learn-tab');
        if (learnTab) {
          this.sfx('click');
          this.ui.learnTab = learnTab;
          this.render();
          return;
        }

        // Leaderboard sub-tab
        const lbTab = target.getAttribute('data-lb-tab');
        if (lbTab) {
          this.sfx('click');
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
          this.sfx('click');
          this.ui.lbSort = sortBy;
          this.render();
          return;
        }

        // Class filter pill
        const clsPill = target.getAttribute('data-class-pill');
        if (clsPill) {
          this.sfx('click');
          this.ui.classFilter = clsPill;
          this.render();
          return;
        }

        // Toggle Demo Controls drawer
        if (target.id === 'btn-toggle-demo') {
          this.sfx('click');
          this.ui.demoOpen = !this.ui.demoOpen;
          this.renderTopbar();
          return;
        }

        // Toggle Show All / Top 15
        if (target.id === 'btn-toggle-show-all') {
          this.sfx('click');
          this.ui.showAll = !this.ui.showAll;
          this.render();
          return;
        }

        // Find My Rank
        if (target.id === 'btn-jump-me') {
          this.sfx('click');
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
          this.sfx('rankUp');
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

        // CRT Scanlines toggle (works on both Auth Gate and main app!)
        if (target.id === 'btn-toggle-crt') {
          this.sfx('click');
          this.state.crtDisabled = !this.state.crtDisabled;
          document.body.classList.toggle('crt-on', !this.state.crtDisabled);
          CQ.saveState(this.state);
          if (CQ.isAuthenticated(this.state)) this.renderTopbar();
          else this.renderAuthOnly();
          return;
        }

        // Theme toggle (works on both Auth Gate and main app!)
        if (target.id === 'btn-toggle-theme') {
          this.sfx('click');
          this.state.theme = this.state.theme === 'dark' ? 'light' : 'dark';
          document.documentElement.setAttribute('data-theme', this.state.theme);
          CQ.saveState(this.state);
          if (CQ.isAuthenticated(this.state)) this.renderTopbar();
          else this.renderAuthOnly();
          return;
        }

        // Reset demo state (keeps active demo session signed in)
        if (target.id === 'btn-reset-demo') {
          this.sfx('click');
          this.state = CQ.resetState();
          CQ.saveSession('stu-me', true);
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
          this.sfx('click');
          this.ui.activeProjectId = projSel;
          this.render();
          return;
        }

        // Verify Practical Project with brief anticipation wind-up
        if (target.id === 'btn-verify-project') {
          const projId = target.getAttribute('data-project-id');
          this.runWithAnticipation(target, () => {
            const key = 'project:' + projId;
            const editor = document.getElementById('editor-' + key);
            const code = editor ? editor.value : '';
            this.ui.sandboxDrafts[key] = code;
            const res = CQ.verifyProject(this.state, projId, code);
            this.render();
            if (res.status === 'completed') {
              this.notifyRankOutcome(res, 'Практичниот проект е успешно завршен!', target);
              this.setMentorState('celebrating', `Чист код! Проектот донесе +${res.awarded} XP!`, { highlight: 'success', autoResetMs: 3600 });
            } else if (res.status === 'already_done') {
              this.sfx('correct');
              this.toast('Сите проверки поминаа', 'Проектот е веќе признаен (Режим за повторување).', 'info');
            } else {
              this.sfx('wrong');
              this.toast('Непоминати проверки', 'Пополни ги преостанатите барања во листата Автоматски проверки.', 'warn');
            }
          });
        }
      });

      // Auth Form Submissions (Enter key & Submit button)
      document.addEventListener('submit', (e) => {
        if (e.target && e.target.id === 'auth-login-form') {
          e.preventDefault();
          const submitBtn = document.getElementById('btn-auth-submit');
          const res = CQ.loginStudentAccount(this.state, this.ui.auth.loginId, this.ui.auth.loginPass, this.ui.auth.remember !== false);
          if (!res.ok) {
            this.triggerAuthError(res.message);
            return;
          }
          this.completeAuthSuccess(res, submitBtn);
          return;
        }

        if (e.target && e.target.id === 'auth-signup-form') {
          e.preventDefault();
          const submitBtn = document.getElementById('btn-auth-submit');
          const res = CQ.registerStudentAccount(this.state, {
            username: this.ui.auth.regUsername,
            classId: this.ui.auth.regClass,
            avatarSeed: this.ui.auth.regAvatarSeed,
            password: this.ui.auth.regPass,
            remember: true
          });
          if (!res.ok) {
            this.triggerAuthError(res.message);
            return;
          }
          this.completeAuthSuccess(res, submitBtn);
        }
      });

      // Live Editor, Auth Inputs, Fill-in-the-blank & Leaderboard Search inputs
      document.addEventListener('input', (e) => {
        if (e.target && e.target.id === 'auth-login-id') {
          this.ui.auth.loginId = e.target.value;
          this.ui.auth.error = '';
          const eyeX = Math.max(-2.8, Math.min(2.8, (e.target.value.length / 18) * 5.6 - 2.8));
          this.updateAuthMascotLive('typing', 'Одлично, продолжи со внесување...', eyeX, 1.5);
          return;
        }
        if (e.target && e.target.id === 'auth-login-pass') {
          this.ui.auth.loginPass = e.target.value;
          this.ui.auth.error = '';
          return;
        }
        if (e.target && e.target.id === 'auth-reg-pass') {
          this.ui.auth.regPass = e.target.value;
          this.ui.auth.error = '';
          return;
        }
        if (e.target && e.target.id === 'auth-reg-username') {
          this.ui.auth.regUsername = e.target.value;
          this.ui.auth.error = '';
          const eyeX = Math.max(-2.8, Math.min(2.8, (e.target.value.length / 16) * 5.6 - 2.8));
          // Live availability & live avatar initials update without re-rendering input!
          const avail = CQ.checkUsernameAvailability(this.state, e.target.value);
          const statusEl = document.getElementById('auth-username-status');
          if (statusEl) {
            statusEl.className = `avail-badge avail-badge--${avail.status}`;
            statusEl.innerHTML = avail.status === 'available'
              ? `${CQ.Icons.ui('check', 12)} ${escapeHtml(avail.message)}`
              : escapeHtml(avail.message);
          }
          const previewEl = document.getElementById('auth-avatar-preview');
          if (previewEl) {
            previewEl.innerHTML = CQ.Icons.avatar({
              username: e.target.value.trim() || 'CQ',
              avatarSeed: this.ui.auth.regAvatarSeed
            }, 34);
          }
          this.updateAuthMascotLive(
            avail.status === 'taken' ? 'thinking' : 'typing',
            avail.status === 'taken' ? 'Тоа име е зафатено — пробај друго!' : 'Одличен избор на корисничко име!',
            eyeX,
            1.5
          );
          return;
        }

        if (e.target && e.target.id === 'drill-fill-input') {
          this.sfx('typeKey');
          this.ui.drillAnswerDraft = e.target.value;
          const btn = document.getElementById('btn-check-drill');
          if (btn) btn.disabled = e.target.value.trim() === '';
          this.setMentorState('typing', 'Одлично — пишуваш код во живо!', { autoResetMs: 1100 });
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
          this.sfx('typeKey');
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
          this.setMentorState('typing', 'Одлично темпо — го проверувам твојот CSS во живо...', { autoResetMs: 1100 });
        }
      });

      // Auth Gate Password Shy / Peek reactivity on focusin / focusout
      document.addEventListener('focusin', (e) => {
        if (e.target && (e.target.id === 'auth-login-pass' || e.target.id === 'auth-reg-pass')) {
          this.ui.auth.passFocused = true;
          const isShown = e.target.id === 'auth-login-pass' ? this.ui.auth.showLoginPass : this.ui.auth.showRegPass;
          this.updateAuthMascotLive(
            isShown ? 'peek' : 'shy',
            isShown ? 'Само ѕиркам дали е точно напишана...' : 'Не гледам — твојата лозинка е приватна.',
            0,
            0
          );
        } else if (e.target && (e.target.id === 'auth-login-id' || e.target.id === 'auth-reg-username')) {
          this.ui.auth.passFocused = false;
          this.updateAuthMascotLive('idle', 'Внеси го твоето корисничко име.', 0, 1.2);
        }
      });

      document.addEventListener('focusout', (e) => {
        if (e.target && (e.target.id === 'auth-login-pass' || e.target.id === 'auth-reg-pass')) {
          const nextEl = e.relatedTarget;
          if (nextEl && nextEl.closest && nextEl.closest('[data-toggle-pass]')) return;
          this.ui.auth.passFocused = false;
          if (!this.ui.auth.successState) {
            this.updateAuthMascotLive('idle', 'Подготвен за најава!', 0, 0);
          }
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

      // Select dropdowns & checkboxes
      document.addEventListener('change', (e) => {
        if (e.target && e.target.id === 'auth-remember') {
          this.ui.auth.remember = e.target.checked;
          return;
        }
        if (e.target && e.target.id === 'drill-topic-select') {
          this.sfx('click');
          const curDiff = (this.ui.drillSession && this.ui.drillSession.difficulty) || 'adaptive';
          this.startDrillSession({ mode: 'topic', topicId: e.target.value, difficulty: curDiff });
        } else if (e.target && e.target.id === 'perspective-select') {
          this.sfx('click');
          this.state.activeStudentId = e.target.value;
          CQ.saveState(this.state);
          this.render();
          const active = CQ.getActiveStudent(this.state);
          this.toast('Променет преглед', `Сега гледаш како ${active.username} (Клас ${active.classId}).`, 'info');
        } else if (e.target && e.target.id === 'lb-sort-select') {
          this.sfx('click');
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

        // Ctrl/Cmd+Enter inside Live Sandbox verifies project immediately (Jakob's Law)
        if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-sandbox-editor') && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          const verifyBtn = document.getElementById('btn-verify-project');
          if (verifyBtn) verifyBtn.click();
          return;
        }

        // Enter inside fill-in-the-blank input submits directly
        if (e.target && e.target.id === 'drill-fill-input' && e.key === 'Enter') {
          e.preventDefault();
          const btn = document.getElementById('btn-check-drill') || document.getElementById('btn-next-drill');
          if (btn && !btn.disabled) btn.click();
          return;
        }

        if (e.key === 'Escape') {
          if (this.ui.userMenuOpen) {
            this.ui.userMenuOpen = false;
            this.renderTopbar();
            return;
          }
          if (this.ui.inspectStudentId) {
            this.closeInspectDrawer();
            return;
          }
        }

        const tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

        // Familiar '/' shortcut focuses Leaderboard search (Jakob's Law)
        if (e.key === '/' && this.ui.view === 'leaderboard' && !this.ui.inspectStudentId) {
          const searchEl = document.getElementById('lb-search-input');
          if (searchEl) {
            e.preventDefault();
            searchEl.focus();
            searchEl.select();
            return;
          }
        }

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
              this.sfx('click');
              this.ui.drillAnswerDraft = picked;
              this.render();
            }
          } else if (q.type === 'tf') {
            if (e.key === '1') { e.preventDefault(); this.sfx('click'); this.ui.drillAnswerDraft = true; this.render(); }
            if (e.key === '2') { e.preventDefault(); this.sfx('click'); this.ui.drillAnswerDraft = false; this.render(); }
          } else if (q.type === 'debug') {
            const num = Number(e.key);
            if (num >= 1 && num <= (q.codeLines || []).length) {
              e.preventDefault();
              this.sfx('click');
              this.ui.drillAnswerDraft = num;
              this.render();
            }
          }
        }
      });

      // Subtle World Map stage hover tick (deduplicated per node + throttled in CQAudio)
      let lastHoveredStage = null;
      document.addEventListener('pointerover', (e) => {
        if (e.pointerType !== 'mouse') return;
        const stage = e.target && e.target.closest ? e.target.closest('.stage-node') : null;
        if (stage && stage !== lastHoveredStage) {
          lastHoveredStage = stage;
          this.sfx('hover');
        } else if (!stage) {
          lastHoveredStage = null;
        }
      });

      // Solid Drawing in 3D: subtle pointer micro-tilt + Auth Mascot smooth pupil tracking
      let activeTiltCard = null;
      document.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || this.prefersReducedMotion()) return;

        // Subtle pupil tracking on Auth Gate when not covering eyes
        const authSvg = document.getElementById('auth-mascot-svg');
        if (authSvg && !this.ui.auth.passFocused && !this.ui.auth.successState) {
          const r = authSvg.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 260));
          const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 220));
          authSvg.style.setProperty('--eye-x', (dx * 3).toFixed(2) + 'px');
          authSvg.style.setProperty('--eye-y', (dy * 2).toFixed(2) + 'px');
        }

        const card = e.target && e.target.closest ? e.target.closest('[data-tilt-card="true"]') : null;
        if (activeTiltCard && activeTiltCard !== card) {
          activeTiltCard.style.removeProperty('--tilt-x');
          activeTiltCard.style.removeProperty('--tilt-y');
          activeTiltCard = null;
        }
        if (!card) return;
        activeTiltCard = card;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
        const py = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
        card.style.setProperty('--tilt-x', (-py * 6.5).toFixed(2) + 'deg');
        card.style.setProperty('--tilt-y', (px * 6.5).toFixed(2) + 'deg');
      });

      document.addEventListener('pointerout', (e) => {
        if (activeTiltCard && (!e.relatedTarget || !activeTiltCard.contains(e.relatedTarget))) {
          activeTiltCard.style.removeProperty('--tilt-x');
          activeTiltCard.style.removeProperty('--tilt-y');
          activeTiltCard = null;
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
