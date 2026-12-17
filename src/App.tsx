import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { Crown } from 'lucide-react';
import { AdminArchiveView } from './components/AdminArchiveView';
import { ContestsArchiveView } from './components/ContestsArchiveView';
import { DashboardView } from './components/DashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ForumView } from './components/ForumView';
import {
  LeaderboardView,
  MyResultsView,
  ProfileSettingsView,
} from './components/LeaderboardResultsViews';
import { PracticeArenaView } from './components/PracticeArenaView';
import { Sidebar } from './components/Sidebar';
import { StudyResourcesView } from './components/StudyResourcesView';
import { TopBar } from './components/TopBar';
import {
  SEEDED_VERIFIED_QUESTIONS,
  VERIFIED_HISTORICAL_CONTESTS,
} from './data/historicalArchive';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL } from './firebase';
import {
  AppView,
  ArchiveFilterPreset,
  ContestAttemptRecord,
  ContestQuestionRecord,
  ForumDraftPreset,
  HistoricalContestRecord,
  Subject,
  TrainPreset,
  UserProfile,
  UserProgress,
} from './types/nsmq';
import {
  subscribeApprovedContestQuestions,
  subscribeHistoricalContests,
  subscribeUserAttempts,
  upsertCloudAttempt,
} from './utils/archiveService';
import { loadProgress, resetProgressToZero, saveProgress } from './utils/storage';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [archivePreset, setArchivePreset] = useState<ArchiveFilterPreset | null>(null);
  const [trainPreset, setTrainPreset] = useState<TrainPreset | null>(null);
  const [forumDraftPreset, setForumDraftPreset] = useState<ForumDraftPreset | null>(null);
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  // Auth & live historical archive state
  const [authUid, setAuthUid] = useState<string | null>(null);
  const [authVerified, setAuthVerified] = useState(false);
  const [isBootstrappedAdmin, setIsBootstrappedAdmin] = useState(false);
  const [cloudContests, setCloudContests] = useState<HistoricalContestRecord[]>([]);
  const [cloudQuestions, setCloudQuestions] = useState<ContestQuestionRecord[]>([]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setAuthUid(u?.uid ?? null);
      setAuthVerified(Boolean(u && u.emailVerified));
      setIsBootstrappedAdmin(
        Boolean(
          u &&
            u.emailVerified &&
            u.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
        )
      );
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    const unsubContests = subscribeHistoricalContests(setCloudContests);
    return () => unsubContests();
  }, []);

  useEffect(() => {
    const unsubQuestions = subscribeApprovedContestQuestions(
      isBootstrappedAdmin,
      setCloudQuestions
    );
    return () => unsubQuestions();
  }, [isBootstrappedAdmin]);

  useEffect(() => {
    if (!authUid || !authVerified) return;
    const unsubAttempts = subscribeUserAttempts(authUid, (cloudAttempts) => {
      if (cloudAttempts.length === 0) return;
      setProgress((prev) => {
        const merged = new Map<string, ContestAttemptRecord>();
        for (const localAtt of prev.attempts) {
          merged.set(localAtt.attemptId, localAtt);
        }
        for (const cloudAtt of cloudAttempts) {
          const existing = merged.get(cloudAtt.attemptId);
          if (
            !existing ||
            cloudAtt.status === 'completed' ||
            cloudAtt.updatedAtIso > existing.updatedAtIso
          ) {
            merged.set(cloudAtt.attemptId, {
              ...existing,
              ...cloudAtt,
              deckQuestionIds: existing?.deckQuestionIds ?? cloudAtt.deckQuestionIds,
              schoolScores: existing?.schoolScores ?? cloudAtt.schoolScores,
              userSchoolIdx: existing?.userSchoolIdx ?? cloudAtt.userSchoolIdx,
              teamMembers: existing?.teamMembers ?? cloudAtt.teamMembers,
            });
          }
        }
        return { ...prev, attempts: Array.from(merged.values()) };
      });
    });
    return () => unsubAttempts();
  }, [authUid, authVerified]);

  const mergedHistoricalContests = useMemo(() => {
    const map = new Map<string, HistoricalContestRecord>();
    for (const c of VERIFIED_HISTORICAL_CONTESTS) {
      map.set(c.contest_id, c);
    }
    for (const c of cloudContests) {
      const base = map.get(c.contest_id);
      map.set(c.contest_id, {
        ...base,
        ...c,
        round_progression: c.round_progression ?? base?.round_progression,
      });
    }
    return Array.from(map.values()).sort((a, b) => b.year - a.year);
  }, [cloudContests]);

  const mergedImportedQuestions = useMemo(() => {
    const map = new Map<string, ContestQuestionRecord>();
    for (const q of SEEDED_VERIFIED_QUESTIONS) {
      map.set(q.id, q);
    }
    for (const q of cloudQuestions) {
      map.set(q.id, q);
    }
    return Array.from(map.values());
  }, [cloudQuestions]);

  const handleSearchSubmit = (q: string) => {
    setSearchQuery(q);
    setArchivePreset({ search: q, viewTab: 'slides' });
    setActiveView('contests');
  };

  const handleOpenArchiveSubject = (subject: Subject | 'All') => {
    setArchivePreset({
      subject,
      round: 'All',
      year: 'All',
      viewTab: 'slides',
    });
    setActiveView('contests');
  };

  const handleLaunchTraining = (preset: TrainPreset) => {
    setTrainPreset({ ...preset });
    setActiveView(preset.round === 'Round 5: Riddles' ? 'riddles' : 'practice');
  };

  const handleDiscussInForum = (draft: ForumDraftPreset) => {
    setForumDraftPreset(draft);
    setActiveView('forum');
  };

  const handleToggleBookmark = (id: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedIds.includes(id);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((item) => item !== id)
          : [...prev.bookmarkedIds, id],
      };
    });
  };

  const handleToggleMastered = (id: string) => {
    setProgress((prev) => {
      const exists = prev.masteredIds.includes(id);
      return {
        ...prev,
        masteredIds: exists
          ? prev.masteredIds.filter((item) => item !== id)
          : [...prev.masteredIds, id],
      };
    });
  };

  const handleRecordAnswer = (id: string, isCorrect: boolean, pointsEarned: number) => {
    setProgress((prev) => {
      const solvedIds = prev.solvedIds.includes(id) ? prev.solvedIds : [...prev.solvedIds, id];
      const correctIds =
        isCorrect && !prev.correctIds.includes(id)
          ? [...prev.correctIds, id]
          : prev.correctIds;
      return {
        ...prev,
        solvedIds,
        correctIds,
        bonusPoints: Math.max(0, prev.bonusPoints + (isCorrect ? pointsEarned * 10 : 0)),
      };
    });
  };

  const handleSaveAttempt = (attempt: ContestAttemptRecord) => {
    setProgress((prev) => {
      const idx = prev.attempts.findIndex((a) => a.attemptId === attempt.attemptId);
      const nextAttempts =
        idx >= 0
          ? prev.attempts.map((a, i) => (i === idx ? attempt : a))
          : [...prev.attempts, attempt];
      return {
        ...prev,
        attempts: nextAttempts,
      };
    });

    if (authUid && authVerified) {
      upsertCloudAttempt(attempt).catch(() => {
        // Non-blocking fallback: local progress remains preserved
      });
    }
  };

  const handleResumeAttempt = (attempt: ContestAttemptRecord) => {
    if (attempt.mode_type === 'slides') {
      setArchivePreset({
        contestId: attempt.contest_id,
        viewTab: attempt.contest_id === 'nsmq-full-question-bank' ? 'bank' : 'history',
      });
      setActiveView('contests');
      return;
    }
    setTrainPreset({
      resumeAttemptId: attempt.attemptId,
      contestId: attempt.contest_id,
      practiceMode: attempt.mode_type,
    });
    setActiveView('practice');
  };

  const handleCompleteSession = (record: {
    modeLabel: string;
    subjectFilter: Subject | 'All';
    score: number;
    maxScore: number;
    correctCount: number;
    totalQuestions: number;
    avgSeconds: number;
    results: { questionId: string; correct: boolean }[];
  }) => {
    setProgress((prev) => {
      const solvedSet = new Set(prev.solvedIds);
      const correctSet = new Set(prev.correctIds);
      for (const r of record.results) {
        solvedSet.add(r.questionId);
        if (r.correct) correctSet.add(r.questionId);
      }

      return {
        ...prev,
        solvedIds: Array.from(solvedSet),
        correctIds: Array.from(correctSet),
        bonusPoints: Math.max(0, prev.bonusPoints + Math.max(0, record.score) * 15),
        sessions: [
          ...prev.sessions,
          {
            id: `sess-${Date.now()}`,
            dateIso: new Date().toISOString(),
            modeLabel: record.modeLabel,
            subjectFilter: record.subjectFilter,
            score: record.score,
            maxScore: record.maxScore,
            correctCount: record.correctCount,
            totalQuestions: record.totalQuestions,
            avgSeconds: record.avgSeconds,
          },
        ],
      };
    });
  };

  const handleUpdateProfile = (profile: UserProfile) => {
    setProgress((prev) => ({ ...prev, profile }));
  };

  const handleResetProgress = () => {
    setProgress(resetProgressToZero());
  };

  return (
    <div className="min-h-screen flex bg-[#050C24] text-slate-100">
      <Sidebar
        activeView={activeView}
        onSelectView={(view) => {
          if (view === 'practice') setTrainPreset(null);
          setActiveView(view);
        }}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={handleSearchSubmit}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          progress={progress}
          onNavigate={setActiveView}
          onStartChallenge={() =>
            handleLaunchTraining({ round: 'GrandChallenge', subject: 'All' })
          }
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <ErrorBoundary>
            {activeView === 'dashboard' && (
              <DashboardView
                progress={progress}
                historicalCount={mergedHistoricalContests.length}
                onNavigate={setActiveView}
                onLaunchTraining={handleLaunchTraining}
                onOpenArchiveSubject={handleOpenArchiveSubject}
              />
            )}

            {activeView === 'contests' && (
              <ContestsArchiveView
                searchQuery={searchQuery}
                preset={archivePreset}
                progress={progress}
                historicalContests={mergedHistoricalContests}
                importedQuestions={mergedImportedQuestions}
                onToggleBookmark={handleToggleBookmark}
                onToggleMastered={handleToggleMastered}
                onRecordAnswer={handleRecordAnswer}
                onSaveAttempt={handleSaveAttempt}
                onLaunchTraining={handleLaunchTraining}
                onDiscussInForum={handleDiscussInForum}
              />
            )}

            {(activeView === 'practice' || activeView === 'riddles') && (
              <PracticeArenaView
                mode={activeView === 'riddles' ? 'riddles' : 'practice'}
                preset={trainPreset}
                progress={progress}
                historicalContests={mergedHistoricalContests}
                importedQuestions={mergedImportedQuestions}
                onToggleBookmark={handleToggleBookmark}
                onSaveAttempt={handleSaveAttempt}
                onCompleteSession={handleCompleteSession}
              />
            )}

            {activeView === 'resources' && (
              <StudyResourcesView
                onOpenArchiveSubject={handleOpenArchiveSubject}
                onLaunchTraining={handleLaunchTraining}
              />
            )}

            {activeView === 'forum' && (
              <ForumView
                progress={progress}
                draftPreset={forumDraftPreset}
                onClearDraftPreset={() => setForumDraftPreset(null)}
              />
            )}

            {activeView === 'leaderboard' && <LeaderboardView progress={progress} />}

            {activeView === 'results' && (
              <MyResultsView
                progress={progress}
                historicalContests={mergedHistoricalContests}
                importedQuestions={mergedImportedQuestions}
                onOpenBookmarkedArchive={() => {
                  setArchivePreset({ subject: 'All', round: 'All', year: 'All' });
                  setActiveView('contests');
                }}
                onResumeAttempt={handleResumeAttempt}
              />
            )}

            {activeView === 'admin' && (
              <AdminArchiveView
                contests={mergedHistoricalContests}
                importedQuestions={mergedImportedQuestions}
              />
            )}

            {activeView === 'profile' && (
              <ProfileSettingsView
                progress={progress}
                onUpdateProfile={handleUpdateProfile}
                onResetProgress={handleResetProgress}
              />
            )}
          </ErrorBoundary>
        </main>

        <footer className="border-t border-blue-500/20 bg-[#050B20] px-4 sm:px-6 lg:px-8 py-4">
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
            <div>
              <strong className="text-white">CTK NSMQ GENIUS</strong> — Think Fast. Compete Smart. Become a Champion.
            </div>
            <div className="inline-flex items-center gap-1.5 text-slate-300">
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>
                Created by <strong className="text-sky-300">CTK WEBDEV</strong>
              </span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
