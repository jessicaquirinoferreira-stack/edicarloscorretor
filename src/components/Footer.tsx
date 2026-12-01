import React from 'react';
import { useSite } from '../context/SiteContext';
import { formatWhatsAppUrl } from '../data/defaults';
import { InstagramOfficialIcon, WhatsAppOfficialIcon } from './OfficialIcons';

export function Footer() {
  const { settings, navigate } = useSite();
  const whatsappUrl = formatWhatsAppUrl(
    settings.whatsappNumber,
    `Olá ${settings.brokerName}, gostaria de falar sobre imóveis em Caçador e região.`,
  );

  return (
    <footer className="bg-[#0C0D0F] text-white border-t border-white/10">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-white/10">
          {/* Identity */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3.5">
              {settings.logoUrl && (
                <img
                  src={settings.logoUrl}
                  alt={settings.brokerName}
                  referrerPolicy="no-referrer"
                  className="h-10 w-auto object-contain shrink-0"
                />
              )}
              <p className="font-display text-3xl font-semibold tracking-tight text-white">
                {settings.brokerName}
              </p>
            </div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#A68456] font-medium">
              {settings.creci} · {settings.regionLabel}
            </p>
            <p className="text-sm text-white/70 max-w-md leading-relaxed">
              {settings.bio}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 px-4 py-2 text-xs font-medium text-white transition-colors"
              >
                <WhatsAppOfficialIcon className="w-4 h-4 text-[#25D366]" />
                <span>{settings.whatsappDisplay}</span>
              </a>
              <a
                href={settings.instagramUrl || 'https://www.instagram.com/edicarlos.corretor/'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 px-4 py-2 text-xs font-medium text-white transition-colors"
              >
                <InstagramOfficialIcon className="w-4 h-4 text-[#E1306C]" />
                <span>{settings.username}</span>
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-3">
            <p className="text-xs uppercase tracking-[0.18em] text-white/50 font-medium">
              Navegação
            </p>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <button type="button" onClick={() => navigate('/')} className="hover:text-white transition-colors cursor-pointer">
                  Início
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/imoveis')} className="hover:text-white transition-colors cursor-pointer">
                  Vitrine de Imóveis
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/lancamentos')} className="hover:text-white transition-colors cursor-pointer">
                  Lançamentos
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/#sobre')} className="hover:text-white transition-colors cursor-pointer">
                  Sobre o Corretor
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/#contato')} className="hover:text-white transition-colors cursor-pointer">
                  Contato & Consultoria
                </button>
              </li>
            </ul>
          </div>

          {/* Confirmed Public Contacts */}
          <div className="md:col-span-4 space-y-3">
            <p className="text-xs uppercase tracking-[0.18em] text-white/50 font-medium">
              Atendimento & Credenciais
            </p>
            <div className="space-y-2 text-sm text-white/75">
              <p>Atuação: {settings.regionLabel}</p>
              <p>Registro Profissional: {settings.creci}</p>
              <p>WhatsApp Oficial: {settings.whatsappDisplay}</p>
              {settings.emailPublic && <p>E-mail: {settings.emailPublic}</p>}
              {settings.addressPublic && <p>Endereço: {settings.addressPublic}</p>}
            </div>
            <p className="text-xs text-white/45 pt-2 leading-relaxed">
              Dados protegidos em conformidade com a Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018).
            </p>
          </div>
        </div>

        {/* Bottom Copyright & Discreet Admin Link */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/45">
          <p>
            © {new Date().getFullYear()} {settings.brokerName} — {settings.creci}. Todos os direitos reservados.
          </p>
          <button
            type="button"
            onClick={() => navigate('/admin/login')}
            className="text-[11px] uppercase tracking-[0.18em] text-white/40 hover:text-white/80 transition-colors cursor-pointer"
          >
            PAINEL ADMIN
          </button>
        </div>
      </div>
    </footer>
  );
}
