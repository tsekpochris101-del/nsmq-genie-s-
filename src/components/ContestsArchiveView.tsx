import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Bookmark,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  LayoutGrid,
  Lightbulb,
  ListChecks,
  MapPin,
  Maximize2,
  MessageSquare,
  Minimize2,
  Play,
  Presentation,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  EXTRA_QUESTIONS,
  PUBLIC_OPEN_NSMQ_QUESTIONS,
  THREE_SCHOOL_CONTESTS,
  ThreeSchoolContest,
} from '../data/contests';
import { NSMQ_QUESTIONS } from '../data/questions';
import {
  ArchiveFilterPreset,
  CompetitionStage,
  ContestAttemptRecord,
  ContestQuestionRecord,
  ForumDraftPreset,
  HistoricalContestRecord,
  NsmqQuestion,
  NsmqRound,
  Subject,
  TrainPreset,
  UserProgress,
  VerificationStatus,
} from '../types/nsmq';
import { checkQuestionAnswer } from '../utils/answerCheck';
import { AiTutorPanel } from './AiTutorPanel';
import { MathText } from './MathText';

interface ContestsArchiveViewProps {
  searchQuery: string;
  preset: ArchiveFilterPreset | null;
  progress: UserProgress;
  historicalContests: HistoricalContestRecord[];
  importedQuestions: ContestQuestionRecord[];
  onToggleBookmark: (id: string) => void;
  onToggleMastered: (id: string) => void;
  onRecordAnswer: (id: string, isCorrect: boolean, pointsEarned: number) => void;
  onSaveAttempt: (attempt: ContestAttemptRecord) => void;
  onLaunchTraining: (preset: TrainPreset) => void;
  onDiscussInForum: (draft: ForumDraftPreset) => void;
}

const STAGE_ORDER: CompetitionStage[] = [
  'Grand Finale',
  'Semi-Finals',
  'Quarter-Finals',
  'One-Eighth',
  'Preliminaries',
];

const ROUND_ORDER: NsmqRound[] = [
  'Round 1: Fundamentals',
  'Round 2: Speed Race',
  'Round 3: Problem of the Day',
  'Round 4: True or False',
  'Round 5: Riddles',
];

const ROUND_RULES: Record<
  NsmqRound,
  { subtitle: string; scoring: string; modeNote: string; description: string }
> = {
  'Round 1: Fundamentals': {
    subtitle: 'Basic Scientific & Mathematical Concepts',
    scoring: '+3 pts direct answer · +1 pt bonus on miss',
    modeNote: 'Untimed Self-Paced Slides',
    description:
      'Schools take turns answering sets across Physics, Chemistry, Biology, and Mathematics. Missed questions pass as +1 bonus opportunities.',
  },
  'Round 2: Speed Race': {
    subtitle: 'Rapid Open Buzzer Sprint',
    scoring: '+3 pts correct · -1 pt wrong buzz',
    modeNote: 'Untimed Self-Paced Slides',
    description:
      'Open to all competing schools simultaneously. Precision and mastery across core topics earn top marks before Round 3.',
  },
  'Round 3: Problem of the Day': {
    subtitle: 'Structured Analytical Multi-Step Problem',
    scoring: '10 Marks Total',
    modeNote: 'Untimed Self-Paced Slides',
    description:
      'All schools independently solve a single multi-part problem graded against a 10-mark official rubric.',
  },
  'Round 4: True or False': {
    subtitle: 'Rapid Statement Verification',
    scoring: '+2 pts correct · -1 pt wrong · 0 pass',
    modeNote: 'Untimed Self-Paced Slides',
    description:
      'Contestants judge scientific and mathematical assertions on their podium turn under strict negative marking for wrong guesses.',
  },
  'Round 5: Riddles': {
    subtitle: 'Progressive Clue Deciphering',
    scoring: '5 pts (Clue 1) · 4 pts (Clue 2) · 3 pts (Clues 3–4)',
    modeNote: 'Untimed Self-Paced Slides',
    description:
      'Progressively clearer clues describe a scientific phenomenon, law, compound, or mathematical entity. Earlier solves earn maximum points.',
  },
};

type DeckSlide =
  | {
      id: string;
      kind: 'cover';
      label: string;
      sectionKey: 'cover';
    }
  | {
      id: string;
      kind: 'round-intro';
      label: string;
      round: NsmqRound;
      questionCount: number;
      sectionKey: NsmqRound;
    }
  | {
      id: string;
      kind: 'question';
      label: string;
      round: NsmqRound;
      question: NsmqQuestion;
      assignedSchoolIndex?: 0 | 1 | 2;
      setNumber?: number;
      questionIndexInRound: number;
      sectionKey: NsmqRound;
    }
  | {
      id: string;
      kind: 'summary';
      label: string;
      sectionKey: 'summary';
    };

function toNsmqQuestion(rec: ContestQuestionRecord): NsmqQuestion {
  const fixture = rec.school_three
    ? `${rec.school_one} vs. ${rec.school_two} vs. ${rec.school_three}`
    : `${rec.school_one} vs. ${rec.school_two}`;
  return {
    id: rec.id,
    year: rec.year,
    stage: rec.competition_stage,
    contestFixture: fixture,
    round: rec.round,
    subject: rec.subject,
    topic: rec.topic,
    difficulty: rec.competition_stage === 'Grand Finale' ? 'Championship' : 'Competition',
    preamble: rec.preamble || undefined,
    prompt: rec.question_text,
    officialAnswer: rec.answer,
    acceptedAliases: rec.accepted_aliases.length > 0 ? rec.accepted_aliases : [rec.answer],
    explanation: rec.explanation,
    originType: rec.source_origin,
    sourceUrl: rec.source_url,
    recordingUrl: rec.recording_url,
    verificationStatus: rec.verification_status,
    questionNumber: rec.question_number,
    marks: rec.marks,
    contestId: rec.contest_id,
  };
}

export const ContestsArchiveView: React.FC<ContestsArchiveViewProps> = ({
  searchQuery,
  preset,
  progress,
  historicalContests,
  importedQuestions,
  onToggleBookmark,
  onToggleMastered,
  onRecordAnswer,
  onSaveAttempt,
  onLaunchTraining,
  onDiscussInForum,
}) => {
  const [sectionTab, setSectionTab] = useState<'history' | 'bank' | 'slides'>(
    preset?.viewTab ?? 'slides'
  );
  const [yearFilter, setYearFilter] = useState<number | 'All'>(preset?.year ?? 'All');
  const [stageFilter, setStageFilter] = useState<CompetitionStage | 'All'>('All');
  const [subjectFilter, setSubjectFilter] = useState<Subject | 'All'>(preset?.subject ?? 'All');
  const [roundFilter, setRoundFilter] = useState<NsmqRound | 'All'>(
    preset?.round && preset.round !== 'All' ? preset.round : 'All'
  );
  const [originFilter, setOriginFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<VerificationStatus | 'All'>('All');
  const [schoolQuery, setSchoolQuery] = useState<string>(searchQuery || '');

  // Selected historical contest modal / runner
  const [selectedHistoricalId, setSelectedHistoricalId] = useState<string>(
    preset?.contestId ?? historicalContests[0]?.contest_id ?? ''
  );

  // Slide Deck state (defaults to All Question Bank Slides for immediate untimed slide study)
  const [selectedContestId, setSelectedContestId] = useState<string>('all-question-bank-slides');
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'slides' | 'grid'>('slides');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [expandedYears, setExpandedYears] = useState<Record<number, boolean>>({
    2025: true,
    2024: true,
    2023: true,
    2022: true,
  });

  // Per-question slide, question bank & historical runner interaction states
  const [typedMap, setTypedMap] = useState<Record<string, string>>({});
  const [resultMap, setResultMap] = useState<Record<string, 'correct' | 'incorrect'>>({});
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});
  const [clueMap, setClueMap] = useState<Record<string, number>>({});
  const [showAllAnswersBank, setShowAllAnswersBank] = useState<boolean>(true);
  const [openTutorIds, setOpenTutorIds] = useState<Record<string, boolean>>({});

  const slideStageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (searchQuery) setSchoolQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    if (preset?.subject) setSubjectFilter(preset.subject);
    if (preset?.year) setYearFilter(preset.year);
    if (preset?.round) setRoundFilter(preset.round);
    if (preset?.search !== undefined) setSchoolQuery(preset.search);
    if (preset?.viewTab) setSectionTab(preset.viewTab);
    if (preset?.contestId) setSelectedHistoricalId(preset.contestId);
  }, [preset]);

  // =========================================================================
  // 2000–2025 HISTORICAL CONTESTS ARCHIVE FILTERING
  // =========================================================================
  const historicalYears = useMemo(() => {
    return Array.from(new Set(historicalContests.map((c) => c.year))).sort((a, b) => b - a);
  }, [historicalContests]);

  const filteredHistorical = useMemo(() => {
    const q = schoolQuery.trim().toLowerCase();
    return historicalContests
      .filter((c) => {
        if (yearFilter !== 'All' && c.year !== yearFilter) return false;
        if (stageFilter !== 'All' && c.competition_stage !== stageFilter) return false;
        if (statusFilter !== 'All' && c.verification_status !== statusFilter) return false;
        if (q) {
          const hay = `${c.year} ${c.title} ${c.competition_stage} ${c.venue} ${c.school_one} ${c.school_two} ${c.school_three} ${c.notes}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (b.year !== a.year) return b.year - a.year;
        return (
          STAGE_ORDER.indexOf(a.competition_stage) -
          STAGE_ORDER.indexOf(b.competition_stage)
        );
      });
  }, [historicalContests, yearFilter, stageFilter, statusFilter, schoolQuery]);

  const activeHistoricalContest = useMemo(() => {
    return (
      filteredHistorical.find((c) => c.contest_id === selectedHistoricalId) ??
      filteredHistorical[0] ??
      null
    );
  }, [filteredHistorical, selectedHistoricalId]);

  const activeHistoricalQuestions = useMemo(() => {
    if (!activeHistoricalContest) return [];
    return importedQuestions
      .filter(
        (q) =>
          q.contest_id === activeHistoricalContest.contest_id &&
          q.approval_status === 'approved'
      )
      .sort((a, b) => {
        const rDiff = ROUND_ORDER.indexOf(a.round) - ROUND_ORDER.indexOf(b.round);
        if (rDiff !== 0) return rDiff;
        return a.question_number - b.question_number;
      })
      .map(toNsmqQuestion);
  }, [activeHistoricalContest, importedQuestions]);

  // Question counts mapped per contest_id
  const questionCountByContest = useMemo(() => {
    const map = new Map<string, number>();
    for (const q of importedQuestions) {
      if (q.approval_status !== 'approved') continue;
      map.set(q.contest_id, (map.get(q.contest_id) ?? 0) + 1);
    }
    return map;
  }, [importedQuestions]);

  // Unfinished attempts relevant to archive
  const unfinishedAttempts = useMemo(
    () => progress.attempts.filter((a) => a.status === 'in_progress'),
    [progress.attempts]
  );

  // =========================================================================
  // FULL VERBATIM NSMQ QUESTION BANK (COMBINING ALL APPROVED & SEEDED ITEMS)
  // =========================================================================
  const fullQuestionBank = useMemo(() => {
    const map = new Map<string, NsmqQuestion>();

    for (const q of importedQuestions) {
      if (q.approval_status === 'approved') {
        map.set(q.id, toNsmqQuestion(q));
      }
    }
    for (const q of PUBLIC_OPEN_NSMQ_QUESTIONS) {
      if (!map.has(q.id)) map.set(q.id, q);
    }
    for (const q of Object.values(EXTRA_QUESTIONS)) {
      if (!map.has(q.id)) map.set(q.id, q);
    }
    for (const q of NSMQ_QUESTIONS) {
      if (!map.has(q.id)) map.set(q.id, q);
    }

    return Array.from(map.values()).sort((a, b) => {
      const aVerified = a.originType === 'Official Verified Transcript' ? 0 : 1;
      const bVerified = b.originType === 'Official Verified Transcript' ? 0 : 1;
      if (aVerified !== bVerified) return aVerified - bVerified;
      if (b.year !== a.year) return b.year - a.year;
      const rDiff = ROUND_ORDER.indexOf(a.round) - ROUND_ORDER.indexOf(b.round);
      if (rDiff !== 0) return rDiff;
      return a.subject.localeCompare(b.subject);
    });
  }, [importedQuestions]);

  const bankYears = useMemo(() => {
    return Array.from(
      new Set(fullQuestionBank.filter((q) => !q.yearUnknown).map((q) => q.year))
    ).sort((a, b) => b - a);
  }, [fullQuestionBank]);

  const filteredQuestionBank = useMemo(() => {
    const qLower = schoolQuery.trim().toLowerCase();
    return fullQuestionBank.filter((item) => {
      if (yearFilter !== 'All' && (item.yearUnknown || item.year !== yearFilter)) return false;
      if (stageFilter !== 'All' && item.stage !== stageFilter) return false;
      if (subjectFilter !== 'All' && item.subject !== subjectFilter) return false;
      if (roundFilter !== 'All' && item.round !== roundFilter) return false;
      const itemOrigin = item.originType ?? 'Practice Simulation Set';
      if (originFilter !== 'All' && itemOrigin !== originFilter) return false;
      if (qLower) {
        const clueText = item.clues ? item.clues.map((c) => c.text).join(' ') : '';
        const rubricText = item.rubricSteps
          ? item.rubricSteps.map((s) => `${s.label} ${s.solutionDetail}`).join(' ')
          : '';
        const hay = `${item.yearUnknown ? '' : item.year} ${item.stage} ${item.contestFixture} ${item.round} ${item.subject} ${item.topic} ${item.preamble ?? ''} ${item.prompt} ${item.officialAnswer} ${item.explanation} ${clueText} ${rubricText}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [fullQuestionBank, yearFilter, stageFilter, subjectFilter, roundFilter, originFilter, schoolQuery]);

  // =========================================================================
  // BRILLA-STYLE SLIDE DECKS FILTERING
  // =========================================================================
  const availableSlideYears = useMemo(() => {
    return Array.from(new Set(THREE_SCHOOL_CONTESTS.map((c) => c.year))).sort((a, b) => b - a);
  }, []);

  const filteredContests = useMemo(() => {
    const qLower = schoolQuery.trim().toLowerCase();
    return THREE_SCHOOL_CONTESTS.filter((contest) => {
      if (yearFilter !== 'All' && contest.year !== yearFilter) return false;
      if (stageFilter !== 'All' && contest.stage !== stageFilter) return false;
      if (qLower) {
        const allQuestions = [
          ...contest.round1.map((t) => t.question),
          ...contest.round2,
          contest.round3,
          ...contest.round4.map((t) => t.question),
          ...contest.round5,
        ];
        const contestMatch = `${contest.title} ${contest.stage} ${contest.year} ${contest.schools.join(' ')}`
          .toLowerCase()
          .includes(qLower);
        const questionMatch = allQuestions.some((q) =>
          `${q.prompt} ${q.preamble ?? ''} ${q.topic} ${q.subject}`.toLowerCase().includes(qLower)
        );
        if (!contestMatch && !questionMatch) return false;
      }
      return true;
    });
  }, [yearFilter, stageFilter, schoolQuery]);

  const contestsByYear = useMemo(() => {
    const map = new Map<number, ThreeSchoolContest[]>();
    for (const c of filteredContests) {
      if (!map.has(c.year)) map.set(c.year, []);
      map.get(c.year)!.push(c);
    }
    return Array.from(map.keys())
      .sort((a, b) => b - a)
      .map((yr) => ({
        year: yr,
        contests: map
          .get(yr)!
          .sort((a, b) => STAGE_ORDER.indexOf(a.stage) - STAGE_ORDER.indexOf(b.stage)),
      }));
  }, [filteredContests]);

  const isAllBankSlideDeck = selectedContestId === 'all-question-bank-slides';

  const activeContest = useMemo(() => {
    return (
      filteredContests.find((c) => c.id === selectedContestId) ??
      filteredContests[0] ??
      THREE_SCHOOL_CONTESTS[0]
    );
  }, [filteredContests, selectedContestId]);

  const deckHeaderTitle = isAllBankSlideDeck
    ? `Complete NSMQ Question Bank (${filteredQuestionBank.length} Questions)`
    : activeContest.title;

  const slides: DeckSlide[] = useMemo(() => {
    if (isAllBankSlideDeck) {
      const deck: DeckSlide[] = [
        {
          id: 'all-bank-cover',
          kind: 'cover',
          label: 'Overview',
          sectionKey: 'cover',
        },
      ];

      for (const roundName of ROUND_ORDER) {
        const roundItems = filteredQuestionBank.filter((q) => q.round === roundName);
        if (roundItems.length === 0) continue;
        const shortTag = roundName.split(':')[0].replace('Round ', 'R');
        deck.push({
          id: `all-bank-${shortTag}-intro`,
          kind: 'round-intro',
          label: `${shortTag} Intro`,
          round: roundName,
          questionCount: roundItems.length,
          sectionKey: roundName,
        });
        roundItems.forEach((q, idx) => {
          deck.push({
            id: `all-bank-${q.id}-${idx}`,
            kind: 'question',
            label: `${shortTag}·Q${idx + 1}`,
            round: roundName,
            question: q,
            questionIndexInRound: idx + 1,
            sectionKey: roundName,
          });
        });
      }

      deck.push({
        id: 'all-bank-summary',
        kind: 'summary',
        label: 'Summary',
        sectionKey: 'summary',
      });
      return deck;
    }

    const matchSubject = (q: NsmqQuestion) =>
      subjectFilter === 'All' || q.subject === subjectFilter;

    const deck: DeckSlide[] = [
      {
        id: `${activeContest.id}-cover`,
        kind: 'cover',
        label: 'Cover & Scores',
        sectionKey: 'cover',
      },
    ];

    const r1Items = activeContest.round1.filter((t) => matchSubject(t.question));
    if (r1Items.length > 0) {
      deck.push({
        id: `${activeContest.id}-r1-intro`,
        kind: 'round-intro',
        label: 'R1 Intro',
        round: 'Round 1: Fundamentals',
        questionCount: r1Items.length,
        sectionKey: 'Round 1: Fundamentals',
      });
      r1Items.forEach((turn, idx) => {
        deck.push({
          id: `${activeContest.id}-r1-${idx}`,
          kind: 'question',
          label: `R1·Q${idx + 1}`,
          round: 'Round 1: Fundamentals',
          question: turn.question,
          assignedSchoolIndex: turn.assignedSchoolIndex,
          setNumber: turn.setNumber,
          questionIndexInRound: idx + 1,
          sectionKey: 'Round 1: Fundamentals',
        });
      });
    }

    const r2Items = activeContest.round2.filter(matchSubject);
    if (r2Items.length > 0) {
      deck.push({
        id: `${activeContest.id}-r2-intro`,
        kind: 'round-intro',
        label: 'R2 Intro',
        round: 'Round 2: Speed Race',
        questionCount: r2Items.length,
        sectionKey: 'Round 2: Speed Race',
      });
      r2Items.forEach((q, idx) => {
        deck.push({
          id: `${activeContest.id}-r2-${idx}`,
          kind: 'question',
          label: `R2·Q${idx + 1}`,
          round: 'Round 2: Speed Race',
          question: q,
          questionIndexInRound: idx + 1,
          sectionKey: 'Round 2: Speed Race',
        });
      });
    }

    if (matchSubject(activeContest.round3)) {
      deck.push({
        id: `${activeContest.id}-r3-intro`,
        kind: 'round-intro',
        label: 'R3 Intro',
        round: 'Round 3: Problem of the Day',
        questionCount: 1,
        sectionKey: 'Round 3: Problem of the Day',
      });
      deck.push({
        id: `${activeContest.id}-r3-q1`,
        kind: 'question',
        label: 'R3·PoTD',
        round: 'Round 3: Problem of the Day',
        question: activeContest.round3,
        questionIndexInRound: 1,
        sectionKey: 'Round 3: Problem of the Day',
      });
    }

    const r4Items = activeContest.round4.filter((t) => matchSubject(t.question));
    if (r4Items.length > 0) {
      deck.push({
        id: `${activeContest.id}-r4-intro`,
        kind: 'round-intro',
        label: 'R4 Intro',
        round: 'Round 4: True or False',
        questionCount: r4Items.length,
        sectionKey: 'Round 4: True or False',
      });
      r4Items.forEach((turn, idx) => {
        deck.push({
          id: `${activeContest.id}-r4-${idx}`,
          kind: 'question',
          label: `R4·Q${idx + 1}`,
          round: 'Round 4: True or False',
          question: turn.question,
          assignedSchoolIndex: turn.assignedSchoolIndex,
          setNumber: turn.setNumber,
          questionIndexInRound: idx + 1,
          sectionKey: 'Round 4: True or False',
        });
      });
    }

    const r5Items = activeContest.round5.filter(matchSubject);
    if (r5Items.length > 0) {
      deck.push({
        id: `${activeContest.id}-r5-intro`,
        kind: 'round-intro',
        label: 'R5 Intro',
        round: 'Round 5: Riddles',
        questionCount: r5Items.length,
        sectionKey: 'Round 5: Riddles',
      });
      r5Items.forEach((q, idx) => {
        deck.push({
          id: `${activeContest.id}-r5-${idx}`,
          kind: 'question',
          label: `R5·Q${idx + 1}`,
          round: 'Round 5: Riddles',
          question: q,
          questionIndexInRound: idx + 1,
          sectionKey: 'Round 5: Riddles',
        });
      });
    }

    deck.push({
      id: `${activeContest.id}-summary`,
      kind: 'summary',
      label: 'Standings',
      sectionKey: 'summary',
    });

    return deck;
  }, [isAllBankSlideDeck, filteredQuestionBank, activeContest, subjectFilter]);

  useEffect(() => {
    if (preset?.round && preset.round !== 'All') {
      const idx = slides.findIndex((s) => s.sectionKey === preset.round);
      if (idx >= 0) setSlideIndex(idx);
    }
  }, [preset?.round, slides]);

  useEffect(() => {
    setSlideIndex((prev) => Math.min(prev, Math.max(0, slides.length - 1)));
  }, [slides.length]);

  const currentSlide = slides[slideIndex] ?? slides[0];

  const handleSelectContest = (contestId: string) => {
    setSelectedContestId(contestId);
    setSlideIndex(0);
    setViewMode('slides');
  };

  const jumpToSection = (key: DeckSlide['sectionKey']) => {
    const idx = slides.findIndex((s) => s.sectionKey === key);
    if (idx >= 0) {
      setSlideIndex(idx);
      setViewMode('slides');
    }
  };

  const goPrev = useCallback(() => {
    setSlideIndex((i) => Math.max(0, i - 1));
  }, []);

  const goNext = useCallback(() => {
    setSlideIndex((i) => Math.min(slides.length - 1, i + 1));
  }, [slides.length]);

  const toggleRevealCurrent = useCallback(() => {
    if (!currentSlide || currentSlide.kind !== 'question') return;
    const qid = currentSlide.question.id;
    setRevealedMap((prev) => ({ ...prev, [qid]: !prev[qid] }));
  }, [currentSlide]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (sectionTab !== 'slides' || viewMode !== 'slides') return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === ' ' && currentSlide?.kind === 'question') {
        e.preventDefault();
        toggleRevealCurrent();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sectionTab, viewMode, goPrev, goNext, toggleRevealCurrent, currentSlide]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && slideStageRef.current) {
        await slideStageRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const contestQuestionIds = useMemo(() => {
    return slides
      .filter((s): s is Extract<DeckSlide, { kind: 'question' }> => s.kind === 'question')
      .map((s) => s.question.id);
  }, [slides]);

  const handleCheck = (
    question: NsmqQuestion,
    candidate: string,
    contestRef?: { id: string; title: string; totalQuestions: number }
  ) => {
    if (!candidate.trim()) return;
    const ok = checkQuestionAnswer(question, candidate);
    const nextResult = ok ? 'correct' : 'incorrect';
    setResultMap((prev) => ({ ...prev, [question.id]: nextResult }));
    setRevealedMap((prev) => ({ ...prev, [question.id]: true }));
    onRecordAnswer(question.id, ok, ok ? 3 : 0);

    // Save/update slide-deck or historical-contest attempt for score tracking & review
    const targetContestId = contestRef?.id ?? activeContest.id;
    const targetTitle = contestRef?.title ?? activeContest.title;
    const totalCount = contestRef?.totalQuestions ?? Math.max(1, contestQuestionIds.length);
    const existing = progress.attempts.find(
      (a) => a.contest_id === targetContestId && a.mode_type === 'slides'
    );
    const prevOutcomes = existing?.outcomes ?? [];
    const filteredOutcomes = prevOutcomes.filter((o) => o.questionId !== question.id);
    const nextOutcomes = [
      ...filteredOutcomes,
      {
        questionId: question.id,
        round: question.round,
        subject: question.subject,
        topic: question.topic,
        prompt: question.prompt,
        officialAnswer: question.officialAnswer,
        userAnswer: candidate,
        isCorrect: ok,
        isPassed: false,
        pointsAwarded: ok ? 3 : 0,
        secondsTaken: 20,
        originType: question.originType ?? 'Practice Simulation Set',
      },
    ];
    const correctCount = nextOutcomes.filter((o) => o.isCorrect).length;
    const score = nextOutcomes.reduce((s, o) => s + o.pointsAwarded, 0);
    onSaveAttempt({
      attemptId: existing?.attemptId ?? `slides-${targetContestId}`,
      contest_id: targetContestId,
      contest_title: targetTitle,
      mode_type: 'slides',
      status: nextOutcomes.length >= totalCount ? 'completed' : 'in_progress',
      current_index: nextOutcomes.length,
      score,
      max_score: totalCount * 3,
      correct_count: correctCount,
      total_questions: totalCount,
      outcomes: nextOutcomes,
      createdAtIso: existing?.createdAtIso ?? new Date().toISOString(),
      updatedAtIso: new Date().toISOString(),
    });
  };

  const deckCheckedCount = contestQuestionIds.filter((id) => resultMap[id] !== undefined).length;
  const deckCorrectCount = contestQuestionIds.filter((id) => resultMap[id] === 'correct').length;

  const rankedOfficialPodium = useMemo(() => {
    return activeContest.schools
      .map((name, idx) => ({
        name,
        podiumLabel: `Podium ${String.fromCharCode(65 + idx)}`,
        score: activeContest.officialScores[idx],
      }))
      .sort((a, b) => b.score - a.score);
  }, [activeContest]);

  return (
    <div className="space-y-6">
      {/* Page Header & Top Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            NSMQ Past Contests &amp; Question Bank
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Browse verified 2000–2025 historical contests by year, stage, and school, replay official recordings, or step through Brilla-style question slide decks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex flex-wrap p-1 rounded-xl bg-[#0A163D] border border-blue-500/25 gap-1">
            <button
              type="button"
              onClick={() => setSectionTab('slides')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                sectionTab === 'slides'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Presentation className="w-3.5 h-3.5" />
              Question Bank Slides ({fullQuestionBank.length})
            </button>
            <button
              type="button"
              onClick={() => setSectionTab('bank')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                sectionTab === 'bank'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" />
              All Questions List ({fullQuestionBank.length})
            </button>
            <button
              type="button"
              onClick={() => setSectionTab('history')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                sectionTab === 'history'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Archive className="w-3.5 h-3.5" />
              2000–2025 Historical Contests
            </button>
          </div>
        </div>
      </div>

      {/* Unfinished Contest Resume Banner */}
      {unfinishedAttempts.length > 0 && (
        <section className="rounded-2xl bg-gradient-to-r from-[#0F245D] to-[#112A70] border border-amber-400/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <RotateCcw className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-amber-300">
                Unfinished Contest Available to Resume
              </div>
              <div className="text-sm font-bold text-white">
                {unfinishedAttempts[0].contest_title} — Question{' '}
                {Math.min(unfinishedAttempts[0].current_index + 1, unfinishedAttempts[0].total_questions)}{' '}
                of {unfinishedAttempts[0].total_questions} ({unfinishedAttempts[0].score} pts)
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onLaunchTraining({
                round: 'ThreeSchoolContest',
                resumeAttemptId: unfinishedAttempts[0].attemptId,
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Resume Attempt
          </button>
        </section>
      )}

      {/* Unified Filter Bar */}
      <section className="rounded-2xl bg-[#0A163D] border border-blue-500/20 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <label className="block">
          <span className="block text-[11px] text-slate-400 mb-1">
            Search Participating School / Keyword
          </span>
          <div className="flex items-center gap-2 h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={schoolQuery}
              onChange={(e) => setSchoolQuery(e.target.value)}
              placeholder="e.g., Mfantsipim, PRESEC, Projectile..."
              className="w-full bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none"
            />
          </div>
        </label>

        <label className="block">
          <span className="block text-[11px] text-slate-400 mb-1">Contest Year</span>
          <select
            value={yearFilter}
            onChange={(e) =>
              setYearFilter(e.target.value === 'All' ? 'All' : Number(e.target.value))
            }
            className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs text-white"
          >
            <option value="All">
              {sectionTab === 'history'
                ? 'All Years (2000–2025)'
                : sectionTab === 'bank'
                ? 'All Years & Open Archives'
                : 'All Years (2022–2025)'}
            </option>
            {(sectionTab === 'history'
              ? historicalYears
              : sectionTab === 'bank'
              ? bankYears
              : availableSlideYears
            ).map((yr) => (
              <option key={yr} value={yr}>
                {yr} NSMQ
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="block text-[11px] text-slate-400 mb-1">Competition Stage</span>
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value as CompetitionStage | 'All')}
            className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs text-white"
          >
            <option value="All">All Stages</option>
            {STAGE_ORDER.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </label>

        {sectionTab === 'history' ? (
          <label className="block">
            <span className="block text-[11px] text-slate-400 mb-1">Verification Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as VerificationStatus | 'All')}
              className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs text-white"
            >
              <option value="All">All Verification Statuses</option>
              <option value="Fully verified">Fully verified</option>
              <option value="Partially verified">Partially verified</option>
              <option value="Awaiting verification">Awaiting verification</option>
            </select>
          </label>
        ) : (
          <label className="block">
            <span className="block text-[11px] text-slate-400 mb-1">Subject Filter</span>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value as Subject | 'All')}
              className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs text-white"
            >
              <option value="All">All Subjects</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Biology">Biology</option>
              <option value="Mathematics">Mathematics</option>
            </select>
          </label>
        )}
      </section>

      {/* =================================================================== */}
      {/* TAB A: 2000–2025 VERIFIED HISTORICAL CONTESTS ARCHIVE               */}
      {/* =================================================================== */}
      {sectionTab === 'history' && (
        <div className="space-y-6">
          {/* Integrity Notice */}
          <div className="rounded-xl bg-[#081337] border border-sky-400/25 px-4 py-3 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Historical integrity guarantee: Contests without authorized full-round transcripts remain marked{' '}
                <strong className="text-amber-300">Partially verified / Incomplete</strong> and link directly to official Primetime / YouTube sources per copyright rules. Note: No NSMQ tournament was held in 2010–2011.
              </span>
            </div>
            <span className="font-mono text-sky-300 tabular-nums">
              {filteredHistorical.length} documented contest
              {filteredHistorical.length === 1 ? '' : 's'}
            </span>
          </div>

          {filteredHistorical.length === 0 ? (
            <div className="rounded-2xl bg-[#0A163D] border border-blue-500/20 p-10 text-center space-y-3">
              <p className="text-base font-semibold text-white">
                No historical contests matched your filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setYearFilter('All');
                  setStageFilter('All');
                  setStatusFilter('All');
                  setSchoolQuery('');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Archive Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Left Directory of Historical Contests */}
              <aside className="xl:col-span-5 space-y-2.5 max-h-[780px] overflow-y-auto pr-1">
                {filteredHistorical.map((c) => {
                  const isSelected = activeHistoricalContest?.contest_id === c.contest_id;
                  const importedCount = questionCountByContest.get(c.contest_id) ?? 0;

                  return (
                    <button
                      key={c.contest_id}
                      type="button"
                      onClick={() => setSelectedHistoricalId(c.contest_id)}
                      className={`w-full text-left p-4 rounded-2xl border transition-colors space-y-2 ${
                        isSelected
                          ? 'bg-[#152E78] border-blue-400 shadow-lg'
                          : 'bg-[#0A163D] border-blue-500/20 hover:border-blue-400/50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-amber-300">{c.year}</span>
                          <span className="text-sky-300 font-semibold">
                            {c.competition_stage}
                          </span>
                          <span className="text-slate-400">
                            · {c.format_type === '2-school' ? '2-School' : '3-School'}
                          </span>
                        </div>
                        <span
                          className={`font-mono px-2 py-0.5 rounded text-[10px] ${
                            c.verification_status === 'Fully verified'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : c.verification_status === 'Partially verified'
                              ? 'bg-amber-500/20 text-amber-200'
                              : 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          {c.verification_status}
                        </span>
                      </div>

                      <div className="text-sm font-bold text-white">{c.title}</div>

                      <div className="space-y-1 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-100 truncate">1. {c.school_one}</span>
                          <span className="font-mono text-amber-300 tabular-nums shrink-0">
                            {c.score_one >= 0 ? `${c.score_one} pts` : 'Score TBD'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-300 truncate">2. {c.school_two}</span>
                          <span className="font-mono text-slate-300 tabular-nums shrink-0">
                            {c.score_two >= 0 ? `${c.score_two} pts` : 'Score TBD'}
                          </span>
                        </div>
                        {c.format_type === '3-school' && c.school_three && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-slate-300 truncate">3. {c.school_three}</span>
                            <span className="font-mono text-slate-300 tabular-nums shrink-0">
                              {c.score_three >= 0 ? `${c.score_three} pts` : 'Score TBD'}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-blue-500/15">
                        <span>
                          {importedCount > 0
                            ? `${importedCount} verified Q${importedCount === 1 ? '' : 's'} imported`
                            : 'Metadata & Official Links'}
                        </span>
                        <span className={c.is_complete ? 'text-emerald-300' : 'text-amber-300'}>
                          {c.is_complete ? 'Complete' : `Missing ${c.missing_rounds.length}/5 rounds`}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </aside>

              {/* Right Detail & Original-Order Contest Runner */}
              <div className="xl:col-span-7 space-y-5">
                {activeHistoricalContest && (
                  <div className="rounded-2xl bg-[#0A163D] border border-blue-400/30 p-6 space-y-5">
                    {/* Contest Header */}
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-bold text-amber-300">
                          {activeHistoricalContest.year} ·{' '}
                          {activeHistoricalContest.competition_stage} ·{' '}
                          {activeHistoricalContest.format_type === '2-school'
                            ? 'Historical 2-School Format (1993–2012)'
                            : 'Modern 3-School Format (2013–2025)'}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded font-mono text-[11px] ${
                            activeHistoricalContest.verification_status === 'Fully verified'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : activeHistoricalContest.verification_status === 'Partially verified'
                              ? 'bg-amber-500/20 text-amber-200'
                              : 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          {activeHistoricalContest.verification_status}
                        </span>
                      </div>

                      <h2 className="font-display text-2xl font-bold text-white">
                        {activeHistoricalContest.title}
                      </h2>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-sky-400" />
                          {activeHistoricalContest.date_label}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-amber-400" />
                          {activeHistoricalContest.venue}
                        </span>
                      </div>
                    </div>

                    {/* Official Standings Cards */}
                    <div
                      className={`grid grid-cols-1 ${
                        activeHistoricalContest.format_type === '3-school'
                          ? 'sm:grid-cols-3'
                          : 'sm:grid-cols-2'
                      } gap-3`}
                    >
                      {[
                        {
                          label: 'School 1',
                          name: activeHistoricalContest.school_one,
                          score: activeHistoricalContest.score_one,
                        },
                        {
                          label: 'School 2',
                          name: activeHistoricalContest.school_two,
                          score: activeHistoricalContest.score_two,
                        },
                        ...(activeHistoricalContest.format_type === '3-school' &&
                        activeHistoricalContest.school_three
                          ? [
                              {
                                label: 'School 3',
                                name: activeHistoricalContest.school_three,
                                score: activeHistoricalContest.score_three,
                              },
                            ]
                          : []),
                      ].map((pod, idx) => (
                        <div
                          key={pod.label}
                          className={`p-3.5 rounded-xl border ${
                            idx === 0
                              ? 'bg-amber-500/10 border-amber-400/35'
                              : 'bg-[#060E2A] border-blue-500/20'
                          }`}
                        >
                          <div className="text-[11px] text-slate-400">{pod.label}</div>
                          <div className="text-sm font-bold text-white mt-0.5">{pod.name}</div>
                          <div className="font-mono text-lg font-bold text-amber-300 mt-1 tabular-nums">
                            {pod.score >= 0 ? `${pod.score} pts` : 'Score Pending'}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Documented Round-by-Round Progression Table */}
                    {activeHistoricalContest.round_progression && (
                      <div className="rounded-xl bg-[#060E2A] border border-blue-500/20 overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-blue-500/20 text-slate-400">
                              <th className="py-2 px-3.5 font-medium">Verified Round Score</th>
                              <th className="py-2 px-3.5 text-right text-white">
                                {activeHistoricalContest.school_one}
                              </th>
                              <th className="py-2 px-3.5 text-right text-white">
                                {activeHistoricalContest.school_two}
                              </th>
                              {activeHistoricalContest.school_three && (
                                <th className="py-2 px-3.5 text-right text-white">
                                  {activeHistoricalContest.school_three}
                                </th>
                              )}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-blue-500/15 font-mono tabular-nums">
                            {(
                              [
                                ['Round 1', activeHistoricalContest.round_progression.round1],
                                ['Round 2', activeHistoricalContest.round_progression.round2],
                                ['Round 3', activeHistoricalContest.round_progression.round3],
                                ['Round 4', activeHistoricalContest.round_progression.round4],
                                ['Round 5 (Final)', activeHistoricalContest.round_progression.round5],
                              ] as [string, [number, number, number]][]
                            ).map(([rLabel, vals], idx) => (
                              <tr key={rLabel} className={idx === 4 ? 'bg-blue-600/15 font-bold' : ''}>
                                <td className="py-2 px-3.5 font-sans text-slate-200">{rLabel}</td>
                                <td className="py-2 px-3.5 text-right text-slate-100">{vals[0]}</td>
                                <td className="py-2 px-3.5 text-right text-slate-100">{vals[1]}</td>
                                {activeHistoricalContest.school_three && (
                                  <td className="py-2 px-3.5 text-right text-slate-100">{vals[2]}</td>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Notes & Missing Rounds Audit */}
                    <div className="p-3.5 rounded-xl bg-[#060E2A] border border-blue-500/20 text-xs space-y-2">
                      <p className="text-slate-200 leading-relaxed">
                        {activeHistoricalContest.notes}
                      </p>
                      {!activeHistoricalContest.is_complete && (
                        <div className="flex items-start gap-2 text-amber-300 pt-1">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>
                            Incomplete Transcript — Missing rounds:{' '}
                            {activeHistoricalContest.missing_rounds.join(', ')}.
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Traceable Official Source & Replay Links (Part 9 Compliant) */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      {activeHistoricalContest.recording_url && (
                        <a
                          href={activeHistoricalContest.recording_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600/25 hover:bg-rose-600/40 border border-rose-400/40 text-xs font-semibold text-white"
                        >
                          <Film className="w-3.5 h-3.5 text-rose-300" />
                          Watch Official Recording
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {activeHistoricalContest.source_url && (
                        <a
                          href={activeHistoricalContest.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#060E2A] hover:bg-blue-950 border border-blue-500/30 text-xs font-semibold text-sky-300"
                        >
                          Official Source Record
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onLaunchTraining({
                            round: 'ThreeSchoolContest',
                            practiceMode: 'replay',
                          })
                        }
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Open Historical Replay Simulator
                      </button>
                    </div>

                    {/* Verified Imported Questions in Original Order */}
                    <div className="pt-3 border-t border-blue-500/20 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-white">
                          Verified Original Questions ({activeHistoricalQuestions.length})
                        </h3>
                        <span className="text-[11px] text-slate-400">
                          Ordered strictly by original round &amp; question #
                        </span>
                      </div>

                      {activeHistoricalQuestions.length === 0 ? (
                        <div className="p-4 rounded-xl bg-[#060E2A] border border-blue-500/20 text-xs text-slate-300 space-y-1.5">
                          <p>
                            No full verbatim transcript has been imported for this contest yet.
                            Per our strict non-fabrication &amp; copyright policy, questions are
                            never invented.
                          </p>
                          <p className="text-slate-400">
                            Watch the original recording via the link above, use the{' '}
                            <strong className="text-sky-300">Question Bank Slides</strong> tab for
                            curriculum training decks, or import authorized transcripts via{' '}
                            <strong className="text-amber-300">Admin Archive</strong>.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {activeHistoricalQuestions.map((hq) => {
                            const isBookmarked = progress.bookmarkedIds.includes(hq.id);
                            const isRevealed = revealedMap[hq.id] ?? false;
                            const checkState = resultMap[hq.id];

                            return (
                              <div
                                key={hq.id}
                                className="p-4 rounded-2xl bg-[#060E2A] border border-blue-500/25 space-y-3"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-mono font-bold text-amber-300">
                                      {hq.round} · Q{hq.questionNumber ?? 1}
                                    </span>
                                    <span className="text-sky-300 font-semibold">
                                      {hq.subject}
                                    </span>
                                    <span className="text-slate-400">· {hq.topic}</span>
                                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-mono text-[10px]">
                                      {hq.originType}
                                    </span>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => onToggleBookmark(hq.id)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border ${
                                      isBookmarked
                                        ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                                        : 'bg-[#0A163D] border-blue-500/20 text-slate-300'
                                    }`}
                                  >
                                    <Bookmark className="w-3 h-3" />
                                    {isBookmarked ? 'Saved' : 'Save'}
                                  </button>
                                </div>

                                {hq.preamble && (
                                  <div className="p-3 rounded-xl bg-[#0B1948] border border-blue-400/25 text-xs text-slate-200">
                                    <div className="font-mono text-[10px] text-amber-300 mb-1">
                                      PREAMBLE
                                    </div>
                                    <MathText text={hq.preamble} />
                                  </div>
                                )}

                                <div className="text-sm text-white leading-relaxed">
                                  <MathText text={hq.prompt} />
                                </div>

                                <form
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    handleCheck(hq, typedMap[hq.id] ?? '', {
                                      id: activeHistoricalContest.contest_id,
                                      title: activeHistoricalContest.title,
                                      totalQuestions: activeHistoricalQuestions.length,
                                    });
                                  }}
                                  className="flex flex-col sm:flex-row gap-2"
                                >
                                  <input
                                    type="text"
                                    value={typedMap[hq.id] ?? ''}
                                    onChange={(e) =>
                                      setTypedMap((prev) => ({
                                        ...prev,
                                        [hq.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="Attempt this original question..."
                                    className="flex-1 h-10 px-3.5 rounded-xl bg-[#0A163D] border border-blue-500/25 text-xs text-white"
                                  />
                                  <button
                                    type="submit"
                                    className="px-4 h-10 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
                                  >
                                    Check Answer
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setRevealedMap((prev) => ({
                                        ...prev,
                                        [hq.id]: !isRevealed,
                                      }))
                                    }
                                    className="px-3.5 h-10 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-400/40 text-emerald-200 text-xs font-semibold"
                                  >
                                    {isRevealed ? 'Hide' : 'Reveal Answer'}
                                  </button>
                                </form>

                                {checkState && (
                                  <div
                                    className={`text-xs font-semibold ${
                                      checkState === 'correct'
                                        ? 'text-emerald-300'
                                        : 'text-rose-300'
                                    }`}
                                  >
                                    {checkState === 'correct'
                                      ? 'Matched official answer!'
                                      : 'Compare your attempt against the verified answer below:'}
                                  </div>
                                )}

                                {isRevealed && (
                                  <div className="space-y-3 pt-1">
                                    <div className="p-3.5 rounded-xl bg-[#0A163D] border border-emerald-400/30 text-xs space-y-1.5">
                                      <div className="font-semibold text-emerald-300">
                                        Verified Answer: <MathText text={hq.officialAnswer} />
                                      </div>
                                      <div className="text-slate-200">
                                        <MathText text={hq.explanation} />
                                      </div>
                                    </div>
                                    <AiTutorPanel
                                      question={hq}
                                      userAnswer={typedMap[hq.id]}
                                      contestTitle={activeHistoricalContest.title}
                                      importedQuestions={importedQuestions}
                                      historicalContests={historicalContests}
                                    />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB B: FULL VERBATIM NSMQ QUESTION BANK                             */}
      {/* =================================================================== */}
      {sectionTab === 'bank' && (
        <div className="space-y-4">
          {/* Integrity, Provenance & Verbatim Notice */}
          <div className="rounded-2xl bg-[#081337] border border-sky-400/25 p-4 text-xs text-slate-300 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Every question in the app’s Question Bank is shown{' '}
                  <strong className="text-white">verbatim as written</strong> with original
                  preambles, clues, official answers, and marking rubrics. External subscription/login
                  portals (such as Brilla Prep or QuestionVault) are protected behind student accounts
                  and are never bypassed; upload additional authorized past-paper banks in{' '}
                  <strong className="text-amber-300">Admin Archive</strong>.
                </span>
              </div>
              <span className="font-mono text-sky-300 tabular-nums shrink-0">
                Showing {filteredQuestionBank.length} of {fullQuestionBank.length} questions
              </span>
            </div>

            {/* Secondary Question Bank Controls: Round, Source Origin & Answer Visibility */}
            <div className="pt-2 border-t border-blue-500/20 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter Question Bank by Round"
                  value={roundFilter}
                  onChange={(e) => setRoundFilter(e.target.value as NsmqRound | 'All')}
                  className="h-9 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs text-white"
                >
                  <option value="All">All Rounds (1–5)</option>
                  {ROUND_ORDER.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter Question Bank by Source Origin"
                  value={originFilter}
                  onChange={(e) => setOriginFilter(e.target.value)}
                  className="h-9 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs text-white"
                >
                  <option value="All">All Origins</option>
                  <option value="Official Verified Transcript">Official Verified Transcript</option>
                  <option value="Educator Authorized Import">Educator Authorized Import</option>
                  <option value="Practice Simulation Set">Practice Simulation Set</option>
                </select>

                {(yearFilter !== 'All' ||
                  stageFilter !== 'All' ||
                  subjectFilter !== 'All' ||
                  roundFilter !== 'All' ||
                  originFilter !== 'All' ||
                  schoolQuery.trim() !== '') && (
                  <button
                    type="button"
                    onClick={() => {
                      setYearFilter('All');
                      setStageFilter('All');
                      setSubjectFilter('All');
                      setRoundFilter('All');
                      setOriginFilter('All');
                      setSchoolQuery('');
                    }}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#060E2A] hover:bg-blue-950 border border-blue-500/30 text-xs text-slate-200"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Filters
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowAllAnswersBank((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border text-xs font-semibold transition-colors ${
                  showAllAnswersBank
                    ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                    : 'bg-[#060E2A] border-blue-500/30 text-slate-200 hover:text-white'
                }`}
              >
                {showAllAnswersBank ? (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    Showing All Answers &amp; Explanations
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    Self-Test Mode (Click to Reveal All Answers)
                  </>
                )}
              </button>
            </div>
          </div>

          {filteredQuestionBank.length === 0 ? (
            <div className="rounded-2xl bg-[#0A163D] border border-blue-500/20 p-10 text-center space-y-3">
              <p className="text-base font-semibold text-white">
                No questions in the bank match your current filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setYearFilter('All');
                  setStageFilter('All');
                  setSubjectFilter('All');
                  setRoundFilter('All');
                  setOriginFilter('All');
                  setSchoolQuery('');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Show All {fullQuestionBank.length} Questions
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredQuestionBank.map((q, index) => {
                const isBookmarked = progress.bookmarkedIds.includes(q.id);
                const isMastered = progress.masteredIds.includes(q.id);
                const isRevealed = showAllAnswersBank || (revealedMap[q.id] ?? false);
                const checkState = resultMap[q.id];
                const revealedClues = q.clues
                  ? showAllAnswersBank
                    ? q.clues.length
                    : clueMap[q.id] ?? 1
                  : 0;
                const isTutorOpen = openTutorIds[q.id] ?? false;

                return (
                  <article
                    key={q.id}
                    className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-5 space-y-3.5"
                  >
                    {/* Top Metadata Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-blue-500/15 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-amber-300 tabular-nums">
                          #{index + 1}
                        </span>
                        <span className="font-mono font-semibold text-white">
                          {q.yearUnknown ? 'Open Archive' : `${q.year} · ${q.stage}`}
                        </span>
                        <span className="text-slate-500">·</span>
                        <span className="text-sky-300 font-semibold">{q.round}</span>
                        <span className="text-slate-500">·</span>
                        <span className="font-semibold text-emerald-300">{q.subject}</span>
                        <span className="text-slate-400">· {q.topic}</span>
                        <span
                          className={`font-mono text-[10px] px-2 py-0.5 rounded border ${
                            q.originType === 'Official Verified Transcript'
                              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                              : q.originType === 'Educator Authorized Import'
                              ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                              : 'bg-violet-500/15 border-violet-400/35 text-violet-200'
                          }`}
                        >
                          {q.originType ?? 'Practice Simulation Set'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {q.sourceUrl && (
                          <a
                            href={q.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#060E2A] border border-blue-500/25 text-sky-300 hover:text-white"
                          >
                            Source
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(q.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border ${
                            isBookmarked
                              ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                              : 'bg-[#060E2A] border-blue-500/20 text-slate-300 hover:text-white'
                          }`}
                        >
                          <Bookmark className="w-3 h-3" />
                          {isBookmarked ? 'Saved' : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleMastered(q.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border ${
                            isMastered
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                              : 'bg-[#060E2A] border-blue-500/20 text-slate-300 hover:text-white'
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {isMastered ? 'Mastered' : 'Master'}
                        </button>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-400">
                      Contest / Fixture:{' '}
                      <span className="text-slate-200 font-medium">{q.contestFixture}</span>
                    </div>

                    {q.preamble && (
                      <div className="p-3.5 rounded-xl bg-[#0E1E4F]/85 border border-blue-400/30 space-y-1">
                        <div className="font-mono text-[10px] font-semibold text-amber-300">
                          PREAMBLE
                        </div>
                        <div className="text-xs sm:text-sm text-slate-100 leading-relaxed">
                          <MathText text={q.preamble} />
                        </div>
                      </div>
                    )}

                    {/* Verbatim Question Prompt */}
                    <div className="text-sm sm:text-base text-white font-medium leading-relaxed">
                      <MathText text={q.prompt} />
                    </div>

                    {/* Verbatim Riddle Clues */}
                    {q.clues && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-amber-300">
                            Riddle Clues ({q.clues.length})
                          </span>
                          {!showAllAnswersBank && revealedClues < q.clues.length && (
                            <button
                              type="button"
                              onClick={() =>
                                setClueMap((prev) => ({
                                  ...prev,
                                  [q.id]: revealedClues + 1,
                                }))
                              }
                              className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-300 font-semibold"
                            >
                              Reveal Clue #{revealedClues + 1} ({q.clues[revealedClues].points} pts)
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.clues.slice(0, revealedClues).map((c) => (
                            <div
                              key={c.clueNumber}
                              className="p-3 rounded-xl bg-[#060E2A] border border-blue-500/20 text-xs text-slate-100"
                            >
                              <div className="flex justify-between font-mono text-[10px] text-amber-300 mb-1">
                                <span>CLUE {c.clueNumber}</span>
                                <span>{c.points} PTS</span>
                              </div>
                              <MathText text={c.text} />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Verbatim Multiple Choice / True or False Options */}
                    {q.options && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                        {q.options.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              handleCheck(q, opt, {
                                id: 'nsmq-full-question-bank',
                                title: 'NSMQ Full Question Bank',
                                totalQuestions: fullQuestionBank.length,
                              })
                            }
                            className="p-2.5 rounded-xl bg-[#060E2A] hover:bg-[#112460] border border-blue-500/25 hover:border-blue-400 text-left text-xs text-white transition-colors"
                          >
                            <MathText text={opt} />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Interactive Self-Check Input & Controls */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleCheck(q, typedMap[q.id] ?? '', {
                          id: 'nsmq-full-question-bank',
                          title: 'NSMQ Full Question Bank',
                          totalQuestions: fullQuestionBank.length,
                        });
                      }}
                      className="flex flex-col sm:flex-row gap-2"
                    >
                      <input
                        type="text"
                        value={typedMap[q.id] ?? ''}
                        onChange={(e) =>
                          setTypedMap((prev) => ({
                            ...prev,
                            [q.id]: e.target.value,
                          }))
                        }
                        placeholder="Type your answer to test yourself..."
                        className="flex-1 h-9 px-3.5 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400"
                      />
                      <button
                        type="submit"
                        className="px-3.5 h-9 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold whitespace-nowrap"
                      >
                        Check
                      </button>
                      {!showAllAnswersBank && (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedMap((prev) => ({
                              ...prev,
                              [q.id]: !isRevealed,
                            }))
                          }
                          className="px-3.5 h-9 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-400/40 text-emerald-200 text-xs font-semibold whitespace-nowrap"
                        >
                          {isRevealed ? 'Hide Answer' : 'Reveal Answer'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onDiscussInForum({
                            title: `${q.yearUnknown ? 'NSMQ Archive' : q.year} ${q.round} (${q.subject}): ${q.topic}`,
                            body: `${q.contestFixture}:\n\n${q.preamble ? q.preamble + '\n\n' : ''}${q.prompt}`,
                            category: 'Past Paper Help',
                            subject: q.subject,
                            yearTag: q.year,
                          })
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-3 h-9 rounded-xl bg-[#060E2A] hover:bg-blue-950 border border-blue-500/30 text-xs font-semibold text-amber-300 whitespace-nowrap"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Discuss
                      </button>
                    </form>

                    {checkState && (
                      <div
                        className={`text-xs font-semibold flex items-center gap-1.5 ${
                          checkState === 'correct' ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {checkState === 'correct' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        {checkState === 'correct'
                          ? 'Correct! Matches official answer.'
                          : 'Does not match yet — compare with the official solution below.'}
                      </div>
                    )}

                    {/* Verbatim Official Answer, Formula Hint, Rubric & Explanation */}
                    {isRevealed && (
                      <div className="rounded-xl bg-[#060E2A] border border-emerald-400/30 p-4 space-y-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-semibold text-emerald-300">
                            Official Answer:{' '}
                            <span className="text-white">
                              <MathText text={q.officialAnswer} />
                            </span>
                          </div>
                          {q.formulaHint && (
                            <span className="inline-flex items-center gap-1 text-amber-300">
                              <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                              <MathText text={q.formulaHint} />
                            </span>
                          )}
                        </div>

                        {q.rubricSteps && (
                          <div className="space-y-2 pt-2 border-t border-blue-500/20">
                            <div className="text-[11px] font-semibold text-amber-300">
                              10-Mark Marking Scheme Breakdown
                            </div>
                            {q.rubricSteps.map((step, sIdx) => (
                              <div
                                key={sIdx}
                                className="p-2.5 rounded-lg bg-[#0A163D] space-y-1"
                              >
                                <div className="flex justify-between font-semibold text-white">
                                  <MathText text={step.label} />
                                  <span className="font-mono text-sky-300 ml-2 shrink-0">
                                    {step.marks} marks
                                  </span>
                                </div>
                                <div className="text-slate-300">
                                  <MathText text={step.solutionDetail} />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="text-slate-200 leading-relaxed">
                          <MathText text={q.explanation} />
                        </div>

                        <div className="pt-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenTutorIds((prev) => ({
                                ...prev,
                                [q.id]: !isTutorOpen,
                              }))
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600/20 hover:bg-violet-600/35 border border-violet-400/40 text-violet-200 font-semibold"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            {isTutorOpen ? 'Hide AI Tutor' : 'Open AI Tutor Step-by-Step'}
                          </button>
                        </div>

                        {isTutorOpen && (
                          <AiTutorPanel
                            question={q}
                            userAnswer={typedMap[q.id]}
                            contestTitle={q.contestFixture}
                            importedQuestions={importedQuestions}
                            historicalContests={historicalContests}
                          />
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB C: BRILLA-STYLE QUESTION BANK IN SLIDES                         */}
      {/* =================================================================== */}
      {sectionTab === 'slides' && (
        <>
          {filteredContests.length === 0 && !isAllBankSlideDeck ? (
            <div className="rounded-2xl bg-[#0A163D] border border-blue-500/20 p-10 text-center space-y-3">
              <p className="text-base font-semibold text-white">
                No contest slide decks match those filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setYearFilter('All');
                  setStageFilter('All');
                  setSubjectFilter('All');
                  setSchoolQuery('');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Left Directory: Complete Bank Slides + Three-School Contests Grouped by Year -> Stage */}
              <aside className="xl:col-span-3 space-y-3 max-h-[760px] overflow-y-auto pr-1">
                <button
                  type="button"
                  onClick={() => handleSelectContest('all-question-bank-slides')}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-colors space-y-1.5 ${
                    isAllBankSlideDeck
                      ? 'bg-[#16307D] border-blue-400 shadow-lg'
                      : 'bg-[#0A163D] border-blue-500/25 hover:border-blue-400/50'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-amber-300">Complete Question Bank</span>
                    <span className="font-mono text-sky-300 tabular-nums">
                      {filteredQuestionBank.length} Qs
                    </span>
                  </div>
                  <div className="text-sm font-bold text-white">
                    All Question Bank Slides
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Untimed verbatim slides across Rounds 1–5
                  </div>
                </button>

                {contestsByYear.map((yearBucket) => {
                  const isOpen = expandedYears[yearBucket.year] ?? true;
                  return (
                    <div
                      key={yearBucket.year}
                      className="rounded-2xl bg-[#0A163D] border border-blue-500/25 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedYears((prev) => ({ ...prev, [yearBucket.year]: !isOpen }))
                        }
                        className="w-full px-4 py-3 flex items-center justify-between bg-[#0E1E4F] hover:bg-[#132663] transition-colors text-left"
                      >
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-amber-400" />
                          <span className="font-display font-bold text-sm text-white tabular-nums">
                            {yearBucket.year} NSMQ
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-300 tabular-nums">
                          <span>{yearBucket.contests.length}</span>
                          {isOpen ? (
                            <ChevronDown className="w-4 h-4 text-slate-400" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-slate-400" />
                          )}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="p-2.5 space-y-2">
                          {yearBucket.contests.map((contest) => {
                            const isSelected = !isAllBankSlideDeck && activeContest.id === contest.id;
                            return (
                              <button
                                key={contest.id}
                                type="button"
                                onClick={() => handleSelectContest(contest.id)}
                                className={`w-full text-left p-3 rounded-xl border transition-colors space-y-1.5 ${
                                  isSelected
                                    ? 'bg-[#16307D] border-blue-400'
                                    : 'bg-[#060E2A] border-blue-500/15 hover:border-blue-400/50'
                                }`}
                              >
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="font-semibold text-sky-300">{contest.stage}</span>
                                  <span className="font-mono text-slate-400 tabular-nums">
                                    {contest.round1.length +
                                      contest.round2.length +
                                      1 +
                                      contest.round4.length +
                                      contest.round5.length}{' '}
                                    Qs
                                  </span>
                                </div>
                                <div className="space-y-0.5 text-xs">
                                  {contest.schools.map((sch, idx) => (
                                    <div key={sch} className="flex items-center justify-between gap-2">
                                      <span className="text-white font-medium truncate">{sch}</span>
                                      <span className="font-mono text-amber-300 tabular-nums shrink-0">
                                        {contest.officialScores[idx]}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </aside>

              {/* Right Main Area: Brilla-Style Slide Deck Presentation Stage */}
              <div
                ref={slideStageRef}
                className={`xl:col-span-9 space-y-4 ${
                  isFullscreen ? 'bg-[#040A1E] p-6 overflow-y-auto' : ''
                }`}
              >
                {/* Top Deck Toolbar */}
                <div className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1">
                    {(
                      [
                        { key: 'cover', label: 'Title' },
                        { key: 'Round 1: Fundamentals', label: 'Round 1' },
                        { key: 'Round 2: Speed Race', label: 'Round 2' },
                        { key: 'Round 3: Problem of the Day', label: 'Round 3' },
                        { key: 'Round 4: True or False', label: 'Round 4' },
                        { key: 'Round 5: Riddles', label: 'Round 5' },
                        { key: 'summary', label: 'Standings' },
                      ] as { key: DeckSlide['sectionKey']; label: string }[]
                    ).map((tab) => {
                      const hasSlides = slides.some((s) => s.sectionKey === tab.key);
                      if (!hasSlides) return null;
                      const active = currentSlide?.sectionKey === tab.key && viewMode === 'slides';
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => jumpToSection(tab.key)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-blue-600 text-white'
                              : 'text-slate-300 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="inline-flex p-0.5 rounded-lg bg-[#060E2A] border border-blue-500/20">
                      <button
                        type="button"
                        onClick={() => setViewMode('slides')}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                          viewMode === 'slides'
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Presentation className="w-3.5 h-3.5" />
                        Slide View
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('grid')}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                          viewMode === 'grid'
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <LayoutGrid className="w-3.5 h-3.5" />
                        Slide Grid
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen presentation'}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#060E2A] hover:bg-blue-950 border border-blue-500/25 text-xs font-medium text-slate-200 whitespace-nowrap"
                    >
                      {isFullscreen ? (
                        <>
                          <Minimize2 className="w-3.5 h-3.5" />
                          Exit
                        </>
                      ) : (
                        <>
                          <Maximize2 className="w-3.5 h-3.5" />
                          Present
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {viewMode === 'grid' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {slides.map((sl, idx) => {
                      const isCurrent = idx === slideIndex;
                      const isAnswered =
                        sl.kind === 'question' ? resultMap[sl.question.id] !== undefined : false;

                      return (
                        <button
                          key={sl.id}
                          type="button"
                          onClick={() => {
                            setSlideIndex(idx);
                            setViewMode('slides');
                          }}
                          className={`text-left rounded-xl p-4 border transition-colors flex flex-col justify-between min-h-[138px] ${
                            isCurrent
                              ? 'bg-[#152D75] border-blue-400'
                              : 'bg-[#0A163D] border-blue-500/20 hover:border-blue-400/50'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                            <span>SLIDE {idx + 1}</span>
                            {isAnswered && (
                              <span className="text-emerald-300 font-sans font-semibold">
                                Checked
                              </span>
                            )}
                          </div>

                          {sl.kind === 'cover' && (
                            <div>
                              <div className="text-sm font-bold text-white">
                                {activeContest.title}
                              </div>
                              <div className="text-xs text-sky-300 mt-1">
                                {activeContest.schools.join(' vs. ')}
                              </div>
                            </div>
                          )}

                          {sl.kind === 'round-intro' && (
                            <div>
                              <div className="text-sm font-bold text-amber-300">{sl.round}</div>
                              <div className="text-xs text-slate-300 mt-1">
                                {sl.questionCount} slide{sl.questionCount === 1 ? '' : 's'}
                              </div>
                            </div>
                          )}

                          {sl.kind === 'question' && (
                            <div>
                              <div className="text-[11px] text-sky-300 font-medium">
                                {sl.round} · {sl.question.subject}
                              </div>
                              <div className="text-xs text-white font-medium mt-1 line-clamp-2">
                                {sl.question.topic}
                              </div>
                            </div>
                          )}

                          {sl.kind === 'summary' && (
                            <div>
                              <div className="text-sm font-bold text-emerald-300">
                                Official Standings
                              </div>
                              <div className="text-xs text-slate-300 mt-1">
                                Final 3-school podium scores
                              </div>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-2xl bg-gradient-to-br from-[#0B1948] via-[#081336] to-[#050C24] border border-blue-400/35 shadow-2xl overflow-hidden flex flex-col">
                    {/* Top Slide Header Bar */}
                    <div className="px-5 py-3 bg-[#060E2A]/90 border-b border-blue-500/20 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex flex-wrap items-center gap-2 text-slate-300">
                        <span className="font-display font-bold text-amber-400">CTK NSMQ</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-white font-semibold">{deckHeaderTitle}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-sky-300">{currentSlide.label}</span>
                      </div>
                      <div className="font-mono text-slate-300 tabular-nums">
                        Slide {slideIndex + 1} / {slides.length}
                      </div>
                    </div>

                    {/* Slide Body Canvas */}
                    <div className="p-6 sm:p-8 lg:p-10 min-h-[460px] flex flex-col justify-between">
                      {currentSlide.kind === 'cover' && isAllBankSlideDeck && (
                        <div className="space-y-6 my-auto">
                          <div className="space-y-2">
                            <div className="text-xs font-medium text-sky-300">
                              Complete Verbatim Question Bank · Untimed Slides
                            </div>
                            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight text-balance">
                              NSMQ Question Bank Slides
                            </h2>
                            <p className="text-sm text-slate-300 max-w-2xl">
                              Step through every available question in the bank verbatim across Rounds 1–5 with zero countdown pressure. Use Arrow Left / Arrow Right to navigate slides and Space to reveal answers.
                            </p>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                            {ROUND_ORDER.map((rName) => {
                              const count = filteredQuestionBank.filter((q) => q.round === rName).length;
                              return (
                                <button
                                  key={rName}
                                  type="button"
                                  onClick={() => jumpToSection(rName)}
                                  className="rounded-xl bg-[#060E2A]/90 border border-blue-400/25 hover:border-blue-400 p-3.5 text-left transition-colors"
                                >
                                  <div className="text-[11px] font-mono text-sky-300">
                                    {rName.split(':')[0]}
                                  </div>
                                  <div className="text-xs font-semibold text-white mt-0.5 truncate">
                                    {rName.split(':')[1]?.trim()}
                                  </div>
                                  <div className="font-mono text-lg font-bold text-amber-300 mt-1 tabular-nums">
                                    {count} Q{count === 1 ? '' : 's'}
                                  </div>
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <span className="text-xs text-slate-400">
                              Showing {filteredQuestionBank.length} matching question slide{filteredQuestionBank.length === 1 ? '' : 's'}
                            </span>
                            <button
                              type="button"
                              onClick={goNext}
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold whitespace-nowrap"
                            >
                              Start Question Slides
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {currentSlide.kind === 'cover' && !isAllBankSlideDeck && (
                        <div className="space-y-6 my-auto">
                          <div className="space-y-2">
                            <div className="text-xs font-medium text-sky-300 flex flex-wrap items-center gap-2">
                              <span>{activeContest.year} National Science &amp; Maths Quiz</span>
                              <span aria-hidden="true">·</span>
                              <span>{activeContest.stage}</span>
                              <span aria-hidden="true">·</span>
                              <span>{activeContest.dateLabel}</span>
                            </div>
                            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight text-balance">
                              {activeContest.title}
                            </h2>
                            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-300">
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                                {activeContest.venue}
                              </span>
                              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-violet-500/15 border border-violet-400/35 text-violet-200">
                                Official Scores + CTK Practice Training Slides
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {activeContest.schools.map((sch, idx) => (
                              <div
                                key={sch}
                                className="rounded-xl bg-[#060E2A]/90 border border-blue-400/25 p-4 flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="text-[11px] text-slate-400">
                                    Podium {String.fromCharCode(65 + idx)}
                                  </div>
                                  <div className="text-sm sm:text-base font-bold text-white truncate">
                                    {sch}
                                  </div>
                                </div>
                                <div className="font-mono text-xl font-bold text-amber-300 tabular-nums shrink-0">
                                  {activeContest.officialScores[idx]}
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="rounded-xl bg-[#060E2A]/80 border border-blue-500/20 overflow-x-auto">
                            <table className="w-full text-left text-xs">
                              <thead>
                                <tr className="border-b border-blue-500/20 text-slate-400">
                                  <th className="py-2.5 px-4 font-medium">Contest Round</th>
                                  {activeContest.schools.map((sch) => (
                                    <th
                                      key={sch}
                                      className="py-2.5 px-4 font-semibold text-white text-right"
                                    >
                                      {sch}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-blue-500/15 font-mono tabular-nums">
                                {(
                                  [
                                    ['Round 1 (Fundamentals)', activeContest.roundProgression.round1],
                                    ['Round 2 (Speed Race)', activeContest.roundProgression.round2],
                                    ['Round 3 (Problem of the Day)', activeContest.roundProgression.round3],
                                    ['Round 4 (True or False)', activeContest.roundProgression.round4],
                                    ['Round 5 (Final Scores)', activeContest.roundProgression.round5],
                                  ] as [string, [number, number, number]][]
                                ).map(([label, scores], rIdx) => (
                                  <tr
                                    key={label}
                                    className={rIdx === 4 ? 'bg-blue-600/15 font-bold' : ''}
                                  >
                                    <td className="py-2 px-4 font-sans text-slate-200">{label}</td>
                                    {scores.map((val, sIdx) => (
                                      <td
                                        key={sIdx}
                                        className={`py-2 px-4 text-right ${
                                          rIdx === 4 ? 'text-amber-300' : 'text-slate-200'
                                        }`}
                                      >
                                        {val}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <button
                              type="button"
                              onClick={() =>
                                onLaunchTraining({
                                  round: 'ThreeSchoolContest',
                                  contestId: activeContest.id,
                                  schoolIndex: 0,
                                })
                              }
                              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold"
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                              Simulate Contest Live
                            </button>
                            <button
                              type="button"
                              onClick={goNext}
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold whitespace-nowrap"
                            >
                              Open Round 1 Slides
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {currentSlide.kind === 'round-intro' && (
                        <div className="my-auto max-w-2xl mx-auto text-center space-y-5 py-6">
                          <div className="text-xs font-semibold text-amber-300 tracking-wide">
                            {isAllBankSlideDeck
                              ? 'NSMQ Question Bank Slides · Verbatim Questions'
                              : `${activeContest.year} ${activeContest.stage} · ${activeContest.schools.join(' vs. ')}`}
                          </div>
                          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
                            {currentSlide.round}
                          </h2>
                          <p className="text-base text-sky-200 font-medium">
                            {ROUND_RULES[currentSlide.round].subtitle}
                          </p>
                          <p className="text-sm text-slate-300 leading-relaxed">
                            {ROUND_RULES[currentSlide.round].description}
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-left">
                            <div className="p-3.5 rounded-xl bg-[#060E2A] border border-blue-500/20">
                              <div className="text-[11px] text-slate-400">Scoring</div>
                              <div className="text-xs font-semibold text-amber-300 mt-1">
                                {ROUND_RULES[currentSlide.round].scoring}
                              </div>
                            </div>
                            <div className="p-3.5 rounded-xl bg-[#060E2A] border border-blue-500/20">
                              <div className="text-[11px] text-slate-400">Slide Pace</div>
                              <div className="text-xs font-semibold text-white mt-1">
                                {ROUND_RULES[currentSlide.round].modeNote}
                              </div>
                            </div>
                            <div className="p-3.5 rounded-xl bg-[#060E2A] border border-blue-500/20">
                              <div className="text-[11px] text-slate-400">Slides in Round</div>
                              <div className="text-xs font-semibold text-sky-300 font-mono tabular-nums mt-1">
                                {currentSlide.questionCount} question slide
                                {currentSlide.questionCount === 1 ? '' : 's'}
                              </div>
                            </div>
                          </div>

                          <div className="pt-2">
                            <button
                              type="button"
                              onClick={goNext}
                              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-semibold"
                            >
                              Proceed to Question 1
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {currentSlide.kind === 'question' &&
                        (() => {
                          const q = currentSlide.question;
                          const isBookmarked = progress.bookmarkedIds.includes(q.id);
                          const isMastered = progress.masteredIds.includes(q.id);
                          const checkState = resultMap[q.id];
                          const isRevealed = revealedMap[q.id] ?? false;
                          const revealedClues = clueMap[q.id] ?? 1;
                          const assignedSchool =
                            currentSlide.assignedSchoolIndex !== undefined
                              ? activeContest.schools[currentSlide.assignedSchoolIndex]
                              : null;

                          return (
                            <div className="space-y-5 flex-1 flex flex-col justify-between">
                              <div className="space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-blue-500/20">
                                  <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className="font-mono font-bold text-amber-300">
                                      {currentSlide.round}
                                    </span>
                                    <span aria-hidden="true" className="text-slate-500">
                                      ·
                                    </span>
                                    <span className="text-sky-300 font-semibold">{q.subject}</span>
                                    <span aria-hidden="true" className="text-slate-500">
                                      ·
                                    </span>
                                    <span className="text-slate-200">{q.topic}</span>
                                    {assignedSchool ? (
                                      <>
                                        <span aria-hidden="true" className="text-slate-500">
                                          ·
                                        </span>
                                        <span className="text-emerald-300 font-semibold">
                                          Turn: {assignedSchool}
                                        </span>
                                      </>
                                    ) : (
                                      <>
                                        <span aria-hidden="true" className="text-slate-500">
                                          ·
                                        </span>
                                        <span className="text-violet-300 font-medium">
                                          {isAllBankSlideDeck
                                            ? q.yearUnknown
                                              ? 'Open Public Archive'
                                              : `${q.year} · ${q.stage}`
                                            : 'Open to All 3 Schools'}
                                        </span>
                                      </>
                                    )}
                                    <span
                                      className={`font-mono text-[10px] px-2 py-0.5 rounded border ${
                                        q.originType === 'Official Verified Transcript'
                                          ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                                          : 'bg-violet-500/15 border-violet-400/35 text-violet-200'
                                      }`}
                                    >
                                      {q.originType ?? 'Practice Simulation Set'}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => onToggleBookmark(q.id)}
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                                        isBookmarked
                                          ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                                          : 'bg-[#060E2A] border-blue-500/20 text-slate-300 hover:text-white'
                                      }`}
                                    >
                                      <Bookmark className="w-3 h-3" />
                                      {isBookmarked ? 'Saved' : 'Save'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onToggleMastered(q.id)}
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                                        isMastered
                                          ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                                          : 'bg-[#060E2A] border-blue-500/20 text-slate-300 hover:text-white'
                                      }`}
                                    >
                                      <CheckCircle2 className="w-3 h-3" />
                                      {isMastered ? 'Mastered' : 'Master'}
                                    </button>
                                  </div>
                                </div>

                                {q.preamble && (
                                  <div className="p-4 rounded-xl bg-[#0E1E4F]/90 border border-blue-400/30 space-y-1">
                                    <div className="text-[11px] font-mono font-semibold text-amber-300">
                                      PREAMBLE
                                    </div>
                                    <div className="text-sm text-slate-100 leading-relaxed">
                                      <MathText text={q.preamble} />
                                    </div>
                                  </div>
                                )}

                                <div className="text-base sm:text-xl text-white font-medium leading-relaxed py-1">
                                  <MathText text={q.prompt} />
                                </div>

                                {q.clues && (
                                  <div className="space-y-2.5">
                                    <div className="flex items-center justify-between">
                                      <span className="text-xs font-semibold text-amber-300">
                                        Progressive Riddle Clues
                                      </span>
                                      {revealedClues < q.clues.length && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setClueMap((prev) => ({
                                              ...prev,
                                              [q.id]: revealedClues + 1,
                                            }))
                                          }
                                          className="px-3 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-xs font-semibold text-amber-300"
                                        >
                                          Reveal Clue #{revealedClues + 1} (
                                          {q.clues[revealedClues].points} pts)
                                        </button>
                                      )}
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                      {q.clues.slice(0, revealedClues).map((c) => (
                                        <div
                                          key={c.clueNumber}
                                          className="p-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs sm:text-sm text-slate-100"
                                        >
                                          <div className="flex justify-between font-mono text-[11px] text-amber-300 mb-1">
                                            <span>CLUE {c.clueNumber}</span>
                                            <span>{c.points} PTS</span>
                                          </div>
                                          <MathText text={c.text} />
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {q.options ? (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                                    {q.options.map((opt) => (
                                      <button
                                        key={opt}
                                        type="button"
                                        onClick={() =>
                                          handleCheck(
                                            q,
                                            opt,
                                            isAllBankSlideDeck
                                              ? {
                                                  id: 'all-question-bank-slides',
                                                  title: 'Complete NSMQ Question Bank Slides',
                                                  totalQuestions: Math.max(
                                                    1,
                                                    contestQuestionIds.length
                                                  ),
                                                }
                                              : undefined
                                          )
                                        }
                                        className="p-3.5 rounded-xl bg-[#060E2A] hover:bg-[#102257] border border-blue-500/25 hover:border-blue-400 text-left text-xs sm:text-sm text-white transition-colors"
                                      >
                                        <MathText text={opt} />
                                      </button>
                                    ))}
                                  </div>
                                ) : (
                                  <form
                                    onSubmit={(e) => {
                                      e.preventDefault();
                                      handleCheck(
                                        q,
                                        typedMap[q.id] ?? '',
                                        isAllBankSlideDeck
                                          ? {
                                              id: 'all-question-bank-slides',
                                              title: 'Complete NSMQ Question Bank Slides',
                                              totalQuestions: Math.max(
                                                1,
                                                contestQuestionIds.length
                                              ),
                                            }
                                          : undefined
                                      );
                                    }}
                                    className="flex flex-col sm:flex-row gap-2.5 pt-1"
                                  >
                                    <input
                                      type="text"
                                      value={typedMap[q.id] ?? ''}
                                      onChange={(e) =>
                                        setTypedMap((prev) => ({
                                          ...prev,
                                          [q.id]: e.target.value,
                                        }))
                                      }
                                      placeholder="Type your answer to test yourself on this slide..."
                                      className="flex-1 h-10 px-4 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400"
                                    />
                                    <button
                                      type="submit"
                                      className="px-4 h-10 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold whitespace-nowrap"
                                    >
                                      Check Answer
                                    </button>
                                  </form>
                                )}

                                {checkState && (
                                  <div
                                    className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs ${
                                      checkState === 'correct'
                                        ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                                        : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
                                    }`}
                                  >
                                    {checkState === 'correct' ? (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                    ) : (
                                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                                    )}
                                    <span>
                                      {checkState === 'correct' ? 'Correct!' : 'Incorrect.'} Verified
                                      Answer:{' '}
                                      <strong className="font-mono text-white">
                                        <MathText text={q.officialAnswer} />
                                      </strong>
                                    </span>
                                  </div>
                                )}

                                {isRevealed && (
                                  <div className="space-y-4">
                                    <div className="rounded-xl bg-[#060E2A] border border-emerald-400/35 p-4 space-y-3 text-xs sm:text-sm">
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="font-semibold text-emerald-400">
                                          Answer: <MathText text={q.officialAnswer} />
                                        </span>
                                        {q.formulaHint && (
                                          <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                                            <Lightbulb className="w-3.5 h-3.5" />
                                            <MathText text={q.formulaHint} />
                                          </span>
                                        )}
                                      </div>

                                      {q.rubricSteps && (
                                        <div className="space-y-2 pt-2 border-t border-blue-500/20">
                                          <div className="text-xs font-semibold text-amber-300">
                                            10-Mark Official Marking Scheme
                                          </div>
                                          {q.rubricSteps.map((step, sIdx) => (
                                            <div
                                              key={sIdx}
                                              className="p-2.5 rounded-lg bg-[#0A163D] text-xs space-y-1"
                                            >
                                              <div className="flex justify-between font-semibold text-white">
                                                <MathText text={step.label} />
                                                <span className="font-mono text-sky-300 ml-2 shrink-0">
                                                  {step.marks} marks
                                                </span>
                                              </div>
                                              <div className="text-slate-300">
                                                <MathText text={step.solutionDetail} />
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      )}

                                      <div className="text-slate-200 leading-relaxed">
                                        <MathText text={q.explanation} />
                                      </div>
                                    </div>

                                    {/* Integrated AI Tutor after Attempt or Reveal */}
                                    <AiTutorPanel
                                      question={q}
                                      userAnswer={typedMap[q.id]}
                                      contestTitle={
                                        isAllBankSlideDeck ? q.contestFixture : activeContest.title
                                      }
                                      importedQuestions={importedQuestions}
                                      historicalContests={historicalContests}
                                    />
                                  </div>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-blue-500/15">
                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={toggleRevealCurrent}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-400/40 text-xs font-semibold text-emerald-200"
                                  >
                                    {isRevealed ? (
                                      <>
                                        <EyeOff className="w-3.5 h-3.5" />
                                        Hide Answer
                                      </>
                                    ) : (
                                      <>
                                        <Eye className="w-3.5 h-3.5" />
                                        Reveal Answer &amp; AI Tutor (Space)
                                      </>
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      onDiscussInForum({
                                        title: isAllBankSlideDeck
                                          ? `${q.yearUnknown ? 'NSMQ Archive' : q.year} ${q.stage} (${q.subject}): ${q.topic}`
                                          : `${activeContest.year} ${activeContest.stage} (${q.subject}): ${q.topic}`,
                                        body: isAllBankSlideDeck
                                          ? `From ${q.contestFixture} (${q.round}):\n\n${q.preamble ? q.preamble + '\n\n' : ''}${q.prompt}`
                                          : `From ${activeContest.title} (${activeContest.schools.join(' vs. ')} — ${q.round}):\n\n${q.preamble ? q.preamble + '\n\n' : ''}${q.prompt}`,
                                        category: 'Past Paper Help',
                                        subject: q.subject,
                                        yearTag: isAllBankSlideDeck ? q.year : activeContest.year,
                                      })
                                    }
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#060E2A] hover:bg-blue-950 border border-blue-500/30 text-xs font-semibold text-amber-300"
                                  >
                                    <MessageSquare className="w-3.5 h-3.5" />
                                    Discuss in Forum
                                  </button>
                                </div>

                                {q.formulaHint && !isRevealed && (
                                  <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                                    <Lightbulb className="w-3.5 h-3.5" />
                                    <MathText text={q.formulaHint} />
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })()}

                      {currentSlide.kind === 'summary' && isAllBankSlideDeck && (
                        <div className="space-y-6 my-auto text-center max-w-xl mx-auto">
                          <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
                          <div>
                            <div className="text-xs font-semibold text-amber-300">
                              End of Question Bank Slides
                            </div>
                            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                              Complete NSMQ Question Bank Summary
                            </h2>
                            <p className="text-xs text-slate-300 mt-2">
                              Self-check progress across these slides: {deckCorrectCount} correct out of{' '}
                              {deckCheckedCount} attempted ({contestQuestionIds.length} total question slides).
                            </p>
                          </div>
                          <div className="flex flex-wrap justify-center gap-3 pt-2">
                            <button
                              type="button"
                              onClick={() => setSlideIndex(0)}
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
                            >
                              <RotateCcw className="w-4 h-4" />
                              Back to Slide 1
                            </button>
                          </div>
                        </div>
                      )}

                      {currentSlide.kind === 'summary' && !isAllBankSlideDeck && (
                        <div className="space-y-6 my-auto">
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                              <div className="text-xs font-semibold text-amber-300">
                                End of Contest Slide Deck
                              </div>
                              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                                {activeContest.title} — Official Standings
                              </h2>
                              <p className="text-xs text-slate-300 mt-1">
                                Self-check progress in this deck: {deckCorrectCount} correct out of{' '}
                                {deckCheckedCount} attempted ({contestQuestionIds.length} total
                                question slides).
                              </p>
                            </div>

                            <Trophy className="w-10 h-10 text-amber-400 shrink-0" />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {rankedOfficialPodium.map((entry, idx) => (
                              <div
                                key={entry.name}
                                className={`rounded-2xl p-5 border ${
                                  idx === 0
                                    ? 'bg-amber-500/15 border-amber-400/50'
                                    : 'bg-[#060E2A] border-blue-500/25'
                                }`}
                              >
                                <div className="flex items-center justify-between text-xs mb-1">
                                  <span className="font-mono font-bold text-amber-300">
                                    #{idx + 1} PLACE
                                  </span>
                                  {idx === 0 && <Crown className="w-4 h-4 text-amber-300" />}
                                </div>
                                <div className="text-base font-bold text-white">{entry.name}</div>
                                <div className="text-2xl font-bold font-mono text-white tabular-nums mt-2">
                                  {entry.score} pts
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-wrap gap-3 pt-2">
                            <button
                              type="button"
                              onClick={() =>
                                onLaunchTraining({
                                  round: 'ThreeSchoolContest',
                                  contestId: activeContest.id,
                                  schoolIndex: 0,
                                })
                              }
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-semibold"
                            >
                              <Play className="w-4 h-4 fill-current" />
                              Play Live 3-School Simulation
                            </button>
                            <button
                              type="button"
                              onClick={() => setSlideIndex(0)}
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#060E2A] hover:bg-blue-950 border border-blue-500/30 text-slate-200 text-sm font-medium"
                            >
                              <RotateCcw className="w-4 h-4" />
                              Restart Slide Deck
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bottom Slide Deck Controls & Filmstrip */}
                    <div className="px-5 py-3.5 bg-[#060E2A]/95 border-t border-blue-500/20 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          disabled={slideIndex === 0}
                          onClick={goPrev}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A163D] hover:bg-blue-900/50 disabled:opacity-40 border border-blue-500/25 text-xs font-semibold text-white transition-colors whitespace-nowrap"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          Previous Slide
                        </button>

                        <div className="flex items-center gap-3 text-xs text-slate-300 font-mono tabular-nums">
                          <span>
                            Slide {slideIndex + 1} of {slides.length}
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={slideIndex >= slides.length - 1}
                          onClick={goNext}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-xs font-semibold text-white transition-colors whitespace-nowrap"
                        >
                          Next Slide
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                        {slides.map((sl, idx) => {
                          const active = idx === slideIndex;
                          const answered =
                            sl.kind === 'question' ? resultMap[sl.question.id] : undefined;
                          return (
                            <button
                              key={sl.id}
                              type="button"
                              onClick={() => setSlideIndex(idx)}
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono border transition-colors whitespace-nowrap shrink-0 ${
                                active
                                  ? 'bg-blue-600 border-blue-400 text-white font-bold'
                                  : answered === 'correct'
                                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                                  : answered === 'incorrect'
                                  ? 'bg-rose-500/15 border-rose-400/40 text-rose-200'
                                  : 'bg-[#0A163D] border-blue-500/20 text-slate-400 hover:text-white'
                              }`}
                            >
                              {idx + 1}. {sl.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
