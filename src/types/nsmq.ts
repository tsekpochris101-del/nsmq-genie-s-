export type Subject = 'Physics' | 'Chemistry' | 'Biology' | 'Mathematics';

export type NsmqRound =
  | 'Round 1: Fundamentals'
  | 'Round 2: Speed Race'
  | 'Round 3: Problem of the Day'
  | 'Round 4: True or False'
  | 'Round 5: Riddles';

export type CompetitionStage =
  | 'Preliminaries'
  | 'One-Eighth'
  | 'Quarter-Finals'
  | 'Semi-Finals'
  | 'Grand Finale';

export type DifficultyLevel = 'Foundation' | 'Competition' | 'Championship';

export type VerificationStatus =
  | 'Fully verified'
  | 'Partially verified'
  | 'Awaiting verification';

export type QuestionOriginType =
  | 'Official Verified Transcript'
  | 'Educator Authorized Import'
  | 'Practice Simulation Set';

export interface RiddleClue {
  clueNumber: number;
  points: number;
  text: string;
}

export interface RubricStep {
  label: string;
  marks: number;
  solutionDetail: string;
}

export interface NsmqQuestion {
  id: string;
  year: number;
  stage: CompetitionStage;
  contestFixture: string;
  round: NsmqRound;
  subject: Subject;
  topic: string;
  difficulty: DifficultyLevel;
  preamble?: string;
  prompt: string;
  options?: string[];
  clues?: RiddleClue[];
  rubricSteps?: RubricStep[];
  officialAnswer: string;
  acceptedAliases: string[];
  explanation: string;
  formulaHint?: string;
  originType?: QuestionOriginType;
  sourceUrl?: string;
  recordingUrl?: string;
  verificationStatus?: VerificationStatus;
  questionNumber?: number;
  marks?: number;
  contestId?: string;
  yearUnknown?: boolean;
}

// ============================================================================
// Part 4: Structured Historical Archive & Database Schemas
// ============================================================================
export interface HistoricalRoundProgression {
  round1: [number, number, number];
  round2: [number, number, number];
  round3: [number, number, number];
  round4: [number, number, number];
  round5: [number, number, number];
}

export interface HistoricalContestRecord {
  contest_id: string;
  year: number;
  competition_stage: CompetitionStage;
  title: string;
  date_label: string;
  venue: string;
  format_type: '2-school' | '3-school';
  school_one: string;
  school_two: string;
  school_three: string;
  score_one: number; // -1 indicates score not archived in public records
  score_two: number;
  score_three: number;
  round_progression?: HistoricalRoundProgression;
  source_url: string;
  recording_url: string;
  verification_status: VerificationStatus;
  is_complete: boolean;
  missing_rounds: string[];
  notes: string;
  imported_by_uid?: string;
  isFromFirestore?: boolean;
}

export interface ContestQuestionRecord {
  id: string; // Deterministic: `${contest_id}__r${roundNum}__q${question_number}`
  contest_id: string;
  year: number;
  competition_stage: CompetitionStage;
  school_one: string;
  school_two: string;
  school_three: string;
  round: NsmqRound;
  question_number: number;
  preamble: string;
  question_text: string;
  answer: string;
  accepted_aliases: string[];
  explanation: string;
  subject: Subject;
  topic: string;
  marks: number;
  assigned_school_index: number; // -1 = open/PoTD/Riddle, 0..2 = Podium A/B/C
  source_origin: 'Official Verified Transcript' | 'Educator Authorized Import';
  approval_status: 'approved' | 'pending_review';
  source_url: string;
  recording_url: string;
  verification_status: VerificationStatus;
  created_by_uid?: string;
}

export interface AttemptQuestionOutcome {
  questionId: string;
  round: string;
  subject: string;
  topic: string;
  prompt: string;
  officialAnswer: string;
  userAnswer: string;
  isCorrect: boolean;
  isPassed: boolean;
  pointsAwarded: number;
  secondsTaken: number;
  originType: string;
}

export interface ContestAttemptRecord {
  attemptId: string;
  contest_id: string;
  contest_title: string;
  mode_type: 'individual' | 'team' | 'replay' | 'slides';
  status: 'in_progress' | 'completed';
  current_index: number;
  score: number;
  max_score: number;
  correct_count: number;
  total_questions: number;
  outcomes: AttemptQuestionOutcome[];
  deckQuestionIds?: string[];
  schoolScores?: [number, number, number];
  userSchoolIdx?: 0 | 1 | 2;
  teamMembers?: [string, string, string];
  updatedAtIso: string;
  createdAtIso: string;
}

export interface AiTutorResponse {
  answerEvaluation: string;
  stepByStepSolution: string[];
  scientificPrinciples: string[];
  mathematicalFormulas: { label: string; latex: string; note: string }[];
  alternativeTechniques: string[];
  commonMistakes: string[];
  aiPracticeQuestion: {
    prompt: string;
    answer: string;
    hint: string;
  };
  followUpAnswer?: string;
  questionOriginLabel: string;
  practiceDisclaimer: string;
}

export interface StudyModule {
  id: string;
  subject: Subject;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  highYieldTopics: string[];
  summary: string;
  keyFormulas: { label: string; latex: string; note: string }[];
  round4Trap: {
    statement: string;
    verdict: 'True' | 'False';
    reason: string;
  };
  contestantStrategy: string;
}

export interface TrainingSessionRecord {
  id: string;
  dateIso: string;
  modeLabel: string;
  subjectFilter: Subject | 'All';
  score: number;
  maxScore: number;
  correctCount: number;
  totalQuestions: number;
  avgSeconds: number;
}

export interface UserProfile {
  name: string;
  school: string;
  roleLabel: string;
  enablePenalty: boolean;
  defaultRoundTime: number;
}

export interface UserProgress {
  solvedIds: string[];
  correctIds: string[];
  bookmarkedIds: string[];
  masteredIds: string[];
  bonusPoints: number;
  sessions: TrainingSessionRecord[];
  attempts: ContestAttemptRecord[];
  profile: UserProfile;
}

export type AppView =
  | 'dashboard'
  | 'contests'
  | 'practice'
  | 'riddles'
  | 'resources'
  | 'forum'
  | 'admin'
  | 'leaderboard'
  | 'results'
  | 'profile';

export interface ArchiveFilterPreset {
  subject?: Subject | 'All';
  round?: NsmqRound | 'All';
  year?: number | 'All';
  search?: string;
  contestId?: string;
  viewTab?: 'history' | 'bank' | 'slides';
}

export interface TrainPreset {
  round?: NsmqRound | 'Mixed' | 'GrandChallenge' | 'ThreeSchoolContest';
  subject?: Subject | 'All';
  contestId?: string;
  schoolIndex?: 0 | 1 | 2;
  practiceMode?: 'individual' | 'team' | 'replay';
  resumeAttemptId?: string;
}

// ============================================================================
// Discussion Forum & Moderation Types
// ============================================================================
export type ForumCategory = 'Question' | 'Study Tip' | 'Concept Discussion' | 'Past Paper Help';
export type ForumSubject = Subject | 'General';
export type TopicStatus = 'open' | 'locked' | 'hidden';
export type ReportReason =
  | 'Spam'
  | 'Harassment'
  | 'Off-Topic'
  | 'Incorrect or Misleading'
  | 'Academic Dishonesty';

export interface ForumTopic {
  id: string;
  authorUid: string;
  authorName: string;
  authorSchool: string;
  title: string;
  body: string;
  category: ForumCategory;
  subject: ForumSubject;
  yearTag: number;
  status: TopicStatus;
  isPinned: boolean;
  replyCount: number;
  upvoteCount: number;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  updatedAt?: { seconds: number; nanoseconds: number } | null;
}

export interface ForumReply {
  id: string;
  topicId: string;
  authorUid: string;
  authorName: string;
  authorSchool: string;
  body: string;
  status: 'visible' | 'hidden';
  isHelpful: boolean;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  updatedAt?: { seconds: number; nanoseconds: number } | null;
}

export interface ModerationReport {
  id: string;
  targetType: 'topic' | 'reply';
  targetTopicId: string;
  targetReplyId: string;
  targetSnippet: string;
  reason: ReportReason;
  details: string;
  reporterUid: string;
  reporterName: string;
  status: 'pending' | 'resolved' | 'dismissed';
  resolvedByUid: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  resolvedAt?: { seconds: number; nanoseconds: number } | null;
}

export interface ModerationLog {
  id: string;
  moderatorUid: string;
  moderatorName: string;
  action: string;
  targetTopicId: string;
  note: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
}

export interface ForumDraftPreset {
  title: string;
  body: string;
  category: ForumCategory;
  subject: ForumSubject;
  yearTag: number;
}
