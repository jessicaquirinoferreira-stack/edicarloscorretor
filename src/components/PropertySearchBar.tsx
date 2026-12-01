import React from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { PropertyPurpose, PropertyType } from '../types/realEstate';

export interface PropertyFilterState {
  searchText: string;
  city: string;
  neighborhood: string;
  type: '' | PropertyType;
  purpose: '' | PropertyPurpose;
  statusGroup: 'todos' | 'disponiveis' | 'lancamentos' | 'investimento';
  priceRange: '' | 'ate-500k' | '500k-1m' | '1m-2m' | 'acima-2m';
  minBedrooms: number;
  minSuites: number;
}

export const INITIAL_FILTER_STATE: PropertyFilterState = {
  searchText: '',
  city: '',
  neighborhood: '',
  type: '',
  purpose: '',
  statusGroup: 'todos',
  priceRange: '',
  minBedrooms: 0,
  minSuites: 0,
};

export function PropertySearchBar({
  filters,
  onChange,
  cities,
  neighborhoods,
  onSubmitSearch,
  compact = false,
}: {
  filters: PropertyFilterState;
  onChange: (next: PropertyFilterState) => void;
  cities: string[];
  neighborhoods: string[];
  onSubmitSearch?: () => void;
  compact?: boolean;
}) {
  const hasActiveFilters =
    filters.searchText !== '' ||
    filters.city !== '' ||
    filters.neighborhood !== '' ||
    filters.type !== '' ||
    filters.statusGroup !== 'todos' ||
    filters.priceRange !== '' ||
    filters.minBedrooms > 0 ||
    filters.minSuites > 0;

  return (
    <div className="bg-white rounded-3xl border border-black/10 shadow-[0_20px_50px_rgba(20,23,28,0.06)] p-5 sm:p-7 space-y-5">
      {/* Interactive Segmented Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/8 pb-4">
        <div className="flex flex-wrap items-center gap-1.5 bg-[#F7F6F3] p-1 rounded-full">
          {(
            [
              { key: 'todos', label: 'Todos' },
              { key: 'disponiveis', label: 'Disponíveis' },
              { key: 'lancamentos', label: 'Lançamentos' },
              { key: 'investimento', label: 'Investimento' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => onChange({ ...filters, statusGroup: tab.key })}
              className={`rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                filters.statusGroup === tab.key
                  ? 'bg-[#14171C] text-white shadow-sm'
                  : 'text-[#4B5563] hover:text-[#14171C]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => onChange(INITIAL_FILTER_STATE)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8C6D46] hover:underline cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Limpar filtros
          </button>
        )}
      </div>

      {/* Multi-Criteria Grid */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${compact ? 'lg:grid-cols-4' : 'lg:grid-cols-4 xl:grid-cols-7'} gap-3.5`}>
        <div className="sm:col-span-2 lg:col-span-1">
          <label className="block text-[11px] font-medium text-[#6B7280] mb-1.5">
            Palavra-chave
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.searchText}
              onChange={(e) => onChange({ ...filters, searchText: e.target.value })}
              placeholder="Bairro, condomínio, código..."
              className="w-full rounded-full bg-[#F7F6F3] border border-transparent focus:border-[#8C6D46] focus:bg-white pl-10 pr-4 py-2.5 text-xs sm:text-sm text-[#14171C] outline-none transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-[#6B7280] mb-1.5">Cidade</label>
          <select
            value={filters.city}
            onChange={(e) => onChange({ ...filters, city: e.target.value })}
            className="w-full rounded-full bg-[#F7F6F3] border border-transparent focus:border-[#8C6D46] focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-[#14171C] outline-none cursor-pointer"
          >
            <option value="">Caçador e região</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {!compact && (
          <div>
            <label className="block text-[11px] font-medium text-[#6B7280] mb-1.5">Bairro</label>
            <select
              value={filters.neighborhood}
              onChange={(e) => onChange({ ...filters, neighborhood: e.target.value })}
              className="w-full rounded-full bg-[#F7F6F3] border border-transparent focus:border-[#8C6D46] focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-[#14171C] outline-none cursor-pointer"
            >
              <option value="">Todos os bairros</option>
              {neighborhoods.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-[11px] font-medium text-[#6B7280] mb-1.5">Tipo de Imóvel</label>
          <select
            value={filters.type}
            onChange={(e) => onChange({ ...filters, type: e.target.value as PropertyFilterState['type'] })}
            className="w-full rounded-full bg-[#F7F6F3] border border-transparent focus:border-[#8C6D46] focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-[#14171C] outline-none cursor-pointer"
          >
            <option value="">Todos os tipos</option>
            <option value="Casa">Casa</option>
            <option value="Apartamento">Apartamento</option>
            <option value="Cobertura">Cobertura</option>
            <option value="Terreno">Terreno</option>
            <option value="Comercial">Comercial</option>
            <option value="Chácara / Área Rural">Chácara / Área Rural</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-[#6B7280] mb-1.5">Faixa de Valor</label>
          <select
            value={filters.priceRange}
            onChange={(e) =>
              onChange({ ...filters, priceRange: e.target.value as PropertyFilterState['priceRange'] })
            }
            className="w-full rounded-full bg-[#F7F6F3] border border-transparent focus:border-[#8C6D46] focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-[#14171C] outline-none cursor-pointer"
          >
            <option value="">Qualquer valor</option>
            <option value="ate-500k">Até R$ 500 mil</option>
            <option value="500k-1m">R$ 500 mil a R$ 1 mi</option>
            <option value="1m-2m">R$ 1 mi a R$ 2 mi</option>
            <option value="acima-2m">Acima de R$ 2 mi</option>
          </select>
        </div>

        {!compact && (
          <>
            <div>
              <label className="block text-[11px] font-medium text-[#6B7280] mb-1.5">Quartos</label>
              <select
                value={filters.minBedrooms}
                onChange={(e) => onChange({ ...filters, minBedrooms: Number(e.target.value) })}
                className="w-full rounded-full bg-[#F7F6F3] border border-transparent focus:border-[#8C6D46] focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-[#14171C] outline-none cursor-pointer"
              >
                <option value={0}>Indiferente</option>
                <option value={1}>1+ quartos</option>
                <option value={2}>2+ quartos</option>
                <option value={3}>3+ quartos</option>
                <option value={4}>4+ quartos</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#6B7280] mb-1.5">Suítes</label>
              <select
                value={filters.minSuites}
                onChange={(e) => onChange({ ...filters, minSuites: Number(e.target.value) })}
                className="w-full rounded-full bg-[#F7F6F3] border border-transparent focus:border-[#8C6D46] focus:bg-white px-4 py-2.5 text-xs sm:text-sm text-[#14171C] outline-none cursor-pointer"
              >
                <option value={0}>Indiferente</option>
                <option value={1}>1+ suíte</option>
                <option value={2}>2+ suítes</option>
                <option value={3}>3+ suítes</option>
              </select>
            </div>
          </>
        )}

        {compact && onSubmitSearch && (
          <div className="flex items-end">
            <button
              type="button"
              onClick={onSubmitSearch}
              className="btn-sheen w-full rounded-full bg-[#14171C] text-white px-5 py-2.5 text-xs sm:text-sm font-medium hover:bg-[#232833] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Explorar Imóveis</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
