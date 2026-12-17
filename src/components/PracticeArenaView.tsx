import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bookmark,
  CheckCircle2,
  Clock,
  Crown,
  ExternalLink,
  History,
  Lightbulb,
  Play,
  RotateCcw,
  ShieldCheck,
  SkipForward,
  Trophy,
  UserCheck,
  Users,
  XCircle,
  Zap,
} from 'lucide-react';
import { THREE_SCHOOL_CONTESTS, ThreeSchoolContest } from '../data/contests';
import { NSMQ_QUESTIONS } from '../data/questions';
import {
  AttemptQuestionOutcome,
  ContestAttemptRecord,
  ContestQuestionRecord,
  HistoricalContestRecord,
  NsmqQuestion,
  NsmqRound,
  Subject,
  TrainPreset,
  UserProgress,
} from '../types/nsmq';
import { checkQuestionAnswer } from '../utils/answerCheck';
import { AiTutorPanel } from './AiTutorPanel';
import { MathText } from './MathText';

interface PracticeArenaViewProps {
  mode: 'practice' | 'riddles';
  preset: TrainPreset | null;
  progress: UserProgress;
  historicalContests: HistoricalContestRecord[];
  importedQuestions: ContestQuestionRecord[];
  onToggleBookmark: (id: string) => void;
  onSaveAttempt: (attempt: ContestAttemptRecord) => void;
  onCompleteSession: (record: {
    modeLabel: string;
    subjectFilter: Subject | 'All';
    score: number;
    maxScore: number;
    correctCount: number;
    totalQuestions: number;
    avgSeconds: number;
    results: { questionId: string; correct: boolean }[];
  }) => void;
}

interface ArenaItem {
  question: NsmqQuestion;
  assignedSchoolIndex?: 0 | 1 | 2;
}

interface AnswerOutcome {
  question: NsmqQuestion;
  userAnswer: string;
  isCorrect: boolean;
  isPassed: boolean;
  pointsAwarded: number;
  secondsTaken: number;
  assignedSchoolIndex?: 0 | 1 | 2;
  rivalNote?: string;
}

const ROUND_ORDER_INDEX: Record<NsmqRound, number> = {
  'Round 1: Fundamentals': 1,
  'Round 2: Speed Race': 2,
  'Round 3: Problem of the Day': 3,
  'Round 4: True or False': 4,
  'Round 5: Riddles': 5,
};

function convertImportedToNsmqQuestion(
  q: ContestQuestionRecord,
  contestTitle: string
): NsmqQuestion {
  return {
    id: q.id,
    year: q.year,
    stage: q.competition_stage,
    contestFixture: contestTitle,
    round: q.round,
    subject: q.subject,
    topic: q.topic,
    difficulty:
      q.competition_stage === 'Grand Finale' || q.competition_stage === 'Semi-Finals'
        ? 'Championship'
        : 'Competition',
    preamble: q.preamble || undefined,
    prompt: q.question_text,
    officialAnswer: q.answer,
    acceptedAliases: q.accepted_aliases,
    explanation: q.explanation,
    originType: q.source_origin,
    sourceUrl: q.source_url,
    recordingUrl: q.recording_url,
    verificationStatus: q.verification_status,
    questionNumber: q.question_number,
    marks: q.marks,
    contestId: q.contest_id,
  };
}

export const PracticeArenaView: React.FC<PracticeArenaViewProps> = ({
  mode,
  preset,
  progress,
  historicalContests,
  importedQuestions,
  onToggleBookmark,
  onSaveAttempt,
  onCompleteSession,
}) => {
  const initialMode: NsmqRound | 'Mixed' | 'GrandChallenge' | 'ThreeSchoolContest' =
    mode === 'riddles'
      ? 'Round 5: Riddles'
      : preset?.round ?? 'ThreeSchoolContest';

  const [simType, setSimType] = useState<'individual' | 'team' | 'replay'>(
    preset?.practiceMode ?? 'individual'
  );
  const [selectedRound, setSelectedRound] = useState<
    NsmqRound | 'Mixed' | 'GrandChallenge' | 'ThreeSchoolContest'
  >(initialMode);
  const [selectedSubject, setSelectedSubject] = useState<Subject | 'All'>(preset?.subject ?? 'All');
  const [selectedContestId, setSelectedContestId] = useState<string>(
    preset?.contestId ?? THREE_SCHOOL_CONTESTS[0].id
  );
  const [selectedHistoricalId, setSelectedHistoricalId] = useState<string>(
    historicalContests[0]?.contest_id ?? ''
  );
  const [userSchoolIdx, setUserSchoolIdx] = useState<0 | 1 | 2>(preset?.schoolIndex ?? 0);
  const [questionLimit, setQuestionLimit] = useState<number>(mode === 'riddles' ? 6 : 8);
  const [teamMembers, setTeamMembers] = useState<[string, string, string]>([
    progress.profile.name || 'Contestant 1',
    'Teammate 2 (Chem/Bio)',
    'Teammate 3 (Math/Phys)',
  ]);

  // Active arena state
  const [phase, setPhase] = useState<'setup' | 'running' | 'summary'>('setup');
  const [attemptId, setAttemptId] = useState<string>('');
  const [attemptCreatedIso, setAttemptCreatedIso] = useState<string>('');
  const [activeContest, setActiveContest] = useState<ThreeSchoolContest | null>(null);
  const [activeHistorical, setActiveHistorical] = useState<HistoricalContestRecord | null>(null);
  const [schoolScores, setSchoolScores] = useState<[number, number, number]>([0, 0, 0]);
  const [deck, setDeck] = useState<ArenaItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());

  // Question interaction state
  const [typedInput, setTypedInput] = useState('');
  const [clueIndex, setClueIndex] = useState(1);
  const [rubricChecked, setRubricChecked] = useState<boolean[]>([]);
  const [scratchNotes, setScratchNotes] = useState('');
  const [stepOutcome, setStepOutcome] = useState<AnswerOutcome | null>(null);
  const [outcomes, setOutcomes] = useState<AnswerOutcome[]>([]);
  const [expandedSummaryTutorIdx, setExpandedSummaryTutorIdx] = useState<number | null>(null);

  // Full searchable question lookup across bank, 3-school decks, and imported historical items
  const allKnownQuestionsMap = useMemo(() => {
    const map = new Map<string, NsmqQuestion>();
    for (const q of NSMQ_QUESTIONS) map.set(q.id, q);
    for (const c of THREE_SCHOOL_CONTESTS) {
      for (const t of c.round1) map.set(t.question.id, t.question);
      for (const q of c.round2) map.set(q.id, q);
      map.set(c.round3.id, c.round3);
      for (const t of c.round4) map.set(t.question.id, t.question);
      for (const q of c.round5) map.set(q.id, q);
    }
    for (const iq of importedQuestions) {
      const hc = historicalContests.find((c) => c.contest_id === iq.contest_id);
      map.set(iq.id, convertImportedToNsmqQuestion(iq, hc?.title || `${iq.year} ${iq.competition_stage}`));
    }
    return map;
  }, [importedQuestions, historicalContests]);

  const unfinishedAttempts = useMemo(
    () =>
      progress.attempts
        .filter((a) => a.status === 'in_progress' && a.mode_type !== 'slides')
        .sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso)),
    [progress.attempts]
  );

  const selectedHistoricalObj = useMemo(() => {
    return (
      historicalContests.find((c) => c.contest_id === selectedHistoricalId) ??
      historicalContests[0] ??
      null
    );
  }, [historicalContests, selectedHistoricalId]);

  const historicalImportedForSelected = useMemo(() => {
    if (!selectedHistoricalObj) return [];
    return importedQuestions
      .filter(
        (q) =>
          q.contest_id === selectedHistoricalObj.contest_id &&
          q.approval_status === 'approved'
      )
      .sort((a, b) => {
        const ra = ROUND_ORDER_INDEX[a.round] ?? 99;
        const rb = ROUND_ORDER_INDEX[b.round] ?? 99;
        if (ra !== rb) return ra - rb;
        return a.question_number - b.question_number;
      });
  }, [importedQuestions, selectedHistoricalObj]);

  const selectedContestObj = useMemo(() => {
    return THREE_SCHOOL_CONTESTS.find((c) => c.id === selectedContestId) ?? THREE_SCHOOL_CONTESTS[0];
  }, [selectedContestId]);

  const getRoundSeconds = (q: NsmqQuestion) => {
    if (q.round === 'Round 3: Problem of the Day') return 180;
    if (q.round === 'Round 4: True or False') return 15;
    if (q.round === 'Round 5: Riddles') return 45;
    if (q.round === 'Round 2: Speed Race') return 25;
    return progress.profile.defaultRoundTime || 30;
  };

  const computeMaxScoreForDeck = (items: ArenaItem[]): number => {
    return items.reduce((acc, item) => {
      if (item.question.marks && item.question.marks > 0) return acc + item.question.marks;
      if (item.question.round === 'Round 3: Problem of the Day') return acc + 10;
      if (item.question.round === 'Round 5: Riddles') return acc + 5;
      if (item.question.round === 'Round 4: True or False') return acc + 2;
      return acc + 3;
    }, 0);
  };

  const persistAttemptSnapshot = (
    id: string,
    createdIso: string,
    contestId: string,
    contestTitle: string,
    modeType: 'individual' | 'team' | 'replay',
    status: 'in_progress' | 'completed',
    nextIdx: number,
    nextOutcomes: AnswerOutcome[],
    itemsDeck: ArenaItem[],
    nextSchoolScores: [number, number, number],
    chosenSchoolIdx: 0 | 1 | 2
  ) => {
    const compactOutcomes: AttemptQuestionOutcome[] = nextOutcomes.map((o) => ({
      questionId: o.question.id,
      round: o.question.round,
      subject: o.question.subject,
      topic: o.question.topic,
      prompt: o.question.prompt.slice(0, 600),
      officialAnswer: o.question.officialAnswer.slice(0, 300),
      userAnswer: o.userAnswer.slice(0, 300),
      isCorrect: o.isCorrect,
      isPassed: o.isPassed,
      pointsAwarded: o.pointsAwarded,
      secondsTaken: o.secondsTaken,
      originType: o.question.originType || 'Practice Training Bank',
    }));

    const score = nextOutcomes.reduce((acc, o) => acc + o.pointsAwarded, 0);
    const correctCount = nextOutcomes.filter((o) => o.isCorrect).length;

    onSaveAttempt({
      attemptId: id,
      contest_id: contestId,
      contest_title: contestTitle,
      mode_type: modeType,
      status,
      current_index: nextIdx,
      score,
      max_score: computeMaxScoreForDeck(itemsDeck),
      correct_count: correctCount,
      total_questions: Math.max(1, itemsDeck.length),
      outcomes: compactOutcomes,
      deckQuestionIds: itemsDeck.map((i) => i.question.id),
      schoolScores: nextSchoolScores,
      userSchoolIdx: chosenSchoolIdx,
      teamMembers: modeType === 'team' ? teamMembers : undefined,
      createdAtIso: createdIso,
      updatedAtIso: new Date().toISOString(),
    });
  };

  const resumeSavedAttempt = (attempt: ContestAttemptRecord) => {
    let restoredDeck: ArenaItem[] = [];
    if (attempt.deckQuestionIds && attempt.deckQuestionIds.length > 0) {
      restoredDeck = attempt.deckQuestionIds
        .map((qid) => allKnownQuestionsMap.get(qid))
        .filter((q): q is NsmqQuestion => Boolean(q))
        .map((q) => ({ question: q }));
    }
    if (restoredDeck.length === 0) {
      // Fallback rebuild from THREE_SCHOOL_CONTESTS or NSMQ_QUESTIONS
      const matchedThreeSchool = THREE_SCHOOL_CONTESTS.find((c) => c.id === attempt.contest_id);
      if (matchedThreeSchool) {
        restoredDeck = [
          ...matchedThreeSchool.round1.map((t) => ({
            question: t.question,
            assignedSchoolIndex: t.assignedSchoolIndex,
          })),
          ...matchedThreeSchool.round2.map((q) => ({ question: q })),
          { question: matchedThreeSchool.round3 },
          ...matchedThreeSchool.round4.map((t) => ({
            question: t.question,
            assignedSchoolIndex: t.assignedSchoolIndex,
          })),
          ...matchedThreeSchool.round5.map((q) => ({ question: q })),
        ];
      } else {
        restoredDeck = NSMQ_QUESTIONS.slice(0, Math.max(4, attempt.total_questions)).map((q) => ({
          question: q,
        }));
      }
    }

    const restoredOutcomes: AnswerOutcome[] = attempt.outcomes.map((o) => {
      const qObj = allKnownQuestionsMap.get(o.questionId) ?? {
        id: o.questionId,
        year: 2024,
        stage: 'Grand Finale',
        contestFixture: attempt.contest_title,
        round: (o.round as NsmqRound) || 'Round 1: Fundamentals',
        subject: (o.subject as Subject) || 'Physics',
        topic: o.topic,
        difficulty: 'Competition',
        prompt: o.prompt,
        officialAnswer: o.officialAnswer,
        acceptedAliases: [],
        explanation: 'Loaded from saved attempt review.',
      };
      return {
        question: qObj,
        userAnswer: o.userAnswer,
        isCorrect: o.isCorrect,
        isPassed: o.isPassed,
        pointsAwarded: o.pointsAwarded,
        secondsTaken: o.secondsTaken,
      };
    });

    const safeIdx = Math.min(restoredDeck.length - 1, Math.max(0, attempt.current_index));
    const matchedContest = THREE_SCHOOL_CONTESTS.find((c) => c.id === attempt.contest_id) ?? null;
    const matchedHist =
      historicalContests.find((c) => c.contest_id === attempt.contest_id) ?? null;

    setSimType(attempt.mode_type === 'slides' ? 'individual' : attempt.mode_type);
    setAttemptId(attempt.attemptId);
    setAttemptCreatedIso(attempt.createdAtIso);
    setActiveContest(matchedContest);
    setActiveHistorical(matchedHist);
    setSchoolScores(attempt.schoolScores ?? [0, 0, 0]);
    setUserSchoolIdx(attempt.userSchoolIdx ?? 0);
    if (attempt.teamMembers) setTeamMembers(attempt.teamMembers);
    setDeck(restoredDeck);
    setOutcomes(restoredOutcomes);
    setCurrentIndex(safeIdx);
    setStepOutcome(null);
    setTypedInput('');
    setClueIndex(1);
    setScratchNotes('');
    setRubricChecked(
      restoredDeck[safeIdx]?.question.rubricSteps
        ? restoredDeck[safeIdx].question.rubricSteps.map(() => false)
        : []
    );
    setTimeLeft(getRoundSeconds(restoredDeck[safeIdx].question));
    setQuestionStartTime(Date.now());
    setPhase('running');
  };

  useEffect(() => {
    if (mode === 'riddles') {
      setSelectedRound('Round 5: Riddles');
      setSimType('individual');
      setPhase('setup');
      return;
    }
    if (preset) {
      if (preset.resumeAttemptId) {
        const match = progress.attempts.find((a) => a.attemptId === preset.resumeAttemptId);
        if (match) {
          resumeSavedAttempt(match);
          return;
        }
      }
      if (preset.practiceMode) setSimType(preset.practiceMode);
      const r = preset.round ?? 'ThreeSchoolContest';
      setSelectedRound(r);
      setSelectedSubject(preset.subject ?? 'All');
      if (preset.contestId) {
        setSelectedContestId(preset.contestId);
        setSelectedHistoricalId(preset.contestId);
      }
      if (preset.schoolIndex !== undefined) setUserSchoolIdx(preset.schoolIndex);

      if (r === 'GrandChallenge') {
        startSession(
          'GrandChallenge',
          preset.subject ?? 'All',
          10,
          preset.contestId ?? selectedContestId,
          preset.schoolIndex ?? 0,
          preset.practiceMode ?? 'individual'
        );
      } else {
        setPhase('setup');
      }
    }
  }, [mode, preset]);

  const startSession = (
    roundChoice = selectedRound,
    subjectChoice = selectedSubject,
    countChoice = questionLimit,
    contestIdChoice = selectedContestId,
    chosenSchoolIdx: 0 | 1 | 2 = userSchoolIdx,
    simModeOverride: 'individual' | 'team' | 'replay' = simType
  ) => {
    let items: ArenaItem[] = [];
    let contestObj: ThreeSchoolContest | null = null;
    let histObj: HistoricalContestRecord | null = null;

    if (simModeOverride === 'replay') {
      histObj =
        historicalContests.find((c) => c.contest_id === selectedHistoricalId) ??
        historicalContests[0] ??
        null;

      const matchingImported = histObj
        ? importedQuestions
            .filter((q) => q.contest_id === histObj!.contest_id && q.approval_status === 'approved')
            .sort((a, b) => {
              const ra = ROUND_ORDER_INDEX[a.round] ?? 99;
              const rb = ROUND_ORDER_INDEX[b.round] ?? 99;
              if (ra !== rb) return ra - rb;
              return a.question_number - b.question_number;
            })
        : [];

      if (matchingImported.length > 0 && histObj) {
        items = matchingImported.map((iq) => ({
          question: convertImportedToNsmqQuestion(iq, histObj!.title),
          assignedSchoolIndex:
            iq.assigned_school_index >= 0 && iq.assigned_school_index <= 2
              ? (iq.assigned_school_index as 0 | 1 | 2)
              : undefined,
        }));
      } else {
        // Explicit practice deck modeled on the contest format without claiming to be verbatim transcript
        contestObj =
          THREE_SCHOOL_CONTESTS.find((c) => c.id === contestIdChoice) ?? THREE_SCHOOL_CONTESTS[0];
        items = [
          ...contestObj.round1.map((t) => ({
            question: t.question,
            assignedSchoolIndex: t.assignedSchoolIndex,
          })),
          ...contestObj.round2.map((q) => ({ question: q })),
          { question: contestObj.round3 },
          ...contestObj.round4.map((t) => ({
            question: t.question,
            assignedSchoolIndex: t.assignedSchoolIndex,
          })),
          ...contestObj.round5.map((q) => ({ question: q })),
        ];
      }
    } else if (roundChoice === 'ThreeSchoolContest' || roundChoice === 'GrandChallenge') {
      contestObj =
        THREE_SCHOOL_CONTESTS.find((c) => c.id === contestIdChoice) ?? THREE_SCHOOL_CONTESTS[0];
      items = [
        ...contestObj.round1.map((t) => ({
          question: t.question,
          assignedSchoolIndex: t.assignedSchoolIndex,
        })),
        ...contestObj.round2.map((q) => ({ question: q })),
        { question: contestObj.round3 },
        ...contestObj.round4.map((t) => ({
          question: t.question,
          assignedSchoolIndex: t.assignedSchoolIndex,
        })),
        ...contestObj.round5.map((q) => ({ question: q })),
      ];
    } else {
      const pool = NSMQ_QUESTIONS.filter((q) => {
        if (subjectChoice !== 'All' && q.subject !== subjectChoice) return false;
        if (roundChoice !== 'Mixed' && q.round !== roundChoice) return false;
        return true;
      });
      items = [...pool]
        .sort(() => Math.random() - 0.5)
        .slice(0, countChoice)
        .map((q) => ({ question: q }));
    }

    if (items.length === 0) return;

    const newAttemptId = `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const nowIso = new Date().toISOString();
    const resolvedContestId = histObj?.contest_id ?? contestObj?.id ?? `drill-${roundChoice}`;
    const resolvedTitle =
      histObj?.title ??
      contestObj?.title ??
      `${roundChoice} (${subjectChoice})`;

    setAttemptId(newAttemptId);
    setAttemptCreatedIso(nowIso);
    setActiveContest(contestObj);
    setActiveHistorical(histObj);
    setUserSchoolIdx(chosenSchoolIdx);
    setSchoolScores([0, 0, 0]);
    setDeck(items);
    setCurrentIndex(0);
    setOutcomes([]);
    setStepOutcome(null);
    setExpandedSummaryTutorIdx(null);
    setTypedInput('');
    setClueIndex(1);
    setScratchNotes('');
    setRubricChecked(items[0].question.rubricSteps ? items[0].question.rubricSteps.map(() => false) : []);
    setTimeLeft(getRoundSeconds(items[0].question));
    setQuestionStartTime(Date.now());
    setPhase('running');

    persistAttemptSnapshot(
      newAttemptId,
      nowIso,
      resolvedContestId,
      resolvedTitle,
      simModeOverride,
      'in_progress',
      0,
      [],
      items,
      [0, 0, 0],
      chosenSchoolIdx
    );
  };

  const currentItem = deck[currentIndex];
  const currentQuestion = currentItem?.question;

  // Untimed self-paced progression (no automatic countdown timeout)

  const activeSchoolsList: string[] | null = useMemo(() => {
    if (activeHistorical) {
      return activeHistorical.format_type === '2-school'
        ? [activeHistorical.school_one, activeHistorical.school_two]
        : [activeHistorical.school_one, activeHistorical.school_two, activeHistorical.school_three];
    }
    if (activeContest) return activeContest.schools;
    return null;
  }, [activeHistorical, activeContest]);

  const applyContestScoring = (
    item: ArenaItem,
    userPoints: number,
    isUserCorrect: boolean
  ): { note?: string; nextScores: [number, number, number] } => {
    const nextScores: [number, number, number] = [...schoolScores] as [number, number, number];
    if (!activeSchoolsList) return { nextScores };

    nextScores[userSchoolIdx] += userPoints;

    let note: string | undefined;
    const r = item.question.round;

    if (
      (r === 'Round 1: Fundamentals' || r === 'Round 4: True or False') &&
      item.assignedSchoolIndex !== undefined &&
      item.assignedSchoolIndex < activeSchoolsList.length &&
      item.assignedSchoolIndex !== userSchoolIdx
    ) {
      const rivalIdx = item.assignedSchoolIndex;
      const rivalGetsIt = Math.random() < 0.65;
      if (rivalGetsIt) {
        const rivalPts = r === 'Round 1: Fundamentals' ? 3 : 2;
        nextScores[rivalIdx] += rivalPts;
        note = `${activeSchoolsList[rivalIdx]} answered their turn (+${rivalPts} pts).`;
      } else {
        const penalty = r === 'Round 4: True or False' ? -1 : 0;
        nextScores[rivalIdx] += penalty;
        note = `${activeSchoolsList[rivalIdx]} missed their turn${
          isUserCorrect && r === 'Round 1: Fundamentals' ? ' — you earned a bonus!' : '.'
        }`;
      }
    } else if ((r === 'Round 2: Speed Race' || r === 'Round 5: Riddles') && !isUserCorrect) {
      const rivals = activeSchoolsList.map((_, i) => i).filter((i) => i !== userSchoolIdx);
      if (rivals.length > 0) {
        const buzzRival = rivals[Math.floor(Math.random() * rivals.length)];
        const rivalPts = 3;
        nextScores[buzzRival] += rivalPts;
        note = `${activeSchoolsList[buzzRival]} buzzed in (+${rivalPts} pts).`;
      }
    } else if (r === 'Round 3: Problem of the Day') {
      activeSchoolsList.forEach((_, idx) => {
        if (idx !== userSchoolIdx) {
          nextScores[idx] += 6 + Math.floor(Math.random() * 4);
        }
      });
      note = `All ${activeSchoolsList.length} schools submitted their Problem of the Day solutions.`;
    }

    setSchoolScores(nextScores);
    return { note, nextScores };
  };

  const recordOutcomeAndSave = (
    outcome: AnswerOutcome,
    nextScores: [number, number, number]
  ) => {
    const nextOutcomes = [...outcomes, outcome];
    setStepOutcome(outcome);
    setOutcomes(nextOutcomes);

    const resolvedContestId =
      activeHistorical?.contest_id ?? activeContest?.id ?? `drill-${selectedRound}`;
    const resolvedTitle =
      activeHistorical?.title ??
      activeContest?.title ??
      `${selectedRound} (${selectedSubject})`;

    persistAttemptSnapshot(
      attemptId || `att-${Date.now()}`,
      attemptCreatedIso || new Date().toISOString(),
      resolvedContestId,
      resolvedTitle,
      simType,
      'in_progress',
      currentIndex,
      nextOutcomes,
      deck,
      nextScores,
      userSchoolIdx
    );
  };

  const handleTimeout = () => {
    if (!currentItem || !currentQuestion || stepOutcome) return;
    const { note, nextScores } = applyContestScoring(currentItem, 0, false);
    recordOutcomeAndSave(
      {
        question: currentQuestion,
        userAnswer: 'Time Expired',
        isCorrect: false,
        isPassed: true,
        pointsAwarded: 0,
        secondsTaken: getRoundSeconds(currentQuestion),
        assignedSchoolIndex: currentItem.assignedSchoolIndex,
        rivalNote: note,
      },
      nextScores
    );
  };

  const submitAnswer = (rawAnswer: string, passed = false) => {
    if (!currentItem || !currentQuestion || stepOutcome) return;
    const elapsed = Math.max(1, Math.round((Date.now() - questionStartTime) / 1000));

    if (passed) {
      const { note, nextScores } = applyContestScoring(currentItem, 0, false);
      recordOutcomeAndSave(
        {
          question: currentQuestion,
          userAnswer: 'Passed',
          isCorrect: false,
          isPassed: true,
          pointsAwarded: 0,
          secondsTaken: elapsed,
          assignedSchoolIndex: currentItem.assignedSchoolIndex,
          rivalNote: note,
        },
        nextScores
      );
      return;
    }

    const isCorrect = checkQuestionAnswer(currentQuestion, rawAnswer);
    let points = 0;

    if (currentQuestion.round === 'Round 5: Riddles' && currentQuestion.clues) {
      const activeClue =
        currentQuestion.clues[Math.min(clueIndex - 1, currentQuestion.clues.length - 1)];
      points = isCorrect ? activeClue.points : 0;
    } else if (currentQuestion.round === 'Round 4: True or False') {
      points = isCorrect ? 2 : progress.profile.enablePenalty ? -1 : 0;
    } else if (currentQuestion.round === 'Round 2: Speed Race') {
      points = isCorrect ? 3 : progress.profile.enablePenalty ? -1 : 0;
    } else if (
      activeSchoolsList &&
      currentQuestion.round === 'Round 1: Fundamentals' &&
      currentItem.assignedSchoolIndex !== undefined &&
      currentItem.assignedSchoolIndex !== userSchoolIdx
    ) {
      points = isCorrect ? 1 : 0;
    } else {
      points = isCorrect ? currentQuestion.marks ?? 3 : 0;
    }

    const { note, nextScores } = applyContestScoring(currentItem, points, isCorrect);
    recordOutcomeAndSave(
      {
        question: currentQuestion,
        userAnswer: rawAnswer,
        isCorrect,
        isPassed: false,
        pointsAwarded: points,
        secondsTaken: elapsed,
        assignedSchoolIndex: currentItem.assignedSchoolIndex,
        rivalNote: note,
      },
      nextScores
    );
  };

  const submitPotdRubric = () => {
    if (!currentItem || !currentQuestion || !currentQuestion.rubricSteps || stepOutcome) return;
    const elapsed = Math.max(1, Math.round((Date.now() - questionStartTime) / 1000));
    const earned = currentQuestion.rubricSteps.reduce(
      (sum, step, idx) => sum + (rubricChecked[idx] ? step.marks : 0),
      0
    );
    const { note, nextScores } = applyContestScoring(currentItem, earned, earned >= 5);
    recordOutcomeAndSave(
      {
        question: currentQuestion,
        userAnswer: `Self-graded ${earned}/10 marks`,
        isCorrect: earned >= 5,
        isPassed: false,
        pointsAwarded: earned,
        secondsTaken: elapsed,
        rivalNote: note,
      },
      nextScores
    );
  };

  const advanceNext = () => {
    const nextIdx = currentIndex + 1;
    const resolvedContestId =
      activeHistorical?.contest_id ?? activeContest?.id ?? `drill-${selectedRound}`;
    const resolvedTitle =
      activeHistorical?.title ??
      activeContest?.title ??
      `${selectedRound} (${selectedSubject})`;

    if (nextIdx >= deck.length) {
      const totalScore = outcomes.reduce((acc, o) => acc + o.pointsAwarded, 0);
      const maxScore = computeMaxScoreForDeck(deck);
      const correctCount = outcomes.filter((o) => o.isCorrect).length;
      const avgSeconds =
        outcomes.length > 0
          ? Number(
              (outcomes.reduce((acc, o) => acc + o.secondsTaken, 0) / outcomes.length).toFixed(1)
            )
          : 0;

      persistAttemptSnapshot(
        attemptId || `att-${Date.now()}`,
        attemptCreatedIso || new Date().toISOString(),
        resolvedContestId,
        resolvedTitle,
        simType,
        'completed',
        deck.length - 1,
        outcomes,
        deck,
        schoolScores,
        userSchoolIdx
      );

      onCompleteSession({
        modeLabel: resolvedTitle,
        subjectFilter: activeContest || activeHistorical ? 'All' : selectedSubject,
        score: totalScore,
        maxScore,
        correctCount,
        totalQuestions: outcomes.length,
        avgSeconds,
        results: outcomes.map((o) => ({ questionId: o.question.id, correct: o.isCorrect })),
      });
      setPhase('summary');
      return;
    }

    const nextQ = deck[nextIdx].question;
    setCurrentIndex(nextIdx);
    setStepOutcome(null);
    setTypedInput('');
    setClueIndex(1);
    setScratchNotes('');
    setRubricChecked(nextQ.rubricSteps ? nextQ.rubricSteps.map(() => false) : []);
    setTimeLeft(getRoundSeconds(nextQ));
    setQuestionStartTime(Date.now());

    persistAttemptSnapshot(
      attemptId || `att-${Date.now()}`,
      attemptCreatedIso || new Date().toISOString(),
      resolvedContestId,
      resolvedTitle,
      simType,
      'in_progress',
      nextIdx,
      outcomes,
      deck,
      schoolScores,
      userSchoolIdx
    );
  };

  const availablePoolCount = useMemo(() => {
    if (simType === 'replay') {
      if (historicalImportedForSelected.length > 0) return historicalImportedForSelected.length;
      return (
        selectedContestObj.round1.length +
        selectedContestObj.round2.length +
        1 +
        selectedContestObj.round4.length +
        selectedContestObj.round5.length
      );
    }
    if (selectedRound === 'ThreeSchoolContest' || selectedRound === 'GrandChallenge') {
      return (
        selectedContestObj.round1.length +
        selectedContestObj.round2.length +
        1 +
        selectedContestObj.round4.length +
        selectedContestObj.round5.length
      );
    }
    return NSMQ_QUESTIONS.filter((q) => {
      if (selectedSubject !== 'All' && q.subject !== selectedSubject) return false;
      if (selectedRound !== 'Mixed' && q.round !== selectedRound) return false;
      return true;
    }).length;
  }, [
    simType,
    historicalImportedForSelected.length,
    selectedRound,
    selectedSubject,
    selectedContestObj,
  ]);

  // =========================================================================
  // SETUP SCREEN (Part 6: Individual, Team Squad, Historical Replay, Resume)
  // =========================================================================
  if (phase === 'setup') {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {mode === 'riddles' ? 'Riddle Arena (Round 5)' : 'NSMQ Competition Simulator'}
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            {mode === 'riddles'
              ? 'Decipher 4 progressive clues. Buzz early on Clue 1 for 5 points, Clue 2 for 4 points, or Clues 3–4 for 3 points.'
              : 'Train solo, rotate with a 3-member school team, or replay verified historical NSMQ fixtures with authentic round formats and AI Tutor review.'}
          </p>
        </div>

        {/* Resume Unfinished Simulations */}
        {unfinishedAttempts.length > 0 && (
          <div className="rounded-2xl bg-amber-500/10 border border-amber-400/35 p-4 space-y-3">
            <div className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
              <History className="w-4 h-4" />
              Unfinished Contest Simulations ({unfinishedAttempts.length})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {unfinishedAttempts.slice(0, 4).map((att) => (
                <div
                  key={att.attemptId}
                  className="p-3 rounded-xl bg-[#060E2A] border border-blue-500/25 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">
                      {att.contest_title}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {att.mode_type.toUpperCase()} · Q{att.current_index + 1}/{att.total_questions} · Score {att.score} pts
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => resumeSavedAttempt(att)}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold shrink-0"
                  >
                    Resume
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-6 space-y-6">
          {/* Simulation Mode Selector */}
          {mode !== 'riddles' && (
            <div>
              <div className="text-xs font-semibold text-slate-300 mb-2.5">
                Simulation Mode
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    {
                      id: 'individual',
                      title: 'Individual Practice',
                      desc: 'Self-paced question slides across all rounds or targeted subjects',
                      icon: UserCheck,
                    },
                    {
                      id: 'team',
                      title: 'Team Practice (3-Member Squad)',
                      desc: 'Alternate podium turns across your 3 school contestants',
                      icon: Users,
                    },
                    {
                      id: 'replay',
                      title: 'Historical Contest Replay',
                      desc: 'Replay documented 2000–2025 NSMQ fixtures with era formats',
                      icon: History,
                    },
                  ] as const
                ).map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSimType(m.id)}
                      className={`p-4 rounded-xl border text-left transition-colors ${
                        simType === m.id
                          ? 'bg-blue-600/30 border-blue-400 text-white'
                          : 'bg-[#060E2A] border-blue-500/20 text-slate-300 hover:border-blue-400/50'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-sm font-semibold text-white">
                        <Icon className="w-4 h-4 text-sky-300" />
                        {m.title}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1 leading-snug">{m.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Team Squad Roster (only when Team Practice is active) */}
          {simType === 'team' && (
            <div className="p-4 rounded-xl bg-[#060E2A] border border-blue-500/20 space-y-3">
              <div className="text-xs font-semibold text-sky-300">
                3-Member School Squad Roster (Turns Rotate Every Question)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {teamMembers.map((member, idx) => (
                  <label key={idx} className="block">
                    <span className="block text-[11px] text-slate-400 mb-1">
                      Contestant {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={member}
                      onChange={(e) =>
                        setTeamMembers((prev) => {
                          const copy = [...prev] as [string, string, string];
                          copy[idx] = e.target.value;
                          return copy;
                        })
                      }
                      className="w-full h-9 px-3 rounded-lg bg-[#0A163D] border border-blue-500/25 text-xs text-white focus:outline-none focus:border-blue-400"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Historical Replay Fixture Picker */}
          {simType === 'replay' && selectedHistoricalObj ? (
            <div className="space-y-4">
              <label className="block">
                <span className="block text-xs font-semibold text-slate-300 mb-2">
                  Select Historical NSMQ Fixture (2000–2025 Verified Inventory)
                </span>
                <select
                  value={selectedHistoricalObj.contest_id}
                  onChange={(e) => setSelectedHistoricalId(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#060E2A] border border-blue-500/25 text-sm text-white"
                >
                  {historicalContests.map((c) => (
                    <option key={c.contest_id} value={c.contest_id}>
                      {c.year} {c.competition_stage} ({c.format_type}) —{' '}
                      {c.format_type === '2-school'
                        ? `${c.school_one} vs ${c.school_two}`
                        : `${c.school_one} vs ${c.school_two} vs ${c.school_three}`}
                    </option>
                  ))}
                </select>
              </label>

              <div className="p-4 rounded-xl bg-[#060E2A] border border-blue-500/25 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-white">{selectedHistoricalObj.title}</span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-500/20 text-sky-300">
                    {selectedHistoricalObj.verification_status} · {selectedHistoricalObj.format_type} era
                  </span>
                </div>
                <p className="text-slate-300 leading-relaxed">{selectedHistoricalObj.notes}</p>
                {selectedHistoricalObj.round_progression && (
                  <div className="text-[11px] text-emerald-300">
                    Documented official final score:{' '}
                    {selectedHistoricalObj.school_one} ({selectedHistoricalObj.score_one}) ·{' '}
                    {selectedHistoricalObj.school_two} ({selectedHistoricalObj.score_two})
                    {selectedHistoricalObj.format_type === '3-school'
                      ? ` · ${selectedHistoricalObj.school_three} (${selectedHistoricalObj.score_three})`
                      : ''}
                  </div>
                )}

                {historicalImportedForSelected.length > 0 ? (
                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-400/30 text-emerald-200 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>
                      <strong>{historicalImportedForSelected.length} verified historical questions</strong>{' '}
                      imported for this fixture. Replay will run in original historical order.
                    </span>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-400/30 text-amber-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Full verbatim questions for this fixture are not yet imported in the archive.
                      Launching Replay will run a clearly labeled <strong>Practice Simulation Deck</strong> modeled
                      on this contest’s rules while preserving the official video/source link.
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={selectedHistoricalObj.recording_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-amber-300 hover:underline"
                  >
                    Original Recording / Channel <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={selectedHistoricalObj.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sky-300 hover:underline"
                  >
                    Archival Source <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-300 mb-2">
                  Pick School Podium to Represent
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(selectedHistoricalObj.format_type === '2-school'
                    ? [selectedHistoricalObj.school_one, selectedHistoricalObj.school_two]
                    : [
                        selectedHistoricalObj.school_one,
                        selectedHistoricalObj.school_two,
                        selectedHistoricalObj.school_three,
                      ]
                  ).map((sch, idx) => (
                    <button
                      key={sch}
                      type="button"
                      onClick={() => setUserSchoolIdx(idx as 0 | 1 | 2)}
                      className={`p-3 rounded-xl border text-left transition-colors ${
                        userSchoolIdx === idx
                          ? 'bg-emerald-600/25 border-emerald-400 text-white'
                          : 'bg-[#060E2A] border-blue-500/20 text-slate-300 hover:border-blue-400/50'
                      }`}
                    >
                      <div className="text-[11px] text-slate-400">
                        Podium {String.fromCharCode(65 + idx)}
                      </div>
                      <div className="text-sm font-semibold text-white mt-0.5">{sch}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {mode !== 'riddles' && (
                <div>
                  <div className="text-xs font-semibold text-slate-300 mb-2.5">
                    Select Competition Round Format
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {(
                      [
                        {
                          id: 'ThreeSchoolContest',
                          title: 'Full 3-School Contest',
                          desc: 'Compete on podium across Rounds 1–5',
                        },
                        {
                          id: 'Round 1: Fundamentals',
                          title: 'Round 1: Fundamentals',
                          desc: '+3 pts per calculation or theory',
                        },
                        {
                          id: 'Round 2: Speed Race',
                          title: 'Round 2: Speed Race',
                          desc: '25s timer · +3 correct / -1 wrong',
                        },
                        {
                          id: 'Round 3: Problem of the Day',
                          title: 'Round 3: Problem of the Day',
                          desc: '10-point multi-step rubric',
                        },
                        {
                          id: 'Round 4: True or False',
                          title: 'Round 4: True or False',
                          desc: '+2 correct · -1 wrong · 0 pass',
                        },
                        {
                          id: 'Round 5: Riddles',
                          title: 'Round 5: Riddles',
                          desc: '5 / 4 / 3 / 3 clue scoring',
                        },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedRound(item.id)}
                        className={`p-3.5 rounded-xl border text-left transition-colors ${
                          selectedRound === item.id
                            ? 'bg-blue-600/30 border-blue-400 text-white'
                            : 'bg-[#060E2A] border-blue-500/20 text-slate-300 hover:border-blue-400/50'
                        }`}
                      >
                        <div className="text-sm font-semibold text-white">{item.title}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{item.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selectedRound === 'ThreeSchoolContest' || selectedRound === 'GrandChallenge' ? (
                <div className="space-y-4">
                  <label className="block">
                    <span className="block text-xs font-semibold text-slate-300 mb-2">
                      Choose Three-School Practice Contest Deck
                    </span>
                    <select
                      value={selectedContestId}
                      onChange={(e) => setSelectedContestId(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#060E2A] border border-blue-500/25 text-sm text-white"
                    >
                      {THREE_SCHOOL_CONTESTS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.year} {c.stage} — {c.schools.join(' vs. ')} ({c.originType})
                        </option>
                      ))}
                    </select>
                  </label>

                  <div>
                    <div className="text-xs font-semibold text-slate-300 mb-2">
                      Pick Your Podium School
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {selectedContestObj.schools.map((sch, idx) => (
                        <button
                          key={sch}
                          type="button"
                          onClick={() => setUserSchoolIdx(idx as 0 | 1 | 2)}
                          className={`p-3.5 rounded-xl border text-left transition-colors ${
                            userSchoolIdx === idx
                              ? 'bg-emerald-600/25 border-emerald-400 text-white'
                              : 'bg-[#060E2A] border-blue-500/20 text-slate-300 hover:border-blue-400/50'
                          }`}
                        >
                          <div className="text-[11px] text-slate-400">
                            Podium {String.fromCharCode(65 + idx)}
                          </div>
                          <div className="text-sm font-semibold text-white mt-0.5">{sch}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs font-semibold text-slate-300 mb-2">Subject Focus</div>
                    <div className="flex flex-wrap gap-1.5">
                      {(['All', 'Physics', 'Chemistry', 'Biology', 'Mathematics'] as const).map(
                        (subj) => (
                          <button
                            key={subj}
                            type="button"
                            onClick={() => setSelectedSubject(subj)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                              selectedSubject === subj
                                ? 'bg-blue-600 border-blue-400 text-white'
                                : 'bg-[#060E2A] border-blue-500/20 text-slate-300 hover:text-white'
                            }`}
                          >
                            {subj}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-slate-300 mb-2">
                      Number of Questions
                    </div>
                    <div className="flex gap-2">
                      {[4, 6, 8, 12].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setQuestionLimit(num)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                            questionLimit === num
                              ? 'bg-blue-600 border-blue-400 text-white'
                              : 'bg-[#060E2A] border-blue-500/20 text-slate-300 hover:text-white'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-blue-500/20">
            <div className="text-xs text-slate-400">
              Questions in simulation:{' '}
              <span className="font-mono text-white font-semibold tabular-nums">
                {availablePoolCount}
              </span>{' '}
              · Penalty Mode:{' '}
              <span className="text-amber-300 font-medium">
                {progress.profile.enablePenalty
                  ? 'Competition (-1 on wrong)'
                  : 'Practice (No penalty)'}
              </span>
            </div>

            <button
              type="button"
              disabled={availablePoolCount === 0}
              onClick={() => startSession()}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 hover:brightness-110 disabled:opacity-40 text-white text-sm font-semibold transition-all whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              {simType === 'replay' ? 'Start Historical Replay' : 'Launch Contest'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SUMMARY SCORECARD + PERFORMANCE ANALYSIS + AI TUTOR REVIEW
  // =========================================================================
  if (phase === 'summary') {
    const totalScore = outcomes.reduce((acc, o) => acc + o.pointsAwarded, 0);
    const correctCount = outcomes.filter((o) => o.isCorrect).length;
    const accuracy = outcomes.length > 0 ? Math.round((correctCount / outcomes.length) * 100) : 0;
    const avgSec =
      outcomes.length > 0
        ? (outcomes.reduce((acc, o) => acc + o.secondsTaken, 0) / outcomes.length).toFixed(1)
        : '0.0';

    const subjectBreakdown = (['Physics', 'Chemistry', 'Biology', 'Mathematics'] as Subject[])
      .map((subj) => {
        const sub = outcomes.filter((o) => o.question.subject === subj);
        if (sub.length === 0) return null;
        const ok = sub.filter((o) => o.isCorrect).length;
        return {
          subject: subj,
          correct: ok,
          total: sub.length,
          pct: Math.round((ok / sub.length) * 100),
          pts: sub.reduce((acc, o) => acc + o.pointsAwarded, 0),
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const podiumStandings = activeSchoolsList
      ? activeSchoolsList
          .map((name, idx) => ({
            name,
            score: schoolScores[idx],
            isUser: idx === userSchoolIdx,
          }))
          .sort((a, b) => b.score - a.score)
      : null;

    const resolvedTitle =
      activeHistorical?.title ??
      activeContest?.title ??
      `${selectedRound} · ${selectedSubject}`;

    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="rounded-2xl bg-gradient-to-br from-[#0D1E54] to-[#081234] border border-blue-400/30 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="text-xs font-semibold text-amber-300">
              {simType === 'replay'
                ? 'Historical Replay Complete'
                : simType === 'team'
                ? 'Team Squad Simulation Complete'
                : 'Contest Session Complete'}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
              {resolvedTitle} Results
            </h1>
            <p className="text-sm text-slate-300 mt-1">
              {activeSchoolsList
                ? `Representing ${activeSchoolsList[userSchoolIdx]}`
                : `${selectedRound} · ${selectedSubject}`}
              {simType === 'team' && ` · Squad: ${teamMembers.join(', ')}`}
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-xs text-slate-400">Your Score</div>
              <div className="text-3xl font-bold font-mono text-amber-300 tabular-nums">
                {totalScore} pts
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-slate-400">Accuracy</div>
              <div className="text-3xl font-bold font-mono text-emerald-400 tabular-nums">
                {accuracy}%
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-slate-400">Avg Pace</div>
              <div className="text-2xl font-bold font-mono text-sky-300 tabular-nums">
                {avgSec}s
              </div>
            </div>
          </div>
        </div>

        {/* Performance Analysis Breakdown */}
        {subjectBreakdown.length > 0 && (
          <section className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-5 space-y-3">
            <div className="text-sm font-semibold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-sky-400" />
              Performance Analysis by Subject
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {subjectBreakdown.map((sb) => (
                <div
                  key={sb.subject}
                  className="p-3.5 rounded-xl bg-[#060E2A] border border-blue-500/20 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{sb.subject}</span>
                    <span className="font-mono text-sky-300">{sb.pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 rounded-full"
                      style={{ width: `${sb.pct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-400 flex justify-between">
                    <span>
                      {sb.correct}/{sb.total} correct
                    </span>
                    <span className="font-mono text-amber-300">{sb.pts} pts</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {podiumStandings && (
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {podiumStandings.map((entry, rankIdx) => (
              <div
                key={entry.name}
                className={`rounded-2xl p-5 border ${
                  rankIdx === 0
                    ? 'bg-amber-500/15 border-amber-400/50'
                    : entry.isUser
                    ? 'bg-blue-600/25 border-blue-400/50'
                    : 'bg-[#0A163D] border-blue-500/20'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-mono font-bold text-amber-300">
                    #{rankIdx + 1} PLACE
                  </span>
                  {rankIdx === 0 && <Crown className="w-4 h-4 text-amber-300" />}
                </div>
                <div className="text-base font-bold text-white">
                  {entry.name} {entry.isUser && <span className="text-xs text-sky-300">(You)</span>}
                </div>
                <div className="text-2xl font-bold font-mono text-white tabular-nums mt-2">
                  {entry.score} pts
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Question-by-Question Review + Inline AI Tutor */}
        <div className="space-y-3">
          {outcomes.map((item, idx) => (
            <div
              key={item.question.id + idx}
              className="rounded-xl bg-[#0A163D] border border-blue-500/20 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="text-sky-300 font-medium">
                  Q{idx + 1} · {item.question.subject} · {item.question.round}
                  {item.question.originType && (
                    <span className="text-slate-400 ml-2">({item.question.originType})</span>
                  )}
                </span>
                <div className="flex items-center gap-3">
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      item.pointsAwarded > 0
                        ? 'text-emerald-400'
                        : item.pointsAwarded < 0
                        ? 'text-rose-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {item.pointsAwarded >= 0 ? `+${item.pointsAwarded}` : item.pointsAwarded} pts
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedSummaryTutorIdx(expandedSummaryTutorIdx === idx ? null : idx)
                    }
                    className="px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/30 border border-sky-400/30 text-sky-300 text-[11px] font-semibold"
                  >
                    {expandedSummaryTutorIdx === idx ? 'Hide AI Tutor' : 'AI Tutor Breakdown'}
                  </button>
                </div>
              </div>
              <div className="text-sm text-white">
                <MathText text={item.question.prompt} />
              </div>
              <div className="text-xs text-slate-300 flex flex-wrap gap-4 pt-1">
                <span>
                  Your response: <strong className="text-white">{item.userAnswer}</strong>
                </span>
                <span>
                  Verified answer:{' '}
                  <strong className="text-emerald-300">
                    <MathText text={item.question.officialAnswer} />
                  </strong>
                </span>
              </div>
              <div className="text-xs text-slate-400 pt-1 border-t border-blue-500/15">
                <MathText text={item.question.explanation} />
              </div>

              {expandedSummaryTutorIdx === idx && (
                <div className="pt-2">
                  <AiTutorPanel
                    question={item.question}
                    userAnswer={item.userAnswer}
                    contestTitle={resolvedTitle}
                    importedQuestions={importedQuestions}
                    historicalContests={historicalContests}
                    autoExpand
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => startSession()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
          >
            <RotateCcw className="w-4 h-4" />
            Replay Contest
          </button>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A163D] hover:bg-blue-950 border border-blue-500/30 text-slate-200 text-sm font-medium"
          >
            Change Mode
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // RUNNING ARENA VIEW
  // =========================================================================
  if (!currentItem || !currentQuestion) return null;

  const runningScore = outcomes.reduce((acc, o) => acc + o.pointsAwarded, 0);
  const slideProgressPct = Math.max(
    0,
    Math.min(100, ((currentIndex + 1) / Math.max(1, deck.length)) * 100)
  );
  const assignedSchoolName =
    activeSchoolsList &&
    currentItem.assignedSchoolIndex !== undefined &&
    currentItem.assignedSchoolIndex < activeSchoolsList.length
      ? activeSchoolsList[currentItem.assignedSchoolIndex]
      : null;
  const isBookmarked = progress.bookmarkedIds.includes(currentQuestion.id);
  const activeSquadMember = teamMembers[currentIndex % 3];
  const resolvedContestTitle =
    activeHistorical?.title ?? activeContest?.title ?? `${selectedRound} (${selectedSubject})`;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Live Podium Scoreboard */}
      {activeSchoolsList && (
        <div
          className={`grid grid-cols-1 ${
            activeSchoolsList.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
          } gap-3`}
        >
          {activeSchoolsList.map((sch, idx) => {
            const isUser = idx === userSchoolIdx;
            const isOnPodium = currentItem.assignedSchoolIndex === idx;
            return (
              <div
                key={sch}
                className={`rounded-xl px-4 py-3 border flex items-center justify-between gap-2 transition-colors ${
                  isOnPodium
                    ? 'bg-[#16307D] border-amber-400'
                    : isUser
                    ? 'bg-blue-900/40 border-blue-400/50'
                    : 'bg-[#0A163D] border-blue-500/20'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-300 flex items-center gap-1.5">
                    <span>{isUser ? 'Your School' : `Podium ${String.fromCharCode(65 + idx)}`}</span>
                    {isOnPodium && <span className="text-amber-300 font-semibold">· Active Turn</span>}
                  </div>
                  <div className="text-sm font-bold text-white truncate">{sch}</div>
                </div>
                <div className="font-mono text-xl font-bold text-amber-300 tabular-nums shrink-0">
                  {schoolScores[idx]}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Arena Status Header */}
      <div className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-sky-300 font-medium flex flex-wrap items-center gap-2">
            <span>
              {currentQuestion.round} · {currentQuestion.subject}
            </span>
            {assignedSchoolName && (
              <span className="text-amber-300">· Turn: {assignedSchoolName}</span>
            )}
            {simType === 'team' && (
              <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px]">
                Squad Turn: {activeSquadMember}
              </span>
            )}
          </div>
          <div className="text-sm font-semibold text-white mt-0.5 tabular-nums flex flex-wrap items-center gap-2">
            <span>
              Question {currentIndex + 1} of {deck.length}
            </span>
            {currentQuestion.originType && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#060E2A] border border-blue-500/25 text-slate-300">
                {currentQuestion.originType}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onToggleBookmark(currentQuestion.id)}
            title={isBookmarked ? 'Remove bookmark' : 'Bookmark difficult question'}
            className={`p-2 rounded-xl border transition-colors ${
              isBookmarked
                ? 'bg-amber-400/20 border-amber-400/50 text-amber-300'
                : 'bg-[#060E2A] border-blue-500/25 text-slate-400 hover:text-white'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>

          {!activeSchoolsList && (
            <div className="text-right">
              <div className="text-[11px] text-slate-400">Session Score</div>
              <div className="text-lg font-bold font-mono text-amber-300 tabular-nums">
                {runningScore} pts
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#060E2A] border border-blue-500/25">
            <span className="font-mono text-xs font-semibold text-sky-300">
              Untimed Slide
            </span>
          </div>
        </div>

        <div className="w-full h-1.5 rounded-full bg-[#060E2A] overflow-hidden">
          <div
            className="h-full transition-all duration-500 bg-gradient-to-r from-sky-400 to-blue-500"
            style={{ width: `${slideProgressPct}%` }}
          />
        </div>
      </div>

      {/* Main Question Stage */}
      <div className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-6 space-y-5">
        {assignedSchoolName && currentItem.assignedSchoolIndex !== userSchoolIdx && (
          <div className="px-3.5 py-2 rounded-xl bg-blue-950/70 border border-blue-400/30 text-xs text-sky-200 flex items-center gap-2">
            <Users className="w-4 h-4 text-sky-300 shrink-0" />
            <span>
              Directed to <strong>{assignedSchoolName}</strong> — solve it now for{' '}
              <strong>+1 Bonus</strong> practice if they miss!
            </span>
          </div>
        )}

        {currentQuestion.preamble && (
          <div className="p-4 rounded-xl bg-[#0E1E4F]/90 border border-blue-400/30 space-y-1">
            <div className="text-[11px] font-mono font-semibold text-amber-300">PREAMBLE</div>
            <div className="text-sm text-slate-100 leading-relaxed">
              <MathText text={currentQuestion.preamble} />
            </div>
          </div>
        )}

        <div className="text-base sm:text-lg text-white leading-relaxed">
          <MathText text={currentQuestion.prompt} />
        </div>

        {/* ROUND 5: RIDDLE CLUES */}
        {currentQuestion.round === 'Round 5: Riddles' && currentQuestion.clues && (
          <div className="space-y-3">
            {currentQuestion.clues.slice(0, clueIndex).map((clue) => (
              <div
                key={clue.clueNumber}
                className="p-4 rounded-xl bg-[#060E2A] border border-amber-400/25 text-sm text-slate-100"
              >
                <div className="flex items-center justify-between text-xs font-mono text-amber-300 mb-1">
                  <span>CLUE {clue.clueNumber}</span>
                  <span>{clue.points} POINTS IF SOLVED NOW</span>
                </div>
                <MathText text={clue.text} />
              </div>
            ))}

            {!stepOutcome && clueIndex < currentQuestion.clues.length && (
              <button
                type="button"
                onClick={() => setClueIndex((c) => c + 1)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-300 text-xs font-semibold transition-colors"
              >
                <Lightbulb className="w-4 h-4" />
                Reveal Clue #{clueIndex + 1} (for {currentQuestion.clues[clueIndex].points} pts)
              </button>
            )}
          </div>
        )}

        {/* ROUND 3: PROBLEM OF THE DAY SELF-RUBRIC WORKSPACE */}
        {currentQuestion.round === 'Round 3: Problem of the Day' && currentQuestion.rubricSteps ? (
          <div className="space-y-4">
            <label className="block">
              <span className="block text-xs font-medium text-slate-300 mb-1.5">
                Working &amp; Derivation Scratchpad
              </span>
              <textarea
                rows={4}
                value={scratchNotes}
                onChange={(e) => setScratchNotes(e.target.value)}
                placeholder="Write down your intermediate equations and final answer before checking the marking scheme..."
                className="w-full p-3.5 rounded-xl bg-[#060E2A] border border-blue-500/25 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400"
              />
            </label>

            {!stepOutcome && (
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-amber-300">
                  Check each step you completed accurately to score out of 10 marks:
                </div>
                {currentQuestion.rubricSteps.map((step, idx) => (
                  <label
                    key={idx}
                    className="flex items-start gap-3 p-3 rounded-xl bg-[#060E2A] border border-blue-500/20 cursor-pointer hover:border-blue-400/50"
                  >
                    <input
                      type="checkbox"
                      checked={rubricChecked[idx] ?? false}
                      onChange={(e) =>
                        setRubricChecked((prev) =>
                          prev.map((v, i) => (i === idx ? e.target.checked : v))
                        )
                      }
                      className="mt-1 accent-emerald-500"
                    />
                    <div className="flex-1 text-xs text-slate-200 space-y-1">
                      <div className="flex justify-between font-semibold text-white">
                        <MathText text={step.label} />
                        <span className="font-mono text-sky-300 ml-2">{step.marks} pts</span>
                      </div>
                      <div className="text-slate-400">
                        <MathText text={step.solutionDetail} />
                      </div>
                    </div>
                  </label>
                ))}

                <button
                  type="button"
                  onClick={submitPotdRubric}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
                >
                  Record Rubric Score
                </button>
              </div>
            )}
          </div>
        ) : currentQuestion.round === 'Round 4: True or False' ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              disabled={stepOutcome !== null}
              onClick={() => submitAnswer('True')}
              className="py-3.5 px-4 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-400/40 text-white text-sm font-semibold disabled:opacity-50 transition-colors"
            >
              True (+2 / {progress.profile.enablePenalty ? '-1' : '0'})
            </button>
            <button
              type="button"
              disabled={stepOutcome !== null}
              onClick={() => submitAnswer('False')}
              className="py-3.5 px-4 rounded-xl bg-rose-600/20 hover:bg-rose-600/35 border border-rose-400/40 text-white text-sm font-semibold disabled:opacity-50 transition-colors"
            >
              False (+2 / {progress.profile.enablePenalty ? '-1' : '0'})
            </button>
            <button
              type="button"
              disabled={stepOutcome !== null}
              onClick={() => submitAnswer('Pass', true)}
              className="py-3.5 px-4 rounded-xl bg-[#060E2A] hover:bg-slate-800 border border-slate-600 text-slate-200 text-sm font-semibold disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <SkipForward className="w-4 h-4" />
              Pass (0 pts)
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {currentQuestion.options && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQuestion.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={stepOutcome !== null}
                    onClick={() => submitAnswer(opt)}
                    className="p-3.5 rounded-xl bg-[#060E2A] hover:bg-[#102257] border border-blue-500/25 hover:border-blue-400 text-left text-sm text-white disabled:opacity-60 transition-colors"
                  >
                    <MathText text={opt} />
                  </button>
                ))}
              </div>
            )}

            {!stepOutcome && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (typedInput.trim()) submitAnswer(typedInput);
                }}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="text"
                  value={typedInput}
                  onChange={(e) => setTypedInput(e.target.value)}
                  placeholder={
                    currentQuestion.round === 'Round 5: Riddles'
                      ? 'Buzz in & type your riddle answer...'
                      : 'Or type exact answer directly...'
                  }
                  className="flex-1 h-11 px-4 rounded-xl bg-[#060E2A] border border-blue-500/25 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-400"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold whitespace-nowrap"
                >
                  <Zap className="w-4 h-4" />
                  Submit Answer
                </button>
                <button
                  type="button"
                  onClick={() => submitAnswer('Pass', true)}
                  className="px-4 h-11 rounded-xl bg-[#060E2A] border border-slate-700 text-slate-300 hover:text-white text-xs font-medium whitespace-nowrap"
                >
                  Pass
                </button>
              </form>
            )}
          </div>
        )}

        {/* Immediate Post-Answer Feedback + Part 7 AI Tutor */}
        {stepOutcome && (
          <div className="pt-3 border-t border-blue-500/20 space-y-4">
            <div
              className={`p-4 rounded-xl border flex items-start gap-3 ${
                stepOutcome.isCorrect
                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-100'
                  : stepOutcome.isPassed
                  ? 'bg-slate-800/70 border-slate-600 text-slate-200'
                  : 'bg-rose-500/15 border-rose-400/40 text-rose-100'
              }`}
            >
              {stepOutcome.isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : stepOutcome.isPassed ? (
                <Trophy className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="text-sm space-y-1">
                <div className="font-semibold">
                  {stepOutcome.isCorrect
                    ? `Correct! +${stepOutcome.pointsAwarded} points`
                    : stepOutcome.isPassed
                    ? `Question skipped (0 points)`
                    : `Incorrect (${stepOutcome.pointsAwarded} points)`}{' '}
                  · Official Answer:{' '}
                  <span className="font-mono text-white">
                    <MathText text={currentQuestion.officialAnswer} />
                  </span>
                </div>
                {stepOutcome.rivalNote && (
                  <div className="text-xs text-amber-200 font-medium">{stepOutcome.rivalNote}</div>
                )}
                <div className="text-xs text-slate-200 leading-relaxed">
                  <MathText text={currentQuestion.explanation} />
                </div>
              </div>
            </div>

            <AiTutorPanel
              question={currentQuestion}
              userAnswer={stepOutcome.userAnswer}
              contestTitle={resolvedContestTitle}
              importedQuestions={importedQuestions}
              historicalContests={historicalContests}
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={advanceNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
              >
                {currentIndex + 1 >= deck.length ? 'Finish & View Standings' : 'Next Question'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
