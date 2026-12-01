import type { IncomingMessage, ServerResponse } from 'http';
import { handleMediaUpload, verifyBearerAdmin } from '../server/authCore.js';

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 52 * 1024 * 1024) reject(new Error('Body too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }));
    return;
  }

  const admin = await verifyBearerAdmin(req.headers.authorization);
  if (!admin || admin.mustChangePassword) {
    res.statusCode = 401;
    res.end(JSON.stringify({ ok: false, error: 'Autenticação administrativa necessária.' }));
    return;
  }

  try {
    const body = await readJsonBody(req);
    const filename = typeof body.filename === 'string' ? body.filename : '';
    const contentType = typeof body.contentType === 'string' ? body.contentType : '';
    const dataBase64 = typeof body.dataBase64 === 'string' ? body.dataBase64 : '';
    const folder = typeof body.folder === 'string' ? body.folder : 'general';

    const uploaded = await handleMediaUpload({ filename, contentType, dataBase64, folder });
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, ...uploaded }));
  } catch (err) {
    res.statusCode = 400;
    res.end(
      JSON.stringify({
        ok: false,
        error: err instanceof Error ? err.message : 'Falha no upload Vercel Blob.',
      }),
    );
  }
}
