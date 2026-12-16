/**
 * CodeQuest — Competitive Leaderboard, Grading & Anti-Spam XP Engine
 */
(function (global) {
  'use strict';

  const CQ = (global.CodeQuest = global.CodeQuest || {});
  const STORAGE_KEY = 'codequest_leaderboard_state_v1';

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
    if (streak >= 14) return { mult: 1.2, label: '+20% Streak Bonus' };
    if (streak >= 7) return { mult: 1.1, label: '+10% Streak Bonus' };
    if (streak >= 3) return { mult: 1.05, label: '+5% Streak Bonus' };
    return { mult: 1.0, label: 'No streak bonus yet (reach 3 days)' };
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
        label: 'Grade 10 · Apex Champion',
        reason: '1st place ranking award',
        isRankingGrade: true
      };
    }
    if (rank >= 2 && rank <= 5) {
      return {
        grade: 9,
        label: 'Grade 9 · Top 5 Honors',
        reason: `Rank #${rank} (Top 2–5 ranking tier)`,
        isRankingGrade: true
      };
    }
    // Mastery-based encouraging grades for ranks outside Top 5
    const lessonRatio = student.lessonsCompleted / (student.totalLessons || 24);
    if (student.accuracy >= 88 && lessonRatio >= 0.7) {
      return {
        grade: 8,
        label: 'Grade 8 · Strong Mastery',
        reason: 'High accuracy (88%+) & consistent lesson completion',
        isRankingGrade: false
      };
    }
    if (student.accuracy >= 78 && lessonRatio >= 0.45) {
      return {
        grade: 7,
        label: 'Grade 7 · Solid Progress',
        reason: 'Steady practice and growing HTML/CSS accuracy',
        isRankingGrade: false
      };
    }
    return {
      grade: 6,
      label: 'Grade 6 · Building Momentum',
      reason: 'Keep completing lessons & exercises to level up your grade',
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

    // Actionable suggestion to close gap
    let quickTip = '';
    if (!above) {
      quickTip = 'You hold #1! Maintain your accuracy and streak to defend Grade 10.';
    } else if (xpToNextRank <= 65) {
      quickTip = `1 Medium Exercise (+65 XP) or 1 Lesson (+80 XP) puts you ahead of ${above.username}!`;
    } else if (xpToNextRank <= 150) {
      quickTip = `1 Hard Challenge (+130 XP) or 2 Lessons will leapfrog you into Rank #${above.rank}!`;
    } else {
      quickTip = `Complete a Practical Project (+220 XP) or Daily Quest to close the ${xpToNextRank} XP gap!`;
    }

    // Encouraging, non-discouraging personalized message
    let encouragement = '';
    if (me.rank === 1) {
      encouragement = `Unstoppable leadership! Your ${me.accuracy}% accuracy and ${me.streak}-day streak earned you Grade 10 and the Top 3% Vanguard distinction.`;
    } else if (me.rank <= 5) {
      encouragement = `You're locked into the Top 5 (Grade 9)! Only ${xpToFirst.toLocaleString()} XP separates you from the #1 Gold Trophy & Grade 10.`;
    } else if (me.rankDelta > 0) {
      encouragement = `Awesome momentum — you climbed +${me.rankDelta} ${me.rankDelta === 1 ? 'spot' : 'spots'} since last week with ${me.accuracy}% accuracy! Keep learning at your pace — Rank #${above.rank} is only ${xpToNextRank} XP away.`;
    } else if (me.accuracy >= 88) {
      encouragement = `Your ${me.accuracy}% exercise accuracy shows real HTML & CSS mastery — not guesswork! A few focused challenges will lift your rank rapidly.`;
    } else {
      encouragement = `Every lesson you finish builds lasting web skills. Focus on steady daily practice — you gained +${me.weeklyXp} XP this week and you're only ${xpToNextRank} XP from Rank #${above.rank}!`;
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
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const baseXp = [120, 185, 95, 240, 160, 210, 113];
    const baseActs = [2, 3, 2, 4, 3, 4, 2];
    const now = new Date();
    return baseXp.map((xp, idx) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - idx));
      return {
        label: idx === 6 ? 'Today' : dayNames[d.getDay()],
        dateStr: `${d.getDate()}/${d.getMonth() + 1}`,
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
      solvedExercises: {},        // exerciseId -> { attempts, earnedXp, firstTry }
      exerciseAttempts: {},       // exerciseId -> { wrongCount, consecutiveWrong, cooldownUntil }
      completedProjects: [],
      dailyTaskProgress: {
        'dt-lesson': { count: 0, claimed: false },
        'dt-exercise': { count: 0, claimed: false },
        'dt-challenge': { count: 0, claimed: false }
      },
      dailyActivity7d: createDefaultActivity7d(),
      activityLog: [
        { time: 'Today, 13:45', text: 'Completed lesson "Mastering the CSS Box Model"', xp: 88, type: 'lesson' },
        { time: 'Today, 12:20', text: 'Kept 8-day learning streak active (+10% XP multiplier)', xp: 25, type: 'streak' },
        { time: 'Yesterday', text: 'Finished "Flexbox Responsive Navbar" exercise on 1st try', xp: 75, type: 'exercise' }
      ],
      hallOfFame: CQ.LAST_WEEK_WINNERS.slice(),
      theme: 'dark'
    };
  }

  CQ.loadState = function () {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.students) && parsed.students.length >= 20) {
          return Object.assign(createDefaultState(), parsed);
        }
      }
    } catch (err) {
      // Fallback to default state if storage is unavailable
    }
    return createDefaultState();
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
      time: 'Just now',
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
      passed: Boolean(chk.test(code))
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

  /**
   * Lightweight, safe HTML + CSS syntax highlighter for the live split-screen editor.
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
        if (trimmed.startsWith('<!--')) {
          return `<span class="tok-comment">${esc(rawLine)}</span>`;
        }
        return esc(rawLine).replace(/(&lt;\/?[a-zA-Z0-9-]+)([\s\S]*?)(\/?&gt;)/g, (_, open, attrs, close) => {
          const coloredAttrs = attrs.replace(/([a-zA-Z-]+)(=)(&quot;|")([^"&]*)(&quot;|")/g, '<span class="tok-attr">$1</span>$2<span class="tok-str">"$4"</span>');
          return `<span class="tok-tag">${open}</span>${coloredAttrs}<span class="tok-tag">${close}</span>`;
        });
      }
      // Inside CSS <style> block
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
