import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Sliding-window rate limit map (per IP, 35 req / 60s)
const rateBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 35;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const prev = rateBuckets.get(ip) ?? [];
  const fresh = prev.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (fresh.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(ip, fresh);
    return false;
  }
  fresh.push(now);
  rateBuckets.set(ip, fresh);
  return true;
}

function clampString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

interface AiTutorPayload {
  questionPrompt: string;
  preamble: string;
  subject: string;
  topic: string;
  round: string;
  officialAnswer: string;
  userAnswer: string;
  isOriginalHistorical: boolean;
  contestTitle: string;
  followUpQuestion: string;
}

function parseTutorRequest(body: unknown): AiTutorPayload | null {
  if (!body || typeof body !== 'object') return null;
  const raw = body as Record<string, unknown>;
  const questionPrompt = clampString(raw.questionPrompt, 3000);
  const officialAnswer = clampString(raw.officialAnswer, 800);
  if (!questionPrompt || !officialAnswer) return null;

  return {
    questionPrompt,
    preamble: clampString(raw.preamble, 1500),
    subject: clampString(raw.subject, 60) || 'General Science',
    topic: clampString(raw.topic, 140) || 'NSMQ Problem',
    round: clampString(raw.round, 80) || 'Contest Round',
    officialAnswer,
    userAnswer: clampString(raw.userAnswer, 600),
    isOriginalHistorical: Boolean(raw.isOriginalHistorical),
    contestTitle: clampString(raw.contestTitle, 160) || 'NSMQ Session',
    followUpQuestion: clampString(raw.followUpQuestion, 800),
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'ctk-nsmq-genius-server' });
  });

  app.post('/api/ai-tutor', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many AI Tutor requests. Please wait a minute before asking again.',
      });
      return;
    }

    const payload = parseTutorRequest(req.body);
    if (!payload) {
      res.status(400).json({
        error: 'Invalid request. Question prompt and verified answer are required.',
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'AI Tutor requires a Gemini API key in Settings > Secrets. Verified official answers and explanations remain available.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const originLabel = payload.isOriginalHistorical
        ? 'Original Verified NSMQ Historical Question'
        : 'Practice Simulation Question (Educational Training Set)';

      const systemInstruction = [
        'You are the CTK NSMQ GENIUS AI Science & Mathematics Tutor for Ghanaian Senior High School NSMQ contestants.',
        'STRICT HISTORICAL INTEGRITY RULES:',
        '1. Never fabricate or falsely claim an AI-generated question is an official NSMQ historical question.',
        '2. Always ground your explanation in the provided Verified Answer.',
        '3. Use clean KaTeX inline math ($...$) for formulas, units, and equations.',
        '4. Be concise, rigorous, and competition-focused for Physics, Chemistry, Biology, and Elective Mathematics.',
      ].join('\n');

      const promptText = [
        `Question Origin: ${originLabel}`,
        `Contest Context: ${payload.contestTitle} (${payload.round})`,
        `Subject & Topic: ${payload.subject} — ${payload.topic}`,
        payload.preamble ? `Preamble: ${payload.preamble}` : '',
        `Question: ${payload.questionPrompt}`,
        `Verified Answer: ${payload.officialAnswer}`,
        payload.userAnswer ? `Student Attempted Answer: ${payload.userAnswer}` : 'Student Revealed Answer Directly',
        payload.followUpQuestion
          ? `Student Follow-Up Question: ${payload.followUpQuestion}`
          : 'Provide complete post-attempt tutoring analysis and one clearly labeled newly generated AI practice question.',
      ]
        .filter(Boolean)
        .join('\n\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptText,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answerEvaluation: {
                type: Type.STRING,
                description:
                  'Concise evaluation comparing the student attempt to the verified answer.',
              },
              stepByStepSolution: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 to 5 clear ordered derivation or reasoning steps using KaTeX $...$.',
              },
              scientificPrinciples: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 4 underlying laws, theorems, or biological principles.',
              },
              mathematicalFormulas: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    latex: { type: Type.STRING },
                    note: { type: Type.STRING },
                  },
                  required: ['label', 'latex', 'note'],
                },
              },
              alternativeTechniques: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '1 to 3 faster NSMQ stage shortcuts, dimensional checks, or tricks.',
              },
              commonMistakes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 3 frequent contestant errors or unit traps.',
              },
              aiPracticeQuestion: {
                type: Type.OBJECT,
                properties: {
                  prompt: { type: Type.STRING },
                  answer: { type: Type.STRING },
                  hint: { type: Type.STRING },
                },
                required: ['prompt', 'answer', 'hint'],
                description:
                  'A newly generated AI practice question on the same concept (clearly NOT an original NSMQ historical question).',
              },
              followUpAnswer: {
                type: Type.STRING,
                description: 'Direct response to the student follow-up question if asked.',
              },
            },
            required: [
              'answerEvaluation',
              'stepByStepSolution',
              'scientificPrinciples',
              'mathematicalFormulas',
              'alternativeTechniques',
              'commonMistakes',
              'aiPracticeQuestion',
            ],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        res.status(502).json({ error: 'Empty response from AI Tutor service.' });
        return;
      }

      const cleanedJson = rawText
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/```$/i, '')
        .trim();
      const parsed = JSON.parse(cleanedJson) as Record<string, unknown>;
      const toStringArray = (val: unknown): string[] =>
        Array.isArray(val) ? val.filter((v): v is string => typeof v === 'string') : [];
      const toFormulas = (
        val: unknown
      ): { label: string; latex: string; note: string }[] => {
        if (!Array.isArray(val)) return [];
        return val
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map((item) => ({
            label: typeof item.label === 'string' ? item.label : 'Formula',
            latex: typeof item.latex === 'string' ? item.latex : '',
            note: typeof item.note === 'string' ? item.note : '',
          }));
      };
      const practiceRaw =
        parsed.aiPracticeQuestion && typeof parsed.aiPracticeQuestion === 'object'
          ? (parsed.aiPracticeQuestion as Record<string, unknown>)
          : {};

      res.json({
        answerEvaluation:
          typeof parsed.answerEvaluation === 'string' ? parsed.answerEvaluation : '',
        stepByStepSolution: toStringArray(parsed.stepByStepSolution),
        scientificPrinciples: toStringArray(parsed.scientificPrinciples),
        mathematicalFormulas: toFormulas(parsed.mathematicalFormulas),
        alternativeTechniques: toStringArray(parsed.alternativeTechniques),
        commonMistakes: toStringArray(parsed.commonMistakes),
        aiPracticeQuestion: {
          prompt: typeof practiceRaw.prompt === 'string' ? practiceRaw.prompt : '',
          answer: typeof practiceRaw.answer === 'string' ? practiceRaw.answer : '',
          hint: typeof practiceRaw.hint === 'string' ? practiceRaw.hint : '',
        },
        followUpAnswer:
          typeof parsed.followUpAnswer === 'string' ? parsed.followUpAnswer : undefined,
        questionOriginLabel: originLabel,
        practiceDisclaimer:
          'Newly Generated AI Practice Question (Not an Original Historical NSMQ Item)',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('AI Tutor error:', message);
      if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
        res.status(401).json({
          error:
            'Please check or select a valid GEMINI_API_KEY in the AI Studio Settings > Secrets panel.',
        });
        return;
      }
      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error: 'AI Tutor rate or quota limit reached. Please wait a moment and try again.',
        });
        return;
      }
      res.status(502).json({
        error: 'Unable to reach AI Tutor right now. Please verify your Settings > Secrets key or try again shortly.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CTK NSMQ GENIUS server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
