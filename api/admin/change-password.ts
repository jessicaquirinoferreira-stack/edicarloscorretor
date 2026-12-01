import type { IncomingMessage, ServerResponse } from 'http';
import { handlePasswordChange, verifyBearerAdmin } from '../../server/authCore.js';

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 64 * 1024) reject(new Error('Body too large'));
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
  if (!admin) {
    res.statusCode = 401;
    res.end(JSON.stringify({ ok: false, error: 'Sessão inválida ou expirada.' }));
    return;
  }

  try {
    const body = await readJsonBody(req);
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    const result = handlePasswordChange(admin, currentPassword, newPassword);
    res.statusCode = result.ok ? 200 : 400;
    res.end(JSON.stringify(result));
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ ok: false, error: 'Requisição inválida.' }));
  }
}
