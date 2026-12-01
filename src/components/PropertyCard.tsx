import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { formatCurrencyBRL, formatWhatsAppUrl } from '../data/defaults';
import type { PropertyItem } from '../types/realEstate';
import { CINEMATIC_EASE, SafeImage } from './MotionPrimitives';
import { WhatsAppOfficialIcon } from './OfficialIcons';

export function PropertyCard({ property, index = 0 }: { property: PropertyItem; index?: number }) {
  const { settings, navigate } = useSite();

  const priceDisplay = property.priceFormatted || formatCurrencyBRL(property.price);
  const locationText = [property.neighborhood, property.city].filter(Boolean).join(', ');
  const specs = [
    property.areaBuilt ? `${property.areaBuilt} m²` : property.areaTotal ? `${property.areaTotal} m²` : null,
    property.bedrooms ? `${property.bedrooms} quartos` : null,
    property.suites ? `${property.suites} suítes` : null,
    property.parkingSpaces ? `${property.parkingSpaces} vagas` : null,
  ].filter(Boolean);

  const whatsappUrl = formatWhatsAppUrl(
    settings.whatsappNumber,
    `Olá ${settings.brokerName}, tenho interesse no imóvel "${property.title}" (${locationText}) anunciado em seu site.`,
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.6, delay: Math.min(index * 0.07, 0.28), ease: CINEMATIC_EASE }}
      className="group bg-white rounded-3xl border border-black/8 overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_rgba(20,23,28,0.08)]"
    >
      {/* Property 4:3 Image Frame */}
      <button
        type="button"
        onClick={() => navigate(`/imovel/${property.slug}`)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAE6DF] text-left cursor-pointer"
      >
        <SafeImage
          src={property.coverImage}
          alt={property.title}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent opacity-80 transition-opacity group-hover:opacity-90" />
        <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3 text-white">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.18em] text-white/80 font-medium truncate">
              {property.type} · {property.status}
            </p>
            <p className="font-mono text-lg sm:text-xl font-medium tabular-nums text-white mt-0.5">
              {priceDisplay}
            </p>
          </div>
          <span className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:bg-white group-hover:text-[#14171C]">
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </div>
      </button>

      {/* Card Body - Zero-Pill Metadata Discipline */}
      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div>
          <p className="text-xs text-[#6B7280] flex items-center gap-1.5 truncate">
            <span>{locationText}</span>
            <span aria-hidden="true">·</span>
            <span>{property.purpose}</span>
            {property.code ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{property.code}</span>
              </>
            ) : null}
          </p>

          <button
            type="button"
            onClick={() => navigate(`/imovel/${property.slug}`)}
            className="mt-2 block text-left font-display text-2xl font-semibold text-[#14171C] leading-snug group-hover:text-[#8C6D46] transition-colors cursor-pointer"
          >
            {property.title}
          </button>

          {property.subtitle && (
            <p className="mt-2 text-sm text-[#4B5563] line-clamp-2 leading-relaxed">
              {property.subtitle}
            </p>
          )}
        </div>

        <div className="pt-4 border-t border-black/8 space-y-4">
          {specs.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#374151] tabular-nums">
              {specs.map((spec, idx) => (
                <React.Fragment key={`${spec}-${idx}`}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-black/25">
                      ·
                    </span>
                  )}
                  <span>{spec}</span>
                </React.Fragment>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate(`/imovel/${property.slug}`)}
              className="btn-sheen flex-1 rounded-full bg-[#14171C] text-white px-4 py-2.5 text-xs font-medium hover:bg-[#242934] transition-colors cursor-pointer"
            >
              Ver Detalhes
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Consultar ${property.title} no WhatsApp`}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-black/12 text-[#16A34A] hover:bg-[#16A34A] hover:text-white hover:border-[#16A34A] transition-colors shrink-0"
            >
              <WhatsAppOfficialIcon className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
