import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured. Add it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.post('/api/ai/parse-syllabus', async (req, res) => {
    try {
      const { fileName, textContent, base64Data, mimeType } = req.body as {
        fileName?: string;
        textContent?: string;
        base64Data?: string;
        mimeType?: string;
      };

      if (!textContent && !base64Data) {
        return res.status(400).json({ error: 'Please provide syllabus text or upload a file.' });
      }

      const ai = getAiClient();
      const promptText = `You are an academic syllabus parser for the Syllabi study planner app.
Analyze the provided syllabus document (${fileName || 'uploaded syllabus'}) and extract:
1. Course code (e.g., CS-301) and course title.
2. Key upcoming exams, assignments, quizzes, and lab deadlines with exact dates/times if present (or sensible semester dates in Dec 2026 if relative).
3. Suggested study tasks or preparation sessions.

Return strictly structured JSON matching the schema.`;

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (base64Data && mimeType) {
        parts.push({
          inlineData: {
            mimeType,
            data: base64Data,
          },
        });
      }
      if (textContent) {
        parts.push({ text: `Syllabus content:\n${textContent}` });
      }
      parts.push({ text: promptText });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              courseCode: { type: Type.STRING, description: 'Course code such as CS-301 or PHYS-180' },
              courseTitle: { type: Type.STRING, description: 'Full course title' },
              extractedItems: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: 'Assignment, exam, or quiz title' },
                    type: { type: Type.STRING, description: 'One of: Exam, Assignment, Quiz, Lab, Reading' },
                    dueDateLabel: { type: Type.STRING, description: 'Short date label e.g. Dec 8 or Dec 12' },
                    dayShort: { type: Type.STRING, description: 'Weekday short name if applicable: Mon, Tue, Wed, Thu, Fri, Sat, Sun' },
                    timeLabel: { type: Type.STRING, description: 'Time label e.g. 11:59 PM or 2:00 PM' },
                    subtitle: { type: Type.STRING, description: 'Brief context such as Chapters 8-10 or Lab report' },
                    estimatedMinutes: { type: Type.INTEGER, description: 'Estimated study duration in minutes (e.g. 45, 60, 90)' },
                  },
                  required: ['title', 'type', 'dueDateLabel', 'subtitle', 'estimatedMinutes'],
                },
              },
            },
            required: ['courseCode', 'courseTitle', 'extractedItems'],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      return res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to parse syllabus with Gemini AI.';
      console.error('Syllabus parse error:', err);
      return res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { messages, academicContext } = req.body as {
        messages?: Array<{ role: 'user' | 'assistant'; content: string }>;
        academicContext?: string;
      };

      if (!messages || messages.length === 0) {
        return res.status(400).json({ error: 'Messages array is required.' });
      }

      const ai = getAiClient();
      const conversationText = messages
        .map((m) => `${m.role === 'user' ? 'Student' : 'Assistant'}: ${m.content}`)
        .join('\n\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `${conversationText}\n\nAssistant:`,
        config: {
          systemInstruction: `You are the Syllabi AI Study Assistant helping Ahmad (B.S. Computer Science, Fall 2026) organize his study schedule, exam preparation, and coursework.
Keep responses clear, structured, actionable, and concise (use short bullet lists and concrete time blocks). Never invent fake scores or mention internal system details.

Current Academic Context:
${academicContext || 'Fall 2026 semester with CS-301, MATH-204, PHYS-180, ENG-210.'}`,
        },
      });

      return res.json({ reply: response.text ?? 'I could not generate a response right now.' });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to reach Gemini AI assistant.';
      console.error('AI chat error:', err);
      return res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Syllabi server running on http://0.0.0.0:${PORT}`);
  });
}

createApp();
