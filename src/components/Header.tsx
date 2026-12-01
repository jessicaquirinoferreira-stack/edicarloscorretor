import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { formatWhatsAppUrl } from '../data/defaults';
import { WhatsAppOfficialIcon } from './OfficialIcons';

const NAV_LINKS = [
  { label: 'Início', path: '/' },
  { label: 'Imóveis', path: '/imoveis' },
  { label: 'Lançamentos', path: '/lancamentos' },
  { label: 'Sobre', path: '/#sobre' },
  { label: 'Contato', path: '/#contato' },
];

export function Header({ darkHero = false }: { darkHero?: boolean }) {
  const { settings, currentPath, navigate } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isTransparentDark = darkHero && !scrolled && !mobileOpen;
  const whatsappHref = formatWhatsAppUrl(
    settings.whatsappNumber,
    `Olá ${settings.brokerName}, gostaria de atendimento sobre imóveis em Caçador e região.`,
  );

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        isTransparentDark
          ? 'bg-gradient-to-b from-black/55 to-transparent text-white border-b border-white/10'
          : 'bg-[#F7F6F3]/92 backdrop-blur-xl text-[#14171C] border-b border-black/8 shadow-[0_4px_24px_rgba(20,23,28,0.04)]'
      }`}
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark + Transparent Emblem */}
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            navigate('/');
          }}
          className="inline-flex items-center gap-3 font-display text-xl sm:text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer text-left"
        >
          {settings.logoUrl && (
            <img
              src={settings.logoUrl}
              alt=""
              referrerPolicy="no-referrer"
              className="h-7 sm:h-8 w-auto object-contain shrink-0"
            />
          )}
          <span>{settings.brokerName}</span>
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium">
          {NAV_LINKS.map((item) => {
            const active =
              item.path === '/'
                ? currentPath === '/'
                : !item.path.includes('#') && currentPath.startsWith(item.path);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isTransparentDark
                    ? active
                      ? 'text-white'
                      : 'text-white/80 hover:text-white'
                    : active
                      ? 'text-[#14171C]'
                      : 'text-[#4B5563] hover:text-[#14171C]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] ${
                      isTransparentDark ? 'bg-white' : 'bg-[#8C6D46]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA Button + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`btn-sheen hidden sm:inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 ${
              isTransparentDark
                ? 'bg-white text-[#14171C] hover:bg-[#F7F6F3]'
                : 'bg-[#14171C] text-white hover:bg-[#252A34] shadow-[0_6px_18px_rgba(20,23,28,0.14)]'
            }`}
          >
            <WhatsAppOfficialIcon className="w-4 h-4 text-[#16A34A]" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border transition-colors ${
              isTransparentDark
                ? 'border-white/25 text-white hover:bg-white/10'
                : 'border-black/12 text-[#14171C] hover:bg-black/5'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden bg-[#F7F6F3] text-[#14171C] border-b border-black/10 px-6 py-6 space-y-2 shadow-xl"
          >
            {NAV_LINKS.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate(item.path);
                }}
                className="w-full text-left py-3 text-base font-medium border-b border-black/6 flex items-center justify-between"
              >
                <span>{item.label}</span>
                <span className="text-xs text-[#8C6D46]">→</span>
              </button>
            ))}
            <div className="pt-4">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-[#14171C] text-white px-6 py-3.5 text-sm font-medium"
              >
                <WhatsAppOfficialIcon className="w-4 h-4 text-[#22C55E]" />
                <span>Falar no WhatsApp ({settings.whatsappDisplay})</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
