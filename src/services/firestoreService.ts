import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  LandingPageItem,
  LeadItem,
  LeadStatus,
  PropertyItem,
  RegionItem,
  SiteSettings,
  TestimonialItem,
} from '../types/realEstate';

export function subscribeSiteSettings(
  onData: (settings: Partial<SiteSettings> | null) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = 'site_settings/main';
  return onSnapshot(
    doc(db, 'site_settings', 'main'),
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as Partial<SiteSettings>);
      } else {
        onData(null);
      }
    },
    (err) => {
      if (onError) onError(err);
      else console.warn('site_settings listener:', err.message);
    },
  );
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const path = 'site_settings/main';
  try {
    await setDoc(doc(db, 'site_settings', 'main'), {
      brokerName: settings.brokerName.slice(0, 120),
      username: settings.username.slice(0, 80),
      creci: settings.creci.slice(0, 60),
      bio: settings.bio.slice(0, 600),
      headline: settings.headline.slice(0, 200),
      subheadline: settings.subheadline.slice(0, 400),
      aboutTitle: settings.aboutTitle.slice(0, 180),
      aboutText: settings.aboutText.slice(0, 3000),
      logoUrl: (settings.logoUrl || '').slice(0, 1000),
      heroImageUrl: settings.heroImageUrl.slice(0, 1000),
      brokerPhotoUrl: settings.brokerPhotoUrl.slice(0, 1000),
      whatsappNumber: settings.whatsappNumber.slice(0, 25),
      whatsappDisplay: settings.whatsappDisplay.slice(0, 40),
      instagramUrl: settings.instagramUrl.slice(0, 500),
      facebookUrl: settings.facebookUrl.slice(0, 500),
      youtubeUrl: settings.youtubeUrl.slice(0, 500),
      emailPublic: settings.emailPublic.slice(0, 160),
      addressPublic: settings.addressPublic.slice(0, 240),
      regionLabel: settings.regionLabel.slice(0, 120),
      primaryColor: /^#[0-9a-fA-F]{6}$/.test(settings.primaryColor) ? settings.primaryColor : '#14171C',
      accentColor: /^#[0-9a-fA-F]{6}$/.test(settings.accentColor) ? settings.accentColor : '#8C6D46',
      assistantName: settings.assistantName.slice(0, 60),
      assistantRole: settings.assistantRole.slice(0, 80),
      assistantAvatarUrl: settings.assistantAvatarUrl.slice(0, 1000),
      assistantGreeting: settings.assistantGreeting.slice(0, 500),
      seoTitle: settings.seoTitle.slice(0, 120),
      seoDescription: settings.seoDescription.slice(0, 260),
      sectionsOrder: settings.sectionsOrder.slice(0, 20),
      sectionsVisible: settings.sectionsVisible,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeProperties(
  onData: (items: PropertyItem[]) => void,
): Unsubscribe {
  const path = 'properties';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items: PropertyItem[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<PropertyItem, 'id'>),
      }));
      onData(items);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    },
  );
}

export async function createOrUpdateProperty(
  id: string | null,
  payload: Omit<PropertyItem, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>,
): Promise<string> {
  const uid = auth.currentUser?.uid;
  const docId = id || `prop-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `properties/${docId}`;

  const cleanPayload = {
    slug: payload.slug.slice(0, 140),
    code: (payload.code || '').slice(0, 32),
    title: payload.title.slice(0, 160),
    subtitle: (payload.subtitle || '').slice(0, 220),
    description: (payload.description || '').slice(0, 8000),
    price: typeof payload.price === 'number' ? Math.max(0, payload.price) : 0,
    priceFormatted: (payload.priceFormatted || '').slice(0, 60),
    type: payload.type,
    purpose: payload.purpose,
    status: payload.status,
    featured: Boolean(payload.featured),
    city: payload.city.slice(0, 100),
    neighborhood: (payload.neighborhood || '').slice(0, 100),
    region: (payload.region || '').slice(0, 120),
    areaTotal: typeof payload.areaTotal === 'number' ? Math.max(0, payload.areaTotal) : 0,
    areaBuilt: typeof payload.areaBuilt === 'number' ? Math.max(0, payload.areaBuilt) : 0,
    bedrooms: typeof payload.bedrooms === 'number' ? Math.min(50, Math.max(0, payload.bedrooms)) : 0,
    suites: typeof payload.suites === 'number' ? Math.min(50, Math.max(0, payload.suites)) : 0,
    bathrooms: typeof payload.bathrooms === 'number' ? Math.min(50, Math.max(0, payload.bathrooms)) : 0,
    parkingSpaces: typeof payload.parkingSpaces === 'number' ? Math.min(100, Math.max(0, payload.parkingSpaces)) : 0,
    features: (payload.features || []).slice(0, 24).map((f) => String(f).slice(0, 300)),
    coverImage: (payload.coverImage || '').slice(0, 1000),
    gallery: (payload.gallery || []).slice(0, 20).map((g) => String(g).slice(0, 300)),
    floorPlans: (payload.floorPlans || []).slice(0, 8).map((f) => String(f).slice(0, 300)),
    videoUrl: (payload.videoUrl || '').slice(0, 1000),
    yieldEstimate: (payload.yieldEstimate || '').slice(0, 80),
    deliveryDate: (payload.deliveryDate || '').slice(0, 60),
    seoTitle: (payload.seoTitle || '').slice(0, 120),
    seoDescription: (payload.seoDescription || '').slice(0, 260),
  };

  try {
    if (id) {
      await updateDoc(doc(db, 'properties', docId), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'properties', docId), {
        ...cleanPayload,
        ...(uid ? { createdBy: uid } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (err) {
    handleFirestoreError(err, id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeProperty(id: string): Promise<void> {
  const path = `properties/${id}`;
  try {
    await deleteDoc(doc(db, 'properties', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribePublicLandingPages(
  onData: (items: LandingPageItem[]) => void,
): Unsubscribe {
  const path = 'landing_pages';
  const q = query(collection(db, path), where('published', '==', true));
  return onSnapshot(
    q,
    (snap) => {
      const items: LandingPageItem[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<LandingPageItem, 'id'>),
      }));
      onData(items);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    },
  );
}

export async function fetchAllLandingPagesAdmin(): Promise<LandingPageItem[]> {
  const path = 'landing_pages';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<LandingPageItem, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveLandingPage(
  id: string | null,
  payload: Omit<LandingPageItem, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>,
): Promise<string> {
  const uid = auth.currentUser?.uid;
  const docId = id || `lp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `landing_pages/${docId}`;

  const cleanPayload = {
    slug: payload.slug.slice(0, 140),
    propertyId: payload.propertyId.slice(0, 128),
    template: payload.template,
    published: Boolean(payload.published),
    headline: payload.headline.slice(0, 200),
    subheadline: (payload.subheadline || '').slice(0, 400),
    heroCtaText: (payload.heroCtaText || '').slice(0, 80),
    storySectionTitle: (payload.storySectionTitle || '').slice(0, 160),
    storySectionBody: (payload.storySectionBody || '').slice(0, 4000),
    highlights: (payload.highlights || []).slice(0, 12).map((h) => String(h).slice(0, 300)),
    coverImage: (payload.coverImage || '').slice(0, 1000),
    gallery: (payload.gallery || []).slice(0, 12).map((g) => String(g).slice(0, 300)),
    ogTitle: (payload.ogTitle || '').slice(0, 120),
    ogDescription: (payload.ogDescription || '').slice(0, 260),
    ogImage: (payload.ogImage || '').slice(0, 1000),
    whatsappMessage: (payload.whatsappMessage || '').slice(0, 400),
  };

  try {
    if (id) {
      await updateDoc(doc(db, 'landing_pages', docId), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'landing_pages', docId), {
        ...cleanPayload,
        ...(uid ? { createdBy: uid } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (err) {
    handleFirestoreError(err, id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeLandingPage(id: string): Promise<void> {
  const path = `landing_pages/${id}`;
  try {
    await deleteDoc(doc(db, 'landing_pages', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// Anti-duplicate throttle in session memory
const recentLeadSignatures = new Map<string, number>();

export async function submitLead(payload: {
  name: string;
  whatsapp: string;
  email?: string;
  propertyId?: string;
  propertyTitle?: string;
  investmentRange?: string;
  message?: string;
  source: string;
}): Promise<string> {
  const cleanPhone = payload.whatsapp.replace(/\D/g, '');
  const signature = `${cleanPhone}:${payload.propertyId || 'general'}`;
  const now = Date.now();
  const prev = recentLeadSignatures.get(signature);
  if (prev && now - prev < 60_000) {
    throw new Error('Sua solicitação já foi recebida há instantes. Aguarde alguns segundos antes de reenviar.');
  }

  const docId = `lead-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `leads/${docId}`;

  try {
    await setDoc(doc(db, 'leads', docId), {
      name: payload.name.trim().slice(0, 120),
      whatsapp: payload.whatsapp.trim().slice(0, 30),
      email: (payload.email || '').trim().slice(0, 160),
      propertyId: (payload.propertyId || '').slice(0, 128),
      propertyTitle: (payload.propertyTitle || '').slice(0, 160),
      investmentRange: (payload.investmentRange || '').slice(0, 80),
      message: (payload.message || '').trim().slice(0, 2000),
      source: payload.source.slice(0, 120),
      status: 'Novo',
      lgpdConsent: true,
      notes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    recentLeadSignatures.set(signature, now);
    return docId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export function subscribeLeadsAdmin(onData: (items: LeadItem[]) => void): Unsubscribe {
  const path = 'leads';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items: LeadItem[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<LeadItem, 'id'>),
      }));
      onData(items);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    },
  );
}

export async function updateLeadAdmin(
  id: string,
  status: LeadStatus,
  notes: string,
): Promise<void> {
  const path = `leads/${id}`;
  try {
    await updateDoc(doc(db, 'leads', id), {
      status,
      notes: notes.slice(0, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function removeLeadAdmin(id: string): Promise<void> {
  const path = `leads/${id}`;
  try {
    await deleteDoc(doc(db, 'leads', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribePublicTestimonials(onData: (items: TestimonialItem[]) => void): Unsubscribe {
  const path = 'testimonials';
  const q = query(collection(db, path), where('active', '==', true));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<TestimonialItem, 'id'>) }))
        .sort((a, b) => (a.order || 0) - (b.order || 0));
      onData(items);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    },
  );
}

export async function fetchAllTestimonialsAdmin(): Promise<TestimonialItem[]> {
  const path = 'testimonials';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TestimonialItem, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveTestimonial(
  id: string | null,
  payload: Omit<TestimonialItem, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const docId = id || `test-${Date.now().toString(36)}`;
  const path = `testimonials/${docId}`;
  const clean = {
    clientName: payload.clientName.slice(0, 100),
    clientRole: (payload.clientRole || '').slice(0, 100),
    neighborhoodOrCity: (payload.neighborhoodOrCity || '').slice(0, 100),
    quote: payload.quote.slice(0, 1000),
    outcomeMetric: (payload.outcomeMetric || '').slice(0, 120),
    order: typeof payload.order === 'number' ? payload.order : 0,
    active: Boolean(payload.active),
  };
  try {
    if (id) {
      await updateDoc(doc(db, 'testimonials', docId), { ...clean, updatedAt: serverTimestamp() });
    } else {
      await setDoc(doc(db, 'testimonials', docId), {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (err) {
    handleFirestoreError(err, id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeTestimonial(id: string): Promise<void> {
  const path = `testimonials/${id}`;
  try {
    await deleteDoc(doc(db, 'testimonials', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribePublicRegions(onData: (items: RegionItem[]) => void): Unsubscribe {
  const path = 'regions';
  const q = query(collection(db, path), where('active', '==', true));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<RegionItem, 'id'>) }))
        .sort((a, b) => (a.order || 0) - (b.order || 0));
      onData(items);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    },
  );
}

export async function saveRegion(
  id: string | null,
  payload: Omit<RegionItem, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const docId = id || `reg-${Date.now().toString(36)}`;
  const path = `regions/${docId}`;
  const clean = {
    name: payload.name.slice(0, 120),
    city: payload.city.slice(0, 100),
    tagline: (payload.tagline || '').slice(0, 160),
    description: (payload.description || '').slice(0, 800),
    highlights: (payload.highlights || []).slice(0, 8).map((h) => String(h).slice(0, 300)),
    order: typeof payload.order === 'number' ? payload.order : 0,
    active: Boolean(payload.active),
  };
  try {
    if (id) {
      await updateDoc(doc(db, 'regions', docId), { ...clean, updatedAt: serverTimestamp() });
    } else {
      await setDoc(doc(db, 'regions', docId), {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (err) {
    handleFirestoreError(err, id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeRegion(id: string): Promise<void> {
  const path = `regions/${id}`;
  try {
    await deleteDoc(doc(db, 'regions', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function checkIsAdminDocument(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}
