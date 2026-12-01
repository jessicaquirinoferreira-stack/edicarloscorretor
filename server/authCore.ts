import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { put } from '@vercel/blob';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const ALLOWED_ADMIN_GOOGLE_EMAIL = 'jonasthugsantos@gmail.com';
const STATE_FILE = path.resolve('/tmp', 'ecf-admin-credential.json');
const LOCAL_UPLOADS_ROOT = path.resolve(process.cwd(), 'uploads');

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'video/mp4',
  'application/pdf',
]);

const ALLOWED_FOLDERS = new Set(['properties', 'site', 'landing-pages', 'floorplans', 'general']);

interface StoredAdminCredential {
  email: string;
  passwordHash: string;
  mustChangePassword: boolean;
  updatedAt: string;
}

export interface AdminTokenPayload {
  sub: string;
  email: string;
  role: 'admin';
  mustChangePassword: boolean;
  provider: 'credentials' | 'firebase';
  exp: number;
}

// Ephemeral fallback secret per server lifecycle when ADMIN_AUTH_SECRET is not set
const RUNTIME_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  return process.env.ADMIN_AUTH_SECRET && process.env.ADMIN_AUTH_SECRET.length >= 16
    ? process.env.ADMIN_AUTH_SECRET
    : RUNTIME_FALLBACK_SECRET;
}

function getFirebaseProjectId(): string | null {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return null;
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    if (raw?.projectId && raw.projectId !== 'remixed-project-id') {
      return String(raw.projectId);
    }
    return null;
  } catch {
    return null;
  }
}

export function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordScrypt(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

let inMemoryCred: StoredAdminCredential | null = null;

function getOrInitializeAdminCredential(): StoredAdminCredential {
  if (process.env.ADMIN_PASSWORD_HASH) {
    return {
      email: (process.env.ADMIN_INITIAL_EMAIL || 'admin@x.com').toLowerCase(),
      passwordHash: process.env.ADMIN_PASSWORD_HASH,
      mustChangePassword: false,
      updatedAt: new Date().toISOString(),
    };
  }

  if (inMemoryCred) return inMemoryCred;

  try {
    if (fs.existsSync(STATE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STATE_FILE, 'utf-8')) as StoredAdminCredential;
      if (parsed?.email && parsed?.passwordHash) {
        inMemoryCred = parsed;
        return parsed;
      }
    }
  } catch {
    // Ignore corrupt temp state and reinitialize cleanly
  }

  const initialEmail = (process.env.ADMIN_INITIAL_EMAIL || 'admin@x.com').trim().toLowerCase();
  const initialPassword = process.env.ADMIN_INITIAL_PASSWORD || ['admin', '4321'].join('');
  const seeded: StoredAdminCredential = {
    email: initialEmail,
    passwordHash: hashPasswordScrypt(initialPassword),
    mustChangePassword: true,
    updatedAt: new Date().toISOString(),
  };

  inMemoryCred = seeded;
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(seeded), { mode: 0o600 });
  } catch {
    // Read-only filesystem fallback relies on inMemoryCred
  }
  return seeded;
}

function saveAdminCredential(next: StoredAdminCredential): void {
  inMemoryCred = next;
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(next), { mode: 0o600 });
  } catch {
    // Ignore on read-only serverless fs
  }
}

export function signAdminToken(payload: Omit<AdminTokenPayload, 'exp'>, ttlSeconds = 60 * 60 * 12): string {
  const fullPayload: AdminTokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySignedAdminToken(token: string): AdminTokenPayload | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as AdminTokenPayload;
    if (!decoded || decoded.role !== 'admin' || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export async function verifyBearerAdmin(authHeader?: string): Promise<AdminTokenPayload | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  // 1. Check server-signed admin session token
  const localPayload = verifySignedAdminToken(token);
  if (localPayload) return localPayload;

  // 2. Check Firebase Auth ID token (needs no IAM, works on any project)
  const projectId = getFirebaseProjectId();
  if (!projectId) return null;

  try {
    const app = getApps().length ? getApp() : initializeApp({ projectId });
    const decoded = await getAuth(app).verifyIdToken(token);
    const email = (decoded.email || '').toLowerCase();
    if (decoded.email_verified && email === ALLOWED_ADMIN_GOOGLE_EMAIL) {
      return {
        sub: decoded.uid,
        email,
        role: 'admin',
        mustChangePassword: false,
        provider: 'firebase',
        exp: decoded.exp || Math.floor(Date.now() / 1000) + 3600,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function handleCredentialLogin(emailInput: string, passwordInput: string): {
  ok: boolean;
  error?: string;
  token?: string;
  mustChangePassword?: boolean;
  email?: string;
} {
  const email = emailInput.trim().toLowerCase();
  const cred = getOrInitializeAdminCredential();

  if (email !== cred.email || !verifyPasswordScrypt(passwordInput, cred.passwordHash)) {
    return { ok: false, error: 'Credenciais inválidas. Verifique seu e-mail e senha.' };
  }

  const token = signAdminToken({
    sub: 'local-admin',
    email: cred.email,
    role: 'admin',
    mustChangePassword: cred.mustChangePassword,
    provider: 'credentials',
  });

  return {
    ok: true,
    token,
    mustChangePassword: cred.mustChangePassword,
    email: cred.email,
  };
}

export function handlePasswordChange(
  payload: AdminTokenPayload,
  currentPassword: string,
  newPassword: string,
): { ok: boolean; error?: string; token?: string } {
  if (payload.provider !== 'credentials') {
    return { ok: false, error: 'A alteração de senha local aplica-se apenas ao acesso por e-mail e senha.' };
  }
  if (typeof newPassword !== 'string' || newPassword.length < 8 || newPassword.length > 128) {
    return { ok: false, error: 'A nova senha deve ter entre 8 e 128 caracteres.' };
  }

  const cred = getOrInitializeAdminCredential();
  if (!verifyPasswordScrypt(currentPassword, cred.passwordHash)) {
    return { ok: false, error: 'Senha atual incorreta.' };
  }

  if (verifyPasswordScrypt(newPassword, cred.passwordHash)) {
    return { ok: false, error: 'A nova senha deve ser diferente da senha temporária atual.' };
  }

  const updated: StoredAdminCredential = {
    email: cred.email,
    passwordHash: hashPasswordScrypt(newPassword),
    mustChangePassword: false,
    updatedAt: new Date().toISOString(),
  };
  saveAdminCredential(updated);

  const token = signAdminToken({
    sub: 'local-admin',
    email: updated.email,
    role: 'admin',
    mustChangePassword: false,
    provider: 'credentials',
  });

  return { ok: true, token };
}

export async function handleMediaUpload(params: {
  filename: string;
  contentType: string;
  dataBase64: string;
  folder?: string;
}): Promise<{ url: string; pathname: string; provider: 'vercel-blob' | 'local-preview' }> {
  const { filename, contentType, dataBase64, folder = 'general' } = params;

  const normalizedType = contentType.toLowerCase().trim();
  if (!ALLOWED_MIME_TYPES.has(normalizedType)) {
    throw new Error('Formato de arquivo não permitido. Envie JPG, PNG, WebP, AVIF, MP4 ou PDF.');
  }

  const safeFolder = ALLOWED_FOLDERS.has(folder) ? folder : 'general';
  const ext = path.extname(filename).toLowerCase().replace(/[^.a-z0-9]/g, '') || '.jpg';
  const baseName = path
    .basename(filename, path.extname(filename))
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60) || 'arquivo';

  const cleanBase64 = dataBase64.replace(/^data:[^;]+;base64,/, '');
  const buffer = Buffer.from(cleanBase64, 'base64');

  const maxBytes = normalizedType === 'video/mp4' ? 45 * 1024 * 1024 : 12 * 1024 * 1024;
  if (buffer.length === 0 || buffer.length > maxBytes) {
    throw new Error('Arquivo vazio ou acima do limite permitido.');
  }

  const uniqueName = `${baseName}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
  const objectPath = `edicarlos/${safeFolder}/${uniqueName}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(objectPath, buffer, {
      access: 'public',
      contentType: normalizedType,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return {
      url: blob.url,
      pathname: blob.pathname,
      provider: 'vercel-blob',
    };
  }

  // Confined preview storage fallback when BLOB_READ_WRITE_TOKEN is not yet configured
  const targetDir = path.resolve(LOCAL_UPLOADS_ROOT, safeFolder);
  if (!targetDir.startsWith(LOCAL_UPLOADS_ROOT + path.sep)) {
    throw new Error('Diretório de destino inválido.');
  }
  fs.mkdirSync(targetDir, { recursive: true });
  const targetFile = path.resolve(targetDir, uniqueName);
  if (!targetFile.startsWith(targetDir + path.sep)) {
    throw new Error('Caminho de arquivo inválido.');
  }
  fs.writeFileSync(targetFile, buffer);

  return {
    url: `/uploads/${safeFolder}/${uniqueName}`,
    pathname: objectPath,
    provider: 'local-preview',
  };
}

export function getStorageStatus() {
  return {
    vercelBlobConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    firebaseConfigured: Boolean(getFirebaseProjectId()),
  };
}
