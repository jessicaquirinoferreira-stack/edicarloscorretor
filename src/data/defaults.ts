import type { HomeSectionKey, RegionItem, SiteSettings } from '../types/realEstate';

export const ASSET_IMAGES = {
  heroResidence: '/src/assets/images/hero_cacador_residence_1796124907812.jpg',
  penthouseLiving: '/src/assets/images/property_penthouse_living_1796124907749.jpg',
  modernDevelopment: '/src/assets/images/property_modern_development_1796124907557.jpg',
  investmentCondo: '/src/assets/images/property_investment_condo_1796124908461.jpg',
  interiorSuite: '/src/assets/images/property_interior_suite_1796124908421.jpg',
  brokerPortrait: 'https://i.postimg.cc/TwNmQVLF/Retrato-corporativo-em-azul-marinho.png',
  claraAvatar: '/src/assets/images/assistant_clara_avatar_1796125087967.jpg',
  logoTransparent: '/src/assets/images/logo_edicarlos_transparent.png',
} as const;

export const DEFAULT_SECTIONS_ORDER: HomeSectionKey[] = [
  'hero',
  'search',
  'featured',
  'launches',
  'investments',
  'broker',
  'differentials',
  'regions',
  'gallery',
  'testimonials',
  'cta',
  'contact',
];

export const DEFAULT_SECTIONS_VISIBLE: Record<HomeSectionKey, boolean> = {
  hero: true,
  search: true,
  featured: true,
  launches: true,
  investments: true,
  broker: true,
  differentials: true,
  regions: true,
  gallery: true,
  testimonials: true,
  cta: true,
  contact: true,
};

export const SECTION_LABELS: Record<HomeSectionKey, string> = {
  hero: 'Banner Principal (Hero)',
  search: 'Busca de Imóveis',
  featured: 'Imóveis em Destaque',
  launches: 'Lançamentos',
  investments: 'Oportunidades de Investimento',
  broker: 'Apresentação Edi Carlos Fragoso',
  differentials: 'Diferenciais de Assessoria',
  regions: 'Regiões de Atuação',
  gallery: 'Galeria Arquitetônica',
  testimonials: 'Depoimentos',
  cta: 'Chamada para Atendimento',
  contact: 'Formulário de Interesse',
};

// Strictly uses confirmed public identity from @edicarlos.corretor
// Unconfirmed fields (emailPublic, addressPublic) remain blank until configured by the admin
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brokerName: 'Edi Carlos Fragoso',
  username: '@edicarlos.corretor',
  creci: 'CRECI-SC 69137-F',
  bio: 'Imóveis em Caçador e região · Compra, venda e investimento com atendimento local e segurança documental.',
  headline: 'Arquitetura, localização e patrimônio em Caçador e região.',
  subheadline:
    'Assessoria imobiliária conduzida por Edi Carlos Fragoso — atendimento estratégico para compra, venda e investimento em Santa Catarina.',
  aboutTitle: 'Assessoria imobiliária pautada por critério técnico e visão de valorização.',
  aboutText:
    'Com atuação dedicada em Caçador e municípios da região Meio-Oeste catarinense, Edi Carlos Fragoso conduz cada negociação de compra, venda ou alocação patrimonial com análise de liquidez, verificação documental rigorosa e atendimento direto do primeiro contato à escritura.',
  logoUrl: ASSET_IMAGES.logoTransparent,
  heroImageUrl: ASSET_IMAGES.heroResidence,
  brokerPhotoUrl: ASSET_IMAGES.brokerPortrait,
  whatsappNumber: '5549998377701',
  whatsappDisplay: '(49) 99837-7701',
  instagramUrl: 'https://www.instagram.com/edicarlos.corretor/',
  facebookUrl: '',
  youtubeUrl: '',
  emailPublic: '',
  addressPublic: '',
  regionLabel: 'Caçador e região · Santa Catarina',
  primaryColor: '#14171C',
  accentColor: '#8C6D46',
  assistantName: 'Clara',
  assistantRole: 'Concierge Imobiliária',
  assistantAvatarUrl: ASSET_IMAGES.claraAvatar,
  assistantGreeting:
    'Olá, sou a Clara, concierge da equipe de Edi Carlos Fragoso. Como posso ajudar você a encontrar ou investir em imóveis em Caçador e região?',
  seoTitle: 'Edi Carlos Fragoso — Imóveis em Caçador e Região | CRECI-SC 69137-F',
  seoDescription:
    'Compra, venda e investimento em imóveis em Caçador e região com Edi Carlos Fragoso (CRECI-SC 69137-F). Atendimento direto pelo WhatsApp (49) 99837-7701.',
  sectionsOrder: DEFAULT_SECTIONS_ORDER,
  sectionsVisible: DEFAULT_SECTIONS_VISIBLE,
};

export const DEFAULT_REGIONS: RegionItem[] = [
  {
    id: 'cacador-centro',
    name: 'Centro & Eixo Nobre',
    city: 'Caçador',
    tagline: 'Liquidez imediata, serviços e residenciais de alto padrão',
    description:
      'Região consolidada com forte demanda para moradia executiva, apartamentos amplos, salas comerciais e ativos de renda recorrente.',
    highlights: ['Valorização consistente', 'Proximidade a serviços e escolas', 'Alta liquidez de revenda'],
    order: 1,
    active: true,
  },
  {
    id: 'cacador-berger-gioppo',
    name: 'Berger, Gioppo & Santa Catarina',
    city: 'Caçador',
    tagline: 'Bairros residenciais em expansão e condomínios contemporâneos',
    description:
      'Áreas preferidas por famílias que buscam tranquilidade, ruas arborizadas, terrenos amplos e projetos arquitetônicos modernos.',
    highlights: ['Casas de alto padrão', 'Lotes residenciais amplos', 'Fácil acesso viário'],
    order: 2,
    active: true,
  },
  {
    id: 'meio-oeste-sc',
    name: 'Meio-Oeste Catarinense',
    city: 'Caçador e Região',
    tagline: 'Oportunidades regionais em expansão econômica e agroindustrial',
    description:
      'Atendimento consultivo para investidores e compradores em Caçador, Videira, Fraiburgo, Rio das Antas e áreas estratégicas da região.',
    highlights: ['Áreas comerciais e logísticas', 'Chácaras e refúgios', 'Lançamentos selecionados'],
    order: 3,
    active: true,
  },
];

export const ADVISORY_DIFFERENTIALS = [
  {
    index: '01.',
    title: 'Seleção com Critério de Liquidez',
    description:
      'Cada imóvel avaliado considera localização micro-regional, padrão construtivo, potencial de valorização e facilidade de revenda futura.',
  },
  {
    index: '02.',
    title: 'Segurança Jurídica e Documental',
    description:
      'Conferência completa de matrícula, certidões negativas, regularização averbada e estruturação contratual transparente antes da assinatura.',
  },
  {
    index: '03.',
    title: 'Estratégia para Compra, Venda e Investimento',
    description:
      'Orientação objetiva para quem busca o lar definitivo, permuta inteligente, imóveis na planta ou geração de patrimônio imobiliário.',
  },
  {
    index: '04.',
    title: 'Atendimento Direto com o Corretor',
    description:
      'Acompanhamento pessoal de Edi Carlos Fragoso (CRECI-SC 69137-F) nas visitas, negociações e encaminhamento de financiamento.',
  },
];

export const ARCHITECTURAL_GALLERY = [
  {
    src: ASSET_IMAGES.heroResidence,
    title: 'Residências Contemporâneas',
    caption: 'Arquitetura integrada à paisagem do Planalto Serrano',
  },
  {
    src: ASSET_IMAGES.penthouseLiving,
    title: 'Ambientes de Convivência',
    caption: 'Luz natural, pedra travertino e marcenaria sob medida',
  },
  {
    src: ASSET_IMAGES.modernDevelopment,
    title: 'Empreendimentos Verticais',
    caption: 'Projetos selecionados com varandas amplas e fachada autoral',
  },
  {
    src: ASSET_IMAGES.investmentCondo,
    title: 'Condomínios & Loteamentos',
    caption: 'Infraestrutura planejada para moradia e valorização patrimonial',
  },
  {
    src: ASSET_IMAGES.interiorSuite,
    title: 'Acabamentos & Suítes',
    caption: 'Detalhes construtivos que preservam valor ao longo do tempo',
  },
];

export function formatWhatsAppUrl(phoneDigits: string, message: string): string {
  const clean = (phoneDigits || '5549998377701').replace(/\D/g, '');
  const withCountry = clean.startsWith('55') ? clean : `55${clean}`;
  return `https://wa.me/${withCountry}?text=${encodeURIComponent(message)}`;
}

export function formatCurrencyBRL(value?: number): string {
  if (typeof value !== 'number' || Number.isNaN(value) || value <= 0) {
    return 'Sob consulta';
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

export function slugifyText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}
