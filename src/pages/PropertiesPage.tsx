import React, { useEffect, useMemo, useState } from 'react';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { ArchitecturalButton, EditorialReveal, SafeImage } from '../components/MotionPrimitives';
import { WhatsAppOfficialIcon } from '../components/OfficialIcons';
import { PropertyCard } from '../components/PropertyCard';
import {
  INITIAL_FILTER_STATE,
  PropertySearchBar,
  type PropertyFilterState,
} from '../components/PropertySearchBar';
import { useSite } from '../context/SiteContext';
import { ARCHITECTURAL_GALLERY, formatWhatsAppUrl } from '../data/defaults';
import { updatePageSeo } from '../lib/seo';

export function PropertiesPage({ initialFilter = 'todos' }: { initialFilter?: 'todos' | 'lancamentos' }) {
  const { settings, properties, loading, navigate } = useSite();
  const [filters, setFilters] = useState<PropertyFilterState>({
    ...INITIAL_FILTER_STATE,
    statusGroup: initialFilter,
  });
  const [sortBy, setSortBy] = useState<'recent' | 'price-asc' | 'price-desc'>('recent');

  useEffect(() => {
    setFilters((prev) => ({ ...prev, statusGroup: initialFilter }));
  }, [initialFilter]);

  useEffect(() => {
    const title =
      initialFilter === 'lancamentos'
        ? `Lançamentos em Caçador e Região | ${settings.brokerName}`
        : `Imóveis em Caçador e Região | ${settings.brokerName}`;
    updatePageSeo({
      title,
      description: `Explore imóveis disponíveis, lançamentos e oportunidades de investimento em Caçador e região com ${settings.brokerName} (${settings.creci}).`,
      ogImage: settings.heroImageUrl,
    });
  }, [initialFilter, settings]);

  const cities = useMemo(
    () => Array.from(new Set(properties.map((p) => p.city).filter(Boolean))).sort(),
    [properties],
  );
  const neighborhoods = useMemo(
    () => Array.from(new Set(properties.map((p) => p.neighborhood || '').filter(Boolean))).sort(),
    [properties],
  );

  const filtered = useMemo(() => {
    const list = properties.filter((p) => {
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

    if (sortBy === 'price-asc') return [...list].sort((a, b) => (a.price || 0) - (b.price || 0));
    if (sortBy === 'price-desc') return [...list].sort((a, b) => (b.price || 0) - (a.price || 0));
    return list;
  }, [properties, filters, sortBy]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F3]">
      <Header />
      <main className="flex-1 pt-28 sm:pt-32 pb-24 max-w-[1380px] w-full mx-auto px-5 sm:px-8 space-y-10">
        <EditorialReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
              {settings.brokerName} · {settings.creci}
            </p>
            <h1 className="font-display text-4xl sm:text-6xl font-semibold text-[#14171C] tracking-tight">
              {initialFilter === 'lancamentos'
                ? 'Lançamentos em Caçador e região'
                : 'Vitrine de Imóveis'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-[#6B7280] tabular-nums">
              {filtered.length} imóvel(is) encontrado(s)
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-full bg-white border border-black/12 px-4 py-2 text-xs font-medium text-[#14171C] outline-none cursor-pointer"
            >
              <option value="recent">Mais recentes</option>
              <option value="price-asc">Menor valor</option>
              <option value="price-desc">Maior valor</option>
            </select>
          </div>
        </EditorialReveal>

        <PropertySearchBar
          filters={filters}
          onChange={setFilters}
          cities={cities}
          neighborhoods={neighborhoods}
        />

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-3xl border border-black/8 h-96 animate-pulse" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((prop, idx) => (
              <PropertyCard key={prop.id} property={prop} index={idx} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-black/8 p-8 sm:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
                {properties.length === 0 ? 'Vitrine em Atualização' : 'Nenhum Resultado para os Filtros'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#14171C]">
                {properties.length === 0
                  ? 'Novos imóveis em Caçador e região em preparação'
                  : 'Não encontramos imóveis com esta combinação exata'}
              </h2>
              <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed max-w-xl">
                Fale diretamente com {settings.brokerName} no WhatsApp para consultar imóveis disponíveis em carteira reservada ou ajuste os filtros da sua busca.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <ArchitecturalButton
                  variant="primary"
                  href={formatWhatsAppUrl(
                    settings.whatsappNumber,
                    `Olá ${settings.brokerName}, gostaria de consultar imóveis disponíveis em Caçador e região.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppOfficialIcon className="w-4 h-4 text-[#25D366]" />
                  <span>Consultar no WhatsApp</span>
                </ArchitecturalButton>
                {properties.length > 0 && (
                  <ArchitecturalButton
                    variant="secondary"
                    onClick={() => setFilters(INITIAL_FILTER_STATE)}
                  >
                    <span>Limpar Filtros</span>
                  </ArchitecturalButton>
                )}
                <ArchitecturalButton variant="secondary" onClick={() => navigate('/#contato')}>
                  <span>Enviar Pedido de Busca</span>
                </ArchitecturalButton>
              </div>
            </div>
            <div className="lg:col-span-5 aspect-[4/3] rounded-2xl overflow-hidden">
              <SafeImage
                src={ARCHITECTURAL_GALLERY[0].src}
                alt="Atendimento imobiliário em Caçador e região"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
