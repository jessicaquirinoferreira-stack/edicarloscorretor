import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Compass, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import {
  AnimatedMetric,
  ArchitecturalButton,
  CINEMATIC_EASE,
  EditorialReveal,
  ParallaxMedia,
  SafeImage,
  SplitHeadline,
} from '../components/MotionPrimitives';
import { InstagramOfficialIcon, WhatsAppOfficialIcon } from '../components/OfficialIcons';
import { PropertyCard } from '../components/PropertyCard';
import {
  INITIAL_FILTER_STATE,
  PropertySearchBar,
  type PropertyFilterState,
} from '../components/PropertySearchBar';
import { useSite } from '../context/SiteContext';
import {
  ADVISORY_DIFFERENTIALS,
  ARCHITECTURAL_GALLERY,
  formatWhatsAppUrl,
} from '../data/defaults';
import { updatePageSeo } from '../lib/seo';
import type { HomeSectionKey } from '../types/realEstate';

export function HomePage() {
  const { settings, properties, testimonials, regions, navigate } = useSite();
  const [filters, setFilters] = useState<PropertyFilterState>(INITIAL_FILTER_STATE);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);

  useEffect(() => {
    updatePageSeo({
      title: settings.seoTitle,
      description: settings.seoDescription,
      ogImage: settings.heroImageUrl,
    });
  }, [settings.seoTitle, settings.seoDescription, settings.heroImageUrl]);

  const cities = useMemo(
    () => Array.from(new Set(properties.map((p) => p.city).filter(Boolean))).sort(),
    [properties],
  );
  const neighborhoods = useMemo(
    () => Array.from(new Set(properties.map((p) => p.neighborhood || '').filter(Boolean))).sort(),
    [properties],
  );

  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      if (filters.searchText) {
        const hay = `${p.title} ${p.subtitle || ''} ${p.city} ${p.neighborhood || ''} ${p.code || ''}`.toLowerCase();
        if (!hay.includes(filters.searchText.toLowerCase())) return false;
      }
      if (filters.city && p.city !== filters.city) return false;
      if (filters.neighborhood && p.neighborhood !== filters.neighborhood) return false;
      if (filters.type && p.type !== filters.type) return false;
      if (filters.statusGroup === 'disponiveis' && p.status !== 'Disponível') return false;
      if (filters.statusGroup === 'lancamentos' && p.status !== 'Lançamento' && p.purpose !== 'Lançamento') return false;
      if (filters.statusGroup === 'investimento' && p.purpose !== 'Investimento' && p.status !== 'Oportunidade') return false;
      if (filters.minBedrooms > 0 && (p.bedrooms || 0) < filters.minBedrooms) return false;
      if (filters.minSuites > 0 && (p.suites || 0) < filters.minSuites) return false;
      if (filters.priceRange) {
        const price = p.price || 0;
        if (filters.priceRange === 'ate-500k' && price > 500_000) return false;
        if (filters.priceRange === '500k-1m' && (price < 500_000 || price > 1_000_000)) return false;
        if (filters.priceRange === '1m-2m' && (price < 1_000_000 || price > 2_000_000)) return false;
        if (filters.priceRange === 'acima-2m' && price < 2_000_000) return false;
      }
      return true;
    });
  }, [properties, filters]);

  const featuredProperties = useMemo(() => {
    const marked = filteredProperties.filter((p) => p.featured);
    return (marked.length > 0 ? marked : filteredProperties).slice(0, 6);
  }, [filteredProperties]);

  const launchProperties = useMemo(
    () => properties.filter((p) => p.status === 'Lançamento' || p.purpose === 'Lançamento').slice(0, 3),
    [properties],
  );

  const investmentProperties = useMemo(
    () => properties.filter((p) => p.purpose === 'Investimento' || p.status === 'Oportunidade').slice(0, 3),
    [properties],
  );

  const whatsappDirect = formatWhatsAppUrl(
    settings.whatsappNumber,
    `Olá ${settings.brokerName}, gostaria de atendimento sobre imóveis em Caçador e região.`,
  );

  const renderSection = (key: HomeSectionKey) => {
    if (settings.sectionsVisible[key] === false) return null;

    switch (key) {
      case 'hero':
        return (
          <section key="hero" className="relative min-h-[88vh] lg:min-h-[92vh] flex items-end bg-[#0C0D0F] text-white overflow-hidden">
            <div className="absolute inset-0">
              <ParallaxMedia
                src={settings.heroImageUrl}
                alt={`${settings.brokerName} — Imóveis em Caçador e região`}
                className="w-full h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0C0D0F] via-[#0C0D0F]/55 to-black/40" />
            </div>

            <div className="relative z-10 max-w-[1380px] mx-auto w-full px-5 sm:px-8 pt-32 pb-16 sm:pb-24">
              <div className="max-w-3xl space-y-6">
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: CINEMATIC_EASE }}
                  className="text-xs sm:text-sm uppercase tracking-[0.22em] text-[#D7BE96] font-medium"
                >
                  {settings.brokerName} · {settings.creci} · {settings.regionLabel}
                </motion.p>

                <SplitHeadline
                  text={settings.headline}
                  as="h1"
                  className="font-display text-4xl sm:text-6xl lg:text-[64px] font-semibold leading-[1.04] tracking-tight text-white"
                />

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.25, ease: CINEMATIC_EASE }}
                  className="text-base sm:text-lg text-white/82 max-w-2xl leading-relaxed"
                >
                  {settings.subheadline}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.35, ease: CINEMATIC_EASE }}
                  className="flex flex-wrap items-center gap-3.5 pt-2"
                >
                  <ArchitecturalButton variant="accent" onClick={() => navigate('/imoveis')}>
                    <span>Ver Imóveis</span>
                    <ArrowRight className="w-4 h-4" />
                  </ArchitecturalButton>
                  <ArchitecturalButton
                    variant="ghost-light"
                    href={whatsappDirect}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsAppOfficialIcon className="w-4 h-4 text-[#25D366]" />
                    <span>Falar no WhatsApp</span>
                  </ArchitecturalButton>
                </motion.div>
              </div>
            </div>
          </section>
        );

      case 'search':
        return (
          <section key="search" className="relative z-20 max-w-[1380px] mx-auto px-5 sm:px-8 -mt-10 sm:-mt-12 pb-10">
            <EditorialReveal y={20}>
              <PropertySearchBar
                filters={filters}
                onChange={setFilters}
                cities={cities}
                neighborhoods={neighborhoods}
                compact
                onSubmitSearch={() => {
                  const el = document.getElementById('vitrine-destaques');
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  else navigate('/imoveis');
                }}
              />
            </EditorialReveal>
          </section>
        );

      case 'featured':
        return (
          <section key="featured" id="vitrine-destaques" className="max-w-[1380px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <EditorialReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="space-y-3 max-w-2xl">
                <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
                  Acervo Imobiliário
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#14171C] tracking-tight [text-wrap:balance]">
                  Imóveis selecionados em Caçador e região
                </h2>
              </div>
              <ArchitecturalButton variant="secondary" onClick={() => navigate('/imoveis')}>
                <span>Explorar Catálogo Completo</span>
                <ArrowUpRight className="w-4 h-4" />
              </ArchitecturalButton>
            </EditorialReveal>

            {featuredProperties.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {featuredProperties.map((prop, idx) => (
                  <PropertyCard key={prop.id} property={prop} index={idx} />
                ))}
              </div>
            ) : (
              <EditorialReveal className="bg-white rounded-3xl border border-black/8 p-8 sm:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
                    Portfólio em Atualização
                  </p>
                  <h3 className="font-display text-3xl sm:text-4xl font-semibold text-[#14171C] [text-wrap:balance]">
                    Atendimento sob medida e oportunidades exclusivas fora de vitrine
                  </h3>
                  <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed max-w-xl">
                    Os novos imóveis da carteira estão sendo catalogados no sistema oficial. Caso deseje buscar casas, apartamentos, terrenos ou áreas para investimento em Caçador e região hoje, fale diretamente com {settings.brokerName}.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <ArchitecturalButton
                      variant="primary"
                      href={whatsappDirect}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <WhatsAppOfficialIcon className="w-4 h-4 text-[#25D366]" />
                      <span>Solicitar Opções no WhatsApp</span>
                    </ArchitecturalButton>
                    <ArchitecturalButton
                      variant="secondary"
                      onClick={() => navigate('/#contato')}
                    >
                      <span>Enviar Perfil de Busca</span>
                    </ArchitecturalButton>
                  </div>
                </div>
                <div className="lg:col-span-5 aspect-[4/3] rounded-2xl overflow-hidden">
                  <SafeImage
                    src={ARCHITECTURAL_GALLERY[1].src}
                    alt="Imóveis e arquitetura em Caçador e região"
                    className="w-full h-full object-cover"
                  />
                </div>
              </EditorialReveal>
            )}
          </section>
        );

      case 'launches':
        return (
          <section key="launches" className="bg-[#EFECE6]/60 border-y border-black/6 py-16 sm:py-24">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
              <EditorialReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div className="space-y-3 max-w-2xl">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
                    Novos Empreendimentos
                  </p>
                  <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#14171C] tracking-tight">
                    Lançamentos e projetos na planta
                  </h2>
                </div>
                <ArchitecturalButton variant="secondary" onClick={() => navigate('/lancamentos')}>
                  <span>Ver Lançamentos</span>
                  <ArrowRight className="w-4 h-4" />
                </ArchitecturalButton>
              </EditorialReveal>

              {launchProperties.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {launchProperties.map((prop, idx) => (
                    <PropertyCard key={prop.id} property={prop} index={idx} />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white rounded-3xl border border-black/8 overflow-hidden">
                  <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto">
                    <SafeImage
                      src={ARCHITECTURAL_GALLERY[2].src}
                      alt="Lançamentos residenciais em Caçador e região"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-5">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
                      Antecipação de Tabela
                    </p>
                    <h3 className="font-display text-3xl font-semibold text-[#14171C]">
                      Acesso antecipado a lançamentos e loteamentos na região
                    </h3>
                    <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                      Condições diretas com incorporadoras, análise de potencial de valorização até a entrega das chaves e acompanhamento completo na escolha da melhor unidade ou lote.
                    </p>
                    <div className="pt-2">
                      <ArchitecturalButton
                        variant="primary"
                        href={formatWhatsAppUrl(
                          settings.whatsappNumber,
                          `Olá ${settings.brokerName}, gostaria de receber informações sobre lançamentos em Caçador e região.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <WhatsAppOfficialIcon className="w-4 h-4 text-[#25D366]" />
                        <span>Receber Tabela de Lançamentos</span>
                      </ArchitecturalButton>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        );

      case 'investments':
        return (
          <section key="investments" className="max-w-[1380px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <EditorialReveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
                  Alocação Patrimonial
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#14171C] tracking-tight [text-wrap:balance]">
                  Oportunidades para investimento imobiliário
                </h2>
                <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                  Terrenos estratégicos, imóveis comerciais, unidades de alta liquidez para locação e áreas com projeção de crescimento em Caçador e no Meio-Oeste catarinense.
                </p>
                <div className="grid grid-cols-2 gap-6 pt-3 border-t border-black/10">
                  <div>
                    <p className="font-display text-4xl font-semibold text-[#14171C]">
                      <AnimatedMetric target={3} suffix=" pilares" />
                    </p>
                    <p className="text-xs text-[#6B7280] mt-1">Compra · Venda · Investimento</p>
                  </div>
                  <div>
                    <p className="font-display text-4xl font-semibold text-[#14171C]">
                      <AnimatedMetric target={100} suffix="%" />
                    </p>
                    <p className="text-xs text-[#6B7280] mt-1">Análise documental prévia</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                {investmentProperties.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {investmentProperties.slice(0, 2).map((prop, idx) => (
                      <PropertyCard key={prop.id} property={prop} index={idx} />
                    ))}
                  </div>
                ) : (
                  <div className="relative rounded-3xl overflow-hidden aspect-[16/10] bg-[#14171C]">
                    <SafeImage
                      src={ARCHITECTURAL_GALLERY[3].src}
                      alt="Condomínios e áreas de investimento em Caçador e região"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-[#D7BE96]">
                          Consultoria para Investidores
                        </p>
                        <p className="font-display text-2xl sm:text-3xl font-semibold mt-1">
                          Imóveis com foco em liquidez e valorização
                        </p>
                      </div>
                      <ArchitecturalButton
                        variant="accent"
                        href={formatWhatsAppUrl(
                          settings.whatsappNumber,
                          `Olá ${settings.brokerName}, busco oportunidades de investimento imobiliário em Caçador e região.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span>Consultar Oportunidades</span>
                      </ArchitecturalButton>
                    </div>
                  </div>
                )}
              </div>
            </EditorialReveal>
          </section>
        );

      case 'broker':
        return (
          <section key="broker" id="sobre" className="bg-[#0C0D0F] text-white py-20 sm:py-28 overflow-hidden">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <EditorialReveal className="lg:col-span-5 flex justify-center lg:justify-start">
                <div className="relative w-full max-w-[490px] aspect-[715/800] rounded-3xl overflow-hidden border border-white/10 bg-[#161920] shadow-[0_24px_64px_rgba(0,0,0,0.45)]">
                  <SafeImage
                    src={settings.brokerPhotoUrl}
                    alt={`${settings.brokerName} — Corretor de Imóveis ${settings.creci}`}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0C0D0F]/85 via-[#0C0D0F]/35 to-transparent pointer-events-none" />
                  <div className="absolute bottom-5 left-6 right-6 flex items-center justify-between text-xs text-white/85">
                    <span>{settings.creci}</span>
                    <span>{settings.username}</span>
                  </div>
                </div>
              </EditorialReveal>

              <EditorialReveal delay={0.1} className="lg:col-span-7 flex flex-col justify-center space-y-6">
                <p className="text-xs uppercase tracking-[0.22em] text-[#A68456] font-medium">
                  Corretor Responsável
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold leading-tight text-white [text-wrap:balance]">
                  {settings.aboutTitle}
                </h2>
                <p className="text-base text-white/75 leading-relaxed max-w-2xl">
                  {settings.aboutText}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 py-6 border-y border-white/10 text-sm">
                  <div>
                    <p className="text-xs text-white/50">Profissional</p>
                    <p className="font-medium text-white mt-1">{settings.brokerName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-white/50">Registro</p>
                    <p className="font-mono text-white mt-1">{settings.creci}</p>
                  </div>
                  <div>
                    <p className="text-xs text-white/50">Região de Atuação</p>
                    <p className="font-medium text-white mt-1">{settings.regionLabel}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3.5">
                  <ArchitecturalButton
                    variant="accent"
                    href={whatsappDirect}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsAppOfficialIcon className="w-4 h-4" />
                    <span>Conversar com {settings.brokerName}</span>
                  </ArchitecturalButton>
                  <ArchitecturalButton
                    variant="ghost-light"
                    href={settings.instagramUrl || 'https://www.instagram.com/edicarlos.corretor/'}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <InstagramOfficialIcon className="w-4 h-4" />
                    <span>Acompanhar {settings.username}</span>
                  </ArchitecturalButton>
                </div>
              </EditorialReveal>
            </div>
          </section>
        );

      case 'differentials':
        return (
          <section key="differentials" className="max-w-[1380px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <EditorialReveal className="max-w-2xl space-y-3 mb-12">
              <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
                Método de Trabalho
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#14171C] tracking-tight [text-wrap:balance]">
                Critério técnico e transparência em cada etapa
              </h2>
            </EditorialReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {ADVISORY_DIFFERENTIALS.map((item, idx) => (
                <EditorialReveal
                  key={item.index}
                  delay={idx * 0.06}
                  className="bg-white rounded-3xl border border-black/8 p-8 flex flex-col justify-between gap-4 hover:border-[#8C6D46]/40 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-medium text-[#8C6D46]">
                      {item.index}
                    </span>
                    <ShieldCheck className="w-5 h-5 text-[#8C6D46]/70" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-[#14171C]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm sm:text-base text-[#4B5563] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </EditorialReveal>
              ))}
            </div>
          </section>
        );

      case 'regions':
        return (
          <section key="regions" className="bg-white border-y border-black/6 py-16 sm:py-24">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
              <EditorialReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div className="space-y-3 max-w-2xl">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
                    Presença Local
                  </p>
                  <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#14171C] tracking-tight">
                    Caçador e região em perspectiva
                  </h2>
                </div>
                <p className="text-sm text-[#4B5563] max-w-md">
                  Conhecimento profundo de bairros, zoneamento e dinâmica de valorização no Meio-Oeste catarinense.
                </p>
              </EditorialReveal>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {regions.map((region, idx) => (
                  <EditorialReveal
                    key={region.id}
                    delay={idx * 0.07}
                    className="rounded-3xl bg-[#F7F6F3] border border-black/8 p-8 flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-[#8C6D46] font-medium">
                        <span>{region.city}</span>
                        <MapPin className="w-4 h-4" />
                      </div>
                      <h3 className="font-display text-2xl font-semibold text-[#14171C]">
                        {region.name}
                      </h3>
                      {region.tagline && (
                        <p className="text-xs font-medium text-[#374151]">{region.tagline}</p>
                      )}
                      <p className="text-sm text-[#4B5563] leading-relaxed">
                        {region.description}
                      </p>
                    </div>

                    {region.highlights && region.highlights.length > 0 && (
                      <div className="pt-4 border-t border-black/8 flex flex-wrap gap-x-2.5 gap-y-1 text-xs text-[#6B7280]">
                        {region.highlights.map((h, hIdx) => (
                          <React.Fragment key={h}>
                            {hIdx > 0 && <span aria-hidden="true">·</span>}
                            <span>{h}</span>
                          </React.Fragment>
                        ))}
                      </div>
                    )}
                  </EditorialReveal>
                ))}
              </div>
            </div>
          </section>
        );

      case 'gallery': {
        const galleryItems =
          properties.some((p) => p.coverImage)
            ? properties
                .filter((p) => p.coverImage)
                .slice(0, 5)
                .map((p) => ({
                  src: p.coverImage || '',
                  title: p.title,
                  caption: `${p.neighborhood ? `${p.neighborhood}, ` : ''}${p.city} · ${p.type}`,
                  slug: p.slug,
                }))
            : ARCHITECTURAL_GALLERY.map((g) => ({ ...g, slug: '' }));
        const current = galleryItems[activeGalleryIdx] || galleryItems[0];

        return (
          <section key="gallery" className="max-w-[1380px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <EditorialReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
                  Acervo Visual
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#14171C] tracking-tight">
                  Galeria de arquitetura e espaços
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {galleryItems.map((item, idx) => (
                  <button
                    key={`${item.title}-${idx}`}
                    type="button"
                    onClick={() => setActiveGalleryIdx(idx)}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                      activeGalleryIdx === idx
                        ? 'bg-[#14171C] text-white'
                        : 'bg-white border border-black/10 text-[#4B5563] hover:text-[#14171C]'
                    }`}
                  >
                    0{idx + 1}
                  </button>
                ))}
              </div>
            </EditorialReveal>

            {current && (
              <div className="relative aspect-[16/9] max-h-[600px] w-full rounded-3xl overflow-hidden bg-[#14171C]">
                <SafeImage
                  src={current.src}
                  alt={current.title}
                  className="w-full h-full object-cover transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
                  <div>
                    <p className="font-display text-2xl sm:text-3xl font-semibold">{current.title}</p>
                    <p className="text-sm text-white/80 mt-1">{current.caption}</p>
                  </div>
                  {current.slug && (
                    <ArchitecturalButton
                      variant="ghost-light"
                      onClick={() => navigate(`/imovel/${current.slug}`)}
                    >
                      <span>Ver Imóvel</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </ArchitecturalButton>
                  )}
                </div>
              </div>
            )}
          </section>
        );
      }

      case 'testimonials':
        if (testimonials.length === 0) return null;
        return (
          <section key="testimonials" className="bg-[#EFECE6]/60 border-y border-black/6 py-16 sm:py-24">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
              <EditorialReveal className="space-y-3 mb-12">
                <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
                  Experiências Reais
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#14171C] tracking-tight">
                  Clientes atendidos na região
                </h2>
              </EditorialReveal>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {testimonials.map((t) => (
                  <EditorialReveal
                    key={t.id}
                    className="bg-white rounded-3xl border border-black/8 p-8 flex flex-col justify-between gap-6"
                  >
                    <p className="font-display text-xl italic text-[#14171C] leading-relaxed">
                      “{t.quote}”
                    </p>
                    <div className="pt-4 border-t border-black/8 text-xs">
                      <p className="font-semibold text-[#14171C]">{t.clientName}</p>
                      <p className="text-[#6B7280] mt-0.5">
                        {[t.clientRole, t.neighborhoodOrCity, t.outcomeMetric].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  </EditorialReveal>
                ))}
              </div>
            </div>
          </section>
        );

      case 'cta':
        return (
          <section key="cta" className="max-w-[1380px] mx-auto px-5 sm:px-8 pt-16 sm:pt-24">
            <EditorialReveal className="rounded-3xl bg-[#14171C] text-white p-8 sm:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-3 max-w-2xl">
                <p className="text-xs uppercase tracking-[0.2em] text-[#D7BE96] font-medium flex items-center gap-2">
                  <Compass className="w-4 h-4" />
                  <span>Atendimento Personalizado</span>
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white [text-wrap:balance]">
                  Quer avaliar seu imóvel ou receber uma seleção sob medida em Caçador?
                </h2>
                <p className="text-sm sm:text-base text-white/75">
                  Atendimento direto com {settings.brokerName} ({settings.creci}) pelo WhatsApp {settings.whatsappDisplay}.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <ArchitecturalButton
                  variant="accent"
                  href={whatsappDirect}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppOfficialIcon className="w-4 h-4" />
                  <span>Falar Agora no WhatsApp</span>
                </ArchitecturalButton>
              </div>
            </EditorialReveal>
          </section>
        );

      case 'contact':
        return (
          <section key="contact" id="contato" className="max-w-[1380px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <EditorialReveal className="lg:col-span-5 space-y-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
                  Contato Direto
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#14171C] tracking-tight [text-wrap:balance]">
                  Conte o imóvel que você procura ou deseja negociar
                </h2>
                <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                  Preencha o formulário para agendar uma conversa reservada com {settings.brokerName}. Retornaremos com opções alinhadas ao seu objetivo de moradia ou investimento.
                </p>
                <div className="pt-4 border-t border-black/10 space-y-2 text-sm text-[#374151]">
                  <p className="font-medium text-[#14171C]">{settings.brokerName} · {settings.creci}</p>
                  <p>WhatsApp: {settings.whatsappDisplay}</p>
                  <p>Instagram: {settings.username}</p>
                  {settings.emailPublic && <p>E-mail: {settings.emailPublic}</p>}
                  {settings.addressPublic && <p>Endereço: {settings.addressPublic}</p>}
                </div>
              </EditorialReveal>

              <EditorialReveal delay={0.1} className="lg:col-span-7 bg-white rounded-3xl border border-black/10 p-6 sm:p-10 shadow-[0_16px_40px_rgba(20,23,28,0.04)]">
                <LeadCaptureForm source="Home - Formulário de Interesse" />
              </EditorialReveal>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F3]">
      <Header darkHero={settings.sectionsVisible.hero !== false} />
      <main className="flex-1">
        {settings.sectionsOrder.map((sectionKey) => renderSection(sectionKey))}
      </main>
      <Footer />
    </div>
  );
}
