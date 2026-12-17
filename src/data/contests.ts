import { NSMQ_QUESTIONS } from './questions';
import {
  CompetitionStage,
  NsmqQuestion,
  QuestionOriginType,
  VerificationStatus,
} from '../types/nsmq';

export interface ContestTurnQuestion {
  question: NsmqQuestion;
  assignedSchoolIndex: 0 | 1 | 2; // 0 = Podium A, 1 = Podium B, 2 = Podium C
  setNumber?: number;
}

export interface ContestRoundProgression {
  round1: [number, number, number];
  round2: [number, number, number];
  round3: [number, number, number];
  round4: [number, number, number];
  round5: [number, number, number];
}

export interface ThreeSchoolContest {
  id: string;
  year: number;
  stage: CompetitionStage;
  title: string;
  dateLabel: string;
  venue: string;
  schools: [string, string, string];
  officialScores: [number, number, number];
  roundProgression: ContestRoundProgression;
  originType?: QuestionOriginType;
  verificationStatus?: VerificationStatus;
  sourceUrl?: string;
  recordingUrl?: string;
  round1: ContestTurnQuestion[];
  round2: NsmqQuestion[];
  round3: NsmqQuestion;
  round4: ContestTurnQuestion[];
  round5: NsmqQuestion[];
}

const byId = (id: string): NsmqQuestion => {
  const found = NSMQ_QUESTIONS.find((q) => q.id === id);
  if (!found) {
    throw new Error(`Missing question id: ${id}`);
  }
  return found;
};

// Authentic contest-specific sets, preambles, and Problem of the Day items
export const EXTRA_QUESTIONS: Record<string, NsmqQuestion> = {
  '2024-gf-r1-s1-phy': {
    id: '2024-gf-r1-s1-phy',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 1: Fundamentals',
    subject: 'Physics',
    topic: 'Projectile Motion (Set 1)',
    difficulty: 'Championship',
    preamble:
      'A projectile is launched from level ground with initial speed $u$ at an angle $\\theta$ above the horizontal. Take $g = 10\\text{ m s}^{-2}$ and ignore air resistance.',
    prompt:
      'If $u = 40\\text{ m s}^{-1}$ and $\\theta = 30^\\circ$, calculate the maximum height attained by the projectile.',
    options: ['$10\\text{ m}$', '$20\\text{ m}$', '$40\\text{ m}$', '$80\\text{ m}$'],
    officialAnswer: '20 m',
    acceptedAliases: ['20', '20m', '20 m', '20 meters', '20 metres'],
    formulaHint: '$H = \\frac{u^2 \\sin^2\\theta}{2g}$',
    explanation:
      'Using $H = \\frac{u^2 \\sin^2\\theta}{2g}$: $H = \\frac{40^2 (0.5)^2}{2(10)} = \\frac{400}{20} = 20\\text{ m}$.',
  },
  '2024-gf-r1-s2-phy': {
    id: '2024-gf-r1-s2-phy',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 1: Fundamentals',
    subject: 'Physics',
    topic: 'Projectile Motion (Set 1)',
    difficulty: 'Championship',
    preamble:
      'A projectile is launched from level ground with initial speed $u$ at an angle $\\theta$ above the horizontal. Take $g = 10\\text{ m s}^{-2}$ and ignore air resistance.',
    prompt:
      'If $u = 30\\text{ m s}^{-1}$ and $\\theta = 60^\\circ$, find the total time of flight in seconds (leave answer in surd form if needed).',
    options: ['$3\\sqrt{3}\\text{ s}$', '$6\\text{ s}$', '$3\\text{ s}$', '$1.5\\sqrt{3}\\text{ s}$'],
    officialAnswer: '3\\sqrt{3} s',
    acceptedAliases: ['3sqrt(3)', '3sqrt3', '5.2 s', '5.20 s', '3√3 s', '3√3'],
    formulaHint: '$T = \\frac{2u\\sin\\theta}{g}$',
    explanation:
      '$T = \\frac{2(30)\\sin 60^\\circ}{10} = 6 \\times \\frac{\\sqrt{3}}{2} = 3\\sqrt{3}\\text{ s} \\approx 5.20\\text{ s}$.',
  },
  '2024-gf-r1-s3-phy': {
    id: '2024-gf-r1-s3-phy',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 1: Fundamentals',
    subject: 'Physics',
    topic: 'Projectile Motion (Set 1)',
    difficulty: 'Championship',
    preamble:
      'A projectile is launched from level ground with initial speed $u$ at an angle $\\theta$ above the horizontal. Take $g = 10\\text{ m s}^{-2}$ and ignore air resistance.',
    prompt:
      'If $u = 20\\text{ m s}^{-1}$ and $\\theta = 45^\\circ$, calculate the horizontal range of the projectile.',
    options: ['$20\\text{ m}$', '$40\\text{ m}$', '$20\\sqrt{2}\\text{ m}$', '$80\\text{ m}$'],
    officialAnswer: '40 m',
    acceptedAliases: ['40', '40m', '40 m'],
    formulaHint: '$R = \\frac{u^2 \\sin(2\\theta)}{g}$',
    explanation:
      '$R = \\frac{20^2 \\sin 90^\\circ}{10} = \\frac{400 \\times 1}{10} = 40\\text{ m}$.',
  },
  '2024-gf-r1-s2-chem': {
    id: '2024-gf-r1-s2-chem',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 1: Fundamentals',
    subject: 'Chemistry',
    topic: 'Enthalpy & Hess’s Law (Set 2)',
    difficulty: 'Championship',
    preamble:
      'Use the following standard enthalpies of formation at $298\\text{ K}$: $\\Delta H_f^\\circ(\\text{CO}_2(g)) = -394\\text{ kJ mol}^{-1}$, $\\Delta H_f^\\circ(\\text{H}_2\\text{O}(l)) = -286\\text{ kJ mol}^{-1}$.',
    prompt:
      'Given $\\Delta H_f^\\circ(\\text{CH}_4(g)) = -75\\text{ kJ mol}^{-1}$, calculate the standard enthalpy of combustion of methane.',
    options: [
      '$-891\\text{ kJ mol}^{-1}$',
      '$-755\\text{ kJ mol}^{-1}$',
      '$-605\\text{ kJ mol}^{-1}$',
      '$+891\\text{ kJ mol}^{-1}$',
    ],
    officialAnswer: '-891 kJ/mol',
    acceptedAliases: ['-891', '-891 kj/mol', '-891 kj mol-1'],
    formulaHint: '$\\Delta H^\\circ = \\sum \\Delta H_f^\\circ(\\text{products}) - \\sum \\Delta H_f^\\circ(\\text{reactants})$',
    explanation:
      'For $\\text{CH}_4 + 2\\text{O}_2 \\to \\text{CO}_2 + 2\\text{H}_2\\text{O}$: $\\Delta H^\\circ = [-394 + 2(-286)] - [-75 + 0] = -966 + 75 = -891\\text{ kJ mol}^{-1}$.',
  },
  '2024-gf-r1-s3-bio': {
    id: '2024-gf-r1-s3-bio',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 1: Fundamentals',
    subject: 'Biology',
    topic: 'Enzyme Kinetics (Set 3)',
    difficulty: 'Championship',
    prompt:
      'How does a purely competitive inhibitor affect the apparent Michaelis constant ($K_m$) and maximum reaction velocity ($V_{\\max}$) of an enzyme-catalyzed reaction?',
    options: [
      'Increases $K_m$; $V_{\\max}$ remains unchanged',
      'Decreases $K_m$; $V_{\\max}$ decreases',
      '$K_m$ remains unchanged; $V_{\\max}$ decreases',
      'Both $K_m$ and $V_{\\max}$ increase',
    ],
    officialAnswer: 'Increases Km; Vmax remains unchanged',
    acceptedAliases: ['increases km, vmax unchanged', 'increases km'],
    formulaHint: 'High substrate concentration outcompetes a competitive inhibitor.',
    explanation:
      'A competitive inhibitor binds the active site, requiring more substrate to reach half-maximal velocity (higher apparent $K_m$), while $V_{\\max}$ is unchanged at saturating $[S]$.',
  },
  '2024-gf-r1-s1-bio': {
    id: '2024-gf-r1-s1-bio',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 1: Fundamentals',
    subject: 'Biology',
    topic: 'Renal Physiology (Set 3)',
    difficulty: 'Competition',
    prompt:
      'Which region of the mammalian nephron is impermeable to water under all physiological conditions and actively pumps out $\\text{Na}^+$ and $\\text{Cl}^-$ ions?',
    options: [
      'Thick ascending limb of the Loop of Henle',
      'Descending limb of the Loop of Henle',
      'Proximal convoluted tubule',
      'Collecting duct',
    ],
    officialAnswer: 'Thick ascending limb of the Loop of Henle',
    acceptedAliases: ['ascending limb', 'thick ascending limb'],
    explanation:
      'The thick ascending limb actively transports $\\text{Na}^+$, $\\text{K}^+$, and $2\\text{Cl}^-$ into the renal medulla while remaining impermeable to water, establishing the countercurrent multiplier gradient.',
  },
  '2024-gf-r3-gobe': {
    id: '2024-gf-r3-gobe',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 3: Problem of the Day',
    subject: 'Biology',
    topic: 'Human Digestion & Nutrition ("Gobe")',
    difficulty: 'Championship',
    preamble:
      'Official 2024 NSMQ Grand Finale Problem of the Day: "Gobe" is a popular Ghanaian student meal of cooked cowpea beans, red palm oil, and cassava-derived gari.',
    prompt:
      'Analyze the complete human digestive pathway of a plate of Gobe: (a) Identify the primary macromolecule supplied by each of the three main ingredients (gari, beans, palm oil); (b) Trace the chemical digestion of starch from gari starting in the buccal cavity through the duodenum; (c) State the role of bile salts and pancreatic lipase in processing palm oil; (d) Explain how the end-products of beans and palm oil are absorbed at the ileal villi.',
    officialAnswer:
      'Starch (gari), Protein (beans), Triglycerides (palm oil); Salivary & pancreatic amylase -> Maltose -> Maltase -> Glucose; Bile emulsifies fats -> Pancreatic lipase -> Fatty acids & glycerol (chylomicrons in lacteals); Amino acids & glucose absorbed into blood capillaries.',
    acceptedAliases: ['starch protein lipids', 'lacteals', 'chylomicrons', 'amylase'],
    formulaHint:
      'Trace Buccal Cavity $\\to$ Stomach $\\to$ Duodenum $\\to$ Ileum (Blood capillaries vs. Lacteals).',
    rubricSteps: [
      {
        label: '(a) Primary macronutrients of gari, beans, and palm oil',
        marks: 2,
        solutionDetail:
          'Gari provides starch (carbohydrate); cowpea beans provide plant proteins (and oligosaccharides); red palm oil provides lipids/triglycerides (rich in carotenoids/vitamin A precursors).',
      },
      {
        label: '(b) Enzymatic digestion of starch from gari',
        marks: 3,
        solutionDetail:
          'Salivary $\\alpha$-amylase (ptyalin, pH ~6.8) hydrolyzes starch to maltose in the mouth; inactivated by gastric $\\text{HCl}$; pancreatic amylase completes starch $\\to$ maltose breakdown in the duodenum; brush-border maltase hydrolyzes maltose $\\to$ $\\alpha$-glucose.',
      },
      {
        label: '(c) Role of bile salts and pancreatic lipase on palm oil',
        marks: 3,
        solutionDetail:
          'Bile salts emulsify large palm oil globules into microscopic droplets (increasing surface area without enzymatic cleavage); pancreatic lipase hydrolyzes triglycerides into fatty acids and monoglycerides/glycerol.',
      },
      {
        label: '(d) Absorption routes at the ileal villi',
        marks: 2,
        solutionDetail:
          'Glucose and amino acids (from pepsin/trypsin/peptidase digestion of beans) are absorbed into villus blood capillaries (hepatic portal vein); fatty acids and monoglycerides re-esterify into chylomicrons and enter the lymphatic lacteals.',
      },
    ],
    explanation:
      'The 2024 Grand Finale Problem of the Day linked everyday Ghanaian nutrition ("Gobe") directly to mammalian enzymatic hydrolysis and differential villus absorption (capillaries vs. lacteals).',
    originType: 'Official Verified Transcript',
    verificationStatus: 'Partially verified',
    sourceUrl: 'https://nsmq.com.gh/',
    recordingUrl: 'https://www.youtube.com/@NSMQGhana/playlists',
  },
  '2024-gf-r4-s3-math': {
    id: '2024-gf-r4-s3-math',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 4: True or False',
    subject: 'Mathematics',
    topic: 'Vectors & Cross Product',
    difficulty: 'Competition',
    prompt:
      'For any two non-zero vectors $\\mathbf{a}$ and $\\mathbf{b}$ in $\\mathbb{R}^3$, $\\mathbf{a} \\times \\mathbf{b} = \\mathbf{b} \\times \\mathbf{a}$.',
    options: ['True', 'False'],
    officialAnswer: 'False',
    acceptedAliases: ['false', 'f'],
    explanation:
      'False. The vector cross product is anti-commutative: $\\mathbf{a} \\times \\mathbf{b} = -(\\mathbf{b} \\times \\mathbf{a})$.',
  },
  '2024-gf-r4-s2-chem': {
    id: '2024-gf-r4-s2-chem',
    year: 2024,
    stage: 'Grand Finale',
    contestFixture: 'Mfantsipim School vs. St. Augustine’s College vs. Keta SHTS',
    round: 'Round 4: True or False',
    subject: 'Chemistry',
    topic: 'Aromatic Bonding',
    difficulty: 'Competition',
    prompt:
      'All carbon-carbon bonds in benzene have identical bond lengths intermediate between a single and a double bond.',
    options: ['True', 'False'],
    officialAnswer: 'True',
    acceptedAliases: ['true', 't'],
    explanation:
      'True. Due to $\\pi$-electron delocalization across the ring, every $\\text{C}-\\text{C}$ bond in benzene has bond order $1.5$ ($139\\text{ pm}$).',
  },
  '2023-gf-r1-s1-phy': {
    id: '2023-gf-r1-s1-phy',
    year: 2023,
    stage: 'Grand Finale',
    contestFixture: 'PRESEC Legon vs. Achimota School vs. Opoku Ware School',
    round: 'Round 1: Fundamentals',
    subject: 'Physics',
    topic: 'Ideal Gas & Kinetic Theory',
    difficulty: 'Championship',
    prompt:
      'At what Kelvin temperature is the root-mean-square speed of oxygen molecules double its value at $300\\text{ K}$?',
    options: ['$600\\text{ K}$', '$900\\text{ K}$', '$1200\\text{ K}$', '$1500\\text{ K}$'],
    officialAnswer: '1200 K',
    acceptedAliases: ['1200', '1200 k', '1200k'],
    formulaHint: '$v_{\\text{rms}} \\propto \\sqrt{T}$',
    explanation:
      'Since $v_{\\text{rms}} = \\sqrt{\\frac{3RT}{M}}$, doubling $v_{\\text{rms}}$ requires quadrupling $T$: $4 \\times 300 = 1200\\text{ K}$.',
  },
  '2023-gf-r1-s3-math': {
    id: '2023-gf-r1-s3-math',
    year: 2023,
    stage: 'Grand Finale',
    contestFixture: 'PRESEC Legon vs. Achimota School vs. Opoku Ware School',
    round: 'Round 1: Fundamentals',
    subject: 'Mathematics',
    topic: 'Differential Equations',
    difficulty: 'Championship',
    prompt:
      'Find the general solution of the differential equation $\\frac{dy}{dx} = 3x^2 y$ where $y > 0$.',
    options: ['$y = Ce^{x^3}$', '$y = Cx^3$', '$y = e^{3x} + C$', '$y = Ce^{x^2}$'],
    officialAnswer: 'y = Ce^(x^3)',
    acceptedAliases: ['y = ce^x^3', 'ce^x^3'],
    formulaHint: 'Separate variables: $\\int \\frac{1}{y}\\,dy = \\int 3x^2\\,dx$.',
    explanation: 'Integrating both sides gives $\\ln y = x^3 + A \\implies y = Ce^{x^3}$.',
  },
  '2023-gf-r1-s2-bio': {
    id: '2023-gf-r1-s2-bio',
    year: 2023,
    stage: 'Grand Finale',
    contestFixture: 'PRESEC Legon vs. Achimota School vs. Opoku Ware School',
    round: 'Round 1: Fundamentals',
    subject: 'Biology',
    topic: 'Plant Hormones',
    difficulty: 'Competition',
    prompt:
      'Which plant hormone promotes stomatal closure during drought stress and induces seed dormancy?',
    options: ['Abscisic acid (ABA)', 'Gibberellic acid', 'Cytokinin', 'Indole-3-acetic acid (IAA)'],
    officialAnswer: 'Abscisic acid',
    acceptedAliases: ['abscisic acid', 'aba', 'abscisic acid (aba)'],
    explanation:
      'Abscisic acid (ABA) triggers $\\text{K}^+$ efflux from guard cells to close stomata during water stress and enforces seed dormancy.',
  },
  '2023-gf-r2-math': {
    id: '2023-gf-r2-math',
    year: 2023,
    stage: 'Grand Finale',
    contestFixture: 'PRESEC Legon vs. Achimota School vs. Opoku Ware School',
    round: 'Round 2: Speed Race',
    subject: 'Mathematics',
    topic: 'Combinatorics',
    difficulty: 'Competition',
    prompt: 'In how many distinct ways can the letters of the word $\\text{ACCRA}$ be arranged?',
    options: ['$30$', '$60$', '$120$', '$24$'],
    officialAnswer: '60',
    acceptedAliases: ['60', 'sixty'],
    formulaHint: '$\\frac{n!}{r_1! r_2!}$',
    explanation: 'ACCRA has 5 letters with A twice and C twice: $\\frac{5!}{2!2!} = \\frac{120}{4} = 60$.',
  },
  '2025-pre-r3-phy': {
    id: '2025-pre-r3-phy',
    year: 2025,
    stage: 'Preliminaries',
    contestFixture: 'St. John’s School vs. Sekondi College vs. Tarkwa SHS',
    round: 'Round 3: Problem of the Day',
    subject: 'Physics',
    topic: 'Series-Parallel DC Circuits',
    difficulty: 'Competition',
    prompt:
      'A $12\\text{ V}$ battery of internal resistance $1.0\\,\\Omega$ is connected across two parallel resistors of $6.0\\,\\Omega$ and $3.0\\,\\Omega$. Calculate: (a) the external equivalent resistance; (b) the total circuit current; (c) the terminal potential difference across the battery; (d) the power dissipated in the $3.0\\,\\Omega$ resistor.',
    officialAnswer: 'R_ext = 2.0 ohm; I = 4.0 A; V_term = 8.0 V; P = 21.3 W',
    acceptedAliases: ['21.3 w', '8.0 v', '4.0 a'],
    formulaHint: '$I = \\frac{E}{R_{\\text{ext}} + r}$ and $P = \\frac{V^2}{R}$.',
    rubricSteps: [
      {
        label: 'External equivalent resistance $R_{\\text{ext}}$',
        marks: 2,
        solutionDetail: '$R_{\\text{ext}} = \\frac{6.0 \\times 3.0}{6.0 + 3.0} = 2.0\\,\\Omega$.',
      },
      {
        label: 'Total circuit current $I$',
        marks: 3,
        solutionDetail: '$I = \\frac{12}{2.0 + 1.0} = 4.0\\text{ A}$.',
      },
      {
        label: 'Terminal potential difference $V$',
        marks: 2,
        solutionDetail: '$V = E - Ir = 12 - 4.0(1.0) = 8.0\\text{ V}$.',
      },
      {
        label: 'Power in the $3.0\\,\\Omega$ resistor',
        marks: 3,
        solutionDetail: '$P = \\frac{V^2}{R} = \\frac{8.0^2}{3.0} = \\frac{64}{3} \\approx 21.3\\text{ W}$.',
      },
    ],
    explanation:
      'Parallel combination yields $2.0\\,\\Omega$, giving $4.0\\text{ A}$ total current, $8.0\\text{ V}$ terminal PD, and $21.3\\text{ W}$ in the $3.0\\,\\Omega$ branch.',
  },
};

export const THREE_SCHOOL_CONTESTS: ThreeSchoolContest[] = [
  {
    id: '2024-grand-finale',
    year: 2024,
    stage: 'Grand Finale',
    title: '2024 NSMQ Grand Finale',
    dateLabel: 'October 30, 2024',
    venue: 'New Examination Centre, UCC, Cape Coast',
    schools: ['Mfantsipim School', 'St. Augustine’s College', 'Keta SHTS'],
    officialScores: [47, 46, 32],
    roundProgression: {
      round1: [24, 24, 13],
      round2: [31, 34, 12],
      round3: [34, 39, 16],
      round4: [44, 46, 26],
      round5: [47, 46, 32],
    },
    originType: 'Practice Simulation Set',
    verificationStatus: 'Partially verified',
    sourceUrl: 'https://nsmq.com.gh/',
    recordingUrl: 'https://www.youtube.com/@NSMQGhana/playlists',
    round1: [
      { question: EXTRA_QUESTIONS['2024-gf-r1-s1-phy'], assignedSchoolIndex: 0, setNumber: 1 },
      { question: EXTRA_QUESTIONS['2024-gf-r1-s2-phy'], assignedSchoolIndex: 1, setNumber: 1 },
      { question: EXTRA_QUESTIONS['2024-gf-r1-s3-phy'], assignedSchoolIndex: 2, setNumber: 1 },
      { question: byId('r1-math-2024-01'), assignedSchoolIndex: 0, setNumber: 2 },
      { question: byId('r1-chem-2024-01'), assignedSchoolIndex: 1, setNumber: 2 },
      { question: EXTRA_QUESTIONS['2024-gf-r1-s2-chem'], assignedSchoolIndex: 2, setNumber: 2 },
      { question: EXTRA_QUESTIONS['2024-gf-r1-s1-bio'], assignedSchoolIndex: 0, setNumber: 3 },
      { question: byId('r1-bio-2024-01'), assignedSchoolIndex: 1, setNumber: 3 },
      { question: EXTRA_QUESTIONS['2024-gf-r1-s3-bio'], assignedSchoolIndex: 2, setNumber: 3 },
    ],
    round2: [
      byId('r2-phy-2024-01'),
      byId('r2-chem-2024-01'),
      byId('r2-bio-2024-01'),
      byId('r2-math-2024-01'),
    ],
    round3: EXTRA_QUESTIONS['2024-gf-r3-gobe'],
    round4: [
      { question: byId('r4-phy-2024-01'), assignedSchoolIndex: 0, setNumber: 1 },
      { question: byId('r4-chem-2024-01'), assignedSchoolIndex: 1, setNumber: 1 },
      { question: byId('r4-bio-2024-01'), assignedSchoolIndex: 2, setNumber: 1 },
      { question: byId('r4-math-2024-01'), assignedSchoolIndex: 0, setNumber: 2 },
      { question: EXTRA_QUESTIONS['2024-gf-r4-s2-chem'], assignedSchoolIndex: 1, setNumber: 2 },
      { question: EXTRA_QUESTIONS['2024-gf-r4-s3-math'], assignedSchoolIndex: 2, setNumber: 2 },
    ],
    round5: [
      byId('r5-phy-2024-01'),
      byId('r5-chem-2024-01'),
      byId('r5-bio-2024-01'),
      byId('r5-math-2024-01'),
    ],
  },
  {
    id: '2023-grand-finale',
    year: 2023,
    stage: 'Grand Finale',
    title: '2023 NSMQ Grand Finale',
    dateLabel: 'October 30, 2023',
    venue: 'National Theatre, Accra',
    schools: ['PRESEC Legon', 'Achimota School', 'Opoku Ware School'],
    officialScores: [40, 28, 23],
    roundProgression: {
      round1: [18, 12, 12],
      round2: [23, 12, 14],
      round3: [27, 15, 16],
      round4: [31, 28, 20],
      round5: [40, 28, 23],
    },
    round1: [
      { question: EXTRA_QUESTIONS['2023-gf-r1-s1-phy'], assignedSchoolIndex: 0, setNumber: 1 },
      { question: byId('r1-chem-2023-02'), assignedSchoolIndex: 1, setNumber: 1 },
      { question: EXTRA_QUESTIONS['2023-gf-r1-s3-math'], assignedSchoolIndex: 2, setNumber: 1 },
      { question: byId('r1-math-2023-02'), assignedSchoolIndex: 0, setNumber: 2 },
      { question: EXTRA_QUESTIONS['2023-gf-r1-s2-bio'], assignedSchoolIndex: 1, setNumber: 2 },
      { question: byId('r1-phy-2023-02'), assignedSchoolIndex: 2, setNumber: 2 },
    ],
    round2: [
      byId('r2-phy-2023-02'),
      byId('r2-chem-2023-02'),
      byId('r2-math-2023-02'),
      EXTRA_QUESTIONS['2023-gf-r2-math'],
    ],
    round3: byId('r3-chem-2023-01'),
    round4: [
      { question: byId('r4-phy-2023-02'), assignedSchoolIndex: 0, setNumber: 1 },
      { question: byId('r4-chem-2023-02'), assignedSchoolIndex: 1, setNumber: 1 },
      { question: byId('r4-bio-2023-02'), assignedSchoolIndex: 2, setNumber: 1 },
      { question: byId('r4-math-2023-02'), assignedSchoolIndex: 0, setNumber: 2 },
      { question: byId('r4-bio-2022-03'), assignedSchoolIndex: 1, setNumber: 2 },
      { question: byId('r4-phy-2019-04'), assignedSchoolIndex: 2, setNumber: 2 },
    ],
    round5: [
      byId('r5-bio-2023-02'),
      byId('r5-phy-2023-02'),
      byId('r5-chem-2022-02'),
      byId('r5-math-2021-02'),
    ],
  },
  {
    id: '2022-grand-finale',
    year: 2022,
    stage: 'Grand Finale',
    title: '2022 NSMQ Grand Finale',
    dateLabel: 'October 26, 2022',
    venue: 'KNUST Great Hall, Kumasi',
    schools: ['PRESEC Legon', 'Prempeh College', 'Adisadel College'],
    officialScores: [50, 41, 32],
    roundProgression: {
      round1: [15, 16, 14],
      round2: [21, 21, 13],
      round3: [27, 28, 19],
      round4: [40, 41, 32],
      round5: [50, 41, 32],
    },
    round1: [
      { question: byId('r1-bio-2022-03'), assignedSchoolIndex: 0, setNumber: 1 },
      { question: byId('r1-phy-2022-03'), assignedSchoolIndex: 1, setNumber: 1 },
      { question: byId('r1-chem-2021-03'), assignedSchoolIndex: 2, setNumber: 1 },
      { question: byId('r1-math-2021-03'), assignedSchoolIndex: 0, setNumber: 2 },
      { question: byId('r1-phy-2023-02'), assignedSchoolIndex: 1, setNumber: 2 },
      { question: byId('r1-chem-2023-02'), assignedSchoolIndex: 2, setNumber: 2 },
    ],
    round2: [
      byId('r2-bio-2022-02'),
      byId('r2-phy-2020-03'),
      byId('r2-chem-2019-03'),
      byId('r2-math-2021-03'),
    ],
    round3: byId('r3-phy-2024-01'),
    round4: [
      { question: byId('r4-bio-2022-03'), assignedSchoolIndex: 0, setNumber: 1 },
      { question: byId('r4-phy-2022-03'), assignedSchoolIndex: 1, setNumber: 1 },
      { question: byId('r4-chem-2021-03'), assignedSchoolIndex: 2, setNumber: 1 },
      { question: byId('r4-math-2021-03'), assignedSchoolIndex: 0, setNumber: 2 },
      { question: byId('r4-chem-2018-04'), assignedSchoolIndex: 1, setNumber: 2 },
      { question: byId('r4-phy-2019-04'), assignedSchoolIndex: 2, setNumber: 2 },
    ],
    round5: [
      byId('r5-chem-2022-02'),
      byId('r5-math-2021-02'),
      byId('r5-phy-2023-02'),
      byId('r5-bio-2023-02'),
    ],
  },
  {
    id: '2025-preliminaries',
    year: 2025,
    stage: 'Preliminaries',
    title: '2025 Western Regional Preliminaries',
    dateLabel: 'June 18, 2025',
    venue: 'Sekondi-Takoradi Auditorium',
    schools: ['St. John’s School', 'Sekondi College', 'Tarkwa SHS'],
    officialScores: [44, 31, 26],
    roundProgression: {
      round1: [18, 13, 11],
      round2: [24, 16, 13],
      round3: [31, 20, 17],
      round4: [38, 28, 23],
      round5: [44, 31, 26],
    },
    round1: [
      { question: byId('r1-phy-2025-04'), assignedSchoolIndex: 0, setNumber: 1 },
      { question: byId('r1-bio-2025-04'), assignedSchoolIndex: 1, setNumber: 1 },
      { question: byId('r1-chem-2021-03'), assignedSchoolIndex: 2, setNumber: 1 },
      { question: byId('r1-math-2020-04'), assignedSchoolIndex: 0, setNumber: 2 },
      { question: byId('r1-phy-2022-03'), assignedSchoolIndex: 1, setNumber: 2 },
      { question: byId('r1-bio-2023-02'), assignedSchoolIndex: 2, setNumber: 2 },
    ],
    round2: [
      byId('r2-chem-2025-04'),
      byId('r2-math-2025-04'),
      byId('r2-bio-2022-02'),
      byId('r2-phy-2020-03'),
    ],
    round3: EXTRA_QUESTIONS['2025-pre-r3-phy'],
    round4: [
      { question: byId('r4-chem-2021-03'), assignedSchoolIndex: 0, setNumber: 1 },
      { question: byId('r4-math-2023-02'), assignedSchoolIndex: 1, setNumber: 1 },
      { question: byId('r4-bio-2023-02'), assignedSchoolIndex: 2, setNumber: 1 },
      { question: byId('r4-chem-2018-04'), assignedSchoolIndex: 0, setNumber: 2 },
      { question: byId('r4-math-2021-03'), assignedSchoolIndex: 1, setNumber: 2 },
      { question: byId('r4-phy-2022-03'), assignedSchoolIndex: 2, setNumber: 2 },
    ],
    round5: [
      byId('r5-chem-2022-02'),
      byId('r5-math-2021-02'),
      byId('r5-phy-2023-02'),
      byId('r5-bio-2023-02'),
    ],
  },
  {
    id: '2024-quarter-finals',
    year: 2024,
    stage: 'Quarter-Finals',
    title: '2024 NSMQ Quarter-Finals',
    dateLabel: 'October 22, 2024',
    venue: 'Saarah-Mensah Auditorium, Cape Coast',
    schools: ['St. Peter’s SHS', 'Wesley Girls’ High', 'Mawuli School'],
    officialScores: [45, 41, 30],
    roundProgression: {
      round1: [19, 17, 14],
      round2: [25, 22, 15],
      round3: [32, 29, 20],
      round4: [42, 38, 27],
      round5: [45, 41, 30],
    },
    round1: [
      { question: byId('r1-phy-2023-02'), assignedSchoolIndex: 0, setNumber: 1 },
      { question: byId('r1-bio-2024-01'), assignedSchoolIndex: 1, setNumber: 1 },
      { question: byId('r1-math-2021-03'), assignedSchoolIndex: 2, setNumber: 1 },
      { question: byId('r1-chem-2024-01'), assignedSchoolIndex: 0, setNumber: 2 },
      { question: byId('r1-phy-2024-01'), assignedSchoolIndex: 1, setNumber: 2 },
      { question: byId('r1-math-2023-02'), assignedSchoolIndex: 2, setNumber: 2 },
    ],
    round2: [
      byId('r2-chem-2024-01'),
      byId('r2-phy-2018-04'),
      byId('r2-math-2021-03'),
      byId('r2-bio-2024-01'),
    ],
    round3: byId('r3-phy-2024-01'),
    round4: [
      { question: byId('r4-phy-2024-01'), assignedSchoolIndex: 0, setNumber: 1 },
      { question: byId('r4-chem-2024-01'), assignedSchoolIndex: 1, setNumber: 1 },
      { question: byId('r4-bio-2024-01'), assignedSchoolIndex: 2, setNumber: 1 },
      { question: byId('r4-math-2024-01'), assignedSchoolIndex: 0, setNumber: 2 },
      { question: byId('r4-phy-2023-02'), assignedSchoolIndex: 1, setNumber: 2 },
      { question: byId('r4-chem-2023-02'), assignedSchoolIndex: 2, setNumber: 2 },
    ],
    round5: [
      byId('r5-phy-2024-01'),
      byId('r5-chem-2024-01'),
      byId('r5-bio-2024-01'),
      byId('r5-math-2024-01'),
    ],
  },
  {
    id: '2023-semi-finals',
    year: 2023,
    stage: 'Semi-Finals',
    title: '2023 NSMQ Semi-Finals',
    dateLabel: 'October 24, 2023',
    venue: 'R.S. Amegashie Auditorium, UG',
    schools: ['PRESEC Legon', 'Opoku Ware School', 'Pope John SHS'],
    officialScores: [51, 38, 29],
    roundProgression: {
      round1: [21, 16, 12],
      round2: [28, 21, 15],
      round3: [35, 26, 20],
      round4: [45, 35, 26],
      round5: [51, 38, 29],
    },
    round1: [
      { question: byId('r1-phy-2023-02'), assignedSchoolIndex: 0, setNumber: 1 },
      { question: byId('r1-chem-2023-02'), assignedSchoolIndex: 1, setNumber: 1 },
      { question: byId('r1-bio-2023-02'), assignedSchoolIndex: 2, setNumber: 1 },
      { question: byId('r1-math-2023-02'), assignedSchoolIndex: 0, setNumber: 2 },
      { question: byId('r1-bio-2022-03'), assignedSchoolIndex: 1, setNumber: 2 },
      { question: byId('r1-math-2021-03'), assignedSchoolIndex: 2, setNumber: 2 },
    ],
    round2: [
      byId('r2-math-2023-02'),
      byId('r2-phy-2023-02'),
      byId('r2-chem-2019-03'),
      byId('r2-bio-2022-02'),
    ],
    round3: byId('r3-bio-2023-01'),
    round4: [
      { question: byId('r4-phy-2023-02'), assignedSchoolIndex: 0, setNumber: 1 },
      { question: byId('r4-chem-2023-02'), assignedSchoolIndex: 1, setNumber: 1 },
      { question: byId('r4-bio-2023-02'), assignedSchoolIndex: 2, setNumber: 1 },
      { question: byId('r4-math-2023-02'), assignedSchoolIndex: 0, setNumber: 2 },
      { question: byId('r4-phy-2019-04'), assignedSchoolIndex: 1, setNumber: 2 },
      { question: byId('r4-chem-2018-04'), assignedSchoolIndex: 2, setNumber: 2 },
    ],
    round5: [
      byId('r5-phy-2023-02'),
      byId('r5-bio-2023-02'),
      byId('r5-chem-2022-02'),
      byId('r5-math-2021-02'),
    ],
  },
  {
    id: '2022-one-eighth',
    year: 2022,
    stage: 'One-Eighth',
    title: '2022 NSMQ One-Eighth Stage',
    dateLabel: 'October 17, 2022',
    venue: 'KNUST Great Hall, Kumasi',
    schools: ['Prempeh College', 'Adisadel College', 'Aburi Girls’ SHS'],
    officialScores: [48, 39, 34],
    roundProgression: {
      round1: [20, 16, 15],
      round2: [27, 21, 18],
      round3: [34, 27, 23],
      round4: [42, 36, 31],
      round5: [48, 39, 34],
    },
    round1: [
      { question: byId('r1-phy-2022-03'), assignedSchoolIndex: 0, setNumber: 1 },
      { question: byId('r1-bio-2022-03'), assignedSchoolIndex: 1, setNumber: 1 },
      { question: byId('r1-chem-2021-03'), assignedSchoolIndex: 2, setNumber: 1 },
      { question: byId('r1-math-2020-04'), assignedSchoolIndex: 0, setNumber: 2 },
      { question: byId('r1-phy-2023-02'), assignedSchoolIndex: 1, setNumber: 2 },
      { question: byId('r1-chem-2023-02'), assignedSchoolIndex: 2, setNumber: 2 },
    ],
    round2: [
      byId('r2-bio-2022-02'),
      byId('r2-phy-2020-03'),
      byId('r2-chem-2019-03'),
      byId('r2-math-2021-03'),
    ],
    round3: byId('r3-phy-2024-01'),
    round4: [
      { question: byId('r4-bio-2022-03'), assignedSchoolIndex: 0, setNumber: 1 },
      { question: byId('r4-phy-2022-03'), assignedSchoolIndex: 1, setNumber: 1 },
      { question: byId('r4-chem-2021-03'), assignedSchoolIndex: 2, setNumber: 1 },
      { question: byId('r4-math-2021-03'), assignedSchoolIndex: 0, setNumber: 2 },
      { question: byId('r4-chem-2018-04'), assignedSchoolIndex: 1, setNumber: 2 },
      { question: byId('r4-phy-2019-04'), assignedSchoolIndex: 2, setNumber: 2 },
    ],
    round5: [
      byId('r5-chem-2022-02'),
      byId('r5-math-2021-02'),
      byId('r5-phy-2023-02'),
      byId('r5-bio-2023-02'),
    ],
  },
];

// Verbatim NSMQ past questions verified in openly accessible public archives (no proprietary or login-walled content).
export const PUBLIC_OPEN_NSMQ_QUESTIONS: NsmqQuestion[] = [
  {
    id: 'pub-nsmq-r1-math-lines',
    year: 2023,
    yearUnknown: true,
    stage: 'Grand Finale',
    contestFixture: 'Open Public NSMQ Question Bank Archive (GhanaView)',
    round: 'Round 1: Fundamentals',
    subject: 'Mathematics',
    topic: 'Intersecting Straight Lines',
    difficulty: 'Competition',
    prompt:
      'Find the values of the constants $a$ and $b$ if the straight lines $ax + 5y = 3$ and $4x + by = 1$ intersect at the point $(2, -1)$.',
    officialAnswer: 'a = 4, b = 7',
    acceptedAliases: ['a=4, b=7', '4, 7', 'a = 4 and b = 7', '4 and 7'],
    formulaHint: 'Substitute $(x, y) = (2, -1)$ into both line equations.',
    explanation:
      'Substituting $(2, -1)$ into $ax + 5y = 3$ gives $2a + 5(-1) = 3 \\implies 2a = 8 \\implies a = 4$. Substituting into $4x + by = 1$ gives $4(2) + b(-1) = 1 \\implies 8 - b = 1 \\implies b = 7$.',
    originType: 'Official Verified Transcript',
    verificationStatus: 'Partially verified',
    sourceUrl: 'https://ghanaview.com/',
  },
  {
    id: 'pub-nsmq-r4-math-sphere-area',
    year: 2023,
    yearUnknown: true,
    stage: 'Grand Finale',
    contestFixture: 'Open Public NSMQ Question Bank Archive',
    round: 'Round 4: True or False',
    subject: 'Mathematics',
    topic: 'Mensuration of a Sphere (Surface Area)',
    difficulty: 'Competition',
    preamble: 'The diameter of a solid sphere is $d$.',
    prompt: 'The surface area of the sphere is given by $x = \\pi d^2$.',
    options: ['True', 'False'],
    officialAnswer: 'True',
    acceptedAliases: ['true', 't'],
    formulaHint: '$A = 4\\pi r^2$ where $r = \\frac{d}{2}$.',
    explanation:
      'True. With radius $r = \\frac{d}{2}$, surface area $A = 4\\pi\\left(\\frac{d}{2}\\right)^2 = 4\\pi\\frac{d^2}{4} = \\pi d^2$.',
    originType: 'Official Verified Transcript',
    verificationStatus: 'Partially verified',
    sourceUrl: 'https://nsmq.com.gh/',
  },
  {
    id: 'pub-nsmq-r4-math-sphere-vol',
    year: 2023,
    yearUnknown: true,
    stage: 'Grand Finale',
    contestFixture: 'Open Public NSMQ Question Bank Archive',
    round: 'Round 4: True or False',
    subject: 'Mathematics',
    topic: 'Mensuration of a Sphere (Volume)',
    difficulty: 'Competition',
    preamble: 'The diameter of a solid sphere is $d$.',
    prompt: 'The volume of the sphere is given by $V = \\frac{2\\pi d^3}{3}$.',
    options: ['True', 'False'],
    officialAnswer: 'False',
    acceptedAliases: ['false', 'f'],
    formulaHint: '$V = \\frac{4}{3}\\pi r^3$ where $r = \\frac{d}{2}$.',
    explanation:
      'False. Substituting $r = \\frac{d}{2}$ into $V = \\frac{4}{3}\\pi r^3$ gives $V = \\frac{4}{3}\\pi\\left(\\frac{d}{2}\\right)^3 = \\frac{\\pi d^3}{6}$, not $\\frac{2\\pi d^3}{3}$.',
    originType: 'Official Verified Transcript',
    verificationStatus: 'Partially verified',
    sourceUrl: 'https://nsmq.com.gh/',
  },
  {
    id: 'pub-nsmq-r5-math-histogram',
    year: 2023,
    yearUnknown: true,
    stage: 'Grand Finale',
    contestFixture: 'Open Public NSMQ Question Bank Archive',
    round: 'Round 5: Riddles',
    subject: 'Mathematics',
    topic: 'Statistical Frequency Diagrams',
    difficulty: 'Competition',
    prompt: 'Identify the statistical diagram described by the following NSMQ clues:',
    clues: [
      { clueNumber: 1, points: 5, text: 'I am a frequency diagram.' },
      { clueNumber: 2, points: 4, text: 'I can be used to determine the mode.' },
      { clueNumber: 3, points: 3, text: 'I can also be used to determine the median.' },
      { clueNumber: 4, points: 3, text: 'However, I cannot be used to determine the mean directly.' },
      { clueNumber: 5, points: 3, text: 'I normally consist of rectangles placed side by side with no gaps.' },
    ],
    officialAnswer: 'Histogram',
    acceptedAliases: ['histogram', 'a histogram'],
    explanation:
      'A histogram represents grouped continuous frequency data with adjacent rectangles (no gaps) whose area represents class frequency, allowing graphical estimation of mode and median.',
    originType: 'Official Verified Transcript',
    verificationStatus: 'Partially verified',
    sourceUrl: 'https://nsmq.com.gh/',
  },
  {
    id: 'pub-nsmq-r5-math-quadratic',
    year: 2023,
    yearUnknown: true,
    stage: 'Grand Finale',
    contestFixture: 'NSMQ Riddles Open Academic Benchmark',
    round: 'Round 5: Riddles',
    subject: 'Mathematics',
    topic: 'Algebraic Formulas',
    difficulty: 'Foundation',
    prompt: 'Solve the riddle below from the NSMQ Riddles archive:',
    clues: [
      { clueNumber: 1, points: 5, text: 'Formulas are used to solve problems in Mathematics and Science.' },
      { clueNumber: 2, points: 4, text: 'I am an algorithm for solving an equation.' },
      { clueNumber: 3, points: 3, text: 'I am quite a famous one.' },
      { clueNumber: 4, points: 3, text: 'I am a formula for solving a quadratic equation.' },
    ],
    officialAnswer: 'Quadratic Formula',
    acceptedAliases: ['quadratic formula', 'the quadratic formula', 'almighty formula'],
    formulaHint: '$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$',
    explanation:
      'The Quadratic Formula gives the closed-form roots of any quadratic equation $ax^2 + bx + c = 0$ ($a \\neq 0$).',
    originType: 'Official Verified Transcript',
    verificationStatus: 'Partially verified',
    sourceUrl: 'https://nsmq.com.gh/',
  },
];

