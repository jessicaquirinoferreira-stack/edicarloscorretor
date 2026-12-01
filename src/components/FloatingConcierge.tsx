import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Send, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { formatCurrencyBRL, formatWhatsAppUrl } from '../data/defaults';
import { SafeImage } from './MotionPrimitives';
import { InstagramOfficialIcon, WhatsAppOfficialIcon } from './OfficialIcons';

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  ctaType?: 'whatsapp' | 'instagram' | 'properties';
  ctaLabel?: string;
}

const QUICK_PROMPTS = [
  'Quero comprar imóvel em Caçador',
  'Oportunidades para investimento',
  'Quero vender meu imóvel',
  'Agendar atendimento no WhatsApp',
];

export function FloatingConcierge() {
  const { settings, properties, navigate } = useSite();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'assistant',
      text: settings.assistantGreeting,
    },
  ]);

  const whatsappDirectUrl = useMemo(
    () =>
      formatWhatsAppUrl(
        settings.whatsappNumber,
        `Olá ${settings.brokerName}, vim pelo site e gostaria de atendimento sobre imóveis em Caçador e região.`,
      ),
    [settings.brokerName, settings.whatsappNumber],
  );

  const instagramUrl = settings.instagramUrl || 'https://www.instagram.com/edicarlos.corretor/';

  const buildAssistantReply = (question: string): ChatMessage => {
    const q = question.toLowerCase();
    const availableCount = properties.filter((p) => p.status !== 'Vendido').length;

    if (q.includes('vender') || q.includes('anunciar') || q.includes('avaliar')) {
      return {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: `Para anunciar ou avaliar seu imóvel em Caçador e região com ${settings.brokerName} (${settings.creci}), nossa equipe faz análise presencial e divulgação direcionada. Envie os dados básicos direto pelo WhatsApp.`,
        ctaType: 'whatsapp',
        ctaLabel: 'Enviar Imóvel pelo WhatsApp',
      };
    }

    if (q.includes('invest') || q.includes('rentab') || q.includes('lote') || q.includes('terreno')) {
      const invCount = properties.filter((p) => p.purpose === 'Investimento' || p.status === 'Oportunidade').length;
      const detail =
        invCount > 0
          ? `Temos ${invCount} oportunidade(s) catalogadas com foco em valorização no site.`
          : 'Trabalhamos também com oportunidades selecionadas fora de vitrine em Caçador e Meio-Oeste.';
      return {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: `${detail} Você pode falar diretamente com ${settings.brokerName} no WhatsApp ou acompanhar os bastidores e lançamentos no Instagram ${settings.username}.`,
        ctaType: 'whatsapp',
        ctaLabel: 'Falar sobre Investimentos',
      };
    }

    if (q.includes('instagram') || q.includes('rede') || q.includes('perfil') || q.includes('foto')) {
      return {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: `No Instagram oficial ${settings.username}, ${settings.brokerName} publica novidades de mercado, visitas guiadas e oportunidades em Caçador e região.`,
        ctaType: 'instagram',
        ctaLabel: `Seguir ${settings.username} no Instagram`,
      };
    }

    if (q.includes('comprar') || q.includes('casa') || q.includes('apartamento') || q.includes('imovel') || q.includes('imóvel')) {
      if (availableCount > 0) {
        const sample = properties[0];
        return {
          id: `a-${Date.now()}`,
          sender: 'assistant',
          text: `Temos ${availableCount} imóvel(is) publicados na vitrine, incluindo "${sample.title}" em ${sample.city} (${sample.priceFormatted || formatCurrencyBRL(sample.price)}). Posso abrir a vitrine ou conectar você ao WhatsApp.`,
          ctaType: 'properties',
          ctaLabel: 'Ver Vitrine de Imóveis',
        };
      }
      return {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: `Estamos atualizando novos imóveis na vitrine de Caçador e região. Para receber opções sob medida no seu perfil e faixa de valor, fale direto no WhatsApp ${settings.whatsappDisplay}.`,
        ctaType: 'whatsapp',
        ctaLabel: 'Receber Opções no WhatsApp',
      };
    }

    if (q.includes('creci') || q.includes('telefone') || q.includes('whatsapp') || q.includes('contato') || q.includes('agendar')) {
      return {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: `${settings.brokerName} atua com registro ${settings.creci} em Caçador e região. Atendimento direto pelo WhatsApp ${settings.whatsappDisplay} ou Instagram ${settings.username}.`,
        ctaType: 'whatsapp',
        ctaLabel: 'Iniciar Conversa no WhatsApp',
      };
    }

    return {
      id: `a-${Date.now()}`,
      sender: 'assistant',
      text: `Atendemos compra, venda e investimento em Caçador e região (${settings.creci}). Para atendimento ágil com ${settings.brokerName}, fale no WhatsApp ${settings.whatsappDisplay} ou acompanhe ${settings.username} no Instagram.`,
      ctaType: 'whatsapp',
      ctaLabel: 'Continuar no WhatsApp',
    };
  };

  const sendMessage = (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean) return;
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, sender: 'user', text: clean };
    const reply = buildAssistantReply(clean);
    setMessages((prev) => [...prev, userMsg, reply]);
    setInput('');
  };

  return (
    <>
      {/* LEFT SIDE: Humanized Virtual Assistant (Clara) */}
      <div className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="mb-3 w-[calc(100vw-2rem)] sm:w-[370px] bg-white rounded-3xl border border-black/12 shadow-[0_24px_60px_rgba(20,23,28,0.18)] overflow-hidden"
            >
              {/* Concierge Header */}
              <div className="bg-[#14171C] text-white px-5 py-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full overflow-hidden border border-white/25 shrink-0">
                    <SafeImage
                      src={settings.assistantAvatarUrl}
                      alt={settings.assistantName}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-white truncate">{settings.assistantName}</p>
                    <p className="text-xs text-white/70 truncate">
                      {settings.assistantRole} · {settings.brokerName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fechar atendimento"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Conversation Area */}
              <div className="p-4 max-h-72 overflow-y-auto space-y-3 bg-[#F7F6F3]">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-[#14171C] text-white rounded-br-sm'
                          : 'bg-white text-[#14171C] border border-black/8 rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                    {msg.ctaType && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {msg.ctaType === 'whatsapp' && (
                          <a
                            href={whatsappDirectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#16A34A] text-white px-3.5 py-1.5 text-xs font-medium hover:bg-[#15803D] transition-colors"
                          >
                            <WhatsAppOfficialIcon className="w-3.5 h-3.5" />
                            <span>{msg.ctaLabel}</span>
                          </a>
                        )}
                        {msg.ctaType === 'instagram' && (
                          <a
                            href={instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] text-white px-3.5 py-1.5 text-xs font-medium"
                          >
                            <InstagramOfficialIcon className="w-3.5 h-3.5" />
                            <span>{msg.ctaLabel}</span>
                          </a>
                        )}
                        {msg.ctaType === 'properties' && (
                          <button
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              navigate('/imoveis');
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#8C6D46] text-white px-3.5 py-1.5 text-xs font-medium hover:bg-[#7A5D39] transition-colors cursor-pointer"
                          >
                            <span>{msg.ctaLabel}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Quick Suggestions */}
              <div className="px-4 py-2.5 bg-white border-t border-black/6 flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="rounded-full bg-[#F7F6F3] hover:bg-[#EAE6DF] text-[#14171C] px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Input + Social Shortcuts */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage(input);
                }}
                className="p-3 bg-white border-t border-black/8 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Escreva sua dúvida..."
                  className="flex-1 rounded-full bg-[#F7F6F3] px-4 py-2 text-xs text-[#14171C] placeholder:text-[#6B7280] focus:outline-none focus:ring-1 focus:ring-[#8C6D46]"
                />
                <button
                  type="submit"
                  aria-label="Enviar mensagem"
                  className="w-9 h-9 rounded-full bg-[#14171C] text-white flex items-center justify-center hover:bg-[#8C6D46] transition-colors shrink-0 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
              <div className="px-4 py-2 bg-[#F7F6F3] border-t border-black/6 flex items-center justify-between text-[11px] text-[#4B5563]">
                <span>Canais oficiais:</span>
                <div className="flex items-center gap-3">
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#15803D] hover:underline"
                  >
                    <WhatsAppOfficialIcon className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#C13584] hover:underline"
                  >
                    <InstagramOfficialIcon className="w-3.5 h-3.5" />
                    Instagram
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Humanized Trigger Pill */}
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setOpen((prev) => !prev)}
          aria-label={`Conversar com ${settings.assistantName}`}
          className="group inline-flex items-center gap-2.5 rounded-full bg-white/95 backdrop-blur-md border border-black/12 pl-1.5 pr-4 py-1.5 shadow-[0_12px_32px_rgba(20,23,28,0.14)] hover:border-[#8C6D46]/50 transition-all cursor-pointer"
        >
          <span className="w-9 h-9 rounded-full overflow-hidden border border-black/10 shrink-0">
            <SafeImage
              src={settings.assistantAvatarUrl}
              alt={settings.assistantName}
              className="w-full h-full object-cover object-top"
            />
          </span>
          <span className="text-left leading-tight">
            <span className="block text-xs font-semibold text-[#14171C] whitespace-nowrap">
              {settings.assistantName}
            </span>
            <span className="hidden sm:block text-[10px] text-[#6B7280] whitespace-nowrap">
              Atendimento Online
            </span>
          </span>
        </motion.button>
      </div>

      {/* RIGHT SIDE: Official Floating WhatsApp & Instagram Buttons */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col gap-2.5 items-end">
        <motion.a
          whileHover={{ scale: 1.07, y: -2 }}
          whileTap={{ scale: 0.95 }}
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram oficial @edicarlos.corretor"
          title="Instagram @edicarlos.corretor"
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-white shadow-[0_10px_28px_rgba(193,53,132,0.34)] bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] hover:brightness-110 transition-all"
        >
          <InstagramOfficialIcon className="w-5 h-5" />
        </motion.a>

        <motion.a
          whileHover={{ scale: 1.07, y: -2 }}
          whileTap={{ scale: 0.95 }}
          href={whatsappDirectUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp oficial ${settings.whatsappDisplay}`}
          title={`WhatsApp ${settings.whatsappDisplay}`}
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-white shadow-[0_10px_28px_rgba(22,163,74,0.36)] bg-[#25D366] hover:bg-[#1EBE5D] transition-all"
        >
          <WhatsAppOfficialIcon className="w-6 h-6" />
        </motion.a>
      </div>
    </>
  );
}
