import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Dev-only download center for the generated web deployment packages.
      // Does not affect production builds or bundle zip files into dist/.
      {
        name: 'wbc-dev-downloads',
        configureServer(server) {
          const allowedFiles = new Map<
            string,
            { mime: string; label: string; badge: string; description: string }
          >([
            [
              'wbcintl-all-web-files.zip',
              {
                mime: 'application/zip',
                label: 'All Web Files (Complete Bundle)',
                badge: 'Recommended — 1 Click',
                description:
                  'Includes all 3 ZIP packages below plus the Hostinger Deployment Guide in one download.',
              },
            ],
            [
              'wbcintl-hostinger-upload.zip',
              {
                mime: 'application/zip',
                label: 'Hostinger Static Hosting (public_html)',
                badge: 'Ready to Upload',
                description:
                  'Pre-built website (index.html, .htaccess, assets, PDF, and media) ready to extract inside public_html.',
              },
            ],
            [
              'wbcintl-hostinger-nodejs.zip',
              {
                mime: 'application/zip',
                label: 'Hostinger Node.js Web App',
                badge: 'Express + Pre-built',
                description:
                  'Includes server.js, lightweight production package.json, and pre-built dist/ folder.',
              },
            ],
            [
              'wbcintl-complete-source.zip',
              {
                mime: 'application/zip',
                label: 'Complete Source Code',
                badge: 'Full Editable Project',
                description:
                  'React, TypeScript, Vite, Tailwind CSS, all assets, PDF brochure, server.js, and deployment guide.',
              },
            ],
            [
              'HOSTINGER_DEPLOY.md',
              {
                mime: 'text/markdown; charset=utf-8',
                label: 'Hostinger Deployment Guide',
                badge: 'Instructions',
                description:
                  'Step-by-step instructions for uploading to Hostinger Node.js or Static public_html hosting.',
              },
            ],
          ]);

          const formatBytes = (bytes: number): string => {
            if (bytes >= 1024 * 1024) {
              return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
            }
            return `${Math.max(1, Math.round(bytes / 1024))} KB`;
          };

          const escapeHtml = (value: string): string =>
            value
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;');

          server.middlewares.use(async (req, res, next) => {
            const rawUrl = (req.url || '/').split('?')[0];
            if (rawUrl === '/api/ai/status' && req.method === 'GET') {
              const { getAiStatusPayload } = await import('./server-ai-handler.js');
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify(getAiStatusPayload()));
              return;
            }
            if (rawUrl === '/api/ai/chat' && req.method === 'POST') {
              try {
                const chunks: Buffer[] = [];
                let totalBytes = 0;
                for await (const chunk of req) {
                  const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
                  totalBytes += buf.length;
                  if (totalBytes > 128 * 1024) {
                    res.statusCode = 413;
                    res.setHeader('Content-Type', 'application/json; charset=utf-8');
                    res.end(JSON.stringify({ error: 'Request payload too large.' }));
                    return;
                  }
                  chunks.push(buf);
                }
                const bodyText = Buffer.concat(chunks).toString('utf8');
                const parsed = bodyText ? JSON.parse(bodyText) : {};
                const { handleAiChatRequest } = await import('./server-ai-handler.js');
                const clientIp =
                  String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
                  req.socket.remoteAddress ||
                  'unknown';
                const result = await handleAiChatRequest(parsed, req.headers, clientIp);
                res.statusCode = result.statusCode;
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                res.end(JSON.stringify(result.payload));
              } catch (err) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                res.end(
                  JSON.stringify({
                    error: err instanceof Error ? err.message : 'Invalid AI request.',
                  }),
                );
              }
              return;
            }
            if (rawUrl === '/api/ai-assistant' && req.method === 'POST') {
              try {
                const chunks: Buffer[] = [];
                for await (const chunk of req) {
                  chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
                }
                const bodyText = Buffer.concat(chunks).toString('utf8');
                const parsed = bodyText ? JSON.parse(bodyText) : {};
                const prompt =
                  typeof parsed?.message === 'string' ? parsed.message.trim().slice(0, 1500) : '';
                const mode =
                  typeof parsed?.mode === 'string' ? parsed.mode.trim().slice(0, 60) : 'expo-guide';

                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                if (!prompt) {
                  res.statusCode = 400;
                  res.end(JSON.stringify({ error: 'Please enter a business question.' }));
                  return;
                }
                const apiKey = process.env.GEMINI_API_KEY;
                if (!apiKey) {
                  res.statusCode = 503;
                  res.end(
                    JSON.stringify({
                      error:
                        'AI Assistant is not configured yet. Please ensure GEMINI_API_KEY is available in Settings > Secrets.',
                    }),
                  );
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
                  (typeof interaction.output_text === 'string'
                    ? interaction.output_text.trim()
                    : '') ||
                  'I am ready to help with WBC Global Live, booths, sourcing, or investor matching.';

                res.statusCode = 200;
                res.end(JSON.stringify({ reply, model: 'gemini-helium' }));
              } catch (err) {
                res.statusCode = 502;
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                res.end(
                  JSON.stringify({
                    error:
                      err instanceof Error
                        ? err.message
                        : 'Unable to reach AI Business Assistant right now.',
                  }),
                );
              }
              return;
            }
            if (rawUrl === '/downloads') {
              res.statusCode = 302;
              res.setHeader('Location', '/downloads/');
              res.end();
              return;
            }
            if (rawUrl === '/downloads/') {
              const rows = Array.from(allowedFiles.entries())
                .map(([filename, meta]) => {
                  const fullPath = path.resolve(__dirname, filename);
                  const exists = fs.existsSync(fullPath);
                  const size = exists ? formatBytes(fs.statSync(fullPath).size) : 'Missing';
                  const isBundle = filename === 'wbcintl-all-web-files.zip';
                  return `<div class="card${isBundle ? ' featured' : ''}">
                    <div class="meta">
                      <span class="badge">${escapeHtml(meta.badge)}</span>
                      <h2>${escapeHtml(meta.label)}</h2>
                      <p>${escapeHtml(meta.description)}</p>
                      <div class="fileline"><span>${escapeHtml(filename)}</span><span>&middot;</span><span>${escapeHtml(size)}</span></div>
                    </div>
                    ${
                      exists
                        ? `<a class="btn${isBundle ? ' btn-primary' : ''}" href="/downloads/${encodeURIComponent(filename)}" download="${escapeHtml(filename)}">Download</a>`
                        : `<span class="btn disabled">Unavailable</span>`
                    }
                  </div>`;
                })
                .join('\n');

              const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>WBC International — Web Files Download Center</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: #050f1e; color: #f8fafc; min-height: 100vh; }
    .wrap { max-width: 860px; margin: 0 auto; padding: 48px 20px 64px; }
    header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 32px; border-bottom: 1px solid rgba(252,205,111,0.22); padding-bottom: 24px; }
    .eyebrow { color: #fccd6f; font-size: 12px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; margin: 0 0 8px; }
    h1 { margin: 0; font-size: 28px; color: #fff; }
    .back { color: #fccd6f; text-decoration: none; border: 1px solid rgba(252,205,111,0.45); padding: 10px 16px; border-radius: 10px; font-size: 14px; font-weight: 600; }
    .back:hover { background: rgba(252,205,111,0.12); }
    .list { display: grid; gap: 16px; }
    .card { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; padding: 20px 22px; background: #0a1b34; border: 1px solid rgba(255,255,255,0.12); border-radius: 16px; }
    .card.featured { border-color: #fccd6f; background: linear-gradient(135deg, #0d2240 0%, #0a1b34 100%); box-shadow: 0 12px 32px rgba(0,0,0,0.35); }
    .meta { flex: 1 1 320px; }
    .badge { display: inline-block; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #fccd6f; margin-bottom: 6px; }
    .card h2 { margin: 0 0 6px; font-size: 18px; color: #fff; }
    .card p { margin: 0 0 10px; font-size: 14px; line-height: 1.5; color: #cbd5e1; }
    .fileline { display: flex; flex-wrap: wrap; gap: 8px; font-size: 12px; color: #94a3b8; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .btn { display: inline-flex; align-items: center; justify-content: center; min-width: 128px; padding: 12px 20px; border-radius: 10px; background: rgba(252,205,111,0.14); color: #fccd6f; border: 1px solid rgba(252,205,111,0.5); text-decoration: none; font-weight: 700; font-size: 14px; }
    .btn:hover { background: rgba(252,205,111,0.24); }
    .btn-primary { background: #fccd6f; color: #050f1e; border-color: #fccd6f; }
    .btn-primary:hover { background: #e8b85a; }
    .btn.disabled { opacity: 0.5; pointer-events: none; }
    footer { margin-top: 28px; font-size: 13px; color: #94a3b8; line-height: 1.6; }
  </style>
</head>
<body>
  <main class="wrap">
    <header>
      <div>
        <p class="eyebrow">www.wbcintl.com</p>
        <h1>Web Files Download Center</h1>
      </div>
      <a class="back" href="/">Back to Website</a>
    </header>
    <section class="list">
      ${rows}
    </section>
    <footer>
      These download files are served strictly from the preview environment and are not included in your live Hostinger upload package.
    </footer>
  </main>
</body>
</html>`;
              res.statusCode = 200;
              res.setHeader('Content-Type', 'text/html; charset=utf-8');
              res.setHeader('Cache-Control', 'no-store');
              res.setHeader('X-Content-Type-Options', 'nosniff');
              res.end(html);
              return;
            }

            if (rawUrl.startsWith('/downloads/')) {
              const requestedName = decodeURIComponent(rawUrl.slice('/downloads/'.length));
              const meta = allowedFiles.get(requestedName);
              if (!meta) {
                res.statusCode = 404;
                res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                res.end('File not found.');
                return;
              }
              const filePath = path.resolve(__dirname, requestedName);
              if (!fs.existsSync(filePath)) {
                res.statusCode = 404;
                res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                res.end('File not found.');
                return;
              }
              const stat = fs.statSync(filePath);
              res.statusCode = 200;
              res.setHeader('Content-Type', meta.mime);
              res.setHeader('Content-Length', String(stat.size));
              res.setHeader(
                'Content-Disposition',
                `attachment; filename="${requestedName}"`
              );
              res.setHeader('Cache-Control', 'no-store');
              res.setHeader('X-Content-Type-Options', 'nosniff');
              fs.createReadStream(filePath).pipe(res);
              return;
            }

            next();
          });
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
