import 'dotenv/config';
import express, { Request, Response } from 'express';
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const NLP_SERVICE_URL = (process.env.NLP_SERVICE_URL || 'http://127.0.0.1:5001').replace(/\/+$/, '');

interface UpstreamResponse {
  status: number;
  contentType: string;
  body: string;
}

function forwardHttpRequest(
  targetUrl: string,
  method: string,
  headers: Record<string, string>,
  payload?: Buffer,
  timeoutMs = 15000
): Promise<UpstreamResponse> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(targetUrl);
    const transport = parsed.protocol === 'https:' ? https : http;
    const reqHeaders: Record<string, string> = {
      ...headers,
      Connection: 'close',
    };
    if (payload) {
      reqHeaders['Content-Length'] = String(payload.byteLength);
    }

    const upstreamReq = transport.request(
      parsed,
      {
        method,
        headers: reqHeaders,
        agent: false,
        timeout: timeoutMs,
      },
      upstreamRes => {
        const chunks: Buffer[] = [];
        upstreamRes.on('data', chunk => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
        upstreamRes.on('end', () => {
          resolve({
            status: upstreamRes.statusCode || 502,
            contentType: String(upstreamRes.headers['content-type'] || 'application/json'),
            body: Buffer.concat(chunks).toString('utf-8'),
          });
        });
      }
    );

    upstreamReq.on('timeout', () => {
      upstreamReq.destroy(new Error(`Upstream request timed out after ${timeoutMs}ms`));
    });
    upstreamReq.on('error', reject);

    if (payload) {
      upstreamReq.write(payload);
    }
    upstreamReq.end();
  });
}

async function proxyToFlask(req: Request, res: Response, targetPath: string): Promise<void> {
  const url = `${NLP_SERVICE_URL}${targetPath}`;
  const contentType = req.headers['content-type'] || 'application/json';

  try {
    const headers: Record<string, string> = {};
    let payload: Buffer | undefined;

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      if (contentType.includes('multipart/form-data')) {
        headers['Content-Type'] = contentType;
        payload = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
      } else {
        headers['Content-Type'] = 'application/json';
        payload = Buffer.from(JSON.stringify(req.body ?? {}), 'utf-8');
      }
    }

    const upstream = await forwardHttpRequest(url, req.method, headers, payload);
    res.status(upstream.status).set('Content-Type', upstream.contentType).send(upstream.body);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown upstream proxy error';
    res.status(502).json({
      error: 'NLP & SQLite microservice unreachable',
      target: url,
      details: message,
      hint: 'Start Flask microservice via .venv\\Scripts\\python.exe nlp_service_upgrade.py',
    });
  }
}

async function startServer(): Promise<void> {
  const app = express();

  app.use('/api/analyze-resume', express.raw({ type: 'multipart/form-data', limit: '15mb' }));
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', async (_req: Request, res: Response) => {
    try {
      const upstream = await forwardHttpRequest(`${NLP_SERVICE_URL}/api/health`, 'GET', {}, undefined, 5000);
      const data = JSON.parse(upstream.body);
      res.status(upstream.status).json({
        express: 'ok',
        nlpServiceUrl: NLP_SERVICE_URL,
        upstream: data,
      });
    } catch (err) {
      res.status(503).json({
        express: 'ok',
        nlpServiceUrl: NLP_SERVICE_URL,
        upstream: 'unreachable',
        error: err instanceof Error ? err.message : 'Connection failed',
      });
    }
  });

  app.post('/api/analyze-resume', (req: Request, res: Response) =>
    proxyToFlask(req, res, '/api/analyze-resume')
  );

  app.post('/api/validate-code-ast', (req: Request, res: Response) =>
    proxyToFlask(req, res, '/api/validate-code-ast')
  );

  app.get('/api/db/records', (req: Request, res: Response) => {
    const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    return proxyToFlask(req, res, `/api/db/records${qs}`);
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Express] Server listening on http://localhost:${PORT}`);
    console.log(`[Express] Proxying /api/* -> ${NLP_SERVICE_URL}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start Express server:', err);
  process.exit(1);
});
