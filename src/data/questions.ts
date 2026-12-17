import { NsmqQuestion } from '../types/nsmq';

export const NSMQ_QUESTIONS: NsmqQuestion[] = [
  // =========================================================================
  // ROUND 1: FUNDAMENTALS (PHYSICS, CHEMISTRY, BIOLOGY, MATHEMATICS)
  // =========================================================================
  {
    id: 'r1-phy-2024-01',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 1: Fundamentals',
    subject: 'Physics',
    topic: 'Projectile Motion',
    difficulty: 'Championship',
    prompt:
      'A projectile is launched from level ground with an initial speed of $40\\text{ m s}^{-1}$ at an angle of $30^\\circ$ above the horizontal. Taking $g = 10\\text{ m s}^{-2}$, calculate the maximum height attained by the projectile.',
    options: ['$10\\text{ m}$', '$20\\text{ m}$', '$40\\text{ m}$', '$80\\text{ m}$'],
    officialAnswer: '20 m',
    acceptedAliases: ['20', '20m', '20 m', '20 meters', '20 metres'],
    formulaHint: '$H = \\frac{u^2 \\sin^2\\theta}{2g}$',
    explanation:
      'Using $H = \\frac{u^2 \\sin^2\\theta}{2g}$: $u = 40\\text{ m s}^{-1}$ and $\\sin 30^\\circ = 0.5$. Thus $H = \\frac{40^2 \\times (0.5)^2}{2 \\times 10} = \\frac{1600 \\times 0.25}{20} = \\frac{400}{20} = 20\\text{ m}$.',
  },
  {
    id: 'r1-phy-2023-02',
    year: 2023,
    stage: 'Semi-Finals',
    contestFixture: 'PRESEC Legon vs. Opoku Ware School vs. Pope John SHS',
    round: 'Round 1: Fundamentals',
    subject: 'Physics',
    topic: 'Current Electricity',
    difficulty: 'Competition',
    prompt:
      'Three identical resistors, each of resistance $12\\,\\Omega$, are connected in parallel across a $6.0\\text{ V}$ battery of negligible internal resistance. Find the total current drawn from the battery.',
    options: ['$0.5\\text{ A}$', '$1.5\\text{ A}$', '$2.0\\text{ A}$', '$4.0\\text{ A}$'],
    officialAnswer: '1.5 A',
    acceptedAliases: ['1.5', '1.5a', '1.5 a', '3/2'],
    formulaHint: '$R_{\\text{eq}} = \\frac{R}{n}$ for $n$ identical resistors in parallel.',
    explanation:
      'For three $12\\,\\Omega$ resistors in parallel, $R_{\\text{eq}} = \\frac{12}{3} = 4\\,\\Omega$. By Ohm’s law, $I = \\frac{V}{R_{\\text{eq}}} = \\frac{6.0}{4} = 1.5\\text{ A}$.',
  },
  {
    id: 'r1-phy-2022-03',
    year: 2022,
    stage: 'Quarter-Finals',
    contestFixture: 'Prempeh College vs. Wesley Girls’ High vs. Mawuli School',
    round: 'Round 1: Fundamentals',
    subject: 'Physics',
    topic: 'Nuclear Physics',
    difficulty: 'Foundation',
    prompt:
      'A radioactive sample has a half-life of $4.0\\text{ days}$ and an initial activity of $320\\text{ Bq}$. What is its activity after $16\\text{ days}$?',
    options: ['$10\\text{ Bq}$', '$20\\text{ Bq}$', '$40\\text{ Bq}$', '$80\\text{ Bq}$'],
    officialAnswer: '20 Bq',
    acceptedAliases: ['20', '20bq', '20 bq'],
    formulaHint: '$A = A_0 \\left(\\frac{1}{2}\\right)^n$, where $n = \\frac{t}{t_{1/2}}$.',
    explanation:
      'Number of half-lives $n = \\frac{16}{4} = 4$. Remaining activity $A = 320 \\times \\left(\\frac{1}{2}\\right)^4 = \\frac{320}{16} = 20\\text{ Bq}$.',
  },
  {
    id: 'r1-chem-2024-01',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 1: Fundamentals',
    subject: 'Chemistry',
    topic: 'Volumetric Analysis',
    difficulty: 'Championship',
    prompt:
      '$25.0\\text{ cm}^3$ of $0.20\\text{ mol dm}^{-3}$ $\\text{NaOH}$ solution is completely neutralized by $20.0\\text{ cm}^3$ of dilute $\\text{H}_2\\text{SO}_4$. Calculate the molar concentration of the $\\text{H}_2\\text{SO}_4$ solution.',
    options: [
      '$0.125\\text{ mol dm}^{-3}$',
      '$0.250\\text{ mol dm}^{-3}$',
      '$0.500\\text{ mol dm}^{-3}$',
      '$0.0625\\text{ mol dm}^{-3}$',
    ],
    officialAnswer: '0.125 mol dm^-3',
    acceptedAliases: ['0.125', '0.125 m', '0.125 mol/dm3', '0.125 mol dm-3', '1/8'],
    formulaHint: '$2\\text{NaOH} + \\text{H}_2\\text{SO}_4 \\to \\text{Na}_2\\text{SO}_4 + 2\\text{H}_2\\text{O}$',
    explanation:
      'From the stoichiometry, $\\frac{n_{\\text{acid}}}{n_{\\text{base}}} = \\frac{1}{2}$. Thus $\\frac{C_a \\times 20.0}{0.20 \\times 25.0} = \\frac{1}{2} \\implies C_a = \\frac{5.0}{40.0} = 0.125\\text{ mol dm}^{-3}$.',
  },
  {
    id: 'r1-chem-2023-02',
    year: 2023,
    stage: 'Quarter-Finals',
    contestFixture: 'Achimota School vs. St. Peter’s SHS vs. Tamale SHS',
    round: 'Round 1: Fundamentals',
    subject: 'Chemistry',
    topic: 'Atomic Structure & Quantum Numbers',
    difficulty: 'Competition',
    prompt:
      'What is the maximum number of electrons that can occupy a subshell with azimuthal quantum number $l = 3$?',
    options: ['$6$', '$10$', '$14$', '$18$'],
    officialAnswer: '14',
    acceptedAliases: ['14', 'fourteen'],
    formulaHint: 'Maximum electrons in a subshell $= 2(2l + 1)$.',
    explanation:
      'The quantum number $l = 3$ corresponds to an $f$-subshell, which contains $2l + 1 = 7$ orbitals. With 2 electrons per orbital, maximum occupancy is $2 \\times 7 = 14$.',
  },
  {
    id: 'r1-chem-2021-03',
    year: 2021,
    stage: 'Semi-Finals',
    contestFixture: 'Prempeh College vs. PRESEC Legon vs. Ketasco',
    round: 'Round 1: Fundamentals',
    subject: 'Chemistry',
    topic: 'Chemical Bonding & VSEPR',
    difficulty: 'Competition',
    prompt:
      'Determine the hybridization of the central sulfur atom and the molecular geometry of sulfur hexafluoride ($\\text{SF}_6$).',
    options: [
      '$sp^3d^2$, Octahedral',
      '$sp^3d$, Trigonal bipyramidal',
      '$sp^3$, Tetrahedral',
      '$sp^3d^2$, Square planar',
    ],
    officialAnswer: 'sp3d2, Octahedral',
    acceptedAliases: ['sp3d2 octahedral', 'octahedral', 'sp3d2, octahedral'],
    formulaHint: 'Count bonding pairs + lone pairs around sulfur (valence $e^- = 6$).',
    explanation:
      'Sulfur uses all 6 valence electrons to form 6 single bonds with fluorine and has 0 lone pairs. Six electron domains yield $sp^3d^2$ hybridization and an octahedral geometry.',
  },
  {
    id: 'r1-bio-2024-01',
    year: 2024,
    stage: 'Semi-Finals',
    contestFixture: 'PRESEC Legon vs. Mfantsipim School vs. Osei Tutu SHS',
    round: 'Round 1: Fundamentals',
    subject: 'Biology',
    topic: 'Population Genetics',
    difficulty: 'Championship',
    prompt:
      'In a population in Hardy-Weinberg equilibrium, $9\\%$ of individuals express a homozygous recessive trait. What percentage of the population are heterozygous carriers?',
    options: ['$21\\%$', '$42\\%$', '$49\\%$', '$30\\%$'],
    officialAnswer: '42%',
    acceptedAliases: ['42', '42%', '0.42'],
    formulaHint: '$q^2 = 0.09$, $p + q = 1$, heterozygotes $= 2pq$.',
    explanation:
      'Given $q^2 = 0.09$, we find $q = 0.3$ and $p = 1 - 0.3 = 0.7$. Heterozygote frequency is $2pq = 2(0.7)(0.3) = 0.42$, or $42\\%$.',
  },
  {
    id: 'r1-bio-2023-02',
    year: 2023,
    stage: 'One-Eighth',
    contestFixture: 'Aburi Girls’ SHS vs. Adisadel College vs. Ghana National College',
    round: 'Round 1: Fundamentals',
    subject: 'Biology',
    topic: 'Cellular Respiration',
    difficulty: 'Competition',
    prompt:
      'Which enzyme of the citric acid (Krebs) cycle is embedded directly in the inner mitochondrial membrane rather than dissolved in the mitochondrial matrix?',
    options: [
      'Succinate dehydrogenase',
      'Citrate synthase',
      'Isocitrate dehydrogenase',
      'Malate dehydrogenase',
    ],
    officialAnswer: 'Succinate dehydrogenase',
    acceptedAliases: ['succinate dehydrogenase', 'complex ii'],
    formulaHint: 'It also functions directly as Complex II of the electron transport chain.',
    explanation:
      'Succinate dehydrogenase is the only Krebs cycle enzyme bound to the inner mitochondrial membrane, where it directly feeds electrons via $\\text{FADH}_2$ into Complex II of the respiratory chain.',
  },
  {
    id: 'r1-bio-2022-03',
    year: 2022,
    stage: 'Grand Finale',
    contestFixture: 'PRESEC Legon vs. Prempeh College vs. Adisadel College',
    round: 'Round 1: Fundamentals',
    subject: 'Biology',
    topic: 'Plant Physiology',
    difficulty: 'Competition',
    prompt:
      'During photosynthesis, what is the immediate fate of the oxygen atoms contained in carbon dioxide ($\\text{CO}_2$) absorbed by a leaf?',
    options: [
      'Incorporated into glucose and water formed in the Calvin cycle',
      'Released directly as molecular $\\text{O}_2$ gas',
      'Converted solely into ATP in the stroma',
      'Stored as hydrogen peroxide inside peroxisomes',
    ],
    officialAnswer: 'Incorporated into glucose and water formed in the Calvin cycle',
    acceptedAliases: ['glucose and water', 'carbohydrates and water', 'glucose'],
    formulaHint: 'Remember Van Niel’s isotope experiment with $^{18}\\text{O}$.',
    explanation:
      'Evolved $\\text{O}_2$ gas comes exclusively from the photolysis of $\\text{H}_2\\text{O}$. The oxygen in $\\text{CO}_2$ is fixed in the Calvin cycle into triose phosphate (glucose) and metabolic water.',
  },
  {
    id: 'r1-math-2024-01',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 1: Fundamentals',
    subject: 'Mathematics',
    topic: 'Quadratic Roots & Vieta’s Formulas',
    difficulty: 'Championship',
    prompt:
      'If $\\alpha$ and $\\beta$ are the roots of the quadratic equation $2x^2 - 6x + 5 = 0$, evaluate $\\alpha^2 + \\beta^2$.',
    options: ['$4$', '$9$', '$14$', '$-1$'],
    officialAnswer: '4',
    acceptedAliases: ['4', 'four'],
    formulaHint: '$\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta$.',
    explanation:
      'From $2x^2 - 6x + 5 = 0$, sum of roots $\\alpha + \\beta = \\frac{6}{2} = 3$ and product $\\alpha\\beta = \\frac{5}{2}$. Hence $\\alpha^2 + \\beta^2 = 3^2 - 2\\left(\\frac{5}{2}\\right) = 9 - 5 = 4$.',
  },
  {
    id: 'r1-math-2023-02',
    year: 2023,
    stage: 'Quarter-Finals',
    contestFixture: 'Opoku Ware School vs. Wesley Girls’ High vs. Accra Academy',
    round: 'Round 1: Fundamentals',
    subject: 'Mathematics',
    topic: 'Definite Integrals',
    difficulty: 'Competition',
    prompt:
      'Evaluate the definite integral $\\int_{-2}^{2} \\left(x^5 - 3x^3 + 4x + 3\\right)\\,dx$.',
    options: ['$0$', '$6$', '$12$', '$24$'],
    officialAnswer: '12',
    acceptedAliases: ['12', 'twelve'],
    formulaHint: 'Separate odd powers of $x$ from the constant term on symmetric interval $[-a, a]$.',
    explanation:
      'Because $x^5$, $-3x^3$, and $4x$ are odd functions, their integrals over $[-2, 2]$ vanish ($0$). Only the even constant $3$ remains: $\\int_{-2}^{2} 3\\,dx = 3(2 - (-2)) = 12$.',
  },
  {
    id: 'r1-math-2021-03',
    year: 2021,
    stage: 'Semi-Finals',
    contestFixture: 'Prempeh College vs. PRESEC Legon vs. Ketasco',
    round: 'Round 1: Fundamentals',
    subject: 'Mathematics',
    topic: 'Matrices & Determinants',
    difficulty: 'Competition',
    prompt:
      'Let $A$ be a $3 \\times 3$ square matrix such that $\\det(A) = 5$. Find the value of $\\det(2A)$.',
    options: ['$10$', '$20$', '$40$', '$80$'],
    officialAnswer: '40',
    acceptedAliases: ['40', 'forty'],
    formulaHint: 'For an $n \\times n$ matrix $A$, $\\det(kA) = k^n \\det(A)$.',
    explanation:
      'Scaling every row of a $3 \\times 3$ matrix by $2$ multiplies the determinant by $2^3 = 8$. Therefore $\\det(2A) = 2^3 \\times 5 = 40$.',
  },

  // =========================================================================
  // ROUND 2: SPEED RACE (RAPID CALCULATION & THEORY)
  // =========================================================================
  {
    id: 'r2-phy-2024-01',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 2: Speed Race',
    subject: 'Physics',
    topic: 'Electrostatics & Capacitance',
    difficulty: 'Championship',
    prompt:
      'A $4.0\\,\\mu\\text{F}$ capacitor is charged to a potential difference of $50\\text{ V}$. Calculate the electrostatic energy stored in the capacitor in millijoules ($\\text{mJ}$).',
    options: ['$2.5\\text{ mJ}$', '$5.0\\text{ mJ}$', '$10.0\\text{ mJ}$', '$100\\text{ mJ}$'],
    officialAnswer: '5 mJ',
    acceptedAliases: ['5', '5.0', '5 mj', '5.0 mj', '0.005 j'],
    formulaHint: '$E = \\frac{1}{2}CV^2$',
    explanation:
      '$E = \\frac{1}{2} \\times 4.0\\times 10^{-6} \\times 50^2 = 2.0\\times 10^{-6} \\times 2500 = 5.0\\times 10^{-3}\\text{ J} = 5.0\\text{ mJ}$.',
  },
  {
    id: 'r2-phy-2023-02',
    year: 2023,
    stage: 'Grand Finale',
    contestFixture: 'PRESEC Legon vs. Opoku Ware School vs. Achimota School',
    round: 'Round 2: Speed Race',
    subject: 'Physics',
    topic: 'Waves & Acoustics',
    difficulty: 'Competition',
    prompt:
      'A stretched string vibrates in its fundamental mode at $120\\text{ Hz}$. What will be its new fundamental frequency if its tension is quadrupled while length and linear mass density remain unchanged?',
    options: ['$60\\text{ Hz}$', '$240\\text{ Hz}$', '$360\\text{ Hz}$', '$480\\text{ Hz}$'],
    officialAnswer: '240 Hz',
    acceptedAliases: ['240', '240 hz', '240hz'],
    formulaHint: '$f_1 \\propto \\sqrt{T}$',
    explanation:
      'Since $f_1 = \\frac{1}{2L}\\sqrt{T/\\mu}$, multiplying tension $T$ by $4$ multiplies frequency by $\\sqrt{4} = 2$. Hence $f_{\\text{new}} = 2 \\times 120 = 240\\text{ Hz}$.',
  },
  {
    id: 'r2-phy-2020-03',
    year: 2020,
    stage: 'Semi-Finals',
    contestFixture: 'PRESEC Legon vs. Kumasi Academy vs. Aburi Girls’ SHS',
    round: 'Round 2: Speed Race',
    subject: 'Physics',
    topic: 'Optics',
    difficulty: 'Competition',
    prompt:
      'An object is placed $30\\text{ cm}$ in front of a converging lens of focal length $10\\text{ cm}$. Find the image distance from the lens.',
    options: ['$7.5\\text{ cm}$', '$15\\text{ cm}$', '$20\\text{ cm}$', '$30\\text{ cm}$'],
    officialAnswer: '15 cm',
    acceptedAliases: ['15', '15 cm', '15cm'],
    formulaHint: '$\\frac{1}{v} = \\frac{1}{f} - \\frac{1}{u}$',
    explanation:
      '$\\frac{1}{v} = \\frac{1}{10} - \\frac{1}{30} = \\frac{3 - 1}{30} = \\frac{2}{30} = \\frac{1}{15}$, so $v = 15\\text{ cm}$ (real, inverted).',
  },
  {
    id: 'r2-chem-2024-01',
    year: 2024,
    stage: 'Quarter-Finals',
    contestFixture: 'St. Peter’s SHS vs. Wesley Girls’ High vs. Mawuli School',
    round: 'Round 2: Speed Race',
    subject: 'Chemistry',
    topic: 'Organic Chemistry',
    difficulty: 'Competition',
    prompt:
      'Calculate the degree of unsaturation (index of hydrogen deficiency) for a compound with molecular formula $\\text{C}_6\\text{H}_5\\text{NO}_2$.',
    options: ['$3$', '$4$', '$5$', '$6$'],
    officialAnswer: '5',
    acceptedAliases: ['5', 'five'],
    formulaHint: '$\\text{DoU} = C + 1 - \\frac{H + X - N}{2}$',
    explanation:
      'Using $\\text{DoU} = 6 + 1 - \\frac{5 + 0 - 1}{2} = 7 - 2 = 5$ (4 for the benzene ring + 1 for the $\\text{N}=\\text{O}$ bond in nitrobenzene).',
  },
  {
    id: 'r2-chem-2023-02',
    year: 2023,
    stage: 'Grand Finale',
    contestFixture: 'PRESEC Legon vs. Opoku Ware School vs. Achimota School',
    round: 'Round 2: Speed Race',
    subject: 'Chemistry',
    topic: 'Acids, Bases & pH',
    difficulty: 'Foundation',
    prompt:
      'What is the $\\text{pH}$ of a $0.005\\text{ mol dm}^{-3}$ aqueous solution of barium hydroxide, $\\text{Ba(OH)}_2$, at $25^\\circ\\text{C}$?',
    options: ['$2.0$', '$11.7$', '$12.0$', '$12.3$'],
    officialAnswer: '12.0',
    acceptedAliases: ['12', '12.0'],
    formulaHint: 'Each $\\text{Ba(OH)}_2$ yields $2\\,\\text{OH}^-$ ions.',
    explanation:
      '$[\\text{OH}^-] = 2 \\times 0.005 = 0.01 = 10^{-2}\\text{ mol dm}^{-3}$. Thus $\\text{pOH} = 2$, and $\\text{pH} = 14 - 2 = 12.0$.',
  },
  {
    id: 'r2-chem-2019-03',
    year: 2019,
    stage: 'Grand Finale',
    contestFixture: 'St. Augustine’s College vs. PRESEC Legon vs. St. Peter’s SHS',
    round: 'Round 2: Speed Race',
    subject: 'Chemistry',
    topic: 'Ideal Gas Law',
    difficulty: 'Competition',
    prompt:
      'At constant temperature, a gas occupies $600\\text{ cm}^3$ at a pressure of $100\\text{ kPa}$. What volume does it occupy when compressed to $250\\text{ kPa}$?',
    options: ['$150\\text{ cm}^3$', '$240\\text{ cm}^3$', '$300\\text{ cm}^3$', '$1500\\text{ cm}^3$'],
    officialAnswer: '240 cm3',
    acceptedAliases: ['240', '240 cm3', '240 cm^3'],
    formulaHint: '$P_1 V_1 = P_2 V_2$',
    explanation:
      'By Boyle’s law, $V_2 = \\frac{P_1 V_1}{P_2} = \\frac{100 \\times 600}{250} = 240\\text{ cm}^3$.',
  },
  {
    id: 'r2-bio-2024-01',
    year: 2024,
    stage: 'Semi-Finals',
    contestFixture: 'St. Augustine’s College vs. Prempeh College vs. Pope John SHS',
    round: 'Round 2: Speed Race',
    subject: 'Biology',
    topic: 'Molecular Genetics',
    difficulty: 'Competition',
    prompt:
      'A double-stranded DNA molecule contains $22\\%$ adenine bases. What percentage of the bases in this DNA molecule are guanine?',
    options: ['$22\\%$', '$28\\%$', '$44\\%$', '$56\\%$'],
    officialAnswer: '28%',
    acceptedAliases: ['28', '28%'],
    formulaHint: 'Chargaff’s rule: $A = T$ and $G = C$, with $A + T + G + C = 100\\%$.',
    explanation:
      'Since $A = T = 22\\%$, $A + T = 44\\%$. That leaves $56\\%$ for $G + C$, so $G = \\frac{56\\%}{2} = 28\\%$.',
  },
  {
    id: 'r2-bio-2022-02',
    year: 2022,
    stage: 'Quarter-Finals',
    contestFixture: 'Adisadel College vs. Keta SHTS vs. Accra Academy',
    round: 'Round 2: Speed Race',
    subject: 'Biology',
    topic: 'Mammalian Physiology',
    difficulty: 'Foundation',
    prompt:
      'Calculate the cardiac output in $\\text{L min}^{-1}$ of an athlete whose heart rate is $75\\text{ beats min}^{-1}$ and stroke volume is $80\\text{ mL}$.',
    options: ['$4.5\\text{ L min}^{-1}$', '$6.0\\text{ L min}^{-1}$', '$7.5\\text{ L min}^{-1}$', '$60\\text{ L min}^{-1}$'],
    officialAnswer: '6.0 L/min',
    acceptedAliases: ['6', '6.0', '6 l/min', '6.0 l/min', '6000 ml/min'],
    formulaHint: '$\\text{CO} = \\text{HR} \\times \\text{SV}$',
    explanation:
      '$\\text{CO} = 75 \\times 80\\text{ mL min}^{-1} = 6000\\text{ mL min}^{-1} = 6.0\\text{ L min}^{-1}$.',
  },
  {
    id: 'r2-math-2024-01',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 2: Speed Race',
    subject: 'Mathematics',
    topic: 'Trigonometry',
    difficulty: 'Championship',
    prompt:
      'Find the maximum value of the trigonometric expression $f(\\theta) = 5\\cos\\theta + 12\\sin\\theta - 3$.',
    options: ['$10$', '$13$', '$14$', '$17$'],
    officialAnswer: '10',
    acceptedAliases: ['10', 'ten'],
    formulaHint: '$\\max(a\\cos\\theta + b\\sin\\theta) = \\sqrt{a^2 + b^2}$',
    explanation:
      'The maximum of $5\\cos\\theta + 12\\sin\\theta$ is $\\sqrt{5^2 + 12^2} = \\sqrt{169} = 13$. Subtracting $3$ gives $13 - 3 = 10$.',
  },
  {
    id: 'r2-math-2023-02',
    year: 2023,
    stage: 'Semi-Finals',
    contestFixture: 'PRESEC Legon vs. Opoku Ware School vs. Pope John SHS',
    round: 'Round 2: Speed Race',
    subject: 'Mathematics',
    topic: 'Sequences & Series',
    difficulty: 'Competition',
    prompt:
      'Find the sum to infinity of the geometric progression $18, 12, 8, \\frac{16}{3}, \\dots$',
    options: ['$36$', '$48$', '$54$', '$72$'],
    officialAnswer: '54',
    acceptedAliases: ['54', 'fifty-four'],
    formulaHint: '$S_\\infty = \\frac{a}{1 - r}$',
    explanation:
      'First term $a = 18$ and common ratio $r = \\frac{12}{18} = \\frac{2}{3}$. Thus $S_\\infty = \\frac{18}{1 - 2/3} = \\frac{18}{1/3} = 54$.',
  },
  {
    id: 'r2-math-2021-03',
    year: 2021,
    stage: 'One-Eighth',
    contestFixture: 'St. Thomas Aquinas vs. Holy Child School vs. Sunyani SHS',
    round: 'Round 2: Speed Race',
    subject: 'Mathematics',
    topic: 'Binomial Expansion',
    difficulty: 'Competition',
    prompt:
      'Find the term independent of $x$ in the expansion of $\\left(x^2 + \\frac{2}{x}\\right)^6$.',
    options: ['$60$', '$120$', '$240$', '$480$'],
    officialAnswer: '240',
    acceptedAliases: ['240'],
    formulaHint: 'General term $T_{r+1} = \\binom{6}{r}(x^2)^{6-r}(2x^{-1})^r$.',
    explanation:
      'The power of $x$ is $2(6 - r) - r = 12 - 3r$. Setting $12 - 3r = 0$ gives $r = 4$. The constant term is $\\binom{6}{4} \\cdot 2^4 = 15 \\times 16 = 240$.',
  },

  // =========================================================================
  // ROUND 3: PROBLEM OF THE DAY (10-POINT ANALYTICAL PROBLEMS)
  // =========================================================================
  {
    id: 'r3-phy-2024-01',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 3: Problem of the Day',
    subject: 'Physics',
    topic: 'Work, Energy & Inclined Planes',
    difficulty: 'Championship',
    prompt:
      'A block of mass $4.0\\text{ kg}$ slides from rest down a rough plane inclined at $30^\\circ$ to the horizontal through a distance of $5.0\\text{ m}$ along the plane. The coefficient of kinetic friction between the block and the plane is $\\mu_k = 0.25$. Taking $g = 10\\text{ m s}^{-2}$ and $\\sqrt{3} \\approx 1.732$: (a) Find the normal reaction force; (b) Calculate the work done against friction; (c) Determine the speed of the block at the bottom of the $5.0\\text{ m}$ incline.',
    officialAnswer: 'N = 34.64 N; W_f = 43.3 J; v = 5.33 m/s',
    acceptedAliases: ['5.33 m/s', '5.3 m/s', '34.64 N'],
    formulaHint: '$\\Delta KE = mgh - f_k d$, where $h = d\\sin 30^\\circ$ and $f_k = \\mu_k mg\\cos 30^\\circ$.',
    rubricSteps: [
      {
        label: 'Normal reaction force $N = mg\\cos 30^\\circ$',
        marks: 2,
        solutionDetail: '$N = 4.0 \\times 10 \\times \\frac{\\sqrt{3}}{2} = 20\\sqrt{3} \\approx 34.64\\text{ N}$.',
      },
      {
        label: 'Kinetic friction force $f_k = \\mu_k N$',
        marks: 2,
        solutionDetail: '$f_k = 0.25 \\times 34.64 = 8.66\\text{ N}$.',
      },
      {
        label: 'Work done against friction $W_f = f_k d$',
        marks: 2,
        solutionDetail: '$W_f = 8.66 \\times 5.0 = 43.30\\text{ J}$.',
      },
      {
        label: 'Net kinetic energy & final speed $v$',
        marks: 4,
        solutionDetail:
          'Gravitational PE lost $= m g (d\\sin 30^\\circ) = 40 \\times 2.5 = 100\\text{ J}$. Thus $\\frac{1}{2}mv^2 = 100 - 43.30 = 56.70\\text{ J} \\implies v = \\sqrt{\\frac{2 \\times 56.70}{4.0}} = \\sqrt{28.35} \\approx 5.32\\text{ m s}^{-1}$.',
      },
    ],
    explanation:
      'Total mechanical energy lost by gravity ($100\\text{ J}$) minus work dissipated by friction ($43.3\\text{ J}$) leaves $56.7\\text{ J}$ of kinetic energy, yielding $v \\approx 5.32\\text{ m s}^{-1}$.',
  },
  {
    id: 'r3-chem-2023-01',
    year: 2023,
    stage: 'Grand Finale',
    contestFixture: 'PRESEC Legon vs. Opoku Ware School vs. Achimota School',
    round: 'Round 3: Problem of the Day',
    subject: 'Chemistry',
    topic: 'Buffer Solutions & Weak Acid Equilibrium',
    difficulty: 'Championship',
    prompt:
      'An aqueous buffer is prepared by mixing $400\\text{ cm}^3$ of $0.25\\text{ mol dm}^{-3}$ ethanoic acid ($\\text{CH}_3\\text{COOH}$, $K_a = 1.8 \\times 10^{-5}\\text{ mol dm}^{-3}$) with $600\\text{ cm}^3$ of $0.10\\text{ mol dm}^{-3}$ sodium ethanoate ($\\text{CH}_3\\text{COONa}$). Given $\\log_{10}(1.8) = 0.255$ and $\\log_{10}(0.6) = -0.222$: (a) Find the moles of acid and conjugate base; (b) Calculate $\\text{p}K_a$; (c) Determine the $\\text{pH}$ of the buffer.',
    officialAnswer: 'pH = 4.52',
    acceptedAliases: ['4.52', '4.5', '4.523'],
    formulaHint: '$\\text{pH} = \\text{p}K_a + \\log_{10}\\left(\\frac{n_{\\text{salt}}}{n_{\\text{acid}}}\\right)$',
    rubricSteps: [
      {
        label: 'Moles of ethanoic acid ($n_{\\text{acid}}$)',
        marks: 2,
        solutionDetail: '$n_{\\text{acid}} = 0.25 \\times 0.400 = 0.100\\text{ mol}$.',
      },
      {
        label: 'Moles of ethanoate ion ($n_{\\text{salt}}$)',
        marks: 2,
        solutionDetail: '$n_{\\text{salt}} = 0.10 \\times 0.600 = 0.060\\text{ mol}$.',
      },
      {
        label: 'Calculate $\\text{p}K_a = -\\log_{10}(K_a)$',
        marks: 3,
        solutionDetail: '$\\text{p}K_a = 5 - \\log_{10}(1.8) = 5 - 0.255 = 4.745$.',
      },
      {
        label: 'Apply Henderson-Hasselbalch equation for $\\text{pH}$',
        marks: 3,
        solutionDetail:
          '$\\text{pH} = 4.745 + \\log_{10}\\left(\\frac{0.060}{0.100}\\right) = 4.745 + (-0.222) = 4.523 \\approx 4.52$.',
      },
    ],
    explanation:
      'Because both components share the same $1.0\\text{ dm}^3$ total volume, the ratio of concentrations equals the ratio of moles ($0.060 / 0.100 = 0.6$), giving $\\text{pH} = 4.745 - 0.222 = 4.52$.',
  },
  {
    id: 'r3-bio-2023-01',
    year: 2023,
    stage: 'Semi-Finals',
    contestFixture: 'PRESEC Legon vs. Opoku Ware School vs. Pope John SHS',
    round: 'Round 3: Problem of the Day',
    subject: 'Biology',
    topic: 'Dihybrid Inheritance & Chi-Square',
    difficulty: 'Championship',
    prompt:
      'In maize, purple kernel ($P$) is dominant over yellow ($p$), and smooth kernel ($S$) is dominant over shrunken ($s$). A heterozygous purple-smooth plant ($PpSs$) is test-crossed with a yellow-shrunken plant ($ppss$), yielding $400$ offspring: $170$ purple-smooth, $30$ purple-shrunken, $30$ yellow-smooth, and $170$ yellow-shrunken. (a) State the expected ratio if genes assort independently; (b) Identify whether the genes are linked; (c) Calculate the recombination frequency and map distance in centimorgans ($\\text{cM}$).',
    officialAnswer: '1:1:1:1; Yes, linked; RF = 15% (15 cM)',
    acceptedAliases: ['15%', '15 cm', '15'],
    formulaHint: '$\\text{RF} = \\frac{\\text{Number of recombinant offspring}}{\\text{Total offspring}} \\times 100\\%$',
    rubricSteps: [
      {
        label: 'Expected independent assortment test-cross ratio',
        marks: 2,
        solutionDetail: '$1 : 1 : 1 : 1$ ($100$ of each phenotype out of $400$).',
      },
      {
        label: 'Deduce linkage and parental vs. recombinant classes',
        marks: 3,
        solutionDetail:
          'Parental classes ($170 + 170 = 340$) far exceed recombinant classes ($30 + 30 = 60$), proving the $P$ and $S$ loci are linked in coupling ($PS/ps$).',
      },
      {
        label: 'Calculate recombination frequency ($\\text{RF}$)',
        marks: 3,
        solutionDetail: '$\\text{RF} = \\frac{30 + 30}{400} \\times 100\\% = \\frac{60}{400} \\times 100\\% = 15\\%$.',
      },
      {
        label: 'State genetic map distance',
        marks: 2,
        solutionDetail: 'Since $1\\%$ recombination $= 1\\text{ cM}$, map distance $= 15\\text{ cM}$ (map units).',
      },
    ],
    explanation:
      'Overrepresentation of the purple-smooth and yellow-shrunken parental phenotypes indicates autosomal linkage. Dividing the $60$ recombinants by $400$ total progeny yields $15\\%$ recombination, or $15\\text{ cM}$.',
  },
  {
    id: 'r3-math-2024-01',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 3: Problem of the Day',
    subject: 'Mathematics',
    topic: 'Differential Calculus & Curve Sketching',
    difficulty: 'Championship',
    prompt:
      'Consider the curve $y = x^3 - 6x^2 + 9x + 2$. (a) Find the coordinates of all stationary points; (b) Classify each stationary point as a local maximum or minimum; (c) Find the coordinates of the point of inflection; (d) Find the equation of the tangent at the point of inflection.',
    officialAnswer: 'Max (1, 6), Min (3, 2); Inflection (2, 4); Tangent y = -3x + 10',
    acceptedAliases: ['y = -3x + 10', '(2, 4)', 'max (1,6) min (3,2)'],
    formulaHint: 'Solve $\\frac{dy}{dx} = 0$ for stationary points and $\\frac{d^2y}{dx^2} = 0$ for inflection.',
    rubricSteps: [
      {
        label: 'First derivative & stationary $x$-values',
        marks: 3,
        solutionDetail:
          '$\\frac{dy}{dx} = 3x^2 - 12x + 9 = 3(x - 1)(x - 3) = 0 \\implies x = 1, 3$. Coordinates: $(1, 6)$ and $(3, 2)$.',
      },
      {
        label: 'Second derivative classification',
        marks: 2,
        solutionDetail:
          '$\\frac{d^2y}{dx^2} = 6x - 12$. At $x = 1$, $y\'\' = -6 < 0$ (local max at $(1, 6)$). At $x = 3$, $y\'\' = +6 > 0$ (local min at $(3, 2)$).',
      },
      {
        label: 'Point of inflection',
        marks: 2,
        solutionDetail: 'Setting $6x - 12 = 0$ gives $x = 2$, $y(2) = 8 - 24 + 18 + 2 = 4$, so inflection is at $(2, 4)$.',
      },
      {
        label: 'Equation of tangent at $(2, 4)$',
        marks: 3,
        solutionDetail:
          'Gradient $m = y\'(2) = 3(4) - 12(2) + 9 = -3$. Tangent: $y - 4 = -3(x - 2) \\implies y = -3x + 10$.',
      },
    ],
    explanation:
      'Factoring $y\'(x) = 3(x-1)(x-3)$ yields extrema at $(1,6)$ and $(3,2)$. Midway between them lies the inflection point $(2,4)$ where the slope is $-3$, giving tangent $y = -3x + 10$.',
  },

  // =========================================================================
  // ROUND 4: TRUE OR FALSE (+2 CORRECT, -1 WRONG, 0 PASS)
  // =========================================================================
  {
    id: 'r4-phy-2024-01',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 4: True or False',
    subject: 'Physics',
    topic: 'Circular Motion & Work',
    difficulty: 'Competition',
    prompt:
      'The work done by the centripetal force on a satellite moving in a circular orbit around the Earth at constant speed is zero.',
    options: ['True', 'False'],
    officialAnswer: 'True',
    acceptedAliases: ['true', 't'],
    explanation:
      'True. The centripetal force always acts radially inward, perpendicular ($90^\\circ$) to the instantaneous tangential displacement. Since $W = Fs\\cos 90^\\circ = 0$, no work is done.',
  },
  {
    id: 'r4-phy-2023-02',
    year: 2023,
    stage: 'Semi-Finals',
    contestFixture: 'PRESEC Legon vs. Opoku Ware School vs. Pope John SHS',
    round: 'Round 4: True or False',
    subject: 'Physics',
    topic: 'Thermodynamics',
    difficulty: 'Championship',
    prompt:
      'In a reversible adiabatic expansion of an ideal gas, the internal energy of the gas increases because no heat leaves the system.',
    options: ['True', 'False'],
    officialAnswer: 'False',
    acceptedAliases: ['false', 'f'],
    explanation:
      'False. In an adiabatic process $Q = 0$, so $\\Delta U = -W$. Because the gas expands ($W > 0$), internal energy $\\Delta U < 0$ decreases and temperature drops.',
  },
  {
    id: 'r4-phy-2022-03',
    year: 2022,
    stage: 'Quarter-Finals',
    contestFixture: 'Prempeh College vs. Wesley Girls’ High vs. Mawuli School',
    round: 'Round 4: True or False',
    subject: 'Physics',
    topic: 'Electromagnetism',
    difficulty: 'Competition',
    prompt:
      'A step-up transformer increases both the alternating voltage and the electrical power delivered to the secondary circuit.',
    options: ['True', 'False'],
    officialAnswer: 'False',
    acceptedAliases: ['false', 'f'],
    explanation:
      'False. An ideal transformer conserves power ($V_p I_p = V_s I_s$). Stepping up voltage proportionally steps down current; power never increases.',
  },
  {
    id: 'r4-chem-2024-01',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 4: True or False',
    subject: 'Chemistry',
    topic: 'Chemical Equilibrium',
    difficulty: 'Competition',
    prompt:
      'Adding an effective catalyst to a reversible gaseous equilibrium increases the numerical value of the equilibrium constant $K_c$.',
    options: ['True', 'False'],
    officialAnswer: 'False',
    acceptedAliases: ['false', 'f'],
    explanation:
      'False. A catalyst speeds up both forward and reverse rates equally without shifting equilibrium position or changing $K_c$. Only temperature changes $K_c$.',
  },
  {
    id: 'r4-chem-2023-02',
    year: 2023,
    stage: 'One-Eighth',
    contestFixture: 'St. Peter’s SHS vs. Adisadel College vs. Tamale SHS',
    round: 'Round 4: True or False',
    subject: 'Chemistry',
    topic: 'Periodic Trends',
    difficulty: 'Competition',
    prompt:
      'The first ionization energy of nitrogen ($Z = 7$) is greater than the first ionization energy of oxygen ($Z = 8$).',
    options: ['True', 'False'],
    officialAnswer: 'True',
    acceptedAliases: ['true', 't'],
    explanation:
      'True. Nitrogen has a stable half-filled $2p^3$ subshell, whereas oxygen ($2p^4$) experiences spin-pairing repulsion in one $2p$ orbital, making its first electron slightly easier to remove.',
  },
  {
    id: 'r4-chem-2021-03',
    year: 2021,
    stage: 'Semi-Finals',
    contestFixture: 'Prempeh College vs. PRESEC Legon vs. Ketasco',
    round: 'Round 4: True or False',
    subject: 'Chemistry',
    topic: 'Electrochemistry',
    difficulty: 'Foundation',
    prompt:
      'In any electrochemical cell—whether galvanic or electrolytic—oxidation always occurs at the anode.',
    options: ['True', 'False'],
    officialAnswer: 'True',
    acceptedAliases: ['true', 't'],
    explanation:
      'True. By definition, the anode is the electrode where oxidation occurs and the cathode is where reduction occurs, even though their polarity signs swap between galvanic and electrolytic cells.',
  },
  {
    id: 'r4-bio-2024-01',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 4: True or False',
    subject: 'Biology',
    topic: 'Enzymology',
    difficulty: 'Competition',
    prompt:
      'Every known biological enzyme is a protein synthesized by translation on ribosomes.',
    options: ['True', 'False'],
    officialAnswer: 'False',
    acceptedAliases: ['false', 'f'],
    explanation:
      'False. Ribozymes—such as the peptidyl transferase center of rRNA and self-splicing introns—are catalytic RNA molecules, not proteins.',
  },
  {
    id: 'r4-bio-2023-02',
    year: 2023,
    stage: 'Quarter-Finals',
    contestFixture: 'Achimota School vs. St. Peter’s SHS vs. Tamale SHS',
    round: 'Round 4: True or False',
    subject: 'Biology',
    topic: 'Human Circulation',
    difficulty: 'Foundation',
    prompt:
      'The pulmonary vein carries oxygenated blood from the lungs directly into the left atrium of the human heart.',
    options: ['True', 'False'],
    officialAnswer: 'True',
    acceptedAliases: ['true', 't'],
    explanation:
      'True. Unlike systemic veins, pulmonary veins transport freshly oxygenated blood from the pulmonary capillaries back to the left atrium.',
  },
  {
    id: 'r4-bio-2022-03',
    year: 2022,
    stage: 'Semi-Finals',
    contestFixture: 'PRESEC Legon vs. Prempeh College vs. Wesley Girls’ High',
    round: 'Round 4: True or False',
    subject: 'Biology',
    topic: 'Cell Division',
    difficulty: 'Competition',
    prompt:
      'Crossing over between non-sister chromatids of homologous chromosomes occurs during Metaphase I of meiosis.',
    options: ['True', 'False'],
    officialAnswer: 'False',
    acceptedAliases: ['false', 'f'],
    explanation:
      'False. Synapsis and crossing over occur during Prophase I (specifically pachytene), not Metaphase I.',
  },
  {
    id: 'r4-math-2024-01',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 4: True or False',
    subject: 'Mathematics',
    topic: 'Functions & Continuity',
    difficulty: 'Championship',
    prompt:
      'Every function that is continuous at a point $x = a$ is also differentiable at $x = a$.',
    options: ['True', 'False'],
    officialAnswer: 'False',
    acceptedAliases: ['false', 'f'],
    explanation:
      'False. Counterexample: $f(x) = |x|$ is continuous at $x = 0$, but its left derivative ($-1$) does not equal its right derivative ($+1$), so it is not differentiable at $0$.',
  },
  {
    id: 'r4-math-2023-02',
    year: 2023,
    stage: 'Quarter-Finals',
    contestFixture: 'Opoku Ware School vs. Wesley Girls’ High vs. Accra Academy',
    round: 'Round 4: True or False',
    subject: 'Mathematics',
    topic: 'Number Theory & Primes',
    difficulty: 'Foundation',
    prompt:
      'The number $2$ is the only even prime integer.',
    options: ['True', 'False'],
    officialAnswer: 'True',
    acceptedAliases: ['true', 't'],
    explanation:
      'True. Any even integer greater than $2$ is divisible by $2$ as well as $1$ and itself, so it is composite.',
  },
  {
    id: 'r4-math-2021-03',
    year: 2021,
    stage: 'Grand Finale',
    contestFixture: 'Prempeh College vs. PRESEC Legon vs. Keta SHTS',
    round: 'Round 4: True or False',
    subject: 'Mathematics',
    topic: 'Probability',
    difficulty: 'Competition',
    prompt:
      'If two events $A$ and $B$ with non-zero probabilities are mutually exclusive, they cannot be independent.',
    options: ['True', 'False'],
    officialAnswer: 'True',
    acceptedAliases: ['true', 't'],
    explanation:
      'True. Mutually exclusive means $P(A \\cap B) = 0$. Since $P(A) > 0$ and $P(B) > 0$, $P(A)P(B) > 0 \\neq P(A \\cap B)$, so they are dependent.',
  },

  // =========================================================================
  // ROUND 5: RIDDLES (4 PROGRESSIVE CLUES: 5, 4, 3, 3 POINTS)
  // =========================================================================
  {
    id: 'r5-phy-2024-01',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 5: Riddles',
    subject: 'Physics',
    topic: 'Quantum Optics',
    difficulty: 'Championship',
    prompt: 'Identify this foundational physical phenomenon from the progressive clues.',
    clues: [
      {
        clueNumber: 1,
        points: 5,
        text: 'I was first observed by Heinrich Hertz in 1887 while experimenting with spark-gap ultraviolet illumination.',
      },
      {
        clueNumber: 2,
        points: 4,
        text: 'Classical wave theory failed to explain why I exhibit a strict threshold frequency and zero time lag at low intensity.',
      },
      {
        clueNumber: 3,
        points: 3,
        text: 'Albert Einstein won the 1921 Nobel Prize in Physics for explaining my mechanism using discrete light quanta.',
      },
      {
        clueNumber: 4,
        points: 3,
        text: 'I describe the emission of electrons from a clean metal surface when illuminated by electromagnetic radiation of sufficient frequency. Who am I?',
      },
    ],
    officialAnswer: 'Photoelectric effect',
    acceptedAliases: ['photoelectric effect', 'the photoelectric effect', 'photoelectric emission'],
    explanation:
      'The photoelectric effect occurs when photons with energy $hf \\ge \\Phi$ eject electrons from a metal surface, governed by $K_{\\max} = hf - \\Phi$.',
  },
  {
    id: 'r5-phy-2023-02',
    year: 2023,
    stage: 'Semi-Finals',
    contestFixture: 'PRESEC Legon vs. Opoku Ware School vs. Pope John SHS',
    round: 'Round 5: Riddles',
    subject: 'Physics',
    topic: 'Wave Phenomena',
    difficulty: 'Competition',
    prompt: 'Identify this acoustic and electromagnetic effect from the progressive clues.',
    clues: [
      {
        clueNumber: 1,
        points: 5,
        text: 'I was proposed in 1842 by an Austrian physicist to explain the color shift of binary stars.',
      },
      {
        clueNumber: 2,
        points: 4,
        text: 'In 1845, Buys Ballot tested me by placing horn players on an open railway flatcar passing stationary listeners.',
      },
      {
        clueNumber: 3,
        points: 3,
        text: 'Astronomers rely on me to measure galactic redshift, and medical ultrasound uses me to track blood flow speed.',
      },
      {
        clueNumber: 4,
        points: 3,
        text: 'I am the apparent change in frequency or wavelength of a wave caused by relative motion between source and observer. Who am I?',
      },
    ],
    officialAnswer: 'Doppler effect',
    acceptedAliases: ['doppler effect', 'the doppler effect', 'doppler shift'],
    explanation:
      'The Doppler effect shifts observed frequency higher when source and observer approach and lower when they recede.',
  },
  {
    id: 'r5-chem-2024-01',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 5: Riddles',
    subject: 'Chemistry',
    topic: 'Industrial Chemistry',
    difficulty: 'Competition',
    prompt: 'Identify this industrial chemical process from the progressive clues.',
    clues: [
      {
        clueNumber: 1,
        points: 5,
        text: 'I convert atmospheric nitrogen into a reactive compound essential for global agricultural fertilizers.',
      },
      {
        clueNumber: 2,
        points: 4,
        text: 'My synthesis is exothermic ($\\Delta H = -92\\text{ kJ mol}^{-1}$), yet I am operated around $450^\\circ\\text{C}$ as a compromise between rate and yield.',
      },
      {
        clueNumber: 3,
        points: 3,
        text: 'I employ a finely divided iron catalyst promoted with potassium and aluminum oxides at pressures near $200\\text{ atm}$.',
      },
      {
        clueNumber: 4,
        points: 3,
        text: 'I synthesize ammonia directly from nitrogen and hydrogen gases. What process am I?',
      },
    ],
    officialAnswer: 'Haber process',
    acceptedAliases: ['haber process', 'haber-bosch process', 'the haber process', 'haber'],
    explanation:
      'The Haber-Bosch process reacts $\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g)$ over promoted iron catalyst at ~$450^\\circ\\text{C}$ and $200\\text{ atm}$.',
  },
  {
    id: 'r5-chem-2022-02',
    year: 2022,
    stage: 'Quarter-Finals',
    contestFixture: 'Prempeh College vs. Wesley Girls’ High vs. Mawuli School',
    round: 'Round 5: Riddles',
    subject: 'Chemistry',
    topic: 'Allotropes & Elements',
    difficulty: 'Foundation',
    prompt: 'Identify this chemical element from the progressive clues.',
    clues: [
      {
        clueNumber: 1,
        points: 5,
        text: 'I am a non-metallic element in Group 14 whose name comes from the Latin word for charcoal.',
      },
      {
        clueNumber: 2,
        points: 4,
        text: 'I exhibit extensive catenation, forming stable single, double, and triple covalent bonds with myself.',
      },
      {
        clueNumber: 3,
        points: 3,
        text: 'My allotropes include a soft electrical conductor with $sp^2$ sheets and the hardest naturally occurring $sp^3$ crystal.',
      },
      {
        clueNumber: 4,
        points: 3,
        text: 'My atomic number is $6$ and my isotope of mass number $12$ defines the atomic mass unit. Who am I?',
      },
    ],
    officialAnswer: 'Carbon',
    acceptedAliases: ['carbon', 'c'],
    explanation:
      'Carbon ($Z=6$) forms graphite ($sp^2$), diamond ($sp^3$), fullerenes, and is the backbone of all organic chemistry.',
  },
  {
    id: 'r5-bio-2024-01',
    year: 2024,
    stage: 'Semi-Finals',
    contestFixture: 'PRESEC Legon vs. Mfantsipim School vs. Osei Tutu SHS',
    round: 'Round 5: Riddles',
    subject: 'Biology',
    topic: 'Biochemistry & Enzymes',
    difficulty: 'Championship',
    prompt: 'Identify this multi-subunit molecular machine from the progressive clues.',
    clues: [
      {
        clueNumber: 1,
        points: 5,
        text: 'I am a rotary molecular motor embedded in inner mitochondrial membranes and chloroplast thylakoid membranes.',
      },
      {
        clueNumber: 2,
        points: 4,
        text: 'Peter Mitchell’s chemiosmotic theory showed that I am driven by an electrochemical proton gradient.',
      },
      {
        clueNumber: 3,
        points: 3,
        text: 'I consist of a membrane-spanning $F_0$ proton channel rotor and a catalytic $F_1$ headpiece projecting into the matrix or stroma.',
      },
      {
        clueNumber: 4,
        points: 3,
        text: 'I catalyze the phosphorylation of ADP and inorganic phosphate to generate cellular ATP. Who am I?',
      },
    ],
    officialAnswer: 'ATP synthase',
    acceptedAliases: ['atp synthase', 'atp synthetase', 'f0f1 atp synthase'],
    explanation:
      'ATP synthase harnesses the proton-motive force across the inner mitochondrial or thylakoid membrane to synthesize ATP from ADP and $P_i$.',
  },
  {
    id: 'r5-bio-2023-02',
    year: 2023,
    stage: 'Grand Finale',
    contestFixture: 'PRESEC Legon vs. Opoku Ware School vs. Achimota School',
    round: 'Round 5: Riddles',
    subject: 'Biology',
    topic: 'Respiratory Pigments',
    difficulty: 'Competition',
    prompt: 'Identify this quaternary protein from the progressive clues.',
    clues: [
      {
        clueNumber: 1,
        points: 5,
        text: 'I am a tetrameric metalloprotein displaying positive cooperativity when binding my ligand.',
      },
      {
        clueNumber: 2,
        points: 4,
        text: 'Each of my four polypeptide chains houses a prosthetic porphyrin ring coordinated to a central $\\text{Fe}^{2+}$ ion.',
      },
      {
        clueNumber: 3,
        points: 3,
        text: 'Lower blood pH and elevated $\\text{CO}_2$ shift my sigmoidal dissociation curve to the right via the Bohr effect.',
      },
      {
        clueNumber: 4,
        points: 3,
        text: 'Found inside mammalian erythrocytes, I transport oxygen from the alveoli to respiring tissues. Who am I?',
      },
    ],
    officialAnswer: 'Hemoglobin',
    acceptedAliases: ['hemoglobin', 'haemoglobin', 'hb'],
    explanation:
      'Hemoglobin (or haemoglobin) is the $\\alpha_2\\beta_2$ tetramer in red blood cells responsible for cooperative $\\text{O}_2$ delivery.',
  },
  {
    id: 'r5-math-2024-01',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 5: Riddles',
    subject: 'Mathematics',
    topic: 'Mathematical Constants',
    difficulty: 'Competition',
    prompt: 'Identify this famous mathematical constant from the progressive clues.',
    clues: [
      {
        clueNumber: 1,
        points: 5,
        text: 'I am a transcendental irrational number discovered through Jacob Bernoulli’s study of continuous compound interest.',
      },
      {
        clueNumber: 2,
        points: 4,
        text: 'I am defined as the limit $\\lim_{n \\to \\infty} \\left(1 + \\frac{1}{n}\\right)^n$.',
      },
      {
        clueNumber: 3,
        points: 3,
        text: 'The exponential function having me as its base is uniquely equal to its own derivative.',
      },
      {
        clueNumber: 4,
        points: 3,
        text: 'Named after Leonhard Euler, I serve as the base of natural logarithms and equal approximately $2.71828$. Who am I?',
      },
    ],
    officialAnswer: "Euler's number (e)",
    acceptedAliases: ['e', "euler's number", 'eulers number', 'euler constant'],
    explanation:
      'Euler’s number $e \\approx 2.71828$ is the base of the natural logarithm $\\ln x$ and satisfies $\\frac{d}{dx}(e^x) = e^x$.',
  },
  {
    id: 'r5-math-2021-02',
    year: 2021,
    stage: 'Semi-Finals',
    contestFixture: 'Prempeh College vs. PRESEC Legon vs. Ketasco',
    round: 'Round 5: Riddles',
    subject: 'Mathematics',
    topic: 'Plane Geometry',
    difficulty: 'Foundation',
    prompt: 'Identify this conic section from the progressive clues.',
    clues: [
      {
        clueNumber: 1,
        points: 5,
        text: 'I am a locus of points in a plane whose eccentricity $e$ is strictly equal to $1$.',
      },
      {
        clueNumber: 2,
        points: 4,
        text: 'My reflective property focuses all rays parallel to my axis of symmetry onto a single focal point.',
      },
      {
        clueNumber: 3,
        points: 3,
        text: 'Every point on me is equidistant from a fixed point called the focus and a fixed line called the directrix.',
      },
      {
        clueNumber: 4,
        points: 3,
        text: 'In kinematics, I represent the ideal trajectory of a projectile under uniform gravity; my standard equation is $y^2 = 4ax$. Who am I?',
      },
    ],
    officialAnswer: 'Parabola',
    acceptedAliases: ['parabola', 'a parabola'],
    explanation:
      'A parabola has eccentricity $e = 1$, standard equation $y^2 = 4ax$ (or $y = ax^2 + bx + c$), and governs ideal projectile paths.',
  },

  // =========================================================================
  // ADDITIONAL ARCHIVE DEPTH (2018 - 2025 ACROSS SUBJECTS & ROUNDS)
  // =========================================================================
  {
    id: 'r1-phy-2025-04',
    year: 2025,
    stage: 'Preliminaries',
    contestFixture: 'St. John’s School vs. Sekondi College vs. Tarkwa SHS',
    round: 'Round 1: Fundamentals',
    subject: 'Physics',
    topic: 'SHM & Pendulums',
    difficulty: 'Foundation',
    prompt:
      'A simple pendulum has a period of $2.0\\text{ s}$ on Earth. If its length is increased to $4$ times its original length at the same location, what is its new period?',
    options: ['$1.0\\text{ s}$', '$4.0\\text{ s}$', '$8.0\\text{ s}$', '$16.0\\text{ s}$'],
    officialAnswer: '4.0 s',
    acceptedAliases: ['4', '4.0', '4s', '4 s', '4.0 s'],
    formulaHint: '$T = 2\\pi\\sqrt{\\frac{L}{g}}$',
    explanation:
      'Period $T \\propto \\sqrt{L}$. Increasing length by a factor of $4$ increases the period by $\\sqrt{4} = 2$, so $T_{\\text{new}} = 2 \\times 2.0 = 4.0\\text{ s}$.',
  },
  {
    id: 'r2-chem-2025-04',
    year: 2025,
    stage: 'One-Eighth',
    contestFixture: 'Achimota School vs. Labone SHS vs. Odorgonno SHS',
    round: 'Round 2: Speed Race',
    subject: 'Chemistry',
    topic: 'Faraday Electrolysis',
    difficulty: 'Competition',
    prompt:
      'How many Faradays of electricity are required to deposit $2.0\\text{ moles}$ of copper metal from aqueous $\\text{CuSO}_4$ solution?',
    options: ['$1.0\\text{ F}$', '$2.0\\text{ F}$', '$4.0\\text{ F}$', '$6.0\\text{ F}$'],
    officialAnswer: '4 F',
    acceptedAliases: ['4', '4.0', '4 f', '4 faradays'],
    formulaHint: '$\\text{Cu}^{2+} + 2e^- \\to \\text{Cu}(s)$',
    explanation:
      'Depositing $1\\text{ mol}$ of $\\text{Cu}$ from $\\text{Cu}^{2+}$ requires $2\\text{ F}$. Therefore $2.0\\text{ mol}$ requires $2 \\times 2 = 4.0\\text{ F}$.',
  },
  {
    id: 'r1-bio-2025-04',
    year: 2025,
    stage: 'Quarter-Finals',
    contestFixture: 'Wesley Girls’ High vs. Holy Child School vs. Mfantsiman Girls’',
    round: 'Round 1: Fundamentals',
    subject: 'Biology',
    topic: 'Nitrogen Cycle',
    difficulty: 'Foundation',
    prompt:
      'Which genus of chemoautotrophic soil bacteria oxidizes ammonium ions ($\\text{NH}_4^+$) into nitrite ions ($\\text{NO}_2^-$) during nitrification?',
    options: ['Nitrosomonas', 'Nitrobacter', 'Rhizobium', 'Pseudomonas'],
    officialAnswer: 'Nitrosomonas',
    acceptedAliases: ['nitrosomonas'],
    formulaHint: 'Step 1 of nitrification: ammonia $\\to$ nitrite.',
    explanation:
      'Nitrosomonas oxidizes $\\text{NH}_4^+$ to $\\text{NO}_2^-$, after which Nitrobacter oxidizes $\\text{NO}_2^-$ to $\\text{NO}_3^-$. Rhizobium fixes $\\text{N}_2$, and Pseudomonas performs denitrification.',
  },
  {
    id: 'r2-math-2025-04',
    year: 2025,
    stage: 'Preliminaries',
    contestFixture: 'Keta SHTS vs. Sogakope SHS vs. Bishop Herman College',
    round: 'Round 2: Speed Race',
    subject: 'Mathematics',
    topic: 'Logarithms',
    difficulty: 'Foundation',
    prompt:
      'Solve for $x$ in the logarithmic equation $\\log_2(x - 1) + \\log_2(x + 1) = 3$.',
    options: ['$x = 3$', '$x = -3$', '$x = 4$', '$x = 9$'],
    officialAnswer: '3',
    acceptedAliases: ['3', 'x = 3', 'x=3'],
    formulaHint: 'Combine logs: $\\log_2[(x-1)(x+1)] = 3 \\implies x^2 - 1 = 2^3$.',
    explanation:
      '$x^2 - 1 = 8 \\implies x^2 = 9 \\implies x = \\pm 3$. Because $\\log_2(x - 1)$ requires $x > 1$, $x = -3$ is extraneous, leaving $x = 3$.',
  },
  {
    id: 'r4-phy-2019-04',
    year: 2019,
    stage: 'Grand Finale',
    contestFixture: 'St. Augustine’s College vs. PRESEC Legon vs. St. Peter’s SHS',
    round: 'Round 4: True or False',
    subject: 'Physics',
    topic: 'Gravitation',
    difficulty: 'Competition',
    prompt:
      'Escape velocity from the surface of a planet depends on the mass of the spacecraft being launched.',
    options: ['True', 'False'],
    officialAnswer: 'False',
    acceptedAliases: ['false', 'f'],
    explanation:
      'False. $v_{\\text{esc}} = \\sqrt{\\frac{2GM}{R}}$, which depends solely on the planet’s mass $M$ and radius $R$, independent of the projectile’s mass.',
  },
  {
    id: 'r4-chem-2018-04',
    year: 2018,
    stage: 'Semi-Finals',
    contestFixture: 'St. Peter’s SHS vs. West Africa SHS vs. Adisadel College',
    round: 'Round 4: True or False',
    subject: 'Chemistry',
    topic: 'Isomerism',
    difficulty: 'Competition',
    prompt:
      'But-2-ene exhibits cis-trans geometric isomerism whereas but-1-ene does not.',
    options: ['True', 'False'],
    officialAnswer: 'True',
    acceptedAliases: ['true', 't'],
    explanation:
      'True. In but-1-ene ($\\text{CH}_2=\\text{CHCH}_2\\text{CH}_3$), the first carbon bears two identical hydrogen atoms, preventing cis-trans isomerism; in but-2-ene, each double-bonded carbon has distinct groups ($-\\text{H}$ and $-\\text{CH}_3$).',
  },
  {
    id: 'r2-phy-2018-04',
    year: 2018,
    stage: 'Grand Finale',
    contestFixture: 'St. Peter’s SHS vs. West Africa SHS vs. Adisadel College',
    round: 'Round 2: Speed Race',
    subject: 'Physics',
    topic: 'Linear Momentum',
    difficulty: 'Competition',
    prompt:
      'A $2.0\\text{ kg}$ trolley moving at $6.0\\text{ m s}^{-1}$ collides and sticks to a stationary $4.0\\text{ kg}$ trolley. Find their common velocity immediately after the inelastic collision.',
    options: ['$1.5\\text{ m s}^{-1}$', '$2.0\\text{ m s}^{-1}$', '$3.0\\text{ m s}^{-1}$', '$4.0\\text{ m s}^{-1}$'],
    officialAnswer: '2.0 m/s',
    acceptedAliases: ['2', '2.0', '2 m/s', '2.0 m/s'],
    formulaHint: '$m_1 u_1 = (m_1 + m_2)v$',
    explanation:
      'By conservation of linear momentum, $2.0 \\times 6.0 = (2.0 + 4.0)v \\implies 12 = 6v \\implies v = 2.0\\text{ m s}^{-1}$.',
  },
  {
    id: 'r1-math-2020-04',
    year: 2020,
    stage: 'Grand Finale',
    contestFixture: 'PRESEC Legon vs. Adisadel College vs. Opoku Ware School',
    round: 'Round 1: Fundamentals',
    subject: 'Mathematics',
    topic: 'Coordinate Geometry',
    difficulty: 'Competition',
    prompt:
      'Find the perpendicular distance from the point $(3, 4)$ to the straight line $3x + 4y - 5 = 0$.',
    options: ['$2$', '$4$', '$5$', '$20$'],
    officialAnswer: '4',
    acceptedAliases: ['4', 'four'],
    formulaHint: '$d = \\frac{|Ax_0 + By_0 + C|}{\\sqrt{A^2 + B^2}}$',
    explanation:
      '$d = \\frac{|3(3) + 4(4) - 5|}{\\sqrt{3^2 + 4^2}} = \\frac{|9 + 16 - 5|}{5} = \\frac{20}{5} = 4$.',
  },
];
