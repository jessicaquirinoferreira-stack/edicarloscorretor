import type { IncomingMessage, ServerResponse } from 'http';
import { getStorageStatus, verifyBearerAdmin } from '../../server/authCore.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json');
  const admin = await verifyBearerAdmin(req.headers.authorization);
  if (!admin) {
    res.statusCode = 401;
    res.end(JSON.stringify({ authenticated: false, ...getStorageStatus() }));
    return;
  }
  res.statusCode = 200;
  res.end(
    JSON.stringify({
      authenticated: true,
      email: admin.email,
      mustChangePassword: admin.mustChangePassword,
      provider: admin.provider,
      ...getStorageStatus(),
    }),
  );
}
