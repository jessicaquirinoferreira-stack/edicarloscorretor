import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Copy, MapPin, Play, Share2, X } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { ArchitecturalButton, SafeImage } from '../components/MotionPrimitives';
import { WhatsAppOfficialIcon } from '../components/OfficialIcons';
import { PropertyCard } from '../components/PropertyCard';
import { useSite } from '../context/SiteContext';
import { formatCurrencyBRL, formatWhatsAppUrl } from '../data/defaults';
import { updatePageSeo } from '../lib/seo';

export function PropertyDetailPage({ slug }: { slug: string }) {
  const { settings, properties, loading, navigate } = useSite();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const property = useMemo(
    () => properties.find((p) => p.slug === slug),
    [properties, slug],
  );

  const allImages = useMemo(() => {
    if (!property) return [];
    const list = [property.coverImage, ...(property.gallery || [])].filter(Boolean) as string[];
    return Array.from(new Set(list));
  }, [property]);

  const related = useMemo(() => {
    if (!property) return [];
    return properties
      .filter((p) => p.id !== property.id && (p.type === property.type || p.city === property.city))
      .slice(0, 3);
  }, [properties, property]);

  useEffect(() => {
    if (!property) return;
    const priceText = property.priceFormatted || formatCurrencyBRL(property.price);
    updatePageSeo({
      title: property.seoTitle || `${property.title} — ${property.city} | ${settings.brokerName}`,
      description:
        property.seoDescription ||
        `${property.type} em ${property.neighborhood ? `${property.neighborhood}, ` : ''}${property.city} (${priceText}). Atendimento com ${settings.brokerName} (${settings.creci}).`,
      ogImage: property.coverImage || settings.heroImageUrl,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'RealEstateListing',
        name: property.title,
        description: property.description || property.subtitle,
        url: window.location.href,
        image: property.coverImage,
        offers: {
          '@type': 'Offer',
          price: property.price || 0,
          priceCurrency: 'BRL',
        },
      },
    });
  }, [property, settings]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F7F6F3]">
        <Header />
        <main className="flex-1 pt-32 max-w-[1380px] w-full mx-auto px-5 sm:px-8">
          <div className="h-[520px] rounded-3xl bg-white animate-pulse" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F7F6F3]">
        <Header />
        <main className="flex-1 pt-36 pb-24 max-w-2xl mx-auto px-6 text-center space-y-5">
          <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
            Imóvel não localizado
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#14171C]">
            Este imóvel não está mais disponível ou o endereço foi alterado
          </h1>
          <div className="pt-2 flex justify-center gap-3">
            <ArchitecturalButton variant="primary" onClick={() => navigate('/imoveis')}>
              <span>Voltar à Vitrine</span>
            </ArchitecturalButton>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const priceDisplay = property.priceFormatted || formatCurrencyBRL(property.price);
  const locationText = [property.neighborhood, property.city, property.region].filter(Boolean).join(', ');
  const whatsappUrl = formatWhatsAppUrl(
    settings.whatsappNumber,
    `Olá ${settings.brokerName}, gostaria de mais informações sobre o imóvel "${property.title}" (${locationText}) — ${window.location.href}`,
  );

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  const specs = [
    { label: 'Área Total', value: property.areaTotal ? `${property.areaTotal} m²` : null },
    { label: 'Área Construída', value: property.areaBuilt ? `${property.areaBuilt} m²` : null },
    { label: 'Quartos', value: property.bedrooms ? String(property.bedrooms) : null },
    { label: 'Suítes', value: property.suites ? String(property.suites) : null },
    { label: 'Banheiros', value: property.bathrooms ? String(property.bathrooms) : null },
    { label: 'Vagas', value: property.parkingSpaces ? String(property.parkingSpaces) : null },
    { label: 'Entrega', value: property.deliveryDate || null },
    { label: 'Rentabilidade', value: property.yieldEstimate || null },
  ].filter((s) => s.value);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F3]">
      <Header />

      <main className="flex-1 pt-28 sm:pt-32 pb-24 max-w-[1380px] w-full mx-auto px-5 sm:px-8 space-y-12">
        {/* Breadcrumb & Share Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/imoveis')}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#4B5563] hover:text-[#14171C] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar aos imóveis</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 rounded-full bg-white border border-black/12 px-4 py-2 text-xs font-medium text-[#14171C] hover:bg-[#EAE6DF] transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Link copiado' : 'Copiar link'}</span>
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${property.title} — ${window.location.href}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white border border-black/12 px-4 py-2 text-xs font-medium text-[#14171C] hover:bg-[#EAE6DF] transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Compartilhar</span>
            </a>
          </div>
        </div>

        {/* Title & Price Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-3">
            <p className="text-xs text-[#8C6D46] font-medium flex flex-wrap items-center gap-2">
              <span>{property.type}</span>
              <span aria-hidden="true">·</span>
              <span>{property.purpose}</span>
              <span aria-hidden="true">·</span>
              <span>{property.status}</span>
              {property.code && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{property.code}</span>
                </>
              )}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#14171C] tracking-tight [text-wrap:balance]">
              {property.title}
            </h1>
            <p className="text-sm sm:text-base text-[#4B5563] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#8C6D46] shrink-0" />
              <span>{locationText}</span>
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-right space-y-2">
            <p className="text-xs uppercase tracking-[0.18em] text-[#6B7280]">Valor</p>
            <p className="font-mono text-3xl sm:text-4xl font-semibold text-[#14171C] tabular-nums">
              {priceDisplay}
            </p>
          </div>
        </div>

        {/* Cover & Gallery Grid */}
        {allImages.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <button
              type="button"
              onClick={() => setLightboxIdx(0)}
              className={`${
                allImages.length > 1 ? 'lg:col-span-8' : 'lg:col-span-12'
              } aspect-[16/10] rounded-3xl overflow-hidden bg-[#EAE6DF] cursor-pointer group`}
            >
              <SafeImage
                src={allImages[0]}
                alt={property.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </button>
            {allImages.length > 1 && (
              <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-4">
                {allImages.slice(1, 3).map((img, i) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setLightboxIdx(i + 1)}
                    className="relative aspect-[16/10] lg:aspect-auto lg:h-full rounded-3xl overflow-hidden bg-[#EAE6DF] cursor-pointer group"
                  >
                    <SafeImage
                      src={img}
                      alt={`${property.title} — foto ${i + 2}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    {i === 1 && allImages.length > 3 && (
                      <span className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-sm font-medium">
                        +{allImages.length - 3} fotos na galeria
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Main Content + Sticky Inquiry Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-10">
            {/* Specs Strip */}
            {specs.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white rounded-3xl border border-black/8 p-6">
                {specs.map((spec) => (
                  <div key={spec.label} className="space-y-1">
                    <p className="text-xs text-[#6B7280]">{spec.label}</p>
                    <p className="font-mono text-lg font-medium text-[#14171C] tabular-nums">
                      {spec.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Description */}
            <div className="space-y-4">
              <h2 className="font-display text-3xl font-semibold text-[#14171C]">
                Sobre o Imóvel
              </h2>
              {property.subtitle && (
                <p className="text-lg font-medium text-[#374151] leading-relaxed">
                  {property.subtitle}
                </p>
              )}
              <div className="text-base text-[#4B5563] leading-relaxed whitespace-pre-line">
                {property.description ||
                  'Entre em contato com Edi Carlos Fragoso para receber o memorial descritivo completo e agendar uma visita privativa.'}
              </div>
            </div>

            {/* Differentials / Features */}
            {property.features && property.features.length > 0 && (
              <div className="space-y-4 pt-6 border-t border-black/10">
                <h2 className="font-display text-3xl font-semibold text-[#14171C]">
                  Diferenciais
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {property.features.map((feat) => (
                    <div
                      key={feat}
                      className="flex items-center gap-2.5 bg-white rounded-2xl border border-black/6 px-4 py-3 text-sm text-[#14171C]"
                    >
                      <Check className="w-4 h-4 text-[#8C6D46] shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Floor Plans */}
            {property.floorPlans && property.floorPlans.length > 0 && (
              <div className="space-y-4 pt-6 border-t border-black/10">
                <h2 className="font-display text-3xl font-semibold text-[#14171C]">
                  Plantas & Implantação
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {property.floorPlans.map((planUrl, idx) => (
                    <a
                      key={planUrl}
                      href={planUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-3xl overflow-hidden border border-black/10 bg-white p-3 hover:border-[#8C6D46] transition-colors"
                    >
                      <SafeImage
                        src={planUrl}
                        alt={`Planta ${idx + 1} — ${property.title}`}
                        className="w-full aspect-[4/3] object-contain rounded-2xl"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Video */}
            {property.videoUrl && (
              <div className="space-y-4 pt-6 border-t border-black/10">
                <h2 className="font-display text-3xl font-semibold text-[#14171C] flex items-center gap-2">
                  <Play className="w-5 h-5 text-[#8C6D46]" />
                  <span>Vídeo de Apresentação</span>
                </h2>
                <div className="aspect-video rounded-3xl overflow-hidden bg-black">
                  {property.videoUrl.includes('youtube.com') || property.videoUrl.includes('youtu.be') ? (
                    <iframe
                      src={property.videoUrl.replace('watch?v=', 'embed/')}
                      title={property.title}
                      className="w-full h-full"
                      allowFullScreen
                    />
                  ) : (
                    <video src={property.videoUrl} controls className="w-full h-full object-cover" />
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Contiguous Inquiry Module */}
          <aside className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
            <div className="bg-white rounded-3xl border border-black/10 p-6 sm:p-8 shadow-[0_20px_50px_rgba(20,23,28,0.06)] space-y-6">
              <div className="space-y-1.5 border-b border-black/8 pb-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
                  Atendimento Direto
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#14171C]">
                  Agende uma apresentação deste imóvel
                </h3>
                <p className="text-xs text-[#6B7280]">
                  {settings.brokerName} · {settings.creci}
                </p>
              </div>

              <ArchitecturalButton
                variant="accent"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <WhatsAppOfficialIcon className="w-4 h-4" />
                <span>Falar no WhatsApp Agora</span>
              </ArchitecturalButton>

              <LeadCaptureForm
                source={`Imóvel: ${property.title}`}
                propertyId={property.id}
                propertyTitle={property.title}
                compact
              />
            </div>
          </aside>
        </div>

        {/* Related Properties */}
        {related.length > 0 && (
          <section className="pt-12 border-t border-black/10 space-y-8">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#14171C]">
              Imóveis Relacionados
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {related.map((p, idx) => (
                <PropertyCard key={p.id} property={p} index={idx} />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Lightbox Modal */}
      {lightboxIdx !== null && allImages[lightboxIdx] && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Fechar galeria"
            onClick={() => setLightboxIdx(null)}
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          {allImages.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Anterior"
                onClick={() =>
                  setLightboxIdx((lightboxIdx - 1 + allImages.length) % allImages.length)
                }
                className="absolute left-4 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Próxima"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % allImages.length)}
                className="absolute right-4 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
          <img
            src={allImages[lightboxIdx]}
            alt={property.title}
            className="max-h-[86vh] max-w-[92vw] object-contain rounded-2xl"
          />
        </div>
      )}

      <Footer />
    </div>
  );
}
