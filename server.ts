import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  callOpenRouter,
  getOpenRouterConfig,
  OpenRouterError,
  type ChatTurn,
} from './server/openrouter.js';
import {
  buildCodingPrompt,
  buildGuidancePrompt,
  buildSubjectPrompt,
  type CodingLanguage,
  type CodingMode,
  type GuidanceMode,
  type SubjectLevel,
  type SubjectMode,
} from './server/prompts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_SUBJECT_LEVELS: SubjectLevel[] = ['school', 'high_school', 'college'];
const ALLOWED_SUBJECT_MODES: SubjectMode[] = ['full_guide', 'practice_questions', 'notes_formulas'];
const ALLOWED_LANGUAGES: CodingLanguage[] = ['Python', 'C', 'C++', 'Java', 'JavaScript'];
const ALLOWED_CODING_MODES: CodingMode[] = ['explain', 'generate', 'debug', 'trace', 'practice'];
const ALLOWED_GUIDANCE_MODES: GuidanceMode[] = [
  'study_plan',
  'exam_prep',
  'daily_goals',
  'time_motivation',
];

function handleRouteError(res: Response, err: unknown) {
  if (err instanceof OpenRouterError) {
    return res.status(err.statusCode).json({ error: err.message });
  }
  console.error('Unexpected server error:', err instanceof Error ? err.message : 'Unknown error');
  return res.status(500).json({ error: 'An unexpected server error occurred. Please try again.' });
}

function asTrimmedString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const config = getOpenRouterConfig();
    res.json({
      status: 'ok',
      configured: config.configured,
      model: config.model,
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    try {
      const message = asTrimmedString(req.body?.message, 4000);
      if (!message) {
        return res.status(400).json({ error: 'Please enter a message before sending.' });
      }

      const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
      const history: ChatTurn[] = rawHistory
        .slice(-16)
        .filter(
          (item: unknown): item is ChatTurn =>
            Boolean(item) &&
            typeof item === 'object' &&
            ((item as ChatTurn).role === 'user' || (item as ChatTurn).role === 'assistant') &&
            typeof (item as ChatTurn).content === 'string' &&
            (item as ChatTurn).content.trim().length > 0
        )
        .map((item: ChatTurn) => ({
          role: item.role,
          content: item.content.trim().slice(0, 4000),
        }));

      const result = await callOpenRouter([...history, { role: 'user', content: message }], {
        temperature: 0.6,
        maxTokens: 1600,
      });

      return res.json({ reply: result.content, model: result.model });
    } catch (err) {
      return handleRouteError(res, err);
    }
  });

  app.post('/api/subject', async (req: Request, res: Response) => {
    try {
      const subject = asTrimmedString(req.body?.subject, 120);
      const topic = asTrimmedString(req.body?.topic, 240);
      const question = asTrimmedString(req.body?.question, 2000);
      const level = ALLOWED_SUBJECT_LEVELS.includes(req.body?.level)
        ? (req.body.level as SubjectLevel)
        : 'high_school';
      const mode = ALLOWED_SUBJECT_MODES.includes(req.body?.mode)
        ? (req.body.mode as SubjectMode)
        : 'full_guide';

      if (!subject || !topic) {
        return res
          .status(400)
          .json({ error: 'Both subject and topic are required to generate a lesson.' });
      }

      const prompt = buildSubjectPrompt({ subject, topic, level, mode, question });
      const result = await callOpenRouter([{ role: 'user', content: prompt }], {
        temperature: 0.45,
        maxTokens: 2000,
      });

      return res.json({ explanation: result.content, model: result.model });
    } catch (err) {
      return handleRouteError(res, err);
    }
  });

  app.post('/api/coding', async (req: Request, res: Response) => {
    try {
      const language = ALLOWED_LANGUAGES.includes(req.body?.language)
        ? (req.body.language as CodingLanguage)
        : 'Python';
      const mode = ALLOWED_CODING_MODES.includes(req.body?.mode)
        ? (req.body.mode as CodingMode)
        : 'explain';
      const question = asTrimmedString(req.body?.question, 2500);
      const code = asTrimmedString(req.body?.code, 6000);

      if (!question && !code) {
        return res
          .status(400)
          .json({ error: 'Please provide a coding question or code snippet to analyze.' });
      }

      const effectiveQuestion =
        question || 'Explain this code step by step and identify any issues or improvements.';

      const prompt = buildCodingPrompt({
        language,
        mode,
        question: effectiveQuestion,
        code,
      });

      const result = await callOpenRouter([{ role: 'user', content: prompt }], {
        temperature: 0.4,
        maxTokens: 2000,
      });

      return res.json({ response: result.content, model: result.model });
    } catch (err) {
      return handleRouteError(res, err);
    }
  });

  app.post('/api/guidance', async (req: Request, res: Response) => {
    try {
      const level = asTrimmedString(req.body?.level, 120) || 'College / High School Student';
      const goal = asTrimmedString(req.body?.goal, 400);
      const subjects = asTrimmedString(req.body?.subjects, 400);
      const challenge = asTrimmedString(req.body?.challenge, 1000);
      const rawHours = Number(req.body?.hoursPerDay);
      const hoursPerDay = Number.isFinite(rawHours) ? Math.min(Math.max(rawHours, 0.5), 16) : 3;
      const mode = ALLOWED_GUIDANCE_MODES.includes(req.body?.mode)
        ? (req.body.mode as GuidanceMode)
        : 'study_plan';

      if (!goal || !subjects) {
        return res
          .status(400)
          .json({ error: 'Please enter your academic goal and subjects to build guidance.' });
      }

      const prompt = buildGuidancePrompt({
        level,
        goal,
        subjects,
        hoursPerDay,
        challenge,
        mode,
      });

      const result = await callOpenRouter([{ role: 'user', content: prompt }], {
        temperature: 0.5,
        maxTokens: 1900,
      });

      return res.json({ guidance: result.content, model: result.model });
    } catch (err) {
      return handleRouteError(res, err);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AURA AI server running on http://localhost:${PORT}`);
  });
}

startServer();
