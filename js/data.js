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
    { id: '10A', name: 'Клас I-A', track: 'Основи на програмирање и алгоритми', teacher: 'Проф. Ковачевска', color: '#6366F1' },
    { id: '10B', name: 'Клас I-B', track: 'Условни структури, циклуси и низи', teacher: 'Проф. Новаков', color: '#06B6D4' },
    { id: '11A', name: 'Клас II-A', track: 'Системи, бројни системи и мрежи', teacher: 'Проф. Ковачевска', color: '#10B981' },
    { id: '11B', name: 'Клас II-B', track: 'Бази на податоци, SQL и веб-код', teacher: 'Проф. Петровски', color: '#F59E0B' }
  ];

  CQ.LEVEL_TITLES = [
    { minXp: 0, level: 1, title: 'Почетник во информатика' },
    { minXp: 400, level: 2, title: 'Истражувач на код' },
    { minXp: 900, level: 3, title: 'Логички почетник' },
    { minXp: 1500, level: 4, title: 'Алгоритамски ученик' },
    { minXp: 2200, level: 5, title: 'Програмски практичар' },
    { minXp: 3000, level: 6, title: 'Мајстор за циклуси' },
    { minXp: 3900, level: 7, title: 'Аналитичар на код' },
    { minXp: 4900, level: 8, title: 'Архитект на алгоритми' },
    { minXp: 6000, level: 9, title: 'Информатички специјалист' },
    { minXp: 7200, level: 10, title: 'Мрежен и SQL стратег' },
    { minXp: 8500, level: 11, title: 'Напреден програмер' },
    { minXp: 10000, level: 12, title: 'CodeQuest Виртуоз' }
  ];

  CQ.XP_RULES = [
    { id: 'easy', label: 'Лесна Drill & Practice задача', xp: '+30 XP', detail: 'Основни поими, точно/неточно и препознавање (+5 XP од прв обид)', icon: 'check', color: '#10B981' },
    { id: 'medium', label: 'Средна задача (Примена / Код)', xp: '+60 XP', detail: 'Предвидување излез, пополнување код, SQL и бројни системи (+10 XP 1. обид)', icon: 'code', color: '#06B6D4' },
    { id: 'hard', label: 'Напредна задача (Анализа / Debug)', xp: '+110 XP', detail: 'Пронаоѓање грешки во код, сложени алгоритми и логика (+20 XP 1. обид)', icon: 'flame', color: '#F59E0B' },
    { id: 'mistakes', label: 'Поправена грешка (Practice Mistakes)', xp: '+15 XP', detail: 'Повторно точно решавање на претходно згрешена задача', icon: 'refresh', color: '#6366F1' },
    { id: 'daily', label: 'Дневни мисии за вежбање', xp: '+60–100 XP', detail: 'Кратки дневни цели за континуирано повторување', icon: 'calendar', color: '#EC4899' },
    { id: 'project', label: 'Практичен код-проект (Sandbox)', xp: '+220 XP', detail: 'Изработка и верификација на интерактивен HTML/CSS проект', icon: 'rocket', color: '#A855F7' },
    { id: 'streak', label: 'Мултипликатор за серија (Streak)', xp: 'До +20%', detail: '3д: +5% · 7д: +10% · 14д+: +20% на сите освоени XP', icon: 'bolt', color: '#F59E0B' }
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
      snippet: `<header>\n  <nav aria-label="Primary">\n    <a href="#lessons">Lessons</a>\n  </nav>\n</header>\n<main>\n  <article>\n    <h1>Semantic HTML Matters</h1>\n    <p>Clear structure improves accessibility and SEO.</p>\n  </article>\n</main>`,
      sandbox: {
        starterCode: `<div class="top">\n  <!-- Replace with <nav> -->\n  <a href="#learn">Learn</a>\n  <a href="#rank">Rank</a>\n</div>\n<!-- Wrap content in <main> -->\n<div class="content">\n  <h1>CodeQuest</h1>\n  <p>Accessible markup starts with landmark tags.</p>\n</div>\n\n<style>\nbody { font-family: Inter, system-ui, sans-serif; color: #f3f4f6; margin: 0; }\nnav, .top { display: flex; gap: 12px; padding: 10px 14px; background: #1c212e; border-radius: 8px; }\na { color: #06b6d4; text-decoration: none; font-weight: 600; font-size: 13px; }\nmain, .content { margin-top: 12px; padding: 14px; background: #151922; border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; }\nh1 { margin: 0 0 4px; font-size: 16px; }\np { margin: 0; font-size: 13px; color: #9ca3af; }\n</style>`,
        targetCode: `<header>\n  <nav aria-label="Primary">\n    <a href="#learn">Learn</a>\n    <a href="#rank">Rank</a>\n  </nav>\n</header>\n<main>\n  <h1>CodeQuest</h1>\n  <p>Accessible markup starts with landmark tags.</p>\n</main>\n\n<style>\nbody { font-family: Inter, system-ui, sans-serif; color: #f3f4f6; margin: 0; }\nnav { display: flex; gap: 12px; padding: 10px 14px; background: #1c212e; border-radius: 8px; border: 1px solid rgba(99,102,241,0.35); }\na { color: #06b6d4; text-decoration: none; font-weight: 600; font-size: 13px; }\nmain { margin-top: 12px; padding: 14px; background: #151922; border: 1px solid rgba(16,185,129,0.35); border-radius: 8px; }\nh1 { margin: 0 0 4px; font-size: 16px; }\np { margin: 0; font-size: 13px; color: #9ca3af; }\n</style>`,
        checks: [
          { id: 'nav', label: 'Uses semantic <nav> landmark', test: (c) => /<nav\b/i.test(c) },
          { id: 'main', label: 'Wraps page content in <main>', test: (c) => /<main\b/i.test(c) },
          { id: 'h1', label: 'Includes an <h1> heading', test: (c) => /<h1\b/i.test(c) }
        ]
      }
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
      snippet: `*, *::before, *::after {\n  box-sizing: border-box;\n}\n.card {\n  width: 320px;\n  padding: 20px;\n  border: 1px solid #334155;\n  border-radius: 14px;\n}`,
      sandbox: {
        starterCode: `<div class="card">\n  <h3>Profile Card</h3>\n  <p>Add border-box, padding, and border-radius.</p>\n</div>\n\n<style>\nbody { font-family: Inter, system-ui, sans-serif; color: #f3f4f6; margin: 0; }\n.card {\n  width: 100%;\n  background: #151922;\n  border: 1px solid rgba(99, 102, 241, 0.45);\n  /* Add box-sizing: border-box; padding: 16px; border-radius: 10px; */\n}\nh3 { margin: 0 0 6px; font-size: 15px; }\np { margin: 0; font-size: 13px; color: #9ca3af; }\n</style>`,
        targetCode: `<div class="card">\n  <h3>Profile Card</h3>\n  <p>Predictable sizing with border-box and clean padding.</p>\n</div>\n\n<style>\nbody { font-family: Inter, system-ui, sans-serif; color: #f3f4f6; margin: 0; }\n.card {\n  width: 100%;\n  box-sizing: border-box;\n  padding: 16px;\n  border-radius: 10px;\n  background: #151922;\n  border: 1px solid rgba(99, 102, 241, 0.45);\n}\nh3 { margin: 0 0 6px; font-size: 15px; }\np { margin: 0; font-size: 13px; color: #9ca3af; }\n</style>`,
        checks: [
          { id: 'box', label: 'Sets box-sizing: border-box', test: (c) => /box-sizing\s*:\s*border-box/i.test(c) },
          { id: 'pad', label: 'Adds internal spacing with padding', test: (c) => /padding\s*:\s*[^0;]/i.test(c) },
          { id: 'rad', label: 'Rounds corners with border-radius', test: (c) => /border-radius\s*:/i.test(c) }
        ]
      }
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
      snippet: `.navbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 1rem;\n  flex-wrap: wrap;\n}`,
      sandbox: {
        starterCode: `<header class="navbar">\n  <span class="logo">CodeQuest</span>\n  <div class="links">\n    <a href="#">Learn</a>\n    <a href="#">Ranks</a>\n    <span class="xp">+80 XP</span>\n  </div>\n</header>\n\n<style>\nbody { font-family: Inter, system-ui, sans-serif; color: #f3f4f6; margin: 0; }\n.navbar {\n  background: #151922;\n  border: 1px solid rgba(255,255,255,0.12);\n  border-radius: 10px;\n  padding: 12px 16px;\n  /* Try adding display: flex; justify-content: space-between; align-items: center; */\n}\n.logo { font-weight: 700; color: #818cf8; }\n.links { display: flex; align-items: center; gap: 12px; font-size: 13px; }\na { color: #cbd5e1; text-decoration: none; }\n.xp { background: rgba(245,158,11,0.16); color: #f59e0b; padding: 2px 8px; border-radius: 6px; font-weight: 600; font-size: 11px; }\n</style>`,
        targetCode: `<header class="navbar">\n  <span class="logo">CodeQuest</span>\n  <div class="links">\n    <a href="#">Learn</a>\n    <a href="#">Ranks</a>\n    <span class="xp">+80 XP</span>\n  </div>\n</header>\n\n<style>\nbody { font-family: Inter, system-ui, sans-serif; color: #f3f4f6; margin: 0; }\n.navbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  background: #151922;\n  border: 1px solid rgba(99,102,241,0.4);\n  border-radius: 10px;\n  padding: 12px 16px;\n}\n.logo { font-weight: 700; color: #818cf8; }\n.links { display: flex; align-items: center; gap: 12px; font-size: 13px; }\na { color: #cbd5e1; text-decoration: none; }\n.xp { background: rgba(245,158,11,0.16); color: #f59e0b; padding: 2px 8px; border-radius: 6px; font-weight: 600; font-size: 11px; }\n</style>`,
        checks: [
          { id: 'flex', label: 'Enables display: flex on .navbar', test: (c) => /\.navbar[\s\S]*?display\s*:\s*flex/i.test(c) },
          { id: 'between', label: 'Spreads edges with justify-content: space-between', test: (c) => /justify-content\s*:\s*space-between/i.test(c) },
          { id: 'center', label: 'Centers vertically with align-items: center', test: (c) => /\.navbar[\s\S]*?align-items\s*:\s*center/i.test(c) }
        ]
      }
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
      snippet: `.dashboard-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));\n  gap: 1.25rem;\n}`,
      sandbox: {
        starterCode: `<section class="stats">\n  <div class="tile">Rank #6</div>\n  <div class="tile">94% Acc</div>\n  <div class="tile">8d Streak</div>\n</section>\n\n<style>\nbody { font-family: Inter, system-ui, sans-serif; color: #f3f4f6; margin: 0; }\n.stats {\n  /* Turn this into a 3-column grid with gap: 10px */\n}\n.tile {\n  background: #151922;\n  border: 1px solid rgba(255,255,255,0.12);\n  border-radius: 8px;\n  padding: 14px;\n  text-align: center;\n  font-weight: 600;\n  font-size: 13px;\n}\n</style>`,
        targetCode: `<section class="stats">\n  <div class="tile">Rank #6</div>\n  <div class="tile">94% Acc</div>\n  <div class="tile">8d Streak</div>\n</section>\n\n<style>\nbody { font-family: Inter, system-ui, sans-serif; color: #f3f4f6; margin: 0; }\n.stats {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 10px;\n}\n.tile {\n  background: #151922;\n  border: 1px solid rgba(6,182,212,0.4);\n  border-radius: 8px;\n  padding: 14px;\n  text-align: center;\n  font-weight: 600;\n  font-size: 13px;\n}\n</style>`,
        checks: [
          { id: 'grid', label: 'Applies display: grid', test: (c) => /display\s*:\s*grid/i.test(c) },
          { id: 'cols', label: 'Defines grid-template-columns', test: (c) => /grid-template-columns\s*:/i.test(c) },
          { id: 'gap', label: 'Sets spacing with gap', test: (c) => /gap\s*:/i.test(c) }
        ]
      }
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
      snippet: `h1 {\n  font-size: clamp(1.5rem, 3vw, 2.5rem);\n}\n@media (min-width: 768px) {\n  .layout { grid-template-columns: 260px 1fr; }\n}`,
      sandbox: {
        starterCode: `<section class="hero">\n  <h1>Fluid Web Design</h1>\n  <p>Use clamp() for fluid font-size and a @media rule.</p>\n</section>\n\n<style>\nbody { font-family: Inter, system-ui, sans-serif; color: #f3f4f6; margin: 0; }\n.hero { background: #151922; padding: 16px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.1); }\nh1 { margin: 0 0 6px; font-size: 18px; color: #06b6d4; }\np { margin: 0; font-size: 13px; color: #9ca3af; }\n</style>`,
        targetCode: `<section class="hero">\n  <h1>Fluid Web Design</h1>\n  <p>Scales cleanly with clamp() and mobile-first breakpoints.</p>\n</section>\n\n<style>\nbody { font-family: Inter, system-ui, sans-serif; color: #f3f4f6; margin: 0; }\n.hero { background: #151922; padding: 18px; border-radius: 10px; border: 1px solid rgba(6,182,212,0.4); }\nh1 { margin: 0 0 6px; font-size: clamp(1.2rem, 3vw, 1.8rem); color: #06b6d4; }\np { margin: 0; font-size: 13px; color: #9ca3af; }\n@media (min-width: 300px) {\n  .hero { padding: 20px; }\n}\n</style>`,
        checks: [
          { id: 'clamp', label: 'Uses fluid clamp() sizing', test: (c) => /clamp\s*\(/i.test(c) },
          { id: 'media', label: 'Includes a @media query', test: (c) => /@media\b/i.test(c) }
        ]
      }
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
        'Provide fallback values with var(--accent, #6366F1) for resilient components.'
      ],
      snippet: `:root {\n  --surface: #151922;\n  --accent: #6366F1;\n}\n.btn-primary {\n  background: var(--accent);\n}`,
      sandbox: {
        starterCode: `<button class="cta">Claim +80 XP</button>\n\n<style>\n:root {\n  /* Define --accent: #6366f1; */\n}\nbody { font-family: Inter, system-ui, sans-serif; margin: 0; }\n.cta {\n  background: #334155;\n  color: #fff;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  font-weight: 600;\n}\n</style>`,
        targetCode: `<button class="cta">Claim +80 XP</button>\n\n<style>\n:root {\n  --accent: #6366f1;\n}\nbody { font-family: Inter, system-ui, sans-serif; margin: 0; }\n.cta {\n  background: var(--accent);\n  color: #fff;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  font-weight: 600;\n}\n</style>`,
        checks: [
          { id: 'root', label: 'Declares custom property (--accent) in :root', test: (c) => /--[a-z-]+\s*:/i.test(c) },
          { id: 'var', label: 'Applies token using var(--...)', test: (c) => /var\s*\(\s*--/i.test(c) }
        ]
      }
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
      starterCode: `<article class="rank-card">\n  <header class="card-top">\n    <h2>Elena_Web16</h2>\n    <span class="xp-pill">6,330 XP</span>\n  </header>\n  <p>Flexbox Specialist · 91% Accuracy</p>\n</article>\n\n<style>\n.rank-card {\n  background: #151922;\n  color: #f3f4f6;\n  padding: 18px;\n  border-radius: 10px;\n  border: 1px solid rgba(255,255,255,0.12);\n  font-family: Inter, system-ui, sans-serif;\n}\n.card-top {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}\n.xp-pill {\n  background: rgba(245, 158, 11, 0.18);\n  color: #f59e0b;\n  border: 1px solid rgba(245, 158, 11, 0.4);\n  font-weight: 700;\n  font-size: 12px;\n  padding: 3px 9px;\n  border-radius: 6px;\n}\nh2 { margin: 0; font-size: 16px; }\np { margin: 8px 0 0; font-size: 13px; color: #9ca3af; }\n</style>`,
      targetCode: `<article class="rank-card">\n  <header class="card-top">\n    <h2>Elena_Web16</h2>\n    <span class="xp-pill">6,330 XP</span>\n  </header>\n  <p>Flexbox Specialist · 91% Accuracy</p>\n</article>\n\n<style>\n.rank-card {\n  background: #151922;\n  color: #f3f4f6;\n  padding: 18px;\n  border-radius: 10px;\n  border: 1px solid rgba(99,102,241,0.45);\n  border-left: 3px solid #6366f1;\n  font-family: Inter, system-ui, sans-serif;\n}\n.card-top {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}\n.xp-pill {\n  background: rgba(245, 158, 11, 0.18);\n  color: #f59e0b;\n  border: 1px solid rgba(245, 158, 11, 0.4);\n  font-weight: 700;\n  font-size: 12px;\n  padding: 3px 9px;\n  border-radius: 6px;\n}\nh2 { margin: 0; font-size: 16px; }\np { margin: 8px 0 0; font-size: 13px; color: #9ca3af; }\n</style>`,
      checks: [
        { id: 'semantic', label: 'Uses semantic <article> or <section> container', test: (code) => /<(article|section)\b/i.test(code) },
        { id: 'heading', label: 'Includes a heading tag (<h1>–<h3>)', test: (code) => /<h[1-3]\b/i.test(code) },
        { id: 'flex', label: 'Applies display: flex in CSS', test: (code) => /display\s*:\s*flex/i.test(code) },
        { id: 'between', label: 'Spreads header items with justify-content: space-between', test: (code) => /justify-content\s*:\s*space-between/i.test(code) },
        { id: 'radius', label: 'Styles card corners with border-radius', test: (code) => /border-radius\s*:/i.test(code) }
      ]
    },
    {
      id: 'proj-grid-gallery',
      title: 'CSS Grid Badge Showcase',
      difficulty: 'Practical Project',
      xp: 220,
      brief: 'Create a 3-badge showcase using CSS Grid (`display: grid`, `grid-template-columns`, and `gap`) with accessible labels.',
      starterCode: `<section class="badges" aria-label="Unlocked Badges">\n  <div class="badge">Gold Trophy</div>\n  <div class="badge">Flexbox Ninja</div>\n  <div class="badge">7-Day Streak</div>\n</section>\n\n<style>\n.badges {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));\n  gap: 10px;\n  font-family: Inter, system-ui, sans-serif;\n}\n.badge {\n  background: #151922;\n  color: #f3f4f6;\n  border: 1px solid rgba(6, 182, 212, 0.35);\n  padding: 14px 10px;\n  border-radius: 8px;\n  text-align: center;\n  font-weight: 600;\n  font-size: 12.5px;\n}\n</style>`,
      targetCode: `<section class="badges" aria-label="Unlocked Badges">\n  <div class="badge">Gold Trophy</div>\n  <div class="badge">Flexbox Ninja</div>\n  <div class="badge">7-Day Streak</div>\n</section>\n\n<style>\n.badges {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 10px;\n  font-family: Inter, system-ui, sans-serif;\n}\n.badge {\n  background: #151922;\n  color: #f3f4f6;\n  border: 1px solid rgba(16, 185, 129, 0.45);\n  border-top: 2px solid #10b981;\n  padding: 14px 10px;\n  border-radius: 8px;\n  text-align: center;\n  font-weight: 600;\n  font-size: 12.5px;\n}\n</style>`,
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
    { id: 'dt-drill', title: 'Реши 3 Drill & Practice задачи', xp: 60, targetType: 'drill', targetCount: 3, description: 'Вежбај било која од 9-те теми по Информатика.' },
    { id: 'dt-mistakes', title: 'Поправи 1 претходна грешка', xp: 80, targetType: 'mistakes', targetCount: 1, description: 'Отвори „Повтори грешки“ и совладај задача.' },
    { id: 'dt-hard', title: 'Совладај 1 Напредна задача', xp: 100, targetType: 'hard', targetCount: 1, description: 'Реши задача од ниво Напредно (Debug / Логика).' }
  ];

  CQ.ACHIEVEMENTS = [
    {
      id: 'ach-first-blood', name: 'Информатички темел', desc: 'Совладај 15+ задачи по Информатика', icon: 'book', rarity: 'Основно', xpReward: 50,
      check: (s, ctx) => ((ctx && ctx.solvedDrillsCount) || s.lessonsCompleted) >= 15,
      progress: (s, ctx) => { const v = (ctx && ctx.solvedDrillsCount !== undefined) ? ctx.solvedDrillsCount : s.lessonsCompleted; return { pct: Math.min(100, Math.round((v / 15) * 100)), label: `${Math.min(v, 15)} / 15 задачи`, req: 'Реши 15 различни Drill & Practice задачи' }; }
    },
    {
      id: 'ach-precision', name: 'Прецизност без погодување', desc: 'Одржувај 90%+ точност на одговорите', icon: 'target', rarity: 'Ретко', xpReward: 100,
      check: (s) => s.accuracy >= 90,
      progress: (s) => ({ pct: Math.min(100, Math.round((s.accuracy / 90) * 100)), label: `${s.accuracy}% / 90% точност`, req: 'Одржи точност од најмалку 90%' })
    },
    {
      id: 'ach-streak7', name: '7-дневна серија', desc: 'Вежбај 7 дена по ред без прекин', icon: 'flame', rarity: 'Ретко', xpReward: 90,
      check: (s) => s.streak >= 7,
      progress: (s) => ({ pct: Math.min(100, Math.round((s.streak / 7) * 100)), label: `${Math.min(s.streak, 7)} / 7 дена`, req: 'Одржи серија од 7 активни дена' })
    },
    {
      id: 'ach-topic-master', name: 'Мајстор на тема', desc: 'Достигни 100% напредок на барем 1 тема', icon: 'layers', rarity: 'Епско', xpReward: 120,
      check: (s, ctx) => (ctx && ctx.masteredTopicsCount >= 1),
      progress: (s, ctx) => { const m = (ctx && ctx.masteredTopicsCount) || 0; return { pct: m >= 1 ? 100 : 50, label: `${m} / 1 тема 100%`, req: 'Реши ги сите задачи во една од 9-те теми' }; }
    },
    {
      id: 'ach-top5', name: 'Топ 5 · Оценка 9', desc: 'Влези во Топ 5 во вкупниот пласман', icon: 'shield', rarity: 'Епско', xpReward: 150,
      check: (s, ctx) => (ctx && ctx.overallRank <= 5),
      progress: (s, ctx) => { const r = (ctx && ctx.overallRank) || 10; const pct = r <= 5 ? 100 : Math.max(10, Math.round(((20 - Math.min(r, 19)) / 15) * 100)); return { pct, label: `Моментално: #${r} (Цел: #5)`, req: 'Достигни 5. место или повисоко' }; }
    },
    {
      id: 'ach-top3pct', name: 'Топ 3% Признание', desc: 'Пласирај се во Топ 3% од сите ученици', icon: 'diamond', rarity: 'Легендарно', xpReward: 250,
      check: (s, ctx) => (ctx && ctx.isTop3Percent),
      progress: (s, ctx) => { const r = (ctx && ctx.overallRank) || 10; const pct = (ctx && ctx.isTop3Percent) ? 100 : Math.max(8, Math.round(((18 - Math.min(r, 17)) / 15) * 100)); return { pct, label: `Моментално: #${r} (Цел: Топ 3%)`, req: 'Премини ја Топ 3% линијата на ранг-листата' }; }
    },
    {
      id: 'ach-champion', name: 'Шампион · Оценка 10', desc: 'Освој го 1. место со Златен трофеј', icon: 'trophy', rarity: 'Легендарно', xpReward: 300,
      check: (s, ctx) => (ctx && ctx.overallRank === 1),
      progress: (s, ctx) => { const r = (ctx && ctx.overallRank) || 10; const pct = r === 1 ? 100 : Math.max(8, Math.round(((15 - Math.min(r, 14)) / 14) * 100)); return { pct, label: `Моментално: #${r} (Цел: #1)`, req: 'Освој го 1. место во вкупниот пласман' }; }
    },
    {
      id: 'ach-builder', name: 'Практичен програмер', desc: 'Успешно заврши 1 практичен код-проект', icon: 'rocket', rarity: 'Ретко', xpReward: 100,
      check: (s) => (s.projectsCompleted || 0) >= 1,
      progress: (s) => { const p = s.projectsCompleted || 0; return { pct: Math.min(100, Math.round((p / 1) * 100)), label: `${Math.min(p, 1)} / 1 проект`, req: 'Помини ги сите проверки во Практичен проект' }; }
    }
  ];

  CQ.LAST_WEEK_WINNERS = [
    { week: 'Недела 49', first: { username: 'Aria_GridMaster', classId: '11B', weeklyXp: 1490 }, second: { username: 'Luka_Dev17', classId: '11A', weeklyXp: 1410 }, third: { username: 'Zara_Flex', classId: '10A', weeklyXp: 1345 } },
    { week: 'Недела 48', first: { username: 'Luka_Dev17', classId: '11A', weeklyXp: 1560 }, second: { username: 'Aria_GridMaster', classId: '11B', weeklyXp: 1480 }, third: { username: 'Mateo_CSS', classId: '11B', weeklyXp: 1310 } }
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
