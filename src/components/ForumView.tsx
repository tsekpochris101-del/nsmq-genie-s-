import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  EyeOff,
  Flag,
  Lock,
  LogIn,
  LogOut,
  MessageSquare,
  Pin,
  Plus,
  Send,
  Shield,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Trash2,
  Unlock,
  UserPlus,
} from 'lucide-react';
import { User as FirebaseUser, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import {
  ForumCategory,
  ForumDraftPreset,
  ForumReply,
  ForumSubject,
  ForumTopic,
  ModerationLog,
  ModerationReport,
  ReportReason,
  UserProgress,
} from '../types/nsmq';
import {
  checkForumContentSafety,
  makeSafeDocId,
  sanitizeDisplayName,
  sanitizeSchoolName,
} from '../utils/moderation';
import { MathText } from './MathText';

interface ForumViewProps {
  progress: UserProgress;
  draftPreset: ForumDraftPreset | null;
  onClearDraftPreset: () => void;
}

const CATEGORIES: (ForumCategory | 'All')[] = [
  'All',
  'Question',
  'Study Tip',
  'Concept Discussion',
  'Past Paper Help',
];

const SUBJECTS: (ForumSubject | 'All')[] = [
  'All',
  'Physics',
  'Chemistry',
  'Biology',
  'Mathematics',
  'General',
];

const REPORT_REASONS: ReportReason[] = [
  'Spam',
  'Harassment',
  'Off-Topic',
  'Incorrect or Misleading',
  'Academic Dishonesty',
];

export const ForumView: React.FC<ForumViewProps> = ({
  progress,
  draftPreset,
  onClearDraftPreset,
}) => {
  const [user, setUser] = useState<FirebaseUser | null>(auth.currentUser);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isModerator, setIsModerator] = useState(false);

  // Forum state
  const [topics, setTopics] = useState<ForumTopic[]>([]);
  const [hiddenTopics, setHiddenTopics] = useState<ForumTopic[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [replies, setReplies] = useState<ForumReply[]>([]);
  const [hasUpvotedSelected, setHasUpvotedSelected] = useState(false);
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [modLogs, setModLogs] = useState<ModerationLog[]>([]);

  // UI & Filter state
  const [viewMode, setViewMode] = useState<'discussions' | 'moderation'>('discussions');
  const [categoryFilter, setCategoryFilter] = useState<ForumCategory | 'All'>('All');
  const [subjectFilter, setSubjectFilter] = useState<ForumSubject | 'All'>('All');
  const [sortBy, setSortBy] = useState<'recent' | 'upvotes' | 'replies'>('recent');
  const [searchText, setSearchText] = useState('');

  // Composer state
  const [composerOpen, setComposerOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newCategory, setNewCategory] = useState<ForumCategory>('Question');
  const [newSubject, setNewSubject] = useState<ForumSubject>('Physics');
  const [newYearTag, setNewYearTag] = useState<number>(2024);
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Reply state
  const [replyBody, setReplyBody] = useState('');
  const [replyNotice, setReplyNotice] = useState<string | null>(null);

  // Report modal state
  const [reportTarget, setReportTarget] = useState<{
    type: 'topic' | 'reply';
    topicId: string;
    replyId: string;
    snippet: string;
  } | null>(null);
  const [reportReason, setReportReason] = useState<ReportReason>('Incorrect or Misleading');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSuccess, setReportSuccess] = useState<string | null>(null);

  // Moderator Grant input
  const [grantUid, setGrantUid] = useState('');
  const [modFeedback, setModFeedback] = useState<string | null>(null);

  const isBootstrappedAdmin = Boolean(
    user?.emailVerified && user.email === BOOTSTRAPPED_ADMIN_EMAIL
  );

  // Listen for auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);

      if (!currentUser) {
        setIsModerator(false);
        return;
      }

      // Sync public profile
      const displayName = sanitizeDisplayName(
        currentUser.displayName || progress.profile.name || 'NSMQ Scholar'
      );
      const school = sanitizeSchoolName(progress.profile.school || 'NSMQ Student');
      try {
        await setDoc(
          doc(db, 'users', currentUser.uid),
          {
            displayName,
            school,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}`);
      }

      // Check moderator privilege
      if (currentUser.emailVerified && currentUser.email === BOOTSTRAPPED_ADMIN_EMAIL) {
        setIsModerator(true);
      } else {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
          setIsModerator(adminDoc.exists());
        } catch {
          setIsModerator(false);
        }
      }
    });
    return () => unsub();
  }, [progress.profile.name, progress.profile.school]);

  // Pre-fill composer if navigated from a Past Question ("Discuss in Forum")
  useEffect(() => {
    if (draftPreset) {
      setNewTitle(draftPreset.title);
      setNewBody(draftPreset.body);
      setNewCategory(draftPreset.category);
      setNewSubject(draftPreset.subject);
      setNewYearTag(draftPreset.yearTag);
      setComposerOpen(true);
      setViewMode('discussions');
      onClearDraftPreset();
    }
  }, [draftPreset, onClearDraftPreset]);

  // Subscribe to open + locked topics
  useEffect(() => {
    if (!user || !user.emailVerified) return;

    const qTopics = query(
      collection(db, 'forumTopics'),
      where('status', 'in', ['open', 'locked'])
    );
    const unsub = onSnapshot(
      qTopics,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ForumTopic, 'id'>),
        }));
        setTopics(list);
        if (!selectedTopicId && list.length > 0) {
          setSelectedTopicId(list[0].id);
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'forumTopics')
    );

    return () => unsub();
  }, [user]);

  // Subscribe to hidden topics & moderation queues for bootstrapped admin
  useEffect(() => {
    if (!user || !user.emailVerified) return;

    const unsubs: (() => void)[] = [];

    if (isBootstrappedAdmin) {
      const qHidden = query(collection(db, 'forumTopics'), where('status', '==', 'hidden'));
      unsubs.push(
        onSnapshot(
          qHidden,
          (snap) => {
            setHiddenTopics(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ForumTopic, 'id'>) }))
            );
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'forumTopics(hidden)')
        )
      );

      unsubs.push(
        onSnapshot(
          collection(db, 'forumReports'),
          (snap) => {
            const list = snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<ModerationReport, 'id'>),
            }));
            list.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
            setReports(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'forumReports')
        )
      );

      unsubs.push(
        onSnapshot(
          collection(db, 'moderationLogs'),
          (snap) => {
            const list = snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<ModerationLog, 'id'>),
            }));
            list.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
            setModLogs(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'moderationLogs')
        )
      );
    } else {
      // Standard students can view their own submitted reports
      const qMyReports = query(
        collection(db, 'forumReports'),
        where('reporterUid', '==', user.uid)
      );
      unsubs.push(
        onSnapshot(
          qMyReports,
          (snap) => {
            setReports(
              snap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<ModerationReport, 'id'>),
              }))
            );
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'forumReports(mine)')
        )
      );
    }

    return () => {
      for (const u of unsubs) u();
    };
  }, [user, isBootstrappedAdmin]);

  // Subscribe to visible replies for selected topic & check user upvote
  useEffect(() => {
    if (!user || !user.emailVerified || !selectedTopicId) {
      setReplies([]);
      setHasUpvotedSelected(false);
      return;
    }

    const qReplies = query(
      collection(db, 'forumTopics', selectedTopicId, 'replies'),
      where('status', '==', 'visible')
    );

    const unsub = onSnapshot(
      qReplies,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ForumReply, 'id'>),
        }));
        list.sort((a, b) => {
          if (a.isHelpful !== b.isHelpful) return a.isHelpful ? -1 : 1;
          return (a.createdAt?.seconds ?? 0) - (b.createdAt?.seconds ?? 0);
        });
        setReplies(list);
      },
      (err) =>
        handleFirestoreError(err, OperationType.LIST, `forumTopics/${selectedTopicId}/replies`)
    );

    getDoc(doc(db, 'forumTopics', selectedTopicId, 'upvotes', user.uid))
      .then((snap) => setHasUpvotedSelected(snap.exists()))
      .catch(() => setHasUpvotedSelected(false));

    return () => unsub();
  }, [user, selectedTopicId]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to sign in with Google right now.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setTopics([]);
    setReplies([]);
    setSelectedTopicId(null);
  };

  const filteredTopics = useMemo(() => {
    const qLower = searchText.trim().toLowerCase();
    const list = topics.filter((t) => {
      if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
      if (subjectFilter !== 'All' && t.subject !== subjectFilter) return false;
      if (qLower) {
        const hay = `${t.title} ${t.body} ${t.authorName} ${t.authorSchool} ${t.subject}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      if (sortBy === 'upvotes') return b.upvoteCount - a.upvoteCount;
      if (sortBy === 'replies') return b.replyCount - a.replyCount;
      return (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0);
    });
  }, [topics, categoryFilter, subjectFilter, searchText, sortBy]);

  const activeTopic = useMemo(() => {
    return (
      filteredTopics.find((t) => t.id === selectedTopicId) ??
      topics.find((t) => t.id === selectedTopicId) ??
      filteredTopics[0] ??
      null
    );
  }, [filteredTopics, topics, selectedTopicId]);

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFormNotice(null);

    const title = newTitle.trim();
    const body = newBody.trim();

    if (title.length < 4 || title.length > 160) {
      setFormNotice('Title must be between 4 and 160 characters.');
      return;
    }
    if (body.length < 5 || body.length > 4000) {
      setFormNotice('Discussion body must be between 5 and 4000 characters.');
      return;
    }

    const safety = checkForumContentSafety(`${title} ${body}`);
    if (!safety.ok) {
      setFormNotice(safety.reason ?? 'Content flagged by moderation filter.');
      return;
    }

    setSubmitting(true);
    const topicId = makeSafeDocId('topic');
    try {
      await setDoc(doc(db, 'forumTopics', topicId), {
        authorUid: user.uid,
        authorName: sanitizeDisplayName(user.displayName || progress.profile.name),
        authorSchool: sanitizeSchoolName(progress.profile.school),
        title,
        body,
        category: newCategory,
        subject: newSubject,
        yearTag: Number(newYearTag) || 0,
        status: 'open',
        isPinned: false,
        replyCount: 0,
        upvoteCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewTitle('');
      setNewBody('');
      setComposerOpen(false);
      setSelectedTopicId(topicId);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `forumTopics/${topicId}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSeedStarterDiscussions = async () => {
    if (!user) return;
    setSubmitting(true);
    const authorName = sanitizeDisplayName(user.displayName || progress.profile.name);
    const authorSchool = sanitizeSchoolName(progress.profile.school);

    const starters: {
      title: string;
      body: string;
      category: ForumCategory;
      subject: ForumSubject;
      yearTag: number;
    }[] = [
      {
        title: 'How to quickly find peak kinetic energy in Round 2 projectile problems',
        body: 'In Speed Race, instead of finding $v_x$ and $v_y$ separately, remember that at the highest point $v_y = 0$ so $KE_{\\text{peak}} = KE_0 \\cos^2\\theta$. For $\\theta = 30^\\circ$, you immediately take $\\frac{3}{4}$ of the initial kinetic energy!',
        category: 'Study Tip',
        subject: 'Physics',
        yearTag: 2024,
      },
      {
        title: 'Need clarification on 2023 Round 3 Buffer pH Problem of the Day',
        body: 'When mixing $400\\text{ cm}^3$ of $0.25\\text{ M}$ ethanoic acid with $600\\text{ cm}^3$ of $0.10\\text{ M}$ sodium ethanoate, can we use mole ratios directly in Henderson-Hasselbalch without recalculating diluted molarities?',
        category: 'Past Paper Help',
        subject: 'Chemistry',
        yearTag: 2023,
      },
      {
        title: 'Round 4 True/False Trap: Are all enzymes proteins?',
        body: 'Watch out for this classic Biology trap! Ribozymes (like rRNA peptidyl transferase) are catalytic RNA molecules, so saying "all biological catalysts are proteins" is FALSE.',
        category: 'Study Tip',
        subject: 'Biology',
        yearTag: 2024,
      },
    ];

    try {
      const batch = writeBatch(db);
      let firstId = '';
      for (const s of starters) {
        const id = makeSafeDocId('topic');
        if (!firstId) firstId = id;
        batch.set(doc(db, 'forumTopics', id), {
          authorUid: user.uid,
          authorName,
          authorSchool,
          title: s.title,
          body: s.body,
          category: s.category,
          subject: s.subject,
          yearTag: s.yearTag,
          status: 'open',
          isPinned: false,
          replyCount: 0,
          upvoteCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      if (firstId) setSelectedTopicId(firstId);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'forumTopics');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePostReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeTopic) return;
    setReplyNotice(null);

    const body = replyBody.trim();
    if (body.length < 2 || body.length > 3000) {
      setReplyNotice('Reply must be between 2 and 3000 characters.');
      return;
    }

    const safety = checkForumContentSafety(body);
    if (!safety.ok) {
      setReplyNotice(safety.reason ?? 'Reply flagged by moderation filter.');
      return;
    }

    setSubmitting(true);
    const replyId = makeSafeDocId('reply');
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'forumTopics', activeTopic.id, 'replies', replyId), {
        topicId: activeTopic.id,
        authorUid: user.uid,
        authorName: sanitizeDisplayName(user.displayName || progress.profile.name),
        authorSchool: sanitizeSchoolName(progress.profile.school),
        body,
        status: 'visible',
        isHelpful: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'forumTopics', activeTopic.id), {
        replyCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setReplyBody('');
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `forumTopics/${activeTopic.id}/replies/${replyId}`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleUpvote = async (topic: ForumTopic) => {
    if (!user) return;
    const upvoteRef = doc(db, 'forumTopics', topic.id, 'upvotes', user.uid);
    const topicRef = doc(db, 'forumTopics', topic.id);

    try {
      const batch = writeBatch(db);
      if (hasUpvotedSelected) {
        batch.delete(upvoteRef);
        batch.update(topicRef, {
          upvoteCount: increment(-1),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        setHasUpvotedSelected(false);
      } else {
        batch.set(upvoteRef, {
          uid: user.uid,
          topicId: topic.id,
          createdAt: serverTimestamp(),
        });
        batch.update(topicRef, {
          upvoteCount: increment(1),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        setHasUpvotedSelected(true);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `forumTopics/${topic.id}/upvotes/${user.uid}`);
    }
  };

  const handleToggleHelpfulReply = async (reply: ForumReply) => {
    if (!user || !activeTopic) return;
    try {
      await updateDoc(doc(db, 'forumTopics', activeTopic.id, 'replies', reply.id), {
        isHelpful: !reply.isHelpful,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `forumTopics/${activeTopic.id}/replies/${reply.id}`
      );
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !reportTarget) return;
    const reportId = makeSafeDocId('rep');
    try {
      await setDoc(doc(db, 'forumReports', reportId), {
        targetType: reportTarget.type,
        targetTopicId: reportTarget.topicId,
        targetReplyId: reportTarget.replyId,
        targetSnippet: reportTarget.snippet.slice(0, 200),
        reason: reportReason,
        details: reportDetails.trim().slice(0, 500),
        reporterUid: user.uid,
        reporterName: sanitizeDisplayName(user.displayName || progress.profile.name),
        status: 'pending',
        resolvedByUid: '',
        createdAt: serverTimestamp(),
        resolvedAt: serverTimestamp(),
      });
      setReportTarget(null);
      setReportDetails('');
      setReportSuccess('Report submitted to moderators for review.');
      window.setTimeout(() => setReportSuccess(null), 3500);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `forumReports/${reportId}`);
    }
  };

  // =========================================================================
  // MODERATION ACTIONS (FOR MODERATORS)
  // =========================================================================
  const logModAction = async (action: string, targetTopicId: string, note: string) => {
    if (!user) return;
    const logId = makeSafeDocId('log');
    await setDoc(doc(db, 'moderationLogs', logId), {
      moderatorUid: user.uid,
      moderatorName: sanitizeDisplayName(user.displayName || progress.profile.name),
      action: action.slice(0, 80),
      targetTopicId,
      note: note.slice(0, 300),
      createdAt: serverTimestamp(),
    });
  };

  const handleModTopicUpdate = async (
    topic: ForumTopic,
    patch: Partial<Pick<ForumTopic, 'status' | 'isPinned'>>,
    actionLabel: string
  ) => {
    try {
      await updateDoc(doc(db, 'forumTopics', topic.id), {
        ...patch,
        updatedAt: serverTimestamp(),
      });
      await logModAction(actionLabel, topic.id, `Topic: ${topic.title.slice(0, 120)}`);
      setModFeedback(`${actionLabel} applied.`);
      window.setTimeout(() => setModFeedback(null), 2500);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `forumTopics/${topic.id}`);
    }
  };

  const handleModHideReply = async (topicId: string, reply: ForumReply) => {
    try {
      await updateDoc(doc(db, 'forumTopics', topicId, 'replies', reply.id), {
        status: reply.status === 'visible' ? 'hidden' : 'visible',
        updatedAt: serverTimestamp(),
      });
      await logModAction(
        reply.status === 'visible' ? 'Hid Reply' : 'Restored Reply',
        topicId,
        `Reply by ${reply.authorName}`
      );
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `forumTopics/${topicId}/replies/${reply.id}`
      );
    }
  };

  const handleDeleteReply = async (topicId: string, replyId: string) => {
    try {
      await deleteDoc(doc(db, 'forumTopics', topicId, 'replies', replyId));
      if (isModerator) {
        await logModAction('Deleted Reply', topicId, `Removed reply ${replyId}`);
      }
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.DELETE,
        `forumTopics/${topicId}/replies/${replyId}`
      );
    }
  };

  const handleDeleteTopic = async (topic: ForumTopic) => {
    try {
      await deleteDoc(doc(db, 'forumTopics', topic.id));
      if (isModerator) {
        await logModAction('Deleted Topic', topic.id, `Deleted: ${topic.title.slice(0, 120)}`);
      }
      if (selectedTopicId === topic.id) setSelectedTopicId(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `forumTopics/${topic.id}`);
    }
  };

  const handleResolveReport = async (
    report: ModerationReport,
    decision: 'resolved' | 'dismissed',
    hideTarget: boolean
  ) => {
    if (!user) return;
    try {
      if (hideTarget) {
        if (report.targetType === 'topic') {
          await updateDoc(doc(db, 'forumTopics', report.targetTopicId), {
            status: 'hidden',
            updatedAt: serverTimestamp(),
          });
        } else if (report.targetType === 'reply' && report.targetReplyId) {
          await updateDoc(
            doc(db, 'forumTopics', report.targetTopicId, 'replies', report.targetReplyId),
            {
              status: 'hidden',
              updatedAt: serverTimestamp(),
            }
          );
        }
      }

      await updateDoc(doc(db, 'forumReports', report.id), {
        status: decision,
        resolvedByUid: user.uid,
        resolvedAt: serverTimestamp(),
      });

      await logModAction(
        hideTarget ? `Hid ${report.targetType} & Resolved Report` : `Report ${decision}`,
        report.targetTopicId,
        `${report.reason}: ${report.targetSnippet.slice(0, 100)}`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `forumReports/${report.id}`);
    }
  };

  const handleGrantModerator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isBootstrappedAdmin) return;
    const cleanUid = grantUid.trim();
    if (!/^[a-zA-Z0-9_-]{6,128}$/.test(cleanUid)) {
      setModFeedback('Enter a valid Firebase User UID (alphanumeric, 6–128 chars).');
      return;
    }
    try {
      await setDoc(doc(db, 'admins', cleanUid), {
        uid: cleanUid,
        grantedBy: user.uid,
        createdAt: serverTimestamp(),
      });
      setGrantUid('');
      setModFeedback(`Moderator role granted to ${cleanUid}.`);
      window.setTimeout(() => setModFeedback(null), 3000);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `admins/${cleanUid}`);
    }
  };

  if (authLoading) {
    return (
      <div className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-10 text-center text-sm text-slate-300">
        Connecting to CTK NSMQ GENIUS Community Forum...
      </div>
    );
  }

  // Sign-In Screen for Forum
  if (!user) {
    return (
      <div className="max-w-3xl mx-auto py-6">
        <div className="rounded-2xl bg-gradient-to-br from-[#0B1B4B] to-[#081234] border border-blue-400/30 p-8 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-600/25 border border-blue-400/40 flex items-center justify-center shrink-0">
              <MessageSquare className="w-6 h-6 text-sky-300" />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                NSMQ Student Discussion Forum
              </h1>
              <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                Ask tough past-question doubts, share Speed Race shortcuts, debate Round 4 traps, and help fellow contestants across Ghana.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[#060E2A] border border-blue-500/20 space-y-1">
              <div className="font-semibold text-white">Post Questions &amp; Tips</div>
              <div className="text-slate-400">
                Include KaTeX formulas like <code className="text-sky-300">$E = hf - \Phi$</code> directly in threads.
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#060E2A] border border-blue-500/20 space-y-1">
              <div className="font-semibold text-white">Peer Upvotes &amp; Answers</div>
              <div className="text-slate-400">
                Highlight verified solutions and upvote insightful study methods.
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#060E2A] border border-blue-500/20 space-y-1">
              <div className="font-semibold text-white">Moderated &amp; Safe</div>
              <div className="text-slate-400">
                Verified accounts, automated safety checks, reporting, and active moderators.
              </div>
            </div>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleSignIn}
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
          >
            <LogIn className="w-4 h-4" />
            Sign in with Google to Join Forum
          </button>
        </div>
      </div>
    );
  }

  const pendingReportsCount = reports.filter((r) => r.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Forum Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            NSMQ Discussion Forum
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Collaborate on past questions, share study strategies, and uphold a respectful learning community.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isModerator && (
            <div className="flex items-center p-1 rounded-xl bg-[#0A163D] border border-blue-500/25">
              <button
                type="button"
                onClick={() => setViewMode('discussions')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  viewMode === 'discussions'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Discussions
              </button>
              <button
                type="button"
                onClick={() => setViewMode('moderation')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  viewMode === 'moderation'
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-amber-300 hover:text-white'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                Moderation ({pendingReportsCount})
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setViewMode('discussions');
              setComposerOpen((prev) => !prev);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            New Topic
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            title={`Signed in as ${user.email}`}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#0A163D] hover:bg-blue-950 border border-blue-500/25 text-xs text-slate-300 hover:text-white transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Identity & Community Guidelines Banner */}
      <div className="rounded-xl bg-[#0A163D] border border-blue-500/20 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-300">
          {isModerator ? (
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>
            Signed in as <strong className="text-white">{user.displayName || progress.profile.name}</strong> ·{' '}
            {progress.profile.school} · Role:{' '}
            <strong className={isModerator ? 'text-amber-300' : 'text-sky-300'}>
              {isModerator ? 'Moderator' : 'Student'}
            </strong>
          </span>
        </div>
        <span className="text-slate-400">
          Use <code className="text-sky-300">$...$</code> for math formulas · Be constructive &amp; report spam
        </span>
      </div>

      {reportSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          {reportSuccess}
        </div>
      )}

      {modFeedback && (
        <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs text-amber-200 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
          {modFeedback}
        </div>
      )}

      {/* ================================================================= */}
      {/* MODERATION CONSOLE TAB (MODERATORS ONLY)                           */}
      {/* ================================================================= */}
      {viewMode === 'moderation' && isModerator ? (
        <div className="space-y-6">
          {/* Flagged Content Queue */}
          <section className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <Flag className="w-4 h-4 text-rose-400" />
                Flagged Content Reports Queue
              </h2>
              <span className="text-xs text-slate-400 tabular-nums">
                {pendingReportsCount} pending · {reports.length} total
              </span>
            </div>

            {reports.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#060E2A] text-center text-sm text-slate-400">
                No reports submitted. The community feed is clean.
              </div>
            ) : (
              <div className="space-y-3">
                {reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="p-4 rounded-xl bg-[#060E2A] border border-blue-500/20 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`font-semibold ${
                            rep.status === 'pending'
                              ? 'text-amber-300'
                              : rep.status === 'resolved'
                              ? 'text-emerald-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {rep.status.toUpperCase()}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="text-rose-300 font-medium">{rep.reason}</span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-300">
                          Reported by {rep.reporterName} ({rep.targetType})
                        </span>
                      </div>
                      <div className="text-sm text-white font-medium">“{rep.targetSnippet}”</div>
                      {rep.details && <div className="text-slate-400">Note: {rep.details}</div>}
                    </div>

                    {rep.status === 'pending' && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleResolveReport(rep, 'resolved', true)}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
                        >
                          Hide Content &amp; Resolve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleResolveReport(rep, 'dismissed', false)}
                          className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-medium"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Hidden Topics Recovery & Appoint Moderator */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                <EyeOff className="w-4 h-4 text-amber-400" />
                Hidden Topics ({hiddenTopics.length})
              </h3>
              {hiddenTopics.length === 0 ? (
                <p className="text-xs text-slate-400">No topics are currently hidden.</p>
              ) : (
                <div className="space-y-2.5">
                  {hiddenTopics.map((ht) => (
                    <div
                      key={ht.id}
                      className="p-3 rounded-xl bg-[#060E2A] border border-blue-500/20 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">{ht.title}</div>
                        <div className="text-[11px] text-slate-400">
                          By {ht.authorName} · {ht.subject}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            handleModTopicUpdate(ht, { status: 'open' }, 'Restored Topic')
                          }
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium"
                        >
                          Restore
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTopic(ht)}
                          className="px-2.5 py-1 rounded-lg bg-rose-700 hover:bg-rose-600 text-white text-xs font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {isBootstrappedAdmin && (
              <section className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-5 space-y-3">
                <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-sky-400" />
                  Appoint Student Moderator
                </h3>
                <p className="text-xs text-slate-400">
                  Grant moderator permissions to a trusted contestant or quiz master by entering their Firebase User UID.
                </p>
                <form onSubmit={handleGrantModerator} className="flex gap-2">
                  <input
                    type="text"
                    value={grantUid}
                    onChange={(e) => setGrantUid(e.target.value)}
                    placeholder="Paste Firebase User UID..."
                    className="flex-1 h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400"
                  />
                  <button
                    type="submit"
                    className="px-4 h-10 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold whitespace-nowrap"
                  >
                    Grant Role
                  </button>
                </form>
                <div className="text-[11px] text-slate-500 font-mono">
                  Your Admin UID: {user.uid}
                </div>
              </section>
            )}
          </div>

          {/* Audit Log */}
          <section className="rounded-2xl bg-[#0A163D] border border-blue-500/25 p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-white">
              Recent Moderation Audit Log ({modLogs.length})
            </h3>
            {modLogs.length === 0 ? (
              <p className="text-xs text-slate-400">No moderation actions logged yet.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {modLogs.slice(0, 20).map((log) => (
                  <div
                    key={log.id}
                    className="px-3.5 py-2.5 rounded-xl bg-[#060E2A] border border-blue-500/15 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-amber-300">{log.action}</span>{' '}
                      <span className="text-slate-300">by {log.moderatorName}</span>
                      {log.note && <span className="text-slate-400"> — {log.note}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        /* ================================================================= */
        /* MAIN DISCUSSIONS WORKSPACE                                        */
        /* ================================================================= */
        <div className="space-y-5">
          {/* Expandable New Topic Composer */}
          {composerOpen && (
            <form
              onSubmit={handleCreateTopic}
              className="rounded-2xl bg-[#0A163D] border border-blue-400/40 p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-white">
                  Create New Discussion Topic
                </h2>
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block">
                  <span className="block text-[11px] text-slate-400 mb-1">Category</span>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ForumCategory)}
                    className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs text-white"
                  >
                    <option value="Question">Question</option>
                    <option value="Study Tip">Study Tip</option>
                    <option value="Concept Discussion">Concept Discussion</option>
                    <option value="Past Paper Help">Past Paper Help</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-[11px] text-slate-400 mb-1">Subject</span>
                  <select
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value as ForumSubject)}
                    className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs text-white"
                  >
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Biology">Biology</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="General">General</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-[11px] text-slate-400 mb-1">NSMQ Year (0 = General)</span>
                  <input
                    type="number"
                    min={0}
                    max={2030}
                    value={newYearTag}
                    onChange={(e) => setNewYearTag(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs text-white"
                  />
                </label>
              </div>

              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Topic title (e.g. Quick trick for binomial constant term in Round 2)"
                maxLength={160}
                className="w-full h-11 px-4 rounded-xl bg-[#060E2A] border border-blue-500/25 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400"
              />

              <textarea
                rows={4}
                value={newBody}
                onChange={(e) => setNewBody(e.target.value)}
                placeholder="Explain your question, derivation, or study tip clearly. You can use LaTeX like $F = ma$ or $\frac{1}{f} = \frac{1}{u} + \frac{1}{v}$."
                maxLength={4000}
                className="w-full p-3.5 rounded-xl bg-[#060E2A] border border-blue-500/25 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400"
              />

              {formNotice && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200">
                  {formNotice}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold"
                >
                  <Send className="w-4 h-4" />
                  Publish Topic
                </button>
              </div>
            </form>
          )}

          {/* Filter & Sort Toolbar */}
          <section className="rounded-2xl bg-[#0A163D] border border-blue-500/20 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#060E2A] border border-blue-500/20">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      categoryFilter === cat
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value as ForumSubject | 'All')}
                  className="h-9 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs text-white"
                >
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s === 'All' ? 'All Subjects' : s}
                    </option>
                  ))}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'recent' | 'upvotes' | 'replies')}
                  className="h-9 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs text-white"
                >
                  <option value="recent">Pinned &amp; Newest</option>
                  <option value="upvotes">Most Upvoted</option>
                  <option value="replies">Most Discussed</option>
                </select>
              </div>
            </div>

            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Filter forum discussions by keyword, formula, or school..."
              className="w-full h-10 px-4 rounded-xl bg-[#060E2A] border border-blue-500/20 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-400"
            />
          </section>

          {/* Split Feed & Thread Workspace */}
          {topics.length === 0 ? (
            <div className="rounded-2xl bg-[#0A163D] border border-blue-500/20 p-10 text-center space-y-4">
              <div className="text-base font-semibold text-white">
                No discussions posted yet — start the first NSMQ thread!
              </div>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Ask a question on any past paper, or load three starter NSMQ Physics, Chemistry, and Biology threads to explore how replies, upvotes, and moderation work.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setComposerOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
                >
                  <Plus className="w-4 h-4" />
                  Post First Question
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSeedStarterDiscussions}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#060E2A] hover:bg-blue-950 border border-blue-500/30 text-sky-300 text-xs font-semibold"
                >
                  <Sparkles className="w-4 h-4" />
                  Load Starter NSMQ Threads
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Topics Feed */}
              <div className="lg:col-span-5 space-y-2.5 max-h-[720px] overflow-y-auto pr-1">
                {filteredTopics.length === 0 ? (
                  <div className="p-6 rounded-xl bg-[#0A163D] border border-blue-500/20 text-center text-xs text-slate-400">
                    No topics match your current filter.
                  </div>
                ) : (
                  filteredTopics.map((topic) => {
                    const isSelected = activeTopic?.id === topic.id;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => setSelectedTopicId(topic.id)}
                        className={`w-full text-left p-4 rounded-xl border transition-colors ${
                          isSelected
                            ? 'bg-[#122663] border-blue-400'
                            : 'bg-[#0A163D] border-blue-500/20 hover:border-blue-400/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 mb-1.5">
                          <span className="truncate">
                            {topic.category} · {topic.subject}
                            {topic.yearTag > 0 ? ` · ${topic.yearTag}` : ''}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            {topic.isPinned && <Pin className="w-3.5 h-3.5 text-amber-400" />}
                            {topic.status === 'locked' && (
                              <Lock className="w-3.5 h-3.5 text-rose-400" />
                            )}
                          </div>
                        </div>

                        <div className="text-sm font-semibold text-white line-clamp-2">
                          {topic.title}
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 mt-2">
                          <span className="truncate">
                            {topic.authorName} · {topic.authorSchool}
                          </span>
                          <span className="font-mono tabular-nums shrink-0 text-sky-300">
                            {topic.upvoteCount} votes · {topic.replyCount} replies
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Right: Active Thread Detail & Replies */}
              {activeTopic && (
                <div className="lg:col-span-7 rounded-2xl bg-[#0A163D] border border-blue-500/25 p-6 space-y-5">
                  <div className="space-y-3 pb-4 border-b border-blue-500/20">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-sky-300 font-medium">
                        {activeTopic.category} · {activeTopic.subject}
                        {activeTopic.yearTag > 0 ? ` · ${activeTopic.yearTag} NSMQ` : ''}
                        {activeTopic.isPinned ? ' · Pinned' : ''}
                        {activeTopic.status === 'locked' ? ' · Locked' : ''}
                      </span>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleUpvote(activeTopic)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                            hasUpvotedSelected
                              ? 'bg-blue-600 border-blue-400 text-white'
                              : 'bg-[#060E2A] border-blue-500/25 text-slate-300 hover:text-white'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span className="font-mono tabular-nums">{activeTopic.upvoteCount}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setReportTarget({
                              type: 'topic',
                              topicId: activeTopic.id,
                              replyId: '',
                              snippet: activeTopic.title,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#060E2A] border border-blue-500/25 text-xs text-slate-300 hover:text-rose-300"
                        >
                          <Flag className="w-3.5 h-3.5" />
                          Report
                        </button>

                        {isModerator && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                handleModTopicUpdate(
                                  activeTopic,
                                  { isPinned: !activeTopic.isPinned },
                                  activeTopic.isPinned ? 'Unpinned Topic' : 'Pinned Topic'
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/40 text-xs text-amber-300 hover:bg-amber-500/25"
                            >
                              <Pin className="w-3.5 h-3.5" />
                              {activeTopic.isPinned ? 'Unpin' : 'Pin'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleModTopicUpdate(
                                  activeTopic,
                                  {
                                    status: activeTopic.status === 'locked' ? 'open' : 'locked',
                                  },
                                  activeTopic.status === 'locked' ? 'Unlocked Topic' : 'Locked Topic'
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#060E2A] border border-blue-500/30 text-xs text-sky-300 hover:text-white"
                            >
                              {activeTopic.status === 'locked' ? (
                                <Unlock className="w-3.5 h-3.5" />
                              ) : (
                                <Lock className="w-3.5 h-3.5" />
                              )}
                              {activeTopic.status === 'locked' ? 'Unlock' : 'Lock'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleModTopicUpdate(
                                  activeTopic,
                                  { status: 'hidden' },
                                  'Hid Topic'
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-950/60 border border-rose-500/30 text-xs text-rose-300 hover:bg-rose-900/60"
                            >
                              <EyeOff className="w-3.5 h-3.5" />
                              Hide
                            </button>
                          </>
                        )}

                        {(isModerator ||
                          (activeTopic.authorUid === user.uid && activeTopic.replyCount === 0)) && (
                          <button
                            type="button"
                            onClick={() => handleDeleteTopic(activeTopic)}
                            aria-label="Delete topic"
                            className="p-1.5 rounded-lg bg-rose-950/60 border border-rose-500/30 text-rose-300 hover:bg-rose-900/60"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <h2 className="font-display text-xl font-bold text-white">
                      {activeTopic.title}
                    </h2>
                    <div className="text-xs text-slate-400">
                      Posted by <strong className="text-slate-200">{activeTopic.authorName}</strong>{' '}
                      ({activeTopic.authorSchool})
                    </div>
                  </div>

                  {/* Topic Body */}
                  <div className="text-sm text-slate-100 leading-relaxed whitespace-pre-line">
                    <MathText text={activeTopic.body} />
                  </div>

                  {/* Replies Thread */}
                  <div className="pt-4 border-t border-blue-500/20 space-y-3">
                    <div className="text-xs font-semibold text-slate-300 tabular-nums">
                      Replies ({replies.length})
                    </div>

                    {replies.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        No replies yet. Be the first to share an explanation or study tip!
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {replies.map((reply) => (
                          <div
                            key={reply.id}
                            className={`p-4 rounded-xl border space-y-2 ${
                              reply.isHelpful
                                ? 'bg-emerald-950/30 border-emerald-400/40'
                                : 'bg-[#060E2A] border-blue-500/20'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-white">{reply.authorName}</span>
                                <span className="text-slate-400">· {reply.authorSchool}</span>
                                {reply.isHelpful && (
                                  <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
                                    <Award className="w-3.5 h-3.5" />
                                    Helpful Solution
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-2">
                                {(activeTopic.authorUid === user.uid || isModerator) && (
                                  <button
                                    type="button"
                                    onClick={() => handleToggleHelpfulReply(reply)}
                                    className="text-[11px] text-emerald-300 hover:text-emerald-200 font-medium"
                                  >
                                    {reply.isHelpful ? 'Unmark Helpful' : 'Mark Helpful'}
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() =>
                                    setReportTarget({
                                      type: 'reply',
                                      topicId: activeTopic.id,
                                      replyId: reply.id,
                                      snippet: reply.body,
                                    })
                                  }
                                  className="text-[11px] text-slate-400 hover:text-rose-300"
                                >
                                  Report
                                </button>

                                {isModerator && (
                                  <button
                                    type="button"
                                    onClick={() => handleModHideReply(activeTopic.id, reply)}
                                    className="text-[11px] text-amber-300 hover:text-amber-200"
                                  >
                                    Hide
                                  </button>
                                )}

                                {(isModerator || reply.authorUid === user.uid) && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteReply(activeTopic.id, reply.id)}
                                    className="text-[11px] text-rose-400 hover:text-rose-300"
                                  >
                                    Delete
                                  </button>
                                )}
                              </div>
                            </div>

                            <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                              <MathText text={reply.body} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Reply Input or Locked Notice */}
                    {activeTopic.status === 'locked' ? (
                      <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-200 flex items-center gap-2">
                        <Lock className="w-4 h-4 shrink-0" />
                        This thread has been locked by a moderator. No further replies can be posted.
                      </div>
                    ) : (
                      <form onSubmit={handlePostReply} className="space-y-2.5 pt-2">
                        <textarea
                          rows={3}
                          value={replyBody}
                          onChange={(e) => setReplyBody(e.target.value)}
                          placeholder="Write a helpful reply, derivation, or study tip ($...$ supported)..."
                          maxLength={3000}
                          className="w-full p-3.5 rounded-xl bg-[#060E2A] border border-blue-500/25 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400"
                        />
                        {replyNotice && (
                          <div className="p-2.5 rounded-lg bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200">
                            {replyNotice}
                          </div>
                        )}
                        <div className="flex justify-end">
                          <button
                            type="submit"
                            disabled={submitting || !replyBody.trim()}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold"
                          >
                            <Send className="w-3.5 h-3.5" />
                            Post Reply
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Report Content Modal */}
      {reportTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitReport}
            className="w-full max-w-md rounded-2xl bg-[#0A163D] border border-blue-400/40 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center gap-2 text-rose-300 font-semibold text-base">
              <AlertTriangle className="w-5 h-5" />
              Report Content to Moderators
            </div>

            <div className="p-3 rounded-xl bg-[#060E2A] text-xs text-slate-300 line-clamp-2">
              “{reportTarget.snippet}”
            </div>

            <label className="block">
              <span className="block text-xs text-slate-300 mb-1.5">Reason</span>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value as ReportReason)}
                className="w-full h-10 px-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs text-white"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-xs text-slate-300 mb-1.5">Additional Context (optional)</span>
              <textarea
                rows={3}
                maxLength={500}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Explain why this violates community or academic standards..."
                className="w-full p-3 rounded-xl bg-[#060E2A] border border-blue-500/25 text-xs text-white placeholder:text-slate-500"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="px-4 py-2 rounded-xl bg-[#060E2A] text-xs text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
