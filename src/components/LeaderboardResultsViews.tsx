import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crown,
  History,
  Play,
  RotateCcw,
  Save,
  School,
  Trophy,
  User,
} from 'lucide-react';
import { NSMQ_QUESTIONS } from '../data/questions';
import {
  ContestAttemptRecord,
  ContestQuestionRecord,
  HistoricalContestRecord,
  NsmqQuestion,
  NsmqRound,
  Subject,
  UserProfile,
  UserProgress,
} from '../types/nsmq';
import { AiTutorPanel } from './AiTutorPanel';
import { MathText } from './MathText';

// ============================================================================
// 1. LEADERBOARD VIEW
// ============================================================================
const FULL_STUDENT_LEADERS = [
  { name: 'Bright Scholar', school: 'Prempeh College', score: 3200, accuracy: 89 },
  { name: 'Science Star', school: 'Wesley Girls’ High', score: 3150, accuracy: 86 },
  { name: 'Quiz Master', school: 'Opoku Ware School', score: 2280, accuracy: 76 },
  { name: 'Genius Mind', school: 'St. Augustine’s College', score: 2150, accuracy: 74 },
  { name: 'Accra Maverick', school: 'Achimota School', score: 1940, accuracy: 72 },
  { name: 'Volta Prodigy', school: 'Keta SHTS', score: 1720, accuracy: 70 },
  { name: 'Cape Coast Ace', school: 'Mfantsipim School', score: 1580, accuracy: 68 },
];

const FULL_SCHOOL_LEADERS = [
  { name: 'PRESEC Legon', region: 'Greater Accra', titles: '8x Champions', score: 9420 },
  { name: 'Prempeh College', region: 'Ashanti', titles: '5x Champions', score: 9180 },
  { name: 'St. Peter’s SHS', region: 'Eastern', titles: '3x Champions', score: 8640 },
  { name: 'Mfantsipim School', region: 'Central', titles: '3x Champions', score: 8510 },
  { name: 'Opoku Ware School', region: 'Ashanti', titles: '2x Champions', score: 8190 },
  { name: 'Achimota School', region: 'Greater Accra', titles: '2x Champions', score: 7850 },
  { name: 'St. Augustine’s College', region: 'Central', titles: '2x Champions', score: 7690 },
  { name: 'Wesley Girls’ High', region: 'Central', titles: 'Finalist', score: 7420 },
];

export const LeaderboardView: React.FC<{ progress: UserProgress }> = ({ progress }) => {
  const [tab, setTab] = useState<'students' | 'schools'>('students');
  const accuracy =
    progress.solvedIds.length > 0
      ? Math.round((progress.correctIds.length / progress.solvedIds.length) * 100)
      : 0;

  const rankedStudents = useMemo(() => {
    return [
      ...FULL_STUDENT_LEADERS.map((s) => ({ ...s, isUser: false })),
      {
        name: progress.profile.name,
        school: progress.profile.school,
        score: progress.bonusPoints,
        accuracy,
        isUser: true,
      },
    ].sort((a, b) => b.score - a.score);
  }, [progress.profile.name, progress.profile.school, progress.bonusPoints, accuracy]);

  const userRank = rankedStudents.findIndex((s) => s.isUser) + 1;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            CTK NSMQ GENIUS Leaderboard
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Earn points across Past Questions, Speed Race drills, and Riddle Arena to climb the national rankings.
          </p>
        </div>

        <div className="flex items-center p-1 rounded-xl bg-[#0A163D] border border-blue-500/25">
          <button
            type="button"
            onClick={() => setTab('students')}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              tab === 'students' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            Students
          </button>
          <button
            type="button"
            onClick={() => setTab('schools')}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              tab === 'schools' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            Schools
          </button>
        </div>
      </div>

      {/* User Standing Summary */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0E215C] to-[#132E7D] border border-blue-400/30 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center">
            <Crown className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <div className="text-xs text-sky-200">Your Current Standing</div>
            <div className="text-lg font-bold text-white">
              Rank #{userRank} · {progress.profile.name} ({progress.profile.school})
            </div>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div>
            <div className="text-xs text-slate-300">Total Points</div>
            <div className="text-xl font-bold font-mono text-amber-300 tabular-nums">
              {progress.bonusPoints.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-300">Accuracy</div>
            <div className="text-xl font-bold font-mono text-emerald-300 tabular-nums">
              {accuracy}%
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-[#0A163D] border border-blue-500/25 overflow-hidden">
        {tab === 'students' ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-blue-500/20 text-xs text-slate-400 bg-[#07102E]">
                <th className="py-3.5 px-4 font-medium">Rank</th>
                <th className="py-3.5 px-4 font-medium">Contestant</th>
                <th className="py-3.5 px-4 font-medium hidden sm:table-cell">School</th>
                <th className="py-3.5 px-4 font-medium text-right">Accuracy</th>
                <th className="py-3.5 px-4 font-medium text-right">Total Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-500/15 text-sm">
              {rankedStudents.map((s, idx) => (
                <tr
                  key={s.name}
                  className={s.isUser ? 'bg-blue-600/25 font-semibold' : 'hover:bg-white/5'}
                >
                  <td className="py-3.5 px-4 font-mono tabular-nums text-amber-300">#{idx + 1}</td>
                  <td className="py-3.5 px-4 text-white">
                    {s.name} {s.isUser && <span className="text-xs text-sky-300 ml-1">(You)</span>}
                  </td>
                  <td className="py-3.5 px-4 text-slate-300 hidden sm:table-cell">{s.school}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-emerald-300">
                    {s.accuracy}%
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-white">
                    {s.score.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-blue-500/20 text-xs text-slate-400 bg-[#07102E]">
                <th className="py-3.5 px-4 font-medium">Rank</th>
                <th className="py-3.5 px-4 font-medium">School</th>
                <th className="py-3.5 px-4 font-medium hidden sm:table-cell">Region</th>
                <th className="py-3.5 px-4 font-medium hidden md:table-cell">Honours</th>
                <th className="py-3.5 px-4 font-medium text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-500/15 text-sm">
              {FULL_SCHOOL_LEADERS.map((sch, idx) => (
                <tr key={sch.name} className="hover:bg-white/5">
                  <td className="py-3.5 px-4 font-mono tabular-nums text-amber-300">#{idx + 1}</td>
                  <td className="py-3.5 px-4 text-white font-medium">{sch.name}</td>
                  <td className="py-3.5 px-4 text-slate-300 hidden sm:table-cell">{sch.region}</td>
                  <td className="py-3.5 px-4 text-sky-300 hidden md:table-cell">{sch.titles}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-white">
                    {sch.score.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 2. MY RESULTS VIEW
// ============================================================================
export const MyResultsView: React.FC<{
  progress: UserProgress;
  historicalContests: HistoricalContestRecord[];
  importedQuestions: ContestQuestionRecord[];
  onOpenBookmarkedArchive: () => void;
  onResumeAttempt: (attempt: ContestAttemptRecord) => void;
}> = ({
  progress,
  historicalContests,
  importedQuestions,
  onOpenBookmarkedArchive,
  onResumeAttempt,
}) => {
  const subjects: Subject[] = ['Physics', 'Chemistry', 'Biology', 'Mathematics'];
  const [expandedAttemptId, setExpandedAttemptId] = useState<string | null>(null);
  const [activeReviewTutorKey, setActiveReviewTutorKey] = useState<string | null>(null);

  const unfinishedAttempts = useMemo(
    () =>
      [...progress.attempts]
        .filter((a) => a.status === 'in_progress')
        .sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso)),
    [progress.attempts]
  );

  const completedAttempts = useMemo(
    () =>
      [...progress.attempts]
        .filter((a) => a.status === 'completed')
        .sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso)),
    [progress.attempts]
  );

  const bookmarkedQuestions = useMemo(() => {
    const bankMatches = NSMQ_QUESTIONS.filter((q) => progress.bookmarkedIds.includes(q.id));
    const importedMatches: NsmqQuestion[] = importedQuestions
      .filter((iq) => progress.bookmarkedIds.includes(iq.id))
      .map((iq) => ({
        id: iq.id,
        year: iq.year,
        stage: iq.competition_stage,
        contestFixture: `${iq.school_one} vs ${iq.school_two}`,
        round: iq.round,
        subject: iq.subject,
        topic: iq.topic,
        difficulty: 'Championship',
        prompt: iq.question_text,
        officialAnswer: iq.answer,
        acceptedAliases: iq.accepted_aliases,
        explanation: iq.explanation,
        originType: iq.source_origin,
      }));
    return [...importedMatches, ...bankMatches];
  }, [progress.bookmarkedIds, importedQuestions]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
          My Results &amp; Mastery Analytics
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          Resume unfinished contests, review past attempts with AI Tutor explanations, and revisit bookmarked questions.
        </p>
      </div>

      {/* Unfinished Contests (Resume Where You Left Off) */}
      {unfinishedAttempts.length > 0 && (
        <section className="rounded-2xl bg-amber-500/10 border border-amber-400/35 p-5 space-y-3">
          <h2 className="text-base font-semibold text-amber-300 flex items-center gap-2">
            <History className="w-4 h-4" />
            Unfinished Contests — Resume ({unfinishedAttempts.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {unfinishedAttempts.map((att) => (
              <div
                key={att.attemptId}
                className="p-4 rounded-xl bg-[#0A163D] border border-blue-500/25 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white truncate">
                    {att.contest_title}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {att.mode_type.toUpperCase()} · Question {att.current_index + 1} of{' '}
                    {att.total_questions} · Score {att.score} pts
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onResumeAttempt(att)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Resume
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Subject Mastery Breakdown */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {subjects.map((subj) => {
          const all = NSMQ_QUESTIONS.filter((q) => q.subject === subj);
          const solved = all.filter((q) => progress.solvedIds.includes(q.id));
          const correct = all.filter((q) => progress.correctIds.includes(q.id));
          const mastered = all.filter((q) => progress.masteredIds.includes(q.id));
          const acc = solved.length > 0 ? Math.round((correct.length / solved.length) * 100) : 0;

          return (
            <div
              key={subj}
              className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">{subj}</span>
                <span className="font-mono text-sm font-bold text-sky-300 tabular-nums">{acc}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#060E2A] overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${acc}%` }} />
              </div>
              <div className="text-xs text-slate-400 flex justify-between tabular-nums">
                <span>{solved.length}/{all.length} solved</span>
                <span>{mastered.length} mastered</span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Previous Contest Attempts with Detailed Question Review */}
      <section className="rounded-2xl bg-[#0A163D] border border-blue-500/25 overflow-hidden">
        <div className="px-5 py-4 border-b border-blue-500/20 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            Previous Contest Attempts &amp; Question Review
          </h2>
          <span className="text-xs text-slate-400 tabular-nums">
            {completedAttempts.length} completed · {progress.sessions.length} total runs
          </span>
        </div>

        {completedAttempts.length === 0 && progress.sessions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No contest sessions recorded yet. Launch a drill or historical replay in Practice Zone to log your first score.
          </div>
        ) : (
          <div className="divide-y divide-blue-500/15">
            {completedAttempts.map((att) => {
              const isExpanded = expandedAttemptId === att.attemptId;
              return (
                <div key={att.attemptId} className="p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-white">{att.contest_title}</div>
                      <div className="text-xs text-slate-400">
                        {att.mode_type.toUpperCase()} · {att.correct_count}/{att.total_questions}{' '}
                        correct · {new Date(att.updatedAtIso).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-bold text-amber-300 tabular-nums">
                        {att.score}/{att.max_score} pts
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedAttemptId(isExpanded ? null : att.attemptId)
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#060E2A] border border-blue-500/25 text-xs text-sky-300 hover:text-white"
                      >
                        {isExpanded ? 'Hide Review' : 'Review Answers'}
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="space-y-2.5 pt-2">
                      {att.outcomes.map((o, idx) => {
                        const tutorKey = `${att.attemptId}_${idx}`;
                        const qObj: NsmqQuestion = {
                          id: o.questionId,
                          year: 2024,
                          stage: 'Grand Finale',
                          contestFixture: att.contest_title,
                          round: (o.round as NsmqRound) || 'Round 1: Fundamentals',
                          subject: (o.subject as Subject) || 'Physics',
                          topic: o.topic,
                          difficulty: 'Competition',
                          prompt: o.prompt,
                          officialAnswer: o.officialAnswer,
                          acceptedAliases: [],
                          explanation: 'Reviewing completed contest attempt.',
                        };
                        return (
                          <div
                            key={tutorKey}
                            className="p-3.5 rounded-xl bg-[#060E2A] border border-blue-500/20 text-xs space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-sky-300 font-medium">
                                Q{idx + 1} · {o.subject} · {o.round} ({o.originType})
                              </span>
                              <div className="flex items-center gap-2">
                                <span
                                  className={`font-mono font-semibold ${
                                    o.pointsAwarded > 0
                                      ? 'text-emerald-400'
                                      : o.pointsAwarded < 0
                                      ? 'text-rose-400'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  {o.pointsAwarded >= 0 ? `+${o.pointsAwarded}` : o.pointsAwarded} pts
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setActiveReviewTutorKey(
                                      activeReviewTutorKey === tutorKey ? null : tutorKey
                                    )
                                  }
                                  className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-400/30 text-sky-300 text-[11px]"
                                >
                                  {activeReviewTutorKey === tutorKey ? 'Close Tutor' : 'AI Tutor'}
                                </button>
                              </div>
                            </div>
                            <div className="text-slate-100">
                              <MathText text={o.prompt} />
                            </div>
                            <div className="text-slate-400 flex flex-wrap gap-4">
                              <span>
                                Your Answer: <strong className="text-white">{o.userAnswer}</strong>
                              </span>
                              <span>
                                Verified Answer:{' '}
                                <strong className="text-emerald-300">
                                  <MathText text={o.officialAnswer} />
                                </strong>
                              </span>
                            </div>
                            {activeReviewTutorKey === tutorKey && (
                              <AiTutorPanel
                                question={qObj}
                                userAnswer={o.userAnswer}
                                contestTitle={att.contest_title}
                                importedQuestions={importedQuestions}
                                historicalContests={historicalContests}
                                autoExpand
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Legacy quick session summary table */}
            {progress.sessions.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-blue-500/20 text-xs text-slate-400 bg-[#07102E]">
                      <th className="py-3 px-4 font-medium">Mode</th>
                      <th className="py-3 px-4 font-medium">Subject</th>
                      <th className="py-3 px-4 font-medium text-right">Correct</th>
                      <th className="py-3 px-4 font-medium text-right">Avg Time</th>
                      <th className="py-3 px-4 font-medium text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-500/15 text-sm">
                    {[...progress.sessions].reverse().map((s) => (
                      <tr key={s.id} className="hover:bg-white/5">
                        <td className="py-3 px-4 text-white font-medium">{s.modeLabel}</td>
                        <td className="py-3 px-4 text-slate-300">{s.subjectFilter}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-300">
                          {s.correctCount}/{s.totalQuestions}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-300">
                          {s.avgSeconds}s
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-amber-300 font-semibold">
                          {s.score}/{s.maxScore}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Bookmarked Difficult Questions */}
      <section className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-amber-400" />
            Bookmarked Difficult Questions ({bookmarkedQuestions.length})
          </h2>
          <button
            type="button"
            onClick={onOpenBookmarkedArchive}
            className="text-xs font-semibold text-sky-300 hover:text-white"
          >
            Open in Past Contests Archive
          </button>
        </div>

        {bookmarkedQuestions.length === 0 ? (
          <p className="text-xs text-slate-400">
            Bookmark tricky questions while practicing or browsing Historical Contests to revisit them here.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bookmarkedQuestions.map((q) => (
              <div
                key={q.id}
                className="p-3.5 rounded-xl bg-[#060E2A] border border-blue-500/20 text-xs space-y-1.5"
              >
                <div className="text-sky-300 font-medium">
                  {q.year} {q.stage} · {q.subject} · {q.round.split(':')[0]}
                </div>
                <div className="font-semibold text-white">{q.topic}</div>
                <div className="text-slate-300 line-clamp-2">
                  <MathText text={q.prompt} />
                </div>
                <div className="text-emerald-300 font-medium pt-0.5">
                  Answer: <MathText text={q.officialAnswer} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

// ============================================================================
// 3. PROFILE & SETTINGS VIEW
// ============================================================================
export const ProfileSettingsView: React.FC<{
  progress: UserProgress;
  onUpdateProfile: (profile: UserProfile) => void;
  onResetProgress: () => void;
}> = ({ progress, onUpdateProfile, onResetProgress }) => {
  const [name, setName] = useState(progress.profile.name);
  const [school, setSchool] = useState(progress.profile.school);
  const [roleLabel, setRoleLabel] = useState(progress.profile.roleLabel);
  const [enablePenalty, setEnablePenalty] = useState(progress.profile.enablePenalty);
  const [defaultRoundTime, setDefaultRoundTime] = useState(progress.profile.defaultRoundTime);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: name.trim() || 'Tsekpo Chris',
      school: school.trim() || 'PRESEC Legon',
      roleLabel: roleLabel.trim() || 'Student',
      enablePenalty,
      defaultRoundTime,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Profile &amp; Competition Settings
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          Customize your contestant identity, school affiliation, and NSMQ round penalty preferences.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300 mb-1.5">
              <User className="w-3.5 h-3.5 text-sky-400" />
              Contestant Name
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#060E2A] border border-blue-500/25 text-sm text-white focus:outline-none focus:border-blue-400"
            />
          </label>

          <label className="block">
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300 mb-1.5">
              <School className="w-3.5 h-3.5 text-sky-400" />
              School Affiliation
            </span>
            <input
              type="text"
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#060E2A] border border-blue-500/25 text-sm text-white focus:outline-none focus:border-blue-400"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="block text-xs font-medium text-slate-300 mb-1.5">Role Label</span>
            <select
              value={roleLabel}
              onChange={(e) => setRoleLabel(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#060E2A] border border-blue-500/25 text-sm text-white focus:outline-none focus:border-blue-400"
            >
              <option value="Student">Student</option>
              <option value="Contestant">NSMQ Contestant</option>
              <option value="Team Captain">Team Captain</option>
              <option value="Quiz Coordinator">Quiz Coordinator</option>
            </select>
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-slate-300 mb-1.5">
              Default Round 1 Timer (seconds)
            </span>
            <select
              value={defaultRoundTime}
              onChange={(e) => setDefaultRoundTime(Number(e.target.value))}
              className="w-full h-11 px-3.5 rounded-xl bg-[#060E2A] border border-blue-500/25 text-sm text-white focus:outline-none focus:border-blue-400"
            >
              <option value={20}>20 seconds (Championship pace)</option>
              <option value={30}>30 seconds (Official NSMQ)</option>
              <option value={45}>45 seconds (Study pace)</option>
            </select>
          </label>
        </div>

        <label className="flex items-start gap-3 p-4 rounded-xl bg-[#060E2A] border border-blue-500/20 cursor-pointer">
          <input
            type="checkbox"
            checked={enablePenalty}
            onChange={(e) => setEnablePenalty(e.target.checked)}
            className="mt-1 accent-blue-500"
          />
          <div>
            <div className="text-sm font-semibold text-white">
              Enable Official -1 Penalty on Wrong Answers
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              Applies -1 point in Round 2 (Speed Race) and Round 4 (True or False) so you practice strategic passing.
            </div>
          </div>
        </label>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-blue-500/20">
          <button
            type="button"
            onClick={onResetProgress}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/30 text-xs font-semibold text-rose-200 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset All Progress to Zero
          </button>

          <div className="flex items-center gap-3">
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                Saved
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
            >
              <Save className="w-4 h-4" />
              Save Preferences
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
