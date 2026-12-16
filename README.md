# CodeQuest — Competitive Leaderboard & Grading System

An integrated **Competitive Leaderboard and Grading System** for **CodeQuest**, an HTML5 & CSS3 learning platform designed for students aged 15–18.

## Quick Start

No build step or server is required — simply open `index.html` in any modern web browser.

## Key Features Implemented

### 1. Dedicated Competitive Leaderboard (`Leaderboard` view)
- Displays **Position**, **Username & Custom SVG Avatar**, **Total / Weekly XP**, **Completed Lessons**, **Exercise Accuracy**, **Current Level**, and **Current Grade** across 68 students in 4 classes (`10A`, `10B`, `11A`, `11B`).
- **Top 5 Visual Indicators**:
  - **1st Place**: Gold Trophy + elevated Champion podium card
  - **2nd Place**: Silver Trophy
  - **3rd Place**: Bronze Trophy
  - **4th & 5th Places**: Special Honor Crest Badges (Elite Crest & Honor Crest)
- Searchable standings, **Find My Rank** jump button, and **View As** perspective switcher (`#1 Champion`, `#7 You`, `#28 Climbing`).

### 2. Automatic Ranking-Based Grading System
- **1st Place**: **Grade 10**
- **2nd, 3rd, 4th, and 5th Places**: **Grade 9**
- **Top 3% of Students**: **CodeQuest Vanguard Special Recognition & Bonus Award** (`ceil(N × 0.03)` — dynamically calculated and displayed; e.g., Ranks #1–#3 of 68 students)
- **Mastery Fairness (Ranks 6+)**: Students outside the Top 5 earn mastery-based Grades 6–8 from accuracy and lesson progress.
- Rankings recalculate automatically in real time as students earn XP, with transparent tie-breaking (`XP → Accuracy → Completed Lessons`).

### 3. Fair-Play XP System & Anti-Spam Protection (`Lessons` & `Exercises & Projects`)
- Earn XP from:
  - Completing HTML/CSS lessons (`+80 XP`)
  - Correctly solving Easy (`+30 XP`), Medium (`+65 XP`), and Difficult Challenges (`+130 XP`, plus First-Try Bonus)
  - Daily Quests (`+60–100 XP`)
  - Practical HTML/CSS Coding Projects with live sandbox preview & automated checks (`+220 XP`)
  - Learning Streak Multipliers (up to `+20%`)
- **Anti-Spam Protection**:
  - Wrong guesses award **0 XP** and lower visible Exercise Accuracy.
  - Consecutive wrong guesses trigger an **8-second reflection cooldown** and reveal an educational hint.
  - Already solved exercises enter **Practice Mode (+0 XP)** to prevent XP farming.

### 4. Competition Modes & Weekly Reset
- **Overall Leaderboard**, **Weekly Sprint** (with live countdown timer + **Simulate Weekly Reset** archiving Top 3 to the Hall of Fame), and **Class Rankings** (including a Class vs. Class League comparison).

### 5. Positive Student Motivation
- Exact **XP needed to reach the next position**, Top 5 (Grade 9), Top 3% Bonus Award, and #1 (Grade 10).
- **Personal Progress vs. Last Week** (rank change & weekly XP comparison bars).
- **Rising Stars (Most Improved)** section celebrating improvement at any rank.
- Context-aware **encouraging messages**, **Achievements & Unlocked Rewards**, and Dark/Light Classroom theme toggle.
