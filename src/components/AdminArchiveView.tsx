import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Edit3,
  ExternalLink,
  FileSpreadsheet,
  Layers,
  LogIn,
  Plus,
  Search,
  Shield,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { User as FirebaseUser, onAuthStateChanged, signInWithPopup } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
} from '../firebase';
import {
  CompetitionStage,
  ContestQuestionRecord,
  HistoricalContestRecord,
  NsmqRound,
  Subject,
  VerificationStatus,
} from '../types/nsmq';
import {
  buildContestId,
  buildQuestionDocId,
  deleteContestQuestionFromCloud,
  deleteHistoricalContestFromCloud,
  normalizeRound,
  normalizeSubject,
  normalizeVerification,
  saveAuthorizedQuestionToCloud,
  saveHistoricalContestToCloud,
  syncVerifiedBaselineToFirestore,
} from '../utils/archiveService';

interface AdminArchiveViewProps {
  contests: HistoricalContestRecord[];
  importedQuestions: ContestQuestionRecord[];
}

const ALL_STAGES: CompetitionStage[] = [
  'Grand Finale',
  'Semi-Finals',
  'Quarter-Finals',
  'One-Eighth',
  'Preliminaries',
];

const ALL_ROUNDS: NsmqRound[] = [
  'Round 1: Fundamentals',
  'Round 2: Speed Race',
  'Round 3: Problem of the Day',
  'Round 4: True or False',
  'Round 5: Riddles',
];

const ALL_YEARS_2000_2025 = Array.from({ length: 26 }, (_, i) => 2025 - i);

export const AdminArchiveView: React.FC<AdminArchiveViewProps> = ({
  contests,
  importedQuestions,
}) => {
  const [user, setUser] = useState<FirebaseUser | null>(auth.currentUser);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);
  const [tab, setTab] = useState<
    'import' | 'questions' | 'verify' | 'duplicates' | 'missing'
  >('import');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  // Add Contest Form State
  const [cYear, setCYear] = useState(2025);
  const [cStage, setCStage] = useState<CompetitionStage>('Quarter-Finals');
  const [cTitle, setCTitle] = useState('');
  const [cVenue, setCVenue] = useState('Cape Coast');
  const [cDateLabel, setCDateLabel] = useState('October 2025');
  const [cFormat, setCFormat] = useState<'2-school' | '3-school'>('3-school');
  const [cSchool1, setCSchool1] = useState('');
  const [cSchool2, setCSchool2] = useState('');
  const [cSchool3, setCSchool3] = useState('');
  const [cScore1, setCScore1] = useState<string>('-1');
  const [cScore2, setCScore2] = useState<string>('-1');
  const [cScore3, setCScore3] = useState<string>('-1');
  const [cSourceUrl, setCSourceUrl] = useState('https://nsmq.com.gh/');
  const [cRecordingUrl, setCRecordingUrl] = useState(
    'https://www.youtube.com/@NSMQGhana/playlists'
  );
  const [cStatus, setCStatus] = useState<VerificationStatus>('Partially verified');
  const [cNotes, setCNotes] = useState('');

  // Add Single Authorized Question Form State
  const [qContestId, setQContestId] = useState(contests[0]?.contest_id || 'nsmq-2024-grand-finale');
  const [qRound, setQRound] = useState<NsmqRound>('Round 1: Fundamentals');
  const [qNumber, setQNumber] = useState(1);
  const [qSubject, setQSubject] = useState<Subject>('Physics');
  const [qTopic, setQTopic] = useState('');
  const [qPreamble, setQPreamble] = useState('');
  const [qText, setQText] = useState('');
  const [qAnswer, setQAnswer] = useState('');
  const [qExplanation, setQExplanation] = useState('');
  const [qMarks, setQMarks] = useState(3);
  const [qPodium, setQPodium] = useState<number>(-1);
  const [qOrigin, setQOrigin] = useState<
    'Official Verified Transcript' | 'Educator Authorized Import'
  >('Official Verified Transcript');
  const [qSourceUrl, setQSourceUrl] = useState('https://nsmq.com.gh/');
  const [qRecordingUrl, setQRecordingUrl] = useState(
    'https://www.youtube.com/@NSMQGhana/playlists'
  );

  // Bulk JSON/CSV Question Importer
  const [bulkText, setBulkText] = useState('');

  // Verify / Edit Contest State
  const [verifyFilter, setVerifyFilter] = useState('');
  const [editingContest, setEditingContest] = useState<HistoricalContestRecord | null>(
    null
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (!u || !u.emailVerified) {
        setIsAdmin(false);
        setCheckingRole(false);
        return;
      }
      if (u.email === BOOTSTRAPPED_ADMIN_EMAIL) {
        setIsAdmin(true);
        setCheckingRole(false);
        return;
      }
      try {
        const snap = await getDoc(doc(db, 'admins', u.uid));
        setIsAdmin(snap.exists());
      } catch {
        setIsAdmin(false);
      } finally {
        setCheckingRole(false);
      }
    });
    return () => unsub();
  }, []);

  const cloudContestIds = useMemo(
    () => new Set(contests.filter((c) => c.isFromFirestore).map((c) => c.contest_id)),
    [contests]
  );

  const allContestIds = useMemo(
    () => new Set(contests.map((c) => c.contest_id)),
    [contests]
  );

  // Duplicate Detection Diagnostics
  const duplicateReport = useMemo(() => {
    const seenFixtures = new Map<string, HistoricalContestRecord[]>();
    for (const c of contests) {
      const key = `${c.year}|${c.competition_stage}|${[c.school_one, c.school_two, c.school_three]
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
        .sort()
        .join('|')}`;
      const list = seenFixtures.get(key) ?? [];
      list.push(c);
      seenFixtures.set(key, list);
    }
    const contestDupes = Array.from(seenFixtures.values()).filter((g) => g.length > 1);

    const seenQIds = new Map<string, ContestQuestionRecord[]>();
    const seenPrompts = new Map<string, ContestQuestionRecord[]>();
    for (const q of importedQuestions) {
      const slotKey = `${q.contest_id}|${q.round}|${q.question_number}`;
      seenQIds.set(slotKey, [...(seenQIds.get(slotKey) ?? []), q]);

      const promptKey = q.question_text.trim().toLowerCase().slice(0, 140);
      seenPrompts.set(promptKey, [...(seenPrompts.get(promptKey) ?? []), q]);
    }
    const slotDupes = Array.from(seenQIds.values()).filter((g) => g.length > 1);
    const promptDupes = Array.from(seenPrompts.values()).filter((g) => g.length > 1);

    return { contestDupes, slotDupes, promptDupes };
  }, [contests, importedQuestions]);

  // Missing Rounds Matrix across 2000–2025
  const yearCoverage = useMemo(() => {
    return ALL_YEARS_2000_2025.map((yr) => {
      const isHiatus = yr === 2010 || yr === 2011;
      const yearContests = contests.filter((c) => c.year === yr);
      const yearQuestions = importedQuestions.filter((q) => q.year === yr);
      const roundsPresent = new Set(yearQuestions.map((q) => q.round));
      return {
        year: yr,
        isHiatus,
        format: yr <= 2012 ? '2-school' : '3-school',
        contestsCount: yearContests.length,
        questionsCount: yearQuestions.length,
        roundsPresent,
        hasCompleteContest: yearContests.some((c) => c.is_complete),
      };
    });
  }, [contests, importedQuestions]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Google sign-in cancelled.',
      });
    }
  };

  const handleSyncBaseline = async () => {
    setBusy(true);
    setNotice(null);
    try {
      const res = await syncVerifiedBaselineToFirestore(cloudContestIds);
      setNotice({
        type: 'ok',
        text: `Synced ${res.imported} verified 2000–2025 contest records to Firestore (${res.skippedDuplicates} duplicates prevented).`,
      });
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to sync archive baseline.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleCreateContest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cSchool1.trim() || !cSchool2.trim()) {
      setNotice({ type: 'err', text: 'At least School One and School Two are required.' });
      return;
    }
    const contestId = buildContestId(
      cYear,
      cStage,
      `${cSchool1}-${cSchool2}-${cSchool3 || '2s'}`
    );
    if (allContestIds.has(contestId)) {
      setNotice({
        type: 'err',
        text: `Duplicate prevented: contest ID "${contestId}" already exists in the archive.`,
      });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const record: HistoricalContestRecord = {
        contest_id: contestId,
        year: cYear,
        competition_stage: cStage,
        title:
          cTitle.trim() ||
          `${cYear} NSMQ ${cStage} — ${cSchool1.trim()} vs. ${cSchool2.trim()}${
            cFormat === '3-school' && cSchool3.trim() ? ` vs. ${cSchool3.trim()}` : ''
          }`,
        date_label: cDateLabel.trim(),
        venue: cVenue.trim(),
        format_type: cFormat,
        school_one: cSchool1.trim(),
        school_two: cSchool2.trim(),
        school_three: cFormat === '3-school' ? cSchool3.trim() : '',
        score_one: Number(cScore1) || -1,
        score_two: Number(cScore2) || -1,
        score_three: cFormat === '3-school' ? Number(cScore3) || -1 : -1,
        source_url: cSourceUrl.trim(),
        recording_url: cRecordingUrl.trim(),
        verification_status: cStatus,
        is_complete: false,
        missing_rounds: [...ALL_ROUNDS],
        notes: cNotes.trim() || 'Metadata imported via Admin Archive Console.',
      };
      await saveHistoricalContestToCloud(record, true);
      setNotice({
        type: 'ok',
        text: `Contest "${record.title}" imported safely to Firestore (${contestId}).`,
      });
      setCTitle('');
      setCSchool1('');
      setCSchool2('');
      setCSchool3('');
      setCNotes('');
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Contest save failed.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSingleQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const contest = contests.find((c) => c.contest_id === qContestId);
    if (!contest) {
      setNotice({ type: 'err', text: 'Select a valid contest first.' });
      return;
    }
    if (!cloudContestIds.has(contest.contest_id)) {
      setNotice({
        type: 'err',
        text: 'Please click "Sync 2000–2025 Baseline to Cloud" first so the parent contest exists in Firestore.',
      });
      return;
    }
    const docId = buildQuestionDocId(contest.contest_id, qRound, qNumber);
    if (importedQuestions.some((q) => q.id === docId)) {
      setNotice({
        type: 'err',
        text: `Duplicate prevented: Question #${qNumber} for ${qRound} in ${contest.contest_id} already exists.`,
      });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const record: ContestQuestionRecord = {
        id: docId,
        contest_id: contest.contest_id,
        year: contest.year,
        competition_stage: contest.competition_stage,
        school_one: contest.school_one,
        school_two: contest.school_two,
        school_three: contest.school_three,
        round: qRound,
        question_number: qNumber,
        preamble: qPreamble.trim(),
        question_text: qText.trim(),
        answer: qAnswer.trim(),
        accepted_aliases: [qAnswer.trim().toLowerCase()],
        explanation: qExplanation.trim() || 'Verified contest answer.',
        subject: qSubject,
        topic: qTopic.trim() || 'General',
        marks: qMarks,
        assigned_school_index: qPodium,
        source_origin: qOrigin,
        approval_status: 'approved',
        source_url: qSourceUrl.trim() || contest.source_url,
        recording_url: qRecordingUrl.trim() || contest.recording_url,
        verification_status: contest.verification_status,
      };
      await saveAuthorizedQuestionToCloud(record, true);
      setNotice({
        type: 'ok',
        text: `Imported verified question (${docId}) into ${contest.title}.`,
      });
      setQText('');
      setQAnswer('');
      setQExplanation('');
      setQNumber((n) => n + 1);
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Question import failed.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleBulkImportQuestions = async () => {
    const trimmed = bulkText.trim();
    if (!trimmed) return;
    setBusy(true);
    setNotice(null);
    try {
      let rows: Record<string, unknown>[] = [];
      if (trimmed.startsWith('[')) {
        rows = JSON.parse(trimmed);
      } else {
        // Pipe or CSV lines: contest_id|round|question_number|subject|topic|question_text|answer|explanation
        const lines = trimmed
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
        rows = lines.map((line) => {
          const parts = line.includes('|') ? line.split('|') : line.split(',');
          return {
            contest_id: parts[0]?.trim(),
            round: parts[1]?.trim() || 'Round 1: Fundamentals',
            question_number: Number(parts[2]?.trim() || 1),
            subject: parts[3]?.trim() || 'Physics',
            topic: parts[4]?.trim() || 'General',
            question_text: parts[5]?.trim() || '',
            answer: parts[6]?.trim() || '',
            explanation: parts[7]?.trim() || 'Authorized import.',
          };
        });
      }

      let imported = 0;
      let skipped = 0;
      const existingIds = new Set(importedQuestions.map((q) => q.id));

      for (const raw of rows) {
        const contestId = String(raw.contest_id || qContestId).trim();
        const contest = contests.find((c) => c.contest_id === contestId);
        if (!contest || !cloudContestIds.has(contestId)) {
          skipped++;
          continue;
        }
        const round = normalizeRound(String(raw.round || 'Round 1: Fundamentals'));
        const qNum = Math.max(1, Number(raw.question_number || imported + 1));
        const docId = buildQuestionDocId(contestId, round, qNum);
        if (existingIds.has(docId) || !String(raw.question_text || '').trim()) {
          skipped++;
          continue;
        }
        existingIds.add(docId);

        const rec: ContestQuestionRecord = {
          id: docId,
          contest_id: contestId,
          year: contest.year,
          competition_stage: contest.competition_stage,
          school_one: contest.school_one,
          school_two: contest.school_two,
          school_three: contest.school_three,
          round,
          question_number: qNum,
          preamble: String(raw.preamble || '').trim(),
          question_text: String(raw.question_text || '').trim(),
          answer: String(raw.answer || '').trim(),
          accepted_aliases: [String(raw.answer || '').trim().toLowerCase()],
          explanation: String(raw.explanation || 'Authorized import.').trim(),
          subject: normalizeSubject(String(raw.subject || 'Physics')),
          topic: String(raw.topic || 'General').trim(),
          marks: Number(raw.marks || 3),
          assigned_school_index:
            raw.assigned_school_index !== undefined ? Number(raw.assigned_school_index) : -1,
          source_origin: 'Official Verified Transcript',
          approval_status: 'pending_review',
          source_url: String(raw.source_url || contest.source_url),
          recording_url: String(raw.recording_url || contest.recording_url),
          verification_status: contest.verification_status,
        };
        await saveAuthorizedQuestionToCloud(rec, true);
        imported++;
      }

      setNotice({
        type: 'ok',
        text: `Bulk import finished: ${imported} question(s) queued for approval, ${skipped} skipped (duplicates or missing parent contest in Firestore).`,
      });
      if (imported > 0) setBulkText('');
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Bulk parse error. Check JSON or pipe-delimited syntax.',
      });
    } finally {
      setBusy(false);
    }
  };

  if (checkingRole) {
    return (
      <div className="p-10 text-center text-slate-300 text-sm">
        Checking administrator permissions...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl bg-[#0A163D] border border-blue-500/25 p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center mx-auto">
          <Shield className="w-6 h-6 text-amber-300" />
        </div>
        <h1 className="font-display text-2xl font-bold text-white">
          NSMQ Archive Administration
        </h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          Importing historical contests, verifying official sources, approving verbatim transcripts, and auditing missing rounds requires verified Administrator privileges.
        </p>
        {!user ? (
          <button
            type="button"
            onClick={handleSignIn}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
          >
            <LogIn className="w-4 h-4" />
            Sign in with Administrator Google Account
          </button>
        ) : (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-200">
            Signed in as <strong>{user.email}</strong>. This account does not currently hold Archive Admin clearance.
          </div>
        )}
      </div>
    );
  }

  const filteredVerifyContests = contests.filter((c) => {
    const q = verifyFilter.trim().toLowerCase();
    if (!q) return true;
    return `${c.year} ${c.title} ${c.competition_stage} ${c.school_one} ${c.school_two} ${c.school_three} ${c.verification_status}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 mb-1">
            <ShieldCheck className="w-4 h-4" />
            Verified Archive Administrator ({user.email})
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Historical Contest Administration &amp; Verification
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Manage 2000–2025 NSMQ contest imports, verify sources, approve authorized questions, detect duplicates, and track missing rounds.
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={handleSyncBaseline}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
        >
          <Database className="w-4 h-4" />
          Sync 2000–2025 Baseline to Cloud ({contests.length - cloudContestIds.size} pending)
        </button>
      </div>

      {notice && (
        <div
          className={`p-4 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 ${
            notice.type === 'ok'
              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-100'
              : 'bg-rose-500/15 border-rose-400/40 text-rose-100'
          }`}
        >
          {notice.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#0A163D] border border-blue-500/20">
        {(
          [
            { id: 'import', label: 'Import Contests', icon: Plus },
            { id: 'questions', label: 'Questions & Approvals', icon: Upload },
            { id: 'verify', label: 'Verify Sources & Edit', icon: Edit3 },
            { id: 'duplicates', label: 'Duplicate Checker', icon: Layers },
            { id: 'missing', label: 'Missing Rounds (2000–2025)', icon: FileSpreadsheet },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                active ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: IMPORT CONTEST METADATA */}
      {tab === 'import' && (
        <form
          onSubmit={handleCreateContest}
          className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-6 space-y-5"
        >
          <h2 className="text-base font-semibold text-white">
            Import Authentic Historical Contest Metadata
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="block text-xs">
              <span className="text-slate-300 mb-1 block">Year</span>
              <input
                type="number"
                min={1993}
                max={2030}
                value={cYear}
                onChange={(e) => setCYear(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
              />
            </label>
            <label className="block text-xs">
              <span className="text-slate-300 mb-1 block">Competition Stage</span>
              <select
                value={cStage}
                onChange={(e) => setCStage(e.target.value as CompetitionStage)}
                className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
              >
                {ALL_STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs">
              <span className="text-slate-300 mb-1 block">Format Rule</span>
              <select
                value={cFormat}
                onChange={(e) => setCFormat(e.target.value as '2-school' | '3-school')}
                className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
              >
                <option value="3-school">3-School Format (2013–Present)</option>
                <option value="2-school">2-School Format (1993–2012)</option>
              </select>
            </label>
            <label className="block text-xs">
              <span className="text-slate-300 mb-1 block">Verification Status</span>
              <select
                value={cStatus}
                onChange={(e) => setCStatus(normalizeVerification(e.target.value))}
                className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
              >
                <option value="Fully verified">Fully verified</option>
                <option value="Partially verified">Partially verified</option>
                <option value="Awaiting verification">Awaiting verification</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block text-xs">
              <span className="text-slate-300 mb-1 block">School One *</span>
              <input
                type="text"
                required
                value={cSchool1}
                onChange={(e) => setCSchool1(e.target.value)}
                placeholder="e.g., PRESEC Legon"
                className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
              />
            </label>
            <label className="block text-xs">
              <span className="text-slate-300 mb-1 block">School Two *</span>
              <input
                type="text"
                required
                value={cSchool2}
                onChange={(e) => setCSchool2(e.target.value)}
                placeholder="e.g., Prempeh College"
                className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
              />
            </label>
            {cFormat === '3-school' && (
              <label className="block text-xs">
                <span className="text-slate-300 mb-1 block">School Three</span>
                <input
                  type="text"
                  value={cSchool3}
                  onChange={(e) => setCSchool3(e.target.value)}
                  placeholder="e.g., Keta SHTS"
                  className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
                />
              </label>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block text-xs">
              <span className="text-slate-300 mb-1 block">Score 1 (-1 if unknown)</span>
              <input
                type="number"
                value={cScore1}
                onChange={(e) => setCScore1(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
              />
            </label>
            <label className="block text-xs">
              <span className="text-slate-300 mb-1 block">Score 2 (-1 if unknown)</span>
              <input
                type="number"
                value={cScore2}
                onChange={(e) => setCScore2(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
              />
            </label>
            {cFormat === '3-school' && (
              <label className="block text-xs">
                <span className="text-slate-300 mb-1 block">Score 3 (-1 if unknown)</span>
                <input
                  type="number"
                  value={cScore3}
                  onChange={(e) => setCScore3(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
                />
              </label>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block text-xs">
              <span className="text-slate-300 mb-1 block">Contest Title (optional)</span>
              <input
                type="text"
                value={cTitle}
                onChange={(e) => setCTitle(e.target.value)}
                placeholder="Auto-generated if left blank"
                className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
              />
            </label>
            <label className="block text-xs">
              <span className="text-slate-300 mb-1 block">Date Label</span>
              <input
                type="text"
                value={cDateLabel}
                onChange={(e) => setCDateLabel(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
              />
            </label>
            <label className="block text-xs">
              <span className="text-slate-300 mb-1 block">Venue</span>
              <input
                type="text"
                value={cVenue}
                onChange={(e) => setCVenue(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-xs">
              <span className="text-slate-300 mb-1 block">Traceable Source URL</span>
              <input
                type="url"
                value={cSourceUrl}
                onChange={(e) => setCSourceUrl(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
              />
            </label>
            <label className="block text-xs">
              <span className="text-slate-300 mb-1 block">Official Recording URL</span>
              <input
                type="url"
                value={cRecordingUrl}
                onChange={(e) => setCRecordingUrl(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
              />
            </label>
          </div>

          <label className="block text-xs">
            <span className="text-slate-300 mb-1 block">Archival Notes / Citation</span>
            <textarea
              rows={2}
              value={cNotes}
              onChange={(e) => setCNotes(e.target.value)}
              className="w-full p-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
            />
          </label>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            Import Contest Record
          </button>
        </form>
      )}

      {/* TAB 2: AUTHORIZED QUESTION IMPORT & APPROVAL QUEUE */}
      {tab === 'questions' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveSingleQuestion}
            className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-6 space-y-4"
          >
            <h2 className="text-base font-semibold text-white">
              Add Authorized Question to Historical Contest
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <label className="block">
                <span className="text-slate-300 mb-1 block">Target Contest</span>
                <select
                  value={qContestId}
                  onChange={(e) => setQContestId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
                >
                  {contests.map((c) => (
                    <option key={c.contest_id} value={c.contest_id}>
                      {c.year} {c.competition_stage} ({c.school_one} vs {c.school_two})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-slate-300 mb-1 block">Round</span>
                <select
                  value={qRound}
                  onChange={(e) => setQRound(e.target.value as NsmqRound)}
                  className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
                >
                  {ALL_ROUNDS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-slate-300 mb-1 block">Question # (Original Order)</span>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={qNumber}
                  onChange={(e) => setQNumber(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
                />
              </label>

              <label className="block">
                <span className="text-slate-300 mb-1 block">Subject</span>
                <select
                  value={qSubject}
                  onChange={(e) => setQSubject(e.target.value as Subject)}
                  className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
                >
                  <option value="Physics">Physics</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Biology">Biology</option>
                  <option value="Mathematics">Mathematics</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <label className="block sm:col-span-2">
                <span className="text-slate-300 mb-1 block">Topic</span>
                <input
                  type="text"
                  required
                  value={qTopic}
                  onChange={(e) => setQTopic(e.target.value)}
                  placeholder="e.g., Kinematics / Organic Synthesis"
                  className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
                />
              </label>
              <label className="block">
                <span className="text-slate-300 mb-1 block">Marks</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={qMarks}
                  onChange={(e) => setQMarks(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
                />
              </label>
              <label className="block">
                <span className="text-slate-300 mb-1 block">Assigned Podium</span>
                <select
                  value={qPodium}
                  onChange={(e) => setQPodium(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
                >
                  <option value={-1}>Open / Shared</option>
                  <option value={0}>Podium A (School 1)</option>
                  <option value={1}>Podium B (School 2)</option>
                  <option value={2}>Podium C (School 3)</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="block">
                <span className="text-slate-300 mb-1 block">Preamble (optional)</span>
                <textarea
                  rows={2}
                  value={qPreamble}
                  onChange={(e) => setQPreamble(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
                />
              </label>
              <label className="block">
                <span className="text-slate-300 mb-1 block">Source Origin &amp; Authorization</span>
                <select
                  value={qOrigin}
                  onChange={(e) =>
                    setQOrigin(
                      e.target.value as
                        | 'Official Verified Transcript'
                        | 'Educator Authorized Import'
                    )
                  }
                  className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white mb-2"
                >
                  <option value="Official Verified Transcript">
                    Official Verified Transcript
                  </option>
                  <option value="Educator Authorized Import">
                    Educator Authorized Import
                  </option>
                </select>
              </label>
            </div>

            <label className="block text-xs">
              <span className="text-slate-300 mb-1 block">Verbatim Question Text *</span>
              <textarea
                rows={3}
                required
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="block">
                <span className="text-slate-300 mb-1 block">Verified Answer *</span>
                <input
                  type="text"
                  required
                  value={qAnswer}
                  onChange={(e) => setQAnswer(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
                />
              </label>
              <label className="block">
                <span className="text-slate-300 mb-1 block">Source Link</span>
                <input
                  type="url"
                  value={qSourceUrl}
                  onChange={(e) => setQSourceUrl(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
                />
              </label>
            </div>

            <label className="block text-xs">
              <span className="text-slate-300 mb-1 block">Official / Step-by-Step Explanation</span>
              <textarea
                rows={2}
                value={qExplanation}
                onChange={(e) => setQExplanation(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
              />
            </label>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold"
            >
              <Plus className="w-4 h-4" />
              Import Approved Question
            </button>
          </form>

          {/* Bulk Importer */}
          <div className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-6 space-y-3">
            <h3 className="text-sm font-semibold text-white">
              Bulk Transcript Importer (JSON Array or Pipe-Delimited CSV)
            </h3>
            <p className="text-xs text-slate-400">
              Format per line: <code className="text-sky-300">contest_id|Round 1: Fundamentals|1|Physics|Kinematics|Question text...|Answer|Explanation</code>
            </p>
            <textarea
              rows={5}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder="Paste authorized JSON array or pipe-separated transcript rows..."
              className="w-full p-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs font-mono text-white"
            />
            <button
              type="button"
              disabled={busy || !bulkText.trim()}
              onClick={handleBulkImportQuestions}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-semibold"
            >
              <Upload className="w-3.5 h-3.5" />
              Queue Bulk Questions for Review
            </button>
          </div>

          {/* Question Approval Queue */}
          <div className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-white">
              Imported Contest Questions &amp; Approval Queue ({importedQuestions.length})
            </h3>
            <div className="space-y-2.5">
              {importedQuestions.map((q) => (
                <div
                  key={q.id}
                  className="p-3.5 rounded-xl bg-[#060E2A] border border-blue-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-amber-300">{q.id}</span>
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] ${
                          q.approval_status === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {q.approval_status}
                      </span>
                      <span className="text-sky-300">{q.subject} · {q.topic}</span>
                    </div>
                    <div className="text-white line-clamp-2">{q.question_text}</div>
                    <div className="text-slate-400">Answer: {q.answer}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        saveAuthorizedQuestionToCloud(
                          {
                            ...q,
                            approval_status:
                              q.approval_status === 'approved'
                                ? 'pending_review'
                                : 'approved',
                          },
                          false
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 border border-blue-400/40 text-white font-semibold"
                    >
                      {q.approval_status === 'approved' ? 'Unapprove' : 'Approve'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteContestQuestionFromCloud(q.id)}
                      className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300"
                      title="Delete question"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: VERIFY SOURCES & EDIT METADATA */}
      {tab === 'verify' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-xl bg-[#0A163D] border border-blue-500/25 px-3.5 h-11">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={verifyFilter}
              onChange={(e) => setVerifyFilter(e.target.value)}
              placeholder="Filter contests by year, stage, or school..."
              className="flex-1 bg-transparent text-xs text-white placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          {editingContest && (
            <div className="rounded-2xl bg-[#0E1F54] border border-amber-400/40 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">
                  Editing Metadata: {editingContest.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingContest(null)}
                  className="text-xs text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <label className="block">
                  <span className="text-slate-300 mb-1 block">Verification Status</span>
                  <select
                    value={editingContest.verification_status}
                    onChange={(e) =>
                      setEditingContest({
                        ...editingContest,
                        verification_status: e.target.value as VerificationStatus,
                      })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
                  >
                    <option value="Fully verified">Fully verified</option>
                    <option value="Partially verified">Partially verified</option>
                    <option value="Awaiting verification">Awaiting verification</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-slate-300 mb-1 block">Source URL</span>
                  <input
                    type="url"
                    value={editingContest.source_url}
                    onChange={(e) =>
                      setEditingContest({ ...editingContest, source_url: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-slate-300 mb-1 block">Recording URL</span>
                  <input
                    type="url"
                    value={editingContest.recording_url}
                    onChange={(e) =>
                      setEditingContest({ ...editingContest, recording_url: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-white"
                  />
                </label>
              </div>
              <label className="flex items-center gap-2 text-xs text-white">
                <input
                  type="checkbox"
                  checked={editingContest.is_complete}
                  onChange={(e) =>
                    setEditingContest({
                      ...editingContest,
                      is_complete: e.target.checked,
                      missing_rounds: e.target.checked ? [] : editingContest.missing_rounds,
                    })
                  }
                />
                Mark contest complete (only check when all 5 rounds &amp; questions are verified)
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await saveHistoricalContestToCloud(
                      editingContest,
                      !cloudContestIds.has(editingContest.contest_id)
                    );
                    setNotice({
                      type: 'ok',
                      text: `Updated "${editingContest.title}" in Firestore.`,
                    });
                    setEditingContest(null);
                  } catch (err) {
                    setNotice({
                      type: 'err',
                      text: err instanceof Error ? err.message : 'Update failed.',
                    });
                  } finally {
                    setBusy(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold"
              >
                Save Verified Metadata
              </button>
            </div>
          )}

          <div className="space-y-2.5">
            {filteredVerifyContests.map((c) => (
              <div
                key={c.contest_id}
                className="p-4 rounded-xl bg-[#0A163D] border border-blue-500/20 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-white">{c.title}</span>
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-[10px] ${
                        c.verification_status === 'Fully verified'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : c.verification_status === 'Partially verified'
                          ? 'bg-amber-500/20 text-amber-200'
                          : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {c.verification_status}
                    </span>
                    <span className="text-[11px] text-sky-300">
                      {c.isFromFirestore ? 'Cloud Synced' : 'Local Baseline'}
                    </span>
                  </div>
                  <div className="text-slate-300">
                    {c.school_one} ({c.score_one >= 0 ? c.score_one : 'TBD'}) vs. {c.school_two} (
                    {c.score_two >= 0 ? c.score_two : 'TBD'})
                    {c.school_three
                      ? ` vs. ${c.school_three} (${c.score_three >= 0 ? c.score_three : 'TBD'})`
                      : ''}
                  </div>
                  <div className="flex flex-wrap gap-3 text-[11px] text-slate-400">
                    {c.source_url && (
                      <a
                        href={c.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sky-300 hover:underline"
                      >
                        Source <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {c.recording_url && (
                      <a
                        href={c.recording_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-amber-300 hover:underline"
                      >
                        Recording <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <span>Missing rounds: {c.missing_rounds.length}/5</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingContest(c)}
                    className="px-3 py-1.5 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 border border-blue-400/40 text-white font-semibold"
                  >
                    Edit / Verify
                  </button>
                  {c.isFromFirestore && (
                    <button
                      type="button"
                      onClick={() => deleteHistoricalContestFromCloud(c.contest_id)}
                      className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300"
                      title="Delete cloud contest record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: DUPLICATE CHECKER */}
      {tab === 'duplicates' && (
        <div className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">
            Automated Duplicate &amp; Collision Diagnostics
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#060E2A] border border-blue-500/20">
              <div className="text-slate-400">Duplicate Contest Fixtures</div>
              <div className="text-2xl font-bold font-mono text-emerald-300 mt-1">
                {duplicateReport.contestDupes.length}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#060E2A] border border-blue-500/20">
              <div className="text-slate-400">Duplicate Question Number Slots</div>
              <div className="text-2xl font-bold font-mono text-emerald-300 mt-1">
                {duplicateReport.slotDupes.length}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#060E2A] border border-blue-500/20">
              <div className="text-slate-400">Repeated Question Prompts</div>
              <div className="text-2xl font-bold font-mono text-amber-300 mt-1">
                {duplicateReport.promptDupes.length}
              </div>
            </div>
          </div>
          {duplicateReport.contestDupes.length === 0 &&
            duplicateReport.slotDupes.length === 0 &&
            duplicateReport.promptDupes.length === 0 && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-xs text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Zero duplicate contests or question slots detected across the historical archive.
              </div>
            )}
        </div>
      )}

      {/* TAB 5: MISSING ROUNDS MATRIX (2000–2025) */}
      {tab === 'missing' && (
        <div className="rounded-2xl bg-[#0A163D] border border-blue-500/25 overflow-hidden">
          <div className="px-5 py-4 border-b border-blue-500/20">
            <h2 className="text-base font-semibold text-white">
              2000–2025 Missing Rounds &amp; Verbatim Transcript Audit
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Contests remain marked incomplete until all documented rounds and verified questions are imported.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-blue-500/20 bg-[#07102E] text-slate-400">
                  <th className="py-3 px-4 font-medium">Year</th>
                  <th className="py-3 px-4 font-medium">Format</th>
                  <th className="py-3 px-4 font-medium text-right">Documented Contests</th>
                  <th className="py-3 px-4 font-medium text-right">Verified Questions</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-500/15">
                {yearCoverage.map((row) => (
                  <tr key={row.year} className="hover:bg-white/5">
                    <td className="py-2.5 px-4 font-mono font-bold text-white">{row.year}</td>
                    <td className="py-2.5 px-4 text-slate-300">
                      {row.isHiatus ? 'Hiatus (No NSMQ)' : row.format}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-sky-300">
                      {row.contestsCount}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-amber-300">
                      {row.questionsCount}
                    </td>
                    <td className="py-2.5 px-4">
                      {row.isHiatus ? (
                        <span className="text-slate-400">Verified Hiatus</span>
                      ) : row.hasCompleteContest ? (
                        <span className="text-emerald-300 font-semibold">Complete Deck Verified</span>
                      ) : (
                        <span className="text-amber-300">
                          Metadata/Links Verified · R1–R5 Verbatim Transcripts Needed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
