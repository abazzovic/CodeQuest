/**
 * CodeQuest — Competitive Leaderboard, Grading & Anti-Spam XP Engine
 */
(function (global) {
  'use strict';

  const CQ = (global.CodeQuest = global.CodeQuest || {});
  const STORAGE_KEY = 'codequest_mk_drill_v2';
  const SESSION_KEY = 'codequest_active_session_v1';

  /**
   * Deterministic local hash for prototype password storage (never stores plaintext)
   */
  CQ.hashPassword = function (plain) {
    const str = 'cq_salt_2026::' + String(plain || '');
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 'cqh_' + (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  };

  function createDefaultAuthAccounts() {
    const demoHash = CQ.hashPassword('codequest');
    return [
      { studentId: 'stu-me', username: 'Elena_Web16', email: 'elena@codequest.mk', passwordHash: demoHash },
      { studentId: 'stu-01', username: 'Aria_GridMaster', email: 'aria@codequest.mk', passwordHash: demoHash },
      { studentId: 'stu-20', username: 'Damir_CSS', email: 'damir@codequest.mk', passwordHash: demoHash }
    ];
  }

  function createFreshActivity7d() {
    const dayNames = ['Нед', 'Пон', 'Вто', 'Сре', 'Чет', 'Пет', 'Саб'];
    const now = new Date();
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - idx));
      return {
        label: idx === 6 ? 'Денес' : dayNames[d.getDay()],
        dateStr: `${d.getDate()}.${d.getMonth() + 1}`,
        xp: 0,
        actions: 0
      };
    });
  }

  function createFreshUserProfile(username) {
    return {
      rivalStudentId: null,
      comboStreak: 0,
      completedLessons: [],
      solvedExercises: {},
      exerciseAttempts: {},
      completedProjects: [],
      solvedDrills: {},
      drillMistakes: [],
      drillAttempts: {},
      adaptiveEnabled: true,
      adaptiveDifficulty: 'easy',
      adaptiveCorrectStreak: 0,
      adaptiveWrongStreak: 0,
      mistakesFixedCount: 0,
      hintsUsedCount: 0,
      dailyTaskProgress: {
        'dt-drill': { count: 0, claimed: false },
        'dt-mistakes': { count: 0, claimed: false },
        'dt-hard': { count: 0, claimed: false }
      },
      dailyActivity7d: createFreshActivity7d(),
      activityLog: [
        { time: 'Сега', text: `Добредојде во CodeQuest, ${username}! Твојата серија од 1 ден започна.`, xp: 0, type: 'streak' }
      ]
    };
  }

  const PROFILE_KEYS = [
    'rivalStudentId', 'comboStreak', 'completedLessons', 'solvedExercises', 'exerciseAttempts',
    'completedProjects', 'solvedDrills', 'drillMistakes', 'drillAttempts', 'adaptiveEnabled',
    'adaptiveDifficulty', 'adaptiveCorrectStreak', 'adaptiveWrongStreak', 'mistakesFixedCount',
    'hintsUsedCount', 'dailyTaskProgress', 'dailyActivity7d', 'activityLog'
  ];

  function snapshotActiveProfile(state) {
    if (!state || !state.activeStudentId) return;
    state.userProfiles = state.userProfiles || {};
    const snap = {};
    PROFILE_KEYS.forEach((k) => {
      snap[k] = JSON.parse(JSON.stringify(state[k] !== undefined ? state[k] : null));
    });
    state.userProfiles[state.activeStudentId] = snap;
  }

  function applyProfileToState(state, studentId, fallbackUsername) {
    state.userProfiles = state.userProfiles || {};
    const saved = state.userProfiles[studentId];
    const source = saved || (studentId === 'stu-me' ? null : createFreshUserProfile(fallbackUsername || 'Ученик'));
    if (source) {
      PROFILE_KEYS.forEach((k) => {
        if (source[k] !== undefined) {
          state[k] = JSON.parse(JSON.stringify(source[k]));
        }
      });
    }
    state.activeStudentId = studentId;
  }

  CQ.getLevelInfo = function (totalXp) {
    const tiers = CQ.LEVEL_TITLES;
    let current = tiers[0];
    let next = tiers[1];
    for (let i = 0; i < tiers.length; i++) {
      if (totalXp >= tiers[i].minXp) {
        current = tiers[i];
        next = tiers[i + 1] || null;
      }
    }
    const xpIntoLevel = totalXp - current.minXp;
    const xpSpan = next ? next.minXp - current.minXp : 1500;
    const progressPct = next ? Math.min(100, Math.round((xpIntoLevel / xpSpan) * 100)) : 100;
    const xpToNextLevel = next ? Math.max(0, next.minXp - totalXp) : 0;
    return {
      level: current.level,
      title: current.title,
      nextTitle: next ? next.title : 'Max Mastery',
      progressPct,
      xpToNextLevel,
      currentMin: current.minXp,
      nextMin: next ? next.minXp : current.minXp + 1500
    };
  };

  CQ.getStreakMultiplier = function (streak) {
    if (streak >= 14) return { mult: 1.2, label: '+20% бонус за серија' };
    if (streak >= 7) return { mult: 1.1, label: '+10% бонус за серија' };
    if (streak >= 3) return { mult: 1.05, label: '+5% бонус за серија' };
    return { mult: 1.0, label: 'Без бонус (достигни 3 дена)' };
  };

  /**
   * Automatic ranking calculator with transparent tie-breaking:
   * 1. Primary metric: weeklyXp (in 'weekly' mode) or totalXp (in 'overall' / 'class' mode)
   * 2. Tie-breaker 1: Exercise accuracy (%)
   * 3. Tie-breaker 2: Completed lessons
   * 4. Tie-breaker 3: Total XP
   */
  CQ.computeRankings = function (students, mode, classFilter, sortBy) {
    // First compute authoritative overall ranks & official grades so grades stay 100% consistent everywhere
    const overallSorted = students.slice().sort((a, b) => {
      if (b.totalXp !== a.totalXp) return b.totalXp - a.totalXp;
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      if (b.lessonsCompleted !== a.lessonsCompleted) return b.lessonsCompleted - a.lessonsCompleted;
      return 0;
    });
    const overallTotal = overallSorted.length;
    const overallTop3Cutoff = Math.max(1, Math.ceil(overallTotal * 0.03));
    const officialById = {};
    overallSorted.forEach((stu, idx) => {
      const oRank = idx + 1;
      const oTop3 = oRank <= overallTop3Cutoff;
      const gInfo = CQ.calculateGrade(oRank, stu, oTop3);
      officialById[stu.id] = {
        officialRank: oRank,
        officialGrade: gInfo.grade,
        officialGradeLabel: gInfo.label,
        officialGradeReason: gInfo.reason,
        isOfficialTop3Percent: oTop3,
        officialTop3Cutoff: overallTop3Cutoff
      };
    });

    let pool = students.slice();
    if (classFilter && classFilter !== 'ALL') {
      pool = pool.filter((s) => s.classId === classFilter);
    }

    const metricKey = mode === 'weekly' ? 'weeklyXp' : 'totalXp';
    const effectiveSort = sortBy || (mode === 'weekly' ? 'weekly' : 'xp');

    pool.sort((a, b) => {
      if (effectiveSort === 'accuracy') {
        if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
        return b.totalXp - a.totalXp;
      }
      if (effectiveSort === 'lessons') {
        if (b.lessonsCompleted !== a.lessonsCompleted) return b.lessonsCompleted - a.lessonsCompleted;
        return b.totalXp - a.totalXp;
      }
      if (effectiveSort === 'weekly') {
        if (b.weeklyXp !== a.weeklyXp) return b.weeklyXp - a.weeklyXp;
        if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
        return b.totalXp - a.totalXp;
      }
      if (b[metricKey] !== a[metricKey]) return b[metricKey] - a[metricKey];
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      if (b.lessonsCompleted !== a.lessonsCompleted) return b.lessonsCompleted - a.lessonsCompleted;
      return b.totalXp - a.totalXp;
    });

    const totalCount = pool.length;
    const top3PercentCutoff = Math.max(1, Math.ceil(totalCount * 0.03));

    return pool.map((student, idx) => {
      const rank = idx + 1;
      const isTop3Percent = rank <= top3PercentCutoff;
      const percentile = totalCount > 0 ? Math.max(1, Math.round((rank / totalCount) * 100)) : 100;
      const official = officialById[student.id];
      const gradeInfo = CQ.calculateGrade(rank, student, isTop3Percent);
      const levelInfo = CQ.getLevelInfo(student.totalXp);
      const rankDelta = (student.prevOverallRank || official.officialRank) - official.officialRank;
      const weeklyDelta = student.weeklyXp - (student.prevWeeklyXp || 0);
      const weeklyDeltaPct = student.prevWeeklyXp > 0
        ? Math.round((weeklyDelta / student.prevWeeklyXp) * 100)
        : 0;

      return Object.assign({}, student, {
        rank,
        officialRank: official.officialRank,
        officialGrade: official.officialGrade,
        officialGradeReason: official.officialGradeReason,
        isOfficialTop3Percent: official.isOfficialTop3Percent,
        metricXp: student[metricKey],
        isTop3Percent,
        top3PercentCutoff,
        percentile,
        grade: mode === 'weekly' ? official.officialGrade : gradeInfo.grade,
        gradeLabel: mode === 'weekly' ? official.officialGradeLabel : gradeInfo.label,
        gradeReason: mode === 'weekly' ? official.officialGradeReason : gradeInfo.reason,
        weeklyBonusEligible: mode === 'weekly' && rank <= 5,
        weeklyBonusXp: mode === 'weekly' ? (rank === 1 ? 150 : rank === 2 ? 90 : rank === 3 ? 60 : rank <= 5 ? 40 : 0) : 0,
        hasBonusAward: isTop3Percent,
        tierBadge: CQ.getRankTier(rank, isTop3Percent),
        level: levelInfo.level,
        levelTitle: levelInfo.title,
        levelProgressPct: levelInfo.progressPct,
        xpToNextLevel: levelInfo.xpToNextLevel,
        rankDelta,
        weeklyDelta,
        weeklyDeltaPct
      });
    });
  };

  /**
   * Grading Rules (clearly documented to students):
   * - 1st place: Grade 10
   * - 2nd, 3rd, 4th, 5th places: Grade 9
   * - Top 3% of students: Special Recognition & Bonus Award ("Top 3% Vanguard")
   * - Ranks 6+: Mastery-based standing (Grade 8 / 7 / 6 based on accuracy & lesson progress)
   */
  CQ.calculateGrade = function (rank, student, isTop3Percent) {
    if (rank === 1) {
      return {
        grade: 10,
        label: 'Оценка 10 · Шампион',
        reason: 'Награда за 1. место во вкупниот пласман',
        isRankingGrade: true
      };
    }
    if (rank >= 2 && rank <= 5) {
      return {
        grade: 9,
        label: 'Оценка 9 · Топ 5',
        reason: `Ранг #${rank} (Топ 2–5 пласман)`,
        isRankingGrade: true
      };
    }
    const lessonRatio = student.lessonsCompleted / (student.totalLessons || 24);
    if (student.accuracy >= 88 && lessonRatio >= 0.7) {
      return {
        grade: 8,
        label: 'Оценка 8 · Одлично совладување',
        reason: 'Висока точност (88%+) и редовно вежбање',
        isRankingGrade: false
      };
    }
    if (student.accuracy >= 78 && lessonRatio >= 0.45) {
      return {
        grade: 7,
        label: 'Оценка 7 · Стабилен напредок',
        reason: 'Континуирано вежбање и раст на точноста',
        isRankingGrade: false
      };
    }
    return {
      grade: 6,
      label: 'Оценка 6 · Почетно темпо',
      reason: 'Продолжи со вежбање за повисока оценка',
      isRankingGrade: false
    };
  };

  CQ.getRankTier = function (rank, isTop3Percent) {
    if (rank === 1) return { type: 'gold', label: '1st · Gold Trophy', color: '#F5C451' };
    if (rank === 2) return { type: 'silver', label: '2nd · Silver Trophy', color: '#C9D4E8' };
    if (rank === 3) return { type: 'bronze', label: '3rd · Bronze Trophy', color: '#D98A4E' };
    if (rank === 4) return { type: 'badge4', label: '4th · Elite Crest', color: '#7C5CFF' };
    if (rank === 5) return { type: 'badge5', label: '5th · Honor Crest', color: '#22D3EE' };
    if (isTop3Percent) return { type: 'vanguard', label: 'Top 3% Vanguard', color: '#34D399' };
    return { type: 'standard', label: `Rank #${rank}`, color: '#94A3B8' };
  };

  /**
   * Compute Class vs. Class competition standings
   */
  CQ.computeClassStandings = function (students) {
    return CQ.CLASSES.map((cls) => {
      const members = students.filter((s) => s.classId === cls.id);
      const count = members.length || 1;
      const totalXp = members.reduce((sum, m) => sum + m.totalXp, 0);
      const weeklyXp = members.reduce((sum, m) => sum + m.weeklyXp, 0);
      const avgXp = Math.round(totalXp / count);
      const avgWeeklyXp = Math.round(weeklyXp / count);
      const avgAccuracy = Math.round(members.reduce((sum, m) => sum + m.accuracy, 0) / count);
      const avgLessons = (members.reduce((sum, m) => sum + m.lessonsCompleted, 0) / count).toFixed(1);
      const sorted = members.slice().sort((a, b) => b.totalXp - a.totalXp);
      const leader = sorted[0] || null;
      return Object.assign({}, cls, {
        memberCount: members.length,
        avgXp,
        avgWeeklyXp,
        avgAccuracy,
        avgLessons,
        leader
      });
    }).sort((a, b) => b.avgWeeklyXp - a.avgWeeklyXp);
  };

  /**
   * Personal motivation & next-milestone calculator
   */
  CQ.getPersonalInsights = function (rankedList, activeStudentId, mode) {
    const idx = rankedList.findIndex((s) => s.id === activeStudentId);
    if (idx === -1) return null;

    const me = rankedList[idx];
    const above = idx > 0 ? rankedList[idx - 1] : null;
    const rank5 = rankedList[4] || null;
    const rank1 = rankedList[0] || null;
    const top3CutoffStudent = rankedList[me.top3PercentCutoff - 1] || null;

    const xpToNextRank = above ? Math.max(1, above.metricXp - me.metricXp + 1) : 0;
    const xpToTop5 = rank5 && me.rank > 5 ? Math.max(1, rank5.metricXp - me.metricXp + 1) : 0;
    const xpToFirst = rank1 && me.rank > 1 ? Math.max(1, rank1.metricXp - me.metricXp + 1) : 0;
    const xpToTop3Pct = top3CutoffStudent && !me.isTop3Percent
      ? Math.max(1, top3CutoffStudent.metricXp - me.metricXp + 1)
      : 0;

    // Progress bar toward overtaking next student
    let nextRankProgressPct = 100;
    if (above) {
      const below = rankedList[idx + 1];
      const floorXp = below ? below.metricXp : Math.max(0, above.metricXp - 300);
      const span = Math.max(1, above.metricXp - floorXp);
      nextRankProgressPct = Math.min(98, Math.max(12, Math.round(((me.metricXp - floorXp) / span) * 100)));
    }

    let quickTip = '';
    if (!above) {
      quickTip = 'Го држиш 1. место! Одржувај ја точноста и серијата за Оценка 10.';
    } else if (xpToNextRank <= 60) {
      quickTip = `Реши 1 средна задача (+60 XP) за да го престигнеш ${above.username}!`;
    } else if (xpToNextRank <= 130) {
      quickTip = `1 напредна задача (+110 XP) или 2 средни задачи те носат на #${above.rank}!`;
    } else {
      quickTip = `Реши серија Drill & Practice задачи или проект (+220 XP) за да ја затвориш разликата од ${xpToNextRank} XP.`;
    }

    let encouragement = '';
    if (me.rank === 1) {
      encouragement = `Одлично водство! Твојата точност од ${me.accuracy}% и серија од ${me.streak} дена ти носат Оценка 10 и Топ 3% признание.`;
    } else if (me.rank <= 5) {
      encouragement = `Сигурно си во Топ 5 (Оценка 9)! Само ${xpToFirst.toLocaleString()} XP те делат од 1. место и Оценка 10.`;
    } else if (me.rankDelta > 0) {
      encouragement = `Одличен напредок — скокна +${me.rankDelta} места од минатата недела со ${me.accuracy}% точност! Уште ${xpToNextRank} XP до #${above.rank}.`;
    } else {
      encouragement = `Секоја решена задача го утврдува твоето знаење по информатика. Само ${xpToNextRank} XP те делат од #${above.rank}!`;
    }

    return {
      me,
      above,
      xpToNextRank,
      xpToTop5,
      xpToFirst,
      xpToTop3Pct,
      nextRankProgressPct,
      quickTip,
      encouragement,
      mode
    };
  };

  /**
   * State Manager with localStorage persistence
   */
  function createDefaultActivity7d() {
    const dayNames = ['Нед', 'Пон', 'Вто', 'Сре', 'Чет', 'Пет', 'Саб'];
    const baseXp = [120, 185, 95, 240, 160, 210, 113];
    const baseActs = [2, 4, 2, 5, 3, 4, 2];
    const now = new Date();
    return baseXp.map((xp, idx) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - idx));
      return {
        label: idx === 6 ? 'Денес' : dayNames[d.getDay()],
        dateStr: `${d.getDate()}.${d.getMonth() + 1}`,
        xp,
        actions: baseActs[idx]
      };
    });
  }

  function createDefaultState() {
    return {
      weekNumber: 50,
      activeStudentId: 'stu-me',
      rivalStudentId: null,
      comboStreak: 0,
      students: CQ.createInitialStudents(),
      completedLessons: ['html-semantics', 'css-box-model'],
      solvedExercises: {},
      exerciseAttempts: {},
      completedProjects: [],
      // Drill & Practice state (реален почетен напредок по 9-те теми)
      solvedDrills: {
        'prog-out-2': { firstTry: true, earnedXp: 60 },
        'prog-fill-1': { firstTry: true, earnedXp: 60 },
        'prog-dbg-1': { firstTry: true, earnedXp: 110 },
        'alg-mcq-1': { firstTry: true, earnedXp: 30 },
        'alg-tf-1': { firstTry: true, earnedXp: 30 },
        'cond-out-1': { firstTry: true, earnedXp: 30 },
        'cond-fill-1': { firstTry: true, earnedXp: 60 },
        'loop-out-1': { firstTry: true, earnedXp: 30 },
        'arr-mcq-1': { firstTry: true, earnedXp: 30 },
        'sys-mcq-1': { firstTry: true, earnedXp: 30 },
        'sys-tf-1': { firstTry: true, earnedXp: 30 },
        'sys-mcq-2': { firstTry: true, earnedXp: 60 },
        'num-mcq-1': { firstTry: true, earnedXp: 30 },
        'num-mcq-2': { firstTry: true, earnedXp: 60 },
        'net-mcq-1': { firstTry: true, earnedXp: 30 }
      },
      drillMistakes: ['cond-dbg-1', 'num-fill-1'],
      drillAttempts: {},
      adaptiveEnabled: true,
      adaptiveDifficulty: 'medium',
      adaptiveCorrectStreak: 0,
      adaptiveWrongStreak: 0,
      mistakesFixedCount: 3,
      hintsUsedCount: 2,
      dailyTaskProgress: {
        'dt-drill': { count: 1, claimed: false },
        'dt-mistakes': { count: 0, claimed: false },
        'dt-hard': { count: 0, claimed: false }
      },
      dailyActivity7d: createDefaultActivity7d(),
      activityLog: [
        { time: 'Денес, 13:45', text: 'Решена задача од „Бројни системи“ (Хексадецимален систем)', xp: 66, type: 'exercise' },
        { time: 'Денес, 12:20', text: 'Одржана 8-дневна серија на вежбање (+10% бонус)', xp: 25, type: 'streak' },
        { time: 'Вчера', text: 'Совладани 3 задачи од „Компјутерски системи“ (Хардвер и софтвер)', xp: 132, type: 'lesson' }
      ],
      hallOfFame: CQ.LAST_WEEK_WINNERS.slice(),
      authAccounts: createDefaultAuthAccounts(),
      userProfiles: {},
      theme: 'dark'
    };
  }

  CQ.getStoredSession = function () {
    try {
      const sRaw = global.sessionStorage.getItem(SESSION_KEY);
      if (sRaw) return JSON.parse(sRaw);
      const lRaw = global.localStorage.getItem(SESSION_KEY);
      if (lRaw) return JSON.parse(lRaw);
    } catch (err) {
      // Ignore storage access errors
    }
    return null;
  };

  CQ.saveSession = function (studentId, remember) {
    const payload = JSON.stringify({ studentId, remember: Boolean(remember), signedInAt: Date.now() });
    try {
      global.sessionStorage.removeItem(SESSION_KEY);
      global.localStorage.removeItem(SESSION_KEY);
      if (remember) {
        global.localStorage.setItem(SESSION_KEY, payload);
      } else {
        global.sessionStorage.setItem(SESSION_KEY, payload);
      }
    } catch (err) {
      // Ignore storage errors
    }
  };

  CQ.clearSession = function () {
    try {
      global.sessionStorage.removeItem(SESSION_KEY);
      global.localStorage.removeItem(SESSION_KEY);
    } catch (err) {
      // Ignore storage errors
    }
  };

  CQ.isAuthenticated = function (state) {
    const sess = CQ.getStoredSession();
    if (!sess || !sess.studentId || !state || !Array.isArray(state.students)) return false;
    return state.students.some((s) => s.id === sess.studentId);
  };

  CQ.checkUsernameAvailability = function (state, rawUsername) {
    const cleaned = String(rawUsername || '').trim();
    if (!cleaned) return { status: 'empty', message: '' };
    if (cleaned.length < 3) return { status: 'invalid', message: 'Најмалку 3 карактери' };
    if (cleaned.length > 20) return { status: 'invalid', message: 'Најмногу 20 карактери' };
    if (!/^[a-zA-Z0-9_.\-\u0400-\u04FF]+$/.test(cleaned)) {
      return { status: 'invalid', message: 'Само букви, бројки, _ или .' };
    }
    const lower = cleaned.toLowerCase();
    const existsInRoster = (state.students || []).some((s) => s.username.toLowerCase() === lower);
    const existsInAccounts = (state.authAccounts || []).some((a) => a.username.toLowerCase() === lower);
    if (existsInRoster || existsInAccounts) {
      return { status: 'taken', message: 'Корисничкото име е зафатено' };
    }
    return { status: 'available', message: 'Достапно корисничко име' };
  };

  CQ.loginStudentAccount = function (state, rawIdentifier, rawPassword, remember) {
    const idClean = String(rawIdentifier || '').trim().toLowerCase();
    const passClean = String(rawPassword || '').trim();

    if (!idClean) return { ok: false, field: 'identifier', message: 'Внеси корисничко име или е-пошта.' };
    if (!passClean) return { ok: false, field: 'password', message: 'Внеси лозинка.' };

    const accounts = state.authAccounts || [];
    const acc = accounts.find((a) => a.username.toLowerCase() === idClean || (a.email && a.email.toLowerCase() === idClean));

    if (!acc) {
      return {
        ok: false,
        field: 'identifier',
        message: 'Не постои профил со тоа корисничко име или е-пошта. Обиди се со Elena_Web16 или креирај нов профил.'
      };
    }

    if (acc.passwordHash !== CQ.hashPassword(passClean)) {
      return { ok: false, field: 'password', message: 'Погрешна лозинка. (Демо лозинка: codequest)' };
    }

    const stu = state.students.find((s) => s.id === acc.studentId);
    if (!stu) return { ok: false, field: 'identifier', message: 'Профилот не е пронајден на ранг-листата.' };

    snapshotActiveProfile(state);
    applyProfileToState(state, stu.id, stu.username);
    CQ.saveSession(stu.id, remember);
    CQ.saveState(state);
    return { ok: true, student: stu, isNewUser: false };
  };

  CQ.loginAsDemoStudent = function (state, remember) {
    const stu = state.students.find((s) => s.id === 'stu-me') || state.students[0];
    if (!stu) return { ok: false, message: 'Демо ученикот не е достапен.' };
    snapshotActiveProfile(state);
    applyProfileToState(state, stu.id, stu.username);
    CQ.saveSession(stu.id, remember !== false);
    CQ.saveState(state);
    return { ok: true, student: stu, isNewUser: false };
  };

  CQ.registerStudentAccount = function (state, payload) {
    const username = String((payload && payload.username) || '').trim();
    const classId = (payload && payload.classId) || '10A';
    const avatarSeed = Number((payload && payload.avatarSeed) || 1);
    const password = String((payload && payload.password) || '').trim();
    const remember = payload && payload.remember !== false;

    const avail = CQ.checkUsernameAvailability(state, username);
    if (avail.status !== 'available') {
      return { ok: false, field: 'username', message: avail.message || 'Внеси валидно корисничко име.' };
    }
    if (password.length < 4) {
      return { ok: false, field: 'password', message: 'Лозинката мора да има најмалку 4 карактери.' };
    }

    snapshotActiveProfile(state);

    const newId = 'stu-usr-' + Date.now();
    const newRankPos = state.students.length + 1;
    const newStudent = {
      id: newId,
      isCurrentUser: true,
      username,
      fullName: username,
      age: 16,
      classId,
      totalXp: 0,
      weeklyXp: 0,
      prevWeeklyXp: 0,
      prevOverallRank: newRankPos,
      lessonsCompleted: 0,
      totalLessons: 24,
      accuracy: 0,
      totalAnswered: 0,
      totalCorrect: 0,
      streak: 1,
      projectsCompleted: 0,
      avatarSeed,
      accent: '#6366F1'
    };

    state.students.push(newStudent);
    state.authAccounts = state.authAccounts || [];
    state.authAccounts.push({
      studentId: newId,
      username,
      email: username.toLowerCase().replace(/[^a-z0-9]/g, '') + '@codequest.mk',
      passwordHash: CQ.hashPassword(password)
    });

    const freshProfile = createFreshUserProfile(username);
    state.userProfiles = state.userProfiles || {};
    state.userProfiles[newId] = freshProfile;
    applyProfileToState(state, newId, username);

    CQ.saveSession(newId, remember);
    CQ.saveState(state);
    return { ok: true, student: newStudent, isNewUser: true };
  };

  CQ.logoutStudentAccount = function (state) {
    snapshotActiveProfile(state);
    CQ.saveState(state);
    CQ.clearSession();
  };

  CQ.loadState = function () {
    let state = createDefaultState();
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.students) && parsed.students.length >= 20) {
          state = Object.assign(state, parsed);
          if (!Array.isArray(state.authAccounts) || state.authAccounts.length === 0) {
            state.authAccounts = createDefaultAuthAccounts();
          }
        }
      }
    } catch (err) {
      // Fallback to default state if storage is unavailable
    }
    const sess = CQ.getStoredSession();
    if (sess && sess.studentId && state.students.some((s) => s.id === sess.studentId)) {
      if (state.activeStudentId !== sess.studentId) {
        const stu = state.students.find((s) => s.id === sess.studentId);
        applyProfileToState(state, sess.studentId, stu ? stu.username : 'Ученик');
      }
    }
    return state;
  };

  CQ.saveState = function (state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore storage quota errors in restricted environments
    }
  };

  CQ.resetState = function () {
    const fresh = createDefaultState();
    CQ.saveState(fresh);
    return fresh;
  };

  CQ.getActiveStudent = function (state) {
    return state.students.find((s) => s.id === state.activeStudentId) || state.students[0];
  };

  CQ.setRival = function (state, studentId) {
    if (!studentId || studentId === state.activeStudentId || state.rivalStudentId === studentId) {
      state.rivalStudentId = null;
    } else {
      state.rivalStudentId = studentId;
    }
    CQ.saveState(state);
    return state.rivalStudentId;
  };

  CQ.awardXp = function (state, baseXp, reason, type, options) {
    const student = CQ.getActiveStudent(state);
    if (!student) return { awarded: 0 };

    const oldXp = student.totalXp;
    const beforeRankings = CQ.computeRankings(state.students, 'overall', 'ALL');
    const beforeMe = beforeRankings.find((s) => s.id === student.id);

    const streakInfo = CQ.getStreakMultiplier(student.streak);
    const applyStreak = !(options && options.skipStreakBonus);
    const finalXp = applyStreak ? Math.round(baseXp * streakInfo.mult) : Math.round(baseXp);

    student.totalXp += finalXp;
    student.weeklyXp += finalXp;

    if (!Array.isArray(state.dailyActivity7d) || state.dailyActivity7d.length !== 7) {
      state.dailyActivity7d = createDefaultActivity7d();
    }
    state.dailyActivity7d[6].xp += finalXp;
    state.dailyActivity7d[6].actions += 1;

    state.activityLog.unshift({
      time: 'Сега',
      text: reason,
      xp: finalXp,
      type: type || 'xp'
    });
    if (state.activityLog.length > 20) state.activityLog.length = 20;

    const afterRankings = CQ.computeRankings(state.students, 'overall', 'ALL');
    const afterMe = afterRankings.find((s) => s.id === student.id);

    const rankedUp = beforeMe && afterMe && afterMe.rank < beforeMe.rank;
    const enteredTop5 = beforeMe && afterMe && beforeMe.rank > 5 && afterMe.rank <= 5;
    const reachedFirst = beforeMe && afterMe && beforeMe.rank > 1 && afterMe.rank === 1;
    const enteredTop3Pct = beforeMe && afterMe && !beforeMe.isTop3Percent && afterMe.isTop3Percent;

    // Identify exact students overtaken during this XP gain
    const overtakenStudents = [];
    if (rankedUp) {
      for (let r = afterMe.rank; r < beforeMe.rank; r++) {
        const prevHolder = beforeRankings[r - 1];
        if (prevHolder && prevHolder.id !== student.id) {
          overtakenStudents.push(prevHolder.username);
        }
      }
    }

    // Check if user beat their chosen custom Rival Target
    let beatRivalName = null;
    if (state.rivalStudentId) {
      const rivalAfter = afterRankings.find((s) => s.id === state.rivalStudentId);
      if (rivalAfter && afterMe && afterMe.rank < rivalAfter.rank) {
        beatRivalName = rivalAfter.username;
        state.rivalStudentId = null;
      }
    }

    CQ.saveState(state);

    return {
      awarded: finalXp,
      oldXp,
      newXp: student.totalXp,
      streakBonusApplied: applyStreak && streakInfo.mult > 1,
      oldRank: beforeMe ? beforeMe.rank : null,
      newRank: afterMe ? afterMe.rank : null,
      rankedUp,
      overtakenStudents,
      beatRivalName,
      enteredTop5,
      reachedFirst,
      enteredTop3Pct,
      newGrade: afterMe ? afterMe.grade : null
    };
  };

  /**
   * Anti-spam exercise submission evaluator:
   * - Already solved: Practice mode (+0 XP), prevents XP farming.
   * - Active cooldown: Blocks spam clicking until cooldown expires.
   * - Incorrect answer: 0 XP, lowers accuracy, increments consecutiveWrong,
   *   and activates an 8-second "Review hint before trying again" cooldown after 2+ wrong attempts.
   * - Correct answer: Awards difficulty-scaled XP + first-try bonus (diminished if preceded by wrong guesses).
   */
  CQ.submitExerciseAnswer = function (state, exerciseId, optionId) {
    const ex = CQ.EXERCISES.find((e) => e.id === exerciseId);
    const student = CQ.getActiveStudent(state);
    if (!ex || !student) return { status: 'error', message: 'Exercise not found.' };

    const now = Date.now();
    const attemptRec = state.exerciseAttempts[exerciseId] || { wrongCount: 0, consecutiveWrong: 0, cooldownUntil: 0 };

    // Anti-spam cooldown check
    if (attemptRec.cooldownUntil && now < attemptRec.cooldownUntil) {
      const waitSec = Math.ceil((attemptRec.cooldownUntil - now) / 1000);
      return {
        status: 'cooldown',
        waitSec,
        message: `Fair-Play Cooldown (${waitSec}s): Take a moment to read the hint instead of guessing rapidly.`
      };
    }

    const alreadySolved = Boolean(state.solvedExercises[exerciseId]);
    const isCorrect = optionId === ex.correctId;
    const chosenOption = ex.options.find((o) => o.id === optionId);

    // Update accuracy only for non-solved real attempts
    if (!alreadySolved) {
      student.totalAnswered = (student.totalAnswered || 40) + 1;
      if (isCorrect) {
        student.totalCorrect = (student.totalCorrect || Math.round(student.totalAnswered * (student.accuracy / 100))) + 1;
      } else {
        student.totalCorrect = student.totalCorrect || Math.round((student.totalAnswered - 1) * (student.accuracy / 100));
      }
      student.accuracy = Math.max(40, Math.min(100, Math.round((student.totalCorrect / student.totalAnswered) * 100)));
    }

    if (!isCorrect) {
      attemptRec.wrongCount += 1;
      attemptRec.consecutiveWrong += 1;
      state.comboStreak = 0;
      let cooldownActivated = false;
      if (attemptRec.consecutiveWrong >= 2) {
        attemptRec.cooldownUntil = now + 8000; // 8-second reflection cooldown
        cooldownActivated = true;
      }
      state.exerciseAttempts[exerciseId] = attemptRec;
      CQ.saveState(state);

      return {
        status: 'wrong',
        explanation: chosenOption ? chosenOption.explanation : 'Not quite right.',
        hint: ex.hint,
        cooldownActivated,
        wrongCount: attemptRec.wrongCount,
        accuracy: student.accuracy,
        comboStreak: 0,
        message: cooldownActivated
          ? 'No XP awarded for repeated guesses. Read the hint below — next try unlocks in 8 seconds.'
          : 'Not quite! +0 XP. Review the explanation & hint before trying again.'
      };
    }

    // Correct answer!
    attemptRec.consecutiveWrong = 0;
    attemptRec.cooldownUntil = 0;
    state.exerciseAttempts[exerciseId] = attemptRec;

    if (alreadySolved) {
      CQ.saveState(state);
      return {
        status: 'practice_correct',
        explanation: chosenOption.explanation,
        comboStreak: state.comboStreak || 0,
        message: 'Correct! (Practice Mode: +0 XP since you already mastered this exercise — anti-farming protection).'
      };
    }

    // Difficulty-scaled XP with accuracy integrity factor
    const firstTry = attemptRec.wrongCount === 0;
    if (firstTry) {
      state.comboStreak = (state.comboStreak || 0) + 1;
    } else {
      state.comboStreak = 0;
    }
    let rawXp = ex.baseXp;
    if (firstTry) {
      rawXp += ex.firstTryBonus;
    } else if (attemptRec.wrongCount === 1) {
      rawXp = Math.round(ex.baseXp * 0.8);
    } else {
      rawXp = Math.round(ex.baseXp * 0.55);
    }

    state.solvedExercises[exerciseId] = {
      attempts: attemptRec.wrongCount + 1,
      firstTry,
      earnedXp: rawXp
    };

    // Update daily task counters
    if (state.dailyTaskProgress['dt-exercise']) {
      state.dailyTaskProgress['dt-exercise'].count += 1;
    }
    if (ex.difficulty === 'Hard' && state.dailyTaskProgress['dt-challenge']) {
      state.dailyTaskProgress['dt-challenge'].count += 1;
    }

    const result = CQ.awardXp(
      state,
      rawXp,
      `Solved ${ex.difficulty} exercise "${ex.title}"${firstTry ? ' (1st-try bonus!)' : ''}`,
      'exercise'
    );

    return Object.assign({
      status: 'correct',
      firstTry,
      comboStreak: state.comboStreak,
      explanation: chosenOption.explanation,
      accuracy: student.accuracy
    }, result);
  };

  CQ.completeLesson = function (state, lessonId) {
    const lesson = CQ.LESSONS.find((l) => l.id === lessonId);
    const student = CQ.getActiveStudent(state);
    if (!lesson || !student) return { status: 'error' };
    if (state.completedLessons.includes(lessonId)) {
      return { status: 'already_done', message: 'Lesson already completed! Review anytime for free.' };
    }

    state.completedLessons.push(lessonId);
    student.lessonsCompleted = Math.min(student.totalLessons || 24, student.lessonsCompleted + 1);
    if (state.dailyTaskProgress['dt-lesson']) {
      state.dailyTaskProgress['dt-lesson'].count += 1;
    }

    const result = CQ.awardXp(state, lesson.xp, `Completed lesson "${lesson.title}"`, 'lesson');
    return Object.assign({ status: 'completed', lesson }, result);
  };

  CQ.verifyProject = function (state, projectId, code) {
    const project = CQ.PROJECTS.find((p) => p.id === projectId);
    const student = CQ.getActiveStudent(state);
    if (!project || !student) return { status: 'error' };

    const checkResults = project.checks.map((chk) => ({
      id: chk.id,
      label: chk.label,
      passed: CQ.evaluateSandboxCheck(chk, code)
    }));
    const allPassed = checkResults.every((r) => r.passed);

    if (!allPassed) {
      return { status: 'incomplete', checkResults };
    }

    if (state.completedProjects.includes(projectId)) {
      return {
        status: 'already_done',
        checkResults,
        message: 'All checks passed! (Project already credited — +0 XP in review mode).'
      };
    }

    state.completedProjects.push(projectId);
    student.projectsCompleted = (student.projectsCompleted || 0) + 1;
    const result = CQ.awardXp(state, project.xp, `Completed practical project "${project.title}"`, 'project');
    return Object.assign({ status: 'completed', checkResults, project }, result);
  };

  CQ.claimDailyTask = function (state, taskId) {
    const task = CQ.DAILY_TASKS.find((t) => t.id === taskId);
    const prog = state.dailyTaskProgress[taskId];
    if (!task || !prog) return { status: 'error' };
    if (prog.claimed) return { status: 'already_claimed' };
    if (prog.count < task.targetCount) return { status: 'incomplete' };

    prog.claimed = true;
    const result = CQ.awardXp(state, task.xp, `Claimed Daily Quest: "${task.title}"`, 'daily');
    return Object.assign({ status: 'claimed', task }, result);
  };

  /**
   * Simulate Weekly Competition Reset:
   * - Archives current Weekly Top 3 into Hall of Fame
   * - Awards +150 Bonus XP to Weekly #1, +90 to #2, +60 to #3
   * - Moves current weeklyXp -> prevWeeklyXp & starts fresh Week N+1 sprint
   * - Preserves all Overall XP, lessons, accuracy, and streaks!
   */
  CQ.performWeeklyReset = function (state) {
    const weeklyRanked = CQ.computeRankings(state.students, 'weekly', 'ALL');
    const overallBefore = CQ.computeRankings(state.students, 'overall', 'ALL');
    const rankById = {};
    overallBefore.forEach((s) => { rankById[s.id] = s.rank; });

    if (weeklyRanked.length >= 3) {
      state.hallOfFame.unshift({
        week: `Week ${state.weekNumber}`,
        first: { username: weeklyRanked[0].username, classId: weeklyRanked[0].classId, weeklyXp: weeklyRanked[0].weeklyXp },
        second: { username: weeklyRanked[1].username, classId: weeklyRanked[1].classId, weeklyXp: weeklyRanked[1].weeklyXp },
        third: { username: weeklyRanked[2].username, classId: weeklyRanked[2].classId, weeklyXp: weeklyRanked[2].weeklyXp }
      });
      if (state.hallOfFame.length > 6) state.hallOfFame.length = 6;
    }

    // Apply small weekly podium bonus to overall XP for Top 3
    const bonusMap = {};
    if (weeklyRanked[0]) bonusMap[weeklyRanked[0].id] = 150;
    if (weeklyRanked[1]) bonusMap[weeklyRanked[1].id] = 90;
    if (weeklyRanked[2]) bonusMap[weeklyRanked[2].id] = 60;

    state.students.forEach((stu) => {
      if (bonusMap[stu.id]) {
        stu.totalXp += bonusMap[stu.id];
      }
      stu.prevOverallRank = rankById[stu.id] || stu.prevOverallRank;
      stu.prevWeeklyXp = stu.weeklyXp;
      // New week begins fresh with realistic early-week activity for peers and 0 for current user (ready to climb!)
      stu.weeklyXp = stu.id === state.activeStudentId ? 0 : Math.round(40 + ((stu.avatarSeed * 19) % 140));
    });

    state.weekNumber += 1;
    // Reset daily tasks for the fresh week
    Object.keys(state.dailyTaskProgress).forEach((k) => {
      state.dailyTaskProgress[k] = { count: 0, claimed: false };
    });

    state.activityLog.unshift({
      time: 'Just now',
      text: `Week ${state.weekNumber} started! Weekly standings archived & reset.`,
      xp: bonusMap[state.activeStudentId] || 0,
      type: 'reset'
    });

    CQ.saveState(state);
    return { weekNumber: state.weekNumber, winners: weeklyRanked.slice(0, 3) };
  };

  /**
   * Time remaining until Sunday 23:59:59 local time
   */
  CQ.getWeeklyCountdown = function () {
    const now = new Date();
    const day = now.getDay(); // 0 = Sun .. 6 = Sat
    const daysUntilSunday = day === 0 ? 0 : 7 - day;
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilSunday, 23, 59, 59);
    let diff = Math.max(0, end.getTime() - now.getTime());
    const days = Math.floor(diff / 86400000);
    diff -= days * 86400000;
    const hours = Math.floor(diff / 3600000);
    diff -= hours * 3600000;
    const minutes = Math.floor(diff / 60000);
    diff -= minutes * 60000;
    const seconds = Math.floor(diff / 1000);
    return { days, hours, minutes, seconds };
  };

  /* ==================== DRILL & PRACTICE ENGINE ==================== */

  CQ.getTopicProgress = function (state, topicId) {
    const qs = (CQ.DRILL_QUESTIONS || []).filter((q) => q.topicId === topicId);
    const total = qs.length || 1;
    const solved = qs.filter((q) => state.solvedDrills && state.solvedDrills[q.id]).length;
    const mistakes = qs.filter((q) => (state.drillMistakes || []).includes(q.id)).length;
    const pct = Math.round((solved / total) * 100);
    return { solved, total, mistakes, pct };
  };

  CQ.getAllTopicsProgress = function (state) {
    return (CQ.TOPICS || []).map((t) => Object.assign({}, t, CQ.getTopicProgress(state, t.id)));
  };

  CQ.getBloomStats = function (state) {
    return (CQ.BLOOM_LEVELS || []).map((lvl) => {
      const qs = (CQ.DRILL_QUESTIONS || []).filter((q) => q.bloom === lvl.id);
      const total = qs.length || 1;
      const solved = qs.filter((q) => state.solvedDrills && state.solvedDrills[q.id]).length;
      return Object.assign({}, lvl, {
        solved,
        total,
        pct: Math.round((solved / total) * 100)
      });
    });
  };

  CQ.shuffleArray = function (arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  };

  /**
   * Builds a Drill & Practice session queue:
   * - mode: 'topic' | 'random' | 'mistakes'
   * - difficulty: 'adaptive' | 'all' | 'easy' | 'medium' | 'hard'
   */
  CQ.buildDrillSession = function (state, options) {
    const opts = options || {};
    const mode = opts.mode || 'topic';
    const topicId = opts.topicId || 'programming';
    const diff = opts.difficulty || (state.adaptiveEnabled ? 'adaptive' : 'all');
    const allQs = CQ.DRILL_QUESTIONS || [];

    let pool = [];
    if (mode === 'mistakes') {
      const mistakeIds = state.drillMistakes || [];
      pool = allQs.filter((q) => mistakeIds.includes(q.id));
    } else if (mode === 'random') {
      pool = CQ.shuffleArray(allQs);
      if (diff === 'easy' || diff === 'medium' || diff === 'hard') {
        const filtered = pool.filter((q) => q.difficulty === diff);
        if (filtered.length > 0) pool = filtered;
      } else if (diff === 'adaptive') {
        const targetDiff = state.adaptiveDifficulty || 'medium';
        pool.sort((a, b) => (a.difficulty === targetDiff ? -1 : 1) - (b.difficulty === targetDiff ? -1 : 1));
      }
      pool = pool.slice(0, 6);
    } else {
      pool = allQs.filter((q) => q.topicId === topicId);
      if (diff === 'easy' || diff === 'medium' || diff === 'hard') {
        const filtered = pool.filter((q) => q.difficulty === diff);
        if (filtered.length > 0) pool = filtered;
      } else if (diff === 'adaptive') {
        // Prioritize unsolved questions & match adaptive difficulty
        const targetDiff = state.adaptiveDifficulty || 'medium';
        pool = pool.slice().sort((a, b) => {
          const aSolved = state.solvedDrills && state.solvedDrills[a.id] ? 1 : 0;
          const bSolved = state.solvedDrills && state.solvedDrills[b.id] ? 1 : 0;
          if (aSolved !== bSolved) return aSolved - bSolved;
          const aMatch = a.difficulty === targetDiff ? 0 : 1;
          const bMatch = b.difficulty === targetDiff ? 0 : 1;
          return aMatch - bMatch;
        });
      }
    }

    return pool.map((q) => q.id);
  };

  CQ.findSimilarDrillQuestion = function (questionId, excludeIds) {
    const allQs = CQ.DRILL_QUESTIONS || [];
    const current = allQs.find((q) => q.id === questionId);
    if (!current) return null;
    const excluded = new Set(excludeIds || [questionId]);

    // 1. Same similarGroup first
    let match = allQs.find((q) => q.similarGroup === current.similarGroup && !excluded.has(q.id));
    // 2. Otherwise another question from the same topic
    if (!match) {
      match = allQs.find((q) => q.topicId === current.topicId && !excluded.has(q.id));
    }
    return match || null;
  };

  /**
   * Evaluates any of the 5 Drill & Practice question types (mcq, tf, fill, debug, output)
   * with Adaptive Learning, Practice Mistakes queue, Anti-Spam cooldown, and XP rewards.
   */
  CQ.submitDrillAnswer = function (state, questionId, userAnswer) {
    const q = (CQ.DRILL_QUESTIONS || []).find((item) => item.id === questionId);
    const student = CQ.getActiveStudent(state);
    if (!q || !student) return { status: 'error', message: 'Задачата не е пронајдена.' };

    const now = Date.now();
    const attemptRec = state.drillAttempts[questionId] || { wrongCount: 0, consecutiveWrong: 0, cooldownUntil: 0 };

    if (attemptRec.cooldownUntil && now < attemptRec.cooldownUntil) {
      const waitSec = Math.ceil((attemptRec.cooldownUntil - now) / 1000);
      return {
        status: 'cooldown',
        waitSec,
        message: `Кратка пауза (${waitSec}с): Прочитај ја помошта (Hint) пред да се обидеш повторно.`
      };
    }

    let isCorrect = false;
    if (q.type === 'mcq' || q.type === 'output') {
      isCorrect = Number(userAnswer) === q.correctIndex;
    } else if (q.type === 'tf') {
      isCorrect = (userAnswer === true || userAnswer === 'true') === q.correctBool;
    } else if (q.type === 'debug') {
      isCorrect = Number(userAnswer) === q.correctLine;
    } else if (q.type === 'fill') {
      // Postel's Law: trim whitespace, collapse spaces, strip optional trailing semicolon or surrounding quotes
      const cleaned = String(userAnswer || '')
        .trim()
        .replace(/^['"`]+|['"`]+$/g, '')
        .replace(/;+\s*$/g, '')
        .replace(/\s+/g, ' ')
        .toLowerCase();
      isCorrect = (q.acceptedAnswers || []).some((ans) => ans.toLowerCase() === cleaned);
    }

    const wasMistake = (state.drillMistakes || []).includes(questionId);
    const alreadySolved = Boolean(state.solvedDrills && state.solvedDrills[questionId]);

    // Update student accuracy (handles 0-answered new accounts cleanly!)
    const prevAnswered = typeof student.totalAnswered === 'number' ? student.totalAnswered : 40;
    const prevCorrect = typeof student.totalCorrect === 'number'
      ? student.totalCorrect
      : Math.round(prevAnswered * ((student.accuracy || 0) / 100));
    student.totalAnswered = prevAnswered + 1;
    student.totalCorrect = isCorrect ? prevCorrect + 1 : prevCorrect;
    student.accuracy = Math.max(0, Math.min(100, Math.round((student.totalCorrect / student.totalAnswered) * 100)));

    let adaptiveNotice = null;

    if (!isCorrect) {
      attemptRec.wrongCount += 1;
      attemptRec.consecutiveWrong += 1;
      state.comboStreak = 0;
      state.adaptiveCorrectStreak = 0;
      state.adaptiveWrongStreak = (state.adaptiveWrongStreak || 0) + 1;

      if (!wasMistake) {
        state.drillMistakes = state.drillMistakes || [];
        state.drillMistakes.push(questionId);
      }

      // Adaptive step-down after 2 consecutive mistakes
      if (state.adaptiveEnabled && state.adaptiveWrongStreak >= 2) {
        if (state.adaptiveDifficulty === 'hard') {
          state.adaptiveDifficulty = 'medium';
          adaptiveNotice = 'Адаптивно ниво прилагодено на „Средно“ за полесно утврдување.';
        } else if (state.adaptiveDifficulty === 'medium') {
          state.adaptiveDifficulty = 'easy';
          adaptiveNotice = 'Адаптивно ниво прилагодено на „Лесно“ за зацврстување основи.';
        }
        state.adaptiveWrongStreak = 0;
      }

      let cooldownActivated = false;
      if (attemptRec.consecutiveWrong >= 2) {
        attemptRec.cooldownUntil = now + 8000;
        cooldownActivated = true;
      }
      state.drillAttempts[questionId] = attemptRec;
      CQ.saveState(state);

      return {
        status: 'wrong',
        explanation: q.explanation,
        hint: q.hint,
        cooldownActivated,
        adaptiveNotice,
        accuracy: student.accuracy,
        comboStreak: 0,
        message: cooldownActivated
          ? '0 XP за повторно погодување. Прочитај го објаснувањето — следен обид за 8 секунди.'
          : 'Погрешен одговор (+0 XP). Задачата е додадена во „Повтори грешки“ и следува слична задача!'
      };
    }

    // Correct answer!
    attemptRec.consecutiveWrong = 0;
    attemptRec.cooldownUntil = 0;
    state.drillAttempts[questionId] = attemptRec;

    // Remove from mistakes if fixed
    if (wasMistake) {
      state.drillMistakes = (state.drillMistakes || []).filter((id) => id !== questionId);
      state.mistakesFixedCount = (state.mistakesFixedCount || 0) + 1;
      if (state.dailyTaskProgress['dt-mistakes']) {
        state.dailyTaskProgress['dt-mistakes'].count += 1;
      }
    }

    // Adaptive step-up after 2 consecutive correct answers
    state.adaptiveWrongStreak = 0;
    state.adaptiveCorrectStreak = (state.adaptiveCorrectStreak || 0) + 1;
    if (state.adaptiveEnabled && state.adaptiveCorrectStreak >= 2) {
      if (state.adaptiveDifficulty === 'easy') {
        state.adaptiveDifficulty = 'medium';
        adaptiveNotice = 'Одлично! Адаптивното ниво се зголеми на „Средно“.';
      } else if (state.adaptiveDifficulty === 'medium') {
        state.adaptiveDifficulty = 'hard';
        adaptiveNotice = 'Одлична серија! Адаптивното ниво се зголеми на „Напредно“.';
      }
      state.adaptiveCorrectStreak = 0;
    }

    const diffMeta = (CQ.DIFFICULTY_META && CQ.DIFFICULTY_META[q.difficulty]) || { xp: 40, firstTryBonus: 5, label: 'Средно' };
    const firstTry = attemptRec.wrongCount === 0;
    if (firstTry) {
      state.comboStreak = (state.comboStreak || 0) + 1;
    } else {
      state.comboStreak = 0;
    }

    if (alreadySolved && !wasMistake) {
      CQ.saveState(state);
      return {
        status: 'practice_correct',
        explanation: q.explanation,
        adaptiveNotice,
        comboStreak: state.comboStreak,
        message: 'Точно! (Режим за повторување: +0 XP бидејќи задачата е веќе совладана).'
      };
    }

    let rawXp = wasMistake && alreadySolved ? 15 : diffMeta.xp;
    if (!alreadySolved) {
      if (firstTry) rawXp += diffMeta.firstTryBonus;
      else if (attemptRec.wrongCount === 1) rawXp = Math.round(diffMeta.xp * 0.8);
      else rawXp = Math.round(diffMeta.xp * 0.6);
    }

    state.solvedDrills = state.solvedDrills || {};
    state.solvedDrills[questionId] = { firstTry, earnedXp: rawXp };

    // Sync lessonsCompleted proportionally when completing new topics
    const totalSolvedDrills = Object.keys(state.solvedDrills).length;
    const mappedLessons = Math.min(24, Math.max(student.lessonsCompleted, Math.round((totalSolvedDrills / (CQ.DRILL_QUESTIONS.length || 36)) * 24)));
    student.lessonsCompleted = mappedLessons;

    // Daily quests progress
    if (state.dailyTaskProgress['dt-drill']) {
      state.dailyTaskProgress['dt-drill'].count += 1;
    }
    if (q.difficulty === 'hard' && state.dailyTaskProgress['dt-hard']) {
      state.dailyTaskProgress['dt-hard'].count += 1;
    }

    const topicObj = (CQ.TOPICS || []).find((t) => t.id === q.topicId);
    const topicLabel = topicObj ? topicObj.shortName : 'Информатика';
    const result = CQ.awardXp(
      state,
      rawXp,
      `${wasMistake ? 'Поправена грешка' : 'Решена задача'} (${topicLabel} · ${diffMeta.label})`,
      'exercise'
    );

    return Object.assign({
      status: 'correct',
      firstTry,
      fixedMistake: wasMistake,
      adaptiveNotice,
      comboStreak: state.comboStreak,
      explanation: q.explanation,
      accuracy: student.accuracy
    }, result);
  };

  /**
   * Postel's Law: Liberal normalization for HTML/CSS sandbox checks.
   * Accepts single/double quotes, extra whitespace, uppercase tags/properties,
   * and optional trailing semicolons before closing braces.
   */
  CQ.normalizeCodeForCheck = function (code) {
    return String(code || '')
      .replace(/'/g, '"')
      .replace(/\s*:\s*/g, ': ')
      .replace(/\s*=\s*/g, '=')
      .replace(/\s+/g, ' ')
      .replace(/;\s*\}/g, ' }');
  };

  CQ.evaluateSandboxCheck = function (chk, code) {
    if (!chk || typeof chk.test !== 'function') return false;
    return Boolean(chk.test(code) || chk.test(CQ.normalizeCodeForCheck(code)));
  };

  /**
   * Postel's Law: Forgiving Leaderboard search accepting partial usernames,
   * classes ("10a", "клас 10a"), rank numbers ("#6", "6", "ранг 6"),
   * level titles, or grade numbers ("оценка 10").
   */
  CQ.filterLeaderboardStudents = function (ranked, rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!q) return ranked;

    // Rank pattern: "#6", "6", "ранг 6", "rank 6"
    const rankMatch = q.match(/^(?:#|ранг\s*|rank\s*)(\d+)$/);
    if (rankMatch) {
      const targetRank = Number(rankMatch[1]);
      return ranked.filter((s) => s.rank === targetRank || s.officialRank === targetRank || s.username.toLowerCase().includes(q));
    }

    // Grade pattern: "оценка 10", "grade 9"
    const gradeMatch = q.match(/^(?:оценка|grade)\s*(\d+)$/);
    if (gradeMatch) {
      const targetGrade = Number(gradeMatch[1]);
      return ranked.filter((s) => s.officialGrade === targetGrade);
    }

    // Class prefix normalization: "клас 10a" or "class 10a" -> "10a"
    const cleanCls = q.replace(/^(?:клас|class)\s*/i, '');

    return ranked.filter((s) => (
      s.username.toLowerCase().includes(q)
      || s.classId.toLowerCase().includes(cleanCls)
      || s.levelTitle.toLowerCase().includes(q)
      || String(s.rank) === q
    ));
  };

  /**
   * Lightweight, safe HTML + CSS + Java + SQL syntax highlighter.
   */
  CQ.highlightCode = function (code) {
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    let inStyle = false;
    return String(code || '').split('\n').map((rawLine) => {
      const trimmed = rawLine.trim();
      if (/<style\b/i.test(rawLine)) {
        inStyle = true;
        return `<span class="tok-tag">${esc(rawLine)}</span>`;
      }
      if (/<\/style>/i.test(rawLine)) {
        inStyle = false;
        return `<span class="tok-tag">${esc(rawLine)}</span>`;
      }
      if (!inStyle) {
        if (trimmed.startsWith('<!--') || trimmed.startsWith('//')) {
          return `<span class="tok-comment">${esc(rawLine)}</span>`;
        }
        // HTML tags
        if (/&lt;\/?[a-zA-Z0-9-]+/.test(esc(rawLine))) {
          return esc(rawLine).replace(/(&lt;\/?[a-zA-Z0-9-]+)([\s\S]*?)(\/?&gt;)/g, (_, open, attrs, close) => {
            const coloredAttrs = attrs.replace(/([a-zA-Z-]+)(=)(&quot;|")([^"&]*)(&quot;|")/g, '<span class="tok-attr">$1</span>$2<span class="tok-str">"$4"</span>');
            return `<span class="tok-tag">${open}</span>${coloredAttrs}<span class="tok-tag">${close}</span>`;
          });
        }
        // Java / SQL highlighting
        let line = esc(rawLine);
        line = line.replace(/("[^"]*")/g, '<span class="tok-str">$1</span>');
        line = line.replace(/\b(int|double|float|String|boolean|if|else|for|while|break|continue|return|true|false|System|out|println|SELECT|FROM|WHERE|ORDER|BY|DESC)\b/g, '<span class="tok-prop">$1</span>');
        return line;
      }
      if (trimmed.startsWith('/*') || trimmed.startsWith('*') || trimmed.endsWith('*/')) {
        return `<span class="tok-comment">${esc(rawLine)}</span>`;
      }
      const escaped = esc(rawLine);
      if (escaped.includes(':') && !escaped.trim().endsWith('{')) {
        return escaped.replace(/^(\s*)([a-zA-Z0-9-]+)(\s*:\s*)([^;]+)(;?)$/, '$1<span class="tok-prop">$2</span>$3<span class="tok-val">$4</span>$5');
      }
      if (escaped.includes('{') || escaped.includes('}')) {
        return escaped.replace(/^(\s*)([^{}]+)(\s*\{)/, '$1<span class="tok-sel">$2</span>$3');
      }
      return escaped;
    }).join('\n') + '\n';
  };
})(window);
