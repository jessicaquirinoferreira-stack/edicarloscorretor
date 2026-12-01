import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  getStorageStatus,
  handleCredentialLogin,
  handleMediaUpload,
  handlePasswordChange,
  verifyBearerAdmin,
} from './server/authCore.js';

const PORT = 3000;
const DIST_DIR = path.resolve(process.cwd(), 'dist');
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '50mb' }));

  // Serve confined local preview uploads if BLOB_READ_WRITE_TOKEN is not yet configured
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, ...getStorageStatus() });
  });

  app.post('/api/admin/login', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !password) {
      res.status(400).json({ ok: false, error: 'Informe e-mail e senha.' });
      return;
    }
    const result = handleCredentialLogin(email, password);
    if (!result.ok) {
      res.status(401).json(result);
      return;
    }
    res.json(result);
  });

  app.post('/api/admin/change-password', async (req, res) => {
    const admin = await verifyBearerAdmin(req.headers.authorization);
    if (!admin) {
      res.status(401).json({ ok: false, error: 'Sessão inválida ou expirada.' });
      return;
    }
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    const result = handlePasswordChange(admin, currentPassword, newPassword);
    if (!result.ok) {
      res.status(400).json(result);
      return;
    }
    res.json(result);
  });

  app.get('/api/admin/session', async (req, res) => {
    const admin = await verifyBearerAdmin(req.headers.authorization);
    if (!admin) {
      res.status(401).json({ authenticated: false, ...getStorageStatus() });
      return;
    }
    res.json({
      authenticated: true,
      email: admin.email,
      mustChangePassword: admin.mustChangePassword,
      provider: admin.provider,
      ...getStorageStatus(),
    });
  });

  app.post('/api/upload', async (req, res) => {
    const admin = await verifyBearerAdmin(req.headers.authorization);
    if (!admin || admin.mustChangePassword) {
      res.status(401).json({ ok: false, error: 'Autenticação administrativa necessária para upload.' });
      return;
    }

    const filename = typeof req.body?.filename === 'string' ? req.body.filename : '';
    const contentType = typeof req.body?.contentType === 'string' ? req.body.contentType : '';
    const dataBase64 = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64 : '';
    const folder = typeof req.body?.folder === 'string' ? req.body.folder : 'general';

    if (!filename || !contentType || !dataBase64) {
      res.status(400).json({ ok: false, error: 'Dados do arquivo incompletos.' });
      return;
    }

    try {
      const uploaded = await handleMediaUpload({ filename, contentType, dataBase64, folder });
      res.json({ ok: true, ...uploaded });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Falha no envio do arquivo.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
