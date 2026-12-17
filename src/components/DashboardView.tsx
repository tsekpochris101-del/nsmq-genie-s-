import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Crown,
  FileText,
  GraduationCap,
  HelpCircle,
  Play,
  Puzzle,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import { NSMQ_QUESTIONS } from '../data/questions';
import { AppView, Subject, TrainPreset, UserProgress } from '../types/nsmq';

interface DashboardViewProps {
  progress: UserProgress;
  historicalCount?: number;
  onNavigate: (view: AppView) => void;
  onLaunchTraining: (preset: TrainPreset) => void;
  onOpenArchiveSubject: (subject: Subject | 'All') => void;
}

const STUDENT_LEADERBOARD_BASE = [
  { name: 'Bright Scholar', school: 'Prempeh College', score: 3200 },
  { name: 'Science Star', school: 'Wesley Girls’ High', score: 3150 },
  { name: 'Quiz Master', school: 'Opoku Ware School', score: 2280 },
  { name: 'Genius Mind', school: 'St. Augustine’s College', score: 2150 },
  { name: 'Accra Maverick', school: 'Achimota School', score: 1940 },
];

const SCHOOL_LEADERBOARD = [
  { name: 'PRESEC Legon', detail: '8x Champions · Greater Accra', score: 9420 },
  { name: 'Prempeh College', detail: '5x Champions · Ashanti', score: 9180 },
  { name: 'St. Peter’s SHS', detail: '3x Champions · Eastern', score: 8640 },
  { name: 'Mfantsipim School', detail: '3x Champions · Central', score: 8510 },
  { name: 'Opoku Ware School', detail: '2x Champions · Ashanti', score: 8190 },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  historicalCount = 26,
  onNavigate,
  onLaunchTraining,
  onOpenArchiveSubject,
}) => {
  const [leaderboardTab, setLeaderboardTab] = useState<'students' | 'schools' | 'overall'>('students');

  const latestUnfinished = useMemo(
    () =>
      [...progress.attempts]
        .filter((a) => a.status === 'in_progress')
        .sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso))[0] ?? null,
    [progress.attempts]
  );

  const totalContests = historicalCount + progress.sessions.length;
  const solvedCount = progress.solvedIds.length;
  const correctCount = progress.correctIds.length;
  const overallAccuracy = solvedCount > 0 ? Math.round((correctCount / solvedCount) * 100) : 0;
  const totalScore = progress.bonusPoints;

  const rankedStudents = useMemo(() => {
    const list = [
      ...STUDENT_LEADERBOARD_BASE.map((s) => ({ ...s, isCurrentUser: false })),
      {
        name: progress.profile.name,
        school: progress.profile.school,
        score: totalScore,
        isCurrentUser: true,
      },
    ];
    return list.sort((a, b) => b.score - a.score);
  }, [progress.profile.name, progress.profile.school, totalScore]);

  const userRank = rankedStudents.findIndex((s) => s.isCurrentUser) + 1;

  const subjectMetrics = useMemo(() => {
    const subjects: { name: Subject; barClass: string }[] = [
      { name: 'Mathematics', barClass: 'from-sky-400 to-blue-500' },
      { name: 'Physics', barClass: 'from-emerald-400 to-teal-500' },
      { name: 'Chemistry', barClass: 'from-violet-400 to-purple-500' },
      { name: 'Biology', barClass: 'from-amber-400 to-orange-500' },
    ];
    return subjects.map((subj) => {
      const subjQuestions = NSMQ_QUESTIONS.filter((q) => q.subject === subj.name);
      const solved = subjQuestions.filter((q) => progress.solvedIds.includes(q.id));
      const correct = subjQuestions.filter((q) => progress.correctIds.includes(q.id));
      const pct = solved.length > 0 ? Math.round((correct.length / solved.length) * 100) : 0;
      return {
        ...subj,
        pct,
        solved: solved.length,
        total: subjQuestions.length,
      };
    });
  }, [progress.solvedIds, progress.correctIds]);

  // SVG Donut ring geometry
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (overallAccuracy / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Welcome Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-blue-400/30 bg-[#0A1845] shadow-xl">
        <img
          src="/src/assets/images/hero_nsmq_stage_1795323174325.jpg"
          alt="National Science and Maths Quiz competition stage"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-luminosity"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#071135]/95 via-[#0C215E]/85 to-[#0B3078]/70"
          aria-hidden="true"
        />

        <div className="relative z-10 px-6 py-7 lg:px-8 lg:py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight text-balance">
              Welcome back, <span className="text-amber-400">{progress.profile.name}!</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-200 mt-2">
              Keep learning, keep practicing, and master every round of the National Science &amp; Maths Quiz.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onLaunchTraining({ round: 'GrandChallenge', subject: 'All' })}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                Start Full Contest
              </button>
              <button
                type="button"
                onClick={() => onOpenArchiveSubject('All')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-sm font-medium transition-colors whitespace-nowrap"
              >
                Browse Past Contests
                <ArrowRight className="w-4 h-4" />
              </button>
              {latestUnfinished && (
                <button
                  type="button"
                  onClick={() =>
                    onLaunchTraining({
                      resumeAttemptId: latestUnfinished.attemptId,
                      contestId: latestUnfinished.contest_id,
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-sm font-medium transition-colors whitespace-nowrap"
                >
                  Resume: {latestUnfinished.contest_title.slice(0, 24)}
                </button>
              )}
            </div>
          </div>

          {/* Golden NSMQ Trophy Crest */}
          <div className="hidden md:flex items-center justify-center shrink-0 pr-4">
            <div className="relative w-32 h-32 rounded-full bg-blue-500/15 border border-amber-300/30 flex items-center justify-center shadow-lg shadow-blue-950/60">
              <svg viewBox="0 0 120 120" className="w-24 h-24" aria-hidden="true">
                <defs>
                  <linearGradient id="trophyGold" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FDE68A" />
                    <stop offset="50%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#B45309" />
                  </linearGradient>
                </defs>
                <path
                  d="M34 24h52v18c0 16-11 29-26 29S34 58 34 42V24z"
                  fill="url(#trophyGold)"
                />
                <path
                  d="M34 30H22c0 13 6 20 13 21M86 30h12c0 13-6 20-13 21"
                  fill="none"
                  stroke="#FCD34D"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <rect x="54" y="70" width="12" height="18" fill="url(#trophyGold)" />
                <rect x="38" y="88" width="44" height="10" rx="3" fill="url(#trophyGold)" />
                <text
                  x="60"
                  y="49"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="800"
                  fill="#451A03"
                  fontFamily="Bricolage Grotesque, sans-serif"
                >
                  NSMQ
                </text>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* 4 KPI Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl p-5 bg-gradient-to-br from-blue-600 to-blue-800 border border-blue-400/30 shadow-lg flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-blue-100">Total Contests</div>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-bold text-white font-mono tabular-nums">
                {totalContests}
              </span>
              <span className="text-xs font-medium text-sky-200 tabular-nums">
                +{progress.sessions.length} recent
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl p-5 bg-gradient-to-br from-emerald-600 to-emerald-800 border border-emerald-400/30 shadow-lg flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-emerald-100">Correct Answers</div>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-bold text-white font-mono tabular-nums">
                {overallAccuracy}%
              </span>
              <span className="text-xs font-medium text-emerald-200 tabular-nums">
                {correctCount}/{solvedCount} solved
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl p-5 bg-gradient-to-br from-violet-600 to-indigo-800 border border-violet-400/30 shadow-lg flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Star className="w-6 h-6 text-amber-300 fill-amber-300" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-violet-100">Total Score</div>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-bold text-white font-mono tabular-nums">
                {totalScore.toLocaleString()}
              </span>
              <span className="text-xs font-medium text-violet-200 tabular-nums">pts</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl p-5 bg-gradient-to-br from-amber-500 to-amber-700 border border-amber-300/40 shadow-lg flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-amber-50">Leaderboard Rank</div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-2xl font-bold text-white font-mono tabular-nums">
                #{userRank}
              </span>
              <Crown className="w-4 h-4 text-amber-200" />
            </div>
          </div>
        </div>
      </section>

      {/* Main Split Grid: Quick Actions + Your Performance (Left) / Leaderboard + Upcoming Contest (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-6">
          {/* Quick Actions */}
          <section className="rounded-2xl bg-[#0A163D] border border-blue-500/20 p-5 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <h2 className="text-lg font-semibold text-white">Quick Actions</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('practice')}
                className="inline-flex items-center gap-1 text-xs font-medium text-sky-300 hover:text-white transition-colors whitespace-nowrap"
              >
                All Modes
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <button
                type="button"
                onClick={() => onOpenArchiveSubject('All')}
                className="group rounded-xl p-4 text-left bg-gradient-to-b from-sky-500 to-blue-700 hover:brightness-110 transition-all flex flex-col justify-between min-h-[126px]"
              >
                <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div className="mt-3">
                  <div className="text-sm font-semibold text-white">Question Slides</div>
                  <div className="text-[11px] text-blue-100 mt-0.5 leading-snug">
                    2022–2025 3-school decks
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onLaunchTraining({ round: 'GrandChallenge', subject: 'All' })}
                className="group rounded-xl p-4 text-left bg-gradient-to-b from-emerald-500 to-emerald-700 hover:brightness-110 transition-all flex flex-col justify-between min-h-[126px]"
              >
                <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center">
                  <Play className="w-5 h-5 text-white fill-white" />
                </div>
                <div className="mt-3">
                  <div className="text-sm font-semibold text-white">Start Contest</div>
                  <div className="text-[11px] text-emerald-100 mt-0.5 leading-snug">
                    Full NSMQ simulation
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onLaunchTraining({ round: 'Round 2: Speed Race', subject: 'All' })}
                className="group rounded-xl p-4 text-left bg-gradient-to-b from-violet-500 to-purple-700 hover:brightness-110 transition-all flex flex-col justify-between min-h-[126px]"
              >
                <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center">
                  <Puzzle className="w-5 h-5 text-white" />
                </div>
                <div className="mt-3">
                  <div className="text-sm font-semibold text-white">Speed Race</div>
                  <div className="text-[11px] text-violet-100 mt-0.5 leading-snug">
                    Timed rapid drills
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('riddles')}
                className="group rounded-xl p-4 text-left bg-gradient-to-b from-amber-500 to-orange-700 hover:brightness-110 transition-all flex flex-col justify-between min-h-[126px]"
              >
                <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center">
                  <HelpCircle className="w-5 h-5 text-white" />
                </div>
                <div className="mt-3">
                  <div className="text-sm font-semibold text-white">Riddle Bonanza</div>
                  <div className="text-[11px] text-amber-100 mt-0.5 leading-snug">
                    5-to-3 clue deciphering
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('resources')}
                className="group col-span-2 sm:col-span-1 rounded-xl p-4 text-left bg-gradient-to-b from-cyan-500 to-teal-700 hover:brightness-110 transition-all flex flex-col justify-between min-h-[126px]"
              >
                <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div className="mt-3">
                  <div className="text-sm font-semibold text-white">Study Notes</div>
                  <div className="text-[11px] text-cyan-100 mt-0.5 leading-snug">
                    Interactive STEM labs
                  </div>
                </div>
              </button>
            </div>
          </section>

          {/* Your Performance */}
          <section className="rounded-2xl bg-[#0A163D] border border-blue-500/20 p-5 shadow-lg">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-white">Your Performance</h2>
              <button
                type="button"
                onClick={() => onNavigate('results')}
                className="inline-flex items-center gap-1 text-xs font-medium text-sky-300 hover:text-white transition-colors whitespace-nowrap"
              >
                View Details
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Circular Accuracy Donut */}
              <div className="md:col-span-4 flex flex-col items-center justify-center">
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg viewBox="0 0 128 128" className="w-36 h-36 -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r={radius}
                      fill="none"
                      stroke="#172554"
                      strokeWidth="12"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r={radius}
                      fill="none"
                      stroke="url(#accuracyRingGrad)"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                    />
                    <defs>
                      <linearGradient id="accuracyRingGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#38BDF8" />
                        <stop offset="100%" stopColor="#10B981" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-3xl font-bold text-white font-mono tabular-nums">
                      {overallAccuracy}%
                    </span>
                    <span className="text-[11px] text-emerald-300 font-medium">
                      Overall Accuracy
                    </span>
                  </div>
                </div>
              </div>

              {/* Subject Breakdown Bars */}
              <div className="md:col-span-8 space-y-4">
                {subjectMetrics.map((subj) => (
                  <button
                    key={subj.name}
                    type="button"
                    onClick={() => onOpenArchiveSubject(subj.name)}
                    className="w-full text-left group"
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-200 group-hover:text-sky-300 transition-colors">
                        {subj.name}
                        <span className="text-slate-400 font-normal ml-2 tabular-nums">
                          ({subj.solved}/{subj.total} practiced)
                        </span>
                      </span>
                      <span className="font-mono font-semibold text-white tabular-nums">
                        {subj.pct}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#132357] overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${subj.barClass} transition-all duration-300`}
                        style={{ width: `${Math.max(4, subj.pct)}%` }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Leaderboard + Upcoming Contest */}
        <div className="xl:col-span-4 space-y-6">
          {/* Leaderboard Card */}
          <section className="rounded-2xl bg-[#0A163D] border border-blue-500/20 p-5 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" />
                <h2 className="text-lg font-semibold text-white">Leaderboard</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('leaderboard')}
                className="inline-flex items-center gap-1 text-xs font-medium text-sky-300 hover:text-white transition-colors whitespace-nowrap"
              >
                View All
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#07102E] border border-blue-500/20 mb-4">
              {(
                [
                  { id: 'students', label: 'Students' },
                  { id: 'schools', label: 'Schools' },
                  { id: 'overall', label: 'Overall' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLeaderboardTab(tab.id)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    leaderboardTab === tab.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {leaderboardTab === 'schools'
                ? SCHOOL_LEADERBOARD.map((school, idx) => (
                    <div
                      key={school.name}
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#0E1E4F]/70 border border-blue-500/15"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold font-mono tabular-nums shrink-0 ${
                            idx === 0
                              ? 'bg-amber-400 text-slate-950'
                              : idx === 1
                              ? 'bg-slate-300 text-slate-900'
                              : idx === 2
                              ? 'bg-amber-700 text-amber-100'
                              : 'bg-blue-900/70 text-slate-300'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-white truncate">{school.name}</div>
                          <div className="text-[11px] text-slate-400 truncate">{school.detail}</div>
                        </div>
                      </div>
                      <span className="text-sm font-semibold font-mono text-sky-300 tabular-nums shrink-0 ml-2">
                        {school.score.toLocaleString()}
                      </span>
                    </div>
                  ))
                : rankedStudents.slice(0, 5).map((entry, idx) => (
                    <div
                      key={entry.name}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-xl border ${
                        entry.isCurrentUser
                          ? 'bg-blue-600/30 border-blue-400/50'
                          : 'bg-[#0E1E4F]/70 border-blue-500/15'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold font-mono tabular-nums shrink-0 ${
                            idx === 0
                              ? 'bg-amber-400 text-slate-950'
                              : idx === 1
                              ? 'bg-slate-300 text-slate-900'
                              : idx === 2
                              ? 'bg-amber-700 text-amber-100'
                              : 'bg-blue-900/70 text-slate-300'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-white truncate">
                            {entry.name}
                            {leaderboardTab === 'overall' && (
                              <span className="text-xs text-slate-400 font-normal"> · {entry.school}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <span className="text-sm font-semibold font-mono text-white tabular-nums shrink-0 ml-2">
                        {entry.score.toLocaleString()}
                      </span>
                    </div>
                  ))}
            </div>
          </section>

          {/* Upcoming Contest Card */}
          <section className="rounded-2xl bg-gradient-to-br from-[#0D1E54] to-[#122668] border border-blue-400/30 p-5 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-sky-300" />
                <h2 className="text-base font-semibold text-white">Upcoming Contest</h2>
              </div>
              <span className="text-xs font-semibold text-violet-300">Open Session</span>
            </div>

            <div className="flex items-center gap-4 mb-5">
              {/* Crisp NSMQ Seal SVG */}
              <div className="w-20 h-20 rounded-2xl bg-[#071135] border border-blue-400/30 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
                  <circle cx="40" cy="40" r="32" fill="#0B1944" stroke="#F8FAFC" strokeWidth="2.5" />
                  <circle cx="40" cy="40" r="24" fill="none" stroke="#3B82F6" strokeWidth="1.5" />
                  <ellipse cx="40" cy="40" rx="18" ry="8" fill="none" stroke="#38BDF8" strokeWidth="1.8" transform="rotate(-35 40 40)" />
                  <ellipse cx="40" cy="40" rx="18" ry="8" fill="none" stroke="#38BDF8" strokeWidth="1.8" transform="rotate(35 40 40)" />
                  <circle cx="40" cy="40" r="5" fill="#F43F5E" />
                  <text
                    x="40"
                    y="67"
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="700"
                    fill="#F8FAFC"
                    fontFamily="Bricolage Grotesque, sans-serif"
                  >
                    NSMQ
                  </text>
                </svg>
              </div>

              <div className="min-w-0">
                <h3 className="text-base font-bold text-white leading-snug">
                  NSMQ Grand Challenge
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">Untimed Question Slides</p>
                <div className="text-xs text-amber-300 mt-2 font-medium">
                  Self-paced across Rounds 1–5
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onLaunchTraining({ round: 'GrandChallenge', subject: 'All' })}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <Play className="w-4 h-4 fill-current" />
              Join Contest
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};
