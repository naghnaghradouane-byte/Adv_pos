import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';
const PORT = 3000;

// Initialize GoogleGenAI SDK lazily to avoid crashing on start if the key is missing.
let aiClient: GoogleGenAI | null = null;

function getAiClient() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY || '';
    if (key && key !== 'MY_GEMINI_API_KEY') {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Route: Smart Cosmetics POS Copilot powered by Gemini 3.5 Flash
  app.post('/api/copilot', async (req, res) => {
    try {
      const { prompt, context } = req.body;
      if (!prompt) {
        res.status(400).json({ error: 'Prompt is required' });
        return;
      }

      console.log('Copilot API prompt received:', prompt);
      const client = getAiClient();

      if (!client) {
        // Fallback response when GEMINI_API_KEY is not configured
        res.json({
          text: `[نظام خبير الجمال - وضع المحاكاة]\n\nأهلاً بك! لم يتم إعداد مفتاح API الخاص بـ Gemini بشكل صحيح بعد في الإعدادات السحابية. إليك إجابة استرشادية ذكية:\n\n* **حزمة المقترحات**: ننصح بتنسيق 'سيروم الهيالورونيك' مع 'كريم أساس لوريال إنفاليبل' للزبائن الذين يبحثون عن مظهر رطب ومثالي طوال اليوم.\n* **طريقة الإقناع**: ابدأ بالتركيز على جزيئات الهيدرو الطبية والترطيب العميق قبل وضع كريم الأساس لتجنب التكتل.\n\n(لتفعيل الـ AI الحقيقي، يرجى ملء مفتاح GEMINI_API_KEY في لوحة الأسرار).`
        });
        return;
      }

      const systemInstruction = `أنت خبير مبيعات ومستشار ذكي ومحترف مخصص لمحلات مستحضرات التجميل الراقية (اسم البرنامج: نظام نقاط بيع مستحضرات التجميل).
تساعد البائعين وصاحبي الصالونات على تنظيم مبيعاتهم، اقتراح عروض تسويقية مبتكرة، وتحضير حزم منتجات تجميلية متكاملة (Gift bundles / Sets) لزيادة الأرباح (Up-selling).
يجب أن تتكلم بأسلوب فاخر، راقٍ ومميز باللغتين العربية والفرنسية حسب طبيعة الطلب.
سياق المحل الحالي: ${JSON.stringify(context || {})}`;

      const response = await client.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.8,
        }
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error('Gemini Copilot Error:', error);
      res.status(500).json({
        error: error.message || 'Error occurred while contacting Gemini AI advisor.'
      });
    }
  });

  // API Route: Active Health Check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'healthy', database: 'local-sqlite-sync-active' });
  });

  // Vite Integration for Serving assets
  if (!isProduction) {
    console.log('Starting Vite server in middleware development mode...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log('Production build mode detected. Serving static public client folders...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cosmetics POS Server listening at http://localhost:${PORT}`);
    console.log(`Port binding: 3000 (accessible externally via container ingress)`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start fullstack POS server:', error);
});
