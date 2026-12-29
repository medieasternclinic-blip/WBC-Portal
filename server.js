/**
 * WBC International (www.wbcintl.com) — Production Node.js Server for Hostinger
 * Serves the pre-built React + Vite application from ./dist using Express.
 * All forms, bookings, and registrations are handled exclusively on www.wbcportal.com.
 *
 * Hostinger Node.js App Settings:
 *   Startup file : server.js
 *   Start script : npm start (node server.js)
 *   Port         : Automatically provided via process.env.PORT (defaults to 3000)
 */

import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAiStatusPayload, handleAiChatRequest } from './server-ai-handler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const distDir = path.join(__dirname, 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');

// Trust reverse proxy headers (Hostinger / Nginx / Cloudflare)
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Baseline security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  next();
});

// Simple health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', site: 'www.wbcintl.com' });
});

app.use(express.json({ limit: '128kb' }));

// Role-Based WBC AI Agents Ecosystem endpoints
app.get('/api/ai/status', (_req, res) => {
  res.json(getAiStatusPayload());
});

app.post('/api/ai/chat', async (req, res) => {
  const result = await handleAiChatRequest(req.body, req.headers, req.ip || 'unknown');
  res.status(result.statusCode).json(result.payload);
});

// Server-side WBC AI Business Assistant endpoint (Gemini Interactions API)
app.post('/api/ai-assistant', async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'AI Assistant is not configured yet on this server. Set GEMINI_API_KEY in environment settings.',
      });
      return;
    }

    const prompt = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 1500) : '';
    const mode = typeof req.body?.mode === 'string' ? req.body.mode.trim().slice(0, 60) : 'expo-guide';

    if (!prompt) {
      res.status(400).json({ error: 'Please enter a business question.' });
      return;
    }

    const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const systemInstruction = `You are the official WBC AI Business Assistant for WBC GLOBAL LIVE (World Business Collaboration — www.wbcintl.com & www.wbcportal.com).
Your current specialist mode is: ${mode}.
Core ecosystem facts:
- 3 pillars: (1) Global Virtual Exhibition (3D + 2D, 50 industry halls including Real Estate Hall 36, 100 target countries, 1,000 cities), (2) International Live Business Show (10 Live Business TV shows), (3) Global B2B & Investment Marketplace (B2B wholesale with MOQ/RFQ, B2C retail mall, Real Estate/House/Shop sales, Free Rent & OLX-style services).
- Investor & Project Collaboration operates through 8 controlled, vetted core services.
- Single Sign-On covers 8 roles: Buyer, Seller, Company, Exhibitor, Investor, Service Provider, VIP Member, Admin.
- Mandatory compliance rule: WBC provides consultancy guidance and connects members with verified, licensed legal companies and educational institutions. WBC does NOT process visas, does NOT issue employment/work visas, and does NOT provide jobs. Always state this clearly if a user asks about visas, immigration, or jobs.
- Keep answers concise, practical, structured, and strictly in English unless the user explicitly asks for another language.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: systemInstruction,
      store: false,
    });

    const reply =
      (typeof interaction?.output_text === 'string'
        ? interaction.output_text.trim()
        : '') ||
      'I am ready to help with WBC Global Live, booths, sourcing, or investor matching.';

    res.json({ reply, model: 'gemini-helium' });
  } catch (err) {
    console.error('AI assistant error:', err);
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Unable to reach AI Business Assistant right now.',
    });
  }
});

// Serve static production files from dist/
app.use(
  express.static(distDir, {
    index: false,
    dotfiles: 'ignore',
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      } else if (/\.(js|css|webp|png|jpe?g|svg|mp4|woff2)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'public, max-age=2592000');
      }
    },
  })
);

// SPA fallback: return dist/index.html for all page routes
app.get('*', (_req, res) => {
  if (!fs.existsSync(indexHtmlPath)) {
    res
      .status(503)
      .send('Build output not found. Please run "npm run build" before starting the server.');
    return;
  }
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(indexHtmlPath);
});

app.listen(PORT, HOST, () => {
  console.log(`WBC International server running on http://${HOST}:${PORT}`);
});
