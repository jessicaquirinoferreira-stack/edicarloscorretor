import React, { useEffect, useMemo, useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { Footer } from '../components/Footer';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { ArchitecturalButton, EditorialReveal, SafeImage, SplitHeadline } from '../components/MotionPrimitives';
import { WhatsAppOfficialIcon } from '../components/OfficialIcons';
import { useSite } from '../context/SiteContext';
import { formatCurrencyBRL, formatWhatsAppUrl } from '../data/defaults';
import { updatePageSeo } from '../lib/seo';
import type { LandingTemplateId } from '../types/realEstate';

const TEMPLATE_STYLES: Record<
  LandingTemplateId,
  { bg: string; heroBg: string; accentText: string; surface: string; dark: boolean; badgeLabel: string }
> = {
  luxo: {
    bg: 'bg-[#0C0D0F] text-white',
    heroBg: 'bg-[#0C0D0F]',
    accentText: 'text-[#D7BE96]',
    surface: 'bg-white/5 border-white/12',
    dark: true,
    badgeLabel: 'Coleção Exclusiva',
  },
  moderno: {
    bg: 'bg-[#F7F6F3] text-[#14171C]',
    heroBg: 'bg-[#14171C]',
    accentText: 'text-[#8C6D46]',
    surface: 'bg-white border-black/10',
    dark: false,
    badgeLabel: 'Arquitetura Contemporânea',
  },
  lancamento: {
    bg: 'bg-[#101318] text-white',
    heroBg: 'bg-[#101318]',
    accentText: 'text-[#E0B973]',
    surface: 'bg-white/6 border-white/12',
    dark: true,
    badgeLabel: 'Lançamento Imobiliário',
  },
  familiar: {
    bg: 'bg-[#F8F7F4] text-[#14171C]',
    heroBg: 'bg-[#1B2128]',
    accentText: 'text-[#8C6D46]',
    surface: 'bg-white border-black/10',
    dark: false,
    badgeLabel: 'Residencial Familiar',
  },
  investimento: {
    bg: 'bg-[#0D1311] text-white',
    heroBg: 'bg-[#0D1311]',
    accentText: 'text-[#A7C9A8]',
    surface: 'bg-white/6 border-white/12',
    dark: true,
    badgeLabel: 'Tese de Investimento',
  },
  comercial: {
    bg: 'bg-[#F4F5F6] text-[#14171C]',
    heroBg: 'bg-[#12161D]',
    accentText: 'text-[#8C6D46]',
    surface: 'bg-white border-black/10',
    dark: false,
    badgeLabel: 'Ponto Estratégico Comercial',
  },
};

export function LandingPageView({ slug }: { slug: string }) {
  const { settings, landingPages, properties, loading, navigate } = useSite();
  const [copied, setCopied] = useState(false);

  const lp = useMemo(
    () => landingPages.find((item) => item.slug === slug),
    [landingPages, slug],
  );
  const property = useMemo(
    () => (lp ? properties.find((p) => p.id === lp.propertyId) : undefined),
    [lp, properties],
  );

  useEffect(() => {
    if (!lp) return;
    updatePageSeo({
      title: lp.ogTitle || `${lp.headline} | ${settings.brokerName}`,
      description: lp.ogDescription || lp.subheadline || settings.seoDescription,
      ogImage: lp.ogImage || lp.coverImage || property?.coverImage,
    });
  }, [lp, property, settings]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0C0D0F] flex items-center justify-center text-white">
        <div className="w-8 h-8 rounded-full border-2 border-white/25 border-t-white animate-spin" />
      </div>
    );
  }

  if (!lp) {
    return (
      <div className="min-h-screen bg-[#F7F6F3] flex flex-col items-center justify-center p-6 text-center space-y-5">
        <h1 className="font-display text-4xl font-semibold text-[#14171C]">
          Página de apresentação não encontrada
        </h1>
        <ArchitecturalButton variant="primary" onClick={() => navigate('/')}>
          <span>Ir para o Site Principal</span>
        </ArchitecturalButton>
      </div>
    );
  }

  const theme = TEMPLATE_STYLES[lp.template] || TEMPLATE_STYLES.luxo;
  const heroImage = lp.coverImage || property?.coverImage || settings.heroImageUrl;
  const waMessage =
    lp.whatsappMessage ||
    `Olá ${settings.brokerName}, vi a apresentação "${lp.headline}" e gostaria de mais detalhes.`;
  const whatsappUrl = formatWhatsAppUrl(settings.whatsappNumber, waMessage);
  const gallery = lp.gallery?.length ? lp.gallery : property?.gallery || [];

  return (
    <div className={`min-h-screen flex flex-col ${theme.bg}`}>
      {/* Minimalist Landing Header */}
      <header className="fixed top-0 inset-x-0 z-40 bg-black/45 backdrop-blur-md border-b border-white/10 text-white">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2.5 font-display text-xl font-semibold whitespace-nowrap cursor-pointer"
          >
            {settings.logoUrl && (
              <img
                src={settings.logoUrl}
                alt=""
                referrerPolicy="no-referrer"
                className="h-7 w-auto object-contain shrink-0"
              />
            )}
            <span>{settings.brokerName}</span>
          </button>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(window.location.href);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-medium cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#25D366]" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado' : 'Compartilhar'}</span>
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white text-[#14171C] px-4 py-2 text-xs font-medium"
            >
              <WhatsAppOfficialIcon className="w-3.5 h-3.5 text-[#16A34A]" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className={`relative min-h-[82vh] flex items-end text-white ${theme.heroBg} overflow-hidden`}>
          <div className="absolute inset-0">
            <SafeImage src={heroImage} alt={lp.headline} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/35" />
          </div>
          <div className="relative z-10 max-w-[1380px] mx-auto w-full px-5 sm:px-8 pt-32 pb-16 sm:pb-24 space-y-6">
            <p className={`text-xs uppercase tracking-[0.22em] font-medium ${theme.accentText}`}>
              {theme.badgeLabel} · {property ? `${property.city} · ${property.priceFormatted || formatCurrencyBRL(property.price)}` : settings.regionLabel}
            </p>
            <SplitHeadline
              text={lp.headline}
              as="h1"
              className="font-display text-4xl sm:text-6xl font-semibold max-w-4xl leading-[1.05]"
            />
            {lp.subheadline && (
              <p className="text-base sm:text-lg text-white/80 max-w-2xl leading-relaxed">
                {lp.subheadline}
              </p>
            )}
            <div className="flex flex-wrap gap-3.5 pt-2">
              <ArchitecturalButton variant="accent" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <WhatsAppOfficialIcon className="w-4 h-4" />
                <span>{lp.heroCtaText || 'Falar no WhatsApp'}</span>
              </ArchitecturalButton>
              {property && (
                <ArchitecturalButton
                  variant="ghost-light"
                  onClick={() => navigate(`/imovel/${property.slug}`)}
                >
                  <span>Ficha Técnica Completa</span>
                </ArchitecturalButton>
              )}
            </div>
          </div>
        </section>

        {/* Story & Highlights */}
        <section className="max-w-[1380px] mx-auto px-5 sm:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <EditorialReveal className="lg:col-span-7 space-y-5">
            <h2 className="font-display text-3xl sm:text-5xl font-semibold [text-wrap:balance]">
              {lp.storySectionTitle || 'Destaques do Empreendimento'}
            </h2>
            <p className={`text-base leading-relaxed whitespace-pre-line ${theme.dark ? 'text-white/75' : 'text-[#4B5563]'}`}>
              {lp.storySectionBody || property?.description}
            </p>

            {lp.highlights && lp.highlights.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
                {lp.highlights.map((h) => (
                  <div key={h} className={`rounded-2xl border p-4 flex items-center gap-3 text-sm ${theme.surface}`}>
                    <Check className="w-4 h-4 text-[#8C6D46] shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            )}
          </EditorialReveal>

          <EditorialReveal delay={0.1} className={`lg:col-span-5 rounded-3xl border p-6 sm:p-8 ${theme.surface}`}>
            <h3 className="font-display text-2xl font-semibold mb-2">
              Receba o Dossiê Completo
            </h3>
            <p className={`text-xs mb-6 ${theme.dark ? 'text-white/65' : 'text-[#6B7280]'}`}>
              Atendimento exclusivo de {settings.brokerName} ({settings.creci}).
            </p>
            <LeadCaptureForm
              source={`Landing Page: ${lp.slug}`}
              propertyId={property?.id || lp.propertyId}
              propertyTitle={property?.title || lp.headline}
              compact
              dark={theme.dark}
            />
          </EditorialReveal>
        </section>

        {/* Gallery */}
        {gallery.length > 0 && (
          <section className="max-w-[1380px] mx-auto px-5 sm:px-8 pb-24">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {gallery.map((imgUrl, idx) => (
                <div key={`${imgUrl}-${idx}`} className="aspect-[4/3] rounded-3xl overflow-hidden">
                  <SafeImage src={imgUrl} alt={`${lp.headline} — imagem ${idx + 1}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
