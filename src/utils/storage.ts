import { UserProgress } from '../types/nsmq';

const STORAGE_KEY = 'ctk_nsmq_genius_progress_v2';
const LEGACY_STORAGE_KEY = 'ctk_nsmq_genius_progress_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  solvedIds: [
    'r1-phy-2024-01',
    'r1-phy-2023-02',
    'r1-chem-2024-01',
    'r1-chem-2023-02',
    'r1-bio-2024-01',
    'r1-bio-2023-02',
    'r1-math-2024-01',
    'r1-math-2023-02',
    'r2-phy-2024-01',
    'r2-chem-2023-02',
    'r2-bio-2024-01',
    'r2-math-2024-01',
    'r4-phy-2024-01',
    'r4-chem-2023-02',
    'r4-bio-2023-02',
    'r4-math-2023-02',
    'r5-phy-2024-01',
    'r5-math-2024-01',
  ],
  correctIds: [
    'r1-phy-2024-01',
    'r1-phy-2023-02',
    'r1-chem-2024-01',
    'r1-bio-2024-01',
    'r1-bio-2023-02',
    'r1-math-2024-01',
    'r1-math-2023-02',
    'r2-phy-2024-01',
    'r2-bio-2024-01',
    'r2-math-2024-01',
    'r4-phy-2024-01',
    'r4-chem-2023-02',
    'r4-bio-2023-02',
    'r4-math-2023-02',
  ],
  bookmarkedIds: ['r3-phy-2024-01', 'r3-math-2024-01', 'r5-bio-2024-01'],
  masteredIds: ['r1-phy-2024-01', 'r1-math-2024-01', 'r4-phy-2024-01'],
  bonusPoints: 2340,
  sessions: [
    {
      id: 'seed-1',
      dateIso: '2026-11-18T15:30:00Z',
      modeLabel: 'Round 2: Speed Race',
      subjectFilter: 'Mathematics',
      score: 18,
      maxScore: 21,
      correctCount: 6,
      totalQuestions: 7,
      avgSeconds: 11.4,
    },
    {
      id: 'seed-2',
      dateIso: '2026-11-19T18:10:00Z',
      modeLabel: 'Round 4: True or False',
      subjectFilter: 'All',
      score: 14,
      maxScore: 18,
      correctCount: 7,
      totalQuestions: 9,
      avgSeconds: 6.2,
    },
    {
      id: 'seed-3',
      dateIso: '2026-11-20T16:45:00Z',
      modeLabel: 'Round 5: Riddles',
      subjectFilter: 'Physics',
      score: 16,
      maxScore: 20,
      correctCount: 4,
      totalQuestions: 5,
      avgSeconds: 18.0,
    },
    {
      id: 'seed-4',
      dateIso: '2026-11-21T10:15:00Z',
      modeLabel: 'Full Paper Simulation',
      subjectFilter: 'All',
      score: 52,
      maxScore: 65,
      correctCount: 14,
      totalQuestions: 18,
      avgSeconds: 14.3,
    },
  ],
  attempts: [],
  profile: {
    name: 'Tsekpo Chris',
    school: 'PRESEC Legon',
    roleLabel: 'Student',
    enablePenalty: true,
    defaultRoundTime: 30,
  },
};

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      profile: {
        ...DEFAULT_PROGRESS.profile,
        ...(parsed.profile ?? {}),
      },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function resetProgressToZero(): UserProgress {
  const clean: UserProgress = {
    solvedIds: [],
    correctIds: [],
    bookmarkedIds: [],
    masteredIds: [],
    bonusPoints: 0,
    sessions: [],
    attempts: [],
    profile: DEFAULT_PROGRESS.profile,
  };
  saveProgress(clean);
  return clean;
}
