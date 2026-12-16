/**
 * CodeQuest — Банка на Drill & Practice задачи по Информатика (15–18 години)
 * 9 теми · 5 интерактивни типови задачи · 3 нивоа на тежина · 6 нивоа на Блумовата таксономија
 */
(function (global) {
  'use strict';

  const CQ = (global.CodeQuest = global.CodeQuest || {});

  CQ.BLOOM_LEVELS = [
    { id: 'remember',   label: 'Запомнување', activity: 'Препознавање поими' },
    { id: 'understand', label: 'Разбирање',   activity: 'Разбирање програмски код' },
    { id: 'apply',      label: 'Примена',     activity: 'Решавање задачи' },
    { id: 'analyze',    label: 'Анализа',     activity: 'Пронаоѓање грешки во код' },
    { id: 'evaluate',   label: 'Евалуација',  activity: 'Избор на правилно решение' },
    { id: 'create',     label: 'Создавање',   activity: 'Дополнување и пишување код' }
  ];

  CQ.TASK_TYPES = {
    mcq:    { label: 'Повеќекратен избор', icon: 'layers' },
    tf:     { label: 'Точно / Неточно',    icon: 'checkCircle' },
    fill:   { label: 'Пополни код',        icon: 'code' },
    debug:  { label: 'Пронајди грешка',    icon: 'alertCircle' },
    output: { label: 'Предвиди излез',     icon: 'play' }
  };

  CQ.DIFFICULTY_META = {
    easy:   { label: 'Лесно',    xp: 30,  firstTryBonus: 5  },
    medium: { label: 'Средно',   xp: 60,  firstTryBonus: 10 },
    hard:   { label: 'Напредно', xp: 110, firstTryBonus: 20 }
  };

  /**
   * 9 теми по Информатика (со почетни совладани задачи за реален приказ на напредок)
   */
  CQ.TOPICS = [
    { id: 'programming', name: 'Основи на програмирање', shortName: 'Програмирање', desc: 'Променливи, типови на податоци и оператори', icon: 'code', accent: 'indigo' },
    { id: 'algorithms',  name: 'Алгоритми',              shortName: 'Алгоритми',    desc: 'Редослед на инструкции и алгоритамски задачи', icon: 'layers', accent: 'cyan' },
    { id: 'conditionals',name: 'Условни структури',      shortName: 'Услови',       desc: 'if, else и логички оператори (&&, ||, !)', icon: 'sliders', accent: 'emerald' },
    { id: 'loops',       name: 'Циклуси',                shortName: 'Циклуси',      desc: 'Повторувања со for и while циклуси', icon: 'refresh', accent: 'amber' },
    { id: 'arrays',      name: 'Низи',                   shortName: 'Низи',         desc: 'Индексирање, должина и операции врз низи', icon: 'target', accent: 'indigo' },
    { id: 'systems',     name: 'Компјутерски системи',   shortName: 'Хардвер и софтвер', desc: 'Хардвер, процесор, меморија и софтвер', icon: 'shield', accent: 'cyan' },
    { id: 'numsys',      name: 'Бројни системи',         shortName: 'Бројни системи', desc: 'Бинарен, декаден и хексадецимален систем', icon: 'bolt', accent: 'amber' },
    { id: 'networks',    name: 'Компјутерски мрежи',     shortName: 'Компјутерски мрежи', desc: 'Интернет, IP адреси, DNS и протоколи', icon: 'users', accent: 'emerald' },
    { id: 'databases',   name: 'Бази на податоци',       shortName: 'Бази на податоци', desc: 'Табели, примарни клучеви и основи на SQL', icon: 'book', accent: 'indigo' }
  ];

  /**
   * 36 Drill & Practice прашања (по 4 за секоја од 9-те теми)
   * Секоја тема опфаќа повеќе типови задачи, нивоа на тежина и Блумови нивоа.
   * Поврзувањето преку `similarGroup` му овозможува на системот при грешка
   * автоматски да понуди слична задача од истата тема!
   */
  CQ.DRILL_QUESTIONS = [
    /* ==================== 1. ОСНОВИ НА ПРОГРАМИРАЊЕ ==================== */
    {
      id: 'prog-out-1',
      topicId: 'programming',
      type: 'output',
      difficulty: 'easy',
      bloom: 'understand',
      similarGroup: 'prog-ops',
      prompt: 'Што ќе испечати следниот Java код?',
      code: `int x = 5;\nint y = 3;\nSystem.out.println(x + y * 2);`,
      options: ['16', '11', '13', '10'],
      correctIndex: 1,
      hint: 'Провери го приоритетот на математичките оператори: множењето (*) се извршува пред собирањето (+).',
      explanation: 'Операторот * има повисок приоритет од +. Прво се пресметува y * 2 = 6, а потоа 5 + 6 = 11.'
    },
    {
      id: 'prog-out-2',
      topicId: 'programming',
      type: 'output',
      difficulty: 'medium',
      bloom: 'apply',
      similarGroup: 'prog-ops',
      prompt: 'Што ќе испечати следниот Java код со целобројно делење и остаток?',
      code: `int a = 17;\nint b = 5;\nSystem.out.println(a / b + " " + (a % b));`,
      options: ['3 2', '3.4 2', '3 5', '2 3'],
      correctIndex: 0,
      hint: 'Делењето на два int броеви (/) го дава само целиот дел, додека % го враќа остатокот.',
      explanation: '17 / 5 во целобројна аритметика е 3, а остатокот 17 % 5 е 2. Излезот е „3 2“.'
    },
    {
      id: 'prog-fill-1',
      topicId: 'programming',
      type: 'fill',
      difficulty: 'medium',
      bloom: 'create',
      similarGroup: 'prog-types',
      prompt: 'Пополни го типот на податок за да може променливата да чува децимален број (пр. 3.14):',
      code: `______ pi = 3.14;\nSystem.out.println(pi);`,
      placeholder: 'Внеси тип на податок (пр. int, double...)',
      acceptedAnswers: ['double', 'float'],
      hint: 'Во Java за броеви со подвижна запирка стандардно се користи double.',
      explanation: 'Типот double (или float со суфикс f) чува реални броеви со децимален дел.'
    },
    {
      id: 'prog-dbg-1',
      topicId: 'programming',
      type: 'debug',
      difficulty: 'hard',
      bloom: 'analyze',
      similarGroup: 'prog-types',
      prompt: 'Во кој ред од следниот Java код има синтаксна/типска грешка?',
      codeLines: [
        'int poeni = 90;',
        'String ime = "Марија";',
        'int prosek = "9.5";',
        'System.out.println(ime + ": " + poeni);'
      ],
      correctLine: 3,
      hint: 'Провери дали вредноста во секој ред одговара на декларираниот тип на променливата.',
      explanation: 'Во ред 3 променливата prosek е од тип int, а и се доделува текст "9.5" (String). Треба double prosek = 9.5;.'
    },

    /* ==================== 2. АЛГОРИТМИ ==================== */
    {
      id: 'alg-mcq-1',
      topicId: 'algorithms',
      type: 'mcq',
      difficulty: 'easy',
      bloom: 'remember',
      similarGroup: 'alg-def',
      prompt: 'Што претставува алгоритам во информатиката?',
      options: [
        'Конечна и прецизна низа од чекори за решавање на одреден проблем',
        'Физички дел од компјутерот за зачувување податоци',
        'Програмски јазик наменет само за веб-страници',
        'Бесконечен циклус без услов за запирање'
      ],
      correctIndex: 0,
      hint: 'Алгоритамот мора да биде јасен, конечен и да води до резултат.',
      explanation: 'Алгоритам е точно дефинирана, конечна низа од инструкции кои од влезни податоци произведуваат излезен резултат.'
    },
    {
      id: 'alg-tf-1',
      topicId: 'algorithms',
      type: 'tf',
      difficulty: 'easy',
      bloom: 'understand',
      similarGroup: 'alg-def',
      prompt: 'Тврдење: При замена (swap) на вредностите на две променливи a и b, обично се користи помошна (привремена) променлива temp за да не се изгуби првичната вредност.',
      correctBool: true,
      hint: 'Размисли што се случува ако директно напишеш a = b; b = a;.',
      explanation: 'Точно! Ако веднаш напишеме a = b, старата вредност на a се пребришува. Затоа прво ја чуваме во temp = a.'
    },
    {
      id: 'alg-out-1',
      topicId: 'algorithms',
      type: 'output',
      difficulty: 'medium',
      bloom: 'apply',
      similarGroup: 'alg-trace',
      prompt: 'Следи ги чекорите на алгоритмот. Која вредност ќе се испечати на крајот?',
      code: `int a = 4, b = 9;\nint temp = a;\na = b;\nb = temp + 2;\nSystem.out.println(a + "-" + b);`,
      options: ['9-6', '4-11', '9-4', '6-9'],
      correctIndex: 0,
      hint: 'Запиши ја вредноста на temp, a и b по секој ред посебно.',
      explanation: 'temp станува 4, a станува 9, а b станува 4 + 2 = 6. Затоа излезот е „9-6“.'
    },
    {
      id: 'alg-mcq-2',
      topicId: 'algorithms',
      type: 'mcq',
      difficulty: 'hard',
      bloom: 'evaluate',
      similarGroup: 'alg-trace',
      prompt: 'Имаш сортирана низа од 1000 броеви и треба да пронајдеш конкретен број најбрзо можно. Кој алгоритам е најдобар избор?',
      options: [
        'Бинарно пребарување (Binary Search)',
        'Линеарно пребарување од почеток до крај',
        'Случајно избирање на индекси',
        'Повторно сортирање со Bubble Sort'
      ],
      correctIndex: 0,
      hint: 'Бидејќи низата е веќе сортирана, во секој чекор можеш да отфрлиш половина од елементите.',
      explanation: 'Бинарното пребарување работи во O(log n) чекори — за 1000 елементи му требаат најмногу 10 споредби!'
    },

    /* ==================== 3. УСЛОВНИ СТРУКТУРИ ==================== */
    {
      id: 'cond-out-1',
      topicId: 'conditionals',
      type: 'output',
      difficulty: 'easy',
      bloom: 'understand',
      similarGroup: 'cond-if',
      prompt: 'Што ќе испечати следниот код?',
      code: `int poeni = 78;\nif (poeni >= 90) {\n  System.out.println("Одличен");\n} else if (poeni >= 75) {\n  System.out.println("Многу добар");\n} else {\n  System.out.println("Добар");\n}`,
      options: ['Одличен', 'Многу добар', 'Добар', 'Ништо нема да се испечати'],
      correctIndex: 1,
      hint: 'Провери ги условите редоследно од горе надолу.',
      explanation: '78 >= 90 е неточно, но следниот услов 78 >= 75 е точен, па се печати „Многу добар“.'
    },
    {
      id: 'cond-fill-1',
      topicId: 'conditionals',
      type: 'fill',
      difficulty: 'medium',
      bloom: 'create',
      similarGroup: 'cond-logic',
      prompt: 'Дополни го логичкиот оператор „И“ (AND) за условот да биде точен само ако возраста е помеѓу 15 и 18 години:',
      code: `if (vozrast >= 15 ____ vozrast <= 18) {\n  System.out.println("Средношколец");\n}`,
      placeholder: 'Внеси оператор (пр. &&, ||...)',
      acceptedAnswers: ['&&'],
      hint: 'Во Java и C-подобни јазици логичкото „И“ се запишува со два знака амперсанд.',
      explanation: 'Операторот && бара и двата услови да бидат точни истовремено.'
    },
    {
      id: 'cond-dbg-1',
      topicId: 'conditionals',
      type: 'debug',
      difficulty: 'medium',
      bloom: 'analyze',
      similarGroup: 'cond-if',
      prompt: 'Во кој ред се наоѓа грешката при споредба на вредности во условот?',
      codeLines: [
        'int x = 10;',
        'if (x = 10) {',
        '  System.out.println("Еднакво е на 10");',
        '}'
      ],
      correctLine: 2,
      hint: 'Внимавај на разликата помеѓу доделување (=) и споредба за еднаквост (==).',
      explanation: 'Во ред 2 е употребен оператор за доделување (=) наместо оператор за споредба (==). Точно е: if (x == 10).'
    },
    {
      id: 'cond-tf-1',
      topicId: 'conditionals',
      type: 'tf',
      difficulty: 'hard',
      bloom: 'evaluate',
      similarGroup: 'cond-logic',
      prompt: 'Тврдење: Изразот !(true && false) || false има вредност true.',
      correctBool: true,
      hint: 'Прво пресметај во заградата: true && false е false, а негацијата !(false) дава true.',
      explanation: 'Точно! true && false дава false. Негацијата !(false) е true, а true || false секогаш враќа true.'
    },

    /* ==================== 4. ЦИКЛУСИ ==================== */
    {
      id: 'loop-out-1',
      topicId: 'loops',
      type: 'output',
      difficulty: 'easy',
      bloom: 'understand',
      similarGroup: 'loop-for',
      prompt: 'Колку пати ќе се испечати зборот „Код“?',
      code: `for (int i = 1; i <= 4; i++) {\n  System.out.println("Код");\n}`,
      options: ['3 пати', '4 пати', '5 пати', 'Бесконечно'],
      correctIndex: 1,
      hint: 'Преброј ги вредностите на i: 1, 2, 3, 4.',
      explanation: 'Циклусот се извршува за i = 1, 2, 3 и 4 — вкупно 4 пати.'
    },
    {
      id: 'loop-out-2',
      topicId: 'loops',
      type: 'output',
      difficulty: 'medium',
      bloom: 'apply',
      similarGroup: 'loop-for',
      prompt: 'Која ќе биде крајната вредност на променливата zbir?',
      code: `int zbir = 0;\nfor (int i = 1; i <= 4; i++) {\n  zbir += i;\n}\nSystem.out.println(zbir);`,
      options: ['6', '10', '15', '4'],
      correctIndex: 1,
      hint: 'Собери ги сите вредности на i од 1 до 4: 1 + 2 + 3 + 4.',
      explanation: 'zbir ги собира вредностите 0 + 1 + 2 + 3 + 4 = 10.'
    },
    {
      id: 'loop-dbg-1',
      topicId: 'loops',
      type: 'debug',
      difficulty: 'hard',
      bloom: 'analyze',
      similarGroup: 'loop-while',
      prompt: 'Овој while циклус создава бесконечна јамка! Кој ред предизвикува променливата никогаш да не стигне до 0?',
      codeLines: [
        'int n = 5;',
        'while (n > 0) {',
        '  System.out.println(n);',
        '  n++;',
        '}'
      ],
      correctLine: 4,
      hint: 'За n > 0 да стане неточно, дали n треба да се зголемува или намалува?',
      explanation: 'Во ред 4 наместо n-- (намалување), стои n++ (зголемување), па n постојано расте и условот n > 0 секогаш останува точен.'
    },
    {
      id: 'loop-fill-1',
      topicId: 'loops',
      type: 'fill',
      difficulty: 'medium',
      bloom: 'create',
      similarGroup: 'loop-while',
      prompt: 'Дополни го клучниот збор што веднаш го прекинува извршувањето на циклусот кога i == 5:',
      code: `for (int i = 0; i < 10; i++) {\n  if (i == 5) _____;\n}`,
      placeholder: 'Внеси клучен збор (пр. break, continue)',
      acceptedAnswers: ['break'],
      hint: 'Кој збор „крши“ (прекинува) циклус во Java?',
      explanation: 'Наредбата break веднаш го прекинува циклусот, додека continue само ја прескокнува тековната итерација.'
    },

    /* ==================== 5. НИЗИ ==================== */
    {
      id: 'arr-mcq-1',
      topicId: 'arrays',
      type: 'mcq',
      difficulty: 'easy',
      bloom: 'remember',
      similarGroup: 'arr-index',
      prompt: 'Кој индекс го има првиот елемент во низа во Java (и повеќето програмски јазици)?',
      options: ['0', '1', '-1', 'length'],
      correctIndex: 0,
      hint: 'Индексирањето на низите започнува од нула (zero-based indexing).',
      explanation: 'Првиот елемент секогаш се наоѓа на индекс 0 (arr[0]), а последниот на arr.length - 1.'
    },
    {
      id: 'arr-out-1',
      topicId: 'arrays',
      type: 'output',
      difficulty: 'medium',
      bloom: 'apply',
      similarGroup: 'arr-index',
      prompt: 'Што ќе испечати следниот код?',
      code: `int[] broevi = {10, 20, 30, 40};\nSystem.out.println(broevi[1] + broevi[3]);`,
      options: ['40', '50', '60', '70'],
      correctIndex: 2,
      hint: 'broevi[0] е 10, broevi[1] е 20, broevi[2] е 30, broevi[3] е 40.',
      explanation: 'broevi[1] е 20, а broevi[3] е 40. Нивниот збир е 20 + 40 = 60.'
    },
    {
      id: 'arr-dbg-1',
      topicId: 'arrays',
      type: 'debug',
      difficulty: 'hard',
      bloom: 'analyze',
      similarGroup: 'arr-bounds',
      prompt: 'Кој ред ќе предизвика грешка ArrayIndexOutOfBoundsException при извршување?',
      codeLines: [
        'int[] a = {5, 8, 12};',
        'for (int i = 0; i <= a.length; i++) {',
        '  System.out.println(a[i]);',
        '}'
      ],
      correctLine: 2,
      hint: 'Кога должината е 3, валидните индекси се 0, 1 и 2. Дали i <= a.length дозволува i = 3?',
      explanation: 'Во ред 2 условот треба да биде i < a.length, а не <=. При i = 3 се пристапува надвор од границите на низата.'
    },
    {
      id: 'arr-fill-1',
      topicId: 'arrays',
      type: 'fill',
      difficulty: 'easy',
      bloom: 'create',
      similarGroup: 'arr-bounds',
      prompt: 'Пополни го својството со кое се добива бројот на елементи во Java низа:',
      code: `String[] jazici = {"Java", "HTML", "CSS"};\nSystem.out.println(jazici.______);`,
      placeholder: 'Внеси својство (пр. length)',
      acceptedAnswers: ['length'],
      hint: 'На англиски значи „должина“ (без загради за низи во Java).',
      explanation: 'Својството .length го враќа вкупниот број елементи во низата (во овој пример 3).'
    },

    /* ==================== 6. КОМПЈУТЕРСКИ СИСТЕМИ ==================== */
    {
      id: 'sys-mcq-1',
      topicId: 'systems',
      type: 'mcq',
      difficulty: 'easy',
      bloom: 'remember',
      similarGroup: 'sys-hw',
      prompt: 'Која меморија е привремена (volatile) и ги губи податоците кога компјутерот ќе се исклучи?',
      options: ['RAM меморија', 'SSD диск', 'ROM меморија', 'USB флеш меморија'],
      correctIndex: 0,
      hint: 'Оваа меморија ги чува моментално активните програми додека компјутерот работи.',
      explanation: 'RAM (Random Access Memory) е брза работна меморија чија содржина се брише по прекин на напојувањето.'
    },
    {
      id: 'sys-tf-1',
      topicId: 'systems',
      type: 'tf',
      difficulty: 'easy',
      bloom: 'understand',
      similarGroup: 'sys-sw',
      prompt: 'Тврдење: Оперативниот систем (пр. Windows, Linux, macOS) спаѓа во системски софтвер кој управува со хардверот и апликациите.',
      correctBool: true,
      hint: 'Разграничи помеѓу системски софтвер и апликативен софтвер (пр. прелистувач, уредувач на текст).',
      explanation: 'Точно! Оперативниот систем е основен системски софтвер и посредник помеѓу хардверот и корисникот.'
    },
    {
      id: 'sys-mcq-2',
      topicId: 'systems',
      type: 'mcq',
      difficulty: 'medium',
      bloom: 'understand',
      similarGroup: 'sys-hw',
      prompt: 'Која единица во централниот процесор (CPU) ги извршува математичките и логичките операции?',
      options: ['ALU (Аритметичко-логичка единица)', 'GPU (Графичка картичка)', 'HDD (Тврд диск)', 'NIC (Мрежна картичка)'],
      correctIndex: 0,
      hint: 'Кратeнката доаѓа од Arithmetic Logic Unit.',
      explanation: 'ALU (Arithmetic Logic Unit) е дел од CPU задолжен за сите аритметички (+, -, *, /) и логички споредби.'
    },
    {
      id: 'sys-mcq-3',
      topicId: 'systems',
      type: 'mcq',
      difficulty: 'hard',
      bloom: 'evaluate',
      similarGroup: 'sys-sw',
      prompt: 'Зошто кеш меморијата (L1/L2 Cache) на процесорот значително го забрзува компјутерот?',
      options: [
        'Се наоѓа директно до јадрата на CPU и ги чува најчесто користените податоци за брз пристап',
        'Има поголем капацитет од SSD дискот (неколку терабајти)',
        'Ја заменува потребата од оперативен систем',
        'Се користи исклучиво за поврзување на Интернет'
      ],
      correctIndex: 0,
      hint: 'Размисли за хиерархијата на мемории: колку е поблиску до CPU, толку е побрза.',
      explanation: 'Кеш меморијата е многу побрза од RAM и го намалува времето на чекање на процесорот за чести инструкции.'
    },

    /* ==================== 7. БРОЈНИ СИСТЕМИ ==================== */
    {
      id: 'num-mcq-1',
      topicId: 'numsys',
      type: 'mcq',
      difficulty: 'easy',
      bloom: 'apply',
      similarGroup: 'num-bin',
      prompt: 'Која е декадната вредност на бинарниот број 1010₂?',
      options: ['8', '10', '12', '14'],
      correctIndex: 1,
      hint: 'Тежините на битовите од десно кон лево се 1, 2, 4, 8 -> 1·8 + 0·4 + 1·2 + 0·1.',
      explanation: '1010₂ = 1×8 + 0×4 + 1×2 + 0×1 = 8 + 2 = 10₁₀.'
    },
    {
      id: 'num-fill-1',
      topicId: 'numsys',
      type: 'fill',
      difficulty: 'medium',
      bloom: 'create',
      similarGroup: 'num-bin',
      prompt: 'Запиши го декадниот број 13₁₀ во бинарен запис (со 4 бита):',
      code: `13₁₀ = ______₂`,
      placeholder: 'Внеси бинарен број (пр. 1010)',
      acceptedAnswers: ['1101'],
      hint: '13 = 8 + 4 + 0 + 1 (степените на 2 се 8, 4, 2, 1).',
      explanation: '13 = 1×8 + 1×4 + 0×2 + 1×1, што во бинарен запис е 1101₂.'
    },
    {
      id: 'num-mcq-2',
      topicId: 'numsys',
      type: 'mcq',
      difficulty: 'medium',
      bloom: 'understand',
      similarGroup: 'num-hex',
      prompt: 'Која декадна вредност ја претставува цифрата F во хексадецималниот броен систем (основа 16)?',
      options: ['10', '14', '15', '16'],
      correctIndex: 2,
      hint: 'Цифрите после 9 одат по ред: A=10, B=11, C=12, D=13, E=14, F=?.',
      explanation: 'Во хексадецималниот систем цифрите се 0–9 и A–F, каде F има вредност 15.'
    },
    {
      id: 'num-tf-1',
      topicId: 'numsys',
      type: 'tf',
      difficulty: 'hard',
      bloom: 'evaluate',
      similarGroup: 'num-hex',
      prompt: 'Тврдење: Хексадецималниот број 1A₁₆ е еднаков на декадниот број 26₁₀.',
      correctBool: true,
      hint: 'Пресметај: 1 × 16¹ + A(10) × 16⁰.',
      explanation: 'Точно! 1A₁₆ = 1×16 + 10×1 = 16 + 10 = 26₁₀.'
    },

    /* ==================== 8. КОМПЈУТЕРСКИ МРЕЖИ ==================== */
    {
      id: 'net-mcq-1',
      topicId: 'networks',
      type: 'mcq',
      difficulty: 'easy',
      bloom: 'remember',
      similarGroup: 'net-proto',
      prompt: 'Кој протокол обезбедува шифрирана (безбедна) комуникација помеѓу веб-прелистувачот и серверот?',
      options: ['HTTPS', 'HTTP', 'FTP', 'Telnet'],
      correctIndex: 0,
      hint: 'Буквата „S“ на крајот означува Secure (TLS/SSL енкрипција).',
      explanation: 'HTTPS користи TLS енкрипција за заштита на податоците (лозинки, формулари) при пренос низ Интернет.'
    },
    {
      id: 'net-mcq-2',
      topicId: 'networks',
      type: 'mcq',
      difficulty: 'medium',
      bloom: 'understand',
      similarGroup: 'net-dns',
      prompt: 'Која е главната улога на DNS (Domain Name System)?',
      options: [
        'Преведува читливи домен-имиња (пр. codequest.mk) во IP адреси',
        'Ја мери брзината на графичката картичка',
        'Ги компресира сликите во JPEG формат',
        'Зачувува SQL табели во RAM меморија'
      ],
      correctIndex: 0,
      hint: 'Замисли го DNS како телефонски именик на Интернетот.',
      explanation: 'DNS ги преведува домен-имињата што ги паметат луѓето во нумерички IP адреси потребни за рутирање.'
    },
    {
      id: 'net-tf-1',
      topicId: 'networks',
      type: 'tf',
      difficulty: 'medium',
      bloom: 'analyze',
      similarGroup: 'net-ip',
      prompt: 'Тврдење: 192.168.300.5 е валидна IPv4 адреса.',
      correctBool: false,
      hint: 'Секој од четирите октети во IPv4 адреса мора да биде во опсег од 0 до 255.',
      explanation: 'Неточно! Третата бројка (300) е поголема од максимумот 255 за еден бајт (8 бита), па адресата не е валидна.'
    },
    {
      id: 'net-fill-1',
      topicId: 'networks',
      type: 'fill',
      difficulty: 'hard',
      bloom: 'create',
      similarGroup: 'net-proto',
      prompt: 'Кој е стандардниот TCP порт за безбеден HTTPS веб-сообраќај?',
      code: `HTTP порт: 80\nHTTPS порт: ____`,
      placeholder: 'Внеси број на порт (пр. 443)',
      acceptedAnswers: ['443'],
      hint: 'HTTP користи порт 80, а безбедниот HTTPS користи трицифрен порт што почнува на 4.',
      explanation: 'Стандардниот порт за HTTPS е 443, додека за нешифриран HTTP е 80.'
    },

    /* ==================== 9. БАЗИ НА ПОДАТОЦИ ==================== */
    {
      id: 'db-mcq-1',
      topicId: 'databases',
      type: 'mcq',
      difficulty: 'easy',
      bloom: 'remember',
      similarGroup: 'db-keys',
      prompt: 'Што претставува Примарен клуч (Primary Key) во релациона табела?',
      options: [
        'Колона (или комбинација) што уникатно го идентификува секој ред и не смее да биде NULL',
        'Лозинка за најава на серверот',
        'Колона која мора да содржи дупликати',
        'Име на надворешна веб-страница'
      ],
      correctIndex: 0,
      hint: 'Пр. ucenik_id каде секој ученик има свој единствен број.',
      explanation: 'Примарниот клуч (Primary Key) гарантира уникатност на секој запис во табелата и не дозволува празни (NULL) вредности.'
    },
    {
      id: 'db-fill-1',
      topicId: 'databases',
      type: 'fill',
      difficulty: 'medium',
      bloom: 'create',
      similarGroup: 'db-sql',
      prompt: 'Дополни ја SQL наредбата за да ги вратиш имињата на учениците со оценка 10:',
      code: `______ ime FROM ucenici WHERE ocenka = 10;`,
      placeholder: 'Внеси SQL клучен збор (пр. SELECT)',
      acceptedAnswers: ['select'],
      hint: 'Кој SQL глагол се користи за читање/избирање податоци од табела?',
      explanation: 'SELECT ги избира бараните колони од табелата наведена по FROM, филтрирани според условот во WHERE.'
    },
    {
      id: 'db-dbg-1',
      topicId: 'databases',
      type: 'debug',
      difficulty: 'hard',
      bloom: 'analyze',
      similarGroup: 'db-sql',
      prompt: 'Во кој ред од следниот SQL прашалник има синтаксна грешка?',
      codeLines: [
        'SELECT ime, poeni',
        'FROM ucenici',
        'WERE poeni >= 500',
        'ORDER BY poeni DESC;'
      ],
      correctLine: 3,
      hint: 'Провери го спелувањето на SQL клучните зборови во секој ред.',
      explanation: 'Во ред 3 е напишано „WERE“ наместо точниот SQL клучен збор „WHERE“.'
    },
    {
      id: 'db-tf-1',
      topicId: 'databases',
      type: 'tf',
      difficulty: 'medium',
      bloom: 'understand',
      similarGroup: 'db-keys',
      prompt: 'Тврдење: Надворешниот клуч (Foreign Key) служи за поврзување на податоци помеѓу две различни табели во базата.',
      correctBool: true,
      hint: 'Пр. колоната klas_id во табелата ucenici покажува кон id во табелата klasovi.',
      explanation: 'Точно! Foreign Key воспоставува релација меѓу табели и го чува референцијалниот интегритет.'
    }
  ];
})(window);
