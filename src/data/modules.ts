import { StudyModule } from '../types/nsmq';

export const STUDY_MODULES: StudyModule[] = [
  {
    id: 'phy-mechanics-projectiles',
    subject: 'Physics',
    title: 'Kinematics, Projectiles & Circular Motion',
    subtitle: 'High-speed range calculations, vertical motion symmetry, and centripetal dynamics',
    estimatedMinutes: 25,
    highYieldTopics: ['Projectile Range & Max Height', 'Relative Velocity', 'Centripetal Force', 'Work-Energy Theorem'],
    summary:
      'In Rounds 1 and 2, projectile questions almost always test complementary angles ($\theta$ and $90^\\circ - \\theta$), ratio of maximum height to range, or kinetic energy at the peak of flight.',
    keyFormulas: [
      {
        label: 'Horizontal Range',
        latex: 'R = \\frac{u^2 \\sin(2\\theta)}{g}',
        note: 'Maximum when $\\theta = 45^\\circ$; identical for $\\theta$ and $90^\\circ - \\theta$.',
      },
      {
        label: 'Maximum Height',
        latex: 'H = \\frac{u^2 \\sin^2\\theta}{2g}',
        note: 'Vertical velocity $v_y = 0$ at peak, while $v_x = u\\cos\\theta$ remains constant.',
      },
      {
        label: 'Height-to-Range Ratio',
        latex: '\\frac{H}{R} = \\frac{\\tan\\theta}{4}',
        note: 'Instant shortcut: if $R = 4H$, then $\\theta = 45^\\circ$.',
      },
    ],
    round4Trap: {
      statement:
        'A projectile launched at $30^\\circ$ to the horizontal has zero acceleration at the highest point of its trajectory.',
      verdict: 'False',
      reason:
        'Only the vertical component of velocity ($v_y$) is zero at the apex. Gravitational acceleration $g \\approx 9.8\\text{ m s}^{-2}$ acts downward throughout the flight.',
    },
    contestantStrategy:
      'Keep $g = 10\\text{ m s}^{-2}$ unless the quizmistress specifies $9.8\\text{ m s}^{-2}$, and memorize $u\\cos\\theta$ for energy at the apex: $KE_{\\text{peak}} = KE_0 \\cos^2\\theta$.',
  },
  {
    id: 'phy-optics-modern',
    subject: 'Physics',
    title: 'Optics, Waves & Photoelectric Physics',
    subtitle: 'Thin lens sign conventions, Doppler shifts, and Einstein photoelectric thresholds',
    estimatedMinutes: 20,
    highYieldTopics: ['Thin Lens Formula', 'Prism Deviation', 'Standing Waves on Strings', 'Work Function'],
    summary:
      'NSMQ Round 5 riddles frequently target optical phenomena (total internal reflection, dispersion, Brewster angle) while Round 2 drills thin lens focal length and de Broglie wavelength ratios.',
    keyFormulas: [
      {
        label: 'Thin Lens Equation',
        latex: '\\frac{1}{f} = \\frac{1}{u} + \\frac{1}{v}',
        note: 'Real-is-positive convention: diverging lens has $f < 0$.',
      },
      {
        label: 'Photoelectric Equation',
        latex: 'K_{\\max} = hf - \\Phi = eV_s',
        note: 'Stopping potential $V_s$ depends on frequency, never light intensity.',
      },
      {
        label: 'Fundamental String Frequency',
        latex: 'f_1 = \\frac{1}{2L}\\sqrt{\\frac{T}{\\mu}}',
        note: 'Doubling tension $T$ by 4x doubles the fundamental frequency.',
      },
    ],
    round4Trap: {
      statement:
        'Increasing the intensity of monochromatic light above the threshold frequency increases the maximum kinetic energy of emitted photoelectrons.',
      verdict: 'False',
      reason:
        'Higher intensity increases the number of photons per second (photocurrent), whereas maximum kinetic energy depends strictly on photon frequency $f$.',
    },
    contestantStrategy:
      'When solving $eV_s = hc/\\lambda - \\Phi$, remember $hc \\approx 1240\\text{ eV}\\cdot\\text{nm}$ for rapid Speed Race estimates.',
  },
  {
    id: 'chem-stoichiometry-equilibrium',
    subject: 'Chemistry',
    title: 'Stoichiometry, Titration & Chemical Equilibrium',
    subtitle: 'Limiting reagents, pH buffer shifts, and Le Chatelier response rules',
    estimatedMinutes: 25,
    highYieldTopics: ['Mole Ratio Titration', 'Henderson-Hasselbalch', 'Kp vs Kc', 'Solubility Product Ksp'],
    summary:
      'Volumetric analysis and equilibrium constants form the backbone of Chemistry Round 3 Problem of the Day. Precision with stoichiometric coefficients ($n_a/n_b$) avoids lost marks.',
    keyFormulas: [
      {
        label: 'Titration Equation',
        latex: '\\frac{C_a V_a}{C_b V_b} = \\frac{n_a}{n_b}',
        note: 'Watch diprotic acids ($\\text{H}_2\\text{SO}_4$) vs monoprotic bases ($\\text{NaOH}$).',
      },
      {
        label: 'Relation Between Kp and Kc',
        latex: 'K_p = K_c(RT)^{\\Delta n}',
        note: '$\\Delta n = \\text{moles of gaseous products} - \\text{moles of gaseous reactants}$.',
      },
      {
        label: 'Buffer pH Equation',
        latex: '\\text{pH} = \\text{p}K_a + \\log_{10}\\left(\\frac{[\\text{A}^-]}{[\\text{HA}]}\\right)',
        note: 'At half-equivalence point, $[\\text{A}^-] = [\\text{HA}]$ so $\\text{pH} = \\text{p}K_a$.',
      },
    ],
    round4Trap: {
      statement:
        'Adding a catalyst to a reversible reaction at equilibrium increases the value of the equilibrium constant $K_c$.',
      verdict: 'False',
      reason:
        'A catalyst lowers activation energy equally for forward and reverse reactions, reaching equilibrium faster without changing $K_c$. Only temperature alters $K_c$.',
    },
    contestantStrategy:
      'In $K_{sp}$ drills, express molar solubility $s$ carefully: for $\\text{CaF}_2$, $K_{sp} = 4s^3$; for $\\text{Ag}_2\\text{CrO}_4$, $K_{sp} = 4s^3$; for $\\text{Al(OH)}_3$, $K_{sp} = 27s^4$.',
  },
  {
    id: 'chem-organic-electrochem',
    subject: 'Chemistry',
    title: 'Organic Mechanisms & Electrochemistry',
    subtitle: 'IUPAC nomenclature, isomer counting, Faraday laws, and Nernst cell potentials',
    estimatedMinutes: 20,
    highYieldTopics: ['Functional Group Tests', 'Faraday First & Second Laws', 'Standard Electrode Potentials', 'Hybridization'],
    summary:
      'Expect rapid identification of Tollens, Lucas, and iodoform reagents in Speed Race, alongside Faraday mass-deposited calculations using $Q = It$.',
    keyFormulas: [
      {
        label: 'Faraday Electrolysis Mass',
        latex: 'm = \\frac{M I t}{z F}',
        note: '$F \\approx 96500\\text{ C mol}^{-1}$; $z$ is electrons transferred per ion.',
      },
      {
        label: 'Standard Cell EMF',
        latex: 'E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}',
        note: 'Spontaneous galvanic reaction requires $E^\\circ_{\\text{cell}} > 0$.',
      },
      {
        label: 'Degree of Unsaturation',
        latex: '\\text{DoU} = C + 1 - \\frac{H + X - N}{2}',
        note: 'Instantly finds total rings + $\\pi$ bonds from molecular formula.',
      },
    ],
    round4Trap: {
      statement:
        'During the electrolysis of concentrated aqueous sodium chloride using inert electrodes, sodium metal is deposited at the cathode.',
      verdict: 'False',
      reason:
        'Water is reduced preferentially over $\\text{Na}^+$ ions at the cathode, liberating $\\text{H}_2$ gas and leaving $\\text{OH}^-$ ions in solution.',
    },
    contestantStrategy:
      'Use $\\text{DoU}$ immediately in Round 2 isomer riddles: if a formula has $\\text{DoU} = 4$, suspect a benzene ring first.',
  },
  {
    id: 'bio-genetics-physiology',
    subject: 'Biology',
    title: 'Genetics, Molecular Biology & Respiration',
    subtitle: 'Hardy-Weinberg frequencies, operon regulation, and Bohr oxygen unloading',
    estimatedMinutes: 25,
    highYieldTopics: ['Mendelian & Non-Mendelian Ratios', 'Hardy-Weinberg Equilibrium', 'Bohr Effect & Hemoglobin', 'Glycolysis & Krebs ATP Yield'],
    summary:
      'NSMQ Biology demands precision on enzyme names, organelle specificity (e.g., Succinate dehydrogenase on the inner mitochondrial membrane), and exact Hardy-Weinberg allele frequencies.',
    keyFormulas: [
      {
        label: 'Hardy-Weinberg Alleles',
        latex: 'p + q = 1, \\quad p^2 + 2pq + q^2 = 1',
        note: 'Start from recessive phenotype frequency $q^2$ to solve $q$, then $p = 1 - q$.',
      },
      {
        label: 'Cardiac Output',
        latex: '\\text{CO} = \\text{HR} \\times \\text{SV}',
        note: 'Heart rate (beats/min) multiplied by stroke volume (mL/beat).',
      },
      {
        label: 'Bohr Shift Equilibrium',
        latex: '\\text{Hb}(\\text{O}_2)_4 + \\text{H}^+ \\rightleftharpoons \\text{HbH}^+ + 4\\text{O}_2',
        note: 'Higher $\\text{CO}_2$ lowers blood pH, shifting the curve right to unload $\\text{O}_2$.',
      },
    ],
    round4Trap: {
      statement:
        'All biological catalysts (enzymes) are globular proteins synthesized on ribosomes.',
      verdict: 'False',
      reason:
        'Ribozymes (such as ribosomal RNA peptidyl transferase and self-splicing introns) are catalytic RNA molecules, not proteins.',
    },
    contestantStrategy:
      'In Hardy-Weinberg Speed Race questions, if 16% of a population shows the recessive trait, $q^2 = 0.16 \\implies q = 0.4 \\implies p = 0.6$, so carriers $2pq = 0.48$ (48%).',
  },
  {
    id: 'bio-botany-ecology',
    subject: 'Biology',
    title: 'Plant Physiology, Taxonomy & Ecology',
    subtitle: 'C3 vs C4 photosynthesis, phloem translocation, and ecological pyramids',
    estimatedMinutes: 20,
    highYieldTopics: ['Kranz Anatomy & C4 Cycle', 'Transpiration Pull', 'Bryophytes vs Pteridophytes', 'Nitrogen Cycle Bacteria'],
    summary:
      'High-frequency NSMQ items distinguish PEP carboxylase in C4 mesophyll cells from RuBisCO in bundle sheath cells, alongside exact genera of nitrogen-fixing bacteria.',
    keyFormulas: [
      {
        label: 'Water Potential',
        latex: '\\Psi_w = \\Psi_s + \\Psi_p',
        note: 'Solute potential $\\Psi_s \\le 0$; water flows from higher (less negative) to lower $\\Psi_w$.',
      },
      {
        label: 'Photosynthetic Net Equation',
        latex: '6\\text{CO}_2 + 6\\text{H}_2\\text{O} \\xrightarrow{\\text{light}} \\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2',
        note: 'All evolved $\\text{O}_2$ originates from photolysis of water, not $\\text{CO}_2$.',
      },
    ],
    round4Trap: {
      statement:
        'In C4 plants such as maize, the primary $\\text{CO}_2$ acceptor in mesophyll cells is ribulose-1,5-bisphosphate (RuBP).',
      verdict: 'False',
      reason:
        'In C4 plants, phosphoenolpyruvate (PEP) is the primary $\\text{CO}_2$ acceptor in mesophyll cells via PEP carboxylase; RuBP acts later in bundle sheath cells.',
    },
    contestantStrategy:
      'Memorize nitrogen bacteria roles cold: Nitrosomonas ($\text{NH}_4^+ \\to \\text{NO}_2^-$), Nitrobacter ($\text{NO}_2^- \\to \\text{NO}_3^-$), Rhizobium (symbiotic fixation).',
  },
  {
    id: 'math-calculus-series',
    subject: 'Mathematics',
    title: 'Calculus, Optimization & Sequences',
    subtitle: 'Chain/product derivatives, definite integrals, AP/GP sums, and binomial coefficients',
    estimatedMinutes: 25,
    highYieldTopics: ['Implicit Differentiation', 'Area Between Curves', 'Infinite Geometric Series', 'Binomial Constant Term'],
    summary:
      'Mathematics Speed Race questions prize algebraic shortcuts: Vieta root sums, symmetry of odd/even definite integrals on $[-a, a]$, and binomial term indices.',
    keyFormulas: [
      {
        label: 'Infinite Geometric Sum',
        latex: 'S_\\infty = \\frac{a}{1 - r}, \\quad |r| < 1',
        note: 'Always verify $|r| < 1$ before applying the sum to infinity.',
      },
      {
        label: 'Binomial General Term',
        latex: 'T_{r+1} = \\binom{n}{r} a^{n-r} b^r',
        note: 'Set exponent of $x$ to $0$ to locate the term independent of $x$.',
      },
      {
        label: 'Odd Function Integral Symmetry',
        latex: '\\int_{-a}^{a} f(x)\\,dx = 0 \\quad \\text{if } f(-x) = -f(x)',
        note: 'Eliminates messy integration in symmetric limits instantly.',
      },
    ],
    round4Trap: {
      statement:
        'If $f\'(c) = 0$ at an interior point $c$ of a differentiable function $f$, then $f$ must have a local maximum or local minimum at $x = c$.',
      verdict: 'False',
      reason:
        'Consider $f(x) = x^3$ at $x = 0$: $f\'(0) = 0$, yet $x = 0$ is a horizontal point of inflection, neither a maximum nor a minimum.',
    },
    contestantStrategy:
      'For quadratic roots $\\alpha, \\beta$ of $ax^2+bx+c=0$, recall $\\alpha^2+\\beta^2 = (\\alpha+\\beta)^2 - 2\\alpha\\beta$ to avoid finding the individual roots.',
  },
  {
    id: 'math-trig-matrices',
    subject: 'Mathematics',
    title: 'Trigonometry, Matrices & Coordinate Geometry',
    subtitle: 'Double-angle identities, determinant scaling, circle tangents, and vector dot products',
    estimatedMinutes: 20,
    highYieldTopics: ['Double & Half-Angle Identities', 'Matrix Determinants', 'Equation of Normal/Tangent', 'Circle Chord Geometry'],
    summary:
      'Trigonometric identities appear in almost every contest from Preliminaries to the Grand Finale. Knowing exact surd values and $R\\cos(\\theta - \\alpha)$ maximums wins Speed Race points.',
    keyFormulas: [
      {
        label: 'Harmonic Form Extremum',
        latex: 'a\\cos\\theta + b\\sin\\theta \\in \\left[-\\sqrt{a^2+b^2},\\; \\sqrt{a^2+b^2}\\right]',
        note: 'For $3\\cos\\theta + 4\\sin\\theta$, max value is instantly $\\sqrt{3^2+4^2} = 5$.',
      },
      {
        label: 'Scalar Determinant Scaling',
        latex: '\\det(kA) = k^n \\det(A)',
        note: 'For an $n \\times n$ matrix $A$; watch $n=2$ ($k^2$) vs $n=3$ ($k^3$).',
      },
      {
        label: 'Double Angle Identities',
        latex: '\\cos(2\\theta) = \\cos^2\\theta - \\sin^2\\theta = 1 - 2\\sin^2\\theta = 2\\cos^2\\theta - 1',
        note: 'Essential for simplifying trigonometric integrals.',
      },
    ],
    round4Trap: {
      statement:
        'For any two invertible $2 \\times 2$ matrices $A$ and $B$, $(AB)^{-1} = A^{-1}B^{-1}$.',
      verdict: 'False',
      reason:
        'Matrix inversion reverses multiplication order (socks-and-shoes rule): $(AB)^{-1} = B^{-1}A^{-1}$.',
    },
    contestantStrategy:
      'Keep $3\\text{-}4\\text{-}5$, $5\\text{-}12\\text{-}13$, and $8\\text{-}15\\text{-}17$ Pythagorean triples memorized for instant $a\\cos\\theta + b\\sin\\theta$ bounds and vector magnitudes.',
  },
];
