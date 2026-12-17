import { NSMQ_QUESTIONS } from '../data/questions';
import { VERIFIED_HISTORICAL_CONTESTS } from '../data/historicalArchive';
import {
  AiTutorResponse,
  ContestQuestionRecord,
  HistoricalContestRecord,
  NsmqQuestion,
} from '../types/nsmq';

export async function requestAiTutorAnalysis(params: {
  questionPrompt: string;
  preamble?: string;
  subject: string;
  topic: string;
  round: string;
  officialAnswer: string;
  userAnswer?: string;
  isOriginalHistorical: boolean;
  contestTitle: string;
  followUpQuestion?: string;
}): Promise<AiTutorResponse> {
  const res = await fetch('/api/ai-tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(
      typeof data?.error === 'string'
        ? data.error
        : 'AI Tutor failed to analyze this question.'
    );
  }
  const toStrings = (v: unknown): string[] =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  const toFormulas = (v: unknown): { label: string; latex: string; note: string }[] =>
    Array.isArray(v)
      ? v
          .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
          .map((x) => ({
            label: typeof x.label === 'string' ? x.label : 'Formula',
            latex: typeof x.latex === 'string' ? x.latex : '',
            note: typeof x.note === 'string' ? x.note : '',
          }))
      : [];
  const rawPractice =
    data.aiPracticeQuestion && typeof data.aiPracticeQuestion === 'object'
      ? (data.aiPracticeQuestion as Record<string, unknown>)
      : {};

  return {
    answerEvaluation:
      typeof data.answerEvaluation === 'string' ? data.answerEvaluation : '',
    stepByStepSolution: toStrings(data.stepByStepSolution),
    scientificPrinciples: toStrings(data.scientificPrinciples),
    mathematicalFormulas: toFormulas(data.mathematicalFormulas),
    alternativeTechniques: toStrings(data.alternativeTechniques),
    commonMistakes: toStrings(data.commonMistakes),
    aiPracticeQuestion: {
      prompt: typeof rawPractice.prompt === 'string' ? rawPractice.prompt : '',
      answer: typeof rawPractice.answer === 'string' ? rawPractice.answer : '',
      hint: typeof rawPractice.hint === 'string' ? rawPractice.hint : '',
    },
    followUpAnswer:
      typeof data.followUpAnswer === 'string' ? data.followUpAnswer : undefined,
    questionOriginLabel:
      typeof data.questionOriginLabel === 'string' ? data.questionOriginLabel : '',
    practiceDisclaimer:
      typeof data.practiceDisclaimer === 'string'
        ? data.practiceDisclaimer
        : 'AI Practice Only — Not an Original NSMQ Past Question',
  };
}

export interface RelatedArchiveMatch {
  id: string;
  title: string;
  year: number;
  stage: string;
  subject: string;
  topic: string;
  prompt: string;
  isOriginalHistorical: boolean;
  sourceUrl?: string;
}

export function findRelatedVerifiedMatches(
  currentId: string,
  subject: string,
  topic: string,
  importedQuestions: ContestQuestionRecord[] = [],
  contests: HistoricalContestRecord[] = VERIFIED_HISTORICAL_CONTESTS
): RelatedArchiveMatch[] {
  const topicWords = topic
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 3);

  const importedMatches: RelatedArchiveMatch[] = importedQuestions
    .filter((q) => q.id !== currentId && q.subject === subject)
    .map((q) => ({
      id: q.id,
      title: `${q.year} ${q.competition_stage} — ${q.school_one} vs. ${q.school_two}`,
      year: q.year,
      stage: q.competition_stage,
      subject: q.subject,
      topic: q.topic,
      prompt: q.question_text,
      isOriginalHistorical: true,
      sourceUrl: q.source_url,
    }));

  const practiceMatches: RelatedArchiveMatch[] = NSMQ_QUESTIONS.filter(
    (q: NsmqQuestion) => q.id !== currentId && q.subject === subject
  )
    .sort((a, b) => {
      const scoreA = topicWords.filter((w) => a.topic.toLowerCase().includes(w)).length;
      const scoreB = topicWords.filter((w) => b.topic.toLowerCase().includes(w)).length;
      return scoreB - scoreA;
    })
    .slice(0, 3)
    .map((q) => {
      const linkedContest = contests.find(
        (c) => c.year === q.year && c.competition_stage === q.stage
      );
      return {
        id: q.id,
        title: `${q.year} ${q.stage} (${q.contestFixture})`,
        year: q.year,
        stage: q.stage,
        subject: q.subject,
        topic: q.topic,
        prompt: q.prompt,
        isOriginalHistorical: q.originType === 'Official Verified Transcript',
        sourceUrl: linkedContest?.source_url,
      };
    });

  return [...importedMatches, ...practiceMatches].slice(0, 4);
}
