import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { VERIFIED_HISTORICAL_CONTESTS } from '../data/historicalArchive';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  CompetitionStage,
  ContestAttemptRecord,
  ContestQuestionRecord,
  HistoricalContestRecord,
  NsmqRound,
  Subject,
  VerificationStatus,
} from '../types/nsmq';
import { makeSafeDocId } from './moderation';

export function sanitizeDocId(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  return cleaned || makeSafeDocId('doc');
}

export function buildContestId(year: number, stage: CompetitionStage, label: string): string {
  const slug = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const stageSlug = stage.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return sanitizeDocId(`nsmq-${year}-${stageSlug}-${slug || 'contest'}`).slice(0, 100);
}

export function buildQuestionDocId(
  contestId: string,
  round: NsmqRound,
  questionNumber: number
): string {
  const roundMatch = round.match(/Round\s+(\d+)/i);
  const roundNum = roundMatch ? roundMatch[1] : '1';
  return sanitizeDocId(`${contestId}__r${roundNum}__q${questionNumber}`).slice(0, 120);
}

export function subscribeHistoricalContests(
  onUpdate: (records: HistoricalContestRecord[]) => void
): () => void {
  const colRef = collection(db, 'historicalContests');
  const q = query(
    colRef,
    where('verification_status', 'in', [
      'Fully verified',
      'Partially verified',
      'Awaiting verification',
    ])
  );
  return onSnapshot(
    q,
    (snap) => {
      const remote: HistoricalContestRecord[] = snap.docs.map((d) => {
        const data = d.data() as HistoricalContestRecord;
        return { ...data, contest_id: d.id, isFromFirestore: true };
      });
      onUpdate(remote);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'historicalContests');
    }
  );
}

export function subscribeApprovedContestQuestions(
  isBootstrappedAdmin: boolean,
  onUpdate: (questions: ContestQuestionRecord[]) => void
): () => void {
  const colRef = collection(db, 'contestQuestions');
  const q = isBootstrappedAdmin
    ? query(colRef)
    : query(colRef, where('approval_status', '==', 'approved'));

  return onSnapshot(
    q,
    (snap) => {
      const items: ContestQuestionRecord[] = snap.docs.map((d) => ({
        ...(d.data() as Omit<ContestQuestionRecord, 'id'>),
        id: d.id,
      }));
      onUpdate(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'contestQuestions');
    }
  );
}

export function subscribeUserAttempts(
  uid: string,
  onUpdate: (attempts: ContestAttemptRecord[]) => void
): () => void {
  const colRef = collection(db, 'contestAttempts');
  const q = query(colRef, where('ownerUid', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const list: ContestAttemptRecord[] = snap.docs.map((d) => {
        const raw = d.data();
        const updatedAt = raw.updatedAt?.toDate
          ? raw.updatedAt.toDate().toISOString()
          : new Date().toISOString();
        const createdAt = raw.createdAt?.toDate
          ? raw.createdAt.toDate().toISOString()
          : updatedAt;
        return {
          attemptId: d.id,
          contest_id: raw.contest_id,
          contest_title: raw.contest_title,
          mode_type: raw.mode_type,
          status: raw.status,
          current_index: raw.current_index,
          score: raw.score,
          max_score: raw.max_score,
          correct_count: raw.correct_count,
          total_questions: raw.total_questions,
          outcomes: Array.isArray(raw.outcomes) ? raw.outcomes : [],
          updatedAtIso: updatedAt,
          createdAtIso: createdAt,
        };
      });
      onUpdate(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'contestAttempts');
    }
  );
}

export async function upsertCloudAttempt(attempt: ContestAttemptRecord): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;

  const docId = sanitizeDocId(attempt.attemptId).slice(0, 120);
  const ref = doc(db, 'contestAttempts', docId);
  const compactOutcomes = attempt.outcomes.slice(0, 120).map((o) => ({
    questionId: String(o.questionId).slice(0, 120),
    round: String(o.round).slice(0, 80),
    subject: String(o.subject).slice(0, 40),
    topic: String(o.topic).slice(0, 120),
    prompt: String(o.prompt).slice(0, 600),
    officialAnswer: String(o.officialAnswer).slice(0, 300),
    userAnswer: String(o.userAnswer).slice(0, 300),
    isCorrect: Boolean(o.isCorrect),
    isPassed: Boolean(o.isPassed),
    pointsAwarded: Number(o.pointsAwarded) || 0,
    secondsTaken: Number(o.secondsTaken) || 0,
    originType: String(o.originType).slice(0, 80),
  }));

  const safeContestId = sanitizeDocId(attempt.contest_id || 'practice-session').slice(0, 120);
  const safeTitle = (attempt.contest_title || 'NSMQ Practice Session').slice(0, 160);
  const safeCurrentIdx = Math.max(0, Math.min(200, attempt.current_index));
  const safeScore = Math.max(-100, Math.min(500, attempt.score));
  const safeMaxScore = Math.max(0, Math.min(500, attempt.max_score));
  const safeCorrectCount = Math.max(0, Math.min(200, attempt.correct_count));
  const safeTotalQuestions = Math.max(1, Math.min(200, attempt.total_questions));

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerUid: user.uid,
        contest_id: safeContestId,
        contest_title: safeTitle.length >= 2 ? safeTitle : 'NSMQ Contest',
        mode_type: attempt.mode_type,
        status: attempt.status,
        current_index: safeCurrentIdx,
        score: safeScore,
        max_score: safeMaxScore,
        correct_count: safeCorrectCount,
        total_questions: safeTotalQuestions,
        outcomes: compactOutcomes,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (existing.data()?.status !== 'completed') {
      await updateDoc(ref, {
        status: attempt.status,
        current_index: safeCurrentIdx,
        score: safeScore,
        max_score: safeMaxScore,
        correct_count: safeCorrectCount,
        total_questions: safeTotalQuestions,
        outcomes: compactOutcomes,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `contestAttempts/${docId}`);
  }
}

export async function saveHistoricalContestToCloud(
  record: HistoricalContestRecord,
  isNew: boolean
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Verified administrator sign-in required.');
  }
  const contestId = sanitizeDocId(record.contest_id).slice(0, 120);
  const ref = doc(db, 'historicalContests', contestId);
  try {
    if (isNew) {
      await setDoc(ref, {
        contest_id: contestId,
        year: Number(record.year),
        competition_stage: record.competition_stage,
        title: record.title.slice(0, 160),
        date_label: record.date_label.slice(0, 80),
        venue: record.venue.slice(0, 160),
        format_type: record.format_type,
        school_one: record.school_one.slice(0, 120),
        school_two: record.school_two.slice(0, 120),
        school_three: record.school_three.slice(0, 120),
        score_one: Number(record.score_one),
        score_two: Number(record.score_two),
        score_three: Number(record.score_three),
        source_url: record.source_url.slice(0, 500),
        recording_url: record.recording_url.slice(0, 500),
        verification_status: record.verification_status,
        is_complete: Boolean(record.is_complete),
        missing_rounds: record.missing_rounds.slice(0, 5),
        notes: record.notes.slice(0, 1000),
        imported_by_uid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        year: Number(record.year),
        competition_stage: record.competition_stage,
        title: record.title.slice(0, 160),
        date_label: record.date_label.slice(0, 80),
        venue: record.venue.slice(0, 160),
        format_type: record.format_type,
        school_one: record.school_one.slice(0, 120),
        school_two: record.school_two.slice(0, 120),
        school_three: record.school_three.slice(0, 120),
        score_one: Number(record.score_one),
        score_two: Number(record.score_two),
        score_three: Number(record.score_three),
        source_url: record.source_url.slice(0, 500),
        recording_url: record.recording_url.slice(0, 500),
        verification_status: record.verification_status,
        is_complete: Boolean(record.is_complete),
        missing_rounds: record.missing_rounds.slice(0, 5),
        notes: record.notes.slice(0, 1000),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `historicalContests/${contestId}`);
  }
}

export async function syncVerifiedBaselineToFirestore(
  existingCloudIds: Set<string>
): Promise<{ imported: number; skippedDuplicates: number }> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Verified administrator sign-in required.');
  }

  const missing = VERIFIED_HISTORICAL_CONTESTS.filter(
    (c) => !existingCloudIds.has(c.contest_id)
  );
  if (missing.length === 0) {
    return { imported: 0, skippedDuplicates: VERIFIED_HISTORICAL_CONTESTS.length };
  }

  const batch = writeBatch(db);
  for (const record of missing) {
    const ref = doc(db, 'historicalContests', record.contest_id);
    batch.set(ref, {
      contest_id: record.contest_id,
      year: record.year,
      competition_stage: record.competition_stage,
      title: record.title,
      date_label: record.date_label,
      venue: record.venue,
      format_type: record.format_type,
      school_one: record.school_one,
      school_two: record.school_two,
      school_three: record.school_three,
      score_one: record.score_one,
      score_two: record.score_two,
      score_three: record.score_three,
      source_url: record.source_url,
      recording_url: record.recording_url,
      verification_status: record.verification_status,
      is_complete: record.is_complete,
      missing_rounds: record.missing_rounds.slice(0, 5),
      notes: record.notes.slice(0, 1000),
      imported_by_uid: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return {
      imported: missing.length,
      skippedDuplicates: VERIFIED_HISTORICAL_CONTESTS.length - missing.length,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'historicalContests/batchSync');
  }
}

export async function saveAuthorizedQuestionToCloud(
  q: ContestQuestionRecord,
  isNew: boolean
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Verified administrator sign-in required.');
  }
  const docId = sanitizeDocId(q.id).slice(0, 120);
  const ref = doc(db, 'contestQuestions', docId);
  try {
    if (isNew) {
      await setDoc(ref, {
        contest_id: q.contest_id,
        year: Number(q.year),
        competition_stage: q.competition_stage,
        school_one: q.school_one.slice(0, 120),
        school_two: q.school_two.slice(0, 120),
        school_three: q.school_three.slice(0, 120),
        round: q.round,
        question_number: Number(q.question_number),
        preamble: q.preamble.slice(0, 2000),
        question_text: q.question_text.slice(0, 4000),
        answer: q.answer.slice(0, 1000),
        accepted_aliases: q.accepted_aliases.slice(0, 12),
        explanation: q.explanation.slice(0, 4000),
        subject: q.subject,
        topic: q.topic.slice(0, 160),
        marks: Number(q.marks),
        assigned_school_index: Number(q.assigned_school_index),
        source_origin: q.source_origin,
        approval_status: q.approval_status,
        source_url: q.source_url.slice(0, 500),
        recording_url: q.recording_url.slice(0, 500),
        verification_status: q.verification_status,
        created_by_uid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        year: Number(q.year),
        competition_stage: q.competition_stage,
        school_one: q.school_one.slice(0, 120),
        school_two: q.school_two.slice(0, 120),
        school_three: q.school_three.slice(0, 120),
        round: q.round,
        question_number: Number(q.question_number),
        preamble: q.preamble.slice(0, 2000),
        question_text: q.question_text.slice(0, 4000),
        answer: q.answer.slice(0, 1000),
        accepted_aliases: q.accepted_aliases.slice(0, 12),
        explanation: q.explanation.slice(0, 4000),
        subject: q.subject,
        topic: q.topic.slice(0, 160),
        marks: Number(q.marks),
        assigned_school_index: Number(q.assigned_school_index),
        source_origin: q.source_origin,
        approval_status: q.approval_status,
        source_url: q.source_url.slice(0, 500),
        recording_url: q.recording_url.slice(0, 500),
        verification_status: q.verification_status,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `contestQuestions/${docId}`);
  }
}

export async function deleteContestQuestionFromCloud(questionId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'contestQuestions', questionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `contestQuestions/${questionId}`);
  }
}

export async function deleteHistoricalContestFromCloud(contestId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'historicalContests', contestId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `historicalContests/${contestId}`);
  }
}

export function normalizeSubject(val: string): Subject {
  const lower = val.trim().toLowerCase();
  if (lower.startsWith('phy')) return 'Physics';
  if (lower.startsWith('chem')) return 'Chemistry';
  if (lower.startsWith('bio')) return 'Biology';
  return 'Mathematics';
}

export function normalizeRound(val: string): NsmqRound {
  const lower = val.trim().toLowerCase();
  if (lower.includes('2') || lower.includes('speed')) return 'Round 2: Speed Race';
  if (lower.includes('3') || lower.includes('problem')) return 'Round 3: Problem of the Day';
  if (lower.includes('4') || lower.includes('true')) return 'Round 4: True or False';
  if (lower.includes('5') || lower.includes('riddle')) return 'Round 5: Riddles';
  return 'Round 1: Fundamentals';
}

export function normalizeVerification(val: string): VerificationStatus {
  const lower = val.trim().toLowerCase();
  if (lower.includes('fully')) return 'Fully verified';
  if (lower.includes('partial')) return 'Partially verified';
  return 'Awaiting verification';
}
