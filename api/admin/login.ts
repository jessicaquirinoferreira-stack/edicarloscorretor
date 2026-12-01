import type { IncomingMessage, ServerResponse } from 'http';
import { handleCredentialLogin } from '../../server/authCore.js';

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
  try {
    const body = await readJsonBody(req);
    const email = typeof body.email === 'string' ? body.email : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const result = handleCredentialLogin(email, password);
    res.statusCode = result.ok ? 200 : 401;
    res.end(JSON.stringify(result));
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ ok: false, error: 'Requisição inválida.' }));
  }
}
