import { z } from 'zod';

export type PropertyType =
  | 'Casa'
  | 'Apartamento'
  | 'Cobertura'
  | 'Terreno'
  | 'Comercial'
  | 'Chácara / Área Rural';

export type PropertyPurpose = 'Venda' | 'Investimento' | 'Lançamento';

export type PropertyStatus =
  | 'Disponível'
  | 'Lançamento'
  | 'Reservado'
  | 'Vendido'
  | 'Oportunidade';

export type LandingTemplateId =
  | 'luxo'
  | 'moderno'
  | 'lancamento'
  | 'familiar'
  | 'investimento'
  | 'comercial';

export type LeadStatus =
  | 'Novo'
  | 'Em Atendimento'
  | 'Visita Agendada'
  | 'Proposta'
  | 'Concluído'
  | 'Arquivado';

export type HomeSectionKey =
  | 'hero'
  | 'search'
  | 'featured'
  | 'launches'
  | 'investments'
  | 'broker'
  | 'differentials'
  | 'regions'
  | 'gallery'
  | 'testimonials'
  | 'cta'
  | 'contact';

export interface SiteSettings {
  brokerName: string;
  username: string;
  creci: string;
  bio: string;
  headline: string;
  subheadline: string;
  aboutTitle: string;
  aboutText: string;
  logoUrl: string;
  heroImageUrl: string;
  brokerPhotoUrl: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  emailPublic: string;
  addressPublic: string;
  regionLabel: string;
  primaryColor: string;
  accentColor: string;
  assistantName: string;
  assistantRole: string;
  assistantAvatarUrl: string;
  assistantGreeting: string;
  seoTitle: string;
  seoDescription: string;
  sectionsOrder: HomeSectionKey[];
  sectionsVisible: Record<HomeSectionKey, boolean>;
  updatedAt?: unknown;
}

export interface PropertyItem {
  id: string;
  slug: string;
  code?: string;
  title: string;
  subtitle?: string;
  description?: string;
  price?: number;
  priceFormatted?: string;
  type: PropertyType;
  purpose: PropertyPurpose;
  status: PropertyStatus;
  featured: boolean;
  city: string;
  neighborhood?: string;
  region?: string;
  areaTotal?: number;
  areaBuilt?: number;
  bedrooms?: number;
  suites?: number;
  bathrooms?: number;
  parkingSpaces?: number;
  features?: string[];
  coverImage?: string;
  gallery?: string[];
  floorPlans?: string[];
  videoUrl?: string;
  yieldEstimate?: string;
  deliveryDate?: string;
  seoTitle?: string;
  seoDescription?: string;
  createdBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LandingPageItem {
  id: string;
  slug: string;
  propertyId: string;
  template: LandingTemplateId;
  published: boolean;
  headline: string;
  subheadline?: string;
  heroCtaText?: string;
  storySectionTitle?: string;
  storySectionBody?: string;
  highlights?: string[];
  coverImage?: string;
  gallery?: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  whatsappMessage?: string;
  createdBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LeadItem {
  id: string;
  name: string;
  whatsapp: string;
  email?: string;
  propertyId?: string;
  propertyTitle?: string;
  investmentRange?: string;
  message?: string;
  source: string;
  status: LeadStatus;
  lgpdConsent: boolean;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  clientRole?: string;
  neighborhoodOrCity?: string;
  quote: string;
  outcomeMetric?: string;
  order?: number;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RegionItem {
  id: string;
  name: string;
  city: string;
  tagline?: string;
  description?: string;
  highlights?: string[];
  order?: number;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const leadFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Informe seu nome completo.')
    .max(120, 'Nome muito longo.'),
  whatsapp: z
    .string()
    .trim()
    .min(8, 'Informe um WhatsApp válido com DDD.')
    .max(30, 'Número muito longo.'),
  email: z
    .string()
    .trim()
    .max(160, 'E-mail muito longo.')
    .refine((val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), 'E-mail inválido.')
    .optional()
    .default(''),
  propertyId: z.string().max(128).optional().default(''),
  propertyTitle: z.string().max(160).optional().default(''),
  investmentRange: z.string().max(80).optional().default(''),
  message: z.string().trim().max(2000, 'Mensagem limitada a 2.000 caracteres.').optional().default(''),
  lgpdConsent: z.literal(true, {
    message: 'É necessário concordar com a Política de Privacidade (LGPD).',
  }),
});

export const propertyFormSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, 'Slug obrigatório.')
    .max(140)
    .regex(/^[a-z0-9-]+$/, 'Use apenas letras minúsculas, números e hífens.'),
  code: z.string().max(32).optional().default(''),
  title: z.string().trim().min(3, 'Título obrigatório.').max(160),
  subtitle: z.string().max(220).optional().default(''),
  description: z.string().max(8000).optional().default(''),
  price: z.number().min(0).optional().default(0),
  priceFormatted: z.string().max(60).optional().default(''),
  type: z.enum(['Casa', 'Apartamento', 'Cobertura', 'Terreno', 'Comercial', 'Chácara / Área Rural']),
  purpose: z.enum(['Venda', 'Investimento', 'Lançamento']),
  status: z.enum(['Disponível', 'Lançamento', 'Reservado', 'Vendido', 'Oportunidade']),
  featured: z.boolean().default(false),
  city: z.string().trim().min(2, 'Cidade obrigatória.').max(100),
  neighborhood: z.string().max(100).optional().default(''),
  region: z.string().max(120).optional().default(''),
  areaTotal: z.number().min(0).optional().default(0),
  areaBuilt: z.number().min(0).optional().default(0),
  bedrooms: z.number().min(0).max(50).optional().default(0),
  suites: z.number().min(0).max(50).optional().default(0),
  bathrooms: z.number().min(0).max(50).optional().default(0),
  parkingSpaces: z.number().min(0).max(100).optional().default(0),
  features: z.array(z.string().max(300)).max(24).optional().default([]),
  coverImage: z.string().max(1000).optional().default(''),
  gallery: z.array(z.string().max(300)).max(20).optional().default([]),
  floorPlans: z.array(z.string().max(300)).max(8).optional().default([]),
  videoUrl: z.string().max(1000).optional().default(''),
  yieldEstimate: z.string().max(80).optional().default(''),
  deliveryDate: z.string().max(60).optional().default(''),
  seoTitle: z.string().max(120).optional().default(''),
  seoDescription: z.string().max(260).optional().default(''),
});

export const landingPageSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/, 'Use apenas letras minúsculas, números e hífens.'),
  propertyId: z.string().min(1).max(128),
  template: z.enum(['luxo', 'moderno', 'lancamento', 'familiar', 'investimento', 'comercial']),
  published: z.boolean().default(true),
  headline: z.string().trim().min(4).max(200),
  subheadline: z.string().max(400).optional().default(''),
  heroCtaText: z.string().max(80).optional().default('Solicitar Apresentação Privada'),
  storySectionTitle: z.string().max(160).optional().default(''),
  storySectionBody: z.string().max(4000).optional().default(''),
  highlights: z.array(z.string().max(300)).max(12).optional().default([]),
  coverImage: z.string().max(1000).optional().default(''),
  gallery: z.array(z.string().max(300)).max(12).optional().default([]),
  ogTitle: z.string().max(120).optional().default(''),
  ogDescription: z.string().max(260).optional().default(''),
  ogImage: z.string().max(1000).optional().default(''),
  whatsappMessage: z.string().max(400).optional().default(''),
});
