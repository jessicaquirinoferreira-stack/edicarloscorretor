import React, { useState } from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { formatWhatsAppUrl } from '../data/defaults';
import { submitLead } from '../services/firestoreService';
import { leadFormSchema } from '../types/realEstate';
import { ArchitecturalButton } from './MotionPrimitives';
import { WhatsAppOfficialIcon } from './OfficialIcons';

export function LeadCaptureForm({
  source,
  propertyId = '',
  propertyTitle = '',
  compact = false,
  dark = false,
}: {
  source: string;
  propertyId?: string;
  propertyTitle?: string;
  compact?: boolean;
  dark?: boolean;
}) {
  const { settings, properties } = useSite();
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [selectedPropertyId, setSelectedPropertyId] = useState(propertyId);
  const [investmentRange, setInvestmentRange] = useState('');
  const [message, setMessage] = useState('');
  const [lgpdConsent, setLgpdConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const resolvedPropertyTitle =
    propertyTitle ||
    properties.find((p) => p.id === selectedPropertyId)?.title ||
    '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Silent spam trap
    if (honeypot.trim() !== '') {
      setSubmitted(true);
      return;
    }

    const parsed = leadFormSchema.safeParse({
      name,
      whatsapp,
      email,
      propertyId: selectedPropertyId,
      propertyTitle: resolvedPropertyTitle,
      investmentRange,
      message,
      lgpdConsent,
    });

    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || 'Verifique os campos preenchidos.');
      return;
    }

    setSubmitting(true);
    try {
      await submitLead({
        ...parsed.data,
        source,
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível registrar seu contato agora.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const waUrl = formatWhatsAppUrl(
      settings.whatsappNumber,
      `Olá ${settings.brokerName}, acabei de enviar meu interesse pelo site (${resolvedPropertyTitle || 'Atendimento Consultivo'}). Meu nome é ${name}.`,
    );

    return (
      <div
        className={`rounded-3xl p-8 text-center space-y-4 border ${
          dark
            ? 'bg-white/6 border-white/15 text-white'
            : 'bg-white border-black/10 text-[#14171C]'
        }`}
      >
        <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto" strokeWidth={1.6} />
        <h3 className="font-display text-2xl font-semibold">Solicitação registrada com sucesso</h3>
        <p className={`text-sm max-w-md mx-auto leading-relaxed ${dark ? 'text-white/75' : 'text-[#4B5563]'}`}>
          Seus dados foram encaminhados com segurança para {settings.brokerName} ({settings.creci}). Se preferir agilizar agora mesmo, inicie a conversa pelo WhatsApp.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <ArchitecturalButton href={waUrl} target="_blank" rel="noopener noreferrer" variant="accent">
            <WhatsAppOfficialIcon className="w-4 h-4" />
            <span>Continuar no WhatsApp</span>
          </ArchitecturalButton>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setMessage('');
            }}
            className={`rounded-full px-5 py-2.5 text-xs font-medium border cursor-pointer ${
              dark ? 'border-white/25 text-white hover:bg-white/10' : 'border-black/12 text-[#14171C] hover:bg-black/5'
            }`}
          >
            Enviar nova mensagem
          </button>
        </div>
      </div>
    );
  }

  const inputClass = dark
    ? 'w-full rounded-full bg-white/8 border border-white/15 focus:border-[#A68456] px-4 py-3 text-sm text-white placeholder:text-white/45 outline-none transition-colors'
    : 'w-full rounded-full bg-[#F7F6F3] border border-transparent focus:border-[#8C6D46] focus:bg-white px-4 py-3 text-sm text-[#14171C] placeholder:text-[#6B7280] outline-none transition-colors';

  const labelClass = `block text-xs font-medium mb-1.5 ${dark ? 'text-white/80' : 'text-[#374151]'}`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot anti-spam field */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      <div className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2'} gap-4`}>
        <div>
          <label className={labelClass}>Nome completo *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Como gostaria de ser chamado"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>WhatsApp com DDD *</label>
          <input
            type="tel"
            required
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="(49) 99999-9999"
            className={inputClass}
          />
        </div>
      </div>

      <div className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2'} gap-4`}>
        <div>
          <label className={labelClass}>E-mail (opcional)</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Faixa de investimento</label>
          <select
            value={investmentRange}
            onChange={(e) => setInvestmentRange(e.target.value)}
            className={inputClass}
          >
            <option value="" className="text-[#14171C]">Selecione uma faixa</option>
            <option value="Até R$ 500 mil" className="text-[#14171C]">Até R$ 500 mil</option>
            <option value="R$ 500 mil a R$ 1 milhão" className="text-[#14171C]">R$ 500 mil a R$ 1 milhão</option>
            <option value="R$ 1 milhão a R$ 2 milhões" className="text-[#14171C]">R$ 1 milhão a R$ 2 milhões</option>
            <option value="Acima de R$ 2 milhões" className="text-[#14171C]">Acima de R$ 2 milhões</option>
            <option value="Quero vender ou permutar" className="text-[#14171C]">Quero vender ou permutar</option>
          </select>
        </div>
      </div>

      {!propertyTitle && properties.length > 0 && (
        <div>
          <label className={labelClass}>Imóvel de interesse (opcional)</label>
          <select
            value={selectedPropertyId}
            onChange={(e) => setSelectedPropertyId(e.target.value)}
            className={inputClass}
          >
            <option value="" className="text-[#14171C]">Consultoria geral / outros imóveis</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id} className="text-[#14171C]">
                {p.title} — {p.city}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className={labelClass}>Mensagem ou perfil desejado</label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Conte o que procura em Caçador e região (tipo de imóvel, bairros, prazo ou objetivo de investimento)..."
          className={`w-full rounded-2xl px-4 py-3 text-sm outline-none transition-colors resize-none ${
            dark
              ? 'bg-white/8 border border-white/15 focus:border-[#A68456] text-white placeholder:text-white/45'
              : 'bg-[#F7F6F3] border border-transparent focus:border-[#8C6D46] focus:bg-white text-[#14171C] placeholder:text-[#6B7280]'
          }`}
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs leading-relaxed cursor-pointer">
        <input
          type="checkbox"
          checked={lgpdConsent}
          onChange={(e) => setLgpdConsent(e.target.checked)}
          className="mt-0.5 rounded border-black/25 accent-[#8C6D46]"
        />
        <span className={dark ? 'text-white/75' : 'text-[#4B5563]'}>
          Concordo com o tratamento dos meus dados exclusivamente para retorno de atendimento imobiliário conforme a LGPD (Lei 13.709/2018).
        </span>
      </label>

      {errorMsg && (
        <p className="text-xs font-medium text-red-500 bg-red-500/10 border border-red-500/20 rounded-2xl px-4 py-2.5">
          {errorMsg}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <ArchitecturalButton
          type="submit"
          disabled={submitting}
          variant={dark ? 'accent' : 'primary'}
          className="w-full sm:w-auto"
        >
          <span>{submitting ? 'Enviando...' : 'Solicitar Atendimento'}</span>
        </ArchitecturalButton>
        <span className={`inline-flex items-center gap-1.5 text-[11px] ${dark ? 'text-white/55' : 'text-[#6B7280]'}`}>
          <Lock className="w-3.5 h-3.5" />
          Contato direto e confidencial
        </span>
      </div>
    </form>
  );
}
