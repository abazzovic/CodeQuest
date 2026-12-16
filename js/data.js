/**
 * CodeQuest — Dataset & Curriculum Definitions
 * Realistic dataset of 68 teenage students (ages 15–18) across 4 HTML & CSS classes,
 * plus structured HTML/CSS lessons, tiered exercises, practical coding projects,
 * daily tasks, and achievement definitions.
 */
(function (global) {
  'use strict';

  const CQ = (global.CodeQuest = global.CodeQuest || {});

  CQ.CLASSES = [
    { id: '10A', name: 'Class 10A', track: 'HTML5 & Semantic Foundations', teacher: 'Ms. Kovačević', color: '#7C5CFF' },
    { id: '10B', name: 'Class 10B', track: 'CSS Styling & Box Model', teacher: 'Mr. Novak', color: '#22D3EE' },
    { id: '11A', name: 'Class 11A', track: 'Flexbox & CSS Grid Lab', teacher: 'Ms. Kovačević', color: '#34D399' },
    { id: '11B', name: 'Class 11B', track: 'Responsive UI & Motion', teacher: 'Mr. Petrović', color: '#F59E0B' }
  ];

  CQ.LEVEL_TITLES = [
    { minXp: 0, level: 1, title: 'Tag Explorer' },
    { minXp: 400, level: 2, title: 'Markup Apprentice' },
    { minXp: 900, level: 3, title: 'DOM Navigator' },
    { minXp: 1500, level: 4, title: 'Selector Scout' },
    { minXp: 2200, level: 5, title: 'Box Model Builder' },
    { minXp: 3000, level: 6, title: 'Style Craftsman' },
    { minXp: 3900, level: 7, title: 'Flexbox Specialist' },
    { minXp: 4900, level: 8, title: 'Grid Strategist' },
    { minXp: 6000, level: 9, title: 'Responsive Architect' },
    { minXp: 7200, level: 10, title: 'CSS Motion Smith' },
    { minXp: 8500, level: 11, title: 'Frontend Tactician' },
    { minXp: 10000, level: 12, title: 'Web Virtuoso' }
  ];

  CQ.XP_RULES = [
    { id: 'lesson', label: 'Complete an HTML/CSS Lesson', xp: '+80 XP', detail: 'Read concepts & verify understanding', icon: 'book', color: '#7C5CFF' },
    { id: 'easy', label: 'Easy Exercise (Correct)', xp: '+30 XP', detail: 'Core tags, attributes & basic selectors', icon: 'check', color: '#34D399' },
    { id: 'medium', label: 'Medium Exercise (Correct)', xp: '+65 XP', detail: 'Box model, positioning & Flexbox', icon: 'code', color: '#22D3EE' },
    { id: 'hard', label: 'Difficult Challenge (Correct)', xp: '+130 XP', detail: 'CSS Grid, media queries & clean debugging (+20 first-try bonus)', icon: 'flame', color: '#F59E0B' },
    { id: 'daily', label: 'Daily Quest Completed', xp: '+60–100 XP', detail: 'Focused daily practice goals that reset every 24h', icon: 'calendar', color: '#EC4899' },
    { id: 'project', label: 'Practical Coding Project', xp: '+220 XP', detail: 'Build & pass all automated HTML/CSS checks', icon: 'rocket', color: '#A855F7' },
    { id: 'streak', label: 'Learning Streak Multiplier', xp: 'Up to +20%', detail: '3d: +5% • 7d: +10% • 14d+: +20% on earned XP', icon: 'bolt', color: '#F5C451' }
  ];

  CQ.LESSONS = [
    {
      id: 'html-semantics',
      module: 'HTML5 Core',
      title: 'Semantic Landmarks & Accessibility',
      duration: '12 min',
      xp: 80,
      difficulty: 'Easy',
      summary: 'Replace generic <div> soup with meaningful <header>, <nav>, <main>, <article>, and <footer> elements.',
      keyTakeaways: [
        'Screen readers and search engines rely on landmark tags to navigate pages.',
        'Use only one <main> per page and nest headings hierarchically (<h1> to <h3>).',
        'Pair <figure> with <figcaption> for captioned illustrations or code diagrams.'
      ],
      snippet: `<header>\n  <nav aria-label="Primary">\n    <a href="#lessons">Lessons</a>\n  </nav>\n</header>\n<main>\n  <article>\n    <h1>Semantic HTML Matters</h1>\n    <p>Clear structure improves accessibility and SEO.</p>\n  </article>\n</main>`
    },
    {
      id: 'css-box-model',
      module: 'CSS Foundations',
      title: 'Mastering the CSS Box Model',
      duration: '15 min',
      xp: 80,
      difficulty: 'Easy',
      summary: 'Control content, padding, border, and margin with predictable box-sizing: border-box.',
      keyTakeaways: [
        'Setting box-sizing: border-box makes width include padding and borders.',
        'Vertical margins between adjacent blocks can collapse; padding never collapses.',
        'Use gap inside flex/grid containers instead of fragile sibling margin hacks.'
      ],
      snippet: `*, *::before, *::after {\n  box-sizing: border-box;\n}\n.card {\n  width: 320px;\n  padding: 20px;\n  border: 1px solid #334155;\n  border-radius: 14px;\n}`
    },
    {
      id: 'css-flexbox',
      module: 'Modern Layouts',
      title: 'Flexbox Alignment & Responsive Navbars',
      duration: '18 min',
      xp: 80,
      difficulty: 'Medium',
      summary: 'Distribute space along the main and cross axes with justify-content, align-items, and flex-wrap.',
      keyTakeaways: [
        'justify-content aligns items along the main axis; align-items controls the cross axis.',
        'flex: 1 1 240px lets cards grow and shrink gracefully before wrapping.',
        'Combine display: flex with gap for clean spacing without extra edge margins.'
      ],
      snippet: `.navbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 1rem;\n  flex-wrap: wrap;\n}`
    },
    {
      id: 'css-grid',
      module: 'Modern Layouts',
      title: 'Two-Dimensional Layouts with CSS Grid',
      duration: '20 min',
      xp: 80,
      difficulty: 'Hard',
      summary: 'Build responsive multi-column dashboards using repeat(auto-fit, minmax()) and grid areas.',
      keyTakeaways: [
        'fr units divide remaining free space proportionally across columns or rows.',
        'repeat(auto-fit, minmax(220px, 1fr)) creates responsive grids without media queries.',
        'Use grid-column: span 2 to highlight featured cards cleanly.'
      ],
      snippet: `.dashboard-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));\n  gap: 1.25rem;\n}`
    },
    {
      id: 'css-responsive',
      module: 'Responsive Design',
      title: 'Fluid Typography & Media Queries',
      duration: '16 min',
      xp: 80,
      difficulty: 'Medium',
      summary: 'Adapt layouts seamlessly from 360px phones to wide monitors using clamp() and mobile-first breakpoints.',
      keyTakeaways: [
        'clamp(1.25rem, 2.5vw, 2.25rem) scales headings smoothly without jerky jumps.',
        'Write base styles for mobile first, then layer @media (min-width: 768px) enhancements.',
        'Always include <meta name="viewport" content="width=device-width, initial-scale=1.0">.'
      ],
      snippet: `h1 {\n  font-size: clamp(1.5rem, 3vw, 2.5rem);\n}\n@media (min-width: 768px) {\n  .layout { grid-template-columns: 260px 1fr; }\n}`
    },
    {
      id: 'css-variables',
      module: 'Design Systems',
      title: 'CSS Custom Properties & Theme Tokens',
      duration: '14 min',
      xp: 80,
      difficulty: 'Medium',
      summary: 'Create maintainable light/dark themes and consistent spacing scales using :root variables.',
      keyTakeaways: [
        'Declare global tokens on :root and override them under [data-theme="light"].',
        'Custom properties cascade and can be updated dynamically at runtime.',
        'Provide fallback values with var(--accent, #7C5CFF) for resilient components.'
      ],
      snippet: `:root {\n  --surface: #111827;\n  --accent: #7C5CFF;\n}\n.btn-primary {\n  background: var(--accent);\n}`
    }
  ];

  CQ.EXERCISES = [
    {
      id: 'ex-semantic-nav',
      title: 'Semantic Navigation Tag',
      topic: 'HTML5 Semantics',
      difficulty: 'Easy',
      baseXp: 30,
      firstTryBonus: 5,
      prompt: 'Which HTML5 element should wrap the primary site navigation links so screen readers can jump directly to them?',
      codeContext: `<header>\n  <!-- Wrap primary links here -->\n    <a href="/dashboard">Dashboard</a>\n    <a href="/leaderboard">Leaderboard</a>\n  <!-- End wrapper -->\n</header>`,
      options: [
        { id: 'a', label: '<div class="nav-box">', explanation: '<div> has no semantic meaning for assistive technologies.' },
        { id: 'b', label: '<nav>', explanation: 'Correct! <nav> explicitly marks a major navigation landmark.' },
        { id: 'c', label: '<section>', explanation: '<section> groups thematic content, not specifically navigation links.' },
        { id: 'd', label: '<aside>', explanation: '<aside> is for tangential sidebar content, not primary navigation.' }
      ],
      correctId: 'b',
      hint: 'Think of the semantic landmark element named specifically after navigation.'
    },
    {
      id: 'ex-box-sizing',
      title: 'Predictable Card Width',
      topic: 'CSS Box Model',
      difficulty: 'Easy',
      baseXp: 30,
      firstTryBonus: 5,
      prompt: 'A card has width: 300px, padding: 20px, and border: 2px solid #fff. Which CSS property keeps its total rendered width at exactly 300px?',
      codeContext: `.student-card {\n  width: 300px;\n  padding: 20px;\n  border: 2px solid #fff;\n  /* Missing rule */\n}`,
      options: [
        { id: 'a', label: 'box-sizing: content-box;', explanation: 'content-box adds padding and border outside 300px (total 344px).' },
        { id: 'b', label: 'overflow: hidden;', explanation: 'overflow clips overflowing children but does not change how padding/border add to width.' },
        { id: 'c', label: 'box-sizing: border-box;', explanation: 'Correct! border-box includes padding and border inside the declared 300px width.' },
        { id: 'd', label: 'display: inline-block;', explanation: 'display changes layout flow, not the box-sizing calculation.' }
      ],
      correctId: 'c',
      hint: 'By default CSS uses content-box, which adds padding and border on top of width.'
    },
    {
      id: 'ex-flexbox-center',
      title: 'Navbar Vertical Alignment & Spacing',
      topic: 'CSS Flexbox',
      difficulty: 'Medium',
      baseXp: 65,
      firstTryBonus: 10,
      prompt: 'You want a horizontal flex header where the logo sits on the far left, action buttons sit on the far right, and both are vertically centered. Which pair of properties achieves this?',
      codeContext: `.top-bar {\n  display: flex;\n  height: 64px;\n  /* Which two alignment properties? */\n}`,
      options: [
        { id: 'a', label: 'justify-content: space-between; align-items: center;', explanation: 'Correct! Main axis distributes edges with space-between; cross axis centers vertically.' },
        { id: 'b', label: 'justify-content: center; align-items: space-between;', explanation: 'align-items does not accept space-between.' },
        { id: 'c', label: 'align-content: space-between; text-align: center;', explanation: 'align-content only affects multi-line wrapped flex containers.' },
        { id: 'd', label: 'flex-direction: column; justify-content: space-between;', explanation: 'flex-direction: column stacks items vertically instead of left-to-right.' }
      ],
      correctId: 'a',
      hint: 'In a default row flex container, justify-content controls horizontal distribution and align-items controls vertical alignment.'
    },
    {
      id: 'ex-specificity',
      title: 'CSS Specificity Showdown',
      topic: 'Selectors & Cascade',
      difficulty: 'Medium',
      baseXp: 65,
      firstTryBonus: 10,
      prompt: 'Given the CSS below, what color will the <button id="submit-btn" class="btn primary"> text render as?',
      codeContext: `button.btn.primary { color: #22D3EE; }\n#submit-btn { color: #F5C451; }\n.btn.primary:hover { color: #34D399; }\n/* Button is NOT hovered */`,
      options: [
        { id: 'a', label: '#22D3EE (cyan)', explanation: 'button.btn.primary has specificity (0, 2, 1), which loses to an ID selector.' },
        { id: 'b', label: '#F5C451 (gold)', explanation: 'Correct! #submit-btn has specificity (1, 0, 0), beating any number of classes/elements.' },
        { id: 'c', label: '#34D399 (emerald)', explanation: ':hover only applies when the pointer hovers the button.' },
        { id: 'd', label: 'Browser default black', explanation: 'Multiple matching rules explicitly override the default color.' }
      ],
      correctId: 'b',
      hint: 'Compare specificity tuples (ID, Class/Pseudo-class, Element): (1,0,0) vs (0,2,1).'
    },
    {
      id: 'ex-grid-responsive',
      title: 'Zero-Breakpoint Responsive Grid Challenge',
      topic: 'CSS Grid (Challenge)',
      difficulty: 'Hard',
      baseXp: 130,
      firstTryBonus: 20,
      prompt: 'Which grid-template-columns declaration automatically fits as many cards as possible per row, ensuring each card is at least 240px wide and expands equally to fill leftover space?',
      codeContext: `.badge-grid {\n  display: grid;\n  gap: 16px;\n  grid-template-columns: /* ??? */;\n}`,
      options: [
        { id: 'a', label: 'repeat(4, 240px)', explanation: 'Fixed 4 columns at 240px overflows on smaller screens and leaves unused space on wide screens.' },
        { id: 'b', label: 'repeat(auto-fit, minmax(240px, 1fr))', explanation: 'Correct! auto-fit wraps tracks dynamically while minmax(240px, 1fr) keeps cards >=240px and fills space evenly.' },
        { id: 'c', label: 'minmax(auto, 240px) 1fr', explanation: 'This defines only 2 columns and caps the first at 240px.' },
        { id: 'd', label: 'repeat(auto, 1fr 240px)', explanation: 'auto is not a valid repeat() count keyword.' }
      ],
      correctId: 'b',
      hint: 'Combine repeat() with the auto-fit keyword and the minmax(min, max) track sizing function.'
    },
    {
      id: 'ex-accessibility-focus',
      title: 'Accessible Keyboard Focus Debugging',
      topic: 'CSS Architecture (Challenge)',
      difficulty: 'Hard',
      baseXp: 130,
      firstTryBonus: 20,
      prompt: 'A teammate wrote `button:focus { outline: none; }` to remove focus rings on mouse click, breaking keyboard navigation. What is the modern, accessible CSS fix?',
      codeContext: `/* Goal: hide noisy ring on mouse click,\n   keep crisp high-contrast ring for keyboard Tab users */`,
      options: [
        { id: 'a', label: 'Keep outline: none and rely on :hover styles', explanation: 'Keyboard users do not trigger :hover when pressing Tab.' },
        { id: 'b', label: 'Use :focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }', explanation: 'Correct! :focus-visible applies a clear focus ring specifically for keyboard/assistive navigation.' },
        { id: 'c', label: 'Add pointer-events: none to all buttons', explanation: 'pointer-events: none disables clicking the buttons completely!' },
        { id: 'd', label: 'Set visibility: hidden on :focus', explanation: 'That hides the entire focused button from sight.' }
      ],
      correctId: 'b',
      hint: 'CSS has a pseudo-class specifically designed to distinguish keyboard focus from mouse clicks.'
    }
  ];

  CQ.PROJECTS = [
    {
      id: 'proj-profile-card',
      title: 'Build a Responsive Student Rank Card',
      difficulty: 'Practical Project',
      xp: 220,
      brief: 'Write clean HTML & CSS to build a semantic student profile card with Flexbox layout, rounded corners, and a gold XP badge.',
      starterCode: `<article class="rank-card">\n  <header class="card-top">\n    <h2>Alex_HTML</h2>\n    <span class="xp-pill">4,820 XP</span>\n  </header>\n  <p>Flexbox Specialist • 94% Accuracy</p>\n</article>\n\n<style>\n.rank-card {\n  background: #161d31;\n  color: #f8fafc;\n  padding: 20px;\n  border-radius: 14px;\n  border: 1px solid #334155;\n  font-family: system-ui, sans-serif;\n}\n.card-top {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}\n.xp-pill {\n  background: #f5c451;\n  color: #111827;\n  font-weight: 700;\n  padding: 4px 10px;\n  border-radius: 999px;\n}\n</style>`,
      checks: [
        { id: 'semantic', label: 'Uses semantic <article> or <section> container', test: (code) => /<(article|section)\b/i.test(code) },
        { id: 'heading', label: 'Includes a heading tag (<h1>–<h3>)', test: (code) => /<h[1-3]\b/i.test(code) },
        { id: 'flex', label: 'Applies display: flex in CSS', test: (code) => /display\s*:\s*flex/i.test(code) },
        { id: 'radius', label: 'Styles card corners with border-radius', test: (code) => /border-radius\s*:/i.test(code) },
        { id: 'padding', label: 'Uses padding for clean internal spacing', test: (code) => /padding\s*:/i.test(code) }
      ]
    },
    {
      id: 'proj-grid-gallery',
      title: 'CSS Grid Badge Showcase',
      difficulty: 'Practical Project',
      xp: 220,
      brief: 'Create a 3-badge showcase using CSS Grid (`display: grid`, `grid-template-columns`, and `gap`) with accessible labels.',
      starterCode: `<section class="badges" aria-label="Unlocked Badges">\n  <div class="badge">Gold Trophy</div>\n  <div class="badge">Flexbox Ninja</div>\n  <div class="badge">7-Day Streak</div>\n</section>\n\n<style>\n.badges {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));\n  gap: 12px;\n  font-family: system-ui, sans-serif;\n}\n.badge {\n  background: linear-gradient(135deg, #1e293b, #0f172a);\n  color: #e2e8f0;\n  border: 1px solid #475569;\n  padding: 14px;\n  border-radius: 12px;\n  text-align: center;\n  font-weight: 600;\n}\n</style>`,
      checks: [
        { id: 'section', label: 'Uses <section> with aria-label', test: (code) => /<section\b[^>]*aria-label/i.test(code) },
        { id: 'grid', label: 'Uses display: grid', test: (code) => /display\s*:\s*grid/i.test(code) },
        { id: 'cols', label: 'Defines grid-template-columns', test: (code) => /grid-template-columns\s*:/i.test(code) },
        { id: 'gap', label: 'Sets grid spacing with gap', test: (code) => /gap\s*:/i.test(code) },
        { id: 'three', label: 'Renders at least 3 badge items', test: (code) => (code.match(/class=["'][^"']*badge[^"']*["']/gi) || []).length >= 3 }
      ]
    }
  ];

  CQ.DAILY_TASKS = [
    { id: 'dt-lesson', title: 'Complete 1 HTML/CSS Lesson', xp: 60, targetType: 'lesson', targetCount: 1, description: 'Master a concept module in Lessons.' },
    { id: 'dt-exercise', title: 'Solve 2 Exercises with ≥80% Accuracy', xp: 80, targetType: 'exercise', targetCount: 2, description: 'Think carefully — no random guessing!' },
    { id: 'dt-challenge', title: 'Conquer 1 Difficult Challenge', xp: 100, targetType: 'hard', targetCount: 1, description: 'Pass a Hard CSS Grid or Accessibility challenge.' }
  ];

  CQ.ACHIEVEMENTS = [
    { id: 'ach-first-blood', name: 'Semantic Starter', desc: 'Complete 15+ HTML & CSS lessons', icon: 'book', rarity: 'Common', xpReward: 50, check: (s) => s.lessonsCompleted >= 15 },
    { id: 'ach-precision', name: 'Zero-Guess Precision', desc: 'Maintain 90%+ exercise accuracy', icon: 'target', rarity: 'Rare', xpReward: 100, check: (s) => s.accuracy >= 90 },
    { id: 'ach-streak7', name: '7-Day Flame', desc: 'Keep a 7-day active learning streak', icon: 'flame', rarity: 'Rare', xpReward: 90, check: (s) => s.streak >= 7 },
    { id: 'ach-climber', name: 'Weekly Climber', desc: 'Improve rank by 3+ spots compared to last week', icon: 'trending', rarity: 'Epic', xpReward: 120, check: (s, ctx) => (ctx && ctx.rankDelta >= 3) },
    { id: 'ach-top5', name: 'Honor Roll Top 5', desc: 'Break into the Top 5 (Grade 9+ tier)', icon: 'shield', rarity: 'Epic', xpReward: 150, check: (s, ctx) => (ctx && ctx.overallRank <= 5) },
    { id: 'ach-top3pct', name: 'Top 3% Vanguard', desc: 'Rank inside the Top 3% of all CodeQuest students', icon: 'diamond', rarity: 'Legendary', xpReward: 250, check: (s, ctx) => (ctx && ctx.isTop3Percent) },
    { id: 'ach-champion', name: 'Grade 10 Champion', desc: 'Claim the #1 Overall spot with Gold Trophy', icon: 'trophy', rarity: 'Legendary', xpReward: 300, check: (s, ctx) => (ctx && ctx.overallRank === 1) },
    { id: 'ach-builder', name: 'Project Architect', desc: 'Complete at least 1 practical coding project', icon: 'rocket', rarity: 'Rare', xpReward: 100, check: (s) => (s.projectsCompleted || 0) >= 1 }
  ];

  CQ.LAST_WEEK_WINNERS = [
    { week: 'Week 49', first: { username: 'Aria_GridMaster', classId: '11B', weeklyXp: 1490 }, second: { username: 'Luka_Dev17', classId: '11A', weeklyXp: 1410 }, third: { username: 'Zara_Flex', classId: '10A', weeklyXp: 1345 } },
    { week: 'Week 48', first: { username: 'Luka_Dev17', classId: '11A', weeklyXp: 1560 }, second: { username: 'Aria_GridMaster', classId: '11B', weeklyXp: 1480 }, third: { username: 'Mateo_CSS', classId: '11B', weeklyXp: 1310 } }
  ];

  /**
   * Generate a deterministic, realistic cohort of 68 students (ages 15–18) across 4 classes.
   * With 68 students: Top 3% = ceil(68 * 0.03) = Top 3 students overall (ranks #1, #2, #3)!
   * Our logged-in student ("You" -> Elena_Web16 in Class 10A) starts at Rank #7 overall (and #3 in Class 10A),
   * just ~135 XP shy of Rank #6 and ~310 XP shy of Top 5 (Grade 9), so completing exercises/lessons/projects
   * lets the user immediately experience climbing into Top 5 and unlocking Grade 9!
   */
  const ROSTER_SEEDS = [
    // Top tier (1–12)
    { id: 'stu-01', username: 'Aria_GridMaster', fullName: 'Aria K.', age: 17, classId: '11B', totalXp: 7640, weeklyXp: 1380, prevWeeklyXp: 1210, prevOverallRank: 1, lessonsCompleted: 24, totalLessons: 24, accuracy: 97, streak: 19, projectsCompleted: 5, avatarSeed: 1, accent: '#F5C451' },
    { id: 'stu-02', username: 'Luka_Dev17', fullName: 'Luka M.', age: 17, classId: '11A', totalXp: 7310, weeklyXp: 1295, prevWeeklyXp: 1180, prevOverallRank: 2, lessonsCompleted: 23, totalLessons: 24, accuracy: 95, streak: 15, projectsCompleted: 5, avatarSeed: 2, accent: '#C9D4E8' },
    { id: 'stu-03', username: 'Zara_Flex', fullName: 'Zara H.', age: 16, classId: '10A', totalXp: 7020, weeklyXp: 1240, prevWeeklyXp: 1090, prevOverallRank: 4, lessonsCompleted: 23, totalLessons: 24, accuracy: 94, streak: 14, projectsCompleted: 4, avatarSeed: 3, accent: '#D98A4E' },
    { id: 'stu-04', username: 'Mateo_CSS', fullName: 'Mateo R.', age: 18, classId: '11B', totalXp: 6790, weeklyXp: 1160, prevWeeklyXp: 1240, prevOverallRank: 3, lessonsCompleted: 22, totalLessons: 24, accuracy: 93, streak: 11, projectsCompleted: 4, avatarSeed: 4, accent: '#7C5CFF' },
    { id: 'stu-05', username: 'Nadia_Pixels', fullName: 'Nadia B.', age: 16, classId: '10B', totalXp: 6580, weeklyXp: 1115, prevWeeklyXp: 980, prevOverallRank: 6, lessonsCompleted: 21, totalLessons: 24, accuracy: 92, streak: 12, projectsCompleted: 4, avatarSeed: 5, accent: '#22D3EE' },
    { id: 'stu-06', username: 'Tarik_DOM', fullName: 'Tarik S.', age: 16, classId: '10A', totalXp: 6425, weeklyXp: 1040, prevWeeklyXp: 1020, prevOverallRank: 5, lessonsCompleted: 21, totalLessons: 24, accuracy: 91, streak: 9, projectsCompleted: 3, avatarSeed: 6, accent: '#34D399' },
    // Logged-in student! Starts at Rank #7 overall (#3 in Class 10A) — close enough to feel exciting!
    { id: 'stu-me', isCurrentUser: true, username: 'Elena_Web16', fullName: 'Elena P. (You)', age: 16, classId: '10A', totalXp: 6330, weeklyXp: 995, prevWeeklyXp: 740, prevOverallRank: 11, lessonsCompleted: 20, totalLessons: 24, accuracy: 91, streak: 8, projectsCompleted: 3, avatarSeed: 7, accent: '#7C5CFF', totalAnswered: 44, totalCorrect: 40 },
    { id: 'stu-08', username: 'Devon_BoxModel', fullName: 'Devon T.', age: 17, classId: '11A', totalXp: 6180, weeklyXp: 960, prevWeeklyXp: 890, prevOverallRank: 7, lessonsCompleted: 20, totalLessons: 24, accuracy: 90, streak: 7, projectsCompleted: 3, avatarSeed: 8, accent: '#EC4899' },
    { id: 'stu-09', username: 'Hana_UI', fullName: 'Hana D.', age: 15, classId: '10B', totalXp: 5990, weeklyXp: 930, prevWeeklyXp: 790, prevOverallRank: 10, lessonsCompleted: 19, totalLessons: 24, accuracy: 93, streak: 10, projectsCompleted: 3, avatarSeed: 9, accent: '#A855F7' },
    { id: 'stu-10', username: 'Omar_Tags', fullName: 'Omar A.', age: 17, classId: '11B', totalXp: 5820, weeklyXp: 880, prevWeeklyXp: 860, prevOverallRank: 8, lessonsCompleted: 19, totalLessons: 24, accuracy: 88, streak: 6, projectsCompleted: 3, avatarSeed: 10, accent: '#F97316' },
    { id: 'stu-11', username: 'Sofia_Motion', fullName: 'Sofia V.', age: 18, classId: '11B', totalXp: 5640, weeklyXp: 845, prevWeeklyXp: 810, prevOverallRank: 9, lessonsCompleted: 18, totalLessons: 24, accuracy: 90, streak: 8, projectsCompleted: 2, avatarSeed: 11, accent: '#06B6D4' },
    { id: 'stu-12', username: 'Kai_Layouts', fullName: 'Kai W.', age: 16, classId: '10A', totalXp: 5470, weeklyXp: 810, prevWeeklyXp: 670, prevOverallRank: 15, lessonsCompleted: 18, totalLessons: 24, accuracy: 89, streak: 9, projectsCompleted: 2, avatarSeed: 12, accent: '#10B981' }
  ];

  const EXTRA_HANDLES = [
    'Mila_Styles', 'Noah_Semantic', 'Sara_Grid16', 'Filip_HTML', 'Amina_Code', 'Leo_Viewport',
    'Klara_Flex', 'Damir_CSS', 'Maya_Frames', 'Vuk_Selectors', 'Ema_Borders', 'Jonas_Web',
    'Ines_Tokens', 'Roko_MediaQ', 'Lana_Craft', 'David_Hover', 'Tessa_Align', 'Stefan_Markup',
    'Yuki_DarkUI', 'Niko_Cascade', 'Chloe_Font', 'Armin_Box', 'Petra_Grid', 'Sam_Anchor',
    'Dora_Blocks', 'Elias_Divs', 'Tea_Layout', 'Marko_Pixel', 'Nora_Canvas', 'Ivan_Style',
    'Lejla_Web15', 'Bruno_Clamp', 'Katarina_UI', 'Adnan_Snap', 'Ruby_Gradient', 'Oskar_Flex',
    'Dunja_HTML', 'Enes_Class', 'Iva_Padding', 'Toma_Vars', 'Selma_Nav', 'Jovan_Rem',
    'Mia_Shadow', 'Borna_Keyfr', 'Ajla_Stack', 'Karlo_Form', 'Nika_Wrap', 'Haris_Link',
    'Una_Theme', 'Fran_Color', 'Zoe_Margin', 'Kenan_Header', 'Tara_Footer', 'Lazar_Span',
    'Ena_Hero', 'Milo_Card'
  ];

  const ACCENTS = ['#7C5CFF', '#22D3EE', '#34D399', '#F59E0B', '#EC4899', '#A855F7', '#38BDF8', '#FB7185'];

  CQ.createInitialStudents = function () {
    const list = ROSTER_SEEDS.map((s) => Object.assign({}, s));
    const classIds = ['10A', '10B', '11A', '11B'];

    EXTRA_HANDLES.forEach((handle, idx) => {
      const rankPos = 13 + idx; // 13..68 -> total 68 students
      const totalXp = Math.max(650, Math.round(5280 - idx * 78 + ((idx * 37) % 55)));
      const weeklyXp = Math.max(90, Math.round(770 - idx * 11 + ((idx * 29) % 48)));
      const prevWeeklyXp = Math.max(60, weeklyXp - 90 + ((idx * 43) % 170));
      const lessonsCompleted = Math.max(3, Math.min(20, Math.round(18 - idx * 0.25)));
      const accuracy = Math.max(68, Math.min(96, 89 - Math.floor(idx / 5) + ((idx * 13) % 9)));
      const streak = Math.max(1, ((idx * 7 + 3) % 12) + 1);
      const rankShift = ((idx * 5) % 7) - 3; // -3 to +3
      const prevOverallRank = Math.max(6, Math.min(68, rankPos + rankShift));
      const classId = classIds[idx % classIds.length];
      list.push({
        id: 'stu-' + rankPos,
        username: handle,
        fullName: handle.split('_')[0] + ' ' + String.fromCharCode(65 + (idx % 26)) + '.',
        age: 15 + (idx % 4),
        classId,
        totalXp,
        weeklyXp,
        prevWeeklyXp,
        prevOverallRank,
        lessonsCompleted,
        totalLessons: 24,
        accuracy,
        streak,
        projectsCompleted: Math.max(0, Math.floor(lessonsCompleted / 6)),
        avatarSeed: rankPos,
        accent: ACCENTS[idx % ACCENTS.length]
      });
    });

    return list;
  };
})(window);
