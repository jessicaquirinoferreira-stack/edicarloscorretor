import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  createUserWithEmailAndPassword,
  googleProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  testConnection,
  updatePassword,
} from '../lib/firebase';
import {
  DEFAULT_REGIONS,
  DEFAULT_SECTIONS_ORDER,
  DEFAULT_SECTIONS_VISIBLE,
  DEFAULT_SITE_SETTINGS,
} from '../data/defaults';
import {
  checkIsAdminDocument,
  subscribeProperties,
  subscribePublicLandingPages,
  subscribePublicRegions,
  subscribePublicTestimonials,
  subscribeSiteSettings,
} from '../services/firestoreService';
import type {
  LandingPageItem,
  PropertyItem,
  RegionItem,
  SiteSettings,
  TestimonialItem,
} from '../types/realEstate';

export interface AdminSessionState {
  authenticated: boolean;
  mustChangePassword: boolean;
  email: string;
  bearerToken: string;
  provider: 'credentials' | 'firebase';
}

interface SiteContextValue {
  settings: SiteSettings;
  properties: PropertyItem[];
  landingPages: LandingPageItem[];
  testimonials: TestimonialItem[];
  regions: RegionItem[];
  loading: boolean;
  firebaseReady: boolean;
  firebaseUser: User | null;
  isFirebaseAdmin: boolean;
  adminSession: AdminSessionState | null;
  storageStatus: { vercelBlobConfigured: boolean; firebaseConfigured: boolean };
  currentPath: string;
  navigate: (to: string) => void;
  loginWithCredentials: (
    email: string,
    password: string,
  ) => Promise<{ ok: boolean; mustChangePassword?: boolean; error?: string }>;
  completeFirstPasswordChange: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
  getActiveUploadToken: () => Promise<string | null>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [landingPages, setLandingPages] = useState<LandingPageItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [regions, setRegions] = useState<RegionItem[]>(DEFAULT_REGIONS);
  const [loading, setLoading] = useState(true);
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isFirebaseAdmin, setIsFirebaseAdmin] = useState(false);
  const [adminSession, setAdminSession] = useState<AdminSessionState | null>(null);
  const [storageStatus, setStorageStatus] = useState({
    vercelBlobConfigured: false,
    firebaseConfigured: true,
  });

  const navigate = useCallback((to: string) => {
    if (to.startsWith('http://') || to.startsWith('https://')) {
      window.open(to, '_blank', 'noopener,noreferrer');
      return;
    }
    const [pathname, hash] = to.split('#');
    const targetPath = pathname || '/';
    if (targetPath !== window.location.pathname) {
      window.history.pushState({}, '', to);
      setCurrentPath(targetPath);
    }
    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => setCurrentPath(window.location.pathname || '/');
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    testConnection().then((ok) => setFirebaseReady(ok));
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setStorageStatus({
            vercelBlobConfigured: Boolean(data.vercelBlobConfigured),
            firebaseConfigured: Boolean(data.firebaseConfigured),
          });
        }
      })
      .catch(() => {});
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        const isOwner =
          user.email?.toLowerCase() === 'jonasthugsantos@gmail.com' && user.emailVerified;
        const inAdminsCollection = isOwner ? true : await checkIsAdminDocument(user.uid);
        setIsFirebaseAdmin(inAdminsCollection);
        if (inAdminsCollection) {
          const idToken = await user.getIdToken();
          setAdminSession((prev) =>
            prev?.authenticated && !prev.mustChangePassword
              ? prev
              : {
                  authenticated: true,
                  mustChangePassword: false,
                  email: user.email || '',
                  bearerToken: idToken,
                  provider: 'firebase',
                },
          );
        }
      } else {
        setIsFirebaseAdmin(false);
      }
    });
    return () => unsub();
  }, []);

  // Public Firestore real-time subscriptions
  useEffect(() => {
    let settled = false;
    const markSettled = () => {
      if (!settled) {
        settled = true;
        setLoading(false);
      }
    };

    const unsubSettings = subscribeSiteSettings((remote) => {
      if (remote) {
        setSettings({
          ...DEFAULT_SITE_SETTINGS,
          ...remote,
          brokerPhotoUrl:
            !remote.brokerPhotoUrl ||
            remote.brokerPhotoUrl === '/src/assets/images/broker_edi_carlos_portrait_1796124908166.jpg'
              ? DEFAULT_SITE_SETTINGS.brokerPhotoUrl
              : remote.brokerPhotoUrl,
          sectionsOrder:
            Array.isArray(remote.sectionsOrder) && remote.sectionsOrder.length > 0
              ? remote.sectionsOrder
              : DEFAULT_SECTIONS_ORDER,
          sectionsVisible: {
            ...DEFAULT_SECTIONS_VISIBLE,
            ...(remote.sectionsVisible || {}),
          },
        });
      }
      markSettled();
    });

    const unsubProps = subscribeProperties((items) => {
      setProperties(items);
      markSettled();
    });

    const unsubLps = subscribePublicLandingPages((items) => {
      setLandingPages(items);
    });

    const unsubTests = subscribePublicTestimonials((items) => {
      setTestimonials(items);
    });

    const unsubRegions = subscribePublicRegions((items) => {
      if (items.length > 0) setRegions(items);
      else setRegions(DEFAULT_REGIONS);
    });

    const timer = setTimeout(markSettled, 2000);
    return () => {
      clearTimeout(timer);
      unsubSettings();
      unsubProps();
      unsubLps();
      unsubTests();
      unsubRegions();
    };
  }, []);

  const loginWithCredentials = useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        // Also try Firebase Email/Password directly in case user changed password in Firebase Console
        try {
          const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
          const idToken = await cred.user.getIdToken();
          setAdminSession({
            authenticated: true,
            mustChangePassword: false,
            email: cred.user.email || email,
            bearerToken: idToken,
            provider: 'firebase',
          });
          return { ok: true, mustChangePassword: false };
        } catch {
          return { ok: false, error: data?.error || 'E-mail ou senha incorretos.' };
        }
      }

      // Attempt background Firebase Auth sync if Email/Password is enabled in Firebase Console
      if (!data.mustChangePassword) {
        try {
          await signInWithEmailAndPassword(auth, email.trim(), password);
        } catch {
          // Expected if Email/Password provider isn't turned on yet in Firebase Console
        }
      }

      setAdminSession({
        authenticated: true,
        mustChangePassword: Boolean(data.mustChangePassword),
        email: data.email || email,
        bearerToken: data.token,
        provider: 'credentials',
      });

      return { ok: true, mustChangePassword: Boolean(data.mustChangePassword) };
    } catch {
      return { ok: false, error: 'Erro de comunicação com o servidor de autenticação.' };
    }
  }, []);

  const completeFirstPasswordChange = useCallback(
    async (currentPassword: string, newPassword: string) => {
      if (!adminSession?.bearerToken) {
        return { ok: false, error: 'Sessão expirada. Faça login novamente.' };
      }
      try {
        const res = await fetch('/api/admin/change-password', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminSession.bearerToken}`,
          },
          body: JSON.stringify({ currentPassword, newPassword }),
        });
        const data = await res.json();
        if (!res.ok || !data?.ok) {
          return { ok: false, error: data?.error || 'Não foi possível atualizar a senha.' };
        }

        // Also update/create Firebase Email/Password user if provider is active
        try {
          if (auth.currentUser) {
            await updatePassword(auth.currentUser, newPassword);
          } else {
            await createUserWithEmailAndPassword(auth, adminSession.email, newPassword);
          }
        } catch {
          // Optional sync when Firebase Email/Password provider is enabled
        }

        setAdminSession({
          authenticated: true,
          mustChangePassword: false,
          email: adminSession.email,
          bearerToken: data.token,
          provider: 'credentials',
        });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Falha ao atualizar a senha.' };
      }
    },
    [adminSession],
  );

  const loginWithGoogle = useCallback(async () => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const user = res.user;
      const isOwner =
        user.email?.toLowerCase() === 'jonasthugsantos@gmail.com' && user.emailVerified;
      const inAdmins = isOwner ? true : await checkIsAdminDocument(user.uid);
      if (!inAdmins) {
        await signOut(auth);
        return {
          ok: false,
          error: 'Esta conta Google não possui permissão de administrador neste projeto.',
        };
      }
      const idToken = await user.getIdToken();
      setIsFirebaseAdmin(true);
      setAdminSession({
        authenticated: true,
        mustChangePassword: false,
        email: user.email || '',
        bearerToken: idToken,
        provider: 'firebase',
      });
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Falha ao autenticar com o Google.',
      };
    }
  }, []);

  const logoutAdmin = useCallback(async () => {
    setAdminSession(null);
    setIsFirebaseAdmin(false);
    try {
      await signOut(auth);
    } catch {
      // ignore
    }
    navigate('/');
  }, [navigate]);

  const getActiveUploadToken = useCallback(async () => {
    if (auth.currentUser && isFirebaseAdmin) {
      return auth.currentUser.getIdToken();
    }
    if (adminSession?.bearerToken && !adminSession.mustChangePassword) {
      return adminSession.bearerToken;
    }
    return null;
  }, [adminSession, isFirebaseAdmin]);

  const value = useMemo<SiteContextValue>(
    () => ({
      settings,
      properties,
      landingPages,
      testimonials,
      regions,
      loading,
      firebaseReady,
      firebaseUser,
      isFirebaseAdmin,
      adminSession,
      storageStatus,
      currentPath,
      navigate,
      loginWithCredentials,
      completeFirstPasswordChange,
      loginWithGoogle,
      logoutAdmin,
      getActiveUploadToken,
    }),
    [
      settings,
      properties,
      landingPages,
      testimonials,
      regions,
      loading,
      firebaseReady,
      firebaseUser,
      isFirebaseAdmin,
      adminSession,
      storageStatus,
      currentPath,
      navigate,
      loginWithCredentials,
      completeFirstPasswordChange,
      loginWithGoogle,
      logoutAdmin,
      getActiveUploadToken,
    ],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
