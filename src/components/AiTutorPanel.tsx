import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Lightbulb,
  Loader2,
  Send,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  AiTutorResponse,
  ContestQuestionRecord,
  HistoricalContestRecord,
  NsmqQuestion,
} from '../types/nsmq';
import {
  findRelatedVerifiedMatches,
  requestAiTutorAnalysis,
} from '../utils/aiTutorClient';
import { MathText } from './MathText';

interface AiTutorPanelProps {
  question: NsmqQuestion;
  userAnswer?: string;
  contestTitle: string;
  importedQuestions?: ContestQuestionRecord[];
  historicalContests?: HistoricalContestRecord[];
  autoExpand?: boolean;
}

export const AiTutorPanel: React.FC<AiTutorPanelProps> = ({
  question,
  userAnswer,
  contestTitle,
  importedQuestions = [],
  historicalContests,
  autoExpand = false,
}) => {
  const [expanded, setExpanded] = useState(autoExpand);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AiTutorResponse | null>(null);
  const [showPracticeAns, setShowPracticeAns] = useState(false);
  const [followUpInput, setFollowUpInput] = useState('');

  const isOriginalHistorical =
    question.originType === 'Official Verified Transcript' ||
    question.originType === 'Educator Authorized Import';

  const relatedMatches = useMemo(
    () =>
      findRelatedVerifiedMatches(
        question.id,
        question.subject,
        question.topic,
        importedQuestions,
        historicalContests
      ),
    [question.id, question.subject, question.topic, importedQuestions, historicalContests]
  );

  const runTutor = async (followUp?: string) => {
    setExpanded(true);
    setLoading(true);
    setErrorMsg(null);
    try {
      const result = await requestAiTutorAnalysis({
        questionPrompt: question.prompt,
        preamble: question.preamble,
        subject: question.subject,
        topic: question.topic,
        round: question.round,
        officialAnswer: question.officialAnswer,
        userAnswer,
        isOriginalHistorical,
        contestTitle,
        followUpQuestion: followUp,
      });
      setAnalysis(result);
      if (followUp) setFollowUpInput('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to load AI Tutor right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl bg-[#071135] border border-sky-400/35 overflow-hidden">
      {/* Header Trigger Bar */}
      <div className="px-4 py-3 bg-[#0B1B4B] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-400/40 flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4 text-sky-300" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-semibold text-white flex flex-wrap items-center gap-2">
              <span>CTK AI Science &amp; Maths Tutor</span>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                  isOriginalHistorical
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                    : 'bg-violet-500/15 border-violet-400/40 text-violet-200'
                }`}
              >
                {isOriginalHistorical
                  ? 'Original NSMQ Question'
                  : 'Practice Training Question'}
              </span>
            </div>
            <div className="text-[11px] text-slate-400">
              Step-by-step derivation, principles, formulas, speed tricks &amp; mistake analysis
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!analysis && (
            <button
              type="button"
              disabled={loading}
              onClick={() => runTutor()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 text-xs font-semibold transition-colors"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              {loading ? 'Analyzing...' : 'Explain with AI Tutor'}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (!expanded && !analysis && !loading) {
                runTutor();
              } else {
                setExpanded((e) => !e);
              }
            }}
            aria-label={expanded ? 'Collapse AI Tutor' : 'Expand AI Tutor'}
            className="p-1.5 rounded-lg bg-[#060E2A] border border-blue-500/25 text-slate-300 hover:text-white"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="p-4 sm:p-5 space-y-4 text-xs sm:text-sm">
          {/* Verified Answer Always Displayed Separately */}
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 space-y-1">
            <div className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Verified Answer ({isOriginalHistorical ? 'Official NSMQ Source' : 'Practice Key'})
            </div>
            <div className="text-white font-semibold">
              <MathText text={question.officialAnswer} />
            </div>
          </div>

          {loading && (
            <div className="py-6 flex items-center justify-center gap-2.5 text-sky-300 text-xs">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Preparing step-by-step NSMQ derivation and speed shortcuts...</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-200 text-xs space-y-1.5">
              <div className="font-semibold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                AI Tutor Notice
              </div>
              <p>{errorMsg}</p>
              <p className="text-slate-300">
                Built-in Explanation: <MathText text={question.explanation} />
              </p>
            </div>
          )}

          {analysis && !loading && (
            <div className="space-y-4">
              {analysis.followUpAnswer && (
                <div className="p-3.5 rounded-xl bg-sky-500/15 border border-sky-400/40 space-y-1">
                  <div className="text-xs font-semibold text-sky-300">Follow-Up Clarification</div>
                  <div className="text-slate-100 leading-relaxed">
                    <MathText text={analysis.followUpAnswer} />
                  </div>
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-[#0A163D] border border-blue-500/20 space-y-1">
                <div className="text-xs font-semibold text-amber-300">Attempt Evaluation</div>
                <div className="text-slate-200 leading-relaxed">
                  <MathText text={analysis.answerEvaluation} />
                </div>
              </div>

              {/* Step-by-Step Solution */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-sky-300 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  Step-by-Step Solution
                </div>
                <ol className="space-y-2">
                  {(analysis.stepByStepSolution ?? []).map((step, idx) => (
                    <li
                      key={idx}
                      className="p-3 rounded-xl bg-[#0A163D] border border-blue-500/20 flex items-start gap-2.5 text-slate-100"
                    >
                      <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-mono text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div className="leading-relaxed">
                        <MathText text={step} />
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Principles + Formulas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-[#0A163D] border border-blue-500/20 space-y-2">
                  <div className="text-xs font-semibold text-emerald-300">
                    Relevant Scientific Principles
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-200 list-disc pl-4">
                    {(analysis.scientificPrinciples ?? []).map((p, i) => (
                      <li key={i}>
                        <MathText text={p} />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-[#0A163D] border border-blue-500/20 space-y-2">
                  <div className="text-xs font-semibold text-amber-300">
                    Mathematical Formulas
                  </div>
                  {(analysis.mathematicalFormulas ?? []).length === 0 ? (
                    <p className="text-xs text-slate-400">Qualitative / conceptual item.</p>
                  ) : (
                    <div className="space-y-2">
                      {(analysis.mathematicalFormulas ?? []).map((f, i) => (
                        <div key={i} className="p-2 rounded-lg bg-[#060E2A] text-xs space-y-0.5">
                          <div className="font-semibold text-white">{f.label}</div>
                          <div className="text-sky-300">
                            <MathText text={f.latex} />
                          </div>
                          <div className="text-slate-400 text-[11px]">{f.note}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Alternative Techniques + Common Mistakes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-[#0A163D] border border-blue-500/20 space-y-2">
                  <div className="text-xs font-semibold text-sky-300 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    Alternative Solving Techniques
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-200 list-disc pl-4">
                    {(analysis.alternativeTechniques ?? []).map((t, i) => (
                      <li key={i}>
                        <MathText text={t} />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-[#0A163D] border border-rose-500/25 space-y-2">
                  <div className="text-xs font-semibold text-rose-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Common Contestant Mistakes
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-200 list-disc pl-4">
                    {(analysis.commonMistakes ?? []).map((m, i) => (
                      <li key={i}>
                        <MathText text={m} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Clearly Separated AI-Generated Practice Question */}
              {analysis.aiPracticeQuestion?.prompt && (
                <div className="p-4 rounded-xl bg-violet-950/35 border border-violet-400/35 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-violet-200 flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-300" />
                      Newly Generated AI Practice Question
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-violet-500/20 border border-violet-400/40 text-violet-200">
                      AI Practice Only — Not an Original NSMQ Past Question
                    </span>
                  </div>
                  <div className="text-slate-100 text-xs sm:text-sm leading-relaxed">
                    <MathText text={analysis.aiPracticeQuestion.prompt} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-slate-400">
                      Hint: <MathText text={analysis.aiPracticeQuestion.hint ?? ''} />
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowPracticeAns((s) => !s)}
                      className="px-3 py-1 rounded-lg bg-violet-600/30 hover:bg-violet-600/50 border border-violet-400/40 text-xs font-medium text-white"
                    >
                      {showPracticeAns ? 'Hide Practice Answer' : 'Reveal Practice Answer'}
                    </button>
                  </div>
                  {showPracticeAns && (
                    <div className="p-2.5 rounded-lg bg-[#060E2A] text-xs text-emerald-300 font-semibold">
                      AI Practice Answer:{' '}
                      <MathText text={analysis.aiPracticeQuestion.answer ?? ''} />
                    </div>
                  )}
                </div>
              )}

              {/* Follow-up Question Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (followUpInput.trim()) runTutor(followUpInput.trim());
                }}
                className="flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="text"
                  value={followUpInput}
                  onChange={(e) => setFollowUpInput(e.target.value)}
                  placeholder="Ask the AI Tutor a follow-up question on this problem..."
                  className="flex-1 h-10 px-3.5 rounded-xl bg-[#0A163D] border border-blue-500/25 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400"
                />
                <button
                  type="submit"
                  disabled={loading || !followUpInput.trim()}
                  className="inline-flex items-center justify-center gap-1.5 px-4 h-10 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 text-xs font-semibold whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  Ask Follow-up
                </button>
              </form>
            </div>
          )}

          {/* Cross-Referenced Related Questions from Other Contests */}
          {relatedMatches.length > 0 && (
            <div className="pt-2 border-t border-blue-500/20 space-y-2">
              <div className="text-xs font-semibold text-slate-300">
                Related Questions in CTK NSMQ Archive ({question.subject})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {relatedMatches.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl bg-[#0A163D] border border-blue-500/20 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sky-300 truncate">{m.title}</span>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0">
                        {m.isOriginalHistorical ? 'Verified NSMQ' : 'Practice Bank'}
                      </span>
                    </div>
                    <div className="text-white font-medium">{m.topic}</div>
                    <div className="text-slate-400 line-clamp-2">
                      <MathText text={m.prompt} />
                    </div>
                    {m.sourceUrl && (
                      <a
                        href={m.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-amber-300 hover:underline pt-0.5"
                      >
                        Official Source <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
